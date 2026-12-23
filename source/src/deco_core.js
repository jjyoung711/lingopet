  /* ───────── 벽지·바닥 (방 꾸미기) + 7일 연속 학습 ─────────
     S.deco   = { wall, floor, owned: { 'wall-oak': 구입 시각, … }, doorOwn: { 문 테마: 구입 시각 }, doors: { front, bath }, doorsV2: 1 }   기본(낡은 벽지·바닥)은 무료, Basic 스타일은 80코인, 나머지는 160코인·영구 소유 (277단계)
     S.streak = { n: 이번 도전의 연속 일수(1~7), last: 마지막으로 학습을 마친 날(현지 날짜), days: [달성한 날…], rewards: [보상받은 날…] } */
  const DECO_THEMES = [['default', 'Old Room'], ['oak', 'Cozy Oak'], ['ribbon', 'Ribbon Palace'], ['lavender', 'Lavender Dream'], ['forest', 'Forest Cottage'], ['moon', 'Moon Station']];
  /* 스타일: 기존 벽지·바닥도 분류 (Old Room·Cozy Oak·Forest Cottage = Basic, Ribbon Palace·Lavender Dream = Princess, Moon Station = Space).
     sheet가 있는 벽지는 스타일 시트의 그림을 씀 — 동물(강아지·고양이·토끼·햄스터)마다 다른 그림. 상품 ID·가격·보유는 그대로 */
  const DECO_STYLE = { default: 'basic', oak: 'basic', forest: 'basic', ribbon: 'princess', lavender: 'princess', moon: 'space' };
  const DECO_SHEET = { ribbon: 'princess', moon: 'space' };
  const THEME_STYLE = (t) => DECO_STYLE[t] || t;      // 테마 → 상점의 스타일 칩 (Old Room·Cozy Oak·Forest Cottage = Basic, Ribbon Palace·Lavender Dream = Princess, Moon Station = Space)
  const DECO_NEW = [['modern', 'Modern City'], ['gothic', 'Gothic'], ['baroque', 'Baroque'], ['dancheong', 'Hanok Palace'], ['royal', 'Classic Royal'], ['brick_pop', 'Brick Pop'], ['cozy_cabin', 'Cozy Cabin'], ['pure_white', 'Pure White'], ['jungle_haven', 'Jungle Haven']];
  /* 277단계: 벽지·바닥도 가구처럼 테마는 모두 160, Basic만 그 50%(80) — 테마 한 세트(가구 6 + 벽지 + 바닥) 1,010코인 ≈ 하루 20분 일주일 */
  const DECO_TIER = { basic: 1, royal: 2, modern: 2, cozy_cabin: 2, pure_white: 2, princess: 3, gothic: 3, dancheong: 3, brick_pop: 3, space: 4, baroque: 4, jungle_haven: 4 };
  const decoPrice = (style) => ((DECO_TIER[style] || 1) === 1 ? 80 : 160);
  const DECO_NEW_FLOOR = ['brick_pop', 'cozy_cabin', 'pure_white', 'jungle_haven'];      // 바닥 그림까지 있는 테마 (벽지·바닥은 따로 사고 따로 깖)
  const DECO_LIST = ['wall', 'floor'].flatMap((kind) => DECO_THEMES.map(([t, name]) => ({ id: `${kind}-${t}`, kind, theme: t, style: DECO_STYLE[t], sheet: kind === 'wall' ? DECO_SHEET[t] : undefined, name, full: `${name} ${kind === 'wall' ? 'Wallpaper' : 'Floor'}`, price: t === 'default' ? 0 : decoPrice(DECO_STYLE[t]), img: `deco/${kind}-${t}.webp` })))
    .concat(DECO_NEW.map(([t, name]) => ({ id: `wall-${t}`, kind: 'wall', theme: t, style: t, sheet: t, name, full: `${name} Wallpaper`, price: decoPrice(t), img: `deco2/wall-${t}-dog.webp` })))
    .concat(DECO_NEW.filter(([t]) => DECO_NEW_FLOOR.includes(t)).map(([t, name]) => ({ id: `floor-${t}`, kind: 'floor', theme: t, style: t, sheet: t, name, full: `${name} Floor`, price: decoPrice(t), img: `deco2/floor-${t}-dog.webp` })));
  const DECO_HD = new Set(['wall-default','floor-default','wall-oak','wall-forest','wall-lavender']);
  // Explicit source-path map: preserve IDs, prices, purchases and species-specific themes.
  // Versioned artwork paths also avoid a stale service worker serving old bitmaps.
  const DECO_HD_V2 = new Set(["deco/floor-forest.webp","deco/floor-lavender.webp","deco/floor-moon.webp","deco/floor-oak.webp","deco/floor-ribbon.webp","deco2/floor-brick_pop-dog.webp","deco2/floor-cozy_cabin-dog.webp","deco2/floor-jungle_haven-dog.webp","deco2/floor-pure_white-dog.webp","deco2/wall-baroque-cat.webp","deco2/wall-baroque-dog.webp","deco2/wall-baroque-hamster.webp","deco2/wall-baroque-rabbit.webp","deco2/wall-brick_pop-cat.webp","deco2/wall-brick_pop-dog.webp","deco2/wall-brick_pop-hamster.webp","deco2/wall-brick_pop-rabbit.webp","deco2/wall-cozy_cabin-cat.webp","deco2/wall-cozy_cabin-dog.webp","deco2/wall-cozy_cabin-hamster.webp","deco2/wall-cozy_cabin-rabbit.webp","deco2/wall-dancheong-cat.webp","deco2/wall-dancheong-dog.webp","deco2/wall-dancheong-hamster.webp","deco2/wall-dancheong-rabbit.webp","deco2/wall-gothic-cat.webp","deco2/wall-gothic-dog.webp","deco2/wall-gothic-hamster.webp","deco2/wall-gothic-rabbit.webp","deco2/wall-jungle_haven-cat.webp","deco2/wall-jungle_haven-dog.webp","deco2/wall-jungle_haven-hamster.webp","deco2/wall-jungle_haven-rabbit.webp","deco2/wall-modern-cat.webp","deco2/wall-modern-dog.webp","deco2/wall-modern-hamster.webp","deco2/wall-modern-rabbit.webp","deco2/wall-princess-cat.webp","deco2/wall-princess-dog.webp","deco2/wall-princess-hamster.webp","deco2/wall-princess-rabbit.webp","deco2/wall-pure_white-cat.webp","deco2/wall-pure_white-dog.webp","deco2/wall-pure_white-hamster.webp","deco2/wall-pure_white-rabbit.webp","deco2/wall-royal-cat.webp","deco2/wall-royal-dog.webp","deco2/wall-royal-hamster.webp","deco2/wall-royal-rabbit.webp","deco2/wall-space-cat.webp","deco2/wall-space-dog.webp","deco2/wall-space-hamster.webp","deco2/wall-space-rabbit.webp"]);
  const decoImg = (it, sp) => {
    if (DECO_HD.has(it.id)) return `assets/deco-hd-v1/${it.id}.webp`;
    const original = it.sheet ? `deco2/${it.kind}-${it.sheet}-${it.kind === 'floor' ? 'dog' : (['dog', 'cat', 'rabbit', 'hamster'].includes(sp) ? sp : 'dog')}.webp` : it.img;
    return DECO_HD_V2.has(original) ? 'assets/deco-hd-v2/' + original : original;
  };
  const DECO = Object.fromEntries(DECO_LIST.map((x) => [x.id, x]));
  window.__decoImgs = () => [...new Set(DECO_LIST.flatMap((it) => ['dog', 'cat', 'rabbit', 'hamster'].map((sp) => decoImg(it, sp))))];      // 확인용
  const DecoCore = (() => {
    const push = (arr, x, max) => { arr.unshift(x); if (arr.length > max) arr.length = max; };
    /* 새 집은 적용된 벽지·바닥·문만 집에 따로 두고, 구입 기록(owned)은 계정 전체가 같이 씀 (첫 집은 예전 S.deco 그대로) */
    const houseView = (b, hd) => Object.defineProperties({}, {
      wall: { get: () => hd.wall, set: (v) => { hd.wall = v; }, enumerable: true }, floor: { get: () => hd.floor, set: (v) => { hd.floor = v; }, enumerable: true },
      doors: { get: () => hd.doors, set: (v) => { hd.doors = v; }, enumerable: true }, owned: { get: () => b.owned, enumerable: true },
    });
    function state(S) {
      if (!S.deco) S.deco = { wall: 'wall-default', floor: 'floor-default', owned: {}, doorOwn: {}, doorsV2: 1 };
      const b = S.deco; if (!b.owned) b.owned = {};
      if (!b.doorsV2) doorMigrate(S);
      const hd = Village.decoOf(S), d = hd ? houseView(b, hd) : b;
      if (!DECO[d.wall] || !owns(S, d.wall)) d.wall = 'wall-default';
      if (!DECO[d.floor] || !owns(S, d.floor)) d.floor = 'floor-default';
      return d;
    }
    const owns = (S, id) => !!DECO[id] && (DECO[id].price === 0 || !!(S.deco && S.deco.owned && S.deco.owned[id]));
    /* 사기: 잔액 확인 → 한 번만 차감 → 영구 소유 → 바로 적용 */
    function buy(S, id, now, op) {
      const it = DECO[id]; if (!it) return { ok: false, why: 'unknown' };
      const d = state(S);
      if (owns(S, id)) return { ok: false, why: 'owned' };
      if (S.coins.balance < it.price) return { ok: false, why: 'coins', need: it.price - S.coins.balance };
      if (op) { if (S.seen[op]) return { ok: false, why: 'dup' }; S.seen[op] = now; }
      S.coins.balance -= it.price; S.coins.spent += it.price;
      d.owned[id] = now; d[it.kind] = id;
      push(S.purchases, { t: now, id, price: it.price }, 100);
      push(S.ledger, { t: now, d: -it.price, w: 'Bought ' + it.full }, 200);
      return { ok: true };
    }
    function apply(S, id) {
      const it = DECO[id]; if (!it || !owns(S, id)) return { ok: false, why: 'notowned' };
      state(S)[it.kind] = id; return { ok: true };
    }
    /* 문은 벽지·바닥과 따로 삼 (S.deco.doorOwn = { 테마: 구입 시각 }) — 한 번 사면 현관문·화장실문 둘 다 쓸 수 있음 (영구)
       처음엔 '낡은 문(default)'만 무료로 가지고 있고, 벽지를 따라가지 않음. S.deco.doors = { front, bath } = 고른 테마 (집마다 따로)
       이전(doorsV2 표식이 없는 계정): 지금까지 보이던 문이 그대로 보이게 고른 문으로 정해 두고, 그 문과 이미 산 벽지의 문은 가진 것으로 쳐 줌 — 잃는 것 없음 */
    const DOOR_SLOTS = ['front', 'bath'], DOOR_FREE = 'default';
    let DOOR_IDS = ['basic', 'modern', 'pure_white', 'default', 'oak', 'cozy_cabin', 'forest', 'jungle_haven', 'dancheong', 'gothic', 'baroque', 'royal', 'princess', 'ribbon', 'lavender', 'space', 'moon', 'brick_pop'];      // manifest.json을 읽기 전·못 읽을 때의 목록
    const doorIds = (list) => { if (Array.isArray(list) && list.length) DOOR_IDS = list.filter((x) => typeof x === 'string' && x); return DOOR_IDS.slice(); };
    const doorPrice = (id) => (id === DOOR_FREE ? 0 : (DECO_TIER[DECO_STYLE[id] || id] || 1) === 1 ? 40 : 80);      // 벽지의 절반: Basic 계열 40 · 나머지 80 (낡은 문은 무료)
    const doorOwns = (S, id) => typeof id === 'string' && DOOR_IDS.includes(id) && (id === DOOR_FREE || !!(S && S.deco && S.deco.doorOwn && S.deco.doorOwn[id]));
    const doorPick = (S, slot) => { const hd = S && Village.decoOf(S), m = hd ? hd.doors : S && S.deco && S.deco.doors, v = m && typeof m === 'object' ? m[slot] : null; return typeof v === 'string' && v ? v : null; };      // 고른 테마 (없으면 null)
    const doorFollow = () => DOOR_FREE;      // 예전엔 벽지를 따라갔지만 이제는 낡은 문이 기본
    function doorTheme(S, slot) { const v = doorPick(S, slot); return v && doorOwns(S, v) ? v : DOOR_FREE; }
    function doorMigrate(S) {
      const b = S.deco; if (!b || b.doorsV2) return;
      const own = b.doorOwn && typeof b.doorOwn === 'object' ? b.doorOwn : (b.doorOwn = {});
      Object.keys(b.owned || {}).forEach((id) => { const w = DECO[id]; if (w && w.kind === 'wall' && DOOR_IDS.includes(w.theme) && w.theme !== DOOR_FREE && !own[w.theme]) own[w.theme] = b.owned[id] || 1; });      // 산 벽지와 같은 이름의 문은 가진 것으로
      const keep = (d) => {      // 예전에 보이던 문(고른 것, 안 골랐으면 벽지를 따라간 것)을 그대로 고른 문으로
        const m = d.doors && typeof d.doors === 'object' ? d.doors : (d.doors = {}), w = DECO[d.wall], fol = w && DOOR_IDS.includes(w.theme) ? w.theme : 'basic';
        DOOR_SLOTS.forEach((k) => { const v = typeof m[k] === 'string' && DOOR_IDS.includes(m[k]) ? m[k] : fol; m[k] = v; if (v !== DOOR_FREE && !own[v]) own[v] = 1; });
      };
      keep(b);
      try { const vs = S.village && Array.isArray(S.village.houses) ? S.village.houses : []; vs.forEach((h) => { if (h && !h.first && h.deco && typeof h.deco === 'object') keep(h.deco); }); } catch (e) { /* 무시 */ }
      b.doorsV2 = 1;
    }
    /* 사기: 잔액 확인 → 한 번만 차감 → 영구 소유 (바로 쓰는 건 setDoors) */
    function buyDoor(S, id, now, op, name) {
      if (typeof id !== 'string' || !DOOR_IDS.includes(id)) return { ok: false, why: 'unknown' };
      state(S);
      if (doorOwns(S, id)) return { ok: false, why: 'owned' };
      const price = doorPrice(id); if (S.coins.balance < price) return { ok: false, why: 'coins', need: price - S.coins.balance };
      if (op) { if (S.seen[op]) return { ok: false, why: 'dup' }; S.seen[op] = now; }
      S.coins.balance -= price; S.coins.spent += price;
      if (!S.deco.doorOwn || typeof S.deco.doorOwn !== 'object') S.deco.doorOwn = {};
      S.deco.doorOwn[id] = now;
      push(S.purchases, { t: now, id: 'door:' + id, price }, 100);
      push(S.ledger, { t: now, d: -price, w: 'Bought ' + (name || id) + ' Doors' }, 200);
      return { ok: true, price };
    }
    /* scope: 'both' | 'front' | 'bath' · id: 가진 문 테마 (null이면 낡은 문) — 고르지 않은 문과 다른 장식 칸은 그대로 */
    function setDoors(S, scope, id) {
      const slots = scope === 'both' ? DOOR_SLOTS : DOOR_SLOTS.includes(scope) ? [scope] : null, want = id == null ? DOOR_FREE : id;
      if (!slots || !DOOR_IDS.includes(want)) return { ok: false, why: 'unknown' };
      const d = state(S); if (!doorOwns(S, want)) return { ok: false, why: 'notowned' };
      const had = d.doors && typeof d.doors === 'object' ? d.doors : null, m = Object.assign({ front: null, bath: null }, had || {});
      let changed = !had;
      slots.forEach((k) => { if (m[k] !== want) changed = true; m[k] = want; });
      if (changed) d.doors = m;
      return { ok: true, changed };
    }
    return { state, owns, buy, apply, DOOR_SLOTS, doorIds, doorPick, doorFollow, doorTheme, setDoors, doorOwns, doorPrice, buyDoor, doorMigrate };
  })();
  const StreakCore = (() => {
    const GOAL = 1, REWARD = 0;      // 하루 출석(첫 공부)마다 포토카드 한 장 (예전 3일 연속·7일) · 카드를 못 만들 때 주던 코인은 없앰
    const key = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const today = (now) => key(new Date(now));
    const yesterday = (now) => { const d = new Date(now); return key(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1)); };   // 현지 날짜 기준 (24시간 전이 아님)
    const state = (S) => { if (!S.streak) S.streak = { n: 0, last: '', days: [], rewards: [] }; const s = S.streak; if (!s.days) s.days = []; if (!s.rewards) s.rewards = []; return s; };
    const prevKey = (k) => { const p = String(k).split('-').map(Number); return key(new Date(p[0], p[1] - 1, p[2] - 1)); };
    /* 이어서 출석한 날 수 (카드를 받아도 끊기지 않음) — 앨범 아래 불꽃 숫자 */
    function runOf(s, now) {
      if (!s || (s.last !== today(now) && s.last !== yesterday(now))) return 0;
      const have = new Set(s.days || []); let k = s.last, n = 0; while (have.has(k) && n < 400) { n++; k = prevKey(k); }
      return Math.max(n, Number(s.n) || 0, 1);
    }
    /* 학습 한 라운드를 마쳤을 때: 오늘 칸을 채움 (하루에 한 번). 3일째면 포토카드 한 장 (카드를 못 만들면 100코인) */
    function mark(S, now) {
      const s = state(S), t = today(now);
      if (s.last === t) return { changed: false, n: s.n, reward: 0 };
      const cont = s.last === yesterday(now) && s.n >= 1 && !s.rewards.includes(s.last);      // 어제에 이어졌고 어제가 카드 받은 날이 아니면 계속 (예전 7일 진행분은 3일째로 바로 마무리)
      s.n = cont ? Math.min(GOAL, s.n + 1) : 1;     // 하루를 건너뛰었거나 지난 도전을 마쳤으면 새 Day 1
      s.last = t; s.days.unshift(t); if (s.days.length > 120) s.days.length = 120;
      let reward = 0, card = null;
      if (s.n === GOAL && !s.rewards.includes(t)) {
        s.rewards.unshift(t); if (s.rewards.length > 60) s.rewards.length = 60;
        try { card = typeof Album !== 'undefined' && !(Album.granted && Album.granted(S, now)) ? Album.add(S, now) : null; } catch (e) { card = null; }      // 접속할 때 이미 받았으면 또 보여 주지 않음      // 208단계: 100코인 대신 포토카드 한 장
        if (!card && REWARD > 0) {
          PetCore.coinDay(S, REWARD, now);
          S.coins.balance += REWARD; S.coins.earned += REWARD; reward = REWARD;
          S.ledger.unshift({ t: now, d: REWARD, w: GOAL + '-day streak' }); if (S.ledger.length > 200) S.ledger.length = 200;
        }
      }
      return { changed: true, n: s.n, run: runOf(s, now), reward, card };
    }
    /* 화면에 보여 줄 상태: done = 채워진 날 수, todayDone, next = 오늘 도전할 칸(1~7) 또는 0 */
    function view(S, now) {
      const s = S.streak || { n: 0, last: '', rewards: [] }, t = today(now), rw = s.rewards || [], run = runOf(s, now);
      if (s.last === t) return { done: Math.min(s.n, GOAL), todayDone: true, next: 0, rewarded: rw.includes(t), run };
      if (s.last === yesterday(now) && s.n >= 1 && !rw.includes(s.last)) { const d = Math.min(s.n, GOAL - 1); return { done: d, todayDone: false, next: d + 1, rewarded: false, run }; }   // 어제까지 했으면 오늘 하기 전에도 유지
      return { done: 0, todayDone: false, next: 1, rewarded: false, run };
    }
    return { GOAL, REWARD, mark, view, today };
  })();
