
  /* ───────── 감자밭: 방 입구 · 밭 화면 · 상점 Farm 탭 ─────────
     · 밭 5열 × 10행 = 50칸, 두 줄씩 5개 구역(줄 1–2, 3–4, 5–6, 7–8, 9–10)
     · 괭이·물뿌리개는 구역 단위(한 번 쓰면 구역 전체), 씨감자·수확은 한 칸 / 구역 중 고름
     · 모든 계산은 서버(로그인) 또는 이 기기 연습 밭(FarmCore)이 하고, 여기는 그리기와 눌림만
     · 동물마다 같은 규칙: 펫 그림만 breedOf(품종) × (유아|청년)으로 바뀜
     · 코인은 애니메이션 콜백에서 지급하지 않음 — 결과를 받는 즉시 한 번만 반영 */
  const Farm = (() => {
    const F = globalThis.PotatoFarm, C = FarmCore, A = 'assets/farm/';
    const ANCH = {"pom-baby":[264,226,240,188],"pom-young":[281,233,258,190],"golden-baby":[261,222,210,185],"golden-young":[276,228,256,183],"shihtzu-baby":[263,223,246,186],"shihtzu-young":[286,222,249,196],"maltese-baby":[262,222,211,185],"maltese-young":[282,232,258,195],"greyhound-baby":[252,215,204,177],"greyhound-young":[268,232,257,178],"yorkie-baby":[257,218,229,181],"yorkie-young":[258,216,242,167],"jrt-baby":[255,217,208,180],"jrt-young":[265,225,249,174],"chihuahua-baby":[257,218,230,181],"chihuahua-young":[264,210,234,176],"korshort-baby":[265,227,224,190],"korshort-young":[278,233,259,187],"ragdoll-baby":[266,227,222,189],"ragdoll-young":[276,236,262,185],"siamese-baby":[267,229,238,192],"siamese-young":[284,233,261,196],"british-baby":[269,231,219,193],"british-young":[261,227,254,169],"hamster-baby":[251,215,212,178],"hamster-young":[281,230,259,190],"djungarian-baby":[248,210,205,172],"djungarian-young":[274,219,240,182],"lop-baby":[259,220,217,183],"lop-young":[284,235,262,194],"minirex-baby":[245,207,208,170],"minirex-young":[278,220,245,191],"giraffe-baby":[241,203,192,165],"giraffe-young":[276,207,238,185],"sloth-baby":[260,222,217,185],"sloth-young":[269,214,236,178],"capybara-baby":[237,197,194,159],"capybara-young":[265,231,255,174],"panda-baby":[243,203,202,165],"panda-young":[276,238,266,186],"red_panda-baby":[250,209,212,172],"red_panda-young":[275,236,262,185],"white_poodle-baby":[242,203,197,166],"white_poodle-young":[254,201,230,162]};      // 펫별 도구가 닿는 가로 위치(320 기준 픽셀): [갈기, 심기, 물주기, 수확]
    const TIERS = ['basic', 'silver', 'gold'];
    const disk = (t) => (t === 'basic' ? 'worn' : t);
    const MODES = [['hoe', 'Till', 'till'], ['seeds', 'Plant', 'plant'], ['can', 'Water', 'water'], ['potato', 'Harvest', 'harvest']];
    const COL = { till: 0, plant: 1, water: 2, harvest: 3 }, CONTACT = { till: 3, plant: 4, water: 3, harvest: 4 }, FRAME_MS = [150, 150, 130, 185, 210, 190];
    const MSG = {
      coins: 'Not enough coins.', hoe_empty: 'Hoe used up.', can_empty: 'Can is empty.', no_soil: 'Nothing to till here.', no_water: 'Nothing to water now.',
      no_tilled: 'Till the soil first.', planted: 'Already planted.', no_seeds: 'No seeds left.', not_ready: 'Not ready yet.', full: 'Storage is full.', quota: 'Market limit reached.',
      quote: 'Price changed.', stale: 'Updated from another device.', sync: 'Try again in a moment.', login: 'Sign in to save.', net: 'No connection. Will confirm when online.',
      pending: 'Waiting to confirm.', again: 'Saved. Tap again.', bad_cell: 'Try again.', busy: '',
    };
    const e2 = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const coin = (cls) => (typeof coinIc === 'function' ? coinIc(cls || '') : '<span class="coin"></span>');
    const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
    const IC = {
      bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 8.5h13l-1 11.5h-11l-1-11.5z M9 8.5V7a3 3 0 0 1 6 0v1.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      cell: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2.4" fill="currentColor"/></svg>',
      zone: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><rect x="2" y="7" width="3.4" height="4.4" rx="1"/><rect x="6.6" y="7" width="3.4" height="4.4" rx="1"/><rect x="11.2" y="7" width="3.4" height="4.4" rx="1"/><rect x="15.8" y="7" width="3.4" height="4.4" rx="1"/><rect x="20.4" y="7" width="1.8" height="4.4" rx=".8"/><rect x="2" y="12.6" width="3.4" height="4.4" rx="1"/><rect x="6.6" y="12.6" width="3.4" height="4.4" rx="1"/><rect x="11.2" y="12.6" width="3.4" height="4.4" rx="1"/><rect x="15.8" y="12.6" width="3.4" height="4.4" rx="1"/><rect x="20.4" y="12.6" width="1.8" height="4.4" rx=".8"/></g></svg>',
      clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      off: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 18.5h11a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 9.4 4.6 4.6 0 0 0 6.5 18.5zM4 4l16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      drop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c3.2 4 5.5 6.8 5.5 10a5.5 5.5 0 0 1-11 0c0-3.2 2.3-6 5.5-10z" fill="currentColor"/></svg>',
    };
    const UIK = 'lp-farm-ui';
    const ui = (() => { const d = { mode: 'hoe' }; const s = (() => { try { return JSON.parse(localStorage.getItem(UIK)); } catch (e) { return null; } })(); if (s && typeof s === 'object' && ['hoe', 'seeds', 'can', 'potato'].includes(s.mode)) d.mode = s.mode; return d; })();
    const saveUi = () => { try { localStorage.setItem(UIK, JSON.stringify({ mode: ui.mode })); } catch (e) { /* 무시 */ } };
    /* 등급은 없앰: 상점에는 실버 괭이·실버 물뿌리개만 남고, 예전에 산 기본·골드 도구는 남은 횟수만큼 그대로 씀 */
    const USE_ORDER = ['silver', 'basic', 'gold'];
    const uses = (st, kind) => USE_ORDER.reduce((n, t) => n + (st.tools[kind][t] | 0), 0);
    const tierFor = (st, kind) => USE_ORDER.find((t) => (st.tools[kind][t] | 0) > 0) || 'silver';

    const petKey = () => {
      const D = Pet.S && Pet.S.dog, st = typeof Baby !== 'undefined' && Baby.stage && Baby.stage() === 'baby' ? 'baby' : 'young';
      const id = D ? breedOf(D.breed) : 'maltese', k = id + '-' + st;
      return ANCH[k] ? k : 'maltese-' + st;
    };
    const dur = (ms) => FarmTrade.dur(ms);
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const stageName = { untouched: 'Untilled', tilled: 'Tilled', seeded: 'Seeded', sprout: 'Sprout', growing: 'Growing', ready: 'Ready', rotten: 'Rotten' };

    /* 칸 설명: 지금 단계 · 다음에 할 일 · 남은 시간 */
    function cellInfo(c, now) {
      const tz = C.tz(), st = F.stage(c, now, tz);
      if (st === 'untouched') return { st, a: 'Untilled', b: 'Till it with a hoe' };
      if (st === 'tilled') return { st, a: 'Tilled', b: 'Ready for a seed' };
      if (st === 'ready') return { st, a: 'Ready', b: 'Harvest it' };
      if (st === 'rotten') return { st, a: 'Rotten', b: 'Clear it' };
      if (F.readyForWater(c, now, tz)) return { st, a: stageName[st], b: 'Water it now' };
      if (F.wet(c, now, tz)) return { st, a: stageName[st], b: 'Growing', ms: F.nextDayAt(now, tz) - now };      // 오늘 물 줬음 → 내일 0시에 다음 단계
      return { st, a: stageName[st], b: 'Water it' };
    }

    /* ───────── 방 입구 ───────── */
    function wire(sec) {
      try { C.touch(); } catch (e) { /* 무시 */ }
      const hud = sec && sec.querySelector('.pr-hud');
      if (!hud || sec.classList.contains('pr-empty') || hud.querySelector('.pr-farm')) return;
      const b = h('button', 'pr-farm', `<img src="${A}shop/potato.png" alt="" draggable="false">`); b.type = 'button'; b.setAttribute('aria-label', 'Potato farm');
      b.addEventListener('click', () => { Sound.tap(); Shell.go(Screen); });
      hud.appendChild(b);
      /* 다 자란 감자가 있으면 아이콘에 알림 숫자 (다 자란 구역 수) — 시간이 지나 익거나 캐면 알아서 바뀜 */
      const bd = h('i', 'fm-bd'); bd.hidden = true; bd.setAttribute('aria-hidden', 'true'); b.appendChild(bd);
      const upd = () => {
        if (!b.isConnected) { clearInterval(tm); off(); return; }
        const sn = C.snap(); let n = 0;
        if (sn && sn.st && Array.isArray(sn.st.cells)) { const tz = C.tz(), zs = new Set(); sn.st.cells.forEach((c, i) => { if (F.stage(c, sn.now, tz) === 'ready') zs.add(Math.floor(i / 10)); }); n = zs.size; }
        bd.hidden = !n; bd.textContent = n ? String(n) : '';
        b.setAttribute('aria-label', n ? 'Potato farm, ' + n + ' ready' : 'Potato farm');
      };
      const off = C.on(upd), tm = setInterval(upd, 30000); upd();
    }

    /* ───────── 상점 Farm 탭 ───────── */
    const ORDER = ['hoe', 'can', 'seeds'];
    const GOODS = [
      { item: 'hoe', tier: 'silver', price: 20, uses: 3, name: 'Hoe', ic: 'hoe_silver' },
      { item: 'can', tier: 'silver', price: 20, uses: 3, name: 'Can', ic: 'can_silver' },
      { item: 'seeds', tier: '', price: 10, uses: 10, name: 'Seeds', ic: 'seeds' },
    ].map((g, i) => Object.assign(g, { i }));
    const owned = (g, s) => (g.item === 'seeds' ? s.st.seeds | 0 : uses(s.st, g.item));
    function shopBody(body, H) {
      let off = null, alive = true, cards = [], liveNow = null;
      const wrap = h('div', 'fm-shop-tab'); body.appendChild(wrap);
      const msgLoad = () => { wrap.innerHTML = '<p class="fm-load"><span class="spin"></span></p>'; };
      /* 연타 사기: 누른 만큼 바로 화면에 반영(extra·spend)하고, 서버 확인은 한 줄로 차례대로. 화면은 다시 그리지 않고 숫자·버튼만 제자리에서 바꿈 */
      let queued = 0, spend = 0, chain = Promise.resolve(), extra = {}, abort = false;
      const key = (g) => g.item + ':' + (g.tier || '');
      function paint() {      // 제자리 갱신: 가진 개수 · 부족 표시 · 시작 세트 안내 · 연습 코인
        if (!alive) return;
        if (!wrap.isConnected) { if (off) off(); alive = false; return; }
        const s = C.snap(); if (!s) return;
        if (!cards.length || liveNow !== !!s.live) { fill(); return; }
        const have = s.coins - spend;
        const pc = wrap.querySelector('.fm-chip.pr.big b:last-child'); if (pc) pc.textContent = String(s.coins);
        cards.forEach(({ g, c, buy }) => {
          const n = owned(g, s) + (extra[key(g)] | 0), ic = c.querySelector('.sh-ic');
          let em = ic.querySelector('.fm-own');
          if (n > 0) { if (!em) { em = h('em', 'fm-own'); ic.appendChild(em); } em.textContent = String(n); em.setAttribute('aria-label', 'You have ' + n); } else if (em) em.remove();
          buy.classList.toggle('short', have < g.price);
        });
      }
      async function buyOne(g, buy) {
        let r, tries = 0;
        if (abort) r = { ok: false, err: 'skip' };
        else do {
          r = await C.run({ type: 'buy', item: g.item, tier: g.tier || undefined });
          if (r.ok || (r.err !== 'busy' && r.err !== 'again')) break;      // 다른 요청이 끝나길 잠깐 기다렸다가 같은 구매를 다시
          await new Promise((ok) => setTimeout(ok, 160));
        } while (++tries < 6);
        queued--; spend -= g.price; extra[key(g)] = (extra[key(g)] | 0) - 1;
        if (!r.ok && (r.pending || r.err === 'net' || r.err === 'login' || r.err === 'pending')) abort = true;      // 연결이 없으면 남은 것도 멈춤
        if (queued <= 0) { queued = 0; spend = 0; extra = {}; abort = false; }
        if (!alive || !wrap.isConnected) return;
        if (!r.ok && r.err !== 'skip') { if (r.err === 'coins') H.refuse(buy, { why: 'coins' }); else { try { Sound.error(); } catch (e) { /* 무시 */ } H.say(r.err === 'busy' ? 'Please try again.' : MSG[r.err] != null ? MSG[r.err] : 'Please try again.', 'warn'); } }
        paint();
      }
      function fill() {
        if (!wrap.isConnected) { if (off) off(); alive = false; return; }
        const s = C.snap();
        if (!s) { msgLoad(); return; }
        liveNow = !!s.live; cards = [];
        wrap.innerHTML = `${s.live ? '' : `<p class="fm-chip pr big"><b>Practice</b>${coin()}<b>${s.coins}</b></p>`}
          <div class="shop-grid fm-goods"></div>
          <button class="fm-stall" type="button" aria-label="Potato market"><img src="${A}shop/mole_stall.png" alt="" draggable="false"></button>`;
        const grid = wrap.querySelector('.fm-goods'), have = s.coins - spend;
        GOODS.forEach((g, i) => {
          const n = owned(g, s) + (extra[key(g)] | 0);
          const c = h('div', 'tile-card sh-item sh-care fm-good'); c.style.setProperty('--i', i);
          c.innerHTML = `<span class="sh-ic" role="img" aria-label="${g.name}"><img src="${A}shop/${g.ic}.png" alt="" draggable="false">${n ? `<em class="fm-own" aria-label="You have ${n}">${n}</em>` : ''}</span><span class="have get">×${g.uses}</span>
            <button class="buy${have < g.price ? ' short' : ''}" type="button" aria-label="Buy ${g.name} for ${g.price} coins">${coin()}<span>${g.price}</span></button>`;
          const buy = c.querySelector('.buy');
          buy.addEventListener('click', () => {      // 연타 가능: 두 번 누르면 두 개 (한 번에 최대 30개까지 쌓임)
            const cur = C.snap(); if (!cur) return;
            const left = cur.coins - spend;
            if (left < g.price) { H.refuse(buy, { why: 'coins', zero: left === 0 }); return; }
            if (queued >= 30) return;
            queued++; spend += g.price; extra[key(g)] = (extra[key(g)] | 0) + 1;
            try { Sound.cash(); } catch (e) { /* 무시 */ }
            paint();
            chain = chain.then(() => buyOne(g, buy));
          });
          grid.appendChild(c); cards.push({ g, c, buy });
        });
        const stall = wrap.querySelector('.fm-stall');
        stall.addEventListener('click', () => { Sound.tap(); FarmTrade.open({ from: stall, onClose: () => { if (alive && wrap.isConnected) fill(); } }); });
      }
      off = C.on(() => { if (alive && wrap.isConnected && !document.querySelector('.fm-bg')) paint(); });
      fill();
      if (C.live() && C.stale()) C.load().then(() => { if (alive) paint(); }).catch(() => { if (alive && !C.snap()) wrap.innerHTML = '<p class="fm-load off">' + IC.off + '</p>'; });
    }

    /* ───────── 밭 화면 ───────── */
    const Screen = {
      id: 'farm',
      unmount() { if (Screen.end) { Screen.end(); Screen.end = null; } },
      mount(v) {
        waitReady(v, () => {
          const D0 = Pet.S && Pet.S.dog;
          if (!D0 || D0.stub) { Shell.go(Room, {}); return; }
          Shell.title('Potato Farm'); Shell.back(() => Shell.go(Room, {})); try { Sound.song('calm'); } catch (e) { /* 무시 */ }
          v.classList.remove('scroll');
          C.sync();
          const root = h('section', 'fm');
          root.innerHTML = `<div class="fm-land"><div class="fm-hud"><span class="fm-w" aria-label="Wallet">${coin()}<b></b></span><span class="fm-chips"><span class="fm-chip pr" hidden>Practice</span><span class="fm-chip pd" hidden aria-label="Waiting to confirm">${IC.clock}</span><span class="fm-chip off" hidden aria-label="Offline">${IC.off}</span></span><span class="fm-po" aria-label="Potatoes in storage"><img src="${A}shop/potato.png" alt="" draggable="false"><b></b><small>/50</small></span></div>
              <div class="fm-plots" role="grid" aria-label="Potato field"></div>
              <div class="fm-pet"><div class="fm-art"></div></div>
              <div class="fm-tip" role="status" hidden></div><p class="fm-toast" role="status" aria-live="polite"></p></div>
            <div class="fm-bar"><div class="fm-modes" role="radiogroup" aria-label="Tool"></div></div>`;
          v.appendChild(root);
          const q = (s) => root.querySelector(s);
          const land = q('.fm-land'), plotsEl = q('.fm-plots'), petEl = q('.fm-pet'), art = q('.fm-art'), tip = q('.fm-tip'), toastEl = q('.fm-toast');
          /* 샵: 오른쪽 위 둥근 버튼 → Farm 상점 (뒤로 = 밭으로 돌아옴) */
          { let ic = ''; try { ic = TAB_IC.shop; } catch (e) { /* 무시 */ }
            const sb = h('button', 'fm-shop', ic); sb.type = 'button'; sb.setAttribute('aria-label', 'Shop');
            sb.addEventListener('click', () => { Sound.tap(); Shell.go(Shop, { tab: 'farm' }); });
            land.appendChild(sb); }
          let alive = true, seq = 0, hold = null, inflight = false, lastCell = -1, lastAct = 'till', tipI = -1, tipT = 0, toastT = 0, fxT = 0, homeT = 0, pk = petKey();
          { /* 이 동물들은 농장 그림 칸 안에 작게 그려져 있어 다른 품종보다 작게 나옴 → 칸 자체를 키움 (도구가 밭에 닿는 자리는 칸 크기로 계산되므로 그대로 맞음) */
            const big = { 'capybara-baby': 1.44, 'panda-baby': 1.44, 'red_panda-baby': 1.37, 'white_poodle-baby': 1.25, 'capybara-young': 1.3, 'panda-young': 1.27, 'red_panda-young': 1.16, 'white_poodle-young': 1.3 }[pk];      // 기준: 서 있는 몸 높이를 다른 18품종의 가운데 값에, 너비는 다른 품종 최대까지만(레서판다는 꼬리 때문에 너비에서 멈춤)
            if (big) petEl.style.width = `calc(clamp(72px, 23%, 95px) * ${big})`; }
          const wait = (ms) => new Promise((r) => setTimeout(r, ms));

          /* 5개 구역 × 10칸 */
          const plots = [];
          for (let z = 0; z < 5; z++) {
            const zone = h('div', 'fm-zone'); zone.dataset.z = z; zone.setAttribute('role', 'row');
            for (let k = 0; k < 10; k++) {
              const i = z * 10 + k;
              const b = h('button', 'fm-plot', '<img class="soil" alt="" draggable="false"><img class="crop" alt="" draggable="false" hidden>'); b.type = 'button'; b.dataset.i = i; b.setAttribute('role', 'gridcell'); b.tabIndex = i === 0 ? 0 : -1;
              zone.appendChild(b); plots.push(b);
            }
            plotsEl.appendChild(zone);
          }
          const idle = () => { art.style.backgroundImage = `url("${A}pets/idle/${pk}.webp")`; art.style.backgroundSize = '100% 100%'; art.style.backgroundPosition = 'center'; };
          const frame = (url, n) => { art.style.backgroundImage = `url("${url}")`; art.style.backgroundSize = '300% 200%'; art.style.backgroundPosition = `${n % 3 * 50}% ${n < 3 ? 0 : 100}%`; };
          const sheetUrl = (name) => `${A}pets/motion/${pk}/${name}.webp`;
          idle();

          /* ── 그리기 ── */
          const targets = (i) => F.bedIndices(i);      // 어느 도구든 늘 한 구역(8칸)씩
          function setSrc(el, u) { if (el.getAttribute('src') !== u) el.setAttribute('src', u); }
          function paint() {
            const s = C.snap(); if (!s) return;
            const st = s.st, cells = st.cells;
            for (let i = 0; i < 50; i++) {
              const c = hold && hold.set.has(i) ? hold.cells[i] : cells[i], b = plots[i];
              const tzv = C.tz(), stg = F.stage(c, s.now, tzv), soil = !c.tilled ? 'soil-untouched' : F.wet(c, s.now, tzv) ? 'soil-tilled-wet' : 'soil-tilled-dry';
              setSrc(b.firstChild, `${A}field/${soil}.png`);
              const crop = b.lastChild, cs = stg === 'seeded' || stg === 'sprout' || stg === 'growing' || stg === 'ready' || stg === 'rotten' ? stg : '';
              if (cs) { setSrc(crop, `${A}field/crop-${cs === 'rotten' ? 'ready' : cs}.png`); crop.hidden = false; } else crop.hidden = true;
              crop.classList.toggle('rotten', stg === 'rotten');
              const due = !!c.plantedAt && F.readyForWater(c, s.now, tzv);
              b.classList.toggle('due', due); b.classList.toggle('ready', stg === 'ready');
              const al = `Zone ${Math.floor(i / 10) + 1}, cell ${i % 10 + 1}: ${stageName[stg]}${due ? ', needs water' : ''}`;
              if (b.getAttribute('aria-label') !== al) b.setAttribute('aria-label', al);
            }
            q('.fm-w b').textContent = String(s.coins); q('.fm-w').hidden = s.live;      // 로그인하면 윗줄의 지갑이 곧 이 지갑 — 연습 때만 따로 보여 줌
            q('.fm-po b').textContent = String(st.potatoes | 0);
            q('.fm-po').classList.toggle('full', (st.potatoes | 0) >= 50);
            q('.fm-chip.pr').hidden = s.live; q('.fm-chip.pd').hidden = !s.pend; q('.fm-chip.off').hidden = !(s.live && s.stale);
            paintBar(s);
          }
          function paintBar(s) {
            const st = s.st, modes = q('.fm-modes');
            if (!modes.children.length) {
              for (const [m, label] of MODES) {
                const b = h('button', 'fm-mode', '<img alt="" draggable="false"><b class="n"></b>'); b.type = 'button'; b.dataset.m = m; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', label);
                b.addEventListener('click', () => {
                  Sound.tap(); ui.mode = m; saveUi();
                  const cs = C.snap(), left = !cs ? 1 : m === 'hoe' ? uses(cs.st, 'hoe') : m === 'can' ? uses(cs.st, 'can') : m === 'seeds' ? (cs.st.seeds | 0) : 1;
                  if (!left) { Shell.go(Shop, { tab: 'farm' }); return; }      // 다 쓴 괭이·물뿌리개·씨를 누르면 바로 Farm 상점
                  paint();
                });
                modes.appendChild(b);
              }
            }
            for (const b of modes.children) {
              const m = b.dataset.m, on = m === ui.mode; b.setAttribute('aria-checked', String(on)); b.classList.toggle('on', on);
              const imgEl = b.firstChild, n = b.lastChild;
              if (m === 'hoe') { setSrc(imgEl, `${A}shop/hoe_silver.png`); n.textContent = String(uses(st, 'hoe')); }
              else if (m === 'can') { setSrc(imgEl, `${A}shop/can_silver.png`); n.textContent = String(uses(st, 'can')); }
              else if (m === 'seeds') { setSrc(imgEl, `${A}shop/seeds.png`); n.textContent = String(st.seeds | 0); }
              else { setSrc(imgEl, `${A}shop/potato.png`); n.textContent = String(st.potatoes | 0); }
              b.classList.toggle('zero', n.textContent === '0');
            }
          }

          /* ── 알림 · 칸 설명 ── */
          function toast(t) { toastEl.textContent = t || ''; toastEl.classList.toggle('on', !!t); clearTimeout(toastT); if (t) toastT = setTimeout(() => { toastEl.classList.remove('on'); }, 2400); }
          /* 323단계: 말풍선 = 누른 밭 줄(10칸) 가운데에서 뿅. 다 자란 감자가 있을 때만 'Harvest' (다른 상태 글·햄스터 옆 말풍선은 뺌) */
          function tipText(i) {
            const s = C.snap(); if (!s) return '';
            const z = Math.floor(i / 10) * 10;
            for (let j = z; j < z + 10 && j < plots.length; j++) { const c = (hold && hold.set.has(j) ? hold.cells[j] : s.st.cells[j]); if (c && F.stage(c, s.now, C.tz()) === 'ready') return '<b>Harvest</b>'; }
            return '';
          }
          function showTip(i) {
            tipI = i; clearTimeout(tipT);
            const html = tipText(i); if (!html) { tip.hidden = true; tipI = -1; return; }
            tip.innerHTML = html; tip.hidden = false; tip.classList.remove('pop'); void tip.offsetWidth; tip.classList.add('pop');
            const z = Math.floor(i / 10) * 10, L = land.getBoundingClientRect();
            let l = Infinity, t = Infinity, rr = -Infinity, bb = -Infinity;
            for (let j = z; j < z + 10 && j < plots.length; j++) { const r = plots[j].getBoundingClientRect(); l = Math.min(l, r.left); t = Math.min(t, r.top); rr = Math.max(rr, r.right); bb = Math.max(bb, r.bottom); }
            const tw = tip.offsetWidth, th = tip.offsetHeight;
            tip.style.left = ((l + rr) / 2 - L.left - tw / 2) + 'px'; tip.style.top = ((t + bb) / 2 - L.top - th / 2) + 'px';
            tipT = setTimeout(() => { tip.hidden = true; tipI = -1; }, 2600);
          }

          /* ── 펫 ── */
          function place(instant) {
            const L=land.getBoundingClientRect(),size=petEl.getBoundingClientRect().width||80;
            if(!L.width||!L.height)return;
            let x=L.width*.10,y=L.height*.99;
            if(lastCell>=0){
              const cell=plots[lastCell].getBoundingClientRect(),ax=(ANCH[pk]||[232,232,232,232])[COL[lastAct]];
              x=cell.left-L.left+cell.width*.5-(ax/320-.5)*size;
              y=cell.top-L.top+cell.height*.71+(.85-263/320)*size;
            }
            // The sprite sheet may include a raised hoe, tail or watering can
            // on either side. Keep its entire cell inside the field at edges.
            x=Math.max(size/2+2,Math.min(L.width-size/2-2,x));
            y=Math.max(.85*size+2,Math.min(L.height-.15*size-2,y));
            if (instant) petEl.classList.add('now');
            petEl.style.left = (100 * x / L.width) + '%'; petEl.style.top = (100 * y / L.height) + '%';
            if (instant) { void petEl.offsetWidth; petEl.classList.remove('now'); }
          }
          const clearFx = () => { land.querySelectorAll('.work-fx').forEach((n) => n.remove()); };
          function release() { if (hold) { hold = null; paint(); } }
          function stopAnim() { seq++; clearTimeout(fxT); clearTimeout(homeT); petEl.classList.remove('fm-go'); release(); clearFx(); idle(); }
          async function walkLoop(my, ms) {
            const url = sheetUrl('approach'), im = new Image(); im.src = url;
            await im.decode().catch(() => { /* 무시 */ });
            if (my !== seq || !im.naturalWidth) return;
            const end = performance.now() + ms; let n = 0;
            while (my === seq && performance.now() < end) { frame(url, n % 6); n++; await wait(55); }
          }
          const work = (act, n) => { try { if (act === 'till') Sound.dig(); else if (act === 'plant') Sound.sow(); else if (act === 'water') Sound.pour(); else Sound.pluck(n); } catch (e) { /* 무시 */ } };      // 일하는 소리: 팔이 땅에 닿는 순간
          async function play(i, act, tier, changed, before) {
            stopAnim(); const my = seq; lastCell = i; lastAct = act;
            hold = { cells: before, set: new Set(changed) }; paint();
            if (reduced()) { place(true); release(); work(act, changed.length); return; }
            petEl.classList.add('fm-go'); place(false);
            const name = act === 'plant' ? 'sow' : act === 'harvest' ? 'harvest' : `${act === 'till' ? 'till' : 'water'}-${disk(tier)}`, url = sheetUrl(name);
            const sheet = new Image(); sheet.src = url;
            await Promise.all([wait(380), walkLoop(my, 360), sheet.decode().catch(() => { /* 무시 */ })]);
            if (my !== seq) return;
            petEl.classList.remove('fm-go');
            if (!sheet.naturalWidth) { release(); work(act, changed.length); idle(); return; }
            for (let f = 0; f < 6; f++) {
              if (my !== seq) return;
              frame(url, f);
              if (f === CONTACT[act]) {
                release(); work(act, changed.length);
                if (act === 'water' || act === 'harvest') for (const j of changed) { if (j === i) continue; const fx = h('span', 'work-fx ' + act); fx.style.animationDelay = (Math.abs(j - i) * 35) + 'ms'; plots[j].appendChild(fx); }
              }
              await wait(FRAME_MS[f]);
            }
            if (my !== seq) return;
            idle(); release();
            fxT = setTimeout(() => { if (my === seq) clearFx(); }, 520);
          }

          /* ── 눌렀을 때 ── */
          const ACT = { hoe: 'till', can: 'water', seeds: 'plant', potato: 'harvest' };
          function cmdFor(i) {
            const m = ui.mode;
            const cs = C.snap();
            if (m === 'hoe') return { type: 'till', index: i, tier: cs ? tierFor(cs.st, 'hoe') : 'silver' };
            if (m === 'can') return { type: 'water', index: i, tier: cs ? tierFor(cs.st, 'can') : 'silver' };
            if (m === 'seeds') return { type: 'plantBed', index: i };
            return { type: 'harvestBed', index: i };
          }
          async function tap(i) {
            if (inflight) return;
            const s = C.snap(); if (!s) { toast('Loading…'); return; }
            stopAnim();
            const cmd = cmdFor(i);
            let pre = '';      // 서버와 같은 규칙으로 미리 확인 — 안 되는 일은 보내지 않음 (도구·씨앗은 줄지 않음)
            try { F.apply(Object.assign({}, s.st, { coins: s.coins, version: 1 }), cmd, { now: Math.max(s.now, s.st.lastActionAt || 0), tz: C.tz() }); } catch (e) { const c = String(e && e.message || ''); if (MSG[c] && c !== 'coins') pre = c; }
            if (pre) { showTip(i); toast(MSG[pre]); try { Sound.error(); } catch (e) { /* 무시 */ } return; }
            inflight = true; plots[i].classList.add('busy');
            const r = await C.run(cmd);
            inflight = false; plots[i].classList.remove('busy');
            if (!alive) return;
            if (!r.ok) {
              paint(); showTip(i);
              if (r.pending) toast(MSG[r.err] || ''); else if (r.err !== 'busy') { toast(MSG[r.err] != null ? MSG[r.err] : 'Try again.'); try { Sound.error(); } catch (e) { /* 무시 */ } }
              return;
            }
            const changed = targets(i, ui.mode).filter((j) => !same(r.before.cells[j], r.after.cells[j]));
            if (!changed.length) { paint(); showTip(i); return; }
            const act = ACT[ui.mode], tier = cmd.tier || '';
            play(i, act, tier, changed, r.before.cells);
            showTip(i);
          }
          const mark = (i, on) => { for (const j of (on ? targets(i) : [])) plots[j].classList.add('mk'); if (!on) plots.forEach((b) => b.classList.remove('mk')); };
          plotsEl.addEventListener('click', (e) => { const b = e.target.closest('.fm-plot'); if (b) tap(+b.dataset.i); });
          plotsEl.addEventListener('pointerdown', (e) => { const b = e.target.closest('.fm-plot'); if (b) mark(+b.dataset.i, true); });
          for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) plotsEl.addEventListener(ev, () => mark(0, false));
          plotsEl.addEventListener('keydown', (e) => {
            const b = e.target.closest('.fm-plot'); if (!b) return;
            const i = +b.dataset.i, z = Math.floor(i / 10), k = i % 10, col = k % 5, row = z * 2 + Math.floor(k / 5);
            const at = (r, c) => { const zz = Math.floor(r / 2); return zz * 10 + (r % 2) * 5 + c; };
            let nr = row, nc = col;
            if (e.key === 'ArrowRight') nc = Math.min(4, col + 1); else if (e.key === 'ArrowLeft') nc = Math.max(0, col - 1); else if (e.key === 'ArrowDown') nr = Math.min(9, row + 1); else if (e.key === 'ArrowUp') nr = Math.max(0, row - 1); else return;
            e.preventDefault(); const n = plots[at(nr, nc)]; plots.forEach((p) => { p.tabIndex = -1; }); n.tabIndex = 0; n.focus(); mark(+n.dataset.i, true);
          });
          plotsEl.addEventListener('focusout', () => mark(0, false));

          /* ── 그림 미리 받기 (현재 펫의 서 있는 그림 + 동작 9장) ── */
          (function preload() {
            const urls = [`${A}pets/idle/${pk}.webp`, sheetUrl('approach'), sheetUrl('till-worn'), sheetUrl('sow'), sheetUrl('water-worn'), sheetUrl('harvest'), sheetUrl('till-silver'), sheetUrl('water-silver'), sheetUrl('till-gold'), sheetUrl('water-gold')];
            urls.forEach((u, n) => setTimeout(() => { if (alive) { const im = new Image(); im.src = u; } }, n * 120));
          })();

          /* ── 갱신: 상태가 바뀌면 · 시간이 지나면 ── */
          const offSub = C.on(() => { if (alive) paint(); });
          const offFail = C.onFail((err) => { if (!alive) return; paint(); if (err === 'busy') return; toast(MSG[err] != null ? MSG[err] : 'Try again.'); try { Sound.error(); } catch (e) { /* 무시 */ } });      // 서버가 거절한 밭일: 화면을 서버 기준으로 되돌리고 알림
          const tick = setInterval(() => { if (!alive) return; if (!hold) paint(); if (tipI >= 0 && !tip.hidden) { const t = tipText(tipI); if (!t) { tip.hidden = true; tipI = -1; } else if (tip.innerHTML !== t) tip.innerHTML = t; } }, 2000);
          const poll = setInterval(() => { if (alive && C.live() && !document.hidden && !C.busy() && !C.pend() && !C.queued()) C.load().catch(() => { /* 무시 */ }); }, 45000);
          const vis = () => { if (!document.hidden && alive) { paint(); if (C.live() && !C.busy()) { if (C.pend()) C.settle(); else if (!C.queued()) C.load().catch(() => { /* 무시 */ }); } } };
          document.addEventListener('visibilitychange', vis);
          const onRez = () => place(true); window.addEventListener('resize', onRez);
          Screen.end = () => { alive = false; seq++; clearInterval(tick); clearInterval(poll); clearTimeout(tipT); clearTimeout(toastT); clearTimeout(fxT); clearTimeout(homeT); offSub(); offFail(); document.removeEventListener('visibilitychange', vis); window.removeEventListener('resize', onRez); };

          if (!C.snap()) { land.classList.add('wait'); }
          paint(); place(true);
          if (C.live()) C.load().then(() => { if (alive) { land.classList.remove('wait'); paint(); } }).catch(() => { if (alive) { land.classList.remove('wait'); paint(); toast(MSG.net); } });
          requestAnimationFrame(() => place(true));
        });
      },
    };
    return { wire, shopBody, Screen, cellInfo, petKey, ANCH };
  })();
