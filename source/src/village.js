  /* ───────── 내 섬마을: 집 여러 채 (자료·판정·거래) ─────────
     S.village = { v:1, houses:[{ id, t, x, y, th, first?, home?, deco?, beq?, pk? }], res:'<펫이 사는 집 ID>', done:{ <작업ID>: <집 ID> } }
     · 첫 집(first:1)은 예전 저장 자리를 그대로 씀: 가구 S.home · 벽지·바닥·문 S.deco · 욕실 장착 S.bath.eq → 옛 저장·옛 기기·친구 방과 호환
     · 새 집은 house.home{종류:{created,items}} · house.deco{wall,floor,doors} · house.beq{칸:테마} — 가구는 집마다 따로 사고 놓음
     · 피크닉 장소(마당·바다·캠핑장·클럽)의 산 것·놓은 것은 S.picnic.own·scene 하나를 '사는 집'이 쓰고, 이사하면 옛 집 house.pk로 넣어 두고 새 집 것(처음엔 빈 것)을 꺼냄 — 가구와 같게 집마다 따로
     · 벽지·욕실 '구입 기록'(deco.owned·bath.own)은 계정 전체가 같이 쓰고, '적용'만 집마다
     · x, y = 0~1 (좌상단 원점), 집 그림 아래 중앙. 지도는 1254×1254 정사각형
     · 지금 보고 있는 집(view)은 저장하지 않음 — 펫이 사는 집(res)과 다름 */
  const Village = (() => {
    const SPR = 0.084, SEP = 0.094, PRICE = 50, MAPPX = 1254;
    const THEMES = ['default', 'basic', 'modern', 'pure_white', 'oak', 'cozy_cabin', 'forest', 'jungle_haven', 'dancheong', 'gothic', 'baroque', 'royal', 'princess', 'ribbon', 'lavender', 'space', 'moon', 'brick_pop'];      // 외관 18종 (manifest.themes 순서 = 동률일 때 우선순위)
    const NAME = { basic: '베이직', modern: '모던 시티', pure_white: '퓨어 화이트', default: '낡은 집', oak: '코지 오크', cozy_cabin: '숲속 오두막', forest: '숲속 코티지', jungle_haven: '정글', dancheong: '단청 한옥', gothic: '고딕', baroque: '바로크', royal: '클래식 로열', princess: '공주', ribbon: '리본 궁전', lavender: '라벤더 드림', space: '우주', moon: '달 기지', brick_pop: '블록 팝' };
    const NAME_EN = { basic: 'Basic', modern: 'Modern City', pure_white: 'Pure White', default: 'Old House', oak: 'Cozy Oak', cozy_cabin: 'Cozy Cabin', forest: 'Forest Cottage', jungle_haven: 'Jungle Haven', dancheong: 'Hanok Palace', gothic: 'Gothic', baroque: 'Baroque', royal: 'Classic Royal', princess: 'Princess', ribbon: 'Ribbon Palace', lavender: 'Lavender Dream', space: 'Space', moon: 'Moon Station', brick_pop: 'Brick Pop' };
    const nm = (th) => ((typeof Lang !== 'undefined' && Lang.get() === 'en') ? NAME_EN[th] : NAME[th]) || NAME[th];
    const DIR = 'assets/village/';
    const img = (th) => DIR + 'houses/' + (THEMES.includes(th) ? th : 'default') + '.png';
    const H0 = 'h0';
    let view = null;      // 지금 방·상점·꾸미기에서 보는 집 (null = 펫이 사는 집)
    const subs = new Set();
    const cp = (o) => JSON.parse(JSON.stringify(o));
    const fnv = (s) => { let x = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; } return x >>> 0; };
    const V = (S) => (S && S.village && Array.isArray(S.village.houses) && S.village.houses.length ? S.village : null);
    const byId = (S, id) => { const v = V(S); return v ? v.houses.find((x) => x.id === id) || null : null; };
    const resId = (S) => { const v = V(S); return v ? (byId(S, v.res) ? v.res : v.houses[0].id) : H0; };
    const isMine = (S) => S === (typeof Pet !== 'undefined' ? Pet.S : null);
    /* 지금 가구·벽지·욕실이 읽고 쓰는 집: 내 저장이면 보고 있는 집, 친구 저장 등 다른 저장이면 그 펫이 사는 집 */
    const curId = (S) => { const v = V(S); if (!v) return H0; const w = isMine(S) && view && byId(S, view) ? view : null; return w || resId(S); };
    const cur = (S) => byId(S, curId(S));
    const isFirst = (S) => { const h = cur(S); return !h || !!h.first; };
    /* 집마다 따로인 자료를 돌려줌 (첫 집은 예전 자리 그대로) */
    function homes(S) {
      const h = cur(S);
      if (!h || h.first) { if (!S.home) S.home = {}; return S.home; }
      if (!h.home || typeof h.home !== 'object') h.home = {};
      return h.home;
    }
    function decoOf(S) {      // 첫 집이면 null (S.deco를 그대로 씀) · 새 집이면 적용된 벽지·바닥·문
      const h = cur(S); if (!h || h.first) return null;
      if (!h.deco || typeof h.deco !== 'object') h.deco = { wall: 'wall-default', floor: 'floor-default', doors: {} };
      if (!h.deco.doors || typeof h.deco.doors !== 'object') h.deco.doors = {};
      return h.deco;
    }
    function bathOf(S) {      // 첫 집이면 null (S.bath.eq) · 새 집이면 집의 욕실 장착
      const h = cur(S); if (!h || h.first) return null;
      if (!h.beq || typeof h.beq !== 'object') h.beq = {};
      return h.beq;
    }
    const resDeco = (S) => { const h = byId(S, resId(S)); return h && !h.first ? (h.deco && typeof h.deco === 'object' ? h.deco : { wall: 'wall-default', floor: 'floor-default', doors: {} }) : null; };      // 펫이 사는 집의 벽지·바닥·문 (첫 집이면 null = S.deco)
    const resHomes = (S) => { const h = byId(S, resId(S)); if (!h || h.first) return S.home || {}; return h.home || {}; };      // 친구 방·순위표처럼 '펫이 사는 집'만 필요할 때

    /* ── 위치 판정: 잔디 다각형 7곳 + 다른 집과의 거리 (max(|dx|,|dy|) < 0.094이면 겹침) ── */
    const inPoly = (x, y, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
    const onGrass = (x, y) => VILLAGE_GEO.zones.some((z) => inPoly(x, y, z.polygon));
    const clean = (n) => Math.round(n * 100000) / 100000;
    function check(S, x, y, ignore) {
      if (typeof x !== 'number' || typeof y !== 'number' || !isFinite(x) || !isFinite(y) || x < 0 || x > 1 || y < 0 || y > 1) return { ok: false, why: 'ground' };
      if (!onGrass(x, y)) return { ok: false, why: 'ground' };
      const v = V(S);
      if (v && v.houses.some((o) => o.id !== ignore && Math.max(Math.abs(o.x - x), Math.abs(o.y - y)) < SEP)) return { ok: false, why: 'near' };
      return { ok: true };
    }
    const WHY = { ground: '여기에는 집을 지을 수 없어요', near: '다른 집과 너무 가까워요' };      // 화면에선 lang_dict_4가 영어로
    /* 추천점 중 비어 있는 것 (처음 집 추첨 · 이전/다음 집터 버튼) */
    const freePlots = (S, ignore) => VILLAGE_GEO.plots.filter((p) => check(S, p.x, p.y, ignore).ok);

    /* ── 외관: 거실에 실제로 놓인 테마 가구, 한 개 = 한 표 ── */
    const AUTO_LINES = ['jewelbox', 'bowls', 'bowl', 'bottle'];
    /* 자동으로 마련해 준 기본 용품(입주 보석함·햄스터 기본 급수/급식·선물)은 직접 꾸민 것이 아님 — 직접 사거나 옮기면 u 표시가 붙어 일반 가구와 같아짐 */
    const auto = (r, f) => !r.u && !!(r.auto || r.gift || (f.free && AUTO_LINES.includes(f.line)));
    const themeOf = (f) => { const t = f.line === 'displaycabinet' ? f.cabTheme : f.line === 'jewelbox' ? f.jewelTheme : f.style; return typeof t === 'string' && THEMES.includes(t) ? t : null; };
    function speciesOf(S) { try { return S.dog && S.dog.breed ? spOf(S.dog.breed).id : 'dog'; } catch (e) { return 'dog'; } }
    function votes(S, house) {
      const map = house.first ? S.home : house.home, sp = speciesOf(S), hm = map && map[sp], out = {}; let total = 0;
      if (hm && hm.items) for (const id in hm.items) {
        const r = hm.items[id], f = FURN[id]; if (!r || !f || !r.slot) continue;      // 보관함 속·선반 위 물건은 제외 (slot 없음)
        if (auto(r, f)) continue;
        const t = themeOf(f); if (!t) continue;      // 등록된 18종이 아닌 ID·all 태그는 제외
        out[t] = (out[t] || 0) + 1; total++;
      }
      return { out, total };
    }
    /* 가장 많은 테마 · 동률이면 현재 외관이 공동 1위일 때 그대로, 아니면 목록에서 먼저 나오는 것 · 0표는 default */
    function pickTheme(out, total, current) {
      if (!total) return 'default';
      const top = Math.max(...Object.values(out)), win = THEMES.filter((t) => out[t] === top);
      return win.includes(current) ? current : win[0];
    }
    function exterior(S, house) {
      const { out, total } = votes(S, house), th = pickTheme(out, total, house.th), n = total ? out[th] : 0;
      return { th, name: nm(th), n, total, pct: total ? Math.round((n / total) * 100) : 0 };
    }
    /* 저장된 외관을 다시 계산해 바뀌었으면 고침 (위치·크기는 그대로) */
    function sync(S) {
      const v = V(S); if (!v) return false; let ch = false;
      v.houses.forEach((h) => { const e = exterior(S, h); if (h.th !== e.th) { h.th = e.th; ch = true; } });
      return ch;
    }
    const label = (e) => (e.total ? `${e.name} · ${e.pct}%` : nm('default'));

    /* ── 처음 한 번: 첫 집 (기존 계정은 예전 방·펫이 그대로 연결) ── */
    function seedOf(S) { return String((S.profile && (S.profile.id || S.profile.created || S.profile.name)) || (S.dog && S.dog.id) || S.created || 'lingopet'); }
    function ensure(S, now) {
      if (V(S)) return false;
      const pl = VILLAGE_GEO.plots, p = pl[fnv('village:first:' + seedOf(S)) % pl.length];      // 계정마다 정해진 추천 집터 하나 (기기를 바꿔도 같은 자리)
      S.village = { v: 1, houses: [{ id: H0, t: now || Date.now(), x: clean(p.x), y: clean(p.y), first: 1 }], res: H0, done: {} };
      sync(S);
      return true;
    }
    /* 아직 지도를 연 적 없는 계정의 첫 집 (저장은 안 함 — ensure가 나중에 같은 자리에 만듦): 친구에게 보여 줄 때만 씀 */
    function firstHouse(S) { const pl = VILLAGE_GEO.plots, p = pl[fnv('village:first:' + seedOf(S)) % pl.length]; return { x: clean(p.x), y: clean(p.y), th: exterior(S, { id: H0, first: 1 }).th }; }
    /* ── 50코인 분양: 한 번의 거래 (작업 ID 하나 = 집 한 채) ── */
    const push = (arr, x, max) => { if (!Array.isArray(arr)) return; arr.unshift(x); if (arr.length > max) arr.length = max; };
    function buy(S, op, x, y, now) {
      if (typeof op !== 'string' || !/^[\w:.-]{6,80}$/.test(op)) return { ok: false, why: 'op' };
      ensure(S, now);
      const v = S.village, prev = v.done && v.done[op];
      if (prev) return { ok: true, dup: true, house: byId(S, prev) || null };      // 같은 작업 ID는 한 번만 (응답을 잃고 다시 보낸 경우 같은 결과)
      const c = check(S, x, y); if (!c.ok) return { ok: false, why: c.why };
      if (!(S.coins && S.coins.balance >= PRICE)) return { ok: false, why: 'coins', need: PRICE - ((S.coins && S.coins.balance) || 0) };
      const id = 'h' + fnv(op).toString(36) + (v.houses.length).toString(36);
      S.coins.balance -= PRICE; S.coins.spent = (S.coins.spent || 0) + PRICE;
      const house = { id, t: now, x: clean(x), y: clean(y), th: 'default', home: {}, deco: { wall: 'wall-default', floor: 'floor-default', doors: {} }, beq: {} };
      v.houses.push(house); if (!v.done) v.done = {}; v.done[op] = id;
      const ks = Object.keys(v.done); if (ks.length > 200) ks.slice(0, ks.length - 200).forEach((k) => { delete v.done[k]; });
      push(S.purchases, { t: now, id: 'village.house', price: PRICE }, 100);
      push(S.ledger, { t: now, d: -PRICE, w: 'Bought a house' }, 200);
      return { ok: true, house, price: PRICE };
    }
    /* ── 이사: 같은 펫이 이 집으로 (무료) — 피크닉 장소의 가구·산 것은 옛 집에 남고 새 집은 빈 곳에서 시작 (가구와 같게). 다시 돌아오면 그대로 ── */
    function moveIn(S, op, id, now) {
      if (typeof op !== 'string' || !/^[\w:.-]{6,80}$/.test(op)) return { ok: false, why: 'op' };
      const v = V(S); if (!v) return { ok: false, why: 'none' };
      if (v.done && v.done[op]) return { ok: true, dup: true, house: byId(S, v.done[op]) || null };
      const to = byId(S, id); if (!to) return { ok: false, why: 'none', msg: '그 집을 찾을 수 없어요' };
      if (!S.dog) return { ok: false, why: 'nopet', msg: '함께 살 펫이 아직 없어요' };
      if (v.res === to.id) return { ok: true, dup: true, house: to, same: true };
      if (S.out && S.out.to > now) return { ok: false, why: 'out', msg: '친구 집에 가 있는 동안은 이사할 수 없어요' };
      if (S.dog.status !== 'home') return { ok: false, why: 'away', msg: '지금은 이사할 수 없어요' };
      const from = byId(S, resId(S)), P = S.picnic && typeof S.picnic === 'object' ? S.picnic : null;
      if (from && P) from.pk = { own: P.own && typeof P.own === 'object' ? P.own : {}, scene: P.scene && typeof P.scene === 'object' ? P.scene : {} };      // 옛 집 마당·바다·캠핑장·클럽: 그 집에 남김
      const pk = to.pk && typeof to.pk === 'object' ? to.pk : null; delete to.pk;      // 새 집 것(처음엔 없음 → 빈 장소에서 시작)
      if (P) { P.own = pk && pk.own ? pk.own : {}; P.scene = pk && pk.scene ? pk.scene : {}; }
      else if (pk) S.picnic = { v: 1, own: pk.own || {}, scene: pk.scene || {}, visit: null, log: [] };
      v.res = to.id; if (!v.done) v.done = {}; v.done[op] = to.id;
      const ks = Object.keys(v.done); if (ks.length > 200) ks.slice(0, ks.length - 200).forEach((k) => { delete v.done[k]; });
      return { ok: true, house: to, price: 0 };
    }
    /* 다른 기기·다른 탭의 저장본을 가져올 때: 이 기기에서만 분양한 집을 새 저장본에 다시 더함 (같은 작업 ID는 한 번 · 자리·잔액이 안 되면 더하지 않음) */
    function reconcile(local, remote, now) {
      const lv = V(local); if (!lv) return false;
      if (!V(remote)) { remote.village = cp(local.village); return true; }
      const rv = remote.village; let ch = false;
      lv.houses.forEach((h) => {
        if (h.first || rv.houses.some((o) => o.id === h.id)) return;
        const op = Object.keys(lv.done || {}).find((k) => lv.done[k] === h.id);
        if (op && rv.done && rv.done[op]) return;
        if (!(remote.coins && remote.coins.balance >= PRICE) || !check(remote, h.x, h.y).ok) return;
        remote.coins.balance -= PRICE; remote.coins.spent = (remote.coins.spent || 0) + PRICE;
        rv.houses.push(cp(h)); if (!rv.done) rv.done = {}; if (op) rv.done[op] = h.id; ch = true;
      });
      return ch;
    }
    const notify = () => subs.forEach((f) => { try { f(); } catch (e) { /* 무시 */ } });
    return {
      THEMES, NAME, nm, SPR, SEP, PRICE, MAPPX, WHY, img, H0,
      state: V, houseOf: byId, resId, curId, cur, isFirst, homes, decoOf, bathOf, resHomes, resDeco,
      check, freePlots, exterior, label, sync, ensure, firstHouse, buy, moveIn, reconcile, speciesOf, votes, pickTheme, auto,
      setView(id) { view = id && id !== resId(typeof Pet !== 'undefined' ? Pet.S : {}) ? id : null; notify(); },
      view: () => view, onView: (f) => { subs.add(f); return () => subs.delete(f); },
      onGrass,
    };
  })();
