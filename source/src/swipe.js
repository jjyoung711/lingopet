  /* ═════════ 단어 넘기기: 위로 넘기며 단어와 발음 익히기 (틱톡처럼 한 장씩) ═════════ */
  const SWIPE_CONFIG = {
    durMs: 250, minDurMs: 170, maxDurMs: 280,   // 카드 전환 시간
    distFrac: 0.2,                              // 화면 높이의 20% 넘게 끌면 다음 카드
    flickV: 0.32,                               // 이 속도(px/ms)보다 빠르게 튕기면 짧아도 다음 카드
    dragStartPx: 8,                             // 이만큼 움직여야 끌기로 봄 (그 전에는 버튼 누르기)
    wheelStep: 28, wheelLockMs: 420,            // 마우스 휠: 한 번에 한 장
    speakDelayMs: 70,                           // 멈춘 뒤 새 발음을 시작하기까지 (브라우저가 취소를 끝낼 시간)
    blockedAfterMs: 1800,                       // 이 시간 안에 소리가 시작되지 않으면 'Tap to play'
  };

  /* 하나의 공통 오디오 관리자 — 카드마다 플레이어를 만들지 않음.
     play()마다 요청 번호를 새로 받고, 번호가 바뀐 지난 요청은 시작·끝·오류 모두 무시 */
  const SwipeVoice = (() => {
    let req = 0, t1 = 0, live = false;
    const log = [];                                       // 확인용: 실제로 소리가 시작된 기록
    function stop() {                                      // ① 카드가 바뀜: 지금 소리와 기다리던 요청을 모두 정리 (전역 대기열)
      req++; clearTimeout(t1); live = false;
      AudioHub.voiceReset();
      if (Sound.stopClips) Sound.stopClips();
    }
    function play(text, isCurrent, cb) {                   // ② 확정된 카드의 발음 (전역 대기열에 한 건)
      stop();
      const my = req;
      t1 = setTimeout(() => {
        if (my !== req || !isCurrent()) return;            // 그새 다른 카드로 바뀌었으면 소리 내지 않음
        live = true;
        AudioHub.say({ text, lang: 'ko', key: 'swipe:' + my, onstart: (dur) => { if (my !== req) return; log.push({ text, t: Date.now(), req: my }); cb('playing', my, false, dur); } })
          .then((r) => { if (my !== req) return; live = false; cb(r === true ? 'ended' : r === 'cut' ? 'ended' : (window.speechSynthesis ? 'blocked' : 'unsupported'), my, r === true); });      // 셋째 값: 끝까지 다 들림(끊기지 않음)
      }, SWIPE_CONFIG.speakDelayMs);
      return my;
    }
    function unlock() { Speech.unlock(); }                 // 첫 터치 안에서 소리 허용 (아이폰)
    return { play, stop, unlock, log, get req() { return req; }, get speaking() { return live; } };
  })();

  /* 232단계: 폰 화면 가장자리에서 시작한 스와이프를 안드로이드(삼성 제스처)가 '뒤로 가기'로 가져가면 게임에서 나가 버림
     → 가장자리(40px 안)에 손가락을 댔는데 떼기 전에 시스템이 가져갔고(취소) 1.2초 안에 뒤로 가기가 오면 = 카드 넘기기 (왼쪽 끝 = 오른쪽으로 넘김)
     뒤로 단추를 누른 것은 손가락을 뗐으므로 그대로 뒤로 */
  function edgeSwipe(L) {
    let g = null;
    L.on(document, 'pointerdown', (e) => { if (e.pointerType === 'mouse') { g = null; return; } const x = e.clientX, W = innerWidth; g = x < 40 || x > W - 40 ? { t: performance.now(), dir: x < 40 ? 1 : -1, up: false } : null; }, true);
    L.on(document, 'pointerup', () => { if (g) g.up = true; }, true);
    return () => { const x = g; g = null; return x && !x.up && performance.now() - x.t < 1200 ? x.dir : 0; };
  }

  const Swipe = (() => {
    const C = SWIPE_CONFIG;
    let L, v, tp, words, root, track, cardEls = [], posEl, hintEl, startEl, againEl, finEl, againT = 0, H = 0, idx = 0, active = -1, started = false, pass = { n: 0, seen: new Set(), heard: new Set(), paid: false };
    let anim = 0, settleT = 0, moving = false, drag = null, ro = null, saveT = 0, dirty = false, T = false, edgeDir = () => 0;      // 231단계: T = Test Yourself (앞은 그림만 · 누르면 정답 · 오른쪽으로만)
    const idOf = (w) => tp.id + ':' + w.ko;

    /* ── 노출·청취 기록 (퀴즈 정답·코인과 따로) ── */
    function rec(i, kind) {
      if (!Pet.ready) return;
      const D = Pet.expo(), id = idOf(words[i]), r = D.words[id] || (D.words[id] = { seen: 0, heard: 0, last: 0 });
      r[kind]++; r.last = Pet.now(); dirty = true;
      clearTimeout(saveT); saveT = setTimeout(flush, 2500);
    }
    function flush() { clearTimeout(saveT); if (dirty && Pet.ready) { dirty = false; Pet.save('expo'); } }

    /* ── 소리 ── */
    function setAudio(i, state) {
      const c = cardEls[i]; if (!c) return;
      c.dataset.audio = state;
      c.querySelector('.sw-tap').hidden = !(state === 'blocked' || state === 'error' || state === 'unsupported' || state === 'paused');
      c.querySelector('.sw-tap b').textContent = state === 'error' ? 'Try again' : state === 'unsupported' ? 'No sound on this device' : 'Tap to play';
      c.querySelector('.sw-play').classList.toggle('on', state === 'playing');
    }
    function speak(i) {
      if (!started || i !== active) return;
      cardEls.forEach((c, k) => { if (k !== i) setAudio(k, ''); });
      setAudio(i, 'wait');
      tally();                                                        // 앞 카드의 소리가 얼마나 났는지 먼저 셈
      vis = { i, at: performance.now(), n: pass.n };                   // 95단계: 이 카드에 머문 시간 (소리 시작 신호가 안 와도 셀 수 있게)
      let began = false;
      SwipeVoice.play(words[i].ko, () => i === active && !moving && L.alive && !document.hidden, (state, my, full, dur) => {
        if (i !== active) return;
        setAudio(i, state === 'ended' ? '' : state);
        if (state === 'playing') { began = true; rec(i, 'heard'); cur = { i, at: performance.now(), dur: dur > 0 ? dur : estDur(words[i].ko), n: pass.n }; }
        else if ((state === 'error' || state === 'unsupported') && !began && !cur) cur = { i, at: performance.now(), dur: estDur(words[i].ko), n: pass.n };      // 소리가 아예 안 나는 단어·기기: 그 단어 길이만큼 머물면 들은 것으로 (코인을 영영 못 받지 않게)
        try { (window.__swLog = window.__swLog || []).push([i, state, !!full, began]); if (window.__swLog.length > 80) window.__swLog.shift(); } catch (e) { /* 무시 */ }      // 확인용 기록
        if (state === 'ended' && began) tally(!!full);
      });
    }
    function silence() { tally(); SwipeVoice.stop(); cardEls.forEach((c, k) => setAudio(k, '')); }
    /* 87단계: 발음을 80% 넘게 들었으면 그 단어는 들은 것 (끝까지 듣기 전에 넘겨도). 녹음 길이를 모르면(기기 음성) 글자 수로 어림
       코인은 한 바퀴의 모든 단어를 그렇게 들었을 때만 (마구 위로 넘기기만 해서는 못 받음) */
    const HEARD_PART = 0.8;
    let cur = null, vis = null;
    window.__swCur = () => (cur ? { i: cur.i, dur: cur.dur, el: (performance.now() - cur.at) / 1000, heard: pass.heard.size, n: words.length, paid: pass.paid } : { heard: pass.heard.size, n: words ? words.length : 0, paid: pass.paid });      // 확인용
    const estDur = (ko) => 0.3 + 0.3 * [...String(ko || '')].filter((ch) => /[가-힣\u3400-\u9fff]/.test(ch)).length;      // 227단계: 한자도 한 음절
    function tally(full) {
      const c = cur, s = vis; cur = null; vis = null;
      if (c) {
        if (c.n !== pass.n) return;                                   // 바퀴가 바뀌었으면 셈하지 않음
        if (full || (performance.now() - c.at) / 1000 >= c.dur * HEARD_PART) pass.heard.add(c.i);
        return;
      }
      /* 95단계: 소리가 시작됐다는 신호가 끝내 안 온 카드(첫 카드에서 폰이 소리를 늦게·막아서 등) — 그 단어 길이의 80%만큼 머물렀으면 들은 것으로
         → 첫 바퀴만 코인이 안 나오던 것. 빨리 넘기면 여전히 안 셈 */
      if (s && s.n === pass.n && !pass.heard.has(s.i) && (performance.now() - s.at) / 1000 >= SWIPE_CONFIG.speakDelayMs / 1000 + estDur(words[s.i].ko) * HEARD_PART + 0.25) { pass.heard.add(s.i); window.__swDwell = (window.__swDwell || 0) + 1; }
    }

    /* ── 230단계: 라운드 — 오른쪽 = 알아요(다음 라운드에 안 나옴), 왼쪽 = 몰라요(다음 라운드에 다시). 한 라운드 안에서는 한 번씩만.
       모른다고 한 카드가 없거나 3라운드가 끝나면 끝. 왼쪽·오른쪽 상관없이 넘긴 카드 3장 = 1코인 (소리를 80% 들었을 때) */
    const ROUNDS = 3;
    let queue = [], nextQ = [], round = 1, roundN = 0, decided = 0, knownAll = new Set(), finished = false;
    const dots = () => `<span class="sw-rd" aria-label="Round ${round} of ${ROUNDS}">${[1, 2, 3].map((r) => `<i class="${r < round ? 'done' : r === round ? 'on' : ''}"></i>`).join('')}</span>`;
    function stackPaint() {
      const top = finished ? -1 : queue[0], nx = finished ? -1 : queue[1];
      cardEls.forEach((c, k) => {
        const on = k === top, second = k === nx && nx !== top;
        c.classList.toggle('on', on); c.classList.toggle('next', second); c.classList.remove('up'); c.hidden = !(on || second);
        c.setAttribute('aria-hidden', on ? 'false' : 'true'); c.querySelectorAll('button').forEach((b) => { b.tabIndex = on ? 0 : -1; });
        if (!on) { c.style.transform = ''; c.style.setProperty('--dx', 0); c.classList.remove('shown', 'flip'); }
      });
      posEl.innerHTML = `${dots()}<b>${decided}</b> / ${roundN}`;      // 246단계: 시험도 라운드 점
    }
    function showTop() {
      const i = queue[0]; active = i; idx = i; stackPaint();
      rec(i, 'seen'); pass.seen.add(i); if (!T) speak(i);      // 231단계: 시험 카드는 뒤집기 전에는 소리 없음
    }
    function flip(i) {
      const c = cardEls[i]; if (!T || i !== active || moving || c.classList.contains('shown') || c.classList.contains('flip')) return;      // 300단계: 한 번 누름(밀기) = 한 번만 뒤집힘
      SwipeVoice.unlock(); Sound.tap(); c.classList.add('flip'); hintEl.classList.add('gone'); window.__tyFlips = (window.__tyFlips || 0) + 1;
      const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      L.later(() => { c.classList.add('shown'); speak(i); }, rm ? 0 : 165); L.later(() => c.classList.remove('flip'), rm ? 0 : 340);      // 옆면(90°)이 된 한가운데에서 면을 바꿈 → 앞뒤가 겹쳐 보이지 않음
    }
    function startRounds() {
      queue = words.map((_, k) => k); if (T) shuffle(queue); nextQ = []; round = 1; roundN = queue.length; decided = 0; knownAll = new Set(); finished = false;
      pass = { n: pass.n + 1, seen: new Set(), heard: new Set(), paid: false };
    }
    function decide(dir) {
      if (!started || moving || finished || !queue.length) return;
      if (T && !cardEls[queue[0]].classList.contains('shown')) { const c0 = cardEls[queue[0]]; c0.style.transition = 'transform .25s cubic-bezier(.3,1.4,.5,1)'; c0.style.transform = ''; c0.style.setProperty('--dx', 0); flip(queue[0]); return; }      // 246단계: 시험은 뒤집어 확인한 뒤에 넘김 (안 뒤집고 밀면 뒤집기)
      const i = queue[0], c = cardEls[i]; moving = true; silence(); hintEl.classList.add('gone');
      if (pass.heard.has(i)) paySwipe(i);
      try { if (dir > 0) Sound.pop(); else Sound.tap(); } catch (e) { /* 무시 */ }
      /* 300단계: 날아가는 카드는 흐려지지 않고(겹쳐 보이는 잔상 없음) 화면 밖까지 · 다음 밀기가 오면 바로 끝내고 이어서 */
      { const n1 = queue.length > 1 ? cardEls[queue[1]] : null; if (n1 && n1 !== c) n1.classList.add('up'); }      // 다음 카드는 날아가는 카드 밑에서 바로 또렷하게 (빈 화면이 깜빡이지 않게)
      c.style.transition = 'transform .26s cubic-bezier(.4,.2,.8,.7)'; c.style.setProperty('--dx', dir);
      c.style.transform = `translateX(${dir * 150}%) rotate(${dir * 18}deg)`;
      const my = ++anim;
      const settle = () => {
        settleNow = null; clearTimeout(settleT);
        if (my !== anim || !L.alive) return;
        c.style.transition = 'none'; c.style.transform = ''; c.style.opacity = ''; c.style.setProperty('--dx', 0); c.hidden = true; void c.offsetWidth; c.style.transition = '';      // 날아간 카드는 숨긴 뒤 제자리로 (되돌아오는 모습이 보이지 않게)
        queue.shift(); decided++; if (dir > 0) knownAll.add(i); else nextQ.push(i);
        moving = false;
        if (queue.length) showTop(); else roundEnd();
      };
      settleNow = settle; settleT = setTimeout(settle, 260);
    }
    function roundEnd() {
      tally(); stackPaint();
      if (!nextQ.length || round >= ROUNDS) { finish(); return; }
      round++; queue = nextQ; nextQ = []; roundN = queue.length; decided = 0;
      pass = { n: pass.n + 1, seen: new Set(), heard: new Set(), paid: false };
      again(`Round ${round}`); stackPaint(); moving = true;      // 'Round 2' 동안은 넘기지 않음
      const my = anim; L.later(() => { if (my !== anim || finished) return; moving = false; showTop(); }, 1300);
    }
    function finish() {
      finished = true; active = -1; stackPaint();
      const all = knownAll.size === words.length, noun = (tp.noun || [])[1] || 'words';
      finEl.querySelector('b').textContent = all ? `All ${words.length} ${noun}!` : `${knownAll.size} / ${words.length}`;
      finEl.classList.toggle('all', all); finEl.hidden = false; void finEl.offsetWidth; finEl.classList.add('on');
      try { Sound.cheerTwinkle(); } catch (e) { /* 무시 */ }
      try { if (tp.done && !T) tp.done(); } catch (e) { /* 무시 */ }
    }
    function restart() {
      Sound.tap(); finEl.classList.remove('on'); finEl.hidden = true; startRounds(); showTop();
    }
    /* 78단계 → 87단계: 코인 1개는 한 바퀴 동안 모든 단어를 (각각 소리의 80% 이상) 들었을 때 */
    /* 120단계: Basic Expressions(tp.perCard) — 다 들어야 1개가 아니라, 제대로 들은 표현마다 +1 (빨리 넘기면 0). 한 바퀴에 표현마다 한 번, 하루에 표현마다 3번까지 */
    const dayKey = () => { const d = new Date(typeof Pet.now === 'function' ? Pet.now() : Date.now()); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
    const PC_MAX = 3;
    const pcId = () => tp.id + (T ? ':test' : '');      // 231단계: Test Yourself는 따로 셈 (카드 3장 = 1코인 · 카드마다 하루 3번)
    function pcLoad() { try { const o = JSON.parse(Pet.kv.get('sw:pc:' + pcId()) || '{}'); return o.d === dayKey() ? o : { d: dayKey(), c: {} }; } catch (e) { return { d: dayKey(), c: {} }; } }
    /* 229단계: 모든 단어 카드 공부 (한국어·일본어·중국어 · 한글 포함) — 소리를 80% 이상 들은 카드가 3장 모일 때마다 +1.
       한 바퀴에 카드마다 한 번 세고, 하루에 카드마다 3번(= 3바퀴)까지. 날이 바뀌면 다시 */
    function paySwipe(i) {
      const cp = pass.cp || (pass.cp = new Set()); if (cp.has(i)) return; cp.add(i);
      const o = pcLoad(), n = o.c[i] || 0; if (n >= PC_MAX) return;
      o.c[i] = n + 1; o.r = (o.r || 0) + 1; let due = 0; if (o.r >= 3) { o.r -= 3; due = 1; }
      try { Pet.kv.set('sw:pc:' + pcId(), JSON.stringify(o)); } catch (e) { /* 무시 */ }
      if (!due) return;
      window.__swCard = (window.__swCard || 0) + 1;
      try { const A = Attempt.make({ flat: true, app: tp.app || 'snu', game: (tp.game || 'swipe') + (T ? '-test' : ''), cid: 'swc:' + pcId() + ':' + Date.now().toString(36), timer: false, why: (tp.name ? tp.name + ' ' : '') + (T ? 'Test Yourself' : 'Learn') }); A.right(); A.close(); } catch (e) { /* 무시 */ }
      try { Sound.coinDing ? Sound.coinDing(0) : Sound.chime(); } catch (e) { /* 무시 */ }
    }
    function again(label, tries) {
      try { if (typeof Cheer !== 'undefined' && Cheer.busy && Cheer.busy() && (tries || 0) < 20) { setTimeout(() => { if (againEl && againEl.isConnected) again(label, (tries || 0) + 1); }, 160); return; } } catch (e) { /* 무시 */ }      // 154단계: 펫 응원과 겹치지 않게
      try { Sound.cheerTwinkle(); } catch (e) { /* 무시 */ }
      if (label) againEl.querySelector('b').textContent = label;
      againEl.classList.remove('on'); void againEl.offsetWidth; againEl.classList.add('on');
      clearTimeout(againT); againT = setTimeout(() => againEl.classList.remove('on'), 1500);
      window.__swAgain = (window.__swAgain || 0) + 1;
    }

    /* ── 손가락·마우스: 좌우로 끌기 ── */
    let settleNow = null;
    function onDown(e) {
      if (moving && settleNow && started) settleNow();      // 300단계: 빠르게 연달아 넘기기 — 날아가던 카드를 바로 끝내고 새 카드를 잡음
      if (!started || moving || (e.pointerType === 'mouse' && e.button !== 0) || !queue.length) return;
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, on: false, pts: [{ t: e.timeStamp, x: e.clientX }] };
    }
    function onMove(e) {
      if (!drag || e.pointerId !== drag.id) return;
      drag.lx = e.clientX;      // 마지막 손가락 위치 (아이폰은 손을 떼는 대신 pointercancel을 보내고 위치가 0으로 올 때가 있음)
      let dx = e.clientX - drag.sx;
      if (!drag.on) { if (Math.abs(dx) < C.dragStartPx || Math.abs(dx) < Math.abs(e.clientY - drag.sy)) return; drag.on = true; try { root.setPointerCapture(e.pointerId); } catch (er) { /* 무시 */ } }
      const c = cardEls[queue[0]], W = root.clientWidth || 360;
      c.style.transition = 'none'; c.style.transform = `translateX(${dx}px) rotate(${(dx / W * 14).toFixed(2)}deg)`; c.style.setProperty('--dx', Math.max(-1, Math.min(1, dx / (W * 0.3))).toFixed(3));
      drag.pts.push({ t: e.timeStamp, x: e.clientX }); if (drag.pts.length > 8) drag.pts.shift();
    }
    function onUp(e) {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag; drag = null; if (!d.on) return;
      try { root.releasePointerCapture(e.pointerId); } catch (er) { /* 무시 */ }
      const ex = ((e.type === 'pointercancel' || (e.clientX === 0 && e.clientY === 0) || !Number.isFinite(e.clientX)) && d.lx != null) ? d.lx : e.clientX;
      const W = root.clientWidth || 360, dx = ex - d.sx, a = d.pts.filter((p) => e.timeStamp - p.t < 110)[0] || d.pts[0], vel = (ex - a.x) / Math.max(16, e.timeStamp - a.t);
      if ((Math.abs(dx) > W * 0.28 || (Math.abs(vel) > C.flickV && Math.sign(vel) === Math.sign(dx) && Math.abs(dx) > 24))) { decide(dx > 0 ? 1 : -1); return; }
      const c = cardEls[queue[0]]; c.style.transition = 'transform .25s cubic-bezier(.3,1.4,.5,1)'; c.style.transform = ''; c.style.setProperty('--dx', 0);
    }
    function onKey(e) {
      if (!started || e.altKey || e.ctrlKey || e.metaKey) return;
      if (T && (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp') && active >= 0 && !cardEls[active].classList.contains('shown')) { e.preventDefault(); flip(active); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); decide(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); decide(-1); }
    }
    function measure() {
      const nh = root.clientHeight;
      if (!nh || nh === H) return;
      H = nh;
      cardEls.forEach((c) => { c.style.top = '0px'; c.style.height = H + 'px'; });
      root.style.setProperty('--sw-h', H + 'px');
    }
    const SW_KNOW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
    const SW_ARR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
    const TY_FLIP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 0 0-14.6-4.5L4 8"/><path d="M4 3.5V8h4.5"/><path d="M4 13a8 8 0 0 0 14.6 4.5L20 16"/><path d="M20 20.5V16h-4.5"/></svg>';
    const TY_IC = '<span class="ty-demo" aria-hidden="true"><span class="ty-cd"><i class="f"><svg viewBox="0 0 20 20"><circle cx="13.5" cy="6.5" r="2.8" fill="#FFC23E"/><path d="M2.5 16.5l4.6-6.2 3.6 4.3 2.6-2.8 4.2 4.7z" fill="#6CCB9C"/></svg></i><i class="b"><svg viewBox="0 0 20 20"><rect x="2.5" y="6" width="6.6" height="8" rx="1.8" fill="#4C8DF6"/><rect x="10.9" y="6" width="6.6" height="8" rx="1.8" fill="#4C8DF6"/></svg></i></span></span>';      // 239단계: 카드가 뒤집힘 (앞 = 그림 · 뒤 = 음절 칸)
    const SW_AGAIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.6"/><path d="M4 3.6v5h5"/></svg>';

    const startHTML = () => `<div class="sw-start"><div class="sw-how" role="img" aria-label="Swipe left if you don't know it. Swipe right if you know it.">
          <span class="hw l"><span class="hw-ar">${SW_ARR}</span><span class="hw-ic">${SW_AGAIN}</span><b>Don't know</b></span>
          <span class="hw r"><span class="hw-ar">${SW_ARR}</span><span class="hw-ic">${SW_KNOW}</span><b>Know</b></span></div>
          <button class="cta sw-go" type="button">${ICON.speaker}<span>Tap to start</span></button></div>`;      // 230단계: Learn Expressions도 같은 첫 화면

    function card(w, i) {
      const c = h('section', 'sw-card');
      c.setAttribute('aria-roledescription', 'word card'); c.setAttribute('aria-label', `${i + 1} of ${words.length}: ${w.zv ? w.ko + ' ' + w.zv.pinyin : w.ko}, ${w.en}`);
      c.innerHTML = `<figure class="art sw-art" style="--tint:${tp.tint || '#EAF6F1'}">${w.pic != null ? w.pic : artHTML(w.art)}</figure>
        ${w.jv ? JV.cardWord(w) : w.zv ? ZV.cardWord(w) : SylTiles.html(w.ko, 'sw-tiles')}
        <p class="sw-en${w.sub ? ' has-sub' : ''}" lang="en">${w.en}</p>${w.sub ? `<p class="sw-sub" lang="en">${esc(w.sub)}</p>` : ''}
        <button class="be-spk big sw-play" type="button" aria-label="Play the whole word: ${w.ko}">${ICON.speaker}</button>
        <button class="sw-tap" type="button" hidden>${ICON.speaker}<b>Tap to play</b></button>
        <span class="sw-mark no" aria-hidden="true">${SW_AGAIN}</span><span class="sw-mark yes" aria-hidden="true">${SW_KNOW}</span>${T ? `<span class="ty-flip" aria-hidden="true">${TY_FLIP}</span>` : ''}`;
      if (T) { c.setAttribute('aria-label', `${i + 1} of ${words.length}. Tap to see the answer.`); c.addEventListener('click', () => flip(i)); }      // 231단계: 그림을 누르면 뒤집혀 정답
      const replay = () => { SwipeVoice.unlock(); if (i === active && !moving) speak(i); };   // 지금 소리를 끊고 처음부터
      c.querySelector('.sw-play').addEventListener('click', replay);
      if (w.zv) { c.querySelector('.zv-w').addEventListener('click', replay); requestAnimationFrame(() => ZV.wireTiles(c, w.zv.hanzi, w.zv.pinyin)); const im = c.querySelector('.sw-art'); im.setAttribute('role', 'img'); im.setAttribute('aria-label', w.zv.pictureDescriptionEn || ''); }      // 227단계: 한자를 누르면 낱말 소리 한 번
      else if (!w.jv) { const box = c.querySelector('.be-tiles'); SylTiles.wire(box, (ch, k) => { SwipeVoice.unlock(); AudioHub.say({ text: ch, lang: 'ko', key: 'swsyl:' + i + ':' + k + ':' + Date.now(), rec: w.sylRec ? w.sylRec(k) : undefined }); });      // 66단계: 음절 칸을 누르면 그 음절
        requestAnimationFrame(() => SylTiles.fit(box, w.ko, 64, 30, 420)); } else { const box = c.querySelector('.jv-tiles'); SylTiles.wire(box, (ch, k) => { SwipeVoice.unlock(); AudioHub.voiceReset(); AudioHub.say({ text: JV.moraSay(w, k), lang: 'ja', key: 'swsyl:' + i + ':' + k + ':' + Date.now() }); });      // 180단계: 일본어도 음절 칸을 누르면 그 음절 소리
          requestAnimationFrame(() => JV.fitTiles(box, w)); c.querySelector('.jv-w').addEventListener('click', replay); }      // 170단계: 일본어 낱말을 누르면 전체 소리
      c.querySelector('.sw-tap').addEventListener('click', replay);
      return c;
    }

    function mount(view, topic, test) {
      v = view; tp = topic; T = !!test; L = Life(); words = tp.words.slice();
      idx = 0; active = -1; started = false; moving = false; drag = null; H = 0; anim = 0; dirty = false; cur = null; pass = { n: 0, seen: new Set(), heard: new Set(), paid: false };
      startRounds();
      Shell.title(T ? 'Test Yourself' : tp.app === 'hangul' && tp.title ? tp.title : 'Learn Words');      // 229단계: 게임 이름만
      edgeDir = edgeSwipe(L);
      Shell.back(() => {
        const d = edgeDir();      // 232단계: 가장자리 스와이프가 뒤로 가기로 바뀐 것 → 나가지 않고 넘기기
        if (d && started && !finished) { drag = null; decide(d); return; }
        if (tp.exit) tp.exit(); else Shell.go(Modes, tp);
      });      // 78단계: 한글 단원의 Learn Words도 이 화면
      Sound.duck(true);                                     // 배경 음악은 작게
      root = h('div', T ? 'sw deck ty' : 'sw deck');
      root.innerHTML = `<div class="sw-track"></div><div class="sw-pos" aria-live="polite"></div>
        <div class="sw-again" role="status"><span class="sw-spark" aria-hidden="true">✦</span><b>Start again</b></div>
        <div class="sw-fin" role="status" hidden><span class="sw-fin-ic" aria-hidden="true">${SW_KNOW}</span><b></b><button class="cta sw-re" type="button">${SW_AGAIN}<span>Again</span></button></div>
        <div class="sw-hint lr-hint" aria-hidden="true"><span class="lr l">${SW_AGAIN}</span><span class="lr r">${SW_KNOW}</span></div>
        ${startHTML()}`;      // 246단계: Test Yourself도 Learn Words처럼 몰라요(왼쪽 · 다음 라운드에 다시) / 알아요(오른쪽) · 3라운드      // 230단계: 첫 화면에 왼쪽 = 몰라요 · 오른쪽 = 알아요      // 229단계: 설명 문장 없이 둥둥 뜨는 화살표 + Swipe (세 언어 같음)
      againEl = root.querySelector('.sw-again'); finEl = root.querySelector('.sw-fin');
      finEl.querySelector('.sw-re').addEventListener('click', restart);
      track = root.querySelector('.sw-track'); posEl = root.querySelector('.sw-pos'); hintEl = root.querySelector('.sw-hint') || h('div'); startEl = root.querySelector('.sw-start');
      cardEls = words.map(card); track.append(...cardEls);  // 그림은 앱 안에 들어 있어 모든 카드를 미리 그려 둠
      v.appendChild(root);
      measure();
      ro = new ResizeObserver(measure); ro.observe(root);
      active = 0; stackPaint();
      startEl.querySelector('.sw-go').addEventListener('click', () => {
        SwipeVoice.unlock();                              // 첫 터치 안에서 소리 허용
        started = true; startEl.classList.add('gone'); L.later(() => startEl.remove(), 300);
        showTop();
      });
      L.on(root, 'pointerdown', onDown); L.on(root, 'pointermove', onMove); L.on(root, 'pointerup', onUp); L.on(root, 'pointercancel', onUp);
      L.on(document, 'keydown', onKey);
      L.on(document, 'visibilitychange', () => { if (document.hidden) { silence(); flush(); if (active >= 0) setAudio(active, 'paused'); } });   // 돌아와도 저절로 이어지지 않음
      L.on(window, 'pagehide', () => { silence(); flush(); });
    }
    function unmount() {
      silence(); flush(); anim++; clearTimeout(settleT); clearTimeout(againT);
      if (ro) ro.disconnect();
      Sound.duck(false);
      L.end();
    }
    function modeCard(tp) {
      const demo = '<span class="sw-demo"><i class="c2"></i><i class="c1"></i></span>';      // 좌우로 넘기는 카드 더미 (손가락 같던 화살표 뺌)
      const card = h('button', 'tile-card mode sw-mode', `<span class="ic" aria-hidden="true">${demo}</span><span class="tx"><b lang="ko">단어 넘기기</b></span><span class="go">${ICON.go}</span>`);
      card.type = 'button';
      card.addEventListener('click', () => Shell.go(Swipe, tp));
      return card;
    }
    /* 231단계: Learn 아래 'Test Yourself' — 그림만 보고 떠올려 본 뒤 뒤집어 확인 */
    function testCard(tp) {
      const card = h('button', 'tile-card mode sw-mode ty-mode', `<span class="ic" aria-hidden="true">${TY_IC}</span><span class="tx"><b>Test Yourself</b></span><span class="go">${ICON.go}</span>`);
      card.type = 'button';
      card.addEventListener('click', () => Shell.go(SwipeTest, tp));
      return card;
    }
    return { id: 'swipe', mount, unmount, modeCard, testCard, startHTML, TY_IC, TY_FLIP, IC: { know: SW_KNOW, arr: SW_ARR, again: SW_AGAIN }, get state() { return { idx, active, moving, started, H, queue: queue.slice(), next: nextQ.slice(), round, decided, known: knownAll.size, finished }; } };
  })();
  const SwipeTest = { id: 'swipe-test', mount: (v, tp) => Swipe.mount(v, tp, true), unmount: () => Swipe.unmount() };      // 231단계
  const HgSwipe = { id: 'hg-swipe', mount: (v, tp) => Swipe.mount(v, tp), unmount: () => Swipe.unmount() };      // 78단계: 한글 단원의 Learn Words
  window.__swState = () => Swipe.state;      // 시험용
