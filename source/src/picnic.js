  /* ═════════ 265단계: 피크닉 — 마당 · 바닷가 · 캠핑장 ═════════
     · 자료: PICNIC_DATA (build/picnic_data.py가 assets/picnic/manifest.json과 마당 원본 manifest·anchors·effects에서 만듦)
     · 저장(S.picnic): own{id: 산 시각} · scene{yard|beach|camp: {items{id: {x, y}}, fire}} · visit{id, pet, dest, from, to} · log[]
       좌표 x, y = 가구 바닥점의 '보이는 무대' 비율(0~1). 그림 안의 점(ground·petFoot·…)은 512×512 캔버스 비율 그대로
     · 체류: 1회 최대 60분 (시작 + 3,600,000ms, 늘어나지 않음). 실제 체류 구간만 애정도 자연 감소 × 0.80
       → 친구 방문과 같은 PetCore.buddySet 구간 목록에 'pk:<체류 id>'로 넣음 (겹치면 합집합에 한 번만)
     · 가격: 장소마다 한 세트 1,010코인 (PRICE · 277단계) · 298단계: 마당 놀이기구 3종(트램폴린·그네·미끄럼틀) 840코인 더 */
  const PicnicCore = (() => {
    const D = PICNIC_DATA, MAX = D.visit.maxMinutes * 60000, ORDER = D.order;
    const ITEM = {};
    Object.entries(D.dest).forEach(([dk, d]) => {
      d.items.forEach((v) => { ITEM[v.id] = Object.assign({ dest: dk }, v); });
      (d.props || []).forEach((p) => { ITEM[p.id] = Object.assign({ dest: dk, fam: 'prop:' + p.id, prop: true }, p); });
    });
    const famOf = (v) => (v.prop ? null : D.dest[v.dest].fam[v.fam]);
    /* 277단계: 장소마다 한 세트 = 1,010코인 ≈ 하루 20분 일주일 (방 테마 한 세트와 같음, build/econ/sim20.py). 테마·색은 모두 같은 값 · 마당 Basic만 50% */
    const PRICE = { beach: { parasol: 300, chair: 250, mat: 230, sandcastle: 230 }, camp: { tent: 400, chair: 320, rack: 290 }, yard: { birdhouse: 300, pool: 270, statue: 230, sandbox: 210, slide: 300, swing: 280, trampoline: 260 } };      // 298: 놀이기구 3종 (마당 Basic은 반값)
    function price(id) {
      const v = ITEM[id]; if (!v || v.prop) return 0;
      const p = (PRICE[v.dest] || {})[v.fam] || 0;
      return v.tier === 1 ? p / 2 : p;
    }
    function ensure(S) {
      if (!S.picnic || typeof S.picnic !== 'object') S.picnic = { v: 1, own: {}, scene: {}, visit: null, log: [] };
      const P = S.picnic;
      if (!P.own || typeof P.own !== 'object') P.own = {};
      if (!P.scene || typeof P.scene !== 'object') P.scene = {};
      if (!Array.isArray(P.log)) P.log = [];
      ORDER.forEach((dk) => {
        const s = P.scene[dk] || (P.scene[dk] = { items: {} }); if (!s.items || typeof s.items !== 'object') s.items = {};
        if (!s.init) { s.init = 1; (D.dest[dk].props || []).forEach((p) => { if (!s.items[p.id]) s.items[p.id] = { x: p.place[0], y: p.place[1] }; }); }      // 모닥불: 처음 한 번만 (다시 들어와도 늘지 않음)
      });
      return P;
    }
    const owns = (S, id) => { const v = ITEM[id]; return !!v && (v.prop || !!ensure(S).own[id]); };
    const placedAt = (S, id) => { const v = ITEM[id]; return v ? ensure(S).scene[v.dest].items[id] || null : null; };
    /* 같은 종류는 한 장면에 하나 — 새로 놓으면 같은 종류의 다른 색·테마는 보관함으로 (다른 가구는 그대로) */
    function place(S, id, x, y) {
      const v = ITEM[id]; if (!v || !owns(S, id)) return { ok: false, why: 'own' };
      const items = ensure(S).scene[v.dest].items; let at = null;
      Object.keys(items).forEach((k) => { const o = ITEM[k]; if (k !== id && o && o.fam === v.fam) { at = at || items[k]; delete items[k]; } });
      const f = famOf(v), g = v.prop ? v.place : f.ground;
      const p = x != null ? { x, y } : items[id] || at || { x: g[0], y: g[1] };
      items[id] = { x: +(+p.x).toFixed(4), y: +(+p.y).toFixed(4) };
      return { ok: true, dest: v.dest };
    }
    function move(S, id, x, y) { const v = ITEM[id], it = v && ensure(S).scene[v.dest].items[id]; if (!it) return { ok: false }; it.x = +(+x).toFixed(4); it.y = +(+y).toFixed(4); return { ok: true }; }
    function store(S, id) { const v = ITEM[id], items = v && ensure(S).scene[v.dest].items; if (!items || !items[id]) return { ok: false }; delete items[id]; return { ok: true }; }
    /* 사기: 기존 상점과 같은 한 번의 작업 (잔액 확인 → 차감 → 구매 기록 → 소유). 같은 요청(op)은 한 번만 */
    function buy(S, id, now, op) {
      const v = ITEM[id]; if (!v || v.prop) return { ok: false, why: 'unknown' };
      const P = ensure(S); if (P.own[id]) return { ok: false, why: 'owned' };
      const cost = price(id); if (!(cost > 0)) return { ok: false, why: 'unknown' };
      if (S.coins.balance < cost) return { ok: false, why: 'coins', need: cost - S.coins.balance, zero: S.coins.balance <= 0 };
      if (op) { S.seen = S.seen || {}; if (S.seen[op]) return { ok: false, why: 'dup' }; S.seen[op] = now; }
      S.coins.balance -= cost; S.coins.spent += cost; P.own[id] = now;
      const name = itemName(v);
      (S.purchases = S.purchases || []).unshift({ t: now, id, price: cost }); if (S.purchases.length > 100) S.purchases.length = 100;
      (S.ledger = S.ledger || []).unshift({ t: now, d: -cost, w: 'Bought ' + name }); if (S.ledger.length > 200) S.ledger.length = 200;
      place(S, id);
      return { ok: true, price: cost, dest: v.dest };
    }
    const itemName = (v) => (v.prop ? v.name.en : v.dest === 'yard' ? `${v.themeName.en} ${famOf(v).name.en}` : `${D.colors[v.color].en} ${famOf(v).name.en}`);
    /* 체류 */
    function visitNow(S, t) { const v = ensure(S).visit; if (!v || !(v.to > t) || !S.dog || v.pet !== S.dog.id) return null; return v; }
    function start(S, dest, t, pauses) {
      if (!D.dest[dest]) return { ok: false, why: 'dest' };
      const Dg = S.dog; if (!Dg || Dg.status !== 'home') return { ok: false, why: 'away' };
      if (S.out && S.out.to > t) return { ok: false, why: 'out' };
      const P = ensure(S); expire(S, t);
      if (P.visit) return { ok: false, why: 'busy', visit: P.visit };
      const id = 'pk' + t.toString(36) + Math.random().toString(36).slice(2, 5);
      const r = PetCore.buddySet(S, [{ id: 'pk:' + id, from: t, to: t + MAX }], t, pauses);      // 지금까지 먼저 정산 → 이 구간부터 애정도 감소 × 0.80
      if (!r || !r.ok) return { ok: false, why: 'away' };
      P.visit = { id, pet: Dg.id, dest, from: t, to: t + MAX };
      P.log.unshift({ id, pet: Dg.id, dest, from: t, to: t + MAX }); if (P.log.length > 40) P.log.length = 40;
      return { ok: true, visit: P.visit };
    }
    /* 집으로: 그 체류(id)만, 한 번만. 실제 끝 = 지금과 예정 종료 중 이른 때 */
    function end(S, vid, t, pauses) {
      const P = ensure(S), v = P.visit; if (!v || v.id !== vid) return { ok: false, why: 'stale' };
      const stop = Math.max(v.from + 1, Math.min(t, v.to));
      if (S.dog && S.dog.id === v.pet && S.dog.status === 'home') PetCore.buddySet(S, [{ id: 'pk:' + v.id, from: v.from, to: stop }], t, pauses);
      const lg = P.log.find((x) => x.id === v.id); if (lg) lg.to = stop;
      P.visit = null; return { ok: true, at: stop };
    }
    function expire(S, t) {
      const P = ensure(S), v = P.visit; if (!v) return false;
      if (v.to > t && S.dog && v.pet === S.dog.id) return false;
      if (S.dog && v.pet !== S.dog.id) { const lg = P.log.find((x) => x.id === v.id); if (lg) lg.to = Math.min(lg.to, t); }      // 다른 펫이 되면 끝
      P.visit = null; return true;
    }
    return { ITEM, MAX, ORDER, famOf, price, ensure, owns, placedAt, place, move, store, buy, itemName, visitNow, start, end, expire };
  })();

  const Picnic = (() => {
    const DATA = PICNIC_DATA, C = PicnicCore, ORDER = DATA.order;
    const NAME = { yard: 'Yard', beach: 'Beach', camp: 'Campground' };
    const X = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
    const RM_ = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hms = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
    const SV = (p, sw) => `<svg viewBox="0 0 28 28" aria-hidden="true">${p.replace(/<path /g, `<path fill="none" stroke="currentColor" stroke-width="${sw || 3}" stroke-linecap="round" stroke-linejoin="round" `)}</svg>`;
    const IC = {
      back: SV('<path d="M10.5 6.5 4.5 12l6 5.5"/><path d="M5.5 12h11a6 6 0 0 1 0 12H12"/>', 3.4),
      eye: SV('<path d="M3 14s4-7 11-7 11 7 11 7-4 7-11 7S3 14 3 14z"/><path d="M14 11a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>', 2.6),
      move: SV('<path d="M14 3v22M3 14h22M14 3l-3.5 3.5M14 3l3.5 3.5M14 25l-3.5-3.5M14 25l3.5-3.5M3 14l3.5-3.5M3 14l3.5 3.5M25 14l-3.5-3.5M25 14l-3.5 3.5"/>', 2.4),
      box: SV('<path d="M4 9.5 14 5l10 4.5v10L14 24 4 19.5z"/><path d="M4 9.5 14 14l10-4.5M14 14v10"/>', 2.4),
      x: SV('<path d="M7 7l14 14M21 7 7 21"/>', 3),
      prev: SV('<path d="M17 6l-8 8 8 8"/>', 3.2), next: SV('<path d="M11 6l8 8-8 8"/>', 3.2),
      get shop() { try { return TAB_IC.shop; } catch (e) { return SV('<path d="M5 11h18l-1.5 12h-15z"/><path d="M10 11V8a4 4 0 0 1 8 0v3"/>', 2.6); } },      // 홈 화면(펫 방)의 펫 숍 아이콘과 같은 그림 (마당·바다·산·클럽)
      done: SV('<path d="M6 14.5l5 5L22 8"/>', 3.2),
    };
    const img = (src, cls) => `<img class="${cls || ''}" src="${X(src)}" alt="" draggable="false" decoding="async">`;
    const decode = (src) => new Promise((ok, no) => { const im = new Image(); im.decoding = 'async'; im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => ok(im)); im.onerror = no; im.src = src; });
    const toast = (html, ms) => { try { if (typeof Friends !== 'undefined' && Friends.toast) { Friends.toast(html, ms); return; } } catch (e) { /* 아래로 */ } };
    const destName = (dk) => NAME[dk] || dk;

    /* ───────── 방 오른쪽 줄의 단추 (Work · Walk 다음) ───────── */
    const btnHTML = () => `<button class="study-cta picnic-cta in-room" type="button" aria-label="Picnic"><span class="sc-ic">${img(DATA.icon, 'pk-ic')}</span><span class="sc-tx" aria-hidden="true"><b>Picnic</b></span></button>`;
    let roomTick = 0;
    function room(E, sec) {
      clearInterval(roomTick);
      const b = sec.querySelector('.picnic-cta'); if (!b) return;
      let v = null; try { Pet.picnicTick(); v = Pet.picnicNow(); } catch (e) { v = null; }
      b.setAttribute('aria-label', v ? 'View Picnic' : 'Picnic'); b.classList.toggle('on', !!v);
      b.addEventListener('click', () => {
        Sound.tap(); const w = Pet.picnicNow();
        if (w) { Shell.go(Scene, { dest: w.dest }); return; }
        Picker.open(b);
      });
      if (!v) return;
      E.stage.classList.add('out', 'pk-away'); sec.classList.add('pet-out');      // 피크닉 중에는 방에 같은 펫을 그리지 않음
      const D0 = Pet.S.dog, p = { breed: D0.breed, name: D0.name };
      let fig = ''; try { fig = Rank.petFig(Object.assign({ k: Baby.key(D0.breed) }, p), 'fo-fig'); } catch (e) { fig = ''; }
      const card = mk('div', 'fo-card pk-away-card', `<span class="fo-pic">${fig}</span><span class="fo-tx"><b>${X(D0.name)}</b><small>${img(DATA.icon, 'pk-ic-s')} ${X(destName(v.dest))}</small></span><span class="fo-time">⏱ <b>${hms(v.to - Pet.now())}</b></span>
        <span class="fo-acts"><button class="fo-visit pk-view" type="button" aria-label="View Picnic">${IC.eye}<span>View</span></button><button class="fo-back" type="button" aria-label="Bring Home">${IC.back}<span>Back</span></button></span>`);
      (E.room || sec).appendChild(card);
      const tb = card.querySelector('.fo-time b');
      roomTick = setInterval(() => {
        if (!card.isConnected) { clearInterval(roomTick); return; }
        const left = v.to - Pet.now(); tb.textContent = hms(left);
        if (left <= 0) { clearInterval(roomTick); Pet.picnicTick(); Shell.reload(); }
      }, 1000);
      card.querySelector('.pk-view').addEventListener('click', () => { Sound.tap(); Shell.go(Scene, { dest: v.dest }); });
      card.querySelector('.fo-back').addEventListener('click', () => { Sound.tap(); clearInterval(roomTick); Pet.picnicEnd(v.id); Shell.reload(); });
    }

    /* ───────── 장소 고르기: 가운데 카드 한 장 (마당 → 바닷가 → 캠핑장) ───────── */
    const Picker = (() => {
      let root = null, opener = null, i = 0, busy = false;
      function open(from) {
        close(true); opener = from || document.activeElement; i = 0; busy = false;
        root = mk('div', 'pk-pick', `<div class="pk-shade"></div>
          <div class="pk-card" role="dialog" aria-modal="true" aria-label="Picnic" tabindex="-1">
            <button class="pk-x" type="button" aria-label="Close">${IC.x}</button>
            <div class="pk-view-w"><div class="pk-track"></div></div>
            <div class="pk-foot"><button class="pk-nav pk-prev" type="button" aria-label="Previous place">${IC.prev}</button><button class="pk-nav pk-next" type="button" aria-label="Next place">${IC.next}</button></div>
            <button class="pk-go" type="button">Go!</button>
            <div class="pk-dots" role="tablist" aria-label="Places">${ORDER.map((dk, k) => `<button type="button" role="tab" data-k="${k}" aria-label="${destName(dk)}"></button>`).join('')}</div>
          </div>`);
        const track = root.querySelector('.pk-track');
        ORDER.forEach((dk) => { const s = mk('div', 'pk-slide', img(DATA.dest[dk].bg, 'pk-bgprev')); s.dataset.k = dk; track.appendChild(s); });
        document.body.appendChild(root);
        const card = root.querySelector('.pk-card'), view = root.querySelector('.pk-view-w');
        const show = (k, anim) => {
          i = (k + ORDER.length) % ORDER.length; const dk = ORDER[i];
          track.style.transition = anim && !RM_() ? '' : 'none'; track.style.transform = `translateX(${-i * 100}%)`;
          root.querySelector('.pk-go').setAttribute('aria-label', 'Go: ' + destName(dk));      // 279단계: 장소 이름 글자는 빼고 (그림으로) · 읽어 주기에만
          root.querySelectorAll('.pk-dots button').forEach((d, j) => { d.classList.toggle('on', j === i); d.setAttribute('aria-selected', String(j === i)); });
        };
        show(0, false);
        root.querySelector('.pk-prev').addEventListener('click', () => { Sound.tap(); show(i - 1, true); });
        root.querySelector('.pk-next').addEventListener('click', () => { Sound.tap(); show(i + 1, true); });
        root.querySelectorAll('.pk-dots button').forEach((d) => d.addEventListener('click', () => { Sound.tap(); show(+d.dataset.k, true); }));
        root.querySelector('.pk-x').addEventListener('click', () => { Sound.tap(); close(); });
        root.querySelector('.pk-shade').addEventListener('click', () => close());
        /* 넘기기: 손가락을 끈 거리로 판단 — 끈 뒤 손을 뗀 곳의 단추는 눌리지 않음 */
        let sx = null, sy = 0, dx = 0, moved = false, lastDrag = 0;
        view.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; dx = 0; moved = false; try { view.setPointerCapture(e.pointerId); } catch (er) { /* 무시 */ } });
        view.addEventListener('pointermove', (e) => {
          if (sx == null) return; dx = e.clientX - sx;
          if (!moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - sy)) moved = true;
          if (moved) { track.style.transition = 'none'; track.style.transform = `translateX(calc(${-i * 100}% + ${dx}px))`; }
        });
        const up = () => { if (sx == null) return; sx = null; if (moved) { lastDrag = Date.now(); const w = view.clientWidth || 1; show(Math.abs(dx) > w * 0.18 ? i + (dx < 0 ? 1 : -1) : i, true); } };
        view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
        root.addEventListener('click', (e) => { if (Date.now() - lastDrag < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
        root.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1, true); } else if (e.key === 'ArrowRight') { e.preventDefault(); show(i + 1, true); }
          else if (e.key === 'Escape') { e.preventDefault(); close(); } else if (e.key === 'Enter' && !e.target.closest('button')) { e.preventDefault(); go(); }
          else if (e.key === 'Tab') { const f = [...card.querySelectorAll('button')]; const a = f.indexOf(document.activeElement); if (e.shiftKey && a <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a === f.length - 1) { e.preventDefault(); f[0].focus(); } }
        });
        root.querySelector('.pk-go').addEventListener('click', () => go());
        requestAnimationFrame(() => { root && root.classList.add('in'); const g = root && root.querySelector('.pk-go'); if (g) g.focus(); });
      }
      /* '여기로 가기'를 확정할 때만 출발 — 그림을 먼저 준비(디코딩)하고 한 번에 넘어감 */
      async function go() {
        if (busy || !root) return; busy = true;
        const dk = ORDER[i], btn = root.querySelector('.pk-go'); btn.disabled = true; btn.classList.add('wait');
        try {
          const S = Pet.S, P = C.ensure(S), list = [DATA.dest[dk].bg].concat(Object.keys(P.scene[dk].items).map((id) => C.ITEM[id] && C.ITEM[id].img).filter(Boolean));
          await Promise.all(list.map((u) => decode(u)));
        } catch (e) {
          if (root) { btn.disabled = false; btn.classList.remove('wait'); btn.textContent = 'Try again'; } busy = false; return;
        }
        if (!root) { busy = false; return; }      // 준비 중에 닫음 → 체류를 만들지 않음
        const r = Pet.picnicStart(dk); busy = false;
        if (!r || !r.ok) {
          btn.disabled = false; btn.classList.remove('wait');
          if (r && r.why === 'busy' && r.visit) { close(true); Shell.go(Scene, { dest: r.visit.dest }); return; }
          toast(r && r.why === 'out' ? '🏠 Away at a friend’s' : '🐾', 2200); return;
        }
        try { Sound.fanfare ? Sound.fanfare() : Sound.tap(); } catch (e) { /* 무시 */ }
        close(true); Shell.go(Scene, { dest: dk });
      }
      function close(silent) {
        if (!root) return; const r = root; root = null; busy = false;
        r.classList.remove('in'); setTimeout(() => r.remove(), RM_() ? 0 : 180);
        if (!silent && opener && opener.isConnected) try { opener.focus(); } catch (e) { /* 무시 */ }
      }
      return { open, close, get open_() { return !!root; } };
    })();

    /* ───────── 현장 (Scene) ───────── */
    const Scene = (() => {
      let st = null;      // { v, dest, stage, bgEl, W, H, tf, token, edit, pet, timers[] }
      const later = (f, ms) => { const t = setTimeout(() => { if (st) f(); }, ms); if (st) st.timers.push(t); return t; };
      function geo() {
        const r = st.stage.getBoundingClientRect(), W = r.width || 1, H = r.height || 1, [bw, bh] = DATA.dest[st.dest].size || [1536, 1024];
        const s = Math.max(W / bw, H / bh), dw = bw * s, dh = bh * s, ox = (W - dw) / 2, oy = (H - dh) / 2;
        { const tb = document.querySelector('.app .top'), hb = tb ? Math.max(0, tb.getBoundingClientRect().bottom - r.top) : 60; st.root.querySelector('.pk-room').style.setProperty('--hud', Math.round(hb + 6) + 'px'); }      // 떠 있는 시간·도구는 머리줄 바로 아래
        st.W = W; st.H = H; st.g = { s, dw, dh, ox, oy, top: Math.min(0.9, Math.max(0, (oy + 0.36 * dh) / H)) };
        st.U = Math.min(dw, Math.max(W, H * 0.8));      // 크기 기준 폭: 가로 무대(3:2)에 맞춘 크기 비율이 세로 폰에서 너무 작아지지 않게 (넓은 화면에서는 무대 폭 그대로)
        st.bgEl.style.cssText = `left:${ox}px;top:${oy}px;width:${dw}px;height:${dh}px`;
      }
      const sizeOf = (v) => (v.prop ? v.w : C.famOf(v).w) * st.U;
      const clampPos = (v, x, y) => { const sz = sizeOf(v), b = v.bounds || [0, 0, 1, 1], hw = Math.max(0.02, ((v.ground[0] - b[0]) * sz) / st.W), hw2 = Math.max(0.02, ((b[2] - v.ground[0]) * sz) / st.W);
        return [Math.min(1 - hw2, Math.max(hw, x)), Math.min(0.985, Math.max(st.g.top + 0.02, y))]; };
      /* 가구 한 개: 캔버스(512×512 정사각) 하나 = 본체 · 앞면(펫 위) · 누르는 영역(실제 외곽) */
      function itemBox(id) {
        const v = C.ITEM[id], at = Pet.S.picnic.scene[st.dest].items[id]; if (!v || !at) return null;
        const sz = sizeOf(v), gx = at.x * st.W, gy = at.y * st.H;
        return { v, sz, gx, gy, L: gx - v.ground[0] * sz, T: gy - v.ground[1] * sz, z: 10 + Math.round(at.y * 1000) * 3, pt: (p) => [gx + (p[0] - v.ground[0]) * sz, gy + (p[1] - v.ground[1]) * sz] };
      }
      function drawItems() {
        st.layer.replaceChildren(); st.boxes = {};
        Object.keys(Pet.S.picnic.scene[st.dest].items).forEach((id) => {
          const bx = itemBox(id); if (!bx) return; st.boxes[id] = bx; const { v, sz, L, T, z } = bx, b = v.bounds || [0, 0, 1, 1];
          const base = mk('div', 'pk-it', img(v.img)); base.style.cssText = `left:${L}px;top:${T}px;width:${sz}px;height:${sz}px;z-index:${z}`; base.dataset.id = id;
          const hit = mk('button', 'pk-hit'); hit.type = 'button'; hit.dataset.id = id; hit.setAttribute('aria-label', C.itemName(v));
          hit.style.cssText = `left:${b[0] * 100}%;top:${b[1] * 100}%;width:${(b[2] - b[0]) * 100}%;height:${(b[3] - b[1]) * 100}%`;
          base.appendChild(hit); st.layer.appendChild(base);
          if (v.front) { const fr = mk('div', 'pk-it pk-front', img(v.front)); fr.style.cssText = `left:${L}px;top:${T}px;width:${sz}px;height:${sz}px;z-index:${z + 2}`; fr.dataset.of = id; st.layer.appendChild(fr); }
          if (v.ball) {      // 돗자리 세트의 공: 한 개만 (놀이가 끝나면 돗자리의 제자리로)
            const act = C.famOf(v).act.ball, bs = act.canvasWidth * sz, [px, py] = bx.pt(act.startOnMat), bb = v.ballBounds || [0, 0, 1, 1];
            const ball = mk('div', 'pk-it pk-ball', img(v.ball)); ball.style.cssText = `left:${px - act.anchorOnBall[0] * bs}px;top:${py - act.anchorOnBall[1] * bs}px;width:${bs}px;height:${bs}px;z-index:${z + 2}`;
            const bh = mk('button', 'pk-hit pk-ballhit'); bh.type = 'button'; bh.dataset.id = id; bh.dataset.ball = '1'; bh.setAttribute('aria-label', 'Volleyball');
            bh.style.cssText = `left:${bb[0] * 100 - 15}%;top:${bb[1] * 100 - 15}%;width:${(bb[2] - bb[0]) * 100 + 30}%;height:${(bb[3] - bb[1]) * 100 + 30}%`;
            ball.appendChild(bh); ball.dataset.of = id; st.layer.appendChild(ball); bx.ball = ball;
          }
        });
      }
      /* 펫: 방에서 쓰는 그림(품종·성장 단계·액세서리 그대로) */
      function petEl() {
        const d = Pet.S.dog, pid = petId(breedOf(d.breed)), fr = frameOf(pid, true), bb = typeof Baby !== 'undefined' ? Baby.key(pid) : '';
        PetSheet.ensureCSS();
        const inner = bb ? `<span class="pet-spr big baby" style="${Baby.roomStyle(pid, fr, 0)}"></span><style>${Baby.hideCss(pid)}</style><span class="bb-acc" style="${Baby.accStyle(pid, fr)}">${PetAcc.layer(Baby.accKey(pid), fr, Pet.accOf())}</span>`
          : `<span class="pet-spr big" data-sheet="${pid}" style="${sprStyle(pid, 'normal', fr)}"></span>${petAccSVG(pid, fr)}${PetAcc.layer(pid, fr, Pet.accOf())}`;
        const e = mk('div', 'rm-dog pk-pet' + (bb ? ' baby' : ''), `<div class="rm-flip"><div class="rm-hop"><div class="pet-body">${inner}</div></div></div><i class="pk-zz" aria-hidden="true" hidden>z<b>z</b></i>`);
        e.dataset.expr = 'normal'; e.style.setProperty('--face', 1);
        return { el: e, pid, fr, bb, ar: fr[2] / fr[3], size: 1 };      // 모든 펫 같은 크기
      }
      const baseH = () => Math.max(40, Math.min(st.H * 0.3, st.U * 0.15 * st.pet.size));
      function setPet(x, y, hgt, z, ms) {
        const P = st.pet, h0 = hgt || baseH(), w0 = h0 * P.ar;
        P.x = x; P.y = y; P.h = h0;
        const s = P.el.style; s.setProperty('transition', ms && !RM_() ? `left ${ms}ms linear, top ${ms}ms linear, width ${Math.min(ms, 300)}ms ease, height ${Math.min(ms, 300)}ms ease` : 'none', 'important');      // .rm-dog의 transition:none!important를 이김
        s.left = (x - w0 / 2) + 'px'; s.top = (y - h0) + 'px'; s.width = w0 + 'px'; s.height = h0 + 'px'; s.zIndex = z != null ? z : 10 + Math.round(y / st.H * 1000) * 3 + 1;
      }
      /* 텐트 낮잠: 방에서 쓰는 '자는 그림'(눈 감고 웅크림)으로 바꿈 — 깨면(표정이 바뀌면) 원래대로. 자는 그림이 없는 펫은 Zzz만. 돌려주는 값 = 그림에 Z가 이미 있음 */
      function sleepPose(on) {
        const P = st.pet, body = P.el.querySelector('.pet-body'); if (!body) return false;
        const spr = body.querySelector('.pet-spr'), old = body.querySelector('.pk-slp');
        if (old) { clearInterval(old._t); old.remove(); }
        if (spr) spr.style.visibility = '';
        P.el.classList.remove('pk-asleep'); if (!on || !spr) return false;
        let CL = null; try { CL = P.bb ? Baby.clip(P.pid) : (typeof PET_CLIPS !== 'undefined' ? PET_CLIPS[P.pid] : null); } catch (e) { CL = null; }
        const q = CL && CL.seq && CL.seq.sleep; if (!q || !q.length) return false;
        const el = document.createElement('span'); el.className = 'pet-clip pk-slp' + (P.bb ? ' baby' : '');
        el.style.cssText = P.bb ? Baby.roomStyle(P.pid, P.fr, 0) : `${sprStyle(P.pid, 'normal', P.fr)};background-image:url(${CL.img});background-size:${CL.cols * 100}% ${CL.rows * 100}%`;
        spr.after(el);
        let i = 1, lie = CL.seq.lie2 ? CL.seq.lie2[0] : null;
        const show = () => { let f; if (lie != null) { f = lie; lie = null; } else { f = q[Math.min(q.length - 1, i)]; i = i >= q.length - 1 ? 1 : i + 1; } el.style.backgroundPosition = `${(f % CL.cols) / Math.max(1, CL.cols - 1) * 100}% ${Math.floor(f / CL.cols) / Math.max(1, CL.rows - 1) * 100}%`; el.dataset.f = f; };
        show(); el._t = setInterval(() => { if (!el.isConnected) { clearInterval(el._t); return; } show(); }, (CL.ms && CL.ms.sleep) || 900);
        spr.style.visibility = 'hidden'; P.el.classList.add('pk-asleep');
        return !!(CL.zzIn && CL.zzIn.sleep);
      }
      function expr(e) { const P = st.pet; if (P.el.classList.contains('pk-asleep')) sleepPose(false); if (P.bb) return; const sp = P.el.querySelector('.pet-spr'); if (sp) try { PetSheet.apply(sp, P.pid, e); } catch (er) { /* 무시 */ } }
      function face(dir) { if (NO_FLIP.has(st.pet.pid)) return; st.pet.el.style.setProperty('--face', dir); }
      function walkTo(x, y, hgt, z) {
        { const P = st.pet; if (P.out && !(z != null && P.out.z === z)) { const o = P.out; P.out = null; const sc = st, tk = st.token; return o().then(() => (st === sc && st.token === tk ? walkTo(x, y, hgt, z) : null)); } }      // 300단계: 가구 안·위에 있으면 먼저 뛰어 내려와서(텐트는 입구로) 걸음 — 몸이 가구를 통과하지 않게
        return new Promise((done) => {
          const P = st.pet, dist = Math.hypot(x - P.x, y - P.y), ms = dist < 3 ? 0 : Math.max(220, dist / 150 * 1000);
          if (Math.abs(x - P.x) > 2) face(x > P.x ? 1 : -1);
          const body = P.el.querySelector('.pet-body'); if (ms) body.classList.add('walk');
          setPet(x, y, hgt, z, ms); P.el.querySelector('.pk-zz').hidden = true;
          later(() => { body.classList.remove('walk'); done(); }, RM_() ? 0 : ms);
        });
      }
      /* 300단계: 가구 위·안으로 뛰어오르기·뛰어내리기 — 포물선, 꼭대기에서 발이 apex(무대 y)보다 위 → 그때 앞뒤(z)를 바꿈 (몸이 테두리·앞판을 통과하지 않게) */
      function hopTo(x, y, hgt, zEnd, apex) {
        return new Promise((done) => {
          const P = st.pet, x0 = P.x, y0 = P.y, h0 = P.h, h1 = hgt || baseH(), z0 = P.el.style.zIndex === '' ? null : +P.el.style.zIndex;
          if (zEnd == null) zEnd = 10 + Math.round(y / st.H * 1000) * 3 + 1;      // 내려앉을 땅 자리의 앞뒤 (공중 높이로 정하지 않음)
          const top = Math.min(apex == null ? Infinity : apex, Math.min(y0, y) - h1 * 0.12), A = Math.max(h1 * 0.18, (y0 + y) / 2 - top), T = RM_() ? 0 : Math.round(Math.max(460, Math.min(820, 360 + Math.hypot(x - x0, y - y0) * 2.2)));
          if (Math.abs(x - x0) > 2) face(x > x0 ? 1 : -1);
          P.el.querySelector('.pk-zz').hidden = true; P.el.querySelector('.pet-body').classList.remove('walk');
          window.__pkHop = (window.__pkHop || 0) + 1;
          if (!T) { setPet(x, y, h1, zEnd); done(); return; }
          const sc = st, tk = st.token, t0 = performance.now();
          const step = () => {
            if (st !== sc || st.token !== tk) { done(); return; }
            const t = Math.min(1, (performance.now() - t0) / T);
            setPet(x0 + (x - x0) * t, y0 + (y - y0) * t - 4 * A * t * (1 - t), h0 + (h1 - h0) * t, t >= 0.5 ? zEnd : z0);
            if (t < 1) requestAnimationFrame(step); else done();
          };
          requestAnimationFrame(step);
        });
      }
      /* 효과(물보라·모래·참새): 원본 시트의 칸과 시간 그대로 */
      function fx(key, clip, x, y, w, z, opt) {
        const F = DATA.fx[key]; if (!F) return null; const [fw, fh] = F.frame, hgt = w * fh / fw, c = F.clips[clip];
        const e = mk('div', 'pk-fx'); e.style.cssText = `left:${x - F.anchor[0] * w}px;top:${y - F.anchor[1] * hgt}px;width:${w}px;height:${hgt}px;z-index:${z};background-image:url("${F.img}");background-size:${F.cols * 100}% ${(F.rows || 1) * 100}%`;
        if (opt && opt.flip) e.style.transform = 'scaleX(-1)';
        st.layer.appendChild(e);
        let k = 0; const step = () => {
          if (!st || !e.isConnected || e.dataset.stop) return;      // 멈춘 효과(앉은 참새)는 그 칸 그대로
          const fi = c.frames[k % c.frames.length], col = fi % F.cols, row = Math.floor(fi / F.cols);
          e.style.backgroundPosition = `${F.cols > 1 ? col / (F.cols - 1) * 100 : 0}% ${(F.rows || 1) > 1 ? row / (F.rows - 1) * 100 : 0}%`;
          const ms = Array.isArray(c.frameMs) ? c.frameMs[k % c.frameMs.length] : (c.frameMs || 120); k++;
          if (c.loop || k < c.frames.length) later(step, ms); else if (!(opt && opt.keep)) later(() => e.remove(), ms);
        };
        step(); return e;
      }
      /* 새집 방문: 참새 한 마리가 날아와 실제 입구에 앉음 → 안으로 들어가 가려짐 → 잠시 뒤 같은 입구에서 나와 → 날아감
         (한 번에 한 마리 · 새집을 치우거나 바꾸면 그 자리에서 정리 · 장면을 떠나면 타이머와 함께 정리) */
      function birdVisit(id, done) {
        if (!st || st.bird) return false;
        const bx = st.boxes[id]; if (!bx) return false;
        const F = DATA.fx.sparrow, [ex, ey] = bx.pt(bx.v.entrance || [0.5, 0.4]), w = bx.sz * 0.3, hgt = w * F.frame[1] / F.frame[0], z = bx.z + 2;
        const fromR = Math.random() < 0.5, sx = fromR ? st.W + w : -w, sy = Math.max(10, ey - st.H * 0.25);
        const bird = fx('sparrow', 'fly', sx, sy, w, z, { keep: true }); if (!bird) return false;
        st.bird = bird; bird.classList.add('pk-bird'); const flip = fromR ? 'scaleX(-1)' : 'none';      // 그림은 오른쪽을 봄 → 오른쪽에서 오면 왼쪽을 보게
        bird.style.transform = flip; bird.style.transformOrigin = '50% 58%';
        /* 참새 머리 위 20코인 말풍선: 누르면 코인 (90초 창마다 한 번 · 받은 창은 기록이라 새로 고쳐도 다시 안 줌) */
        try {
          const win = Math.floor((Pet.now() - st.v.from) / 90000), rid = 'picnic:bird:' + st.v.id + ':' + win;
          if (!(Pet.S.seen && Object.prototype.hasOwnProperty.call(Pet.S.seen, rid))) {
            const sc0 = st, bb = mk('button', 'pk-cbb sep', '<b>20</b><i class="pk-cbc"></i>'); bb.type = 'button'; bb.setAttribute('aria-label', 'Sparrow, 20 coins'); bb.style.visibility = 'hidden';
            ['pointerdown', 'pointerup', 'touchstart', 'mousedown'].forEach((t) => bb.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
            st.stage.appendChild(bb); let live = true; bird.style.pointerEvents = 'auto'; bird.style.cursor = 'pointer';
            const claim = (ev) => {
              if (ev) ev.stopPropagation(); if (!live || st !== sc0) return;
              let r = null; try { const w = Pet.picnicNow(); if (w && w.id === sc0.v.id) r = Pet.judge(rid, 'bonus', 'picnic', 'Sparrow', 20); } catch (e) { r = null; }
              if (!(r && (r.dup || (r.ok && !r.queued && r.delta === 20)))) return;
              live = false; bird.style.pointerEvents = 'none'; bb.classList.add('pop'); try { Sound.cash(); } catch (e) { /* 무시 */ } setTimeout(() => bb.remove(), 600);
            };
            bb.addEventListener('click', claim); bird.addEventListener('click', claim);
            const track = () => {
              if (!live || !bird.isConnected || st !== sc0) { if (live) bb.remove(); return; }
              const rb = bird.getBoundingClientRect(), rs = sc0.stage.getBoundingClientRect();
              bb.style.left = (rb.left + rb.width / 2 - rs.left) + 'px'; bb.style.top = (rb.top - rs.top - 2) + 'px';
              bb.style.visibility = (+getComputedStyle(bird).opacity) < 0.6 ? 'hidden' : 'visible'; requestAnimationFrame(track);
            };
            requestAnimationFrame(track);
          }
        } catch (e) { /* 말풍선 없이 평소처럼 */ }
        const gone = () => !st || !bird.isConnected || !st.boxes[id] || st.boxes[id].v !== bx.v || st.boxes[id].gx !== bx.gx || st.boxes[id].gy !== bx.gy;      // 새집을 치우거나 옮기면 그만
        const end = () => { if (bird.isConnected) bird.remove(); if (st && st.bird === bird) st.bird = null; if (done) done(); };
        const pose = (clip) => { const fi = F.clips[clip].frames[0]; bird.style.backgroundPosition = `${fi / (F.cols - 1) * 100}% 0%`; };
        const at = (x, y) => { bird.style.left = (x - F.anchor[0] * w) + 'px'; bird.style.top = (y - F.anchor[1] * hgt) + 'px'; };
        bird.style.transition = RM_() ? 'none' : 'left 1.1s ease-out, top 1.1s ease-out';
        requestAnimationFrame(() => at(ex, ey));
        const step = (f, ms) => later(() => { if (gone()) { end(); return; } f(); }, ms);
        step(() => { bird.dataset.stop = '1'; pose('perched'); }, 1150);                                                  // 입구에 앉음
        step(() => { bird.style.transition = 'opacity .35s, transform .35s'; bird.style.transform = flip + ' scale(.55)'; bird.style.opacity = '0'; }, 2300);      // 안으로
        step(() => { bird.style.transform = flip + ' scale(.55)'; }, 2700);
        step(() => { pose('perched'); bird.style.transform = flip; bird.style.opacity = '1'; }, 2700 + 2600 + Math.random() * 1500 | 0);      // 같은 입구에서 나옴
        step(() => { delete bird.dataset.stop; const fi = F.clips.fly.frames; let k = 0; const flap = () => { if (!bird.isConnected) return; bird.style.backgroundPosition = `${fi[k++ % fi.length] / (F.cols - 1) * 100}% 0%`; later(flap, 90); }; flap();
          bird.style.transform = fromR ? 'none' : 'scaleX(-1)'; bird.style.transition = 'left 1.2s ease-in, top 1.2s ease-in'; at(fromR ? -w : st.W + w, Math.max(-hgt, ey - st.H * 0.45)); }, 2700 + 2600 + 1500 + 700);      // 날아감 (온 쪽의 반대로)
        later(() => end(), 2700 + 2600 + 1500 + 700 + 1300);
        return true;
      }
      /* 새집이 놓여 있으면 가끔 참새가 들름 (마당이 보일 때만 · 꾸미는 중에는 쉼) */
      function birdLoop(first) {
        later(() => { if (!st) return; if (!st.edit && !st.bird) { const id = Object.keys(st.boxes).find((k) => { const v = st.boxes[k].v; return !v.prop && C.famOf(v).kind === 'birdVisit'; }); if (id) birdVisit(id); } birdLoop(false); }, first ? 5000 + Math.random() * 4000 : 22000 + Math.random() * 18000);
      }
      /* ── 298단계: 마당 놀이기구 — 트램폴린(세 번 점프) · 그네(앉아서 흔들) · 미끄럼틀(발판 세 개 → 꼭대기 → 미끄러져 착지)
         · 동작 계산과 기구 그리기 = window.LingoPetYardPlay (yard_play.js · 512×512 기구 칸 좌표)
         · 한 프레임: 뒤 캔버스(기구 · 그네 줄·좌석 · 눌린 매트) → 펫(자세 그림) → 앞 캔버스(미끄럼틀 앞 턱) · 그동안 원래 기구 그림은 숨김
         · 펫 자세: PICNIC_DATA.yardPets[품종][아기|청년] (말티즈 = 놀이터 시트 8자세 · 다른 품종 = 마당 행동 시트, 앉기·미끄럼은 방에서 쓰는 몸)
         · 크기: 자세마다 정한 상자(기구 칸 비율) 안에 가로·세로 모두 맞춤 · 아기 ×0.79 · 액세서리(머리·목)는 행동 시트와 같은 계산
         · 끝·취소(다른 기구 누르기·꾸미기·옮기기·크기 바뀜·장면 떠나기) → stopYardAction → 기구 그림 되돌리고 펫은 그 자리 땅 위로 */
      const YP_BOX = { prepare: [0.31, 0.166], land: [0.31, 0.166], jump: [0.34, 0.218], walk: [0.31, 0.224], step: [0.31, 0.224], sit: [0.25, 0.252], climb: [0.285, 0.252], slide: [0.30, 0.218] };
      const YP_AX = { slide: 0.43, climb: 0.44 }, YP_FRONT = new Set(['sit', 'climb', 'slide']);
      const ypImgs = new Map(), bodyBB = new Map();
      /* 방에서 쓰는 몸의 실제 그림 외곽: 지금 보이는 표정 칸을 작은 캔버스에 그려 알파로 잼 (품종·아기·표정마다 한 번) → 펫 상자 높이 기준 비율 */
      async function bodyFit(P) {
        try {
          const sp = P.el.querySelector('.pet-spr'); if (!sp) return null;
          const a = P.el.getBoundingClientRect(), c = sp.getBoundingClientRect(), H0 = a.height || 1, cs = getComputedStyle(sp), m = /url\(["']?(.*?)["']?\)$/.exec(cs.backgroundImage); if (!m) return null;
          const bs = cs.backgroundSize.split(' ').map(parseFloat), bp = cs.backgroundPosition.split(' ').map(parseFloat);
          const cols = Math.max(1, Math.round(bs[0] / 100)), rows = Math.max(1, Math.round((bs[1] || bs[0]) / 100)), col = cols > 1 ? Math.round(bp[0] / 100 * (cols - 1)) : 0, row = rows > 1 ? Math.round((bp[1] || 0) / 100 * (rows - 1)) : 0;
          const key = m[1].length + ':' + m[1].slice(-120) + '|' + cols + 'x' + rows + '@' + col + ',' + row;
          let bb = bodyBB.get(key);
          if (!bb) {
            const im = await ypImg(m[1]), cw = im.naturalWidth / cols, ch = im.naturalHeight / rows, N = 160, cv = document.createElement('canvas'); cv.width = cv.height = N;
            const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, col * cw, row * ch, cw, ch, 0, 0, N, N);
            const d = g.getImageData(0, 0, N, N).data; let x0 = N, y0 = N, x1 = -1, y1 = -1;
            for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
            bb = x1 < 0 ? null : [x0 / N, y0 / N, (x1 - x0 + 1) / N, (y1 - y0 + 1) / N]; if (bb) bodyBB.set(key, bb);
          }
          if (!bb) return null;
          const L = (c.left - a.left) / H0, T = (c.top - a.top) / H0, W = c.width / H0, HH = c.height / H0;
          return { cw: W * bb[2], ch: HH * bb[3], ox: L + W * (bb[0] + bb[2] / 2), oy: T + HH * (bb[1] + bb[3]) };      // 그림 폭·높이와 발밑 가운데 (펫 상자 높이 = 1)
        } catch (e) { return null; }
      }
      const ypImg = (src) => { if (!ypImgs.has(src)) { const im = new Image(); im.src = src; ypImgs.set(src, im.decode().then(() => im).catch((e) => { ypImgs.delete(src); throw e; })); } return ypImgs.get(src); };
      async function playEquip(bx, ok, scene) {
        const eng = window.LingoPetYardPlay, v = bx.v, P = st.pet; if (!eng || !v.rig || !v.art) return;
        const age = typeof Baby !== 'undefined' && Baby.stage() === 'baby' ? 'baby' : 'young', PD = ((DATA.yardPets || {})[P.pid] || {})[age] || null;
        const keys = v.fam === 'swing' ? ['frame', 'seat'] : ['base'];
        let art = null, sheet = null;
        try { art = Object.fromEntries(await Promise.all(keys.map(async (k) => [k, await ypImg(v.art[k])]))); } catch (e) { return; }
        if (PD) sheet = await ypImg(PD.sheet).catch(() => null);
        if (!ok()) return;
        const reduced = RM_(), k = 1 * (age === 'baby' ? 0.79 : 1);      // 큰 종도 상자 안 · 아주 작은 종(햄스터)은 너무 작아지지 않게
        const Zr = Math.max(0.6, Math.min(2.4, baseH() * 0.86 / (YP_BOX.walk[1] * bx.sz * k)));      // 302: 놀이기구에서도 펫 몸집이 땅에서와 같게
        const boxPx = (pose) => { const b = YP_BOX[pose] || YP_BOX.walk; return [b[0] * bx.sz * k * Zr, b[1] * bx.sz * k * Zr]; };
        const bodyH = (pose) => boxPx(pose)[1] / 0.86;      // 방에서 쓰는 몸: 그림이 상자 높이의 약 86%
        const cxw = (x, w) => Math.min(st.W - 4 - w / 2, Math.max(4 + w / 2, x)), petW = () => baseH() * (P.ar || 1);      // 303: 기구가 화면 가장자리에 걸려도 펫은 화면 밖으로 나가지 않게
        const s0 = eng.sample(v, 0, reduced), [ex0, ey] = bx.pt([s0.x, s0.y]), ex = cxw(ex0, petW());
        await walkTo(ex, ey, bodyH('walk'), bx.z + 1); if (!ok()) return;
        /* 캔버스 두 장 (기구 칸과 같은 자리 · itemBox 그대로) */
        const dpr = Math.min(2.5, window.devicePixelRatio || 1), cv = (z) => { const c = mk('canvas', 'pk-ycv'); c.width = c.height = Math.max(64, Math.round(bx.sz * dpr)); c.style.cssText = `left:${bx.L}px;top:${bx.T}px;width:${bx.sz}px;height:${bx.sz}px;z-index:${z}`; st.layer.appendChild(c); const g = c.getContext('2d'); g.setTransform(c.width / eng.size, 0, 0, c.width / eng.size, 0, 0); return { c, g }; };
        const back = cv(bx.z), front = cv(bx.z + 2), baseEl = st.layer.querySelector(`.pk-it[data-id="${v.id}"]`), baseImg = baseEl && baseEl.querySelector('img');
        if (baseImg) baseImg.style.opacity = '0';      // 그네의 빈 좌석이 뒤에 남지 않게
        /* 펫 자세 그림 (한 칸) + 액세서리 */
        const sp = mk('div', 'pk-ypet', '<span class="pk-ysp"></span>'), spr = sp.firstChild, wear = (typeof actionWear === 'function' ? actionWear() : []).map((w) => { const im = mk('img', 'pk-yw'); im.alt = ''; im.draggable = false; sp.appendChild(im); return Object.assign({ im }, w); });
        sp.style.zIndex = bx.z + 1; st.layer.appendChild(sp);
        if (sheet) { spr.style.backgroundImage = `url("${sheet.src}")`; spr.style.backgroundSize = `${PD.cols * 100}% ${PD.rows * 100}%`; }
        P.el.classList.add('pk-yride'); face(1); expr('happy'); P.el.querySelector('.pk-zz').hidden = true;
        const BODY = PD && sheet && Object.keys(YP_BOX).every((q) => PD.fr[q]) ? null : await bodyFit(P);      // 자세 그림이 없는 자세가 있으면 몸 외곽을 잼
        if (!ok()) { P.el.classList.remove('pk-yride'); back.c.remove(); front.c.remove(); sp.remove(); if (baseImg) baseImg.style.opacity = ''; return; }
        let last = s0, shown = '', run = null;
        const body = P.el.querySelector('.pet-body');
        function pose(s) {
          const [px0, py] = bx.pt([s.x, s.y]), fr = sheet && PD.fr[s.pose], px = cxw(px0, Math.min(boxPx(s.pose)[0], petW()));
          if (fr) {
            const [bw, bh] = boxPx(s.pose), D = Math.min(bw / fr.bb[2], bh / fr.bb[3]), ax = fr.bb[0] + (YP_AX[s.pose] || 0.5) * fr.bb[2], ay = fr.bb[1] + fr.bb[3], fx = fr.face < 0 ? -1 : 1;
            sp.style.cssText = `z-index:${bx.z + 1};left:${(px - ax * D).toFixed(1)}px;top:${(py - ay * D).toFixed(1)}px;width:${D.toFixed(1)}px;height:${D.toFixed(1)}px;transform-origin:${(ax * 100).toFixed(2)}% ${(ay * 100).toFixed(2)}%;transform:rotate(${(s.angle || 0).toFixed(4)}rad) scale(${((s.sx || 1) * fx).toFixed(4)},${(s.sy || 1).toFixed(4)})`;
            if (shown !== 'sp:' + s.pose) {
              shown = 'sp:' + s.pose; P.el.style.visibility = 'hidden';
              spr.style.backgroundPosition = `${(fr.i % PD.cols) * 100 / Math.max(1, PD.cols - 1)}% ${Math.floor(fr.i / PD.cols) * 100 / Math.max(1, PD.rows - 1)}%`;
              const W = fr.wear || {}, head = W.head, neck = W.neck, hw = W.headWidth || (head && neck ? Math.max(0.17, Math.min(0.7, Math.hypot(head[0] - neck[0], head[1] - neck[1]) * 1.03)) : 0.35);
              for (const w of wear) {      // 행동 시트와 같은 계산 (action-player.js)
                const p = W[w.slot], vv = w.slot === 'head' && w.meta.v.right && !YP_FRONT.has(s.pose) ? w.meta.v.right : w.meta.v.front;
                w.im.hidden = !p || !vv; if (w.im.hidden) continue;
                const ww = hw * w.meta.k, hh = ww * vv.ah / vv.aw, mirror = fx < 0 && vv === w.meta.v.right, axw = mirror ? 1 - vv.px : vv.px, side = w.meta.anchor === 'sideFur';
                w.im.src = new URL(vv.img, document.baseURI).href;
                w.im.style.cssText = `width:${ww * 100}%;height:${hh * 100}%;left:${(p[0] + (side ? fx * hw * 0.18 : 0) - axw * ww) * 100}%;top:${(p[1] + (side ? hw * 0.16 : 0) - vv.py * hh) * 100}%;transform:${mirror ? 'scaleX(-1)' : 'none'}`;
              }
            }
            sp.hidden = false;
          } else {      // 이 자세 그림이 없는 품종: 방에서 쓰는 몸 그대로 (앉기·미끄럼)
            if (shown !== 'body:' + s.pose) { shown = 'body:' + s.pose; sp.hidden = true; P.el.style.visibility = ''; body.classList.toggle('walk', s.pose === 'walk' || s.pose === 'step'); }
            if (BODY) {      // 몸 그림이 상자(가로·세로) 안에 들어가게 · 발밑(엉덩이) 가운데가 놀이 위치에
              const [bw, bh] = boxPx(s.pose), h = Math.min(bh / BODY.ch, bw / BODY.cw, baseH()), es = P.el.style;
              P.x = px; P.y = py; P.h = h; es.setProperty('transition', 'none', 'important');
              es.left = (px - BODY.ox * h).toFixed(1) + 'px'; es.top = (py - BODY.oy * h).toFixed(1) + 'px'; es.width = (h * P.ar).toFixed(1) + 'px'; es.height = h.toFixed(1) + 'px'; es.zIndex = bx.z + 1;
              es.setProperty('--yo', `${(BODY.ox * h).toFixed(1)}px ${(BODY.oy * h).toFixed(1)}px`);
            } else setPet(px, py, Math.min(bodyH(s.pose), baseH()), bx.z + 1);
            P.el.style.setProperty('--yr', (s.angle || 0).toFixed(4) + 'rad'); P.el.style.setProperty('--ysx', (s.sx || 1).toFixed(4)); P.el.style.setProperty('--ysy', (s.sy || 1).toFixed(4));
          }
        }
        function frame(s) {
          last = s; scene.ypState = s;
          back.g.clearRect(0, 0, eng.size, eng.size); eng.paintBack(back.g, v, art, s);
          pose(s);
          front.g.clearRect(0, 0, eng.size, eng.size); eng.paintFront(front.g, v, art, s);
        }
        const restore = (cut) => {
          if (run) run.cancel();
          back.c.remove(); front.c.remove(); sp.remove(); if (baseImg) baseImg.style.opacity = '';
          P.el.classList.remove('pk-yride'); P.el.style.visibility = ''; ['--yr', '--ysx', '--ysy', '--yo'].forEach((n) => P.el.style.removeProperty(n)); body.classList.remove('walk');
          scene.ypState = null;
          if (st === scene) {
            const gy = v.rig.bounds[3] - 0.006, [gx0, gyy] = bx.pt([Math.min(0.95, Math.max(0.05, last.x)), Math.max(last.y, gy)]), gx = cxw(gx0, petW()), gY = Math.min(st.H * 0.99, gyy);
            const [cx0, cy] = bx.pt([last.x, last.y]);
            /* 12.77.5: 타는 도중에 끊기면(다른 가구를 누름) 높은 데에서 땅으로 '순간이동'하지 않음 — 타던 자리에 두고, 다음 걸음 앞에 뛰어내리게 함 */
            if (cut === true && !RM_() && gY - cy > baseH() * 0.22) {
              setPet(cxw(cx0, petW()), cy, baseH(), bx.z + 1);
              const out = () => hopTo(gx, gY, baseH(), bx.z + 1, cy - baseH() * 0.12); out.z = -1; P.out = out;
            } else setPet(gx, gY, baseH(), bx.z + 1);      // 펫은 그 자리 땅 위로
          }
        };
        st.endAction = restore; scene.ypOn = v.id;
        try {
          run = eng.play(v, { onFrame: frame, reduced });
          const done = await run.finished;
          if (done && ok()) { try { Sound.pop(); } catch (e) { /* 무시 */ } }
        } catch (e) { console.warn('yard play', e); }
        finally {
          if (scene.endAction === restore) { restore(); scene.endAction = null; }
          if (scene.ypOn === v.id) scene.ypOn = null;
          if (ok()) { expr('normal'); st.lastAct = Date.now(); }
        }
      }
      function affPop() {      // 펫 머리 위 하트 +1
        if (!st) return; const P = st.pet, e = mk('i', 'pk-aff', `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3.6 12.9A5 5 0 0 1 12 6.1a5 5 0 0 1 8.4 6.8z" fill="#FF6F91"/></svg><b>+1</b>`); e.style.left = P.x + 'px'; e.style.top = Math.max(4, P.y - P.h - 6) + 'px'; st.layer.parentNode.appendChild(e); setTimeout(() => e.remove(), 1400);
        try { Sound.pop(); } catch (er) { /* 무시 */ }
      }
      /* 가구를 짧게 누름 → 펫이 입구·접근점까지 걸어가서 그 가구의 동작 */
      async function act(id, isBall) {
        const bx = st.boxes[id]; if (!bx) return;
        if (!bx.v.prop && C.famOf(bx.v).kind === 'display') {      // 12.77.5: 장식(조각상)은 통통 튀기만 — 지금 하던 놀이를 끊지 않음 (풀장에서 놀다가 조각상을 누르면 펫이 튀어나오던 것)
          { let r = null; try { r = Pet.picnicAff(st.dest); } catch (e) { r = null; } if (r && r.ok && r.gain > 0) affPop(); }
          try { Sound.tap(); } catch (e) { /* 무시 */ } const it = st.layer.querySelector(`.pk-it[data-id="${id}"]`); if (it) { it.classList.remove('pk-bop'); void it.offsetWidth; it.classList.add('pk-bop'); } return;
        }
        st.lastAct = Date.now() + 15000;      // 놀이 중에는 저절로 돌아다니지 않음 (돌아다니기가 놀이를 끊지 않게)
        stopYardAction();
        const scene = st;
        const tok = ++st.token, ok = () => st === scene && st.token === tok, v = bx.v, kind = v.prop ? v.kind : C.famOf(v).kind, A = v.prop ? v.act : (C.famOf(v).act || {});
        const fitH = () => baseH();      // 302: 놀이 중에도 펫 몸집은 땅에서와 같게 (기구 크기에 맞춰 줄이지 않음)
        /* 12.77.5: 서는 자리가 맨 아래 가운데의 Bring Home 단추 밑이면 가구 반대쪽에 섬 (작은 펫이 단추에 다 가려졌음) */
        const underHome = (x, y) => { try { const hb = st.root.querySelector('.pk-home'); if (!hb) return false; const r = hb.getBoundingClientRect(), s = st.stage.getBoundingClientRect(), pad = baseH() * st.pet.ar * 0.3; return y > r.top - s.top + 6 && x > r.left - s.left - pad && x < r.right - s.left + pad; } catch (e) { return false; } };
        const near = () => { const gy = Math.min(st.H * 0.995, bx.gy + 4), sd = st.pet.x < bx.gx ? -1 : 1, half = baseH() * (st.pet.ar || 1) / 2 + 4, at = (d) => Math.min(st.W - half, Math.max(half, bx.gx + bx.sz * 0.36 * d)), bad = (x) => underHome(x, gy) || covered(x, gy) > 0.3; return [bad(at(sd)) && !bad(at(-sd)) ? at(-sd) : at(sd), gy]; };      // 12.77.5: 0.985 → 0.995 — 가구를 맨 아래(0.985)에 두면 서는 자리가 가구와 같은 높이가 돼 앞면(풀장 테두리) 뒤로 숨었음. 가구보다 조금 아래에 서야 앞에 그려짐
        expr('normal');
        { let r = null; try { r = Pet.picnicAff(st.dest); } catch (e) { r = null; } if (r && r.ok && r.gain > 0) affPop(); }      // 298·323단계: 어떤 가구든 누르면 애정도 +1 (장소마다 하루 3번)
        if (kind === 'play') { await playEquip(bx, ok, scene); return; }      // 298단계: 트램폴린·그네·미끄럼틀
        if (kind === 'display') { try { Sound.tap(); } catch (e) { /* 무시 */ } const it = st.layer.querySelector(`.pk-it[data-id="${id}"]`); if (it) { it.classList.remove('pk-bop'); void it.offsetWidth; it.classList.add('pk-bop'); } return; }
        if (kind === 'birdVisit') {
          const [nx, ny] = near(); await walkTo(nx, ny); if (!ok()) return; face(bx.gx > st.pet.x ? 1 : -1); expr('happy');
          const back = () => { if (ok()) expr('normal'); }; if (!birdVisit(id, back)) later(back, 2400);      // 이미 다른 참새가 와 있으면 그 참새를 같이 봄
          return;
        }
        if (kind === 'rest_or_volley' && isBall && bx.ball) {
          const B = A.ball, [cx, cy] = bx.pt(B.contactOnMat); await walkTo(cx, cy, fitH(A.maxVisiblePetSize), bx.z + 1); if (!ok()) return;
          const [bx0] = bx.pt(B.startOnMat); face(bx0 > st.pet.x ? 1 : -1); expr('happy');
          const ball = bx.ball, dir = bx.gx < st.W / 2 ? 1 : -1, d = Math.min(st.W * 0.25, dir > 0 ? st.W - bx.gx - bx.sz * 0.3 : bx.gx - bx.sz * 0.3);
          ball.style.transition = RM_() ? 'none' : 'transform .8s cubic-bezier(.2,.7,.3,1)'; ball.style.transform = `translateX(${dir * Math.max(20, d)}px) rotate(${dir * 540}deg)`;
          later(() => { if (!ball.isConnected) return; ball.style.transition = RM_() ? 'none' : 'transform 1s ease-in-out'; ball.style.transform = ''; }, 1600);
          later(() => { if (ok()) expr('normal'); }, 2700);
          return;
        }
        if (kind === 'watch_fire') {
          const b = v.bounds || [0, 0, 1, 1], H0 = baseH(), W0 = H0 * st.pet.ar, gap = (A.besideRing && A.besideRing.gapFromVisibleRing || 0.12) * bx.sz;
          const left = bx.L + b[0] * bx.sz - gap - W0 / 2, right = bx.L + b[2] * bx.sz + gap + W0 / 2, fy = bx.T + (A.besideRing && A.besideRing.footY || 0.9) * bx.sz;
          const okL = left - W0 / 2 > 4, okR = right + W0 / 2 < st.W - 4;
          const side = okL && okR ? (st.pet.x < bx.gx ? 'left' : 'right') : okL ? 'left' : 'right';
          await walkTo(side === 'left' ? left : right, Math.min(st.H * 0.99, fy)); if (!ok()) return;
          face(side === 'left' ? 1 : -1); expr('happy'); st.pet.el.querySelector('.pet-body').classList.add('pk-bliss');
          later(() => { if (ok()) { st.pet.el.querySelector('.pet-body').classList.remove('pk-bliss'); expr('normal'); } }, 4200);
          return;
        }
        const foot = A.petFoot || v.petFoot; if (!foot) return;
        let [fx0, fy0] = bx.pt(foot);
        if (kind === 'inspect') {      // 걸이 옆: 화면 밖이면 반대쪽 빈자리
          const H1 = fitH(A.maxVisiblePetSize), W1 = H1 * st.pet.ar;
          if (fx0 + W1 / 2 > st.W - 4) fx0 = bx.pt([1 - foot[0], foot[1]])[0];
          if (fx0 - W1 / 2 < 4) fx0 = W1 / 2 + 4;
          await walkTo(fx0, fy0, H1, bx.z + 1); if (!ok()) return;
          const look = bx.pt(A.lookAt || [0.5, 0.5]); face(look[0] > fx0 ? 1 : -1); expr('happy');
          later(() => { if (ok()) expr('normal'); }, 2600);
          return;
        }
        const inside = kind === 'sit' || kind === 'nap' || kind === 'splash' || kind === 'dig' && !!v.front;
        const H2 = baseH();
        if ((st.dest === 'yard' && (kind === 'splash' || kind === 'dig') || st.dest === 'beach' && kind === 'dig') && window.LingoPetActions) {      // 302: 바다 모래성도 마당 모래놀이통과 같은 땅 파는 동작
          const player = window.LingoPetActions, pet = st.pet, host = pet.el.querySelector('.rm-hop');
          const key = kind === 'splash' ? 'pool' : 'sandbox';
          const data = await player.prepare(pet.pid, Baby.stage() === 'baby' ? 'baby' : 'young');
          if (!ok()) return;
          if (data?.clips[key]) {
            const flat = st.dest === 'beach', [nx, ny] = flat ? [fx0, fy0] : near(), direction = bx.gx >= nx ? 1 : -1, edge = false;      // 323: 햄스터·토끼·기린도 풀장 안에 뛰어들어 놂 (예전 'edge' = 밖에서 앞발로 물만 튀김 → 놀지 않는 것처럼 보였음)
            const H0 = baseH(), H1 = H2;
            /* 302: 작은 동물(햄스터 등)은 튜브 안이 아니라 튜브 바깥 옆에 서서 앞발로 물을 첨벙 — 앞쪽 벽 뒤로 숨어 벽을 뚫은 것처럼 보이지 않게 */
            const half = (((v.bounds && v.bounds[2] - v.bounds[0]) || 0.9) / 2) * bx.sz, pw = H0 * (st.pet.ar || 1);
            const tx = edge ? Math.min(st.W - pw * 0.5 - 4, Math.max(pw * 0.5 + 4, bx.gx - direction * (half + pw * 0.16))) : fx0;
            const ty = edge ? Math.min(st.H*.985, bx.gy + 2) : fy0;
            const effects = new Set();
            /* 298단계: 풀장 = 물에 잠긴 모습 — 물에 들어가면 몸을 조금 내리고 물 높이 아래는 가림(물결 고리) */
            const sinkable = key === 'pool' && !edge, wl = bx.pt([0.5, ((A.effectOrigin || v.effectOrigin || [0.5, 0.47])[1]) + 0.035])[1];
            let ring = null;
            const sinkAt = (f, py) => {
              if (!sinkable) return; const el = pet.el;
              if (f <= 0.02) { el.style.clipPath = ''; if (ring) { ring.remove(); ring = null; } return; }
              const cut = Math.max(0, py - wl), keepH = Math.max(0, pet.h - cut * f);
              el.style.clipPath = `inset(-40% -40% ${Math.max(0, pet.h - keepH).toFixed(1)}px -40%)`;
              if (!ring) { ring = mk('i', 'pk-ring'); scene.layer.appendChild(ring); }
              const w = pet.h * pet.ar * 1.05; ring.style.cssText = `left:${(pet.x - w / 2).toFixed(1)}px;top:${(py - (pet.h - keepH) - w * 0.09).toFixed(1)}px;width:${w.toFixed(1)}px;height:${(w * 0.18).toFixed(1)}px;z-index:${bx.z + 2};opacity:${Math.min(1, f * 1.4).toFixed(2)}`;
            };
            const restore = (cut) => {
              player.stop(host); effects.forEach(node => node.remove());
              pet.el.style.clipPath = ''; if (ring) { ring.remove(); ring = null; }
              if (st !== scene) return;
              /* 12.77.5: 놀이 도중에 끊기면(다른 가구를 누름) 안에 있던 자리에서 곧바로 테두리 밖으로 옮기지 않음(순간이동처럼 보였음) — 그 자리에 두고, 다음 걸음 앞에 뛰어나오게 함 */
              if (cut === true && !flat && !RM_() && Math.hypot(pet.x - nx, pet.y - ny) > Math.max(10, bx.sz * 0.1)) {
                const apex = Math.min(ny, pet.y, key === 'pool' ? wl : pet.y) - bx.sz * 0.07, out = () => hopTo(nx, ny, H0, null, apex);
                out.z = bx.z + 1; pet.out = out; setPet(pet.x, pet.y, pet.h, bx.z + 1); return;
              }
              setPet(nx, ny, H0, flat ? bx.z + 1 : null);      // 해변 모래성: 놀이가 끝나도 펫은 모래성 앞 (예전엔 땅 자리 기준이라 모래성 뒤로 숨음)
            };
            await walkTo(nx, ny);
            if (!ok()) return;
            if (flat) setPet(nx, ny, H0, bx.z + 1);      // 도착하면 곧바로 모래성 앞으로 (놀이 시작 때 튀지 않게)
            st.endAction = restore; face(direction);
            try {
              await player.play(host, data, key, {
                alive:() => ok() && !scene.edit, dir:() => direction, fixedFace:NO_FLIP.has(pet.pid), wear:actionWear(),
                move({phase, phaseProgress:u, reduced}) {
                  let p = 0, hop = 0;
                  if (phase === 'play') p = 1;
                  if (phase === 'enter' || phase === 'approach') p = u;
                  if (phase === 'exit') p = 1-u;
                  let sk = sinkable && !reduced ? p : 0, zin = p >= 0.5;
                  if (!edge && !flat && !reduced && (phase === 'enter' || phase === 'approach' || phase === 'exit')) {      // 300단계: 풀장·모래놀이통 테두리를 뛰어넘음 — 꼭대기에서 발이 테두리(물 높이)보다 위, 그때 안쪽으로 · 물에 잠기기는 내려앉으면서
                    const top = Math.min(ty, key === 'pool' ? wl : ty) - bx.sz * 0.07, A = Math.max(Math.min(H0*.46, bx.sz*.17), (ny + ty) / 2 - top);
                    hop = 4*u*(1-u) * A; zin = phase !== 'exit' ? u >= 0.5 : u < 0.5;
                    sk = sinkable ? (phase !== 'exit' ? Math.max(0, u * 2 - 1) : Math.max(0, 1 - u * 2)) : 0;
                    window.__pkRim = Math.max(window.__pkRim || 0, A);
                  }
                  const py = ny+(ty-ny)*p-hop + sk*(H1*0.14);
                  setPet(nx+(tx-nx)*p, py, H0+(H1-H0)*p, edge && p > 0.02 ? bx.z+3 : zin ? bx.z+1 : Math.max(bx.z + 3, 10 + Math.round((ny+(ty-ny)*p) / st.H * 1000) * 3 + 1)); sinkAt(sk, py);      // 300: 밖(뛰어오르는 중)에는 땅 자리로 앞뒤를 정함 — 공중에서 풀장 뒤로 숨지 않게      // 298: 밖에 있을 땐 풀장 앞(테두리에 가리지 않게), 안에 들어가면 테두리 뒤
                },
                onCue(cue, info) {
                  if (cue !== 'sand' && cue !== 'splash') return;
                  const p = info.anchor(), r = scene.stage.getBoundingClientRect(), water = cue === 'splash';
                  const effect = fx(water ? 'water-splash' : A.fx || 'sand-kick', A.clip || 'burst',
                    p.x-r.left, p.y-r.top, bx.sz*(water ? .44 : .39), bx.z+3);
                  if (effect) effects.add(effect);
                  (water ? Sound.splash || Sound.pop : Sound.pop)();
                },
              });
            } finally {
              if (scene.endAction === restore) { restore(); scene.endAction = null; }
            }
            return;
          }
        }
        if (inside) {      // 300단계: 옆까지 걸어간 뒤 뛰어올라 앉기·뛰어들기 (텐트는 입구 앞에서 곧장 안으로) — 나올 때도 같은 길로
          const door = kind === 'nap' && !!v.front, gy = Math.min(st.H * 0.995, bx.gy + 4), [nx, ny] = door ? [fx0, gy] : near(), zIn = bx.z + 1, apex = fy0 - H2 * 0.22;
          await walkTo(nx, ny); if (!ok()) return;
          if (door) await walkTo(fx0, fy0, H2, zIn); else await hopTo(fx0, fy0, H2, zIn, apex);
          if (!ok()) return;
          const out = door ? () => walkTo(nx, ny, baseH(), zIn).then(() => { if (st) setPet(st.pet.x, st.pet.y, st.pet.h); }) : () => hopTo(nx, ny, baseH(), null, apex);
          out.z = zIn; st.pet.out = out;
        } else { await walkTo(fx0, fy0, H2, bx.z + 1); if (!ok()) return; }
        if (kind === 'sit') {
          expr('happy'); st.pet.el.querySelector('.rm-hop').classList.add('pk-sit');
          later(() => { if (!ok()) return; st.pet.el.querySelector('.rm-hop').classList.remove('pk-sit'); const [nx, ny] = near(); expr('normal'); walkTo(nx, ny); }, 3200);
        } else if (kind === 'nap') {
          expr('normal'); const z = st.pet.el.querySelector('.pk-zz'); z.hidden = sleepPose(true);
        } else if (kind === 'shade_rest' || kind === 'rest_or_volley') {
          expr('normal'); st.pet.el.querySelector('.pet-body').classList.add('pk-bliss');
          later(() => { if (ok()) st.pet.el.querySelector('.pet-body').classList.remove('pk-bliss'); }, 5000);
        } else if (kind === 'dig' || kind === 'splash') {
          const o = A.effectOrigin || v.effectOrigin || foot, [ox, oy] = bx.pt(o), key = kind === 'splash' ? 'water-splash' : (A.fx || 'sand-kick'), clip = A.clip || 'burst';
          face(ox > st.pet.x ? 1 : -1); expr('happy');
          const w = bx.sz * (kind === 'splash' ? 0.7 : 0.5);
          for (let k = 0; k < 3; k++) later(() => { if (ok()) { fx(key, clip, ox, oy, w, bx.z + 3); try { (kind === 'splash' ? Sound.splash || Sound.pop : Sound.pop)(); } catch (e) { /* 무시 */ } } }, 250 + k * 700);
          later(() => { if (!ok()) return; expr('normal'); if (inside) { const [nx, ny] = near(); walkTo(nx, ny); } }, 2700);
        }
      }
      /* 편집: 끌어서 놓으면 그 자리 저장 · 짧게 누르면 보관 단추
         290단계: 편집 단추를 켜지 않아도 0.6초 꾹 누르면 들림 → 끌어서 놓기 (펫 방 가구와 같게) · 톡 누르기 = 그대로 놀기 */
      function wire() {
        let drag = null; const HOLD = 600;
        const itEl = (id) => st && st.layer.querySelector(`.pk-it[data-id="${id}"]`);
        const lift = () => {
          if (!drag || !st || drag.cancel || drag.lift) return;
          drag.lift = true; stopYardAction(); if (st.tag) { st.tag.remove(); st.tag = null; }
          if (st.pet.out) { const P = st.pet; P.out = null; P.el.querySelector('.rm-hop').classList.remove('pk-sit'); const q = pkFloor({ x: P.x, y: P.y }); setPet(q.x, q.y); }      // 300단계: 앉아 있던 가구를 들면 펫은 땅에
          const el = itEl(drag.id); if (el) { el.classList.remove('pk-hold'); el.classList.add('pk-drag'); }
          try { if (navigator.vibrate) navigator.vibrate(14); } catch (er) { /* 무시 */ }
          try { Sound.lift ? Sound.lift() : Sound.tap(); } catch (er) { /* 무시 */ }
          window.__pkLift = drag.id;      // 확인용
        };
        st.layer.addEventListener('contextmenu', (e) => { if (e.target.closest('.pk-hit')) e.preventDefault(); });
        st.layer.addEventListener('pointerdown', (e) => {
          const h = e.target.closest('.pk-hit'); if (!h || h.dataset.ball || drag || (e.pointerType === 'mouse' && e.button !== 0)) return;
          const id = h.dataset.id, bx = st.boxes[id]; if (!bx) return;
          e.preventDefault(); drag = { id, sx: e.clientX, sy: e.clientY, x0: bx.gx, y0: bx.gy, moved: false, pid: e.pointerId, lift: st.edit, slop: e.pointerType === 'touch' ? 14 : 8 };
          try { h.setPointerCapture(e.pointerId); } catch (er) { /* 무시 */ }
          if (!st.edit) {
            const d = drag;
            d.hold = setTimeout(() => { const el = drag === d && !d.cancel && !d.lift && itEl(d.id); if (el) el.classList.add('pk-hold'); }, 150);      // 곧 들린다는 표시
            d.timer = setTimeout(() => { if (drag === d) lift(); }, HOLD);
          }
        });
        const onMove = (e) => {      // 문서 전체에서 받음: 끄는 동안 그림이 다시 그려져도(잡은 단추가 바뀌어도) 놓치지 않게
          if (!drag || !st || e.pointerId !== drag.pid) return; const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
          if (!drag.lift) { if (!drag.cancel && Math.hypot(dx, dy) > drag.slop) { drag.cancel = true; clearTimeout(drag.timer); clearTimeout(drag.hold); const el = itEl(drag.id); if (el) el.classList.remove('pk-hold'); } return; }
          if (!drag.moved && Math.hypot(dx, dy) < 6) return; drag.moved = true; if (st.tag) { st.tag.remove(); st.tag = null; }
          const v = C.ITEM[drag.id], [x, y] = clampPos(v, (drag.x0 + dx) / st.W, (drag.y0 + dy) / st.H);
          Pet.S.picnic.scene[st.dest].items[drag.id] = { x, y }; drawItems(); const el = itEl(drag.id); if (el) el.classList.add('pk-drag');
        };
        const up = (e) => {
          if (!drag || !st || e.pointerId !== drag.pid) return; const d = drag; drag = null;
          clearTimeout(d.timer); clearTimeout(d.hold); { const el = itEl(d.id); if (el) el.classList.remove('pk-hold'); }
          if (!d.lift) return;                                              // 톡 누르기 → click에서 놀기
          if (!st.edit) { st.noClick = true; setTimeout(() => { if (st) st.noClick = false; }, 450); }      // 꾹 누른 뒤에는 놀기를 하지 않음
          if (d.moved) { const at = Pet.S.picnic.scene[st.dest].items[d.id]; Pet.picnicMove(d.id, at.x, at.y); drawItems(); unhide(true); try { Sound.bounce ? Sound.bounce(0.5) : Sound.tap(); } catch (er) { /* 무시 */ } return; }
          if (!st.edit) drawItems(); storeTag(d.id);      // 300단계: 꾹 누른 뒤 그대로 떼면 그 가구 위에 Store (이동 단추·보관 상자 없이)
        };
        document.addEventListener('pointermove', onMove); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
        st.offDoc = () => { document.removeEventListener('pointermove', onMove); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); };
        st.layer.addEventListener('click', (e) => {
          const h = e.target.closest('.pk-hit'); if (!h || st.edit) return;
          if (st.noClick) { st.noClick = false; return; }
          act(h.dataset.id, !!h.dataset.ball);
        });
      }
      /* 299단계: 펫 들어 옮기기 (PetPickup) — 0.29초 제자리 꾹 → 손이 들어 올림 → 놓은 자리 (장소마다 저장). 놀이기구 타는 중·꾸미기 중에는 원래 동작이 먼저
         펫을 톡 누르면: 펫 뒤에 가구가 있으면 그 가구로 놀기(예전처럼 펫이 손가락을 막지 않게), 아니면 그 자리로 걸음 */
      function pkFloor(p, g) {      // 펫 상자 가운데 x · 상자 바닥 y (무대 px) → 땅 안 (지평선 아래 · Bring Home 단추 위)
        const P = st.pet, gap = g ? g.dy : 0, w0 = baseH() * P.ar, x = Math.max(w0 / 2 + 4, Math.min(st.W - w0 / 2 - 4, p.x));
        let lo = st.H * Math.min(0.9, st.g.top + 0.08) + gap, hi = st.H * 0.975 + gap;
        const hb = st.root.querySelector('.pk-home'), sr = st.stage.getBoundingClientRect(), r = hb && hb.getBoundingClientRect();
        if (r && r.height && Math.abs(x + sr.left - (r.left + r.width / 2)) < w0 / 2 + r.width / 2) hi = Math.min(hi, r.top - sr.top - 4 + gap);
        if (lo > hi) lo = hi;
        return { x, y: Math.max(lo, Math.min(hi, p.y)) };
      }
      function pickWire() {
        const scene = st, P = st.pet;
        P.el.addEventListener('click', (e) => {      // 펫 뒤의 가구 → 그 가구로 놀기
          if (!st || st !== scene || st.edit) return;
          P.el.style.pointerEvents = 'none'; const under = document.elementFromPoint(e.clientX, e.clientY); P.el.style.pointerEvents = '';
          const h = under && under.closest && under.closest('.pk-hit'); if (!h || !st.layer.contains(h)) return;
          e.stopPropagation(); if (st.noClick) { st.noClick = false; return; } act(h.dataset.id, !!h.dataset.ball);
        });
        st.pick = PetPickup.mount({
          stage: st.stage, handle: P.el, visual: P.el.querySelector('.rm-flip'), breed: P.pid, alive: () => st === scene && P.el.isConnected,
          canStart: () => !!(st === scene && !st.edit && !st.endAction && !st.lifted && !document.hidden),
          freeze: () => {
            st.token++; st.lifted = true; st.lastAct = Date.now() + 864e5; if (st.tag) { st.tag.remove(); st.tag = null; }
            const r = P.el.getBoundingClientRect(), s0 = st.stage.getBoundingClientRect();
            P.el.querySelector('.pet-body').classList.remove('walk', 'pk-bliss'); P.el.querySelector('.rm-hop').classList.remove('pk-sit'); P.el.querySelector('.pk-zz').hidden = true; expr('normal');
            setPet(r.left + r.width / 2 - s0.left, r.bottom - s0.top);      // 걷던 중이면 지금 보이는 자리에서 멈춤 · 앉은 키는 원래 키로
          },
          clampNative: pkFloor,
          depth: (by) => 10 + Math.round(by / st.H * 1000) * 3 + 1,      // setPet과 같은 앞뒤 (가구 사이)
          place: (p) => { const q = pkFloor(p); st.pet.out = null; setPet(q.x, q.y); face(1); Pet.spot(st.dest, [q.x / st.W, q.y / st.H]); window.__pickPlaced = (window.__pickPlaced || 0) + 1; },
          resume: () => { if (st !== scene) return; st.lifted = false; st.lastAct = Date.now(); st.quiet = Date.now() + 450; },      // 놓은 손가락의 click으로 걷지 않게
          after: (cv) => { if (cv && cv.tagName === 'CANVAS') cv.classList.add('pk-lift'); },
        });
      }
      function storeTag(id) {
        if (st.tag) st.tag.remove(); const bx = st.boxes[id]; if (!bx) return;
        const t = mk('button', 'pk-store', `${IC.box}<span>Store</span>`); t.type = 'button';
        const b = bx.v.bounds || [0, 0, 1, 1]; t.style.left = Math.min(st.W - 60, Math.max(60, bx.gx)) + 'px'; t.style.top = Math.max(8, bx.T + b[1] * bx.sz - 40) + 'px';
        t.addEventListener('click', () => { Sound.tap(); Pet.picnicStore(id); t.remove(); st.tag = null; drawItems(); });
        st.stage.appendChild(t); st.tag = t;
      }
      function stopYardAction() {
        if (!st) return;
        if (st.endAction) st.endAction(true);      // true = 도중에 끊김
        st.endAction = null;
      }
      function setEdit(on) {
        stopYardAction();
        st.edit = on; st.token++; st.root.classList.toggle('pk-editing', on);
        const b = st.root.querySelector('.pk-edit'); b.setAttribute('aria-pressed', String(on)); b.innerHTML = on ? IC.done : IC.move;
        if (!on && st.tag) { st.tag.remove(); st.tag = null; }
        if (on) { const P = st.pet; setPet(P.x, P.y, baseH()); P.el.querySelector('.pk-zz').hidden = true; P.el.querySelector('.pet-body').classList.remove('walk', 'pk-bliss'); P.el.querySelector('.rm-hop').classList.remove('pk-sit'); expr('normal'); }
      }
      function sheet() {
        const S = Pet.S, P = C.ensure(S), items = P.scene[st.dest].items;
        const list = Object.values(C.ITEM).filter((v) => v.dest === st.dest && C.owns(S, v.id) && !items[v.id]);
        const sh = mk('div', 'pk-sheet', `<div class="pk-sh-in"><div class="pk-sh-top"><b>${destName(st.dest)}</b><button class="pk-sh-shop" type="button" aria-label="Shop">${IC.shop}</button><button class="pk-x" type="button" aria-label="Close">${IC.x}</button></div><div class="pk-sh-grid"></div></div>`);
        const g = sh.querySelector('.pk-sh-grid');
        list.forEach((v) => { const c = mk('button', 'pk-sh-it', img(v.shop || v.img)); c.type = 'button'; c.setAttribute('aria-label', 'Place ' + C.itemName(v));
          c.addEventListener('click', () => { Sound.tap(); Pet.picnicPlace(v.id); sh.remove(); drawItems(); }); g.appendChild(c); });
        if (!list.length) g.appendChild(mk('p', 'pk-sh-none', `${IC.box}`));
        sh.querySelector('.pk-x').addEventListener('click', () => { Sound.tap(); sh.remove(); });
        sh.addEventListener('click', (e) => { if (e.target === sh) sh.remove(); });
        sh.querySelector('.pk-sh-shop').addEventListener('click', () => { Sound.tap(); sh.remove(); openShop(st.dest); });
        st.root.appendChild(sh);
      }
      /* 펫이 앞쪽 가구에 가려지는 정도(0~1) · 가려지지 않는 빈 자리 고르기 — 의자·텐트 뒤에 펫이 숨지 않게 */
      function covered(x, y) {
        const h0 = baseH(), w0 = h0 * st.pet.ar, x0 = x - w0 / 2, x1 = x + w0 / 2, y0 = y - h0; let worst = 0;
        Object.values(st.boxes).forEach((bx) => {
          if (bx.v.prop || bx.gy <= y + 2) return;      // 뒤에 있는 가구·땅 소품은 가리지 않음
          const b = bx.v.bounds || [0, 0, 1, 1], L = bx.L + b[0] * bx.sz, R = bx.L + b[2] * bx.sz, T = bx.T + b[1] * bx.sz, B = bx.T + b[3] * bx.sz;
          const ox = Math.max(0, Math.min(x1, R) - Math.max(x0, L)), oy = Math.max(0, Math.min(y, B) - Math.max(y0, T));
          worst = Math.max(worst, ox * oy / (w0 * h0));
        });
        return worst;
      }
      function freeSpot() {
        let best = null, bc = 9;
        for (let k = 0; k < 18; k++) {
          const x = st.W * (0.15 + Math.random() * 0.7), y = st.H * (st.g.top + 0.12 + Math.random() * (0.95 - st.g.top - 0.12)), c = covered(x, y);
          if (c < bc) { bc = c; best = [x, y]; if (c < 0.1) break; }
        }
        return best;
      }
      function unhide(walk) {      // 지금 자리가 가구 뒤에 가려져 있으면 보이는 자리로
        if (!st || st.pet.out || st.lifted || st.edit || covered(st.pet.x, st.pet.y) <= 0.3) return;
        const q = freeSpot(); if (!q) return;
        if (walk && !RM_()) { st.token++; expr('normal'); walkTo(q[0], q[1]); } else setPet(q[0], q[1]);      // 12.77.5: 가구를 옮긴 뒤에는 걸어서 나옴 (예전엔 순간이동)
      }
      function idle() {      // 가끔 빈 땅으로 몇 걸음 (놀이 중이 아닐 때만)
        if (!st) return;
        later(() => {
          if (!st || st.edit || document.hidden) { idle(); return; }
          if (Date.now() - st.lastAct > 7000) { const tok = ++st.token, q = freeSpot(), x = q[0], y = q[1]; expr('normal'); walkTo(x, y).then(() => { if (st && st.token === tok) st.lastAct = Date.now(); }); st.lastAct = Date.now(); }
          idle();
        }, 6000 + Math.random() * 4000);
      }
      const screen = {
        id: 'picnic',
        mount(v, arg) {
          let w = null; try { Pet.picnicTick(); w = Pet.picnicNow(); } catch (e) { w = null; }
          if (!w) { Shell.go(Room, {}); return; }
          const dest = w.dest;
          Shell.title(destName(dest)); Shell.back(() => Shell.go(Room, {})); Sound.song('calm');      // 뒤로 = 보기만 닫음 (체류는 그대로)
          try { Sound.hold(true); } catch (e) { /* 무시 */ }      // 마당·바닷가·캠핑장은 자기 소리가 있어서 배경음악은 자동으로 끔 (나가면 다시)
          v.classList.remove('scroll');
          const sec = mk('section', 'room pr full pk-scene', `<div class="pr-room pk-room"><div class="pk-stage" data-dest="${dest}">${img(DATA.dest[dest].bg, 'pk-bg')}<div class="pk-layer"></div></div>
            <div class="pk-hud"><span class="pk-time" role="timer" aria-label="Time left">⏱ <b></b></span><span class="pk-tools"><button class="pk-tool pk-shop" type="button" aria-label="Shop">${IC.shop}</button></span>
            <button class="fo-back pk-home" type="button" aria-label="Bring Home">${IC.back}<span>Bring Home</span></button></div></div>`);
          v.appendChild(sec);
          st = { v: w, dest, root: sec, stage: sec.querySelector('.pk-stage'), bgEl: sec.querySelector('.pk-bg'), layer: sec.querySelector('.pk-layer'), token: 0, edit: false, timers: [], boxes: {}, lastAct: Date.now() };
          { const sg = st.stage; sg.addEventListener('scroll', () => { if (sg.scrollLeft || sg.scrollTop) { sg.scrollLeft = 0; sg.scrollTop = 0; } }); }      // 12.77.5: 장면이 옆·위로 밀리면 곧바로 제자리 (화면 밖에 걸친 가구 단추가 초점을 받을 때 등) — 밀린 채로는 가구·펫·효과 자리가 어긋남
          st.pet = petEl(); st.layer.parentNode.appendChild(st.pet.el); st.pet.el.style.position = 'absolute';
          geo(); drawItems();
          const start = () => { if (!st) return; geo(); drawItems(); const sp = Pet.spot(dest); if (sp) { const q = pkFloor({ x: sp[0] * st.W, y: sp[1] * st.H }); setPet(q.x, q.y); } else setPet(st.W * 0.5, st.H * Math.min(0.92, st.g.top + 0.42)); unhide(); };      // 299단계: 들어 옮겨 둔 자리
          start();
          st.layer.parentNode.appendChild(st.pet.el);
          wire(); pickWire();
          sec.querySelector('.pk-shop').addEventListener('click', () => { Sound.tap(); openShop(dest); });      // 300단계: 오른쪽 위 상점
          st.stage.addEventListener('pointerdown', (e) => { if (st && st.tag && !e.target.closest('.pk-store')) { st.tag.remove(); st.tag = null; } }, true);      // 300단계: 다른 곳을 누르면 Store 닫힘
          sec.querySelector('.pk-home').addEventListener('click', () => { Sound.tap(); const id = st.v.id; Pet.picnicEnd(id); Shell.go(Room, {}); });
          st.stage.addEventListener('click', (e) => { if (st.edit || st.lifted || Date.now() < (st.quiet || 0) || e.target.closest('.pk-hit, .pk-store')) return; const r = st.stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (y / st.H < st.g.top) return; stopYardAction(); st.token++; st.lastAct = Date.now(); expr('normal'); walkTo(x, y); });
          const tb = sec.querySelector('.pk-time b');
          const tick = () => { if (!st) return; const left = st.v.to - Pet.now(); tb.textContent = hms(left); if (left <= 0) { Pet.picnicTick(); Shell.go(Room, {}); return; } st.timers.push(setTimeout(tick, 1000 - (Date.now() % 1000) + 5)); };
          tick();
          const onR = () => { if (!st) return; stopYardAction(); st.pet.out = null; const P = st.pet, fx0 = P.x / st.W, fy0 = P.y / st.H; st.token++; geo(); drawItems(); const q = pkFloor({ x: fx0 * st.W, y: fy0 * st.H }); setPet(q.x, q.y); };      // 299단계: 회전·크기 바뀜 → 땅 안으로 다시
          st.onR = onR; addEventListener('resize', onR);
          try { st.ro = new ResizeObserver(() => onR()); st.ro.observe(st.stage); } catch (e) { st.ro = null; }
          idle(); birdLoop(true);
        },
        unmount() {
          try { Sound.hold(false); } catch (e) { /* 무시 */ }
          if (!st) return; if (st.pick) { st.pick.destroy(); st.pick = null; } stopYardAction(); if (st.offDoc) st.offDoc(); st.timers.forEach(clearTimeout); removeEventListener('resize', st.onR); if (st.ro) st.ro.disconnect(); st = null;      // 애니메이션만 정리 (체류는 그대로)
        },
      };
      return screen;
    })();

    /* ───────── 298단계: 친구가 꾸민 마당·바닷가·캠핑장 구경 (친구 방의 피크닉 단추) — 보기만 (펫·놀이·편집 없음) ─────────
       자료: 친구 board.room.pk = { yard|beach|camp: { 가구 id: [x, y] } } (x, y = 보이는 무대 비율 · 내 장면과 같은 셈) */
    const FView = (() => {
      let fv = null;
      /* 300단계: 친구 클럽 — 클럽 그림 엔진(window.LingoPetClub)으로 주인이 보는 것과 같은 자리·같은 비율 (900×660 무대를 화면 안에 맞춤 · 펫 없이 · 켜 둔 미러볼은 켜진 채) */
      const CJ = {}, CI = {};
      const cj = (n) => CJ[n] || (CJ[n] = fetch('assets/club/' + n).then((r) => { if (!r.ok) throw Error(n); return r.json(); }).catch((e) => { delete CJ[n]; throw e; }));
      const ci = (p) => CI[p] || (CI[p] = new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => { delete CI[p]; no(Error(p)); }; im.src = 'assets/club/' + p; }));
      async function drawClub() {
        const me = fv, api = window.LingoPetClub; if (!me || !api) return;
        const r = me.stage.getBoundingClientRect(), W = r.width || 1, H = r.height || 1, wasH = api.height;
        if (api.setHeight) api.setHeight(api.width * H / W);      // 세로 화면이면 화면 가득 (주인 화면과 같은 방식)
        const w = Math.min(W, H * api.width / api.height), h = w * api.height / api.width;
        let cv = me.stage.querySelector('.pk-fvc');
        if (!cv) { me.bg.style.display = 'none'; me.stage.insertAdjacentHTML('afterbegin', '<div class="pk-fvb" aria-hidden="true"></div>'); cv = mk('canvas', 'pk-fvc'); me.stage.appendChild(cv); }
        cv.style.cssText = `left:${(W - w) / 2}px;top:${(H - h) / 2}px;width:${w}px;height:${h}px`;
        if (me.clubDone && api.height === wasH && cv.height === api.height) return; me.clubDone = true; cv.width = api.width; cv.height = api.height;
        try {
          const [furniture, pets] = await Promise.all([cj('furniture.json'), cj('pets.json')]); if (fv !== me) return;
          const known = new Set(furniture.items.map((i) => i.id)), at = me.pk.club || {};
          const list = Object.entries(at).filter(([id, a]) => known.has(id) && Array.isArray(a) && isFinite(a[0]) && isFinite(a[1])).map(([id, a]) => ({ id, x: +a[0], y: +a[1] }));
          const paths = [...new Set(furniture.items.filter((i) => list.some((q) => q.id === i.id)).map((i) => i.art.base))];
          const [bg, ...arts] = await Promise.all([ci('background.webp'), ...paths.map(ci)]); if (fv !== me) return;
          const room = api.bind({ breed: 'maltese', age: 'adult', pets, furniture, theme: 'basic', placements: list, background: bg, petImage: null, art: Object.fromEntries(paths.map((q, k) => [q, arts[k]])) });
          const s0 = api.sample(room, null, 0, { mirrors: Object.fromEntries(list.filter((q) => at[q.id][2]).map((q) => [q.id, true])), reduced: true }); s0.hidePet = true;
          api.draw(cv.getContext('2d'), room, s0); if (window.__pkFriend) window.__pkFriend.n = list.length;
        } catch (e) { me.clubDone = false; console.warn('friend club', e); }
      }
      function draw() {
        if (fv && fv.dest === 'club') { drawClub(); return; }
        if (!fv) return; const r = fv.stage.getBoundingClientRect(), W = r.width || 1, H = r.height || 1, [bw, bh] = DATA.dest[fv.dest].size || [1536, 1024];
        const s0 = Math.max(W / bw, H / bh), dw = bw * s0, dh = bh * s0, ox = (W - dw) / 2, oy = (H - dh) / 2, U = Math.min(dw, Math.max(W, H * 0.8));
        fv.bg.style.cssText = `left:${ox}px;top:${oy}px;width:${dw}px;height:${dh}px`;
        fv.layer.replaceChildren(); let fire = null;
        Object.entries(fv.pk[fv.dest] || {}).forEach(([id, at]) => {
          const v = C.ITEM[id]; if (!v || !Array.isArray(at)) return; const f = v.prop ? null : C.famOf(v), sz = (v.prop ? v.w : f.w) * U, gx = at[0] * W, gy = at[1] * H, L = gx - v.ground[0] * sz, T = gy - v.ground[1] * sz, z = 10 + Math.round(at[1] * 1000) * 3;
          if (fv.dest === 'camp' && (v.fam === 'campfire' || id === 'camp.default.campfire')) fire = { L, T, sz, z, v };      // 친구 캠핑장의 모닥불 자리 (불꽃은 아래에서 얹음)
          const e = mk('div', 'pk-it', img(v.img)); e.style.cssText = `left:${L}px;top:${T}px;width:${sz}px;height:${sz}px;z-index:${z}`; fv.layer.appendChild(e);
          if (v.front) { const fr = mk('div', 'pk-it', img(v.front)); fr.style.cssText = e.style.cssText.replace(`z-index:${z}`, `z-index:${z + 2}`); fv.layer.appendChild(fr); }
          if (v.ball && f && f.act && f.act.ball) { const A = f.act.ball, bs = A.canvasWidth * sz, px = gx + (A.startOnMat[0] - v.ground[0]) * sz, py = gy + (A.startOnMat[1] - v.ground[1]) * sz; const b = mk('div', 'pk-it', img(v.ball)); b.style.cssText = `left:${px - A.anchorOnBall[0] * bs}px;top:${py - A.anchorOnBall[1] * bs}px;width:${bs}px;height:${bs}px;z-index:${z + 2}`; fv.layer.appendChild(b); }
        });
        /* 친구 바닷가·캠핑장도 내 장소처럼: 파도와 모닥불 불꽃 (소리·보상 없이 그림만) */
        if (window.PicnicFX && (fv.dest === 'beach' || fv.dest === 'camp')) {
          const sceneFrame = { x: ox / W, y: oy / H, width: dw / W, height: dh / H }, loc = fire && (fire.v.flameAnchor || [0.49, 0.635, 0.64]);
          const anchor = fire ? { x: (fire.L + loc[0] * fire.sz) / W, y: (fire.T + loc[1] * fire.sz) / H, width: loc[2] * fire.sz / W, zIndex: fire.z + 1, layer: fv.layer } : null;
          if (!fv.fx) { try { fv.fx = window.PicnicFX.mount({ stage: fv.stage, place: fv.dest, sceneFrame, fireAnchor: anchor, effectsBase: new URL('assets/picnic-nature/effects/', document.baseURI).href }); } catch (e) { fv.fx = null; } }
          else { fv.fx.setSceneFrame(sceneFrame); fv.fx.setFireAnchor(anchor); }
        }
      }
      const screen = {
        id: 'picnic-friend',
        mount(v, arg) {
          const pk = (arg && arg.pk) || {}, dests = ORDER.filter((d) => pk[d] && Object.keys(pk[d]).length), back = (arg && arg.back) || (() => Shell.go(Room, {}));
          const dest = arg && arg.dest && dests.includes(arg.dest) ? arg.dest : dests[0];
          if (!dest) { setTimeout(back, 0); return; }
          Shell.title(destName(dest)); Shell.back(back); Sound.song('calm'); try { Sound.hold(true); } catch (e) { /* 무시 */ } v.classList.remove('scroll');
          const sec = mk('section', 'room pr full pk-scene pk-fv', `<div class="pr-room pk-room"><div class="pk-stage" data-dest="${dest}">${img(DATA.dest[dest].bg, 'pk-bg')}<div class="pk-layer"></div></div>${dests.length > 1 ? `<div class="sty-chips pk-places pk-fvd" role="tablist">${dests.map((d) => `<button class="sty-chip${d === dest ? ' on' : ''}" type="button" role="tab" aria-selected="${d === dest}" data-k="${d}">${X(destName(d))}</button>`).join('')}</div>` : ''}</div>`);
          v.appendChild(sec);
          fv = { pk, dest, stage: sec.querySelector('.pk-stage'), bg: sec.querySelector('.pk-bg'), layer: sec.querySelector('.pk-layer') };
          sec.querySelectorAll('.pk-fvd button').forEach((b) => b.addEventListener('click', () => { if (b.dataset.k === dest) return; Sound.tap(); Shell.go(screen, Object.assign({}, arg, { dest: b.dataset.k })); }));
          draw(); requestAnimationFrame(draw); fv.onR = () => draw(); addEventListener('resize', fv.onR);
          window.__pkFriend = { dest, n: fv.layer.children.length, dests };      // 확인용
        },
        unmount() { try { Sound.hold(false); } catch (e) { /* 무시 */ } if (fv && fv.fx) { try { fv.fx.destroy(); } catch (e) { /* 무시 */ } } if (fv && fv.onR) removeEventListener('resize', fv.onR); fv = null; },
      };
      return screen;
    })();
    const iconHTML = () => `<span class="sc-ic">${img(DATA.icon, 'pk-ic')}</span>`;
    const viewFriend = (pk, back) => Shell.go(FView, { pk, back });

    /* ───────── 상점: Furniture 안에서 Room · Yard · Beach · Camp ───────── */
    const PLACE_ICON = { room: "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M5 15 16 6l11 9v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z\" fill=\"#FFE3C2\" stroke=\"#E09B4E\" stroke-width=\"2\" stroke-linejoin=\"round\"/><ellipse cx=\"16\" cy=\"21.5\" rx=\"3.6\" ry=\"3\" fill=\"#E09B4E\"/><circle cx=\"11.6\" cy=\"17.2\" r=\"1.7\" fill=\"#E09B4E\"/><circle cx=\"14.4\" cy=\"14.6\" r=\"1.7\" fill=\"#E09B4E\"/><circle cx=\"17.6\" cy=\"14.6\" r=\"1.7\" fill=\"#E09B4E\"/><circle cx=\"20.4\" cy=\"17.2\" r=\"1.7\" fill=\"#E09B4E\"/></svg>", yard: SHIC('p-yard'), beach: SHIC('p-beach'), camp: SHIC('p-camp'), club: SHIC('p-club'), bath: SHIC('p-bath') };      // 장소 버튼 = 앱 안의 실제 배경 그림 (ui_icons_shop.js)
    const PLACES = [['room', 'Room'], ['yard', 'Yard'], ['beach', 'Beach'], ['camp', 'Camp']];
    function placeChips(cur, pick) {
      const row = mk('div', 'sty-chips pk-places'); row.setAttribute('role', 'tablist');
      PLACES.concat([['bath', 'Bathroom']]).forEach(([k, n]) => { const b = mk('button', 'sty-chip pl-ic' + (k === cur ? ' on' : ''), PLACE_ICON[k] || X(n)); b.setAttribute('aria-label', n); b.type = 'button'; b.dataset.k = k; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(k === cur));      // 300단계: 화장실 칸 포함
        b.addEventListener('click', () => { if (k === cur) return; Sound.tap(); pick(k); }); row.appendChild(b); });
      return row;
    }
    function shopBody(body, dest, K) {
      const S = Pet.S, P = C.ensure(S), d = DATA.dest[dest], wrap = mk('div', 'sh-lines pk-shop'), st = K.style || 'all';
      const hasTheme = d.items.some((v) => v.theme);      // 마당은 테마 18종 · 해변·캠프는 색(빨강·파랑·초록·검정)이라 스타일 칩이 없음
      const card = (v, i, famName) => {
        const own = !!P.own[v.id], at = P.scene[dest].items[v.id], cost = C.price(v.id), nm = C.itemName(v);
        const c = mk('div', `tile-card sh-tier pk-tier${own ? ' owned' : ''}${at ? ' placed' : ''}`); c.style.setProperty('--i', i); c.title = `${nm} · ${cost} coins`; c.dataset.pk = v.id;
        c.innerHTML = `${famName ? `<b class="sh-nm">${X(famName)}</b>` : ''}<span class="tier-art">${img(v.shop || v.img)}</span>${!own ? `<button class="buy${S.coins.balance < cost ? ' short' : ''}" type="button" aria-label="Buy ${X(nm)} for ${cost} coins">${K.coinIc()}<span>${cost}</span></button>`
          : at ? `<button class="st-in" type="button" aria-label="${X(nm)} is out at your ${destName(dest)}" disabled>${K.CHECK_IC}</button>` : `<button class="pl" type="button" aria-label="Place ${X(nm)}">${K.PLACE_IC}</button>`}`;
        const buy = c.querySelector('.buy');
        if (buy) buy.addEventListener('click', () => {
          if (!K.once()) return;
          const r = Pet.picnicBuy(v.id, K.opId('pk:' + v.id)); if (!r.ok) return K.refuse(buy, r);
          Sound.cash(); K.render(); const n = document.querySelector(`[data-pk="${v.id}"]`); if (n) n.classList.add('pop');
        });
        const pl = c.querySelector('.pl'); if (pl) pl.addEventListener('click', () => { Sound.tap(); Pet.picnicPlace(v.id); K.render(); });
        return c;
      };
      const pick = (fk) => d.items.filter((v) => v.fam === fk && (!hasTheme || st === 'all' || THEME_STYLE(v.theme) === st)).map((v, k) => [C.ITEM[v.id], k]).sort((a, b) => C.price(a[0].id) - C.price(b[0].id) || a[1] - b[1]).map((x) => x[0]);
      if (hasTheme && st !== 'all') {      // 스타일 하나: 그 스타일의 마당 물건을 한 판에 (카드마다 물건 이름)
        const g = mk('div', 'sh-tiers sh-one'); let n = 0;
        Object.entries(d.fam).forEach(([fk, f]) => pick(fk).forEach((v) => g.appendChild(card(v, n++, ''))));
        if (g.children.length) wrap.appendChild(g); else wrap.appendChild(mk('p', 'mi-empty sty-none', 'Nothing here yet.'));
        body.appendChild(wrap); return;
      }
      Object.entries(d.fam).forEach(([fk, f], li) => {
        const row = mk('section', 'sh-line', `<h4>${X(f.name.en)}</h4><div class="sh-tiers"></div>`), g = row.querySelector('.sh-tiers');
        pick(fk).forEach((v, t) => g.appendChild(card(v, li * 2 + t, '')));
        wrap.appendChild(row);
      });
      body.appendChild(wrap);
    }
    function openShop(dest) { try { Shop.tab = 'furniture'; Shop.place = dest; } catch (e) { /* 무시 */ } Shell.go(Shop, {}); }
    /* 앱 어디서든 만료되면 펫 위치만 집으로 (보던 화면은 그대로) */
    let inited = false;
    function init() {
      if (inited) return; inited = true;
      setInterval(() => { try { Pet.picnicTick(); } catch (e) { /* 무시 */ } }, 15000);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) try { Pet.picnicTick(); } catch (e) { /* 무시 */ } });
    }
    window.__picnic = { Picker, open: () => Picker.open(), go: (d) => { const r = Pet.picnicStart(d); if (r.ok) Shell.go(Scene, { dest: d }); return r; }, scene: () => Scene, friend: (pk, dest) => Shell.go(FView, { pk, dest, back: () => Shell.go(Room, {}) }), shop: (d) => openShop(d), view: () => { const w = Pet.picnicNow(); if (w) Shell.go(Scene, { dest: w.dest }); return !!w; } };      // 확인용
    return { btnHTML, room, Scene, placeChips, shopBody, openShop, init, NAME, iconHTML, viewFriend, FView, hasThemes: (dest) => DATA.dest[dest].items.some((v) => v.theme) };
  })();
  Picnic.init();
