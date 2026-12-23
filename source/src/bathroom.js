  /* ───────── 300단계: 화장실 (LingoPet_Bathroom 팩 · assets/bathroom/) ─────────
     · 집 오른쪽 바로가기 줄의 욕실 아이콘(샴푸 개수 표시) → 화장실. 들어가기만으로는 목욕이 시작되지 않음 — Shower를 눌러야
     · 목욕 순서(22종 공통): 몸 낮춤 → 욕조로 폴짝 → 물장구 → 폴짝 나옴 → 매트 착지 → 비누칠(문지를 때만) → 헹구기(장착한 헤드) → 말리기 → 보송
     · 끝까지 마쳤을 때만 Pet.care('clean', 작업 ID)를 한 번 (샴푸 1개 · 몸 청결도만). 입장·점프·취소·뒤로가기로는 아무것도 쓰지 않음
     · S.bath = { own: { 'bathroom.<테마>.<칸>': 산 시각 }, eq: { wall, floor, toilet, sink, tub, head } } — 베이직 6종은 처음부터 내 것 · 일반 방 벽지·바닥과 따로
     · 가격: 벽지·바닥 = 같은 테마 벽지·바닥(Decor) 값 · 욕조·변기·세면대·헤드 = 같은 등급 가구 줄(집·침대·램프·그릇) 값. 산 뒤에는 영구 소유 */
  const BATH_DIR = 'assets/bathroom/';
  const BATH_SLOTS = [['wall', 'Wallpaper'], ['floor', 'Floor'], ['toilet', 'Toilet'], ['sink', 'Sink'], ['tub', 'Bathtub'], ['head', 'Shower Head']];
  const BATH_THEMES = [['basic', 'Basic', 1], ['modern', 'Modern City', 2], ['gothic', 'Gothic', 3], ['baroque', 'Baroque', 4], ['dancheong', 'Hanok Palace', 3], ['royal', 'Classic Royal', 2],
    ['princess', 'Princess', 3], ['space', 'Space', 4], ['brick_pop', 'Brick Pop', 3], ['cozy_cabin', 'Cozy Cabin', 2], ['pure_white', 'Pure White', 2], ['jungle_haven', 'Jungle Haven', 4],
    ['default', 'Old Room', 2], ['oak', 'Cozy Oak', 2], ['ribbon', 'Ribbon Palace', 3], ['lavender', 'Lavender Dream', 3], ['forest', 'Forest Cottage', 2], ['moon', 'Moon Station', 4]];
  const BATH_FLOOR_TWINS = [['cozy_cabin', 'oak'], ['dancheong', 'default']];      // 거의 똑같은 바닥 그림 두 쌍 → 상점에는 앞의 것만 (뒤의 것을 이미 산 사람은 그것만 보임)
  const BATH_LINE = { tub: 'house', toilet: 'bed', sink: 'lamp', head: 'bowls' };      // 가격을 빌려 오는 가구 줄
  const BathCore = (() => {
    const TH = Object.fromEntries(BATH_THEMES.map(([id, name, tier]) => [id, { id, name, tier }])), SL = Object.fromEntries(BATH_SLOTS);
    const idOf = (slot, theme) => `bathroom.${theme}.${slot}`;
    const valid = (slot, theme) => !!SL[slot] && !!TH[theme];
    function price(slot, theme) {
      if (!valid(slot, theme) || theme === 'basic') return 0;
      const tier = TH[theme].tier;
      if (slot === 'wall' || slot === 'floor') {
        const d = typeof DECO !== 'undefined' ? DECO[slot + '-' + theme] : null;
        return d && d.price ? d.price : (tier === 1 ? 80 : 160);      // 파는 벽지·바닥이 없는 조합(낡은 방 등)은 같은 등급 값 (Decor: Basic 80 · 나머지 160)
      }
      const L = typeof FURN_LINES !== 'undefined' ? (FURN_LINES.dog || []).find((x) => x.line === BATH_LINE[slot]) : null;
      const p = L ? L.price : { tub: 170, toilet: 130, sink: 110, head: 90 }[slot];
      return tier === 1 ? p / 2 : p;
    }
    function state(S) {
      if (!S.bath || typeof S.bath !== 'object') S.bath = { own: {}, eq: {} };
      const b0 = S.bath;
      if (!b0.own || typeof b0.own !== 'object') b0.own = {};
      if (!b0.eq || typeof b0.eq !== 'object') b0.eq = {};
      const be = Village.bathOf(S), b = be ? { own: b0.own, eq: be } : b0;      // 새 집은 장착(eq)만 집마다 따로 · 구입 기록(own)은 계정 전체 (첫 집은 예전 S.bath 그대로)
      BATH_SLOTS.forEach(([s]) => { if (!TH[b.eq[s]]) b.eq[s] = 'basic'; });      // 빈 칸만 베이직으로 (장착해 둔 것은 그대로)
      return b;
    }
    const owns = (S, slot, theme) => valid(slot, theme) && (theme === 'basic' || !!(S.bath && S.bath.own && S.bath.own[idOf(slot, theme)]));
    function equipped(S) { const b = state(S); return Object.fromEntries(BATH_SLOTS.map(([s]) => [s, owns(S, s, b.eq[s]) ? b.eq[s] : 'basic'])); }
    const push = (arr, x, max) => { if (!Array.isArray(arr)) return; arr.unshift(x); if (arr.length > max) arr.length = max; };
    /* 사기: 잔액 확인 → 한 번만 차감 → 영구 소유 → 바로 장착 (같은 작업 ID는 한 번만) */
    function buy(S, slot, theme, now, op) {
      if (!valid(slot, theme)) return { ok: false, why: 'unknown' };
      const b = state(S);
      if (owns(S, slot, theme)) return { ok: false, why: 'owned' };
      const cost = price(slot, theme);
      if (S.coins.balance < cost) return { ok: false, why: 'coins', need: cost - S.coins.balance };
      if (op) { if (!S.seen) S.seen = {}; if (S.seen[op]) return { ok: false, why: 'dup' }; S.seen[op] = now; }
      S.coins.balance -= cost; S.coins.spent += cost;
      b.own[idOf(slot, theme)] = now; b.eq[slot] = theme;
      const nm = `${TH[theme].name} ${SL[slot]}`;
      push(S.purchases, { t: now, id: idOf(slot, theme), price: cost }, 100);
      push(S.ledger, { t: now, d: -cost, w: 'Bought ' + nm }, 200);
      return { ok: true, price: cost };
    }
    function equip(S, slot, theme) {
      if (!owns(S, slot, theme)) return { ok: false, why: 'notowned' };
      const b = state(S); if (b.eq[slot] === theme) return { ok: true, same: true };
      b.eq[slot] = theme; return { ok: true };
    }
    return { state, owns, equipped, buy, equip, price, idOf, TH, SL };
  })();

  const Bathroom = (() => {
    const ICON = BATH_DIR + 'art/shared/bathroom-icon.png';
    const iconHTML = () => `<img class="bt-ic" src="${ICON}" alt="" draggable="false">`;      // 아래 줄 욕조 단추 그림 (청소기 앞)
    const ROLLER = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3.5" width="15" height="6" rx="2" fill="#7EC8E3" stroke="#3E8FB0" stroke-width="1.6"/><path d="M18 6.5h2.2v5.2H11v3" fill="none" stroke="#6B7680" stroke-width="1.8" stroke-linejoin="round"/><rect x="9.2" y="14.3" width="3.6" height="7" rx="1.4" fill="#F2A93B" stroke="#C47F14" stroke-width="1.2"/></svg>';
    const STEP = { idle: '', brace: 'Jump in', enter: 'Jump in', play: 'Splash!', leave: 'Hop out', land: 'Hop out', soap: 'Scrub', rinse: 'Rinse', dry: 'Dry', saving: '', done: '', retry: 'Try again', refused: '' };
    const MANUAL = ['soap', 'rinse', 'dry'];
    let libP = null, dataP = null, G = null;
    function js(f) {
      return new Promise((ok, no) => {
        const s = document.createElement('script'); s.src = BATH_DIR + f; s.async = true; s.dataset.bath = f;
        s.onload = () => ok(); s.onerror = () => { s.remove(); no(new Error('Cannot load ' + f)); }; document.head.appendChild(s);
      });
    }
    const libs = () => libP || (libP = Promise.all([window.LingoPetBathFlow ? 0 : js('bath-flow.js'), window.LingoPetBathroomSceneVersion === '12.77.24' ? 0 : js('bathroom-scene-home-v127724.js').then(() => { if (window.LingoPetBathroomSceneVersion !== '12.77.24') throw new Error('Stale bathroom renderer'); })]).catch((e) => { libP = null; throw e; }));
    const getJSON = (f) => fetch(BATH_DIR + f).then((r) => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); });
    const data = () => dataP || (dataP = Promise.all(['manifest.json', 'art/geometry.json', 'pets/index.json'].map(getJSON)).then(([catalog, rig, actors]) => ({ catalog, rig, actors })).catch((e) => { dataP = null; throw e; }));
    const stageOf = () => { try { return typeof Baby !== 'undefined' && Baby.stage && Baby.stage() === 'baby' ? 'baby' : 'young'; } catch (e) { return 'young'; } };      // 앱의 성장 판정 (adult → young)
    const shampooIc = (D) => { try { return CARE_IC[spOf(D.breed).id].shampoo; } catch (e) { return ''; } };
    /* 액세서리: 팩의 프레임별 wear 자리(몸 낮춤·점프·물장구·착지)에만 — 젖은 자세(비누·헹구기·수건·드라이)에서는 잠시 숨김 (예전 목욕과 같음)
       · wear 자리가 없는 칸(기다리기·젖은 자세)에서는 숨김 · 크기 = 액세서리 배율 × 머리 너비 (방 기준점의 머리 너비 비율) */
    function accLayer(g, ctx) {
      const S = g.scene; if (!S || !S.ready || typeof ACC_META === 'undefined') return;
      if (S.trial) return;      // trial round-06 (Dot): accessories stay hidden through the whole bath (tub jumps too), back in the room after
      const wear = g.wear; if (!wear || (!wear.head && !wear.neck) || g.flow.phase !== 'idle') return;      // 12.77.17: 샤워를 시작하면 끝날 때까지 머리·목 액세서리 숨김
      const cfg = S.config, f = g.flow.pose(), crop = cfg.variant.frames[f.frame], b = S.petBounds; if (!crop || !b) return;
      const at = crop.wear; if (!at) return;
      const ink = crop.ink, imW = b.w / (ink[2] - ink[0]), x0 = b.cx - imW * (ink[0] + ink[2]) / 2, y0 = b.cy - imW * (ink[1] + ink[3]) / 2;
      const ANC = Object.assign({}, typeof ACC_ANCHOR !== 'undefined' ? ACC_ANCHOR : {}, typeof OTHER_ANC !== 'undefined' ? OTHER_ANC : {}), a = ANC[cfg.breed] || ANC.maltese;
      const headW = imW * ((a && a.w) || 220) / 512;
      ['neck', 'head'].forEach((slot) => {
        const id = wear[slot], it = id && ACC_META[id], pt = at[slot]; if (!it || !pt || !it.v || !it.v.front) return;
        const v = it.v.front, w = it.k * headW, h = w * v.ah / v.aw, px = x0 + pt[0] * imW, py = y0 + pt[1] * imW;
        const im = g.accImg[v.img] || (g.accImg[v.img] = Object.assign(new Image(), { src: v.img }));
        if (!im.complete || !im.naturalWidth) return;
        ctx.save(); ctx.translate(px, py); if (!S.reducedMotion && f.lean) ctx.rotate(f.lean);
        ctx.drawImage(im, -v.px * w, -v.py * h, w, h); ctx.restore();
      });
    }
    function ui(ph) {
      const g = G; if (!g) return;
      const manual = MANUAL.includes(ph), busy = !['idle', 'done', 'refused'].includes(ph);
      g.ph.textContent = STEP[ph] || ''; g.pg.hidden = !manual; g.pgI.style.width = '0%';
      g.go.hidden = busy && ph !== 'retry'; g.go.disabled = !(g.scene && g.scene.ready);
      g.goT.textContent = ph === 'retry' ? 'Try again' : 'Shower';
      g.x.hidden = !busy || ph === 'saving' || ph === 'retry';
      g.sec.classList.toggle('busy', busy); g.sec.dataset.ph = ph;
      g.cv.setAttribute('aria-label', manual ? `${STEP[ph]}: hold and move over your pet` : 'Bathroom');
      if (g.scene) g.scene.up(); g.key = false; loop(false);
      if (ph === 'enter' || ph === 'leave') { try { Sound.hop ? Sound.hop(1.05) : Sound.bounce(0.4); } catch (e) { /* 무시 */ } }
      if (ph === 'play') { sfx('splash'); g.splashT = setTimeout(() => sfx('splash'), 1200); }
      if (ph === 'land') { try { Sound.bounce(0.35); } catch (e) { /* 무시 */ } }
      if (ph === 'done') {
        try { Sound.twinkle(); } catch (e) { /* 무시 */ }
        const r = g.flow.result; if (r && r.gain) { const n = document.createElement('span'); n.className = 'bth-gain'; n.innerHTML = (typeof UIC === 'function' ? UIC('clean') : '') + `<b>+${r.gain}</b>`; msg(n, 'ok'); } else msg('');
        try { if (typeof Voice !== 'undefined') Voice.bark(Pet.S.dog.breed); } catch (e) { /* 무시 */ }
        paintN();
        // The completed care transaction is already committed. Show its
        // confirmation briefly, then return to the actual pet room automatically.
        g.go.hidden = true;
        clearTimeout(g.returnT);
        g.returnT = setTimeout(() => {
          if (G === g && g.flow?.phase === 'done') Shell.go(Room, {});
        }, 700);
      }
      if (ph === 'refused') { const r = g.flow.result || {}; msg(r.why === 'full' ? 'Already clean!' : r.why === 'pet' ? '' : 'Not now.'); }
    }
    function sfx(n) { try { if (G && !document.hidden) Sound.clip(n); } catch (e) { /* 무시 */ } }
    function loop(on) {                                          // 헹구기 = 샤워 소리 · 말리기 = 드라이기 소리 (누르는 동안만)
      const g = G; if (!g) return;
      const want = on && g.scene && g.scene.pointer && (g.flow.phase === 'rinse' || g.flow.phase === 'dry') ? (g.flow.phase === 'rinse' ? 'shower' : 'dryer') : '';      // trial round-05: dryer first, no dryer sound for the towel finish
      if (g.loopK === want) return;
      if (g.loopS) { try { g.loopS.stop(); } catch (e) { /* 무시 */ } g.loopS = null; }
      g.loopK = want; if (want) { try { g.loopS = Sound.loop(want) || null; } catch (e) { g.loopS = null; } }
    }
    function msg(t, cls) { const g = G; if (!g) return; g.msg.className = 'bth-msg' + (cls ? ' ' + cls : ''); if (typeof t === 'string') g.msg.textContent = t; else g.msg.replaceChildren(t); }
    function paintN() {
      const g = G; if (!g) return; const n = Pet.S.inv.shampoo || 0;
      g.n.textContent = '×' + n; g.go.classList.toggle('empty', !n);
    }
    function shopLink() {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'tshop tshop-ic'; b.setAttribute('aria-label', 'Pet Shop');
      b.innerHTML = typeof TAB_IC !== 'undefined' ? TAB_IC.shop : 'Shop';
      b.addEventListener('click', () => { Sound.tap(); Shell.go(Shop, { tab: 'care' }); });
      return b;
    }
    function shower() {
      const g = G; if (!g || !g.scene || !g.scene.ready) return;
      if (g.flow.phase === 'retry') { g.flow.finish(); return; }
      if (!['idle', 'done', 'refused'].includes(g.flow.phase) || g.starting) return;
      const D = Pet.S.dog; if (!D || D.status !== 'home') { Shell.go(Room, {}); return; }
      if (!(Pet.S.inv.shampoo > 0)) { Sound.error ? Sound.error() : Sound.tap(); msg(shopLink(), 'need'); return; }
      const c = Pet.canCare('clean');
      if (!c.ok) { Sound.tap(); msg(c.why === 'full' ? 'Already clean!' : c.why === 'wait' ? 'Not yet.' : ''); return; }
      Sound.tap(); msg('');
      g.op = 'bath:' + Date.now().toString(36) + ':' + Math.random().toString(36).slice(2, 7);      // 목욕 한 번 = 작업 ID 하나
      g.flow.start({ id: D.id || '', breed: D.breed, stage: g.stage }, g.op);
    }
    /* 마칠 때: 시작한 펫이 지금 펫인지 다시 확인 → 기존 돌봄 기록(Pet.care)을 정확히 한 번 */
    function complete({ operationId, identity }) {
      const D = Pet.S.dog;
      if (!D || D.status !== 'home' || (D.id || '') !== identity.id || D.breed !== identity.breed) return { ok: false, retryable: false, why: 'pet' };
      const r = Pet.care('clean', operationId);
      if (r.ok) return { ok: true, gain: r.gain };
      if (r.why === 'dup') return { ok: true, gain: 0, dup: true };
      return { ok: false, retryable: false, why: r.why };
    }
    function frame(now) {
      const g = G; if (!g) return;
      g.raf = requestAnimationFrame(frame);
      if (document.hidden || !g.scene || !g.scene.ready) { g.last = 0; return; }
      const dt = g.last ? Math.min((now - g.last) / 1000, 0.09) : 0; g.last = now;
      if (g.key) { const b = g.scene.bounds(); if (b) g.scene.move({ x: b.cx + b.w * 0.24 * Math.sin(now * 0.011), y: b.cy }); }
      const ph = g.flow.phase, p = g.scene.pointer;
      if (ph === 'soap' && p && now - (g.scrubT || 0) > 650 && g.scene.hit(p)) { g.scrubT = now; sfx('scrub'); }
      g.scene.tick(dt); accLayer(g, g.scene.ctx);
      if (ph === 'dry' && g.scene.trial && g.scene.pointer) loop(true);      // trial: the dryer sound starts when the towel part ends
      if (MANUAL.includes(g.flow.phase)) g.pgI.style.width = (g.flow.progress * 100).toFixed(1) + '%';
    }
    function equip() {
      const g = G; if (!g) return;
      const D = Pet.S.dog, me = ++g.rev, eq = BathCore.equipped(Pet.S);
      let breed = D.breed; if (!g.data.actors.pets[breed]) breed = typeof breedOf === 'function' && g.data.actors.pets[breedOf(breed)] ? breedOf(breed) : 'maltese';
      g.sec.classList.add('loading');
      g.scene.equip(eq, breed, g.stage).then((done) => { if (G !== g || me !== g.rev) return; if (done) { g.sec.classList.remove('loading'); ui(g.flow.phase); } })
        .catch(() => { if (G !== g || me !== g.rev) return; g.sec.classList.remove('loading'); msg(retryBtn(), 'need'); });
    }
    /* 화면 전체 장면: 위 머리줄과 아래 단추 자리를 알려 줌 (욕실은 그 사이에 · 벽지·바닥은 화면 끝까지) */
    function lay(g) {
      if (!g || !g.scene) return;
      const st = g.stg.getBoundingClientRect(), top = document.querySelector('#app .top');
      g.scene.top = Math.max(0, Math.round((top ? top.getBoundingClientRect().bottom : st.top) - st.top));
      g.scene.foot = Math.max(0, Math.round(st.bottom - g.bar.getBoundingClientRect().top));
      g.scene.fit(); if (g.scene.ready) g.scene.draw();
    }
    function retryBtn() { const b = document.createElement('button'); b.type = 'button'; b.className = 'ghost bth-retry'; b.textContent = 'Retry'; b.addEventListener('click', () => { Sound.tap(); Shell.reload(); }); return b; }
    function wire(g) {
      const cv = g.cv, sc = () => g.scene;
      cv.addEventListener('pointerdown', (e) => {
        if (g.pid != null || !sc() || !sc().down(sc().pos(e.clientX, e.clientY))) return;
        g.pid = e.pointerId; try { cv.setPointerCapture(g.pid); } catch (err) { /* 무시 */ } e.preventDefault(); loop(true);
      });
      cv.addEventListener('pointermove', (e) => { if (e.pointerId === g.pid && sc()) sc().move(sc().pos(e.clientX, e.clientY)); });
      const up = (e) => { if (e && e.pointerId !== undefined && e.pointerId !== g.pid) return; g.pid = null; g.key = false; if (sc()) sc().up(); loop(false); };
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((k) => cv.addEventListener(k, up));
      cv.addEventListener('keydown', (e) => {                    // 키보드: Space를 누르고 있으면 펫 위에서 문지름 · Enter = Shower
        if (e.key === 'Enter' && (!g.flow || ['idle', 'done', 'refused', 'retry'].includes(g.flow.phase))) { e.preventDefault(); shower(); return; }
        if (e.code !== 'Space' || e.repeat || g.pid != null || !sc()) return;
        const b = sc().bounds(); if (b && sc().down({ x: b.cx, y: b.cy })) { g.key = true; e.preventDefault(); loop(true); }
      });
      cv.addEventListener('keyup', (e) => { if (e.code === 'Space') { up(); e.preventDefault(); } });
      cv.addEventListener('blur', () => up());
      g.vis = () => { g.last = 0; up(); };
      document.addEventListener('visibilitychange', g.vis);
      g.go.addEventListener('click', shower);
      g.x.addEventListener('click', () => { Sound.tap(); if (!g.flow) return; up(); if (g.flow.cancel()) { msg(''); ui('idle'); } });
    }
    const Screen = {
      id: 'bathroom',
      mount(v) {
        const D = Pet.S.dog;
        if (!D || D.status !== 'home') { setTimeout(() => Shell.go(Room, {}), 0); return; }
        Shell.title('Bathroom'); Shell.back(() => Shell.go(Room, {}));
        { const t = document.createElement('button'); t.type = 'button'; t.className = 'icon-btn bth-deco'; t.setAttribute('aria-label', 'Decorate'); t.title = 'Decorate'; t.innerHTML = ROLLER;
          t.addEventListener('click', () => { Sound.tap(); Picnic.openShop('bath'); }); Shell.tools(t); }
        const sec = document.createElement('section'); sec.className = 'bth loading'; sec.dataset.ph = 'idle';
        sec.innerHTML = `<div class="bth-stage"><canvas class="bth-cv" tabindex="0" aria-label="Bathroom"></canvas><span class="en-dot bth-dot" aria-hidden="true"></span></div>
          <div class="bth-bar"><b class="bth-ph" aria-live="polite"></b><span class="bth-pg" hidden><i></i></span>
            <div class="bth-btns"><button class="cta bth-go" type="button" disabled><span class="bth-sh">${shampooIc(D)}</span><span class="bth-t">Shower</span><small class="bth-n"></small></button><button class="icon-btn bth-x" type="button" aria-label="Cancel" hidden><span aria-hidden="true">✕</span></button></div></div>
          <p class="bth-msg" role="status" aria-live="polite"></p>`;
        v.appendChild(sec);
        const q = (s) => sec.querySelector(s);
        const g = G = { sec, stg: q('.bth-stage'), bar: q('.bth-bar'), cv: q('.bth-cv'), ph: q('.bth-ph'), pg: q('.bth-pg'), pgI: q('.bth-pg i'), go: q('.bth-go'), goT: q('.bth-t'), n: q('.bth-n'), x: q('.bth-x'), msg: q('.bth-msg'),
          scene: null, flow: null, data: null, pid: null, key: false, last: 0, raf: 0, rev: 0, op: '', stage: stageOf(), wear: (() => { try { return Pet.accOf(); } catch (e) { return null; } })(), accImg: {}, loopK: '', loopS: null };
        paintN(); wire(g);
        Promise.all([libs(), data()]).then(([, d]) => {
          if (G !== g) return;
          g.data = d;
          g.flow = new window.LingoPetBathFlow({ onPhase: (ph) => { if (G === g) ui(ph); }, onComplete: complete });
          g.scene = new window.LingoPetBathroomScene(g.cv, d, BATH_DIR, g.flow);
          lay(g); if (window.ResizeObserver) { g.ro = new ResizeObserver(() => lay(g)); g.ro.observe(g.stg); }
          try { g.scene.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* 무시 */ }
          equip(); g.raf = requestAnimationFrame(frame);
        }).catch(() => { if (G !== g) return; sec.classList.remove('loading'); msg(retryBtn(), 'need'); });
        window.__bath = { get g() { return G; }, shower, BathCore };      // 확인용
      },
      unmount() {
        const g = G; G = null; if (!g) return;
        cancelAnimationFrame(g.raf); clearTimeout(g.splashT); clearTimeout(g.returnT); if (g.ro) g.ro.disconnect();
        if (g.loopS) { try { g.loopS.stop(); } catch (e) { /* 무시 */ } }
        document.removeEventListener('visibilitychange', g.vis);
        if (g.flow) g.flow.cancel();      // 저장 중(saving)이면 그대로 마무리됨 · 그 밖에는 아무것도 쓰지 않음
        if (g.scene) g.scene.stop();
      },
    };
    /* 가구 상점 → Bathroom: 칸마다 한 줄 · 같은 네모 카드 · 가격 순 */
    function shopBody(body, K) {
      const S = Pet.S, eq = BathCore.equipped(S), wrap = document.createElement('div'), st = K.style || 'all'; wrap.className = 'sh-lines bth-shop';
      const themesOf = (slot) => BATH_THEMES.filter(([t]) => {
        if (st !== 'all' && THEME_STYLE(t) !== st) return false;
        if (slot !== 'floor') return true;
        const tw = BATH_FLOOR_TWINS.find(([a, b]) => t === a || t === b); if (!tw) return true;
        const [a, b] = tw, ownA = BathCore.owns(S, 'floor', a), ownB = BathCore.owns(S, 'floor', b);
        return t === b ? ownB : !(ownB && !ownA);      // 뒤의 것은 산 사람만 · 앞의 것은 뒤의 것만 산 사람에게는 숨김
      }).map(([t], k) => [t, k]).sort((a, b) => BathCore.price(slot, a[0]) - BathCore.price(slot, b[0]) || a[1] - b[1]);
      const card = (slot, title, theme, i, nameLabel) => {
        const own = BathCore.owns(S, slot, theme), on = eq[slot] === theme, cost = BathCore.price(slot, theme), nm = `${BathCore.TH[theme].name} ${title}`;
        const c = document.createElement('div'); c.className = `tile-card sh-tier bth-tier bth-${slot}${own ? ' owned' : ''}${on ? ' placed' : ''}`; c.style.setProperty('--i', i);
        c.dataset.bth = slot + ':' + theme; c.title = own ? nm : `${nm} · ${cost} coins`;
        c.innerHTML = `${nameLabel ? `<b class="sh-nm">${title}</b>` : ''}<span class="tier-art"><img src="${BATH_DIR}art/${theme}/${slot}.png" alt="" loading="lazy" draggable="false"></span>${!own ? `<button class="buy${S.coins.balance < cost ? ' short' : ''}" type="button" aria-label="Buy ${nm} for ${cost} coins">${K.coinIc()}<span>${cost}</span></button>`
          : on ? `<button class="st-in" type="button" aria-label="${nm} is in your bathroom" disabled>${K.CHECK_IC}</button>` : `<button class="pl" type="button" aria-label="Use ${nm}">${K.PLACE_IC}</button>`}`;
        const buy = c.querySelector('.buy');
        if (buy) buy.addEventListener('click', () => {
          if (!K.once()) return;
          const r = Pet.bathBuy(slot, theme, K.opId('bath:' + slot + ':' + theme)); if (!r.ok) return K.refuse(buy, r);
          Sound.cash(); K.render(); const n = document.querySelector(`[data-bth="${slot}:${theme}"]`); if (n) n.classList.add('pop');
        });
        const pl = c.querySelector('.pl'); if (pl) pl.addEventListener('click', () => { Sound.tap(); Pet.bathEquip(slot, theme); K.render(); });
        return c;
      };
      if (st !== 'all') {      // 스타일 하나: 그 스타일의 벽지·바닥·변기·세면대·욕조·헤드를 한 판에 (카드마다 칸 이름)
        const g = document.createElement('div'); g.className = 'sh-tiers sh-one'; let n = 0;
        BATH_SLOTS.forEach(([slot, title]) => themesOf(slot).forEach(([theme]) => g.appendChild(card(slot, title, theme, n++, true))));
        if (g.children.length) wrap.appendChild(g); else { const p = document.createElement('p'); p.className = 'mi-empty sty-none'; p.textContent = 'Nothing here yet.'; wrap.appendChild(p); }
        body.appendChild(wrap); return;
      }
      BATH_SLOTS.forEach(([slot, title], li) => {
        const row = document.createElement('section'); row.className = 'sh-line'; row.innerHTML = `<h4>${title}</h4><div class="sh-tiers"></div>`;
        const grid = row.querySelector('.sh-tiers');
        themesOf(slot).forEach(([theme], t) => grid.appendChild(card(slot, title, theme, li * 2 + t, false)));
        wrap.appendChild(row);
      });
      body.appendChild(wrap);
    }
    return { iconHTML, Screen, shopBody, ICON };
  })();
