  /* ───────── 응원 오버레이: 한 게임에서 누적 정답이 5·10·15·20개가 될 때마다 내 펫이 게임 화면 위를 약 1초 동안 지나감 ─────────
     · 집계: 문제 하나의 판정(Attempt)이 '정답'으로 확정되는 순간 한 번(hit). 틀려도 누적은 그대로, 같은 문제는 두 번 세지 않음(Attempt가 막음)
     · 화면이 바뀌거나 게임을 다시 시작하면(screen) 0부터. 기다리던 응원·지나가던 응원·응원 소리는 정리
     · 포즈: 품종별 시트 4칸(근육 muscle · 승리 win · 폼폼 pom · 만세 jump) 중 하나, 직전과 같은 포즈는 연달아 쓰지 않음. 프레임처럼 번갈아 보여 주지 않음
       시트가 없는 품종(말티즈·포메라니안·랙돌)은 기존 '기쁨' 그림 한 장
     · 내보내는 때: 정답 뒤에 발음이 차례로 나오는 게임은 흐름이 gate()로 '정답 발음이 끝난 자리'를 알려 줌.
       그 밖의 게임은 발음 대기열이 비는 순간 자동으로(늦어도 2.6초 안)
     · 소리: 응원 한 마디 또는 동물 소리 하나만. AudioHub.cheer → 학습 발음이 나는 중이면 내지 않고(쌓지 않음), 나는 동안 학습 발음이 오면 비켜 줌
     · 게임 입력을 막지 않음(pointer-events 없음), 지나가는 동안 문제 제한시간은 멈춤(Attempt·Word Rain이 passing()을 봄) */
  const Cheer = (() => {
    const MARKS = [5, 10, 15, 20], PASS_MS = 1300, VOICE_WAIT = 4000;      // 20단계: 한 번에 이어지는 1.3초 경로 · 발음이 끝나길 최대 4초 기다림
    const POSES = ['muscle', 'win', 'pom', 'jump', 'pom2', 'pom3', 'cheer', 'wink', 'yay'];      // 29단계: 뒤의 다섯은 요키·잭 러셀(7·9줄)
    const WORDS = ['예에!', '파이팅!', '할 수 있어!'];
    const ANIMAL = { dog: '멍멍!', cat: '야옹!', hamster: '찍찍!' };          // 20단계: 등장할 때 늘 그 동물 소리. 토끼는 울음 대신 짧은 응원 효과음(말풍선은 응원 한 마디)
    const CUED = { merge: 1, syllable: 1, build: 1, connect: 1, 'hg-connect': 1, 'hg-word': 1, 'hg-build': 1, 'hg-rv-build': 1, 'hg-syl': 1 };
    const CUE_WAIT = 7000, AUTO_MIN = 260, AUTO_IDLE = 120, AUTO_MAX = 2600;
    let n = 0, tok = 0, pend = null, pass = null, timer = 0, lastPose = '', lastWord = '', warmed = '';
    const T = () => performance.now();
    const log = (ev, o) => { if (window.__cheerLog) window.__cheerLog.push(Object.assign({ ev, t: Math.round(T()), n }, o || {})); };
    const rnd = (a) => a[Math.floor(Math.random() * a.length)];

    function who() {                                                       // 지금 키우는 펫
      let d = null; try { d = Pet.S && Pet.S.dog; } catch (e) { d = null; }
      if (!d || !d.breed) return null;
      try { const vw = Pet.view && Pet.view(); if (!vw || vw.status !== 'home') return null; } catch (e) { return null; }      // 61단계: 세상을 떠난 펫(또는 막 48시간이 지난 펫)은 응원하지 않음 — 다른 펫으로 바꾸지도 않음
      const id = breedOf(d.breed), B = BREEDS[id];
      return { id, B, sp: B.sp || 'dog', sheet: (typeof Baby !== 'undefined' && Baby.is(id) ? Baby.cheer(id) : CHEER_IMG[id]) || null };      // 197단계: 아기는 아기 응원 칸
    }
    const PACKS = {};                                                      // 80단계: 모은 응원 그림 (펫마다 한 장, 한 번만 받음)
    /* 카피바라·판다·레서판다·흰 푸들의 응원 칸은 몸이 칸 높이의 60~70%뿐이고 발이 바닥에서 15% 떠 있음(다른 품종은 97%·2%, 유아기 85%·6%)
       → 스트릭 알림·우박 게임에서 작고 붕 떠 보임. 다른 품종만큼 키우고 발을 바닥에 내림 [청년기, 유아기] */
    const FILL = { capybara: [1.55, 1.46], panda: [1.49, 1.49], red_panda: [1.46, 1.48], white_poodle: [1.35, 1.22] };
    function fill(el, w, ref) {
      const f = FILL[w.id]; if (!f) return;
      const b = typeof Baby !== 'undefined' && Baby.stage && Baby.stage() === 'baby', k = f[b ? 1 : 0];
      el.style.transformOrigin = '50% 100%'; el.style.scale = k; el.style.translate = `0 ${Math.round((0.15 * k - (b ? 0.059 : 0.017)) * ref)}px`;
    }
    function packImg(w) { if (!PACKS[w.id]) { const im = new Image(); im.decoding = 'async'; im.src = w.sheet._pack; PACKS[w.id] = im; } return PACKS[w.id]; }
    function warm() {                                                      // 포즈 그림을 미리 받아 둠
      const w = who(); if (!w || warmed === w.id) return; warmed = w.id;
      if (w.sheet && w.sheet._pack) packImg(w);                         // 80단계: 포즈를 한 장에 모은 펫(기린·나무늘보·치와와)은 그 한 장만
      else if (w.sheet) POSES.filter((p) => w.sheet[p]).forEach((p) => { const im = new Image(); im.decoding = 'async'; im.src = `cheer/${w.id}-${p}.webp`; });
    }

    /* 정답 하나 (Attempt.judge('right')가 문제당 한 번 부름) */
    function hit(o) {
      if (!o || o.app === 'pet') return;                                   // 펫 찾기 퀘스트는 게임 정답으로 세지 않음
      n++; log('hit', { game: o.game });
      try {
        if (MARKS.indexOf(n + 2) >= 0) warm();
        if (MARKS.indexOf(n) < 0) return;
        pend = { n, at: T(), tok, cued: !!CUED[o.game], idleAt: 0 };
        warm(); arm();
      } catch (e) { pend = null; }
    }
    function arm() {
      clearInterval(timer);
      timer = setInterval(() => {
        const p = pend;
        if (!p || p.tok !== tok) { clearInterval(timer); return; }
        if (document.hidden) { pend = null; clearInterval(timer); return; }
        const el = T() - p.at;
        if (p.cued && el < CUE_WAIT) return;                               // 게임 흐름이 gate()로 불러 줄 때까지
        const idle = AudioHub.voiceIdle();
        if (!idle) p.idleAt = 0; else if (!p.idleAt) p.idleAt = T();
        const base = p.cued ? CUE_WAIT : 0;
        if ((el - base >= AUTO_MIN && idle && T() - p.idleAt >= AUTO_IDLE) || el - base >= AUTO_MAX) safeFire();
      }, 40);
    }
    /* 게임 흐름이 부름: '정답 발음이 끝난 자리'. 기다리던 응원이 있으면 지금 내보내고, 다 지나가면 끝나는 Promise (없으면 바로 끝남) */
    function gate() {
      if (pend && pend.tok === tok) safeFire();
      return pass ? pass.done : Promise.resolve();
    }
    /* 응원은 덤: 여기서 무슨 오류가 나도 게임 흐름(정답 처리·다음 문제·화면 이동)은 멈추지 않게 */
    function safeFire() {
      try { fire(); } catch (e) { pend = null; const p = pass; pass = null; if (p) { try { if (p.el) p.el.remove(); clearTimeout(p.t); p.over = true; p.res(); } catch (e2) { /* 무시 */ } } log('error', { msg: String(e && e.message) }); }
    }

    function pickPose(w) {
      const f = window.__cheerForce && window.__cheerForce.pose;
      if (!w.sheet) return 'happy';
      if (f && w.sheet[f]) return f;
      const all = POSES.filter((p) => w.sheet[p] && p !== lastPose), many = all.length > 4;
      if (many && all.includes('muscle') && Math.random() > 0.12) all.splice(all.indexOf('muscle'), 1);      // 포즈가 많은 펫: 근육 포즈는 특별할 때만(약 1/8)
      return rnd(all) || POSES.find((p) => w.sheet[p]) || 'happy';      // 75단계: 포즈가 하나뿐인 펫(몰티즈·포메·랙돌)은 같은 포즈를 다시
    }
    function pickWord(w) {
      if (ANIMAL[w.sp]) return ANIMAL[w.sp];                               // 강아지·고양이·햄스터: 말풍선 = 그 동물 소리
      const f = window.__cheerForce && window.__cheerForce.word;
      if (f && WORDS.indexOf(f) >= 0) return f;
      return rnd(WORDS.filter((x) => x !== lastWord));
    }

    /* 실제 게임 영역: 가로는 앱 기둥 전체(휴대폰 = 화면 폭, 넓은 화면 = 가운데 560px), 세로는 머리줄 아래 게임 화면 */
    function area() {
      const a = document.getElementById('app'), v = document.getElementById('view');
      if (!a || !v) return null;
      const ar = a.getBoundingClientRect(), vr = v.getBoundingClientRect();
      return { left: ar.left, width: ar.width, top: vr.top, height: Math.min(vr.height, window.innerHeight - vr.top) };
    }
    function fire() {
      const p = pend; pend = null; clearInterval(timer);
      if (!p || pass) return;
      const w = who(), r = area();
      if (!w || !r || r.width < 80 || r.height < 120 || document.hidden) { log('none', { why: !w ? 'no-pet' : 'no-area' }); return; }
      const pose = pickPose(w), word = pickWord(w); lastPose = pose; lastWord = word;
      let res; const done = new Promise((ok) => { res = ok; });
      const me = pass = { tok, pose, word, n: p.n, done, res, el: null, anims: [], endAt: T() + PASS_MS + 400, over: false, t: 0 };
      const layer = document.createElement('div'); layer.id = 'cheerLayer'; layer.setAttribute('aria-hidden', 'true');
      layer.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
      /* 카피바라·판다·레서판다·흰 푸들의 응원 그림은 257px 칸에 작게 들어 있어 같은 배율이면 절반 크기로 나옴 → 다른 품종과 몸 크기가 같아지는 배율 [청년기, 유아기] */
      const small = { capybara: [2.09, 1.6], panda: [2.16, 1.6], red_panda: [2.07, 1.64], white_poodle: [1.92, 1.36] }[w.id];      // 기준: 몸 높이를 다른 18품종의 가운데 값에(청년 172px·유아 120px, 화면 390 기준), 가장 큰 자세가 다른 품종 최대를 넘지 않게
      const ref = Math.max(132, Math.min(236, r.width * 0.44)), k = ref / 350 * (small ? small[typeof Baby !== 'undefined' && Baby.stage && Baby.stage() === 'baby' ? 1 : 0] : 1);
      let pic, pack = null;
      if (w.sheet && w.sheet._pack) {                                       // 모은 그림에서 그 포즈 자리만 보여 줌 (배율은 따로 그림일 때와 같음)
        const [iw, ih, px, py] = w.sheet[pose], [SW, SH] = w.sheet._size; pack = packImg(w);
        pic = document.createElement('div');
        pic.style.cssText = `width:${Math.round(iw * k)}px;height:${Math.round(ih * k)}px;background:url(${w.sheet._pack}) ${-Math.round(px * k)}px ${-Math.round(py * k)}px/${Math.round(SW * k)}px ${Math.round(SH * k)}px no-repeat`;
      } else if (w.sheet) {
        const [iw, ih] = w.sheet[pose];
        pic = new Image(); pic.alt = ''; pic.width = Math.round(iw * k); pic.height = Math.round(ih * k); pic.src = `cheer/${w.id}-${pose}.webp`;
      } else {
        pic = document.createElement('div'); const sz = Math.round(ref * 1.06);
        pic.style.cssText = `width:${sz}px;height:${sz}px;background:url(${PET_MANIFEST.pets[w.id].file}) ${PET_MANIFEST.position.happy}/${PET_MANIFEST.backgroundSize} no-repeat`;
      }
      pic.className = 'ch-pet';
      layer.innerHTML = '<div class="ch-go"><div class="ch-hop"><div class="ch-say" lang="ko"></div></div></div>';
      layer.querySelector('.ch-say').textContent = word; layer.querySelector('.ch-hop').appendChild(pic);
      document.body.appendChild(layer); me.el = layer;
      const img = pack || pic;
      const loaded = () => !w.sheet || (img.complete && img.naturalWidth > 0);
      const ready = loaded() ? Promise.resolve() : Promise.race([img.decode ? img.decode().catch(() => {}) : Promise.resolve(), new Promise((ok) => setTimeout(ok, 350))]);
      ready.then(() => {
        if (me.over) return;
        if (!loaded()) { log('none', { why: 'no-image' }); end(me, false); return; }
        start(me, w, r);
      });
      me.f0 = T(); me.t = setTimeout(() => end(me, false), PASS_MS + VOICE_WAIT + 1200);              // '끝' 이벤트가 오지 않는 오류용
    }

    /* 학습 발음이 나는 중이면 끝날 때까지 기다렸다가(최대 VOICE_WAIT) 움직임과 소리를 함께 시작. 그동안 펫은 화면 밖(보이지 않음) */
    function start(me, w, r) {
      const t0 = T();
      const wait = () => {
        if (me.over) return;
        const idle = AudioHub.voiceIdle();
        if (!idle && T() - t0 < VOICE_WAIT) { me.wt = setTimeout(wait, 40); return; }
        run(me, w, r, idle);
      };
      if (AudioHub.voiceIdle()) run(me, w, r, true); else { log('wait-voice'); wait(); }
    }
    /* 경로: 오른쪽 바깥 → (빠르게 들어와 부드럽게 감속) → 가운데를 천천히 지나며 응원 포즈 → (다시 가속) → 왼쪽 바깥.
       위치 x(u) = c ± A·sinh(k(1−2u))/sinh(k): 속도가 끊김 없이 이어지고(멈추지 않음), 가운데 속도 = 양 끝의 1/cosh(k). 위아래로 뛰지 않음 */
    function run(me, w, r, idle) {
      if (me.over) return;
      const go = me.el.querySelector('.ch-go'), hop = me.el.querySelector('.ch-hop');
      const b = hop.getBoundingClientRect(), gw = b.width, gh = b.height, W = r.width;       // 말풍선·귀·폼폼·꼬리까지 포함한 묶음 크기
      go.style.top = Math.round(Math.max(6, (r.height - gh) * 0.46)) + 'px';
      const m = 8, x0 = W + m, x1 = -gw - m, c = (W - gw) / 2, A = x0 - c, K = 2.3, N = 48;   // x0 − c = c − x1 (좌우 대칭)
      const X = (u) => c + A * Math.sinh(K * (1 - 2 * u)) / Math.sinh(K);
      const frames = []; for (let i = 0; i <= N; i++) frames.push({ transform: `translate3d(${X(i / N).toFixed(1)}px,0,0)`, offset: i / N });
      const a1 = go.animate(frames, { duration: PASS_MS, easing: 'linear', fill: 'both' });
      me.anims.push(a1);
      me.el.classList.add('on'); me.endAt = T() + PASS_MS;
      a1.finished.then(() => end(me, false), () => {});
      log('pass', { pose: me.pose, word: me.word, mark: me.n, breed: w.id, x0: Math.round(x0), x1: Math.round(x1), gw: Math.round(gw), gh: Math.round(gh), W: Math.round(W), waited: Math.round(T() - (me.f0 || T())) });
      if (idle) sound(me, w); else log('sound', { r: 'skip-voice', word: me.word, kind: 'none' });     // 발음이 너무 길면 소리 없이 지나감 (겹치지 않게)
    }
    /* 응원 한 마디 또는 동물 소리 하나 (말풍선의 그 말) */
    function fxOf(w) {
      return w.sp === 'dog' ? (on) => Sound.cheerClip([w.B.bark, 'yip'], { rate: w.B.rate, gain: 0.9, max: 1, onstart: on })      // 강아지: 녹음 '멍멍'
        : w.sp === 'cat' ? (on) => Sound.cheerClip(Math.random() < 0.5 ? ['meow', 'meow2', 'mew'] : ['meow2', 'meow', 'mew'], { rate: w.B.rate, gain: 0.9, max: 1, onstart: on })      // 고양이: 녹음 '야옹'
          : w.sp === 'hamster' ? (on) => Sound.cheerPeep(w.B.rate, { onstart: on })                                          // 햄스터: 짧은 '찍찍' (녹음이 없어 합성)
            : (on) => Sound.cheerTwinkle({ onstart: on });                                                                   // 토끼: 짧은 응원 효과음 (다른 동물 소리는 쓰지 않음)
    }
    function sound(me, w) {
      const fx = fxOf(w);
      AudioHub.cheer({ text: me.word, fx, opt: { rate: 1.12, pitch: 1.45 } }).then((r) => log('sound', { r: String(r), word: me.word, kind: w.sp === 'rabbit' ? 'fx' : 'animal' }));
    }
    function end(me, cut) {
      if (me.over) return; me.over = true; clearTimeout(me.t); clearTimeout(me.wt);
      me.anims.forEach((a) => { try { a.cancel(); } catch (e) { /* 무시 */ } });
      if (me.el) me.el.remove();
      if (cut) AudioHub.cheerStop();
      if (pass === me) pass = null;
      log(cut ? 'cut' : 'end'); me.res();
    }
    /* 화면 이동·게임 다시 시작: 누적 정답은 0부터, 기다리던 응원은 버림. 지나가던 응원은 거의 다 빠져나간 게 아니면 바로 치움 */
    function screen() {
      tok++; n = 0; pend = null; clearInterval(timer);
      try { if (pass && pass.endAt - T() > 220) end(pass, true); } catch (e) { pass = null; }
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden) { pend = null; clearInterval(timer); if (pass) end(pass, true); } });
    window.addEventListener('pagehide', () => { pend = null; if (pass) end(pass, true); });
    /* 162단계: 하루 첫 Streak 알림의 '파이팅!' — 내 펫이 치어리딩 폼폼을 든 그림 한 장 (폼폼 포즈 먼저). ref = 그림 높이 기준(px) */
    function pom(ref) {
      const w = who(); if (!w) return null;
      const pose = !w.sheet ? 'happy' : ['pom', 'cheer', 'pom2', 'pom3', 'yay', 'win', 'jump'].find((p) => w.sheet[p]) || POSES.find((p) => w.sheet[p]) || 'happy';
      let el, img = null;
      if (w.sheet && w.sheet._pack && w.sheet[pose]) {
        const [iw, ih, px, py] = w.sheet[pose], [SW, SH] = w.sheet._size, k = ref / ih; img = packImg(w);
        el = document.createElement('div');
        el.style.cssText = `width:${Math.round(iw * k)}px;height:${Math.round(ih * k)}px;background:url(${w.sheet._pack}) ${-Math.round(px * k)}px ${-Math.round(py * k)}px/${Math.round(SW * k)}px ${Math.round(SH * k)}px no-repeat`;
      } else if (w.sheet && w.sheet[pose]) {
        const [iw, ih] = w.sheet[pose], k = ref / ih;
        el = img = new Image(); el.alt = ''; el.width = Math.round(iw * k); el.height = Math.round(ih * k); el.src = `cheer/${w.id}-${pose}.webp`;
      } else {
        el = document.createElement('div'); const sz = Math.round(ref * 1.06);
        el.style.cssText = `width:${sz}px;height:${sz}px;background:url(${PET_MANIFEST.pets[w.id].file}) ${PET_MANIFEST.position.happy}/${PET_MANIFEST.backgroundSize} no-repeat`;
      }
      if (w.sheet && w.sheet[pose]) fill(el, w, ref);
      const ready = !img || (img.complete && img.naturalWidth > 0) ? Promise.resolve() : Promise.race([img.decode ? img.decode().catch(() => {}) : Promise.resolve(), new Promise((ok) => setTimeout(ok, 900))]);
      const say = (text) => { try { sound({ word: text }, w); } catch (e) { /* 무시 */ } };      // 응원과 같은 소리 (강아지 멍멍·고양이 야옹…)
      return { el, pose, breed: w.id, sp: w.sp, ready, say };
    }
    /* 304단계: 하루 첫 인사 — 내 펫이 동물 소리 다음에 그 말을 소리 내어 (기기 음성 · 높고 빠르게 = 펫 목소리). lang = 공부하는 언어 */
    function talk(text, lang) {
      const w = who(); if (!w) return Promise.resolve(false);
      try { return AudioHub.cheer({ text, fx: fxOf(w) }).then((r) => (r === 'skip' ? r : AudioHub.cheer({ text, lang, opt: { rate: 1.1, pitch: 1.5 } }))).catch(() => false); } catch (e) { return Promise.resolve(false); }
    }
    /* 293단계: 한글 우박 — 내 펫 응원 그림 한 장 (포즈를 골라서) · 응원 그림이 없는 품종은 '기쁨' 표정 */
    function poseEl(pose, ref) {
      const w = who(); if (!w) return null;
      const ok = w.sheet && w.sheet[pose] ? pose : null;
      let el;
      if (ok && w.sheet._pack) {
        const [iw, ih, px, py] = w.sheet[ok], [SW, SH] = w.sheet._size, k = ref / ih; packImg(w);
        el = document.createElement('div');
        el.style.cssText = `width:${Math.round(iw * k)}px;height:${Math.round(ih * k)}px;background:url(${w.sheet._pack}) ${-Math.round(px * k)}px ${-Math.round(py * k)}px/${Math.round(SW * k)}px ${Math.round(SH * k)}px no-repeat`;
      } else if (ok) {
        const [iw, ih] = w.sheet[ok], k = ref / ih;
        el = new Image(); el.alt = ''; el.width = Math.round(iw * k); el.height = Math.round(ih * k); el.src = `cheer/${w.id}-${ok}.webp`;
      } else {
        el = document.createElement('div'); const sz = Math.round(ref * 1.06);
        el.style.cssText = `width:${sz}px;height:${sz}px;background:url(${PET_MANIFEST.pets[w.id].file}) ${PET_MANIFEST.position.happy}/${PET_MANIFEST.backgroundSize} no-repeat`;
      }
      if (ok) fill(el, w, ref);
      return el;
    }
    const posesOf = () => { const w = who(); return w && w.sheet ? POSES.filter((p) => w.sheet[p]) : []; };
    return { hit, gate, settle: gate, screen, pom, talk, poseEl, posesOf, who, busy: () => !!(pend || pass), passing: () => !!pass, state: () => ({ n, pending: !!pend, passing: !!pass, pose: lastPose, word: lastWord }) };
  })();
  window.__cheer = Cheer;                                                    // 확인용
