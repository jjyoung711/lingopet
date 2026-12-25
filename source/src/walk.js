  /* ═════════ 80단계: 산책 (Walk) ═════════
     목줄 고르기 → 산책 시작 → (약 10초) 걷기·냄새 맡기·깡충·빙글·소변·대변 → 귀가 → 완료(목줄 1회 차감 + 애정도 +20, 한 번에 저장)
     · 84단계: 화면 전체가 공원 (진행 막대·끝내기 버튼 없음. 위쪽 뒤로 = 중간에 끝내기, 차감·보상 없음)
     · 새 산책 시트(walk2_meta.js, 6×6)가 있는 15마리: 줄마다 바닥선·몸통 가운데로 맞춰 같은 크기로 그림. 긴 리드줄은 그림 속 짧은 줄의 끝에서 같은 방향·굵기로 이어짐
       치와와·기린·나무늘보는 이전 걷기 그림 그대로 (같은 10초, 같은 전체 화면)
     · 공원 그림 한 장 위에서 카메라만 이동. 걸을 때만 배경이 움직임 (걸음 그림과 같은 속도라 미끄러지지 않게). 숨겨지면 멈춤
     · 산책마다 walkId — 완료 처리는 한 번만. 뒤로·새로고침이면 목줄·애정도 그대로 */
  const WALK_CFG = { secs: 10, pee: 0.35, poo: 0.7, evMs: 900, stride: 0.4, ms: 140, bgZoom: 1.15, feet: 0.835, petH: 0.36, music: 'adventure' };
  /* 84단계 새 시트 산책: secs = 전체 길이(행동 포함). 걷기 구간 길이는 남는 시간으로 정함. pee·poo = 걸은 거리 비율에서 시작(이전과 같음)
     stride = 걸음 4칸 한 바퀴에 바닥이 지나가는 거리(몸 길이 대비). petW = 화면 폭 대비 펫 칸 크기, petH = 화면 높이 대비 */
  const WALK2_CFG = { secs: 10, pee: 0.35, poo: 0.7, ms: 140, stride: 0.42, cx: 0.5 };
  /* 85단계: 산책하는 펫 크기 = 방에서 보이는 크기와 같게 (그림이 크게 늘어나 뿌옇게 보이지 않게, 배경만 화면 가득)
     방 무대 높이 = 앱 폭 × k (실제 화면에서 잰 값), 펫 몸 높이 = 무대 높이 × 방 설정 petH × 품종 크기 */
  const ROOM_K = { dog: 0.865, cat: 0.865, rabbit: 0.868, hamster: 0.817 };
  const SIZE_K = { hamster: 0.7 };      // 산책에서 햄스터는 다른 동물보다 작게 (내 펫이든 만난 친구든 같음)
  function roomPetH(id, W) {
    const sp = typeof spOf === 'function' ? spOf(id).id : 'dog', R = typeof roomOf === 'function' ? roomOf(id) : { petH: 0.5 };
    return W * (ROOM_K[sp] || 0.865) * 0.48 * (SIZE_K[sp] || 1);      // 모든 펫 같은 크기 (햄스터만 작게)
  }
  /* 행동: 칸 번호(0~35)와 칸마다 시간(ms). 1행 걷기(0 서기, 1~4 걷기, 5 웃으며 보기) · 2행 냄새 · 3행 대변 · 4행 소변(뒷다리 들기) · 5행 깡충 · 6행 빙글 */
  const WALK2_ACT = {
    stand: [[0, 220]],
    sniff: [[6, 170], [7, 170], [8, 200], [9, 200], [10, 170], [11, 150]],
    poop: [[12, 170], [13, 180], [14, 400], [15, 230], [16, 190], [17, 240]],      // 14 = 힘주기 (조금 길게)
    pee: [[18, 160], [19, 180], [20, 240], [21, 380], [22, 170], [23, 160]],       // 21 = 오줌 (그림에 이미 방울이 있음)
    hop: [[24, 140], [25, 100], [26, 100], [27, 120], [28, 100], [29, 160]],
    spin: [[30, 140], [31, 140], [32, 140], [33, 140], [34, 140], [35, 140]],      // 진짜 방향 그림을 차례로 (돌려서 흉내 내지 않음)
    happy: [[5, 650]]
  };
  const BAG_IC = '<img class="bag-ic" src="img/poobag.webp" alt="" draggable="false">';      // 182단계: 선생님이 보낸 똥봉투 그림 (민트색 두루마리)
  const POO_SVG = '<svg viewBox="0 0 20 16"><path d="M4 15c-3 0-3.6-3.4-1-4.2C2 9 3.6 7.6 5.6 8c0-2.6 2.4-3.8 4-2.2 0-2.4 2-4 3.6-3.6-.6 1.6.4 2.6 1.6 3.4 2 1.2 1.6 3.4.4 4 2.6.4 3 4.4.2 5.4z" fill="#9B6A3F"/></svg>';
  const WALK_IC = UIC('walk');      // 86단계: 사람이 강아지와 산책하는 아이콘 (첨부 그림)
  /* 목줄 그림 (위 행: 목걸이+리드줄 한 그림) — 한 장에서 그 색 자리만 */
  function leashPic(c, hgt) {
    const L = WALK_ART.leash, r = L.rects[c] || L.rects.coral, k = hgt / L.size[1];
    return `<span class="lsh-pic" aria-hidden="true" style="width:${Math.round(r[2] * k)}px;height:${Math.round(hgt)}px;background:url(${L.img}) ${-Math.round(r[0] * k)}px 0/${Math.round(L.size[0] * k)}px ${Math.round(hgt)}px no-repeat"></span>`;
  }

  /* 시트 속 민트색 하네스·목걸이·짧은 리드줄을 산 목줄 색으로 (명암은 그대로). 펫·색마다 한 번만 만들어 둠 */
  const WalkTint = (() => {
    const cache = {};
    const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    function make(img, hex) {
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
      if (!hex) return c;
      let d; try { d = g.getImageData(0, 0, c.width, c.height); } catch (e) { return c; }      // 읽기가 막히면 원래 색 그대로
      const p = d.data, [tr, tg, tb] = rgb(hex), V0 = 0.72, Wd = c.width, mk = new Uint8Array(Wd * c.height);      // V0: 그림 속 리드줄의 보통 밝기, mk: 바꾼 픽셀
      const paint = (i) => {
        const L = Math.max(p[i], p[i + 1], p[i + 2]) / 255 / V0;
        if (L <= 1) { p[i] = tr * L; p[i + 1] = tg * L; p[i + 2] = tb * L; } else { const t = Math.min(1, (L - 1) / 0.38); p[i] = tr + (255 - tr) * t; p[i + 1] = tg + (255 - tg) * t; p[i + 2] = tb + (255 - tb) * t; }
      };
      for (let i = 0; i < p.length; i += 4) {
        if (p[i + 3] < 20) continue;
        const r = p[i], gg = p[i + 1], b = p[i + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), dd = mx - mn;
        if (mx < 115 || dd < mx * 0.07) continue;                                // 어둡거나 색이 거의 없는 픽셀은 그대로
        let ok = false;
        if (mx === gg && mx !== r) ok = (b - r) / dd > -0.4167;                  // 색상 95° 이상 (초록~청록)
        else if (mx === b && mx !== r) ok = (r - gg) / dd < -0.9167;             // 색상 185° 미만
        if (!ok) continue;
        paint(i); mk[i >> 2] = 1;
      }
      // 가장자리: 바꾼 픽셀 바로 옆의 초록빛 섞인 픽셀(털·배경과 섞인 테두리)도 같은 색으로 (초록 테두리가 남지 않게)
      for (let y = 1; y < c.height - 1; y++) for (let x = 1; x < Wd - 1; x++) {
        const j = y * Wd + x, i = j * 4; if (mk[j] || p[i + 3] < 12) continue;
        if (!(mk[j - 1] === 1 || mk[j + 1] === 1 || mk[j - Wd] === 1 || mk[j + Wd] === 1)) continue;
        const r = p[i], gg = p[i + 1], b = p[i + 2];
        if (gg > r + 4 && gg >= b - 6) { paint(i); mk[j] = 2; }
      }
      g.putImageData(d, 0, 0); return c;
    }
    return { get(src, img, hex) { const k = src + '|' + hex; return cache[k] || (img.naturalWidth ? (cache[k] = make(img, hex)) : img); } };
  })();

  const WalkScreen = (() => {
    let v = null, L = null, raf = 0, S = null, tok = 0;
    const clipsOf = (id) => (typeof PET_CLIPS !== 'undefined' ? PET_CLIPS[id] : null);
    const appEl = () => (v && v.closest('.app')) || document.getElementById('app');
    function full(on) { const a = appEl(); if (a) a.classList.toggle('wk-on', !!on); if (v) v.classList.toggle('wk-full', !!on); }
    function mount(view) {
      v = view; L = Life(); tok++;
      Shell.title('Walk'); Shell.back(() => leave()); Sound.song('calm');
      v.classList.add('scroll'); prep();
    }
    function leave() { stop(); Shell.go(Room, {}); }
    function stop() { cancelAnimationFrame(raf); raf = 0; if (S && S.music) music(false); S = null; tok++; full(false); }
    function music(on) { if (!on) { try { AudioHub.previewEnd(); } catch (e) { /* 무시 */ } } }
    /* ── 오늘 이미 산책함: 가운데에 걷는 펫 → Walked today. → Back (모든 동물 같음) ── */
    function walkedToday(D) {
      const sec = h('section', 'walk-prep walk-done', `<canvas class="wd-pet" role="img" aria-label="${esc(D.name)} on a walk"></canvas><p class="mi-empty">Walked today.</p><button class="cta" type="button">Back</button>`);
      v.replaceChildren(sec); sec.querySelector('.cta').addEventListener('click', () => leave());
      const cv = sec.querySelector('.wd-pet'), my = tok;
      (async () => {
        try {
          const id = breedOf(D.breed), BBw = typeof Baby !== 'undefined' && Baby.is(id), W2 = BBw ? Baby.walk(id) : typeof WALK2 !== 'undefined' ? WALK2[id] : null;
          if (!W2 || !W2.img) throw new Error('no sheet');
          const im = new Image(); im.src = W2.img; await im.decode();
          if (tok !== my || !cv.isConnected) return;
          const C = W2.cell, k = 1, cols = Math.max(1, Math.round(im.naturalWidth / C)), sx = (k % cols) * C, sy = Math.floor(k / cols) * C;
          const probe = document.createElement('canvas'); probe.width = probe.height = 96; const pg = probe.getContext('2d', { willReadFrequently: true });
          pg.drawImage(im, sx, sy, C, C, 0, 0, 96, 96);
          const a = pg.getImageData(0, 0, 96, 96).data; let x0 = 96, y0 = 96, x1 = -1, y1 = -1;      // 그림이 있는 부분만 잘라 가운데 놓기
          for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) if (a[(y * 96 + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
          if (x1 < 0) throw new Error('empty');
          const f = C / 96, bx = Math.max(0, x0 - 2) * f, by = Math.max(0, y0 - 2) * f, bw = Math.min(C - bx, (x1 - x0 + 5) * f), bh = Math.min(C - by, (y1 - y0 + 5) * f);
          const maxW = Math.min(300, Math.round(window.innerWidth * 0.78)), maxH = Math.round(Math.min(window.innerHeight * 0.34, 300)), sc = Math.min(maxW / bw, maxH / bh), dpr = Math.min(3, window.devicePixelRatio || 1);
          const w = Math.round(bw * sc), hgt = Math.round(bh * sc);
          cv.width = Math.round(w * dpr); cv.height = Math.round(hgt * dpr); cv.style.width = w + 'px'; cv.style.height = hgt + 'px';
          const g = cv.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
          g.drawImage(im, sx + bx, sy + by, bw, bh, 0, 0, cv.width, cv.height);
        } catch (e) {      // 걷는 그림이 없으면 방 그림으로
          if (tok !== my || !cv.isConnected) return;
          const box = h('div', 'wd-pet wd-fig'); try { box.innerHTML = dogSVG(breedOf(D.breed), 'happy'); } catch (e2) { /* 무시 */ } cv.replaceWith(box);
        }
      })();
    }
    /* ── 준비: 목줄 · 똥봉투 사기 (산책은 하루에 3번까지) ── */
    function prep(note) {
      stop(); v.classList.add('scroll');
      const D = Pet.S && Pet.S.dog, vw = Pet.view && Pet.view();
      if (!D || !vw || vw.status !== 'home') { v.replaceChildren(h('section', 'walk-prep', `<p class="mi-empty">Your pet can't go for a walk right now.</p><button class="cta" type="button">Back</button>`)); v.querySelector('.cta').addEventListener('click', () => leave()); return; }
      if (vw.walked) { walkedToday(D); return; }      // 산책은 펫마다 하루에 3번까지
      const own = Pet.leashes().own, bal = Pet.S.coins.balance, W = PET_CONFIG.walk, bags = Pet.bags();
      let pend = Pet.walkPend(); if (pend && pend.petId !== D.id) { Pet.pendClear(); pend = null; }      // 다른 펫의 산책은 이어 가지 않음
      const sec = h('section', 'walk-prep');
      sec.innerHTML = `
        <div class="lsh-shop wk-sup">
          <div class="tile-card lsh-buy">${leashPic('mint', 76)}${own ? '<span class="dc-eq">Owned</span>' : `<button class="buy lsh-b${bal < W.price ? ' short' : ''}" type="button" aria-label="Buy a leash for ${W.price} coins">${coinIc()}<span>${W.price}</span></button>`}</div>
          <div class="tile-card lsh-buy wk-bagc"><span class="wk-bagic" role="img" aria-label="Poop Bag">${BAG_IC}</span><span class="have" aria-label="You have ${bags}">×${bags}</span><button class="buy bag-b${bal < W.bag ? ' short' : ''}" type="button" aria-label="Buy a poop bag for ${W.bag} coins">${coinIc()}<span>${W.bag}</span></button></div>
        </div>
        <p class="walk-msg" role="status">${note || ''}</p>
        <button class="cta walk-go" type="button" aria-label="${pend ? 'Continue walk' : 'Start walk'}"${own ? '' : ' aria-disabled="true"'}>${WALK_IC}<span class="sh-aff wk-aff" aria-label="Affection +${W.aff}">${UIC('aff')}+${W.aff}</span></button>`;
      v.replaceChildren(sec); readyFriend();      // 준비 화면에서 미리 불러 둠 (느린 인터넷에서 친구 없이 출발하지 않게)
      let lock = false;
      const tap = (fn) => () => { if (lock) return; lock = true; setTimeout(() => { lock = false; }, 450); fn(); };      // 두 번 눌러도 한 번만
      const fail = (r) => { Sound.error(); const m = sec.querySelector('.walk-msg'); m.textContent = r.why === 'coins' ? `${r.need} more coin${r.need > 1 ? 's' : ''} needed.` : 'Please try again.'; m.classList.add('warn'); };
      const lb = sec.querySelector('.lsh-b'); if (lb) lb.addEventListener('click', tap(() => { const r = Pet.leashBuy('mint', 'leash:' + Date.now().toString(36) + ':' + Math.random().toString(36).slice(2, 7)); if (r.ok) { Sound.cash(); prep(''); } else fail(r); }));
      sec.querySelector('.bag-b').addEventListener('click', tap(() => { const r = Pet.bagBuy('bag:' + Date.now().toString(36) + ':' + Math.random().toString(36).slice(2, 7)); if (r.ok) { Sound.cash(); prep(''); } else fail(r); }));
      const go = sec.querySelector('.walk-go');
      go.addEventListener('click', () => { if (go.disabled) return;
        if (!own) { const W0 = PET_CONFIG.walk.price; if (bal < W0) fail({ why: 'coins', need: W0 - bal }); else Sound.error();      // 목줄이 없으면 죽은 단추처럼 두지 않고, 사야 할 목줄 칸이 흔들림
          sec.querySelector('.lsh-buy').animate([{ transform: 'none' }, { transform: 'translateX(-7px) scale(1.04)' }, { transform: 'translateX(7px) scale(1.04)' }, { transform: 'translateX(-4px)' }, { transform: 'none' }], { duration: 420 }); return; }
        go.disabled = true; Sound.tap(); start(pend); });      // 연속으로 눌러도 산책은 하나
    }
    /* ── 산책 (공통: 무대·배경·음악·완료) ── */
    function start(pend) {
      const D = Pet.S.dog, ls = Pet.leashes(), id = breedOf(D.breed), lsh = ls.list.find((x) => x.id === ls.on);
      const BBw = typeof Baby !== 'undefined' && Baby.is(id), W2 = BBw ? Baby.walk(id) : typeof WALK2 !== 'undefined' ? WALK2[id] : null, C = clipsOf(id);      // 197단계: 아기는 아기 산책 시트
      if (!lsh || (!W2 && !(C && C.seq.wk))) { prep('Please try again.'); return; }
      const my = ++tok, art = WALK_ART.park, col = WALK_ART.leash.color[lsh.c] || '#E1615B';
      const walkId = pend ? pend.walkId : 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);      // 153단계: 이어 하기 = 같은 산책
      v.classList.remove('scroll'); full(true);
      const root = h('section', 'walk full');
      root.innerHTML = `<div class="wk-stage"><div class="wk-world"><div class="wk-bg"></div><div class="wk-marks"></div></div>
          ${W2 ? `<canvas class="wk-cv" role="img" aria-label="${esc(D.name)} on a walk"></canvas>` : `<div class="wk-pet" role="img" aria-label="${esc(D.name)} on a walk"></div>
          <svg class="wk-lead" aria-hidden="true"><path class="wk-line" fill="none" stroke="${col}" stroke-linecap="round"/><path class="wk-line2" fill="none" stroke="rgba(255,255,255,.55)" stroke-linecap="round"/></svg>
          <svg class="wk-collar" aria-hidden="true"><ellipse class="wk-band" fill="none" stroke="${col}"/><circle class="wk-tag" fill="#F2C14E" stroke="#C9952A"/><circle class="wk-ring" fill="none" stroke="#C9952A"/></svg>`}
          <div class="wk-ui"></div><div class="wk-bags" aria-label="Poop bags"><span class="wk-bagic">${BAG_IC}</span><b>×${Pet.bags()}</b></div></div>`;
      v.replaceChildren(root);
      const E = { root, stage: root.querySelector('.wk-stage'), world: root.querySelector('.wk-world'), bg: root.querySelector('.wk-bg'), marks: root.querySelector('.wk-marks') };
      S = { my, walkId, petId: D.id, leash: lsh.id, x: 0, x0: 0, travel: 1, t0: 0, last: 0, fi: -1, phase: 'walk', pend: pend || null, from: pend && pend.from != null ? pend.from : null, resumeP: pend ? pend.p : null };
      const bagsHud = () => { const b = root.querySelector('.wk-bags b'); if (b) b.textContent = '×' + Pet.bags(); };
      /* ── 153단계: 똥 줍기 ── 대변이 끝나면 똥이 남고 펫이 기다림 → 봉투로 줍기(+20) 또는 그 자리에서 봉투 사기 / 나중에 이어 하기 */
      const UI = root.querySelector('.wk-ui');
      S.onPooAt = (p) => Pet.pooWait({ walkId, petId: D.id, p, from: S.from, order: S.order || null });      // 똥을 싼 그 순간 저장 (나갔다 와도 그 자리부터)
      const pooUI = (el, run, fr) => {      // fr = 친구 펫 똥 (+20) · 아니면 내 펫 똥 (+20)
        if (!S || S.my !== my || !el) return;
        const ui = h('div', 'wk-pick'); UI.appendChild(ui);                // 펫 위 층: 똥 아래쪽 풀밭에 단추 (펫에 가리지 않게)
        const sx = () => parseFloat(el.style.left) + el.offsetWidth / 2 - S.x, sy = () => parseFloat(el.style.top) + el.offsetHeight / 2;
        const place = () => { const hw = Math.max(60, ui.offsetWidth / 2 + 8), x = Math.max(hw, Math.min(S.W - hw, sx())); ui.style.left = x + 'px'; ui.style.top = (S.feetY + 12) + 'px'; ui.style.setProperty('--ax', (sx() - x) + 'px'); };
        let busy = false;
        const paint = (msg) => {
          if (!S || S.my !== my) return;
          const bags = Pet.bags(), bal = Pet.S.coins.balance, W = PET_CONFIG.walk;
          ui.innerHTML = bags > 0 || bal < W.bag ? `<button class="wk-pick-b" type="button">${BAG_IC}<span>Pick up</span></button>`      // 282: 코인이 모자라면 줍고 나서 봉투값을 뺌
            : `<button class="wk-buybag" type="button" aria-label="Buy a bag for ${W.bag} coins">${BAG_IC}<span>${coinIc()}${W.bag}</span></button>`;
          place();
          const pk = ui.querySelector('.wk-pick-b'), bb = ui.querySelector('.wk-buybag'), lt = ui.querySelector('.wk-later');
          if (pk) pk.addEventListener('click', pick);
          if (bb) bb.addEventListener('click', () => { if (busy) return; busy = true; const r = Pet.bagBuy('bag:' + walkId + ':' + Date.now().toString(36)); busy = false; if (r.ok) { Sound.cash(); bagsHud(); paint(); const nb = ui.querySelector('.wk-pick-b'); if (nb) nb.classList.add('bump'); } else { Sound.error(); paint(r.why === 'coins' ? 'Not enough coins for a bag.' : 'Please try again.'); } });
          if (lt) lt.addEventListener('click', () => { Sound.tap(); leave(); });      // 똥은 그대로 남음 → 다음 산책에서 그 자리부터
        };
        function pick() {
          if (busy || !S || S.my !== my) return; busy = true;
          const btn = ui.querySelector('.wk-pick-b'); if (btn) btn.disabled = true;
          const bag = h('span', 'wk-grab'); bag.innerHTML = BAG_IC; UI.appendChild(bag);
          const bx = parseFloat(ui.style.left), by = parseFloat(ui.style.top) + 22, px = sx(), py = sy();
          bag.style.left = bx + 'px'; bag.style.top = by + 'px'; ui.classList.add('off');
          const a1 = bag.animate([{ transform: 'translate(-50%,-50%) scale(.8)', left: bx + 'px', top: by + 'px' }, { transform: 'translate(-50%,-50%) scale(1.1) rotate(-12deg)', left: px + 'px', top: py + 'px', offset: 0.7 }, { transform: 'translate(-50%,-50%) scale(1) rotate(0deg)', left: px + 'px', top: py + 'px' }], { duration: 520, easing: 'ease-in-out', fill: 'forwards' });
          a1.onfinish = () => {
            if (!S || S.my !== my) return;
            const r = fr ? Pet.fpooPick(walkId) : Pet.pooPick(walkId);      // 수거 성공한 순간: 봉투 1장 · +20 (한 번에 저장, 같은 똥은 딱 한 번)
            if (!r.ok && r.why === 'bags') { bag.remove(); ui.classList.remove('off'); busy = false; paint(); return; }
            el.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.2) translateY(-30%)', opacity: 0 }], { duration: 260, fill: 'forwards' });
            bag.animate([{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: 'translate(-50%,-160%) scale(.9)', opacity: 0 }], { duration: 520, delay: 200, easing: 'ease-in', fill: 'forwards' });
            if (r.ok) {
              const pl = h('span', 'wk-plus', `${coinIc()}<b>+${r.gain}</b>`); pl.style.left = px + 'px'; pl.style.top = (py - 20) + 'px'; UI.appendChild(pl);
              { const W0 = UI.clientWidth, w = pl.offsetWidth, ph = pl.offsetHeight; if (W0 && w) pl.style.left = Math.min(W0 - w / 2 - 8, Math.max(w / 2 + 8, px)) + 'px'; if (ph) pl.style.top = Math.max(ph * 2.7 + 8, py - 20) + 'px'; }      // 323: 친구 펫 똥(+50)이 화면 끝에 있어도 숫자가 잘리지 않게 (떠오르는 끝자리까지 화면 안)
              try { Sound.coinDing ? Sound.coinDing(0) : Sound.cash(); setTimeout(() => { try { Sound.coinFinale ? Sound.coinFinale() : null; } catch (e) { /* 무시 */ } }, 160); } catch (e) { /* 무시 */ }
              window.__pooPicked = (window.__pooPicked || 0) + 1;
            }
            bagsHud();
            setTimeout(() => { el.remove(); bag.remove(); ui.remove(); if (S && S.my === my) run.resume(); }, 900);
            setTimeout(() => { UI.querySelectorAll('.wk-plus').forEach((x) => x.remove()); }, 1400);
          };
        }
        paint();
      };
      S.onPoo = (el, run) => pooUI(el, run, false);
      S.onFPoo = (el, run) => pooUI(el, run, true);
      const fp = readyFriend().then((f) => (!f || !mine(f) || (pend && Pet.fpooDone(walkId)) ? null : f)); FR.next = null;      // 산책 중 만날 친구 펫 (없으면 만남 없음)
      const imgs = [W2 ? W2.img : C.img, art.img].map((src) => { const im = new Image(); im.src = src; return im; });
      E.stage.classList.add('loading'); S.fwait = true;
      Promise.all([Promise.all(imgs.map((im) => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()))), Promise.race([fp.then((f) => { if (S && S.my === my) { S.friend = f; S.fwait = false; } }), new Promise((ok) => setTimeout(ok, 6000))])]).then(() => {
        if (!S || S.my !== my) return;
        if (!imgs[0].naturalWidth) { prep('Please try again.'); return; }      // 펫 그림을 못 받으면 멈춘 화면 대신 준비 화면으로
        const run = W2 ? walkNew(E, W2, imgs[0], lsh, col, id, my) : walkOld(E, C, col, id, my);
        E.stage.classList.remove('loading');
        const bgLayout = () => {
          const W = E.stage.clientWidth, H = E.stage.clientHeight, bh = H * WALK_CFG.bgZoom, bw = bh * art.size[0] / art.size[1];
          const feetY = bh * WALK_CFG.feet - (bh - H);                     // 공원 그림 위쪽을 조금 잘라 내고 길이 발밑에 오게
          E.bg.style.cssText = `width:${bw}px;height:${bh}px;top:${H - bh}px;background:url(${art.img}) 0 0/${bw}px ${bh}px no-repeat`;
          E.marks.style.cssText = `width:${bw}px;height:${H}px`;
          return { W, H, bw, bh, feetY };
        };
        run.layout(bgLayout()); L.on(window, 'resize', () => { if (S && S.my === my) run.layout(bgLayout()); });
        if (S.resumeHook) { const f = S.resumeHook; S.resumeHook = null; E.world.style.transform = `translate3d(${-S.x}px,0,0)`; f(); }      // 이어 하기: 똥 자리에서 다시
        if (WALK_CFG.music && AudioHub.cfg.bgmOn && !AudioHub.previewing) { try { AudioHub.preview(WALK_CFG.music); S.music = true; } catch (e) { /* 무시 */ } }      // 경쾌한 곡 (끝나면 원래 곡)
        S.t0 = S.last = performance.now();
        const tick = (now) => {
          if (!S || S.my !== my) return;
          raf = requestAnimationFrame(tick);
          let dt = now - S.last; S.last = now;
          if (document.hidden) return;                                        // 숨겨진 동안은 멈춤 (돌아와도 밀린 동작을 한꺼번에 하지 않음)
          dt = Math.min(dt, 80) * (window.__walkFast || 1);                    // 한 번에 너무 많이 가지 않게 (탭 전환 직후 등)
          if (run.step(dt) === 'home') { finish(); return; }
          E.world.style.transform = `translate3d(${-S.x}px,0,0)`;
        };
        raf = requestAnimationFrame(tick);
      });
      function finish() {
        cancelAnimationFrame(raf); raf = 0; const me = S; if (!me || me.my !== my) return;
        window.__walkSecs = Math.round((performance.now() - me.t0) / 100) / 10;      // 확인용: 실제 걸린 시간
        if (me.music) { me.music = false; setTimeout(() => music(false), 1200); }      // 도착하고 조금 뒤 원래 곡으로
        const r = Pet.walkDone(me.walkId, me.petId, me.leash);              // 목줄 1회 차감 + 애정도 +20 (같은 walkId는 한 번만)
        window.__walkDone = (window.__walkDone || 0) + (r.ok ? 1 : 0);
        /* 12.77.12: 끝 카드 = 애정도 아이콘 + 숫자만 (글씨·단추 없음) → 2초 뒤 저절로 홈으로. 숫자는 산책 보상(+20) 그대로 보여줌 */
        const WA = r.ok ? PET_CONFIG.walk.aff : 0, card = h('div', 'wk-done wk-done-n', `<span class="sh-aff wk-aff${r.ok ? '' : ' off'}" aria-label="Affection +${WA}">${UIC('aff')}<b>+${WA}</b></span>`);
        E.stage.appendChild(card); window.__walkLog = me.log;
        if (r.ok) { Sound.success && Sound.success(); }
        const myTok = tok; setTimeout(() => { if (tok === myTok && v && v.isConnected) leave(); }, 2000);
        S = null;
      }
    }
    /* ── 친구 펫 만남: 산책 중 등록된 친구 펫이 반대쪽에서 걸어옴 → 밝게 인사 → 갑자기 똥 → 내가 치우면 +20코인 ── */
    const FR = { next: null }, mine = (f) => !f.me || (typeof Cloud !== 'undefined' && !!Cloud.user && Cloud.user.id === f.me);      // mine: 그 친구를 찾았을 때의 계정이 지금도 로그인돼 있는지 (미리 찾아 둔 뒤 로그아웃하면 남의 친구가 나오던 것)
    async function friendPets() {
      if (Array.isArray(window.__walkFriends)) return window.__walkFriends;      // 확인용
      try {
        if (typeof Cloud === 'undefined' || typeof Friends === 'undefined' || !Cloud.on()) return [];
        for (let i = 0; i < 25 && !Cloud.user && localStorage.getItem('lp-cloud') === '1'; i++) await new Promise((ok) => setTimeout(ok, 200));      // 앱을 켠 직후: 로그인 확인이 끝나기를 기다림
        if (!Cloud.user) return [];
        const me = Cloud.user.id, rel = await Friends.load(true), ids = rel.filter((r) => r.rel === 'friend').map((r) => r.other), rows = ids.length ? await Cloud.boardOf(ids) : [];      // 산책마다 새로 확인: 목록을 기억해 두면 방금 친구가 됐거나 방금 집에 돌아온 펫을 못 만나고, 계정을 바꿔도 옛 목록이 남음
        return rows.filter((r) => r && r.pet && r.pet.breed && (!r.pet.st || r.pet.st === 'home')).map((r) => ({ id: r.user_id, nick: r.nick, pet: r.pet, me }));      // 밖에 나가 있는 펫은 산책 못 함 · me = 찾은 계정
      } catch (e) { return []; }
    }
    async function pickFriend() { const l = await friendPets(); return l.length ? l[Math.floor(Math.random() * l.length)] : null; }      // 누가 나올지 매번 랜덤
    const readyFriend = () => { if (FR.next) return FR.next; const drop = () => { if (FR.next === p) FR.next = null; return null; }, p = FR.next = pickFriend().then(async (f) => {      // 만날 친구 + 그림까지 받아 둠 · drop: 늦게 온 '없음'이 그 뒤에 새로 찾는 것을 지우지 않게
      if (!f) return drop();
      const art = friendArt(f.pet);
      if (art.W2) { const im = new Image(); im.src = art.W2.img; try { await im.decode(); } catch (e) { /* 무시 */ } if (im.naturalWidth) art.img = im; else art.W2 = null; }
      return Object.assign({}, f, { art });
    }).catch(drop); return p; };
    function friendArt(p) {      // 친구 펫의 산책 그림 (시트가 없으면 방 그림으로 대신)
      let id = 'maltese'; try { id = breedOf(p.breed); const k = p.k || ''; if (k && typeof Baby !== 'undefined' && Baby.has(id)) { const w = Baby.walk(id, k); if (w && w.img && w.ax) return { id, W2: w }; } else if (!k && typeof WALK2 !== 'undefined' && WALK2[id]) return { id, W2: WALK2[id] }; } catch (e) { /* 무시 */ }
      return { id, W2: null };
    }
    const MEET_AT = 0.78;      // 내 펫 똥 뒤 (걸은 거리 비율) 친구가 나타남
    function makeMeet(E, S, F, host) {
      const art = F.art || {}, W2 = art.W2, fid = art.id || breedOf(F.pet.breed), UI = E.root.querySelector('.wk-ui');
      const cv = document.createElement('canvas'); cv.className = 'wk-fcv'; cv.setAttribute('aria-hidden', 'true'); E.stage.insertBefore(cv, UI); const g = cv.getContext('2d');
      const cols = Object.values((WALK_ART.leash && WALK_ART.leash.color) || {}), fcol = cols.length ? cols[Math.floor(Math.random() * cols.length)] : '#F29E4C';
      const sheet = W2 ? (W2.baby ? art.img : WalkTint.get(W2.img, art.img, fcol)) : null;
      const hop = WALK2_ACT.hop, poopA = WALK2_ACT.poop, sum = (a) => a.reduce((x, f) => x + f[1], 0), HOP_MS = sum(hop), POOP_MS = sum(poopA), HI_MS = 450 + HOP_MS + 380;
      const at = (a, t) => { let c = 0; for (const f of a) { c += f[1]; if (t < c) return f[0]; } return a[a.length - 1][0]; };
      const m = { phase: 'in', t: 0, fx: 0, fx0: 0, dist: 0, k: 5, lane: 0, pooEl: null, cam: 0, hearts: 0, sh: 0 };
      const G = {}; let dom = null, tag = null;
      function lay() {
        const W = S.W, H = S.H, dpr = Math.min(3, window.devicePixelRatio || 1);
        G.W = W; G.H = H; G.feetY = host.feetY(); G.hF = roomPetH(fid, W);
        if (W2) { G.fs = G.hF / (W2.fh || 230); G.ps = W2.cell * G.fs; G.bw = W2.bw * G.fs; G.stepF = G.bw * WALK2_CFG.stride / 4; } else { G.ps = G.hF * 1.4; G.bw = G.hF * 1.05; G.stepF = host.step(); }
        G.ahead = W2 && W2.poo ? Math.max(G.ps * 0.08, Math.min(G.ps * 0.5, G.bw / 2 + (W2.poo[2] - W2.ax[17]) * G.fs + 10)) : G.bw * 0.35;      // 똥이 몸에 가리지 않게 몇 걸음 다가옴 (내 펫 똥과 같은 방식, 거울 방향)
        G.dx = 0.5 * (host.bw() + G.bw) * 1.0 + G.ahead;      // 내 펫에서 친구까지: 코가 닿을 듯한 거리 + 다가올 걸음
        const ext = Math.max(G.bw * 0.5, W2 && W2.poo ? (W2.poo[2] - W2.ax[17]) * G.fs : 0);      // 친구 가운데에서 오른쪽 끝(똥 포함)까지
        const base = host.base ? host.base() : host.X();
        G.T = host.shift ? Math.max(0, Math.min(W * 0.4, base - host.bw() * 0.5 - 4, base + G.dx + ext + 26 - W)) : 0;      // 친구와 똥이 화면 안에 들어오게 내 펫이 왼쪽으로 비켜 줄 만큼
        G.xm = base - G.T + G.dx;      // 만나는 자리 (화면 좌표)
        cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
        if (m.phase === 'in' && m.t === 0) { m.fx = W + G.ps * 0.55; m.fx0 = m.fx; }
        if (!W2 && !dom) {
          dom = document.createElement('div'); dom.className = 'wk-fdom'; dom.setAttribute('aria-hidden', 'true');
          try { dom.innerHTML = Rank.roomPet(F.pet, 0.87); } catch (e) { dom.innerHTML = ''; }
          E.stage.insertBefore(dom, UI);
        }
        if (dom) { dom.style.height = G.hF * 1.25 + 'px'; dom.style.width = G.ps + 'px'; }
        if (!tag) { tag = document.createElement('span'); tag.className = 'wk-ftag'; tag.textContent = String(F.pet.name || F.nick || '').slice(0, 14); UI.appendChild(tag); }
      }
      function hearts() {
        const x = (host.X() + m.fx) / 2, y = G.feetY - G.hF * 1.05;
        for (let i = 0; i < 3; i++) { const e = document.createElement('i'); e.className = 'wk-hrt2'; e.innerHTML = IC.love; e.style.left = (x + (i - 1) * G.hF * 0.28) + 'px'; e.style.top = (y - (i % 2) * 14) + 'px'; e.style.animationDelay = (i * 120) + 'ms'; UI.appendChild(e); setTimeout(() => e.remove(), 1500); }
        try { if (typeof Voice !== 'undefined') { Sound.unlock && Sound.unlock(); Voice.bark(Pet.S.dog.breed); setTimeout(() => { try { Voice.bark(F.pet.breed); } catch (e) { /* 무시 */ } }, 260); } } catch (e) { /* 무시 */ }
      }
      function markPoo() {      // 똥은 친구 펫 자리(공원 좌표)에 남음
        let el;
        if (W2 && W2.poo) {
          const b = W2.poo, fs = G.fs, o = place(17), w = (b[2] - b[0]) * fs, hh = (b[3] - b[1]) * fs, dpr = Math.min(3, window.devicePixelRatio || 1);
          el = document.createElement('canvas'); el.width = Math.max(1, Math.round(w * dpr)); el.height = Math.max(1, Math.round(hh * dpr)); el.className = 'wk-poo';
          const c2 = el.getContext('2d'); c2.translate(el.width, 0); c2.scale(-1, 1);
          c2.drawImage(sheet, W2.m + (17 % 6) * W2.cell + b[0], W2.m + Math.floor(17 / 6) * W2.cell + b[1], b[2] - b[0], b[3] - b[1], 0, 0, el.width, el.height);
          el.style.cssText = `left:${S.x + o.x + G.ps - b[2] * fs}px;top:${o.y + b[1] * fs}px;width:${w}px;height:${hh}px`;
        } else {
          const w = G.hF * 0.2; el = document.createElement('i'); el.className = 'wk-poo svg'; el.innerHTML = POO_SVG;
          el.style.cssText = `left:${S.x + m.fx + G.bw * 0.5 - w * 0.3}px;top:${G.feetY - w * 0.8}px;width:${w}px;height:${w * 0.8}px`;
        }
        E.marks.appendChild(el); return el;
      }
      const place = (k) => ({ x: m.fx - (G.ps - W2.ax[k] * G.fs), y: G.feetY + m.lane - W2.gy[Math.floor(k / 6)] * G.fs });      // 칸 k를 그릴 자리 (몸통 가운데 = m.fx, 거울 방향)
      function leadF(k, o) {      // 친구 펫의 짧은 줄 끝 → 화면 오른쪽 위 밖의 손잡이
        const t = W2.tip && W2.tip[k]; if (!t) return;
        const fs = G.fs, tx = o.x + G.ps - t[0] * fs, ty = o.y + t[1] * fs, ux = -t[2], uy = t[3], w = Math.max(2, t[4] * fs * 0.95), hx = G.W * 1.06, hy = G.H * 0.16, dist = Math.hypot(hx - tx, hy - ty);
        const l1 = Math.min(G.H * 0.1, dist * 0.32), p1 = [tx + ux * l1, ty + uy * l1], p2 = [hx + (tx - hx) * 0.45, hy + (ty - hy) * 0.5 + Math.min(G.H * 0.07, dist * 0.12)];
        g.save(); g.lineCap = 'round'; g.strokeStyle = fcol; g.lineWidth = w; g.beginPath(); g.moveTo(tx - ux * w * 0.9, ty - uy * w * 0.9); g.lineTo(tx, ty); g.bezierCurveTo(p1[0], p1[1], p2[0], p2[1], hx, hy); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = Math.max(1, w * 0.26); g.beginPath(); g.moveTo(tx + ux * w * 0.6, ty + uy * w * 0.6); g.bezierCurveTo(p1[0], p1[1], p2[0], p2[1], hx, hy); g.stroke(); g.restore();
      }
      function draw(pose) {
        g.clearRect(0, 0, G.W, G.H);
        const top = G.feetY + m.lane - G.hF * 1.18;
        if (tag) { tag.style.left = m.fx + 'px'; tag.style.top = top + 'px'; tag.style.opacity = m.phase === 'in' && m.fx > G.W ? 0 : (m.phase === 'leave' ? 0 : 1); }
        if (W2) {
          const k = pose, o = place(k), CELL = W2.cell, sx = W2.m + (k % 6) * CELL, sy = W2.m + Math.floor(k / 6) * CELL;
          const over = W2.tip && W2.tip[k] && W2.tip[k][5] < 0; if (!over) leadF(k, o);
          g.save(); g.translate(o.x + G.ps, o.y); g.scale(-1, 1); g.drawImage(sheet, sx, sy, CELL, CELL, 0, 0, G.ps, G.ps); g.restore();
          if (over) leadF(k, o);
        } else if (dom) {
          const bob = pose === 'walk' ? Math.abs(Math.sin(m.dist / Math.max(1, G.stepF) * Math.PI / 2)) * G.hF * 0.04 : pose === 'hop' ? Math.abs(Math.sin((m.t - 450) / HOP_MS * Math.PI * 2)) * G.hF * 0.16 : 0;
          dom.style.left = (m.fx - G.ps / 2) + 'px'; dom.style.top = (G.feetY + m.lane - G.hF * 1.25 - bob) + 'px'; dom.style.transform = 'scaleX(-1)';
        }
      }
      function step(dt) {
        const sp = host.speed(), vf = sp * 0.8, out = { mode: 'still', cam: 0, hop: -1, done: false };
        m.t += dt;
        const walkK = () => 1 + (Math.floor(m.dist / G.stepF) % 4);
        let pose = 5;
        if (m.phase === 'in') {
          const rel = (sp + vf) * dt / 1000, mv = Math.min(rel, Math.max(0, m.fx - G.xm)), r = rel > 0 ? mv / rel : 0;
          m.fx -= mv; m.dist += vf * dt / 1000 * r; out.mode = 'walk'; out.cam = sp * dt / 1000 * r; pose = W2 ? walkK() : 'walk';
          if (m.fx - G.xm <= 0.5) { m.phase = 'hi'; m.t = 0; m.hearts = 0; out.mode = 'still'; out.cam = 0; pose = W2 ? 5 : 'still'; }
        } else if (m.phase === 'hi') {
          const u = m.t - 450;
          if (!m.hearts && m.t > 150) { m.hearts = 1; hearts(); }
          if (u >= 0 && u < HOP_MS) { out.mode = 'hop'; out.hop = u; pose = W2 ? at(hop, u) : 'hop'; } else { out.mode = 'still'; pose = W2 ? 5 : 'still'; }
          if (m.t >= HI_MS) { m.phase = 'poop'; m.t = 0; }
        } else if (m.phase === 'poop') {
          out.mode = 'still'; pose = W2 ? at(poopA, m.t) : 'poop';
          if (m.t >= POOP_MS) { m.pooEl = markPoo(); m.phase = 'ahead'; m.t = 0; m.left = G.ahead; }
        } else if (m.phase === 'ahead') {
          const mv = Math.min(m.left, sp * 0.8 * dt / 1000); m.fx -= mv; m.left -= mv; m.dist += mv; out.mode = 'still'; pose = W2 ? walkK() : 'walk';
          if (m.left <= 0.01) { m.phase = 'wait'; m.t = 0; if (S.onFPoo) S.onFPoo(m.pooEl, { resume: () => { if (m.phase === 'wait') { m.phase = 'bye'; m.t = 0; m.hearts = 0; } } }); }
        } else if (m.phase === 'wait') {
          out.mode = 'still'; pose = W2 ? 5 : 'still';
        } else if (m.phase === 'bye') {
          const u = m.t;
          if (!m.hearts && u > 80) { m.hearts = 1; hearts(); }
          if (u < HOP_MS) { out.mode = 'hop'; out.hop = u; pose = W2 ? at(hop, u) : 'hop'; } else { m.phase = 'leave'; m.t = 0; m.lane = 0; pose = W2 ? 5 : 'still'; }
        } else if (m.phase === 'leave') {      // 서로 반대 방향으로 지나가며 계속 감 (친구는 조금 앞길로)
          m.lane = Math.min(G.H * 0.03, m.lane + G.H * 0.03 * dt / 350);
          const mv = (sp + vf) * dt / 1000; m.fx -= mv; m.dist += vf * dt / 1000; out.mode = 'walk'; out.cam = sp * dt / 1000; pose = W2 ? walkK() : 'walk';
          if (m.fx < -G.ps * 0.7) out.done = true;
        }
        if (host.shift) {      // 내 펫이 왼쪽으로 부드럽게 비켜 서 있다가 친구가 지나가면 제자리로
          const ease = (x) => x * x * (3 - 2 * x);
          if (m.phase === 'in') m.sh = G.T * ease(Math.max(0, Math.min(1, (m.fx0 - m.fx) / Math.max(1, m.fx0 - G.xm))));
          else if (m.phase === 'leave') m.sh = Math.max(0, m.sh - G.T * dt / 800);
          else m.sh = G.T;
          host.shift(m.sh);
        }
        m.cam += out.cam; draw(pose);
        S.phase = 'meet-' + m.phase;
        return out;
      }
      function destroy() { if (host.shift) host.shift(0); cv.remove(); if (dom) dom.remove(); if (tag) tag.remove(); }
      lay();
      return { lay, step, destroy, get phase() { return m.phase; }, get cam() { return m.cam; }, state: () => ({ phase: m.phase, fx: Math.round(m.fx), xm: Math.round(G.xm || 0), t: Math.round(m.t), sheet: !!W2, name: F.pet.name }) };
    }
    /* ── 새 시트 산책 (15마리) ── */
    function walkNew(E, W2, img, lsh, col, id, my) {
      const cv = E.root.querySelector('.wk-cv'), g = cv.getContext('2d'), B = BREEDS[id] || {};
      const sheet = W2.baby ? img : WalkTint.get(W2.img, img, col), CELL = W2.cell, M = W2.m;      // 아기 그림엔 그려진 줄이 없어 색 바꾸기 안 함
      const kit = !W2.baby && typeof PetAcc !== 'undefined' ? PetAcc.walkKit(id, Pet.accOf()) : null;
      const order = S.pend && S.pend.order ? S.pend.order : ['sniff', 'hop', 'spin'].map((k) => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);      // 풍부화 행동: 셋 다 한 번씩, 순서는 매번 다르게 (이어 하기는 같은 순서)
      S.order = order;
      let meetOn = (!!S.friend || !!S.fwait) && !(S.pend && Pet.fpooDone(S.walkId));      // 친구 펫을 만나는 산책 (내 펫 똥 뒤에) · fwait = 친구를 아직 찾는 중(느린 망): 만나는 자리에 닿기 전에 찾으면 만남
      let MT = null; S.meet = () => (MT ? MT.state() : null);
      const mkMeet = () => makeMeet(E, S, S.friend, { X: () => S.X, base: () => S.X0, shift: (v) => { S.sh = v; S.X = S.X0 - v; }, bw: () => W2.bw * S.s, feetY: () => S.feetY, speed: () => S.speed, step: () => S.step });
      const plan = [['stand'], ['walk', 0.17], [order[0]], ['walk', WALK2_CFG.pee], ['pee'], ['walk', 0.52], [order[1]], ['walk', WALK2_CFG.poo], ['poop']].concat(meetOn ? [['walk', MEET_AT], ['meet']] : [], [['walk', 0.86], [order[2]], ['walk', 1], ['happy']]);
      const actMs = plan.reduce((a, p) => a + (p[0] === 'walk' || p[0] === 'meet' ? 0 : WALK2_ACT[p[0]].reduce((x, f) => x + f[1], 0)), 0);
      const hopK = (t) => { let c = 0; for (const f of WALK2_ACT.hop) { c += f[1]; if (t < c) return f[0]; } return 29; };
      const walkSecs = Math.max(2.5, WALK2_CFG.secs - actMs / 1000);        // 걷기 구간 전체 시간 (행동을 뺀 나머지)
      const Q = { seg: 0, t: 0, dist: 0, k: 0, p2: null, w: 0 };
      S.log = []; S.plan = plan.map((p) => p[0]);
      function layout(bg) {
        const dpr = Math.min(3, window.devicePixelRatio || 1);
        const s = roomPetH(id, bg.W) / (W2.fh || 230), ps = CELL * s;      // 같은 펫은 모든 칸이 같은 크기 (방에서와 같은 몸 높이)
        const step = W2.bw * s * WALK2_CFG.stride / 4, speed = step / WALK2_CFG.ms * 1000;      // 걸음 한 칸마다 바닥이 가는 거리 = 속도 × 한 칸 시간
        const room = Math.max(60, bg.bw - bg.W - (meetOn ? speed * 3.4 : 0)), travel = Math.min(room, speed * walkSecs);      // 친구를 만나는 동안 더 가는 만큼 길을 남겨 둠
        if (S.from == null) S.from = Math.random();
        const keep = S.travel > 1 ? (S.x - S.x0) / S.travel : (S.resumeP || 0), x0 = S.from * Math.max(0, room - travel);
        Object.assign(S, bg, { s, ps, step, speed, travel, x0, x: x0 + keep * travel, X0: bg.W * WALK2_CFG.cx, X: bg.W * WALK2_CFG.cx - (S.sh || 0) });
        if (meetOn && S.friend) { if (!MT) MT = mkMeet(); else MT.lay(); }
        cv.width = Math.round(bg.W * dpr); cv.height = Math.round(bg.H * dpr); cv.style.width = bg.W + 'px'; cv.style.height = bg.H + 'px';
        g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
        Q.p2 = null; draw(0);
      }
      const at = (k) => { const r = Math.floor(k / 6); return { x: S.X - W2.ax[k] * S.s, y: S.feetY - W2.gy[r] * S.s }; };      // 칸 k를 그릴 자리: 몸통 가운데 = 화면 기준선, 그 줄의 바닥선 = 공원 길
      function lead(k, o, dt) {                                            // 그림 속 짧은 줄 끝 → 화면 왼쪽 위 밖의 손잡이 (조금 늘어진 곡선, 펫 아래 층)
        const t = W2.tip[k]; if (!t) return;
        const s = S.s, tx = o.x + t[0] * s, ty = o.y + t[1] * s, ux = t[2], uy = t[3], w = Math.max(2, t[4] * s * 0.95);
        const hx = -S.W * 0.06, hy = S.H * 0.16, dist = Math.hypot(tx - hx, ty - hy);
        const face = ((hx - tx) * ux + (hy - ty) * uy) / Math.max(1, dist);      // 줄 끝이 손잡이 쪽을 보면 1, 반대쪽(빙글 돌 때)이면 -1
        const l1 = Math.min(S.H * (0.05 + 0.11 * (face + 1) / 2), dist * 0.32), p1 = [tx + ux * l1, ty + uy * l1];      // 그림 속 줄과 같은 방향으로 이어서 꺾이지 않게 (반대쪽이면 짧게 돌아 큰 고리가 생기지 않게)
        const back = Math.max(0, -face), sagY = hy + (ty - hy) * 0.5 + Math.min(S.H * 0.07, dist * 0.12);      // 가운데가 살짝 처지게 (느슨한 줄)
        const p2t = [hx + (tx - hx) * (0.42 + 0.25 * back), sagY * (1 - back) + (Math.min(ty, hy) - S.H * 0.04) * back];      // 빙글 돌아 반대쪽을 볼 때: 머리 위로 둥글게 넘어가게 (갈고리처럼 꺾이지 않게)
        if (!Q.p2) Q.p2 = p2t.slice(); else { const a = Math.min(1, dt / 160); Q.p2[0] += (p2t[0] - Q.p2[0]) * a; Q.p2[1] += (p2t[1] - Q.p2[1]) * a; }      // 가운데는 부드럽게 따라옴
        g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = w;
        g.beginPath(); g.moveTo(tx - ux * w * 0.9, ty - uy * w * 0.9); g.lineTo(tx, ty); g.bezierCurveTo(p1[0], p1[1], Q.p2[0], Q.p2[1], hx, hy); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = Math.max(1, w * 0.26);
        g.beginPath(); g.moveTo(tx + ux * w * 0.6, ty + uy * w * 0.6); g.bezierCurveTo(p1[0], p1[1], Q.p2[0], Q.p2[1], hx, hy); g.stroke(); g.restore();
        Q.lead = { tx, ty, w, hx, hy };
      }
      function draw(dt) {
        const k = Q.k, o = at(k), sx = M + (k % 6) * CELL, sy = M + Math.floor(k / 6) * CELL;
        g.clearRect(0, 0, S.W, S.H);
        const over = W2.tip[k] && W2.tip[k][5] < 0;                       // 줄 끝이 등 위에 그려진 칸(뒤돌아선 판다)만 줄을 몸 앞에
        if (!over) lead(k, o, dt);                                        // 리드줄을 먼저 (빙글 돌 때 머리·몸 뒤로 지나가게)
        g.drawImage(sheet, sx, sy, CELL, CELL, o.x, o.y, S.ps, S.ps);
        if (over) lead(k, o, dt);
        if (kit) kit.draw(g, k, o.x, o.y, S.s);                          // 156단계: 강아지 액세서리
        S.fi = k;
      }
      function mark(kind, k) {                                             // 배변 흔적: 그림 속 마지막 자리 그대로 공원 좌표에 남김 (펫을 따라가지 않음)
        const o = at(k), s = S.s;
        if (kind === 'poop' && !W2.poo) { const w = S.ps * 0.12, el = h('i', 'wk-poo svg'); el.style.cssText = `left:${S.x + o.x + S.ps * 0.25 - w / 2}px;top:${S.feetY - w * 0.8}px;width:${w}px;height:${w * 0.8}px`; el.innerHTML = POO_SVG; E.marks.appendChild(el); return el; }
        if (kind === 'poop' && W2.poo) {
          const b = W2.poo, w = (b[2] - b[0]) * s, hh = (b[3] - b[1]) * s, el = document.createElement('canvas'), dpr = Math.min(3, window.devicePixelRatio || 1);
          el.width = Math.max(1, Math.round(w * dpr)); el.height = Math.max(1, Math.round(hh * dpr)); el.className = 'wk-poo';
          el.getContext('2d').drawImage(sheet, M + (k % 6) * CELL + b[0], M + Math.floor(k / 6) * CELL + b[1], b[2] - b[0], b[3] - b[1], 0, 0, el.width, el.height);
          el.style.cssText = `left:${S.x + o.x + b[0] * s}px;top:${o.y + b[1] * s}px;width:${w}px;height:${hh}px`;
          E.marks.appendChild(el); return el;
        } else if (kind === 'pee' && W2.pee) {
          const w = W2.bw * s * 0.24, el = h('i', 'wk-pee');
          el.style.cssText = `left:${S.x + o.x + W2.pee[0] * s - w / 2}px;top:${S.feetY - w * 0.14}px;width:${w}px;height:${w * 0.28}px`;
          E.marks.appendChild(el);
        }
      }
      function next() {
        const done = plan[Q.seg]; S.log.push(done[0]);
        if (done[0] === 'pee') mark('pee', 21);                            // 그림 속 효과가 끝난 뒤에만 남김 (겹쳐 그리지 않음)
        if (done[0] === 'poop') pooStart();      // 153단계: 똥이 남고 펫은 몇 걸음 앞에서 기다림
        Q.seg++; Q.t = 0;
        return Q.seg >= plan.length;
      }
      function step(dt) {
        if (Q.hold != null) { Q.k = Q.hold; draw(dt); return ''; }      // 확인용: 한 칸에 멈춰 보기
        if (Q.wait) {
          if (Q.ahead > 0) {                                               // 똥이 몸에 가리지 않게 몇 걸음 앞으로
            const mv = Math.min(Q.ahead, S.speed * dt / 1000); S.x += mv; Q.ahead -= mv; Q.dist += mv; Q.k = 1 + (Math.floor(Q.dist / S.step) % 4); S.phase = 'poo-step';
            if (Q.ahead <= 0.01) { Q.ahead = 0; S.phase = 'poo-wait'; if (S.onPoo) S.onPoo(Q.pooEl, api); }
          } else { S.phase = 'poo-wait'; Q.k = 5; }                         // 웃으며 주인을 보고 기다림
          draw(dt); return '';
        }
        const p = plan[Q.seg]; if (!p) return 'home';
        S.phase = p[0];
        if (p[0] === 'meet') {      // 친구 펫 만남: 걸어옴 → 인사 → 똥 → 치우면 헤어짐 (진행은 M이 정함)
          if (!MT && meetOn && S.friend) MT = mkMeet();      // 산책을 시작한 뒤에 찾은 친구 (친구 찾기가 6초를 넘긴 느린 망)
          if (!MT) { meetOn = false; if (next()) return 'home'; return ''; }      // 만나는 자리까지 못 찾으면 이번 산책은 만남 없이
          const r = MT.step(dt);
          if (r.cam) { S.x += r.cam; S.x0 += r.cam; Q.dist += r.cam; Q.k = 1 + (Math.floor(Q.dist / S.step) % 4); } else if (r.mode === 'hop') Q.k = hopK(r.hop); else Q.k = 5;
          if (r.done) { MT.destroy(); MT = null; meetOn = false; if (next()) { draw(dt); return 'home'; } }
          draw(dt); return '';
        }
        if (p[0] === 'walk') {
          const goal = S.x0 + p[1] * S.travel, nx = Math.min(goal, S.x + S.speed * dt / 1000);
          Q.dist += nx - S.x; S.x = nx;
          Q.k = 1 + (Math.floor(Q.dist / S.step) % 4);                     // 걸은 거리만큼 걸음 그림이 바뀜 (미끄러지지 않게)
          if (S.x >= goal - 0.01) { if (next()) return 'home'; }
        } else {                                                          // 행동 중에는 배경이 멈춤 (깡충 뛰어도 땅은 그대로)
          const fr = WALK2_ACT[p[0]]; Q.t += dt;
          let acc = 0, i = 0; for (; i < fr.length; i++) { acc += fr[i][1]; if (Q.t < acc) break; }
          if (i >= fr.length) { Q.k = fr[fr.length - 1][0]; if (next()) { draw(dt); return 'home'; } }
          else Q.k = fr[i][0];
        }
        draw(dt);
        return '';
      }
      function pooStart() {
        Q.pooEl = mark('poop', 17); if (S.onPooAt) S.onPooAt(S.travel > 1 ? (S.x - S.x0) / S.travel : 0); Q.wait = true; S.phase = 'poo-step';
        const el = Q.pooEl, right = el ? parseFloat(el.style.left) + el.offsetWidth - S.x : S.X, rear = S.X - W2.bw * S.s * 0.5;      // 똥 오른쪽 끝이 엉덩이 바로 뒤에 오도록 그만큼만 앞으로
        Q.ahead = Math.max(S.ps * 0.08, Math.min(S.ps * 0.5, right - rear + 10));
      }
      const api = { layout, step, resume() { Q.wait = false; } };
      /* 이어 하기: 똥 싼 자리부터 (아직 안 주웠으면 똥이 다시 놓이고 같은 몇 걸음 → 기다림) */
      if (S.pend) { const i = plan.findIndex((p) => p[0] === 'poop'); Q.seg = i + 1; S.log = plan.slice(0, i + 1).map((p) => p[0]); S.resumeHook = () => { if (!S.pend.picked) pooStart(); }; }
      window.__walkHold = (k) => { Q.hold = k; Q.p2 = null; };      // 확인용 (null이면 다시 진행)
      window.__walkLead = () => Object.assign({ k: Q.k, phase: S && S.phase, seg: Q.seg, plan: S && S.plan, s: S && S.s, X: S && S.X, feetY: S && S.feetY }, Q.lead || {});      // 확인용
      return api;
    }
    /* ── 이전 걷기 그림 (치와와·기린·나무늘보): 걷기 → 소변 → 걷기 → 대변 → 걷기, 같은 10초 ── */
    function walkOld(E, C, col, id, my) {
      E.pet = E.root.querySelector('.wk-pet'); E.line = E.root.querySelector('.wk-line'); E.line2 = E.root.querySelector('.wk-line2'); E.lead = E.root.querySelector('.wk-lead'); E.collar = E.root.querySelector('.wk-collar');
      const B = BREEDS[id] || {}, cells = C.cols, rows = C.rows, mb = (PET_MANIFEST.pets[id] || {}).box, FY = mb ? mb[3] : 474;      // FY: 512 공간에서 발 높이
      let MT = null; S.meet = () => (MT ? MT.state() : null);
      const mkMeet = () => makeMeet(E, S, S.friend, { X: () => S.W * 0.5, bw: () => S.ps * 0.55, feetY: () => S.feetY, speed: () => S.speed, step: () => S.step });
      Object.assign(S, { C, ev: null, done: { pee: !!S.pend, poo: !!S.pend, meet: (!S.friend && !S.fwait) || !!(S.pend && Pet.fpooDone(S.walkId)) } }); S.log = S.pend ? ['pee', 'poo'] : [];      // fwait = 친구를 아직 찾는 중: 만나는 자리 전에 찾으면 만남 (시트 산책과 같게)
      function layout(bg) {
        const ps = roomPetH(id, bg.W) / (mb ? (mb[3] - mb[1]) / 512 : 0.7);      // 방에서와 같은 몸 높이
        const step = ps * WALK_CFG.stride / C.seq.wk.length, ms = WALK_CFG.ms, speed = step / ms * 1000, room = Math.max(60, bg.bw - bg.W - (S.done.meet ? 0 : speed * 3.4));
        const walkS = Math.max(1.5, WALK_CFG.secs - 2 * WALK_CFG.evMs / 1000), travel = Math.min(room, speed * walkS);
        if (S.from == null) S.from = Math.random();
        const keep = S.travel > 1 ? (S.x - S.x0) / S.travel : (S.resumeP || 0), x0 = S.from * Math.max(0, room - travel);
        Object.assign(S, bg, { ps, travel, step, ms, speed, x0, x: x0 + keep * travel });
        if (!S.done.meet && S.friend) { if (!MT) MT = mkMeet(); else MT.lay(); }
        E.pet.style.cssText = `width:${ps}px;height:${ps}px;left:${bg.W * 0.5 - ps * 0.5}px;top:${bg.feetY - ps * (FY / 512)}px;background-image:url(${C.img});background-size:${cells * 100}% ${rows * 100}%`;
        E.lead.setAttribute('viewBox', `0 0 ${bg.W} ${bg.H}`); E.collar.setAttribute('viewBox', `0 0 ${bg.W} ${bg.H}`); S.fi = -1;
        if (!E.pacc && typeof PetAcc !== 'undefined' && PetAcc.has(id)) { E.pet.insertAdjacentHTML('beforeend', PetAcc.layer(id, [0, 0, 512, 512], Pet.accOf())); E.pacc = E.pet.querySelector('.pa-l'); }      // 156단계
      }
      function frameOf(kind, i) { const q = C.seq[kind]; return q[Math.max(0, Math.min(q.length - 1, i))]; }
      function show(kind, i) {
        const f = frameOf(kind, i); if (f === S.fi) return; S.fi = f;
        if (E.pacc) PetAcc.pose(E.pacc, id, { f });
        E.pet.style.backgroundPosition = `${(f % cells) / Math.max(1, cells - 1) * 100}% ${Math.floor(f / cells) / Math.max(1, rows - 1) * 100}%`;
        const all = C.seq.wk.concat(C.seq.wpee, C.seq.wpoo), nk = (C.wneck || [])[all.indexOf(f)] || [300, 220];
        const px = S.W * 0.5 - S.ps * 0.5 + nk[0] / 512 * S.ps, py = S.feetY - S.ps * (FY / 512) + nk[1] / 512 * S.ps, rx = S.ps * 0.028, ry = S.ps * 0.085, sw = Math.max(3, S.ps * 0.024);
        const band = E.collar.querySelector('.wk-band'); band.setAttribute('cx', px); band.setAttribute('cy', py); band.setAttribute('rx', rx); band.setAttribute('ry', ry); band.setAttribute('stroke-width', sw); band.setAttribute('transform', `rotate(-30 ${px} ${py})`);
        const tag = E.collar.querySelector('.wk-tag'); tag.setAttribute('cx', px + ry * 0.5); tag.setAttribute('cy', py + ry * 0.866 + sw * 0.9); tag.setAttribute('r', sw * 0.95); tag.setAttribute('stroke-width', sw * 0.25);
        const ax = px - ry * 0.5, ay = py - ry * 0.866, ring = E.collar.querySelector('.wk-ring'); ring.setAttribute('cx', ax); ring.setAttribute('cy', ay); ring.setAttribute('r', sw * 0.7); ring.setAttribute('stroke-width', sw * 0.35);
        const hx = -14, hy = S.H * 0.16, sag = Math.min(S.H * 0.08, (ax - hx) * 0.18), cx = ax * 0.45, cy = (ay + hy) / 2 + sag;
        const d = `M${ax} ${ay} Q${cx} ${cy} ${hx} ${hy}`; E.line.setAttribute('d', d); E.line2.setAttribute('d', d);
        E.line.setAttribute('stroke-width', sw * 1.05); E.line2.setAttribute('stroke-width', Math.max(1, sw * 0.28));
      }
      function mark(kind) {
        const ox = S.x + S.W * 0.5 - S.ps * 0.5, oy = S.feetY - S.ps * (FY / 512), k = S.ps / 512;
        if (kind === 'poo' && C.wpooAt) {
          const b = C.wpooAt, f = C.seq.wpoo[C.seq.wpoo.length - 1], el = h('i', 'wk-poo');
          el.style.cssText = `left:${ox + b[0] * k}px;top:${oy + b[1] * k}px;width:${(b[2] - b[0]) * k}px;height:${(b[3] - b[1]) * k}px;background:url(${C.img}) ${-((f % cells) * S.ps + b[0] * k)}px ${-(Math.floor(f / cells) * S.ps + b[1] * k)}px/${cells * S.ps}px ${rows * S.ps}px no-repeat`;
          E.marks.appendChild(el); return el;
        } else {
          const el = h('i', kind === 'poo' ? 'wk-poo svg' : 'wk-pee'); const w = S.ps * (kind === 'poo' ? 0.1 : 0.2);
          el.style.cssText = `left:${ox + S.ps * 0.22 - w / 2}px;top:${S.feetY - w * (kind === 'poo' ? 0.8 : 0.18)}px;width:${w}px;height:${kind === 'poo' ? w * 0.8 : w * 0.28}px`;
          if (kind === 'poo') el.innerHTML = POO_SVG;
          E.marks.appendChild(el); return el;
        }
      }
      function step(dt) {
        if (S.phase === 'walk') {
          S.x = Math.min(S.x0 + S.travel, S.x + S.speed * dt / 1000);
          const p = (S.x - S.x0) / S.travel;
          for (const kind of ['pee', 'poo']) {
            if (!S.done[kind] && p >= WALK_CFG[kind]) { S.done[kind] = true; S.phase = kind; S.ev = 0; S.log.push(kind); break; }
          }
          if (!MT && !S.done.meet && S.friend) MT = mkMeet();      // 산책을 시작한 뒤에 찾은 친구
          if (S.phase === 'walk' && !S.done.meet && S.done.poo && p >= MEET_AT) { if (MT) { S.phase = 'meet'; S.log.push('meet'); } else S.done.meet = true; }      // 친구 펫 만남
          if (S.phase === 'walk') { show('wk', Math.floor(S.x / S.step) % C.seq.wk.length); if (p >= 0.9999) { S.phase = 'home'; return 'home'; } }
        } else if (S.phase === 'pee' || S.phase === 'poo') {             // 배변: 배경 멈춤, 그림만 차례로
          S.ev += dt; const q = C.seq[S.phase === 'pee' ? 'wpee' : 'wpoo'], i = Math.min(q.length - 1, Math.floor(S.ev / (WALK_CFG.evMs / q.length)));
          show(S.phase === 'pee' ? 'wpee' : 'wpoo', i);
          if (S.ev >= WALK_CFG.evMs) { if (S.phase === 'poo') pooStart(); else { mark(S.phase); S.phase = 'walk'; } }      // 153단계: 똥이면 몇 걸음 앞에서 기다림
        } else if (S.phase === 'poo-step') {
          const mv = Math.min(S.ahead, S.speed * dt / 1000); S.x += mv; S.ahead -= mv; show('wk', Math.floor(S.x / S.step) % C.seq.wk.length);
          if (S.ahead <= 0.01) { S.phase = 'poo-wait'; if (S.onPoo) S.onPoo(S.pooEl, api); }
        } else if (S.phase === 'poo-wait') show('wk', 0);
        else if (String(S.phase).indexOf('meet') === 0 && MT) {
          const r = MT.step(dt);
          if (r.cam) { S.x += r.cam; S.x0 += r.cam; show('wk', Math.floor(S.x / S.step) % C.seq.wk.length); } else show('wk', 0);
          if (r.done) { MT.destroy(); MT = null; S.done.meet = true; S.phase = 'walk'; }
        }
        return '';
      }
      function pooStart() { S.pooEl = mark('poo'); if (S.onPooAt) S.onPooAt(S.travel > 1 ? (S.x - S.x0) / S.travel : 0); S.ahead = S.ps * 0.22; S.phase = 'poo-step'; }
      const api = { layout, step, resume() { if (S && S.phase === 'poo-wait') S.phase = 'walk'; } };
      if (S.pend) S.resumeHook = () => { if (!S.pend.picked) pooStart(); };
      return api;
    }
    function unmount() { stop(); if (L) L.end(); v = null; }
    window.__walkState = () => (S ? { walkId: S.walkId, phase: S.phase, x: Math.round(S.x), travel: Math.round(S.travel || 0), x0: Math.round(S.x0 || 0), speed: Math.round(S.speed || 0), music: !!S.music, marks: v ? v.querySelectorAll('.wk-marks > *').length : 0, fi: S.fi, log: (S.log || []).slice() } : null);      // 확인용
    return { id: 'walk', mount, unmount };
  })();
