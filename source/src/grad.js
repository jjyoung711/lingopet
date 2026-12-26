  /* ═════════ 171단계: 졸업 — 14일 생존 성장 · 서울 유학 · 부엉이 교수님의 20석 강의실 ═════════
     · 생존 XP(엔진: PetCore.xp*) → 방의 얇은 XP 바 · 140이면 오른쪽 줄에 학사모 'Graduate'
     · 200코인 항공권(한 거래) → 공항~서울 비행(약 10초) → 방 벽의 졸업사진 · 'Korea' 버튼 → 강의실
     · 그림: build/make_grad.py가 원화에서 만든 파생 WebP (grad/…) — 지금 화면에 필요한 것만 읽음
     · GRAD_ON: 공개 배포는 별도 단계 → 평소 빌드는 false (build.py에 GRAD=1을 주면 켜짐) */
  const GRAD_ON = true;      // 189단계: 공개 (빌드에 GRAD=0을 주면 끔)
  const Grad = (() => {
    const M = GRAD_META, GC = PET_CONFIG.grad, COLORS = GC.colors, DAYMS = 86400000;
    const CNAME = { navy: 'Navy', pink: 'Pink', black: 'All black', whiteNavy: 'White & navy', whitePink: 'White & pink' };
    const CSW = { navy: ['#22325E', '#22325E'], pink: ['#E68DB9', '#E68DB9'], black: ['#26272B', '#26272B'], whiteNavy: ['#F5F1E8', '#22325E'], whitePink: ['#F5F1E8', '#E68DB9'] };
    const reduce = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const T = (b) => 'grad/t-' + b + '.webp', CL = (b) => 'grad/c-' + b + '.webp';
    const GC_BIG = { capybara: [1.43, 0.176], panda: [1.36, 0.176], red_panda: [1.49, 0.172], white_poodle: [1.19, 0.24] }, GF_BIG = { capybara: [1.27, 1.38, 1.5, 1.5], panda: [1.36, 1.38, 1.47, 1.44], red_panda: [1.35, 1.35, 1.47, 1.44], white_poodle: [1.2, 1.25, 1.47, 1.43] };      // 교실 · 비행: 이 품종들은 그림 칸 안에 작게 그려져 있어 다른 품종보다 작게 나옴 → 아래 gcell·fcell이 상자 안에서 그림만 키움
    const pos = (n, i) => (n > 1 ? (i / (n - 1)) * 100 : 0);
    const cellCss = (url, cols, rows, c, r) => `background-image:url(${url});background-size:${cols * 100}% ${rows * 100}%;background-position:${pos(cols, c)}% ${pos(rows, r)}%`;
    const WALK3 = ['greyhound'];      // 204단계: 여행 칸 boardWalk 자리에 셋째 걸음 컷이 들어 있는 펫 (build/grad_override.py)
    const TR = { boardWalk: [0, 0], boardStep: [1, 0], peek: [2, 0], wave: [3, 0], portrait: [0, 1], walkA: [1, 1], walkB: [2, 1], framed: [3, 1] };
    const tcell = (b, k) => cellCss(T(b), 4, 2, TR[k][0], TR[k][1]);
    /* 비행: 카피바라·판다·레서판다·흰 푸들은 여행 칸 안에 작게(몸이 칸의 60~75%), 발밑 빈칸 15%로 그려져 있음(다른 품종 91%·4%)
       → 같은 상자 안에서 그림만 키우고(가운데 기준) 발을 다른 품종과 같은 높이(상자 바닥에서 4%)에 둠. 상자 크기·움직임(상자 기준 %)은 그대로 [걷기, 오르기, 창문, 창문에서 손 흔들기 — 든 앞발 때문에 너비가 달라 따로] */
    const GF_I = { walkA: 0, walkB: 0, boardWalk: 0, boardStep: 1, peek: 2, wave: 3 };
    const fcell = (b, key) => {
      const k = (GF_BIG[breedOf(b)] || [])[GF_I[key]]; if (!k) return tcell(b, key);
      const [c, r] = TR[key];
      return `background-image:url(${T(b)});background-size:${400 * k}% ${200 * k}%;background-position:${(((1 - k) / 2 - c * k) / (1 - 4 * k) * 100).toFixed(2)}% ${((0.96 + 0.15 * k - k - r * k) / (1 - 2 * k) * 100).toFixed(2)}%`;
    };
    const ccell = (b, row, color) => cellCss(CL(b), 5, 5, Math.max(0, COLORS.indexOf(color)), row);      // row 0 듣기 · 1 준비 · 2 동작 · 3 마무리
    /* 교실·재킷 미리보기: 카피바라·판다·레서판다·흰 푸들은 교실 칸 안에 작게(몸이 칸의 59~66%), 몸 아래 빈칸 17~24%로 그려져 있음(다른 품종 91%·4%)
       → 같은 상자 안에서 그림만 키움(가운데·몸 아래 기준, 너비는 다른 품종 최대까지). 상자째 키우면 자리 틀에 머리가 잘림 [배율, 몸 아래 빈칸] */
    const gcPos = (b, c, r) => { const z = GC_BIG[breedOf(b)]; if (!z) return `${pos(5, c)}% ${pos(5, r)}%`; const [k, g] = z; return `${(((1 - k) / 2 - c * k) / (1 - 5 * k) * 100).toFixed(2)}% ${((0.961 + g * k - k - r * k) / (1 - 5 * k) * 100).toFixed(2)}%`; };
    const gcell = (b, r, color) => { const z = GC_BIG[breedOf(b)]; return z ? `background-image:url(${CL(b)});background-size:${500 * z[0]}% ${500 * z[0]}%;background-position:${gcPos(b, Math.max(0, COLORS.indexOf(color)), r)}` : ccell(b, r, color); };
    const framed = (b) => cellCss(CL(b), 5, 5, 0, 4);
    function packCss(pk, name) {
      const P = M.pack[pk], r = P.r[name], [W, H] = P.size;
      return `background-image:url(grad/${pk}.webp);background-size:${(W / r[2]) * 100}% ${(H / r[3]) * 100}%;background-position:${W === r[2] ? 0 : (r[0] / (W - r[2])) * 100}% ${H === r[3] ? 0 : (r[1] / (H - r[3])) * 100}%`;
    }
    const ratio = (pk, name) => M.pack[pk].r[name][2] / M.pack[pk].r[name][3];
    const ICON = (k, cls = '') => `<span class="gd-ic${cls ? ' ' + cls : ''}" style="${packCss('kit', ['capButton', 'koreaButton', 'ticket'][k])}" aria-hidden="true"></span>`;      // 0 학사모 · 1 한국 지도 · 2 비행기표 (kit.webp의 칸)
    function sheetCss(name, r) { const [W, H] = M.sheets[name].size; return `background-image:url(grad/${name}.webp);background-size:${(W / r[2]) * 100}% ${(H / r[3]) * 100}%;background-position:${W === r[2] ? 0 : (r[0] / (W - r[2])) * 100}% ${H === r[3] ? 0 : (r[1] / (H - r[3])) * 100}%`; }
    const nameOf = (g) => esc(g.name || '');
    const breedName = (b) => (BREEDS[b] && BREEDS[b].name) || b;
    const dateOf = (t) => { try { return new Date(t).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }); } catch (e) { return ''; } };
    function preload(urls, ms = 6000) {
      return Promise.all(urls.map((u) => new Promise((ok) => {
        const im = new Image(); let done = false; const fin = (v) => { if (!done) { done = true; ok(v); } };
        im.onload = () => (im.decode ? im.decode().then(() => fin(true), () => fin(true)) : fin(true)); im.onerror = () => fin(false); setTimeout(() => fin(false), ms); im.src = u;
      })));
    }
    const hash = (s) => { let h0 = 2166136261; for (let i = 0; i < String(s).length; i++) { h0 ^= String(s).charCodeAt(i); h0 = Math.imul(h0, 16777619); } return h0 >>> 0; };
    const rnd = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    const done = () => Pet.grad().list.filter((g) => g.done);
    /* 300단계: 졸업 액자 — 아래에서 위로 '테마 바탕색 → 졸업 초상(그 펫의 졸업 의상) → 액자 그림'. 마스크는 바탕색·초상에만 (바깥은 방 벽이 보임)
       · 처음 나무 액자(legacy_wood · 선택 없음) = 예전처럼 c- 그림의 액자 칸 · 새 액자 = t- 그림의 액자 없는 학사모 초상(TR.portrait) */
    const FDIR = 'assets/graduation-frames/', FTH = Object.fromEntries((typeof GRAD_FRAMES !== 'undefined' ? GRAD_FRAMES.themes : []).map((t) => [t.id, t]));
    const maskBad = {};
    const frameId = (g) => (g && (g.frameTheme || g.frame)) || 'legacy_wood';
    const pc = (n) => (n / 5.12).toFixed(3) + '%';
    function photo(g, cls = 'gp-pic', inner = '', legacy = framed, extra = '') {
      const b = breedOf(g.breed), at = window.PetWardrobe ? window.PetWardrobe.snapshotAttrs(g, 'young') : '', th = FTH[frameId(g)];
      if (!th) return `<span class="${cls}" ${at} ${extra} style="${legacy(b)}">${inner}</span>`;
      const cr = GRAD_FRAMES.crop[b] || [0, 0, 400, 400], [bx, by, bw, bh] = th.box, k = Math.min(bw / cr[2], bh / cr[3]), dw = cr[2] * k, dh = cr[3] * k;
      const X = TR.portrait[0] * 400 + cr[0], Y = TR.portrait[1] * 400 + cr[1];
      const pt = `left:${pc(bx + (bw - dw) / 2)};top:${pc(by + (bh - dh) / 2)};width:${pc(dw)};height:${pc(dh)};background-image:url(${T(b)});background-size:${(1600 / cr[2]) * 100}% ${(800 / cr[3]) * 100}%;background-position:${(X / (1600 - cr[2])) * 100}% ${(Y / (800 - cr[3])) * 100}%`;
      const mk = maskBad[th.id] ? '' : `-webkit-mask-image:url(${FDIR}masks/${th.id}.png);mask-image:url(${FDIR}masks/${th.id}.png);`;
      return `<span class="${cls} gfr" ${at} ${extra} data-frame="${th.id}"><span class="gfr-in" style="${mk}background-color:${th.matte}"><span class="gfr-pt" style="${pt}"></span></span><img class="gfr-art" data-outfit-off src="${FDIR}art/${th.id}.webp" alt="" draggable="false" onerror="this.style.visibility='hidden'">${inner}</span>`;
    }
    /* 새 그림이 잠시 없어도 사진은 보이게: 마스크를 못 읽으면 마스크 없이 (선택·잔액은 그대로) */
    function checkMasks(ids) { ids.forEach((id) => { if (!FTH[id] || maskBad[id] != null) return; maskBad[id] = false; const im = new Image(); im.onerror = () => { maskBad[id] = true; document.querySelectorAll(`.gfr[data-frame="${id}"] .gfr-in`).forEach((x) => { x.style.webkitMaskImage = 'none'; x.style.maskImage = 'none'; }); }; im.src = FDIR + 'masks/' + id + '.png'; }); }

    /* ── 방: XP 바 · 오른쪽 버튼 · 벽의 졸업사진 ── */
    /* 207단계: XP는 왼쪽 세로 막대 (아래에서 위로 참) · 가운데 금 = 청년(70) · 위 = 졸업(140)
       217단계: 게임 체력 칸처럼 14칸(한 칸 = 10 XP)으로 나누고, 숫자 '10 / 140'을 게이지 안에 세로로 */
    const xpHTML = () => (GRAD_ON ? `<div class="pr-xp v" role="progressbar" aria-valuemin="0" aria-valuemax="${GC.xpMax}" hidden><b class="xl" translate="no">XP</b><span class="xt"><i></i><u aria-hidden="true"></u><span class="xv" aria-hidden="true"></span></span></div>` : '');      // 302: "N XP to graduation" 글씨는 뺌
    const btnHTML = () => (GRAD_ON ? `<button class="study-cta grad-cta in-room" type="button" hidden><span class="sc-ic">${ICON(0)}</span><span class="sc-tx" aria-hidden="true"><b>Graduate</b></span></button><button class="study-cta korea-cta in-room" type="button" hidden aria-label="Korea: your graduates' classroom in Seoul"><span class="sc-ic">${ICON(1)}</span><span class="sc-tx" aria-hidden="true"><b>Korea</b></span></button>` : '');
    const wallHTML = () => (GRAD_ON ? '<button class="pr-grads" type="button" hidden></button>' : '');
    function wire(E) {
      if (!GRAD_ON || !E || !E.room) return;
      const cap = E.room.querySelector('.grad-cta'), kr = E.room.querySelector('.korea-cta'), wall = E.room.querySelector('.pr-grads');
      if (cap) cap.addEventListener('click', () => { Sound.tap(); ticket(); });
      if (kr) kr.addEventListener('click', () => { Sound.tap(); openKorea(); });
      if (wall) {
        let sup = 0;
        wall.addEventListener('click', () => { if (Date.now() < sup) return; Sound.tap(); gallery(); });
        /* 302단계: 졸업 액자 — 0.6초 꾹 누르면 들림 → 끌어서 놓으면 그 자리 저장 (가구와 같은 방식) · 톡 누르기 = 사진첩 */
        wall.addEventListener('contextmenu', (e) => e.preventDefault());
        wall.addEventListener('pointerdown', (e) => {
          if (e.button) return;
          const st = E.stage.getBoundingClientRect(), r0 = wall.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY, offX = x0 - r0.left, offY = y0 - r0.top;
          let lifted = false, moved = false; const pid = e.pointerId;
          const cl = (v, a, b) => Math.max(a, Math.min(b, v));
          const timer = setTimeout(() => { if (moved) return; lifted = true; wall.classList.add('gp-lift'); try { wall.setPointerCapture(pid); } catch (er) { /* 무시 */ } try { Sound.pop(); } catch (er) { /* 무시 */ } }, 600);
          const mv = (ev) => {
            if (ev.pointerId !== pid) return;
            if (!lifted) { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > 10) { moved = true; clearTimeout(timer); off(); } return; }
            ev.preventDefault();
            const w = wall.offsetWidth, hh = wall.offsetHeight;
            wall.style.left = cl(ev.clientX - st.left - offX, 0, st.width - w).toFixed(1) + 'px'; wall.style.top = cl(ev.clientY - st.top - offY, 0, st.height - hh).toFixed(1) + 'px';
          };
          const up = (ev) => {
            if (ev.pointerId !== pid) return; clearTimeout(timer); off();
            if (lifted) {
              wall.classList.remove('gp-lift'); sup = Date.now() + 500;
              try { Pet.kv.set('gp:pos', (parseFloat(wall.style.left) / st.width).toFixed(4) + ',' + (parseFloat(wall.style.top) / st.height).toFixed(4)); } catch (er) { /* 무시 */ }
            }
          };
          const off = () => { wall.removeEventListener('pointermove', mv); wall.removeEventListener('pointerup', up); wall.removeEventListener('pointercancel', up); };
          wall.addEventListener('pointermove', mv); wall.addEventListener('pointerup', up); wall.addEventListener('pointercancel', up);
        });
      }
    }
    function paint(E) {
      if (!GRAD_ON || !E || !E.room) return;
      const S = Pet.S, D = S.dog, G = Pet.grad(), fin = done();
      const live = !!(D && (D.status === 'home' || D.status === 'dead'));
      const x = live ? Pet.xp() : null, vw = live ? Pet.view() : null;
      if (x && D.xp && x.v !== D.xp.v) { try { Pet.xpSync(); } catch (e) { /* 무시 */ } }
      const bar = E.room.querySelector('.pr-xp'), q = E.room.querySelector('.pr-xq');
      if (bar) {
        bar.hidden = !x; if (q) q.hidden = !x;
        if (x) {
          const adult = x.v >= GC.adultAt, st = adult ? 'Young adult' : 'Baby', left = GC.xpMax - x.v;
          bar.querySelector('.xv').innerHTML = `<b>${x.v}</b> / ${GC.xpMax}`;      // 217단계: 숫자는 게이지 안에 세로로
          bar.querySelector('.xt i').style.height = (x.v / GC.xpMax) * 100 + '%';
          bar.setAttribute('aria-valuenow', x.v); bar.setAttribute('aria-valuetext', `${st}, ${x.v} of ${GC.xpMax} XP`); bar.dataset.stage = x.stage;
          if (q) { q.textContent = ''; q.hidden = true; }      // 313단계: Baby·Young 글씨와 'N XP to graduation' 글씨는 뺌 (게이지 색으로 단계 구분)
          E.room.dataset.stage = x.stage;
          if (adult && D.xp && !D.xp.told && D.status === 'home') Pet.adultTold(true);      // 313단계: 'young adult now!' 알림도 뺌 (그림이 바뀌는 것으로)
        }
      }
      const cap = E.room.querySelector('.grad-cta'), kr = E.room.querySelector('.korea-cta');
      const can = !!(x && vw && vw.status === 'home' && D.status === 'home' && x.v >= GC.xpMax && !G.tix[D.id]);
      if (cap) { cap.hidden = !can; if (can) { cap.setAttribute('aria-label', `Graduate: send ${D.name} to study in Seoul`); } }
      if (kr) kr.hidden = !fin.length;
      wallPhoto(E, fin);
    }
    function toast(E, html) {
      const t = h('div', 'gd-toast', `${ICON(0)}<b>${html}</b>`); t.setAttribute('role', 'status'); (E.room || document.body).appendChild(t);
      try { Sound.fanfare ? Sound.fanfare() : Sound.pop(); } catch (e) { /* 무시 */ }
      setTimeout(() => t.classList.add('out'), 2600); setTimeout(() => t.remove(), 3100);
    }
    const wallCells = (fin) => fin.map((g) => `<span class="gp-cell">${photo(g)}<span class="gp-nm">${nameOf(g)}</span></span>`).join('');      // 323: 먼저 졸업한 펫부터 왼쪽에
    /* 벽 사진: 가구·버튼·창문을 가리지 않는 벽 자리 가운데 첫 빈 곳. 졸업생마다 액자 하나 (많으면 작게·여러 줄) */
    function wallPhoto(E, fin) {
      const el = E.room.querySelector('.pr-grads'); if (!el) return;
      let away = false; try { away = typeof Village !== 'undefined' && Village.curId(Pet.S) !== Village.resId(Pet.S); } catch (e) { /* 무시 */ }      // 졸업 액자는 지금 사는 집 벽에만 (이사해도 옛 집·다른 집에는 안 남음 — 집이 아니라 사는 펫을 따라감)
      if (!fin.length || away) { el.hidden = true; return; }
      const key = fin.map((g) => g.gid + ':' + frameId(g)).join('|');      // 300·323단계: 졸업생마다 액자 하나씩 (액자를 바꾸면 벽에도 바로)
      if (el.dataset.k !== key) {
        el.dataset.k = key; checkMasks(fin.map(frameId)); el.dataset.n = String(fin.length);
        el.innerHTML = wallCells(fin);
        el.setAttribute('aria-label', `Graduation photos: ${fin.map((g) => g.name || '').join(', ')}. Open the photo gallery`);
      }
      el.hidden = false; place(E, el);
    }
    function visitWall(E, list, pos) {      // 친구 방 구경: 그 친구가 졸업시킨 펫 가운데 가장 최근 사진 (내 방의 벽 사진과 같은 모양)
      if (!GRAD_ON || !E || !E.room) return;
      const el = E.room.querySelector('.pr-grads'); if (!el) return;
      const fin = (list || []).filter((g) => g && g.breed); if (!fin.length) { el.hidden = true; return; }
      const key = fin.map((g) => (g.name || '') + ':' + frameId(g) + ':' + g.breed).join('|');
      if (el.dataset.k !== key) {
        el.dataset.k = key; checkMasks(fin.map(frameId)); el.dataset.n = String(fin.length);
        el.innerHTML = wallCells(fin);
        el.setAttribute('aria-label', `Graduation photos: ${fin.map((g) => g.name || '').join(', ')}. Open the classroom`);
      }
      el.hidden = false; place(E, el, pos || '');
    }
    function place(E, el, pos) {
      if (el.classList.contains('gp-lift')) return;
      const room = E.room.getBoundingClientRect(), stage = E.stage.getBoundingClientRect(); if (!stage.width) return;
      const n = Math.max(1, +el.dataset.n || 1), base = Math.round(Math.max(44, Math.min(68, stage.width * 0.2 * ROOM_S))), GAP = 6;      // 거실 축소(ROOM_S)에 맞춰 벽 사진도 함께
      const fl0 = E.room.querySelector('.pr-floorl'), wallH = (fl0 && fl0.getBoundingClientRect().height ? fl0.getBoundingClientRect().top : stage.top + stage.height * 0.48) - stage.top;
      let cs = base, cols = n;      // 323: 졸업생 수만큼 — 벽 너비 60% · 벽 높이 45% 안에 가장 크게 들어가는 줄 수
      for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), sz = Math.min(base, (stage.width * 0.6 - (c - 1) * GAP) / c, (wallH * 0.45 - (r - 1) * GAP) / r); if (c === 1 || sz >= cs - 0.5) { cs = sz; cols = c; } }      // 같은 크기면 옆으로 나란히
      cs = Math.max(26, Math.floor(cs)); const rows = Math.ceil(n / cols);
      const w = cols * cs + (cols - 1) * GAP, hgt = rows * cs + (rows - 1) * GAP;
      el.style.setProperty('--gw', cs + 'px'); el.style.setProperty('--gc', String(cols));
      let sv = null; if (pos !== undefined) sv = pos; else { try { sv = Pet.kv.get('gp:pos'); } catch (e) { sv = null; } }      // 302단계: 옮겨 둔 자리 (친구 방 구경은 그 친구가 옮겨 둔 자리)
      if (sv) { const [fx, fy] = String(sv).split(',').map(Number); if (isFinite(fx) && isFinite(fy)) { el.style.cssText = `left:${Math.max(0, Math.min(stage.width - w, fx * stage.width)).toFixed(1)}px;top:${Math.max(0, Math.min(stage.height - hgt, fy * stage.height)).toFixed(1)}px;width:${w}px;height:${hgt}px;--gw:${cs}px;--gc:${cols}`; return; } }
      const hud = [...E.room.querySelectorAll('.pr-gauges')].reduce((m, n) => Math.max(m, n.getBoundingClientRect().bottom), stage.top);      // 207단계: XP는 왼쪽 세로 막대 → 장애물로
      const fl = E.room.querySelector('.pr-floorl'), wallBottom = fl && fl.getBoundingClientRect().height ? fl.getBoundingClientRect().top : stage.top + stage.height * 0.48;
      const obs = [...E.room.querySelectorAll('.f-item[data-id], .pr-win, .pr-hud > .in-room:not([hidden]), .pr-hud > .pr-nav, .study-arrow, .rm-dog, .pr-xp:not([hidden]), .pr-xq:not([hidden]), .vs-tag, .vs-side')].map((n) => n.getBoundingClientRect()).filter((r) => r.width);
      const top0 = hud + 10, cands = [];
      for (const fy of [0, 0.5, 1]) for (const fx of [0.05, 0.3, 0.5, 0.18, 0.62]) {
        const top = top0 + (wallBottom - top0 - hgt - 8) * fy, left = stage.left + stage.width * fx - (fx >= 0.3 ? w / 2 : 0);
        if (top + hgt > wallBottom - 4 || top < top0) continue;
        cands.push([left, top]);
      }
      const hit = ([l, t]) => obs.reduce((a, r) => a + Math.max(0, Math.min(l + w, r.right) - Math.max(l, r.left)) * Math.max(0, Math.min(t + hgt, r.bottom) - Math.max(t, r.top)), 0);
      const best = cands.find((c) => hit(c) === 0) || cands.sort((a, b) => hit(a) - hit(b))[0] || [stage.left + stage.width * 0.05, top0];
      el.style.cssText = `left:${(best[0] - stage.left).toFixed(1)}px;top:${(best[1] - stage.top).toFixed(1)}px;width:${w}px;height:${hgt}px;--gw:${cs}px;--gc:${cols}`;
    }

    /* ── 졸업사진 모아 보기 ── */
    function overlay(cls, html, onClose, backTo = null) {      // backTo: 닫은 뒤 화면 뒤로 단추가 할 일 (방 = 없음 · 강의실 = 방으로)
      const el = h('div', 'gd-ov ' + cls, html); document.body.appendChild(el);
      const prevBack = () => Shell.back(backTo);
      const close = () => { if (!el.isConnected) return; el.classList.add('out'); setTimeout(() => el.remove(), 220); prevBack(); if (onClose) onClose(); };
      Shell.back(close);      // 화면의 뒤로·휴대폰 뒤로 = 닫기
      el.addEventListener('click', (e) => { if (e.target === el) close(); });
      return { el, close };
    }
    function gallery() {
      const fin = done(); if (!fin.length) return;
      const O = overlay('gd-gal', `<div class="gd-card" role="dialog" aria-modal="true" aria-label="Graduation photos"><button class="gd-x" type="button" aria-label="Close">×</button><h2>Graduation Photos</h2>
        <div class="gd-grid">${fin.slice().reverse().map((g) => `<figure class="gd-fig" data-gid="${esc(g.gid)}">${photo(g, 'gp-pic', `<span class="gp-nm">${nameOf(g)}</span>`)}<figcaption><b>${nameOf(g)}</b><small>${esc(breedName(g.breed))} · ${dateOf(g.done)}</small></figcaption><button class="gd-chf" type="button">Change frame</button></figure>`).join('')}</div>
        <button class="cta gd-go" type="button">${ICON(1)}Visit the classroom</button></div>`);
      checkMasks(fin.map(frameId));
      O.el.querySelector('.gd-x').addEventListener('click', () => { Sound.tap(); O.close(); });
      O.el.querySelector('.gd-go').addEventListener('click', () => { Sound.tap(); O.close(); openKorea(); });
      O.el.querySelectorAll('.gd-chf').forEach((b) => b.addEventListener('click', () => { Sound.tap(); const gid = b.closest('.gd-fig').dataset.gid; O.close(); framePick(gid); }));
    }
    /* 300단계: 액자 바꾸기 — 큰 미리보기 + 19칸(처음 액자 + 18종). 누를 때마다 미리보기만 (무료) · 확정할 때만 120코인 */
    function framePick(gid) {
      const g0 = Pet.grad().list.find((x) => x.gid === gid && x.done); if (!g0) return;
      const price = GRAD_FRAMES.price, cur = frameId(g0);
      let pick = cur, op = null;
      const ids = ['legacy_wood', ...GRAD_FRAMES.themes.map((t) => t.id)];
      checkMasks(ids);
      const thumb = (id) => (id === 'legacy_wood' ? `<span class="gfp-wood" style="${framed(breedOf(g0.breed))}"></span>` : `<img src="${FDIR}art/${id}.webp" alt="" loading="lazy" draggable="false">`);
      const O = overlay('gd-gal gfp', `<div class="gd-card" role="dialog" aria-modal="true" aria-label="Change frame"><button class="gd-x" type="button" aria-label="Close">×</button><h2>${nameOf(g0)}</h2>
        <div class="gfp-big"></div>
        <div class="gfp-grid" role="radiogroup" aria-label="Frames">${ids.map((id) => `<button type="button" role="radio" class="gfp-it${id === cur ? ' cur' : ''}" data-id="${id}" aria-label="${id === 'legacy_wood' ? 'Original frame' : esc(FTH[id].en)}${id === cur ? ', current' : ''}">${thumb(id)}</button>`).join('')}</div>
        <p class="gfp-need" role="alert" hidden></p>
        <button class="cta gfp-go" type="button" disabled>Apply ${coinIc()} ${price}</button></div>`, null, null);
      const big = O.el.querySelector('.gfp-big'), go = O.el.querySelector('.gfp-go'), need = O.el.querySelector('.gfp-need');
      const show = () => {
        const g = Object.assign({}, g0, { frameTheme: pick });
        big.innerHTML = photo(g, 'gp-pic gfp-pic', `<span class="gp-nm">${nameOf(g0)}</span>`);
        O.el.querySelectorAll('.gfp-it').forEach((b) => { b.setAttribute('aria-checked', String(b.dataset.id === pick)); b.classList.toggle('on', b.dataset.id === pick); });
        const same = pick === frameId(Pet.grad().list.find((x) => x.gid === gid) || g0), bal = Pet.S.coins.balance;
        go.disabled = same; need.hidden = same || bal >= price; if (!need.hidden) need.textContent = `${price - bal} more coin${price - bal === 1 ? '' : 's'} needed`;
        go.classList.toggle('short', !same && bal < price);
      };
      O.el.querySelectorAll('.gfp-it').forEach((b) => b.addEventListener('click', () => { Sound.tap(); if (pick !== b.dataset.id) { pick = b.dataset.id; op = null; } show(); }));
      O.el.querySelector('.gd-x').addEventListener('click', () => { Sound.tap(); O.close(); });
      go.addEventListener('click', () => {
        if (go.disabled) return;
        if (Pet.S.coins.balance < price) { Sound.error ? Sound.error() : Sound.tap(); show(); return; }
        if (!op) op = 'gradframe:' + gid + ':' + pick + ':' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);      // 확정 한 번 = 거래 ID 하나 (연타·재시도에도 같음)
        go.disabled = true;
        const r = Pet.gradFrame(gid, pick, op);
        if (!r.ok) { if (r.why === 'coins') show(); else go.disabled = false; return; }
        if (!r.same) { try { Sound.cash ? Sound.cash() : Sound.pop(); } catch (e) { /* 무시 */ } }
        O.close(); gallery();
      });
      show();
    }

    /* ── 학사모 → 항공권 창 ── */
    function ticket() {
      const S = Pet.S, D = S.dog; if (!D) return;
      let color = 'navy';
      const name = esc(D.name), b = D.breed;
      const O = overlay('gt', `<div class="gd-card gt-card" role="dialog" aria-modal="true" aria-labelledby="gtH"><button class="gd-x" type="button" aria-label="Close">×</button>
        <h2 id="gtH">${ICON(0, 'sm')}Graduate</h2>
        <div class="gt-top"><span class="gt-photo" style="${tcell(b, 'framed')}" role="img" aria-label="${name}'s graduation photo"><span class="gp-nm">${name}</span></span>
          <span class="gt-tk">${ICON(2, 'tk')}<b class="gt-price" aria-label="Plane ticket: ${GC.price} coins">${coinIc()} ${GC.price}</b></span></div>
        <div class="gt-jk"><b>Class jacket <small>free</small></b><div class="gt-jrow"><span class="gt-prev" role="img"></span><div class="gt-sw" role="radiogroup" aria-label="Class jacket color">${COLORS.map((c) => `<button type="button" role="radio" data-c="${c}" aria-label="${CNAME[c]}" style="--b:${CSW[c][0]};--s:${CSW[c][1]}"><i></i></button>`).join('')}</div></div><small class="gt-cn"></small></div>
        <p class="gt-need" role="alert" hidden></p>
        <div class="gt-btns"><button class="ghost gt-later" type="button">Later</button><button class="cta gt-buy" type="button">Buy ticket &amp; fly · 200 coins</button></div></div>`);
      const q = (s) => O.el.querySelector(s), buy = q('.gt-buy'), need = q('.gt-need');
      const paintSum = () => {
        const bal = Pet.S.coins.balance, short = Math.max(0, GC.price - bal);
        need.hidden = !short; need.textContent = short ? `You need ${short} more coins.` : '';
        buy.classList.toggle('dim', !!short); buy.setAttribute('aria-disabled', short ? 'true' : 'false');
      };
      const paintCol = () => {
        q('.gt-prev').setAttribute('style', gcell(b, 0, color)); q('.gt-prev').setAttribute('aria-label', `${D.name} in a ${CNAME[color]} jacket`); q('.gt-cn').textContent = CNAME[color];
        O.el.querySelectorAll('.gt-sw button').forEach((x) => x.setAttribute('aria-checked', String(x.dataset.c === color)));
      };
      O.el.querySelectorAll('.gt-sw button').forEach((x) => x.addEventListener('click', () => { Sound.tap(); color = x.dataset.c; paintCol(); }));
      q('.gd-x').addEventListener('click', () => { Sound.tap(); O.close(); });
      q('.gt-later').addEventListener('click', () => { Sound.tap(); O.close(); });
      let busy = false;
      buy.addEventListener('click', async () => {
        if (busy) return;
        if (Pet.S.coins.balance < GC.price) { try { Sound.error(); } catch (e) { /* 무시 */ } need.classList.remove('nope'); void need.offsetWidth; need.classList.add('nope'); return; }
        busy = true; buy.classList.add('dim'); buy.textContent = 'Buying…';
        const r = await Pet.graduate(color);
        if (r.ok) { try { Sound.cash(); } catch (e) { /* 무시 */ } O.close(); fly(r.gid); return; }
        busy = false; buy.classList.remove('dim'); buy.innerHTML = 'Buy ticket &amp; fly · 200 coins'; paintSum();
        if (r.why === 'coins') return;
        need.hidden = false; need.textContent = r.why === 'save' ? 'Could not save. Your coins were not used. Please try again.' : r.why === 'dead' ? `${D.name} needs to be revived first.` : r.why === 'xp' ? `${D.name} needs 140 XP to graduate.` : 'Please try again.';
      });
      paintSum(); paintCol();
      preload([T(b), CL(b)]);
    }

    /* ── 공항 → 서울 비행 (약 10초) ── */
    let flying = null;
    function fly(gid, opt = {}) {
      if (flying) return;
      const G = Pet.grad(), g = G.list.find((x) => x.gid === gid); if (!g) return;
      const b = g.breed, rm = reduce(), timers = [];
      const later = (f, ms) => timers.push(setTimeout(f, ms));
      const FL = M.sheets.flightcab.flight, BG = (k) => { const r = M.backdrops[k], q = FL[2] / 2048; return sheetCss('flightcab', [FL[0] + r[0] * q, FL[1] + r[1] * q, r[2] * q, r[3] * q]); };      // 비행 배경 4장 + 기내 창문 = flightcab.webp 한 장
      const el = h('div', 'gf' + (rm ? ' rm' : ''), `<div class="gf-blur"></div><div class="gf-st" role="img" aria-label="${esc(g.name)} flies to Seoul, Korea">
          <div class="gf-sc dep on"><i class="gf-bg" style="${BG('depart')}"></i><i class="gf-pl gf-board-plane" style="${packCss('kit', 'planeBoard')}"></i><i class="gf-pet gf-walk" style="${fcell(b, 'walkA')}"></i><i class="gf-pet gf-climb" style="${fcell(b, 'boardStep')}" hidden></i></div>
          <div class="gf-sc sky"><i class="gf-bg gf-pan" style="${BG('sky')}"></i><i class="gf-bg gf-cl2" style="${BG('sky')}"></i><i class="gf-pl gf-cruise-plane" style="${packCss('kit', 'planeCruise')}"></i></div>
          <div class="gf-sc cab"><div class="gf-cz"><i class="gf-bg" style="${sheetCss('flightcab', M.sheets.flightcab.cabin)}"></i><div class="gf-glass"><i class="gf-face" style="${fcell(b, 'peek')}"></i><i class="gf-sheen"></i></div></div></div>
          <div class="gf-sc gf-approach"><i class="gf-bg gf-pan2" style="${BG('approach')}"></i><i class="gf-pl gf-approach-plane" style="${packCss('kit', 'planeCruise')}"></i></div>
          <div class="gf-sc land"><i class="gf-bg" style="${BG('land')}"></i><i class="gf-sh"></i><i class="gf-pl gf-land-plane" style="${packCss('kit', 'planeLand')}"></i><i class="gf-dust d1"></i><i class="gf-dust d2"></i><i class="gf-dust d3"></i></div>
          <p class="gf-msg" role="status" aria-live="polite"></p></div>
        <button class="gf-skip" type="button">Skip</button>`);
      document.body.appendChild(el); flying = el;
      let FX = null; try { FX = Sound.flightFx ? Sound.flightFx() : null; Sound.hold(true); } catch (e) { FX = null; }      // 192단계: 비행 중엔 배경음악 끄고 비행 소리만
      const q = (s) => el.querySelector(s), st = q('.gf-st');
      // 유리창 모양으로 자르기 (원화 좌표 그대로 → 백분율)
      q('.gf-glass').style.clipPath = 'polygon(' + M.cabin.windowGlassPolygon.map(([x, y]) => `${((x / 2048) * 100).toFixed(2)}% ${((y / 2048) * 100).toFixed(2)}%`).join(',') + ')';
      { const [fx, fy, fw, fh] = M.cabin.windowFaceRect, f = q('.gf-face'); f.style.cssText += `;left:${(fx / 2048) * 100}%;top:${(fy / 2048) * 100}%;width:${(fw / 2048) * 100}%;height:${(fh / 2048) * 100}%`; }
      const blur = q('.gf-blur'), scene = (k) => { el.querySelectorAll('.gf-sc').forEach((s) => s.classList.toggle('on', s.classList.contains(k))); const bg = el.querySelector('.gf-sc.' + k + ' .gf-bg'); blur.setAttribute('style', bg ? bg.getAttribute('style') : ''); };
      scene('dep');
      let ended = false;
      const finish = () => {
        if (ended) return; ended = true; timers.forEach(clearTimeout); clearInterval(walkT);
        try { if (FX) FX.stop(0.5); Sound.hold(false); } catch (e) { /* 무시 */ }
        try { Pet.landed(gid); } catch (e) { /* 저장이 다음에 다시 시도됨 */ }
        el.classList.add('out'); setTimeout(() => { el.remove(); flying = null; }, 380);
        Shell.back(null); Shell.go(Room, {});
      };
      q('.gf-skip').addEventListener('click', () => { Sound.tap(); finish(); });
      Shell.back(finish);      // 휴대폰 뒤로 = 건너뛰기 (같은 졸업 기록으로 끝남)
      const msg = (t) => { q('.gf-msg').textContent = t; q('.gf-msg').classList.toggle('on', !!t); };
      // 공항: 캐리어를 끄는 두 발 보행 A/B (0.2초씩), 펫+캐리어 한 레이어로 오른쪽 → 계단 첫 단 → 계단 컷으로 바꿔 문까지
      const walk = q('.gf-walk'), climb = q('.gf-climb'); let ab = 0;
      const WSEQ = WALK3.includes(b) ? ['walkA', 'walkB', 'boardWalk', 'walkB'] : ['walkA', 'walkB'];      // 204단계: 세 컷 걸음이 있는 펫은 A→B→C→B
      const walkT = setInterval(() => { ab = (ab + 1) % WSEQ.length; walk.setAttribute('style', fcell(b, WSEQ[ab])); }, M.suitcaseWalk.frameDurationMs || 200);
      const A = (n, kf, o) => { try { return n.animate(kf, Object.assign({ fill: 'forwards' }, o)); } catch (e) { return null; } };
      const start = () => {
        if (rm) {      // 모션 줄이기: 출발 정지 화면 → 서울 도착 정지 화면 → 완료
          clearInterval(walkT); walk.hidden = true; climb.hidden = false; climb.classList.add('still'); if (FX) FX.chime();
          later(() => { scene('land'); q('.gf-pl.gf-land-plane').classList.add('still'); msg('Arrived in Seoul, Korea!'); try { Sound.fanfare(); } catch (e) { /* 무시 */ } }, 1400);
          later(finish, 3400); return;
        }
        A(walk, [{ transform: 'translateX(-120%)' }, { transform: 'translateX(0)' }], { duration: 1500, easing: 'linear' });
        if (FX) {      // 소리 순서: 딩동·캐리어 → 계단 → 이륙 굉음 → 기내(막힌 웅웅·띵) → 하강 → 쿵·끼익·역추진
          FX.chime(); FX.engine(); FX.thrust(0.22, 420, 900, 0.5); FX.roll(1500, M.suitcaseWalk.frameDurationMs || 200);
          later(() => FX.steps(4, 0.18), 1500);
          later(() => FX.thrust(1, 3800, 2600, 0.45), 2400); later(() => FX.thrust(0.45, 1600, 2100, 0.7), 3700);
          later(() => FX.thrust(0.35, 330, 700, 0.35), 4400); later(() => FX.ding(), 4800);
          later(() => FX.thrust(0.55, 1400, 1700, 0.6), 6600);
          later(() => FX.thrust(0.4, 900, 1300, 0.3), 8600); later(() => FX.touchdown(), 9500);
          later(() => FX.thrust(0.95, 2600, 1800, 0.12), 9650); later(() => FX.thrust(0, 300, 600, 0.45), 10250);
        }
        later(() => {
          clearInterval(walkT); walk.hidden = true; climb.hidden = false;
          A(climb, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(36%, -30%)', opacity: 1, offset: 0.75 }, { transform: 'translate(52%, -42%) scale(.86)', opacity: 0 }], { duration: 800, easing: 'ease-in-out' });
        }, 1500);
        later(() => { scene('sky'); A(q('.gf-pl.gf-cruise-plane'), [{ transform: 'translate(-60%, 40%) rotate(-9deg)' }, { transform: 'translate(170%, -150%) rotate(-12deg)' }], { duration: 2000, easing: 'ease-in' }); }, 2400);
        later(() => {
          scene('cab'); A(q('.gf-cz'), [{ transform: 'scale(.9)' }, { transform: 'scale(1.06)' }], { duration: 2200, easing: 'ease-out' });
          const f = q('.gf-face'); A(f, [{ transform: 'translateY(62%)' }, { transform: 'translateY(62%)', offset: 0.25 }, { transform: 'translateY(-5%)', offset: 0.8 }, { transform: 'translateY(0)' }], { duration: 1100, easing: 'ease-out' });
          // 브라우저가 style을 '; '로 다시 써 두므로 띄어쓰기를 허용해야 맞음 (전에는 안 맞아서 손 흔드는 칸으로 바뀌지 않았음)
          later(() => { f.setAttribute('style', f.getAttribute('style').replace(/background-image[^;]*;\s*background-size[^;]*;\s*background-position[^;]*/, fcell(b, 'wave'))); }, 1300);
        }, 4400);
        later(() => { scene('gf-approach'); A(q('.gf-pl.gf-approach-plane'), [{ transform: 'translate(-80%, -40%) rotate(4deg) scale(1)' }, { transform: 'translate(110%, 70%) rotate(7deg) scale(.82)' }], { duration: 2000, easing: 'ease-in-out' }); }, 6600);
        later(() => {
          scene('land');
          const pl = q('.gf-pl.gf-land-plane'), sh = q('.gf-sh');
          A(pl, [{ transform: 'translate(-150%, -70%)' }, { transform: 'translate(-20%, 0)', offset: 0.55 }, { transform: 'translate(18%, 0)' }], { duration: 1700, easing: 'cubic-bezier(.2,.6,.3,1)' });
          A(sh, [{ transform: 'translate(-150%, 0) scaleX(1.5)', opacity: 0.15 }, { transform: 'translate(-20%, 0) scaleX(1)', opacity: 0.45, offset: 0.55 }, { transform: 'translate(18%, 0) scaleX(.9)', opacity: 0.5 }], { duration: 1700, easing: 'cubic-bezier(.2,.6,.3,1)' });
          later(() => el.querySelectorAll('.gf-dust').forEach((d, i) => A(d, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 0.85, transform: 'scale(1)', offset: 0.3 }, { opacity: 0, transform: `translate(${-30 - i * 12}%, -40%) scale(1.6)` }], { duration: 900, easing: 'ease-out' })), 900);
        }, 8600);
        later(() => { msg('Arrived in Seoul, Korea!'); try { Sound.fanfare(); } catch (e) { /* 무시 */ } }, 10300);
        later(finish, 11800);
      };
      // 지금 펫의 여행 컷·배경만 읽음. 늦거나 실패해도 2.5초 뒤에는 시작 (그림 없이도 끝까지 감)
      let go = false; const begin = () => { if (go || ended) return; go = true; start(); };
      preload([T(b), 'grad/flightcab.webp', 'grad/kit.webp'], 2500).then(begin); setTimeout(begin, 2600);
      window.__gradFly = { gid, el, finish };
    }

    /* ── 한국: 20석 강의실 ── */
    function openKorea(cls) { const fin = done(); if (!fin.length) return; Shell.go(Campus, { cls: cls != null ? cls : Math.floor(fin[fin.length - 1].seat / GC.seats) }); }
    const ROW = { listen: 0, start: 1, peak: 2, end: 3 };
    let CamL = null;
    const RM = M.room2, [RW, RH] = RM.size;      // 194단계: 세로 교실 (4열×5줄, 폰 화면 너비에 맞춤)
    const Campus = {
      id: 'campus',
      mount(v, opt = {}) {
        const L = CamL = Life(); Shell.title('Korea'); Shell.back(opt.back || (() => Shell.go(Room, {}))); Sound.song('calm');      // 298: 친구 방에서 오면 친구 방으로      // 192단계: 교실은 화면 가득 (세로 꽉, 옆으로 밀어 보기)
        const fin = Array.isArray(opt.list) ? opt.list : done(); if (!fin.length && !Array.isArray(opt.list)) {      /* 300: 친구 강의실은 졸업생이 없어도 빈 교실 */ setTimeout(() => (opt.back ? opt.back() : Shell.go(Room, {})), 0); return; }      // 298: 친구의 졸업생 목록(opt.list)도 같은 강의실에
        const classes = Math.max(1, Math.floor(Math.max(...fin.map((g) => g.seat)) / GC.seats) + 1);
        let cls = Math.min(classes - 1, Math.max(0, opt.cls || 0));
        const sec = h('section', 'gc'); v.appendChild(sec);
        const draw = () => {
          const here = fin.filter((g) => Math.floor(g.seat / GC.seats) === cls), bySeat = new Map(here.map((g) => [g.seat % GC.seats, g]));
          sec.innerHTML = `<div class="gc-sc"><div class="gc-room"><i class="gc-bg"></i><i class="gc-owl" aria-hidden="true"></i>
              ${RM.seats.map((s, i) => { const g = bySeat.get(i); if (!g) return ''; const L0 = s.centerX - s.petSize / 2;
                return `<button class="gc-seat" type="button" data-i="${i}" aria-label="${nameOf(g)}, ${esc(breedName(g.breed))}, seat ${i + 1}" style="left:${(L0 / RW) * 100}%;top:${(s.petTop / RH) * 100}%;width:${(s.petSize / RW) * 100}%;height:${((s.clipY - s.petTop) / RH) * 100}%"><i class="gc-pet" style="height:${(s.petSize / (s.clipY - s.petTop)) * 100}%;${gcell(g.breed, 0, g.color)};animation-delay:-${(hash(g.gid) % 3000) / 1000}s"></i></button>
                  <span class="gc-nm" style="left:${(s.centerX / RW) * 100}%;top:${((s.desk[1] + s.desk[3] * 0.62) / RH) * 100}%">${nameOf(g)}</span>`; }).join('')}</div></div><div class="gc-head"><button class="icon-btn gc-prev" type="button" aria-label="Previous class" ${cls <= 0 ? 'disabled' : ''}>‹</button><b class="gc-cls" aria-live="polite">Class ${cls + 1} · ${here.length}/${GC.seats}</b><button class="icon-btn gc-next" type="button" aria-label="Next class" ${cls >= classes - 1 ? 'disabled' : ''}>›</button></div>`;
          sec.querySelector('.gc-prev').addEventListener('click', () => { if (cls > 0) { Sound.tap(); cls--; draw(); } });
          sec.querySelector('.gc-next').addEventListener('click', () => { if (cls < classes - 1) { Sound.tap(); cls++; draw(); } });
          sec.querySelectorAll('.gc-seat').forEach((s) => s.addEventListener('click', () => cry(bySeat.get(+s.dataset.i), s)));      // 191단계: 누르면 그 펫 소리(멍멍!·야옹! …)
          animate(sec, here);
        };
        let loop = 0;
        const animate = (sec2, here) => {
          clearInterval(loop);
          const owl = sec2.querySelector('.gc-owl'), OB = RM.owl, OW = ['owlIdle', 'owlPoint', 'owlIdle', 'owlRead'], OD = [2600, 1800, 1200, 2600];
          const setOwl = (k) => { const r = ratio('kit', k), hgt = OB[3], w = hgt * r; owl.setAttribute('style', `${packCss('kit', k)};left:${((OB[0] + OB[2] / 2 - w / 2) / RW) * 100}%;top:${(OB[1] / RH) * 100}%;width:${(w / RW) * 100}%;height:${(hgt / RH) * 100}%`); };
          let oi = 0, oNext = 0; setOwl(OW[0]);
          const P = here.map((g) => {      // 듣기 → 준비 → 자기 동작 → 마무리 → 듣기 (펫마다 안정적인 시차)
            const R = rnd(hash(g.gid)), sp = (BREEDS[g.breed] || {}).sp, slow = g.breed === 'sloth', twice = sp === 'hamster';
            const plan = () => { const seq = [['listen', 2500 + R() * 3500], ['start', 400 + R() * 500], ['peak', slow ? 1300 + R() * 900 : 400 + R() * 500]]; if (twice) seq.push(['start', 300 + R() * 300], ['peak', 400 + R() * 400]); seq.push(['end', 800 + R() * 600]); return seq; };
            return { g, el: sec2.querySelector(`.gc-seat[data-i="${g.seat % GC.seats}"] .gc-pet`), plan, seq: null, k: 0, until: performance.now() + (hash(g.gid) % 4000) };
          });
          const tick = () => {
            if (document.hidden || !L.alive) return;
            const t = performance.now();
            if (t >= oNext) { oi = (oi + 1) % OW.length; setOwl(OW[oi]); oNext = t + OD[oi]; }
            P.forEach((p) => {
              if (t < p.until || !p.el) return;
              if (!p.seq || p.k >= p.seq.length) { p.seq = p.plan(); p.k = 0; }
              const [ph, ms] = p.seq[p.k++]; p.until = t + ms;
              p.el.style.backgroundPosition = gcPos(p.g.breed, Math.max(0, COLORS.indexOf(p.g.color)), ROW[ph]);
            });
          };
          oNext = performance.now() + OD[0]; loop = L.every(tick, 100);
          window.__campus = { cls, here: here.map((g) => [g.name, g.breed, g.seat]), seats: sec2.querySelectorAll('.gc-seat').length };
        };
        // 이 반에 앉은 펫의 교실 시트만 읽음
        preload(['grad/campus.webp', 'grad/kit.webp'].concat([...new Set(fin.map((g) => CL(g.breed)))]), 8000);
        draw();
      },
      unmount() { if (CamL) CamL.end(); document.querySelectorAll('.gd-ov').forEach((o) => o.remove()); },
    };
    /* 191단계: 좌석을 누르면 — 상세 창 없이 그 펫의 소리 + 말풍선(멍멍! 야옹! 찍찍! 깡총!) + 콩 뛰기 */
    function cry(g, el) {
      if (!g || !el) return;
      if (typeof petCry === 'function') petCry(el, g.breed); else Sound.tap();
      el.classList.remove('gc-hop'); void el.offsetWidth; el.classList.add('gc-hop');
    }
    /* 방 가운데 카드: 비행 중(앱이 꺼졌던 경우) · 졸업 뒤 */
    function card(E, D) {
      const G = Pet.grad(), g = G.list.find((x) => x.pid === D.id) || {};
      E.room.classList.add('gd-empty');
      if (D.status === 'departing') return { html: `<span class="rip-nm">${esc(D.name)}</span><b>${esc(D.name)} is on the way to Seoul!</b><p>The flight was not finished.</p><div class="gd-cbtn"><button class="cta gd-watch" type="button">Watch the flight</button><button class="ghost gd-skipf" type="button">Skip to Seoul</button></div>`,
        wire: (c) => { c.querySelector('.gd-watch').addEventListener('click', () => { Sound.tap(); fly(g.gid); }); c.querySelector('.gd-skipf').addEventListener('click', () => { Sound.tap(); Pet.landed(g.gid); Shell.go(Room, {}); }); } };
      return { html: `${photo(Object.assign({ breed: D.breed }, g), 'gd-cph')}<b>${esc(D.name)} is studying in Seoul!</b><p>Visit the classroom any time, or adopt a new pet.</p><div class="gd-cbtn"><button class="cta gd-new" type="button">Adopt a new pet</button><button class="ghost gd-kor" type="button">${ICON(1)}Visit Korea</button></div>`,
        wire: (c) => { c.querySelector('.gd-new').addEventListener('click', () => { Sound.tap(); Shell.go(Join, { again: true }); }); c.querySelector('.gd-kor').addEventListener('click', () => { Sound.tap(); openKorea(); }); } };
    }
    return { on: GRAD_ON, xpHTML, btnHTML, wallHTML, visitWall, wire, paint, place, ticket, fly, gallery, framePick, photo, openKorea, Campus, card, icon: ICON, get flying() { return !!flying; } };
  })();
  window.__grad = Grad;      // 확인용

  /* 190단계: 졸업 연습 (숨김 — 주소 #grad-try 또는 홈 버전 글자 5번 탭). 진짜 펫·코인은 그대로, 연습용 복사본에서만 */
  const GradTry = (() => {
    let sheet = null;
    function close() { if (sheet) { sheet.remove(); sheet = null; } }
    function open(html, wire) {
      close(); sheet = document.createElement('div'); sheet.className = 'gy-ov'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true');
      sheet.innerHTML = `<div class="gy-card">${Grad.icon(0, 'gy-ic')}${html}</div>`;
      sheet.addEventListener('click', (e) => { if (e.target === sheet) close(); });
      document.body.appendChild(sheet); wire(sheet);
    }
    function ask() {      // 일반 모드에서: 연습을 시작할까?
      if (!GRAD_ON) return;
      if (Pet.gradTry) { menu(); return; }
      open(`<h3>Developer Mode</h3>
        <button type="button" class="cta gy-go">Start</button><button type="button" class="gy-no">Cancel</button>`, (c) => {
        c.querySelector('.gy-go').addEventListener('click', () => { Sound.tap(); try { sessionStorage.setItem('grad-try', '1'); sessionStorage.removeItem('grad-try-intro'); } catch (e) { /* 무시 */ } window.__skipExitSave = false; location.reload(); });
        c.querySelector('.gy-no').addEventListener('click', () => { Sound.tap(); close(); });
      });
    }
    function menu() {      // 연습 모드에서
      const D = Pet.S.dog, home = D && D.status === 'home';
      const pets = (typeof BREED_IDS !== 'undefined' ? BREED_IDS : Object.keys(BREEDS)).filter((b) => BREEDS[b]);
      open(`<h3>Developer Mode</h3>
        <div class="gy-dev"><button type="button" class="gy-coin">${typeof coinIc === 'function' ? coinIc() : ''}<b>10,000</b></button><button type="button" class="gy-st" data-st="baby">Baby</button><button type="button" class="gy-st" data-st="young">Young</button></div>
        <div class="gy-pets">${pets.map((b) => `<button type="button" class="gy-pet${D && breedOf(D.breed) === b ? ' on' : ''}" data-b="${b}" aria-label="${esc((BREEDS[b] || {}).name || b)}">${(() => { try { return Rank.petFig({ breed: b }, 'gy-pf'); } catch (e) { return esc(b); } })()}</button>`).join('')}</div>
        <button type="button" class="cta gy-ready"${home ? '' : ' disabled'}>Ready to graduate</button>
        ${home ? '<small>140 XP and 200 coins, right now</small>' : '<small>Adopt a pet first.</small>'}
        <button type="button" class="gy-again">Start over</button><button type="button" class="gy-out">Exit</button>`, (c) => {
        c.querySelector('.gy-ready').addEventListener('click', () => {
          Sound.tap(); close();
          if (Pet.tryReady() && typeof Room !== 'undefined' && document.getElementById('app').dataset.screen !== 'room') Shell.go(Room);
        });
        c.querySelector('.gy-again').addEventListener('click', () => { Sound.tap(); Pet.tryExit(true); });
        /* 298단계: 개발자 도구 — 코인 10,000 · 아기/청년 · 펫 바꾸기 (연습 복사본에만) */
        const toRoom = () => { close(); try { if (typeof Room !== 'undefined') Shell.go(Room, {}); } catch (e) { /* 무시 */ } };
        c.querySelector('.gy-coin').addEventListener('click', () => { Sound.tap(); if (Pet.tryCoins()) { try { Sound.cash(); } catch (e) { /* 무시 */ } close(); } });
        c.querySelectorAll('.gy-st').forEach((b) => b.addEventListener('click', () => { Sound.tap(); if (Pet.tryStage(b.dataset.st)) toRoom(); }));
        c.querySelectorAll('.gy-pet').forEach((b) => b.addEventListener('click', () => { Sound.tap(); if (Pet.tryBreed(b.dataset.b)) toRoom(); }));
        c.querySelector('.gy-out').addEventListener('click', () => { Sound.tap(); Pet.tryExit(false); });
      });
    }
    function badge() {
      if (!GRAD_ON || !Pet.gradTry || document.querySelector('.gy-badge')) return;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'gy-badge'; b.innerHTML = `${Grad.icon(0, 'gy-bi')}<span>Developer Mode</span>`;
      b.setAttribute('aria-label', 'Developer Mode: options');
      b.addEventListener('click', () => { Sound.tap(); menu(); });
      document.body.appendChild(b);
      let intro = false; try { intro = sessionStorage.getItem('grad-try-intro') === '1'; sessionStorage.setItem('grad-try-intro', '1'); } catch (e) { /* 무시 */ }
      if (!intro) Pet.later(() => setTimeout(menu, 600));
    }
    if (Pet.gradTry) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', badge); else setTimeout(badge, 0); }
    return { ask, menu, close };
  })();
  window.__gradTry = GradTry;
