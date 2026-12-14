  /* ───────── 내 섬마을: 지도 화면 · 집 분양 위치 고르기 · 이사 확인 ─────────
     · 홈 왼쪽 줄: 리더보드 → 지도 → 연속 학습(streak). 지도 버튼은 assets/village/map/map-icon.png
     · 좌표 = 섬 그림(island.webp)이 실제로 그려진 사각형 기준 0~1 (확대해도 같은 좌표)
     · 분양은 '여기에 분양받기 · 50코인'을 누른 한 번에만 결제 (Pet.buyHouse) */
  const VillageMap = (() => {
    const A = 'assets/village/';
    const I = {
      plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
      minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
      x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
      prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      door: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V5.5A1.5 1.5 0 0 1 6.5 4h8A1.5 1.5 0 0 1 16 5.5V20M3 20h18M12.5 12h.01" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      move: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.6h16v8.9a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 18.5z" fill="#DDA865" stroke="#A56E2E" stroke-width="1.4" stroke-linejoin="round"/><rect x="2.4" y="5" width="19.2" height="4.6" rx="1.3" fill="#EEC283" stroke="#A56E2E" stroke-width="1.4" stroke-linejoin="round"/><path d="M9.8 5h4.4v6.4H9.8z" fill="#F7E7C0" stroke="#A56E2E" stroke-width="1.1" stroke-linejoin="round"/><rect x="8.2" y="14.2" width="7.6" height="2.3" rx="1.15" fill="#8B5A22"/></svg>',
      paw: '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="16" rx="5.2" ry="4.2" fill="currentColor"/><circle cx="5.5" cy="11" r="2.1" fill="currentColor"/><circle cx="9.3" cy="6.7" r="2.1" fill="currentColor"/><circle cx="14.7" cy="6.7" r="2.1" fill="currentColor"/><circle cx="18.5" cy="11" r="2.1" fill="currentColor"/></svg>',
    };
    const ZOOMS = [1, 1.7, 2.6, 4];
    /* 두 손가락(트랙패드는 Ctrl+휠)으로 확대·축소 — 한 손가락은 그대로 밀어서 이동 */
    function zoomer(view, stage, onPinch) {
      let z = 1, pz = null; const MAXZ = ZOOMS[ZOOMS.length - 1];
      function set(n, fx, fy) {
        const r = view.getBoundingClientRect(), cx = fx == null ? r.width / 2 : fx - r.left, cy = fy == null ? r.height / 2 : fy - r.top;
        const old = view.scrollWidth || 1, u = (view.scrollLeft + cx) / old, w2 = (view.scrollTop + cy) / old;
        z = Math.max(1, Math.min(MAXZ, n)); stage.style.width = (z * 100) + '%';
        const w = view.scrollWidth; view.scrollLeft = u * w - cx; view.scrollTop = w2 * w - cy;
      }
      const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) || 1;
      view.addEventListener('touchstart', (e) => { if (e.touches.length === 2) { pz = { d: dist(e.touches), z }; if (onPinch) onPinch(); } else pz = null; }, { passive: true });
      view.addEventListener('touchmove', (e) => {
        if (!pz || e.touches.length !== 2) return;
        if (e.cancelable) e.preventDefault();
        set(pz.z * dist(e.touches) / pz.d, (e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2);
      }, { passive: false });
      const end = (e) => { if (e.touches.length < 2) pz = null; };
      view.addEventListener('touchend', end, { passive: true }); view.addEventListener('touchcancel', end, { passive: true });
      view.addEventListener('wheel', (e) => { if (!e.ctrlKey) return; e.preventDefault(); set(z * Math.exp(-e.deltaY * 0.01), e.clientX, e.clientY); }, { passive: false });
      return { set, get z() { return z; } };
    }
    const priceTag = () => `<span class="vm-pr">${typeof coinIc === 'function' ? coinIc() : ''}<b>${Village.PRICE}</b></span>`;
    const btnHTML = () => `<button class="pr-map" type="button" aria-label="Map" title="Map"><img src="${A}map/map-icon.png" alt="" draggable="false"></button>`;
    const jong = (s) => { const c = String(s || '').trim().slice(-1).charCodeAt(0); return c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 : -1; };      // 받침: 0 = 없음, -1 = 한글 아님
    const gwa = (name) => { const j = jong(name); return j < 0 ? '과(와)' : j === 0 ? '와' : '과'; };
    const esc2 = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const uid = () => { try { return 'vh-' + crypto.randomUUID(); } catch (e) { return 'vh-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); } };

    function wire(root) {      // 방 화면의 지도 버튼
      const b = root && root.querySelector('.pr-map'); if (!b) return;
      b.addEventListener('click', () => { Sound.tap(); Shell.go(Screen); });
    }
    /* 펫이 없는 계정: 입양 화면 오른쪽 위의 지도 단추 */
    function joinBtn(wrap) {
      if (wrap.querySelector('.join-map')) return;
      wrap.style.position = 'relative';
      const b = h('button', 'pr-map join-map', `<img src="${A}map/map-icon.png" alt="" draggable="false">`); b.type = 'button'; b.setAttribute('aria-label', 'Map');
      b.addEventListener('click', () => { Sound.tap(); Shell.go(Screen); });
      wrap.appendChild(b);
    }
    /* 방 안: 펫이 살지 않는 집이면 왼쪽 위에 '이사하기' */
    function roomBtn(sec, say) {
      if (!sec.classList.contains('pr-empty')) return;
      sec.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('.picnic-cta')) { e.stopPropagation(); e.preventDefault(); Sound.tap(); say('피크닉은 펫이 사는 집에서 갈 수 있어요'); } }, true);      // 펫이 살지 않는 집의 피크닉 단추
      const hud = sec.querySelector('.pr-hud'); if (!hud) return;
      const b = h('button', 'pr-mv', `${I.move}<span>이사하기</span>`); b.type = 'button';
      b.addEventListener('click', () => { Sound.tap(); move(Village.curId(Pet.S), say, () => Shell.go(Room, {})); });
      hud.appendChild(b);
    }
    /* 이사 확인 → Pet.moveIn (단계 2). 펫이 없으면 이유만 알려 줌 */
    function move(id, say, after) {
      if (!Pet.S.dog || Pet.S.dog.stub) { say('함께 살 펫이 아직 없어요'); return; }
      confirmMove(id, async () => {
        if (typeof Pet.moveIn !== 'function') { say('이사는 곧 열려요'); return; }
        const r = await Pet.moveIn(id, 'mv-' + uid());
        if (r && r.ok) { if (after) after(r); } else say(r && r.msg ? r.msg : '이사하지 못했어요');
      });
    }
    /* 지금 집을 바꾸려는 이사 (확인 창) */
    function confirmMove(id, done) {
      const S = Pet.S, D = S.dog, name = D && D.name ? D.name : '';
      const el = h('div', 'vm-dlg', `<div class="vm-dlg-sh"></div><div class="vm-dlg-box" role="dialog" aria-modal="true"><p>${(typeof Lang !== 'undefined' && Lang.get() === 'en') ? `Move into this house<br>with ${esc2(name)}?` : `${esc2(name)}${gwa(name)} 함께<br>이 집으로 이사할까요?`}</p><div class="vm-dlg-btns"><button type="button" class="no" aria-label="Cancel">${I.x}</button><button type="button" class="yes">이사하기</button></div></div>`);
      document.body.appendChild(el);
      const close = () => { el.remove(); };
      el.querySelector('.vm-dlg-sh').addEventListener('click', close);
      el.querySelector('.no').addEventListener('click', () => { Sound.tap(); close(); });
      el.querySelector('.yes').addEventListener('click', () => { Sound.tap(); close(); done(); });
    }

    const Screen = {
      id: 'village',
      unmount() { if (Screen.off) { Screen.off(); Screen.off = null; } if (Screen.end) { Screen.end(); Screen.end = null; } },
      mount(v) {
        Shell.title('내 섬마을'); Shell.back(() => { Village.setView(null); Shell.go(Room, {}); }); Sound.song('calm');
        v.classList.add('scroll');
        let sel = null, placing = false, ghost = null, busy = false, noteT = 0, plotI = -1, alive = true;
        let pend = null;      // 분양 작업 ID: 저장 실패·응답 유실 뒤 같은 자리를 다시 누르면 같은 작업 ID로 다시 보냄
        const root = h('section', 'vm');
        root.innerHTML = `<div class="vm-wrap"><div class="vm-view"><div class="vm-stage"><img class="vm-island" src="${A}map/island.webp" alt="" draggable="false"><div class="vm-houses"></div><img class="vm-ghost" alt="" draggable="false" hidden></div></div>
</div>
          <div class="vm-mv" hidden><button type="button" class="vp-p" aria-label="Previous plot">${I.prev}</button><button type="button" class="vp-n" aria-label="Next plot">${I.next}</button></div>
          <p class="vm-note" role="status" aria-live="polite"></p>
          <div class="vm-chips"></div>
          <div class="vm-card"></div>
          <div class="vm-act"></div>`;
        v.appendChild(root);
        const view = root.querySelector('.vm-view'), stage = root.querySelector('.vm-stage'), isl = root.querySelector('.vm-island'), pins = root.querySelector('.vm-houses'), gh = root.querySelector('.vm-ghost');
        const chips = root.querySelector('.vm-chips'), card = root.querySelector('.vm-card'), act = root.querySelector('.vm-act'), note = root.querySelector('.vm-note'), mv = root.querySelector('.vm-mv');
        const S0 = () => Pet.S;
        const say = (t, ms) => { note.textContent = t || ''; note.classList.toggle('on', !!t); clearTimeout(noteT); if (t && ms !== 0) noteT = setTimeout(() => { note.textContent = ''; note.classList.remove('on'); }, ms || 3200); };
        const houses = () => (Village.state(S0()) ? Village.state(S0()).houses : []);
        const resId = () => Village.resId(S0());
        const petFace = () => { const D = S0().dog; return D && D.breed && !D.stub ? `icons/pets/${esc2(D.breed)}-192.png` : ''; };

        /* 섬 그림이 실제로 그려진 사각형 기준 좌표 (바깥 래퍼·확대 비율과 무관) */
        const norm = (cx, cy) => { const r = isl.getBoundingClientRect(); return r.width ? { x: (cx - r.left) / r.width, y: (cy - r.top) / r.height } : null; };
        const zm = zoomer(view, stage, () => { dr = null; });
        const setZoom = (n) => zm.set(ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, n))]);
        function focusOn(x, y) { const w = view.scrollWidth; view.scrollTo({ left: x * w - view.clientWidth / 2, top: y * w - view.clientHeight / 2, behavior: 'smooth' }); }

        function paintPins() {
          const list = houses(), rid = resId();
          pins.innerHTML = list.map((H) => {
            const e = Village.exterior(S0(), H), res = H.id === rid, face = petFace();
            return `<button type="button" class="vm-pin${H.id === sel ? ' on' : ''}${res ? ' res' : ''}" data-id="${esc2(H.id)}" aria-pressed="${H.id === sel}" aria-label="${esc2(Village.label(e))}${res ? ' · 살고 있는 집' : ''}" style="left:${(H.x * 100).toFixed(3)}%;top:${(H.y * 100).toFixed(3)}%;z-index:${Math.round(H.y * 1000)}"><img src="${Village.img(e.th)}" alt="" draggable="false">${res && face ? `<i class="vm-badge"><img src="${face}" alt="" draggable="false" onerror="this.remove()"></i>` : ''}</button>`;
          }).join('');
        }
        function paintChips() {
          const list = houses(), rid = resId();
          chips.innerHTML = list.map((H) => { const e = Village.exterior(S0(), H); return `<button type="button" class="vm-chip${H.id === sel ? ' on' : ''}${H.id === rid ? ' res' : ''}" data-id="${esc2(H.id)}" aria-label="${esc2(Village.label(e))}"><img src="${Village.img(e.th)}" alt="" draggable="false">${H.id === rid ? `<i>${I.paw}</i>` : ''}</button>`; }).join('');
        }
        function paintCard() {
          const H = sel && Village.houseOf(S0(), sel);
          if (placing || !H) { card.hidden = true; card.innerHTML = ''; return; }
          card.hidden = false;
          const e = Village.exterior(S0(), H), res = H.id === resId(), hasPet = !!S0().dog;
          card.innerHTML = `<img class="vc-img" src="${Village.img(e.th)}" alt=""><div class="vc-tx"><b>${esc2(Village.label(e))}</b>${res ? `<small class="vc-res" aria-label="Home">${I.paw}</small>` : ''}</div><div class="vc-b"><button type="button" class="vc-go${res ? '' : ' vis'}" aria-label="${res ? 'Enter' : 'Visit'}">${I.next}${res ? '' : '<span>방문하기</span>'}</button>${res ? '' : `<button type="button" class="vc-mv"${hasPet ? '' : ' aria-disabled="true"'}>${I.move}<span>이사하기</span></button>`}</div>`;
          card.querySelector('.vc-go').addEventListener('click', () => { Sound.tap(); enter(H.id); });
          const mv = card.querySelector('.vc-mv');
          if (mv) mv.addEventListener('click', () => { Sound.tap(); if (!S0().dog || S0().dog.stub) { say('함께 살 펫이 아직 없어요'); return; } startMove(H.id); });
        }
        function paintAct() {
          mv.hidden = !placing; mv.querySelectorAll('button').forEach((b) => { b.disabled = busy; });
          if (!placing) {
            act.innerHTML = `<button type="button" class="vm-buy">집 분양받기${priceTag()}</button>`;
            act.querySelector('.vm-buy').addEventListener('click', () => { Sound.tap(); startPlace(); });
            return;
          }
          const ok = !!(ghost && ghost.ok);
          act.innerHTML = `<div class="vm-place"><button type="button" class="vp-ok"${ok && !busy ? '' : ' disabled'}>집 분양받기${priceTag()}</button><button type="button" class="vp-x" aria-label="Cancel">${I.x}</button></div>`;
          act.querySelector('.vp-x').addEventListener('click', () => { Sound.tap(); endPlace(); });
          act.querySelector('.vp-ok').addEventListener('click', confirmBuy);
        }
        function paintGhost() {
          if (!placing || !ghost) { gh.hidden = true; return; }
          gh.src = Village.img('default'); gh.hidden = false; gh.style.left = (ghost.x * 100).toFixed(3) + '%'; gh.style.top = (ghost.y * 100).toFixed(3) + '%';
          gh.classList.toggle('bad', !ghost.ok);
        }
        function paintAll() { paintPins(); paintChips(); paintCard(); paintAct(); paintGhost(); root.classList.toggle('placing', placing); }

        function enter(id) { Village.setView(id); if (!S0().dog) Pet.houseOnly(true); Shell.go(Room, {}); }
        function pick(id) { sel = id; paintAll(); const H = Village.houseOf(S0(), id); if (H) focusOn(H.x, H.y - Village.SPR / 2); }

        /* ── 분양: 위치 고르기 (결제는 마지막 확인에서만) ── */
        function startPlace() {      // 누르면 바로 흐릿한 집이 지도에 뜸 (보이는 가운데에서 가장 가까운 빈 집터)
          placing = true; ghost = null; plotI = -1; pend = null; say(''); paintAll();
          const list = Village.freePlots(S0()); if (!list.length) { say('비어 있는 집터가 없어요'); return; }
          const r = view.getBoundingClientRect(), c = norm(r.left + r.width / 2, r.top + r.height / 2) || { x: .5, y: .5 };
          let bi = 0, bd = 9; list.forEach((q, i) => { const d = Math.hypot(q.x - c.x, q.y - c.y); if (d < bd) { bd = d; bi = i; } });
          plotI = bi; setGhost(list[bi].x, list[bi].y, false);
        }
        function endPlace() { placing = false; ghost = null; busy = false; say(''); paintAll(); }
        function setGhost(x, y, pan) {
          const c = Village.check(S0(), x, y);
          ghost = { x, y, ok: c.ok, why: c.why }; say(c.ok ? '' : Village.WHY[c.why], 0);
          if (pend && (Math.abs(pend.x - x) > 1e-6 || Math.abs(pend.y - y) > 1e-6)) pend = null;      // 자리가 바뀌면 새 작업
          paintGhost(); paintAct(); if (pan) focusOn(x, y - Village.SPR / 2);
        }
        function stepPlot(d) {
          const list = Village.freePlots(S0()); if (!list.length) { say('비어 있는 집터가 없어요'); return; }
          plotI = ((plotI < 0 ? (d > 0 ? -1 : 0) : plotI) + d + list.length * 4) % list.length; const p = list[plotI];
          setGhost(p.x, p.y, true);
        }
        async function confirmBuy() {
          if (busy || !placing || !ghost || !ghost.ok) return;
          busy = true; paintAct();
          const g = ghost; if (!pend) pend = { op: uid(), x: g.x, y: g.y };
          const r = await Pet.buyHouse(pend.op, pend.x, pend.y);
          busy = false; if (!alive) return;
          if (r && r.ok) {
            const H = r.house || (Village.state(S0()) ? Village.state(S0()).houses.slice(-1)[0] : null);
            pend = null; placing = false; ghost = null; sel = H ? H.id : sel; say('낡은 집을 분양받았어요.'); paintAll(); if (H) focusOn(H.x, H.y - Village.SPR / 2);
            Sound.coin && Sound.coin();
            return;
          }
          const why = r && r.why;
          if (why === 'coins') say('코인이 모자라요'); else if (why === 'ground' || why === 'near') { pend = null; say(Village.WHY[why]); setGhost(g.x, g.y); }
          else if (why === 'busy') say('');
          else { say('저장하지 못했어요. 다시 눌러 주세요.'); }      // 같은 작업 ID로 다시 보냄 — 이미 처리됐으면 같은 집을 돌려받음
          paintAct();
        }
        function startMove(id) { move(id, say, () => { if (!alive) return; say(''); sel = id; paintAll(); }); }

        /* ── 터치: 빈 잔디 탭 = 후보 위치 · 후보 끌기 · 집 탭 = 선택 ── */
        let dr = null;
        stage.addEventListener('pointerdown', (e) => {
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          const onGhost = e.target === gh && placing;
          dr = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: performance.now(), ghost: onGhost, moved: false };
          if (onGhost) { try { gh.setPointerCapture(e.pointerId); } catch (er) { /* 무시 */ } e.preventDefault(); }
        });
        stage.addEventListener('pointermove', (e) => {
          if (!dr || e.pointerId !== dr.id) return;
          if (Math.hypot(e.clientX - dr.x0, e.clientY - dr.y0) > 8) dr.moved = true;
          if (dr.ghost && dr.moved) { const p = norm(e.clientX, e.clientY); if (p) setGhost(Math.max(0, Math.min(1, p.x)), Math.max(0, Math.min(1, p.y)), false); }
        });
        const up = (e) => {
          if (!dr || e.pointerId !== dr.id) return;
          const d = dr; dr = null;
          if (d.ghost || d.moved || e.type === 'pointercancel') return;      // 끌기·스크롤은 탭이 아님
          const pin = e.target.closest ? e.target.closest('.vm-pin') : null;
          if (pin && !placing) { Sound.tap(); pick(pin.dataset.id); return; }
          if (placing) { const p = norm(e.clientX, e.clientY); if (p) { Sound.tap(); setGhost(p.x, p.y, false); } }
        };
        stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
        mv.querySelector('.vp-p').addEventListener('click', () => { Sound.tap(); stepPlot(-1); });
        mv.querySelector('.vp-n').addEventListener('click', () => { Sound.tap(); stepPlot(1); });
        chips.addEventListener('click', (e) => { const b = e.target.closest('.vm-chip'); if (!b || placing) return; Sound.tap(); pick(b.dataset.id); });

        Screen.off = Pet.on((type) => { if (!alive) return; if (type === 'village' || type === 'change' || type === 'home' || type === 'coins') { if (!busy) paintAll(); } });
        Screen.end = () => { alive = false; clearTimeout(noteT); };
        (async () => {
          await Pet.villageOpen();
          if (!alive) return;
          sel = resId(); paintAll(); setZoom(0);
          const H = Village.houseOf(S0(), sel); if (H && ZOOMS.length > 1) { /* 처음에는 섬 전체 */ }
        })();
        window.__vm = { get sel() { return sel; }, get placing() { return placing; }, get ghost() { return ghost; }, pick, startPlace, endPlace, setGhost, confirmBuy, setZoom, norm, root };      // 확인용
      },
    };
    /* ── 친구 마을 구경: 친구가 올려 둔 집 위치·외관만 보여 줌 (읽기 전용) ── */
    const Friend = {
      id: 'village-visit',
      unmount() { if (Friend.end) { Friend.end(); Friend.end = null; } },
      mount(v, o) {
        o = o || {}; const vl = o.vl || {}, p = o.pet || null;
        const list = (Array.isArray(vl.h) ? vl.h : []).map((a, i) => (Array.isArray(a) && isFinite(a[0]) && isFinite(a[1]) && a[0] >= 0 && a[0] <= 1 && a[1] >= 0 && a[1] <= 1 ? { i, x: +a[0], y: +a[1], th: Village.THEMES.includes(a[2]) ? a[2] : 'default' } : null)).filter(Boolean);
        const rid = list.some((H) => H.i === vl.r) ? vl.r : (list[0] ? list[0].i : -1), face = p && p.breed ? `icons/pets/${esc2(p.breed)}-192.png` : '';
        Shell.title((typeof Lang !== 'undefined' && Lang.get() === 'en') ? String(o.nick || '') + "'s Island Village" : String(o.nick || '') + '의 섬마을'); Shell.back(() => { if (o.back) o.back(); else Shell.go(Room, {}); }); Sound.song('calm');
        v.classList.add('scroll');
        const root = h('section', 'vm');
        root.innerHTML = `<div class="vm-wrap"><div class="vm-view"><div class="vm-stage"><img class="vm-island" src="${A}map/island.webp" alt="" draggable="false"><div class="vm-houses"></div></div></div>
</div>
          <div class="vm-chips"></div><div class="vm-card"></div>`;
        v.appendChild(root);
        const view = root.querySelector('.vm-view'), stage = root.querySelector('.vm-stage'), pins = root.querySelector('.vm-houses'), chips = root.querySelector('.vm-chips'), card = root.querySelector('.vm-card');
        let sel = rid;
        const name = (th) => esc2(Village.nm(th) || Village.nm('default') || '');
        const zm = zoomer(view, stage);
        const setZoom = (n) => zm.set(ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, n))]);
        function focusOn(x, y) { const w = view.scrollWidth; view.scrollTo({ left: x * w - view.clientWidth / 2, top: y * w - view.clientHeight / 2, behavior: 'smooth' }); }
        function paint() {
          pins.innerHTML = list.map((H) => { const res = H.i === rid; return `<button type="button" class="vm-pin${H.i === sel ? ' on' : ''}${res ? ' res' : ''}" data-i="${H.i}" aria-pressed="${H.i === sel}" aria-label="${name(H.th)}${res ? ' · 살고 있는 집' : ''}" style="left:${(H.x * 100).toFixed(3)}%;top:${(H.y * 100).toFixed(3)}%;z-index:${Math.round(H.y * 1000)}"><img src="${Village.img(H.th)}" alt="" draggable="false">${res && face ? `<i class="vm-badge"><img src="${face}" alt="" draggable="false" onerror="this.remove()"></i>` : ''}</button>`; }).join('');
          chips.innerHTML = list.length > 1 ? list.map((H) => `<button type="button" class="vm-chip${H.i === sel ? ' on' : ''}${H.i === rid ? ' res' : ''}" data-i="${H.i}" aria-label="${name(H.th)}"><img src="${Village.img(H.th)}" alt="" draggable="false">${H.i === rid ? `<i>${I.paw}</i>` : ''}</button>`).join('') : '';
          const S1 = list.find((H) => H.i === sel);
          card.hidden = !S1; card.innerHTML = S1 ? `<img class="vc-img" src="${Village.img(S1.th)}" alt=""><div class="vc-tx"><b>${name(S1.th)}</b>${S1.i === rid ? `<small class="vc-res" aria-label="Home">${I.paw}</small>` : ''}</div>` : '';
        }
        function pick(i) { sel = i; paint(); const H = list.find((x) => x.i === i); if (H) focusOn(H.x, H.y - Village.SPR / 2); }
        let dr = null;
        stage.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button !== 0) return; dr = { id: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false }; });
        stage.addEventListener('pointermove', (e) => { if (dr && e.pointerId === dr.id && Math.hypot(e.clientX - dr.x0, e.clientY - dr.y0) > 8) dr.moved = true; });
        const up = (e) => { if (!dr || e.pointerId !== dr.id) return; const d = dr; dr = null; if (d.moved || e.type === 'pointercancel') return; const pin = e.target.closest ? e.target.closest('.vm-pin') : null; if (pin) { Sound.tap(); pick(+pin.dataset.i); } };
        stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
        chips.addEventListener('click', (e) => { const b = e.target.closest('.vm-chip'); if (!b) return; Sound.tap(); pick(+b.dataset.i); });
        paint(); setZoom(0);
        window.__vmf = { get sel() { return sel; }, pick, list, root };      // 확인용
      },
    };
    return { btnHTML, wire, roomBtn, joinBtn, Screen, Friend };
  })();
  /* 방·상점·지도 밖의 화면으로 가면 보던 집을 놓고 펫이 사는 집으로 돌아옴 (공부·게임·피크닉은 늘 펫이 사는 집에서) */
  (() => { const KEEP = new Set(['room', 'shop', 'village']), go = Shell.go; Shell.go = function (screen, ...a) { if (screen && !KEEP.has(screen.id)) { Village.setView(null); Pet.houseOnly(false); } return go.call(this, screen, ...a); }; })();
