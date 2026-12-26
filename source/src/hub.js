  /* ═════════ 통합 앱: 공통 홈 · 메뉴 · 코인 판정 · 한글 앱 연결 ═════════ */

  const ICON_HOME = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/></svg>';

  /* ───────── 코인 안내 (상단 잔액 아래에 짧게) ───────── */
  const CoinMsg = (() => {
    let el = null, t = 0;
    return {
      show(text, tone) {
        if (!el) { el = h('div', 'coin-msg'); el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); }
        el.className = 'coin-msg show ' + (tone || ''); el.textContent = text;
        clearTimeout(t); t = setTimeout(() => { el.className = 'coin-msg ' + (tone || ''); }, 2200);
      },
    };
  })();

  /* ───────── 문제 하나의 코인 판정 (한글·어휘 공통) ─────────
     · 284단계: 첫 시도에 맞히면 +1, 틀리거나 시간이 다 지난 문제는 0. 틀려도 깎지 않음
       (짝 맞추기·듣기 횟수처럼 시도가 없는 보상은 flat: true → 늘 +1)
     · 같은 판정이 두 번 불려도(중복 콜백·연타) 거래 ID가 같아 한 번만 반영: <문제 ID>:r (보상) · <문제 ID>:p (차감)
       문제 ID = 앱:게임:내용:세션:일련번호 → 같은 단어라도 다음 문제·다음 판에서는 새 ID
     · 타이머는 문제 준비가 끝나고 먼저 듣는 소리가 끝난 뒤 시작, 화면이 백그라운드면 멈춤, 소리 오류면 시간 초과 없음 */
  const COIN_RULES = { timer: true, choiceSec: 10, buildSec: 14, pay: PET_CONFIG.coins.pay || [1, 0] };      // 276단계: 시간 막대 다시 — 앞 절반(파랑) 2코인 · 뒤 절반(파랑→빨강) 1코인 · 다 지나면 0코인 (막대가 있는 단어 게임만, 시간이 지나도 계속 풀 수 있음)      // 230단계: 시간 제한 없음 (모든 게임 — 원하는 만큼 생각하고 풂)      // 10초 안에 못 하면 '늦음' = 한 번 틀린 것과 같음
  const Attempt = (() => {
    const sess = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    let seq = 0;
    const live = new Set();
    document.addEventListener('visibilitychange', () => live.forEach((a) => a._vis()));
    function make(o) {
      Review.fresh();                                                  // 끝 화면을 본 뒤 새 문제 = 새 판 → 지난 오답 기록은 비움
      const id = `${o.app}:${o.game}:${o.cid}:${sess}:${++seq}`;
      const limit = (o.limitMs != null ? o.limitMs : (o.kind === 'build' ? COIN_RULES.buildSec : COIN_RULES.choiceSec) * 1000);
      let penalty = null, rewarded = false, running = false, used = 0, last = 0, raf = 0, closed = false, bar = null, misses = 0, timed = false, tierAt = 1, coinEl = null;
      const tierOf = () => (used < limit ? 1 : 0);      // 284단계: 시간 안 = 1코인 · 다 지나면 0      // 276단계: 시간 단계 → 받을 코인
      const a = {
        id, get decided() { return rewarded ? 'right' : penalty; }, get rewarded() { return rewarded; }, get penalty() { return penalty; },
        /* 먼저 들어야 할 소리(Promise)가 끝나면 시간 재기 시작. 소리가 막혔으면 시간 초과 없음 */
        start(p, audioBroken) {
          if (closed || rewarded || penalty || running || timed || o.timer === false || !COIN_RULES.timer || !o.bar) return;      // 276단계: 막대가 보이는 게임만 (안 보이는 시간으로 코인을 깎지 않음)
          Promise.resolve(p).then((r) => {
            if (closed || rewarded || penalty || running) return;
            if (r === false && audioBroken && audioBroken()) return;
            running = true; timed = true; last = performance.now();
            if (o.bar) { o.bar.querySelectorAll(':scope > .q-timer-w, :scope > .q-timer').forEach((x) => x.remove()); bar = h('div', 'q-timer-w', '<div class="q-timer"><i></i></div><b class="q-coin" data-n="1">1</b>'); bar.setAttribute('aria-hidden', 'true'); coinEl = bar.querySelector('.q-coin'); o.bar.appendChild(bar); }
            raf = requestAnimationFrame(tick);
          });
        },
        right() { return judge('right'); },
        wrong() { return judge('wrong'); },
        slow() { return judge('slow'); },
        miss() {                                                       // 소나기 — 바닥에 닿음 (205단계: 코인은 깎지 않음)
          if (closed || rewarded) return null; stop(); penalty = penalty || 'slow'; misses++;
          const r = Pet.judge(id + ':m', 'slow', o.game, o.why || GAME_NAMES[o.game] || o.game);
          CoinMsg.show('Missed! Catch the next one.', 'soft'); return r;
        },
        close() { closed = true; stop(); live.delete(a); },
        _vis() { last = performance.now(); if (!document.hidden && running && !closed) { cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); } },
      };
      function tick() {
        if (closed || !running) return;
        const t = performance.now(), dt = Math.min(250, t - last); last = t;
        if (!document.hidden && !(o.paused && o.paused()) && !Cheer.passing()) used += dt;      // 응원이 지나가는 동안은 시간을 재지 않음
        paintBar();
        if (used >= limit) { running = false; tierAt = 0; return; }      // 276단계: 다 지나면 0코인 — 문제는 계속 풀 수 있음 (틀림으로 세지 않음)
        raf = requestAnimationFrame(tick);
      }
      /* 276단계: 남은 시간 k가 절반 이상이면 파랑, 그 뒤로는 파랑 → 빨강으로 조금씩 · 옆 동전 숫자 2 → 1 → 0 */
      function paintBar() {
        if (!bar) return;
        const k = Math.max(0, 1 - used / limit), f = bar.querySelector('.q-timer i'), t = k >= 0.5 ? 0 : Math.min(1, (0.5 - k) / 0.5);
        const mix = (a, b) => Math.round(a + (b - a) * t);
        f.style.width = (k * 100).toFixed(1) + '%'; f.style.background = `rgb(${mix(76, 239)},${mix(141, 68)},${mix(246, 68)})`;
        const n = tierOf(); if (coinEl && coinEl.dataset.n !== String(n)) { coinEl.dataset.n = String(n); coinEl.textContent = String(n); coinEl.classList.remove('drop'); void coinEl.offsetWidth; coinEl.classList.add('drop'); }
      }
      function stop() { if (running || timed) tierAt = Math.min(tierAt, tierOf()); running = false; cancelAnimationFrame(raf); if (bar) { bar.classList.add('off'); bar = null; } }      // 98단계: 시간 막대는 지우지 않고 숨김 (자리가 그대로라 화면이 들썩이지 않음)
      function judge(kind) {
        if (closed) return null;
        const why = o.why || GAME_NAMES[o.game] || o.game;
        if (kind === 'right') {
          if (rewarded) return null;
          if (running) tierAt = Math.min(tierAt, tierOf()); rewarded = true; stop();
          Cheer.hit(o);                                                // 누적 정답 5·10·15·20 → 응원 (문제당 한 번)
          const n = o.flat ? 1 : Math.min(COIN_RULES.pay[Math.min(misses, COIN_RULES.pay.length - 1)], timed ? tierAt : 1);      // 205단계: 틀린 수 2 → 1 → 0 · 276단계: 시간 단계와 둘 중 적은 쪽
          return Pet.judge(id + ':r', 'right', o.game, why, n);
        }
        if (rewarded || (kind === 'slow' && penalty)) return null;     // 늦음은 문제당 한 번, 맞힌 뒤에는 세지 않음
        misses++; stop();                                              // 한 번 틀리면 시간은 더 재지 않음
        const first = !penalty; penalty = penalty || kind;
        const r = first ? Pet.judge(id + ':p', kind, o.game, why) : { ok: true, delta: 0 };      // 기록(틀린 문제 수)은 문제당 한 번
        if (kind === 'slow') Sound.error();                            // 시간 초과: 짧은 경고음 한 번 (오답은 게임이 이미 소리를 냄)
        if (!o.flat) CoinMsg.show(kind === 'slow' ? "Time's up! Keep going." : misses === 1 ? 'Not quite. Try again!' : 'Keep trying. You can do it!', 'soft');      // 205단계: 깎는 말 대신 격려
        if (o.onSlow && kind === 'slow') o.onSlow();
        return r;
      }
      live.add(a);
      return a;
    }
    return { make };
  })();
  window.__attemptTest = (o) => Attempt.make(Object.assign({ app: 'pet', game: 'quest', cid: 'test', kind: 'choice', why: 'test' }, o || {}));      // 확인용 (제한시간 멈춤 시험)

  /* ───────── 공통 메뉴: Home · My Pet · Statistics 세 개만 ─────────
     · Home = 공부 항목·단원·게임 (7-Day Streak도 홈 화면 안)  · My Pet = 펫 방·돌보기·상점·꾸미기  · Statistics = 기록·통계
     · 설정(소리·계정)은 메뉴 항목이 아니라 홈 화면 맨 아래의 작은 버튼, 활동 시작 시각은 펫 방 안에서 */
  /* 사기·적용·보관·시작 단추: 누르면 화면을 새로 그려 단추가 바뀌므로, 푹 눌리는 모습을 먼저 보여 준 뒤 실행 (소리를 꺼도 눌린 걸 알 수 있게) */
  const pressing = new WeakSet(), PRESS_SEL = '.buy,.cta,.fm-sell,.wk-buybag,.gfp-go,.shop .tile-card button';
  window.addEventListener('click', (e) => {
    const el = e.isTrusted && e.target && e.target.closest && e.target.closest(PRESS_SEL); if (!el || el.disabled) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (pressing.has(el)) return;
    pressing.add(el); const down = { translate: '0 3px', scale: '.92', filter: 'brightness(.88)' };
    el.animate([down, Object.assign({ offset: 0.7 }, down), { translate: '0 0', scale: '1', filter: 'none' }], { duration: 230, easing: 'ease-out' });
    setTimeout(() => { pressing.delete(el); if (el.isConnected) el.click(); }, 150);
  }, true);
  /* 228단계: 테두리 없는 단추 — 누르면 톡 튀는 반응 (화면이 그대로일 때 보임) */
  document.addEventListener('click', (e) => { const el = e.target && e.target.closest && e.target.closest('.tile-card:not(.sh-care),.gcard,.ghost,.icon-btn,.it,.be-t'); if (!el) return; el.classList.remove('tap'); void el.offsetWidth; el.classList.add('tap'); setTimeout(() => el.classList.remove('tap'), 360); }, true);
  const MENU = [['settings', 'Settings']];      // Statistics는 방의 앨범 아래 Streak 불꽃으로 옮김      // 230단계: My Pet은 위쪽 펫 단추로만 (메뉴에서 뺌)      // 151단계: Study는 서류 가방 단추로만 (메뉴에서 뺌)      // 26단계: 펫 방이 첫 화면, 공부 목차는 'Study'      // Settings = 음량·음악·저장 안내 (화면을 옮기지 않고 그 자리에서 열림)
  const MENU_OF = { room: 'pet', shop: 'pet', join: 'pet', quest: 'pet', stats: 'stats', progress: 'stats' };      // 그 밖의 화면(목차·게임)은 Home
  const MainMenu = (() => {
    let el = null;
    function close() { if (el) { el.remove(); el = null; } }
    function open() {
      if (el) { close(); return; }
      const cur = MENU_OF[app.dataset.screen] || 'home', ic = { home: typeof BOOK_IC !== 'undefined' ? BOOK_IC : ICON_HOME, pet: IC.paw, stats: ICON_CAL, settings: IC.gear };
      const noPet = !(Pet.S && Pet.S.profile && Pet.S.dog);      // 125단계: 처음 입양하기 전에는 메뉴에도 Study·Statistics 없음
      const acc = typeof Cloud !== 'undefined' && Cloud.on() ? `<button class="mm-row mm-acc${Cloud.user ? ' in' : ''}" type="button" role="menuitem" data-k="account">${Cloud.G}<span>${esc(Cloud.label())}</span></button>` : '';      // 226단계: 구글 로그인
      el = h('div', 'mm-wrap', `<div class="mm" role="menu" aria-label="Menu">${acc}${MENU.filter(([k]) => !noPet || k === 'pet' || k === 'settings').map(([k, l]) => `<button class="mm-row" type="button" role="menuitem" data-k="${k}"${k === cur ? ' aria-current="page"' : ''}>${ic[k]}<span>${l}</span></button>`).join('')}${InstallGuide.need() ? `<button class="mm-row" type="button" role="menuitem" data-k="install"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M12 8v6M9 11.5l3 3 3-3"/></svg><span>Install app · 설치</span></button>` : ''}<button class="mm-row" type="button" role="menuitem" data-k="audio"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg><span>Improve audio</span></button></div>`);
      el.addEventListener('click', (e) => { if (e.target === el) close(); });
      el.querySelectorAll('.mm-row').forEach((b) => b.addEventListener('click', () => {
        close(); Sound.tap();
        const k = b.dataset.k;
        if (k === 'settings') { Sound.unlock(); Settings.open(); return; }
        if (k === 'install') { InstallGuide.open(); return; }
        if (k === 'audio') { InstallGuide.open('audio'); return; }      // 230단계: 기기에 중국어·일본어 음성 받는 방법
        if (k === 'account') { Cloud.tap(); return; }
        if (k === 'move') { PetMove.open(); return; }      // 195단계      // 187단계      // 닫으면 보던 화면 그대로
        if (k === 'home') Shell.go(LangPick);      // 133단계: 공부 첫 화면 = Korean / Japanese
        else if (k === 'stats') Shell.go(Stats, {});            // 달력: 날짜별 사용 시간·얻은 코인 (+ 7-Day Streak)
        else if (!Pet.S.profile || !Pet.S.dog) Shell.go(Join, {});
        else Shell.go(Room, {});
      }));
      document.body.appendChild(el);
      (el.querySelector('.mm-row[aria-current]') || el.querySelector('.mm-row')).focus({ preventScroll: true });
    }
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    return { open, close, isOpen: () => !!el };
  })();
  /* 소리 켜기·끄기는 두 앱에 한꺼번에 */
  function setMusicAll(on) { AudioHub.set({ bgmOn: !!on }); Sound.unlock(); }

  /* ───────── 한글 앱 (그림자 루트 안에서 원래 화면 그대로) ───────── */
  let hgListening = false;
  const HG = (() => {
    let host = null, api = null;
    const HUB = {
      kv: { get: (k) => Pet.kv.get(k), set: (k, val) => Pet.kv.set(k, val) },
      title: (t) => Shell.title(t), back: (fn) => Shell.back(fn), tools: (nodes) => Shell.tools(...nodes),
      screen: (id) => { app.dataset.hg = id; AudioHub.stopAll('hangul-screen'); Cheer.screen(); CoinFx.screen(id); },
      review: (it) => Review.miss(it),                                   // 20단계: 한글 게임의 오답 기록
      coins: (ref, key) => (ref && ref.parentNode ? CoinFx.attach(ref.parentNode, ref.nextSibling, key) : null),      // 끝 화면 코인 연출 (20단계): ref 다음 줄에
      fanfare: () => CoinFx.fanfare(),
      exit: () => Shell.go(Hub),
      /* Hangul의 한 범위(단원·Total Review)에서 Word Connect 열기: 그 범위에 등록된 단어만 넘겨받음. 끝나면 Hangul의 그 자리로 */
      connect: (u) => Shell.go(HgConnect, { id: 'hg:' + u.id, name: 'Hangul ' + u.title, words: u.words, app: 'hangul', game: 'hg-connect', exit: () => Shell.go(HangulScreen, 'resume') }),
      /* Hangul의 한 범위(단원·Total Review)에서 Say It on the Beat 열기: 그 범위의 단어만 */
      say: (u) => Shell.go(HgSay, { id: 'hg:' + u.id, name: 'Hangul ' + u.title, words: u.words, app: 'hangul', game: 'hg-say', why: 'Hangul ' + u.title + ' Say the Word', exit: () => Shell.go(HangulScreen, 'resume') }),      // 41단계
      swipe: (u) => Shell.go(HgSwipe, { id: 'hg:' + u.id, name: 'Hangul ' + u.title, title: 'Learn Words', words: u.words, app: 'hangul', game: 'hg-swipe', done: u.done, capRounds: 3, exit: () => Shell.go(HangulScreen, 'resume') }),      // 78단계: 한글 Word Cards → 넘기기 카드
      get tyIcon() { return Swipe.TY_IC; },      // 239단계: 한글 단원의 Test Yourself 아이콘도 뒤집히는 카드
      swipeTest: (u) => Shell.go(SwipeTest, { id: 'hg:' + u.id, name: 'Hangul ' + u.title, words: u.words, app: 'hangul', game: 'hg-swipe', exit: () => Shell.go(HangulScreen, 'resume') }),      // 231단계: 한글 단원의 Test Yourself
      beat: (u) => Shell.go(HgBeat, { id: 'hg:' + u.id, name: 'Hangul ' + u.title, words: u.words, app: 'hangul', game: 'hg-beat', exit: () => Shell.go(HangulScreen, 'resume') }),
      /* Hangul의 음절 게임(단원의 Syllable Game · Total Review)도 어휘와 같은 끌어 놓기 게임을 씀 */
      syllable: (o) => Shell.go(HgSyllable, { id: 'hg:' + o.id, name: 'Hangul ' + o.title, title: 'Picture Game', words: o.words, app: 'hangul', game: o.game, cap: o.cap, listen: true,
        decoys: o.decoys, done: o.done, backLabel: o.backLabel, exit: () => Shell.go(HangulScreen, 'resume'), again: () => HUB.syllable(o) }),
      /* 25단계: 한글 Total Review의 Check the Meaning — 영어 뜻을 보고 음절을 끌어 넣기 (어휘의 같은 게임) */
      meaning: (o) => Shell.go(HgMeaning, { id: 'hg:' + o.id, name: 'Hangul ' + o.title, title: 'Check the Meaning', words: o.words, app: 'hangul', game: o.game, cap: o.cap,
        decoys: o.decoys, done: o.done, backLabel: o.backLabel, exit: () => Shell.go(HangulScreen, 'resume'), again: () => HUB.meaning(o) }),
      gameCard: (kind, o) => GameArt.card(kind, o), artWatch: (root) => GameArt.watch(root),      // 게임 카드·동작 아이콘은 두 앱이 같은 것
      listening: (on) => { hgListening = !!on; },
      claimVoice: () => {}, sound: Sound, audio: AudioHub, cheer: Cheer,      // 소리 엔진·발음 대기열·배경음악은 앱 전체에 하나
      musicOn: () => Sound.musicOn, sfxOn: () => Sound.fxOn,
      attempt: (o) => Attempt.make(Object.assign({ app: 'hangul' }, o)),
      deck: (list, cap) => DeckCore.make(list, cap),          // 한 판의 문제 묶음: 단어 수 + 약 30%, 매번 무작위 (어휘 게임과 같은 규칙)
      nearest: (typed, words) => DeckCore.nearest(typed, words),
      lesson: (u, a) => Pet.studyEv({ k: 'lesson', u, a }),      // 207단계: 한글 강의·활동을 끝까지 → 퀘스트
      done: (game) => Pet.gameDone('hg-done:' + game + ':' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), game),
      /* 160단계: 한글 Learn Sounds — 카드를 누를 때마다 한 번씩 세고 3번이면 +1코인. 같은 카드는 하루 3번까지만 셈 · 날이 바뀌면 처음부터 (Play All은 세지 않음) */
      tapCoin: (scope, key, why) => paySoundTap('hangul', scope, key, why),
      bonus: (id, why, n) => { try { return Pet.judge('hg-sec:' + id, 'bonus', 'hg-lesson', why, n || 10); } catch (e) { return null; } },      // 103단계: 한글 입문·발음 규칙 한 과를 처음 마치면 +10 (한 번만)
      ready: () => Pet.ready,
      active: () => app.dataset.screen === 'hangul',
      petBreed: () => { try { return Pet.S && Pet.S.dog ? Pet.S.dog.breed : null; } catch (e) { return null; } },      // 132단계: 기차에 타는 펫
      petFig: (id, e) => { try { return dogSVG(id, e || ''); } catch (err) { return ''; } },
    };
    function ensure() {
      if (host) return;
      if (!document.querySelector('link[data-hg-fonts]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = HG_FONTS; l.dataset.hgFonts = '1'; document.head.appendChild(l); }
      host = h('div', 'hg-host');
      const root = host.attachShadow({ mode: 'open' });
      root.innerHTML = `<style>${HG_CSS}</style><div class="app" id="app" data-screen="units"><header class="top" hidden><span id="titleText"></span><span class="listening" id="listening" role="status" aria-live="polite"></span><button id="btnMenu" type="button" hidden></button></header><div class="subbar" id="subbar"></div><main class="view" id="view"></main></div><div id="flyLayer"></div><div id="fx"></div>`;
      api = bootHangul(root, host, HUB);
      window.__hg = api;                               // 시험용: 한글 모듈의 출제 함수 확인
      AudioHub.add('hangul', { stop: () => api.stopVoice(), speaking: () => hgListening });
    }
    return { ensure, get host() { return host; }, get api() { return api; } };
  })();
  const HangulScreen = {
    id: 'hangul',
    mount(v, where) {
      v.classList.add('hg-view');
      Shell.title('Hangul'); Shell.back(() => Shell.go(Hub));
      waitReady(v, () => { HG.ensure(); v.replaceChildren(HG.host); HG.api.enter(where); });   // where = 'resume' → 마지막 한글 화면으로
    },
    unmount() { if (HG.api) HG.api.leave(); app.dataset.hg = ''; Shell.tools(); },
  };

  /* ───────── 어휘 교재 목록 (교재를 늘리려면 여기에 한 줄 추가) ───────── */
  const TEXTBOOKS = [
    { id: 'snu', name: 'SNU Korean+', desc: 'Words from your SNU Korean+ textbook', topics: () => TOPICS, open: () => Shell.go(SnuLevels) },
  ];
  /* 59단계: SNU Korean+ 레벨 목차 — 책 레벨이 늘면 여기에 한 줄씩 (지금은 1A = 단원 1-1 …) */
  const SNU_LEVELS = [{ id: '1A', topics: () => TOPICS, open: () => Shell.go(Home) }];
  const SnuLevels = {
    id: 'levels',
    mount(v) {
      Shell.title('SNU Korean+'); Shell.back(() => Shell.go(VocabBooks)); Sound.song('calm');
      this.off = LevelWheel(v, SNU_LEVELS.map((lv) => { const tps = lv.topics(), n = tps.reduce((a, t) => a + t.words.length, 0); return { id: lv.id, label: lv.id, aria: `Level ${lv.id}, ${tps.length} units, ${n} words`, lv }; }), (it) => it.lv.open(), 'snu');
    },
    unmount() { if (this.off) this.off(); this.off = null; },
  };
  const VocabBooks = {
    id: 'books',
    mount(v) {
      Shell.title('Vocabulary'); Shell.back(() => Shell.go(Hub)); Sound.song('calm');
      v.classList.add('scroll');
      const wrap = h('section', 'hub-list');
      wrap.appendChild(ReviewCard('ko'));      // 228단계: 제목 없이 (일본어·중국어와 같음)
      TEXTBOOKS.forEach((b, i) => {
        const tps = b.topics(), n = tps.reduce((s, t) => s + t.words.length, 0);
        const strip = tps.slice(0, 4).map((t) => `<span class="hb-th">${artHTML(t.words[0].art)}</span>`).join('');
        const c = h('button', 'tile-card hub-card book', `<span class="hb-art">${strip}</span><span class="tx"><b>${b.name}</b></span><span class="go">${ICON.go}</span>`);
        c.type = 'button'; c.style.setProperty('--i', i);
        c.addEventListener('click', () => { Sound.tap(); b.open(); });
        wrap.appendChild(c);
      });
      v.appendChild(wrap);
    },
  };

  /* 127단계: 게임별 총복습 — Vocabulary → 게임 고르기 → 책 고르기 → 단원 범위(처음·끝을 누르거나 끌어서) → 그 범위의 단어 전부로 게임.
     단어 기록(복습 날짜)은 원래 단원 이름으로 남음 (w._u) */
  const RV_SCREENS = () => ({ merge: MergeGame, syllable: SylDrag, build: BuildWord, connect: ConnectGame, rain: RainGame, beat: BeatGame, say: VocabSay });
  const RV_KIND = { merge: 'jamo', syllable: 'syllable', build: 'build', connect: 'connect', rain: 'rain', beat: 'beat', say: 'say' };
  const rvWords = (tps) => { const seen = new Set(), out = []; tps.forEach((t) => t.words.forEach((w) => { const k = w.key || w.ko; if (seen.has(k)) return; seen.add(k); out.push(Object.assign({}, w, { _u: w._u || t.id })); })); return out; };      // 228단계: 일본어·중국어는 원래 진도 키(_u) 그대로
  const RV_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v4.5h4.5"/><path d="M12 7.5V12l3 2"/></svg>';
  /* 228단계: Review by Game 카드 — 한국어 · 일본어 · 중국어 같은 모양 */
  function ReviewCard(src) {
    const rv = h('button', 'tile-card hub-card rv-card', `<span class="rv-ic">${RV_ICON}</span><span class="tx"><b>Review by Game</b></span><span class="go">${ICON.go}</span>`);
    rv.type = 'button'; rv.addEventListener('click', () => { Sound.tap(); Shell.go(ReviewGames, { src }); });
    return rv;
  }
  const RV_SRC = {
    ko: { back: () => Shell.go(VocabBooks), games: () => GAMES },
    ja: { back: () => Shell.go(JV.Topics), games: () => GAMES.filter((g) => g.id !== 'merge' && g.id !== 'rain'),      // 237단계: 일본어는 소나기 게임 없음 (너무 어려움)
      book: () => ({ id: 'ja', name: 'Japanese', topics: () => JV.D.decks.map((k) => JV.topic(k.id)) }) },
    zh: { back: () => Shell.go(ZV.Levels), games: () => GAMES.filter((g) => ZV.GAMES_ZH.includes(g.id)) },
  };
  const ReviewGames = {
    id: 'rv-games',
    mount(v, o) {
      const src = (o && o.src) || 'ko', R = RV_SRC[src];
      Shell.title('Review'); Shell.back(R.back); Sound.song('calm');
      v.classList.add('scroll');
      const KIND = src === 'ja' ? { syllable: 'jsyl', build: 'jbuild', connect: 'jconnect', rain: 'jrain', beat: 'jbeat', say: 'jsay' } : src === 'zh' ? { syllable: 'zsyl', build: 'zbuild', connect: 'zconnect', beat: 'zbeat', say: 'zsay' } : RV_KIND;
      if (src === 'ja') JV.ensure(); if (src === 'zh') ZV.ensure && ZV.ensure();
      const wrap = h('section', 'modes rv', '');
      const grid = h('div', 'ggrid', R.games().map((g) => GameArt.card(KIND[g.id] || RV_KIND[g.id], { attrs: `data-game="${g.id}"` })).join(''));
      grid.querySelectorAll('.gcard').forEach((c) => c.addEventListener('click', () => { Sound.tap(); const game = c.dataset.game;
        if (src === 'ja') return Shell.go(ReviewRange, { game, src, skipBook: true });
        if (src === 'zh') return Shell.go(ReviewLevel, { game });
        TEXTBOOKS.length > 1 ? Shell.go(ReviewBook, { game }) : Shell.go(ReviewRange, { game, book: TEXTBOOKS[0].id, skipBook: true }); }));
      wrap.appendChild(grid); GameArt.watch(grid); v.appendChild(wrap);
    },
  };
  /* 228단계: 중국어 = 급수(HSK 1~6) 고르기 → 그 급수의 주제 범위 */
  const ReviewLevel = {
    id: 'rv-level',
    mount(v, o) {
      Shell.title('Review · ' + GAMES.find((g) => g.id === o.game).name); Shell.back(() => Shell.go(ReviewGames, { src: 'zh' })); Sound.song('calm');
      v.classList.add('scroll');
      const wrap = h('section', 'hub-list rv-lv'); v.appendChild(wrap);
      ZV.catalog().then((c) => {
        c.levels.forEach((L, i) => {
          const b = h('button', 'tile-card hub-card book', `<span class="tx"><b>${L.name}</b></span><span class="go">${ICON.go}</span>`);
          b.type = 'button'; b.style.setProperty('--i', i);
          b.addEventListener('click', () => { Sound.tap(); Shell.go(ReviewRange, { game: o.game, src: 'zh', level: L.level }); });
          wrap.appendChild(b);
        });
      }).catch(() => { wrap.innerHTML = '<button type="button" class="rk-retry" aria-label="Try again">↻</button>'; wrap.firstChild.addEventListener('click', () => Shell.go(ReviewLevel, o)); });
    },
  };
  const ReviewBook = {
    id: 'rv-book',
    mount(v, o) {
      Shell.title('Review · ' + GAMES.find((g) => g.id === o.game).name); Shell.back(() => Shell.go(ReviewGames)); Sound.song('calm');
      v.classList.add('scroll');
      const wrap = h('section', 'hub-list');
      TEXTBOOKS.forEach((b, i) => {
        const tps = b.topics(), n = tps.reduce((a, t) => a + t.words.length, 0);
        const strip = tps.slice(0, 4).map((t) => `<span class="hb-th">${artHTML(t.words[0].art)}</span>`).join('');
        const c = h('button', 'tile-card hub-card book', `<span class="hb-art">${strip}</span><span class="tx"><b>${b.name}</b></span><span class="go">${ICON.go}</span>`);
        c.type = 'button'; c.style.setProperty('--i', i);
        c.addEventListener('click', () => { Sound.tap(); Shell.go(ReviewRange, { game: o.game, book: b.id }); });
        wrap.appendChild(c);
      });
      v.appendChild(wrap);
    },
  };
  const ReviewRange = {
    id: 'rv-range',
    mount(v, o) {
      const src = o.src || 'ko';
      const zl = src === 'zh' ? ZV.levelOf(o.level) : null;      // 228단계: 중국어는 아직 안 받은 단원도 있으니 이름·낱말 수만 먼저
      const book = src === 'ja' ? RV_SRC.ja.book() : src === 'zh' ? { id: 'zh-' + o.level, name: zl.name, topics: () => zl.decks.map((d) => ({ id: 'zv-' + d.id, deck: d.id, name: ((typeof Lang !== 'undefined' && Lang.get() === 'ko' && d.nameKo) ? d.nameKo : d.nameEn), en: '', theme: d.nameKo, words: Array.from({ length: d.count }, () => ({})) })) }
        : TEXTBOOKS.find((b) => b.id === o.book) || TEXTBOOKS[0];
      const tps = book.topics(), G = GAMES.find((g) => g.id === o.game);
      const key = 'rv-range:' + book.id; let a = 0, b = tps.length - 1;
      try { const r = String(Pet.kv.get(key) || '').split('-').map(Number); if (r.length === 2 && r[0] >= 0 && r[1] < tps.length && r[0] <= r[1]) { a = r[0]; b = r[1]; } } catch (e) { /* 무시 */ }
      if (o.a != null) { a = o.a; b = o.b; }
      Shell.title(book.name + ' · ' + G.name); Shell.back(() => (src === 'zh' ? Shell.go(ReviewLevel, { game: o.game }) : Shell.go(o.skipBook ? ReviewGames : ReviewBook, { game: o.game, src }))); Sound.song('calm');
      v.classList.add('scroll');
      const wrap = h('section', 'rv-wrap', `
        <div class="rv-quick"><button type="button" class="rv-all">All units</button></div>
        <div class="rv-list" role="listbox" aria-multiselectable="true" aria-label="Units"></div>
        <div class="rv-foot"><div class="rv-sum" aria-live="polite"></div><button type="button" class="cta rv-go">Start</button></div>`);
      const list = wrap.querySelector('.rv-list'), sum = wrap.querySelector('.rv-sum'), go = wrap.querySelector('.rv-go');
      const rows = tps.map((t, i) => {
        const r = h('div', 'rv-unit' + (src === 'ko' ? '' : ' wide'), `<span class="rv-dot"></span><b>${t.name}</b><span class="rv-en">${t.en}${src === 'ko' ? `<small lang="ko">${t.theme}</small>` : ''}</span><span class="rv-n">${src === 'zh' ? t.words.length : wordsFor(t, o.game).length}</span>`);
        r.setAttribute('role', 'option'); r.tabIndex = 0; r.dataset.i = i; list.appendChild(r); return r;
      });
      const pick = () => tps.slice(a, b + 1);
      function paint() {
        rows.forEach((r, i) => { const on = i >= a && i <= b; r.classList.toggle('on', on); r.classList.toggle('first', i === a); r.classList.toggle('last', i === b); r.setAttribute('aria-selected', on ? 'true' : 'false'); });
        const n = src === 'zh' ? pick().reduce((m, t) => m + t.words.length, 0) : wordsFor({ words: rvWords(pick()) }, o.game).length;
        sum.innerHTML = `<b>${tps[a].name}${a === b ? '' : ' – ' + tps[b].name}</b><span>${n} words</span>`;
        go.disabled = !n; wrap.querySelector('.rv-all').classList.toggle('on', a === 0 && b === tps.length - 1);
      }
      /* 누르기: 첫 번째 누름 = 처음, 두 번째 = 끝 (거꾸로 눌러도 됨). 끌기: 누른 곳부터 손가락이 있는 곳까지 */
      let anchor = null, drag = null, moved = false;
      const rowAt = (y) => { let k = -1; rows.forEach((r, i) => { const q = r.getBoundingClientRect(); if (y >= q.top - 4 && y <= q.bottom + 4) k = i; }); return k; };
      list.addEventListener('pointerdown', (e) => { const k = rowAt(e.clientY); if (k < 0) return; drag = { k, y: e.clientY }; moved = false; try { list.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ } });
      list.addEventListener('pointermove', (e) => {
        if (!drag) return; const k = rowAt(e.clientY);
        if (!moved && (Math.abs(e.clientY - drag.y) < 10 || k === drag.k)) return;
        moved = true; if (k < 0) return; a = Math.min(drag.k, k); b = Math.max(drag.k, k); anchor = null; paint();
      });
      const up = (e) => {
        if (!drag) return; const k = drag.k; drag = null;
        if (moved) { Sound.tap(); return; }
        if (anchor == null) { anchor = k; a = b = k; } else { a = Math.min(anchor, k); b = Math.max(anchor, k); anchor = null; }
        Sound.tap(); paint();
      };
      list.addEventListener('pointerup', up); list.addEventListener('pointercancel', () => { drag = null; });
      list.addEventListener('keydown', (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; const k = +e.target.dataset.i; if (isNaN(k)) return; e.preventDefault(); if (anchor == null) { anchor = k; a = b = k; } else { a = Math.min(anchor, k); b = Math.max(anchor, k); anchor = null; } paint(); });
      wrap.querySelector('.rv-all').addEventListener('click', () => { Sound.tap(); a = 0; b = tps.length - 1; anchor = null; paint(); });
      go.addEventListener('click', async () => {
        if (go.classList.contains('busy')) return;
        Sound.tap(); try { Pet.kv.set(key, a + '-' + b); } catch (e) { /* 무시 */ }
        const back = { game: o.game, book: book.id, skipBook: o.skipBook, a, b, src, level: o.level };
        const nm = (src === 'ko' ? tps[a].name + (a === b ? '' : '–' + tps[b].name) : a === b ? tps[a].name : 'Review');
        let list = pick();
        if (src === 'zh') { go.classList.add('busy'); try { list = await Promise.all(list.map((t) => ZV.open(t.deck))); } catch (e) { go.classList.remove('busy'); go.classList.add('fail'); setTimeout(() => go.classList.remove('fail'), 1500); return; } go.classList.remove('busy'); }
        const tp = { id: (src === 'zh' ? 'zv-' : src === 'ja' ? 'jv-' : '') + 'rv-' + tps[a].id + '~' + tps[b].id, name: nm, title: G.name, en: 'Review', theme: '복습', tint: tps[a].tint, words: rvWords(list), review: true, exit: () => Shell.go(ReviewRange, back) };
        if (src === 'ja') Object.assign(tp, { jv: true, lang: 'ja', app: 'ja' });
        if (src === 'zh') Object.assign(tp, { zv: true, lang: 'zh', app: 'zh' });
        if (src === 'ja') JV.use(tp); if (src === 'zh') ZV.use(tp);
        Shell.go(RV_SCREENS()[o.game], tp);
      });
      paint(); v.appendChild(wrap);
      if (src !== 'ko') requestAnimationFrame(() => { const bs = [...wrap.querySelectorAll('.rv-unit.wide b')]; if (!bs.length || !window.__fitLine) return; const m = Math.min(...bs.map((b) => window.__fitLine(b, 19, 12))); bs.forEach((b) => { b.style.fontSize = m + 'px'; }); });      // 229단계: 단원 이름은 한 줄 (넘치면 모두 같은 크기로 줄임)
    },
  };
  /* ───────── 펫샵 가게 그림 (입양하러 들어가는 곳) ───────── */
  const SHOP_BACK = `<svg class="shop-svg" viewBox="0 0 240 200" aria-hidden="true">
      <ellipse cx="120" cy="192" rx="106" ry="7" fill="rgba(70,45,20,.13)"/>
      <rect x="26" y="60" width="188" height="128" rx="7" fill="#FFF1DE"/><rect x="26" y="176" width="188" height="12" rx="3" fill="#F0D2B0"/>
      <rect x="38" y="86" width="98" height="80" rx="9" fill="#E3BC8E"/><rect x="44" y="92" width="86" height="68" rx="5" fill="#DDF2FA"/><rect x="44" y="146" width="86" height="14" fill="#F6D7B2"/>
      <rect x="146" y="86" width="60" height="102" rx="9" fill="#E3BC8E"/><rect x="151" y="91" width="50" height="97" rx="6" fill="#FFD98A"/>
      <path d="M151 188l50 0 0-22c-14-8-36-8-50 0z" fill="#FFE7AE"/>
      <g class="shop-door"><rect x="151" y="91" width="50" height="97" rx="6" fill="#F4A261"/><rect x="157" y="98" width="38" height="30" rx="5" fill="#DDF2FA"/><rect x="157" y="135" width="38" height="44" rx="4" fill="#EE9550"/><circle cx="193" cy="146" r="3.6" fill="#FFE08A"/>
        <g class="shop-sign"><path d="M168 99l8-6 8 6" fill="none" stroke="#9A6B3F" stroke-width="1.6"/><rect x="161" y="104" width="30" height="14" rx="3.5" fill="#fff" stroke="#2FC09A" stroke-width="1.6"/><text x="176" y="114.5" text-anchor="middle" font-size="8.5" font-weight="900" fill="#1F9E7D" font-family="system-ui,sans-serif">OPEN</text></g></g>
      <rect x="140" y="186" width="72" height="6" rx="3" fill="#2FC09A"/>
      <g>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${16 + i * 26} 46h26v20a13 13 0 0 1-26 0z" fill="${i % 2 ? '#fff' : '#FF8FB1'}"/>`).join('')}</g>
      <rect x="16" y="44" width="208" height="5" rx="2" fill="#F56C97"/>
      <rect x="22" y="6" width="196" height="40" rx="13" fill="#2FC09A"/><rect x="22" y="38" width="196" height="8" rx="4" fill="#1F9E7D"/>
      <text x="120" y="33" text-anchor="middle" font-size="20" font-weight="900" fill="#fff" font-family="system-ui,sans-serif" letter-spacing="1">PET SHOP</text>
      <g fill="#fff" opacity=".9"><circle cx="40" cy="26" r="4"/><circle cx="34" cy="19" r="2"/><circle cx="40" cy="16" r="2"/><circle cx="46" cy="19" r="2"/><circle cx="200" cy="26" r="4"/><circle cx="194" cy="19" r="2"/><circle cx="200" cy="16" r="2"/><circle cx="206" cy="19" r="2"/></g>
    </svg>`;
  const SHOP_FRONT = `<svg class="shop-svg front" viewBox="0 0 240 200" aria-hidden="true"><path d="M52 94h12l-18 64h-2zM70 94h5l-18 64h-5z" fill="#fff" opacity=".55"/><rect x="44" y="92" width="86" height="68" rx="5" fill="none" stroke="#C99A66" stroke-width="2"/><rect x="86" y="92" width="2.4" height="68" fill="#E3BC8E"/></svg>`;
  function shopHTML() {
    return `<span class="shop-art">${SHOP_BACK}<span class="shop-pets">${[['maltese', 'normal'], ['korshort', 'happy'], ['djungarian', 'normal']].map(([b, e]) => petMini(b, e)).join('')}</span>${SHOP_FRONT}</span>
      <span class="shop-cap"><b>Adopt a pet</b><span>Tap the pet shop to choose your first pet.</span></span>`;
  }
  /* 가게에 들어가는 느낌: 종소리 → 문이 열리고 → 문 쪽으로 다가감 → 입양 화면 */
  function enterShop(el, go) {
    if (el.classList.contains('entering')) return;
    if (Sound.chime) Sound.chime(); else Sound.tap();
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { go(); return; }
    el.classList.add('entering'); setTimeout(go, 820);
  }

  /* ───────── 홈: Hangul · Vocabulary Practice ───────── */
  const APP_NAME = 'LingoPet';      // 126단계 → 129단계: 앱 이름 LingoPet (링고펫 · 홈 화면 아이콘 이름과 같게)        // 앱 이름: 시작 화면 · 홈 화면 머리줄 · 브라우저 탭 제목
  /* 시작 화면: 앱 이름이 로켓처럼 위로 솟아오르고 그 자리에 목차가 나타남 (새로 연 세션에서 한 번만) */
  const APP_VER = '12.77.44'; window.__APP_VER = APP_VER;           // 홈 화면 맨 아래에 작게 보임 (새 버전이 열렸는지 확인용)
  /* 26단계: 앱을 열면 시작 화면(MyKoreanTG) 다음 바로 펫 방 (펫이 없으면 입양부터). 공부는 방의 'Let's go study'로 */
  /* 230단계: 'Loading...' 첫 화면은 펫 방(또는 입양 화면)이 뜨면 사라짐 */
  function bootDone() { const b = document.getElementById('bootLoad'); if (!b) return; b.style.opacity = '0'; setTimeout(() => b.remove(), 260); }
  setTimeout(bootDone, 20000);      // 무슨 일이 있어도 20초 뒤에는 걷힘
  /* 269단계: 작은 폰을 가로로 들면 세로로 돌리라는 그림 (기기 화면 크기·방향 기준이라 키보드가 올라와도 뜨지 않음 · 태블릿·펼친 폴더블은 그대로) */
  (() => {
    const box = document.createElement('div'); box.className = 'rot-hint'; box.setAttribute('aria-hidden', 'true');
    box.innerHTML = '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><rect x="20" y="8" width="24" height="44" rx="5"/><path d="M29 45h6"/><path d="M50 16a22 22 0 0 1 6 14"/><path d="M57 24l-1 6-6-2"/></svg>';
    const fit = () => {
      let o = ''; try { o = (screen.orientation && screen.orientation.type) || ''; } catch (e) { o = ''; }
      if (!o && typeof window.orientation === 'number') o = Math.abs(window.orientation) === 90 ? 'landscape' : 'portrait';
      const small = Math.min(screen.width || 0, screen.height || 0) < 500, coarse = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
      document.documentElement.classList.toggle('rot-land', /^landscape/.test(o) && small && coarse);
    };
    const add = () => { if (!box.isConnected && document.body) document.body.appendChild(box); fit(); };
    if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
    try { if (screen.orientation) screen.orientation.addEventListener('change', fit); } catch (e) { /* 무시 */ }
    window.addEventListener('orientationchange', () => setTimeout(fit, 60)); window.addEventListener('resize', fit);
  })();
  const Start = {
    id: 'start',
    mount(v) {
      Shell.title(APP_NAME); Shell.back(null); InApp.check(); InstallGuide.maybe(); try { Cloud.start(); } catch (e) { /* 무시 */ }      /* 230단계: 앱 안 시작 화면(LingoPet 글자 + 펫들) 없앰 — 휴대폰이 띄우는 로딩 하나만 */      /* 187단계: 웹사이트를 브라우저로 열었으면 '휴대폰에 설치하기' 그림 안내 */      // 82단계: 카카오톡 등 앱 안 브라우저면 크롬/사파리로 열기 안내
      const go = () => { openMe(); StreakHello.maybe(600); DailyCard.maybe(1200); bootDone(); };      // 162단계: 그날 처음 열면 Streak 알림 (시작 애니메이션이 끝난 뒤)
      if (Pet.ready) { go(); return; }
      v.innerHTML = '<div class="pet-wait"><span class="spin"></span></div>';
      this.off = Pet.on((t) => { if (Pet.ready && app.dataset.screen === 'start') { if (this.off) this.off(); this.off = null; go(); } });
    },
    unmount() { if (this.off) this.off(); this.off = null; },
  };
  /* 229단계: 세 언어 첫 화면의 아래쪽 (같은 모양) — 7-Day Streak · 버전. wrap에 붙이고, 끄는 함수를 돌려줌 */
  function hubFoot(wrap, noStreak) {      // 262단계: 7-Day Streak은 언어 고르기 화면에만 — 언어 첫 화면들은 버전만 (noStreak)
    noStreak = true;      // 홈 맨 아래 'Daily Photocard' 줄은 뺌 (방의 연속 방문 단추로 그대로 들어갈 수 있음) — 버전 글자만 남김
    const sk = h('button', 'hub-streak'); sk.type = 'button'; sk.hidden = true;
    const ver = h('p', 'hub-ver', 'v' + APP_VER); ver.setAttribute('aria-label', 'Version');
    if (noStreak) wrap.append(ver); else wrap.append(sk, ver);
    sk.addEventListener('click', () => { Sound.tap(); Shell.go(Progress, {}); });
    { let n = 0, t0 = 0; ver.addEventListener('click', () => {      // 190단계: 숨은 졸업 연습 — 버전 글자 3번 탭 (298단계)
      const t = Date.now(); n = t - t0 < 1500 ? n + 1 : 1; t0 = t;
      if (n >= 6 && typeof GradTry !== 'undefined') { n = 0; GradTry.ask(); }      // 300단계: 6번 연타 = Developer Mode
    }); }
    const paint = () => {
      if (noStreak) return;
      sk.hidden = !Pet.ready; if (!Pet.ready) return;
      const st = Pet.streak();
      sk.setAttribute('aria-label', `Daily photocard${st.todayDone ? ': done for today' : ''}. Visit every day = a new photocard`);
      sk.innerHTML = `<span class="hs-top"><span class="hs-ic">${TAB_IC.progress}</span><b>Daily Photocard</b></span>${streakDays(st)}`;
    };
    paint(); return Pet.on(paint);
  }
  window.hubFoot = hubFoot;
  /* 230단계: 레벨 고르기 = 화면 가운데 휠. 화면 어디서든 위아래로 밀면 도로로록 돌아가고, 탭하면 가운데 레벨로 들어감 */
  function LevelWheel(v, items, pick, key) {
    const ROW = 76, max = items.length - 1, kk = 'lw:' + key;
    let y = 0; try { y = Math.max(0, items.findIndex((x) => x.id === Pet.kv.get(kk))); } catch (e) { /* 무시 */ }
    let raf = 0, last = Math.round(y), drag = null, dragged = false, pressed = false, acc = 0, alive = true;
    const root = h('section', 'lw', '<div class="lw-band" aria-hidden="true"></div><div class="lw-list" role="listbox" aria-label="Level"></div>');
    const list = root.querySelector('.lw-list');
    const els = items.map((it) => { const b = h('button', 'lw-it', `<b>${esc(it.label)}</b><span class="go" aria-hidden="true">${ICON.go}</span>`); b.type = 'button'; b.setAttribute('role', 'option'); if (it.aria) b.setAttribute('aria-label', it.aria); list.appendChild(b); return b; });
    v.classList.remove('scroll'); v.classList.add('lw-view'); v.appendChild(root);
    const cur = () => Math.round(Math.max(0, Math.min(max, y)));
    function paint() {
      const c = cur();
      els.forEach((b, i) => {
        const d = i - y, ad = Math.abs(d), a = Math.max(-1, Math.min(1, d / 3));
        b.style.transform = `translate(-50%,-50%) translateY(${(d * ROW).toFixed(1)}px) rotateX(${(-a * 58).toFixed(1)}deg) scale(${(1 - Math.min(1, ad) * 0.3).toFixed(3)})`;
        b.style.opacity = Math.max(0, 1 - ad * 0.3).toFixed(3); b.hidden = ad > 3.4;
        b.classList.toggle('on', i === c); b.setAttribute('aria-selected', i === c ? 'true' : 'false'); b.tabIndex = i === c ? 0 : -1;
      });
      if (c !== last) { last = c; try { Sound.roll(c * 3); } catch (e) { /* 무시 */ } try { if (navigator.vibrate) navigator.vibrate(4); } catch (e) { /* 무시 */ } }
    }
    function settle(t) {
      cancelAnimationFrame(raf); try { Pet.kv.set(kk, items[t].id); } catch (e) { /* 무시 */ }
      const stepF = () => { if (!alive) return; const d = t - y; if (Math.abs(d) < 0.003) { y = t; paint(); raf = 0; return; } y += d * 0.2; paint(); raf = requestAnimationFrame(stepF); };
      raf = requestAnimationFrame(stepF);
    }
    function go() { const c = cur(); settle(c); Sound.tap(); pick(items[c]); }
    function down(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      cancelAnimationFrame(raf); dragged = false; pressed = true;
      drag = { id: e.pointerId, sy: e.clientY, y0: y, on: false, pts: [{ t: e.timeStamp, y: e.clientY }] };
    }
    function move(e) {
      if (!drag || e.pointerId !== drag.id) return;
      const dy = e.clientY - drag.sy;
      if (!drag.on) { if (Math.abs(dy) < 8) return; drag.on = true; dragged = true; try { v.setPointerCapture(e.pointerId); } catch (er) { /* 무시 */ } }
      const t = drag.y0 - dy / ROW; y = t < 0 ? t * 0.3 : t > max ? max + (t - max) * 0.3 : t; paint();
      drag.pts.push({ t: e.timeStamp, y: e.clientY }); if (drag.pts.length > 6) drag.pts.shift();
    }
    function up(e) {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag; drag = null;
      if (!d.on) { if (raf === 0 && Math.abs(y - cur()) > 0.003) settle(cur()); return; }
      const a = d.pts.find((p) => e.timeStamp - p.t < 120) || d.pts[0], vel = -(e.clientY - a.y) / Math.max(16, e.timeStamp - a.t) / ROW;
      settle(Math.round(Math.max(0, Math.min(max, y + vel * 240))));
    }
    function click(e) {
      const hit = e.target.closest && e.target.closest('.lw-it'), i = hit ? els.indexOf(hit) : -1;
      if (!pressed && !(e.detail === 0 && hit)) return;      // 이 화면을 연 그 클릭(앞 화면에서 누른 것)은 무시 · 키보드 Enter는 통과
      pressed = false;
      if (dragged) { dragged = false; return; }
      if (i >= 0 && i !== cur()) { settle(i); return; }
      go();
    }
    function wheel(e) { e.preventDefault(); acc += e.deltaY; if (Math.abs(acc) < 40) return; const t = Math.max(0, Math.min(max, cur() + Math.sign(acc))); acc = 0; settle(t); }
    function key(e) { if (e.key === 'ArrowDown') { e.preventDefault(); settle(Math.min(max, cur() + 1)); } else if (e.key === 'ArrowUp') { e.preventDefault(); settle(Math.max(0, cur() - 1)); } }
    v.addEventListener('pointerdown', down); v.addEventListener('pointermove', move); v.addEventListener('pointerup', up); v.addEventListener('pointercancel', up);
    v.addEventListener('click', click); v.addEventListener('wheel', wheel, { passive: false }); document.addEventListener('keydown', key);
    paint(); last = cur();
    return () => {
      alive = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', key);
      v.removeEventListener('pointerdown', down); v.removeEventListener('pointermove', move); v.removeEventListener('pointerup', up); v.removeEventListener('pointercancel', up);
      v.removeEventListener('click', click); v.removeEventListener('wheel', wheel); v.classList.remove('lw-view');
    };
  }
  window.LevelWheel = LevelWheel;
  /* 한국어 첫 화면 — 일본어·중국어와 같은 순서·모양: 글자 → 표현 → 단어 (→ 활용) */
  const Hub = {
    id: 'hub',
    mount(v) {
      Shell.title('Korean'); Shell.back(() => Shell.go(LangPick)); Sound.song('calm');      // 133단계: 한국어 공부 첫 화면의 뒤로 = 언어 고르기
      v.classList.add('scroll');
      const wrap = h('section', 'hub ko-hub');
      wrap.innerHTML = `<button class="tile-card hub-card hangul" type="button"><span class="hb-big" lang="ko">한글</span><span class="tx"><b>Hangul</b></span><span class="go">${ICON.go}</span></button>
        <button class="tile-card hub-card basic" type="button"><span class="hb-big" lang="ko">표현</span><span class="tx"><b>Basic Expressions</b><small class="hb-prog"></small></span><span class="go">${ICON.go}</span></button>
        <button class="tile-card hub-card vocab" type="button"><span class="hb-big" lang="ko">단어</span><span class="tx"><b>Vocabulary</b></span><span class="go">${ICON.go}</span></button>
        <button class="tile-card hub-card conj" type="button"><span class="hb-big" lang="ko">활용</span><span class="tx"><b>Conjugation Practice</b></span><span class="go">${ICON.go}</span></button>
        <button class="tile-card hub-card rd ko-rd" type="button"><span class="hb-big" lang="ko">읽기</span><span class="tx"><b>Reading</b></span><span class="go">${ICON.go}</span></button>
        <button class="hub-shop" type="button" hidden></button><p class="hub-mode"></p>`;
      wrap.querySelector('.basic').addEventListener('click', () => { Sound.tap(); Shell.go(BasicMenu); });
      { const n = BasicExp.count(), pg = wrap.querySelector('.basic .hb-prog'); pg.textContent = n ? `${n} / ${BASIC_EXP.length}` : ''; }
      wrap.querySelector('.hangul').addEventListener('click', () => { Sound.tap(); Shell.go(HangulScreen); });
      wrap.querySelector('.vocab').addEventListener('click', () => { Sound.tap(); Shell.go(VocabBooks); });
      wrap.querySelector('.conj').addEventListener('click', () => { Sound.tap(); Shell.go(ConjBooks); });      // 127단계: 동사 활용 연습
      wrap.querySelector('.ko-rd').addEventListener('click', () => { Sound.tap(); Shell.go(Topik.Levels); });      // 258단계: TOPIK 1~6 읽기
      const shop = wrap.querySelector('.hub-shop'), md = wrap.querySelector('.hub-mode');
      const paint = () => {
        const S = Pet.S, D = S.dog;
        const need = Pet.ready && !(S.profile && D);      // 아직 펫이 없을 때만 펫샵
        shop.hidden = !need; if (need && !shop.firstChild) { shop.setAttribute('aria-label', 'Pet Shop: adopt a pet'); shop.innerHTML = shopHTML(); }
        md.textContent = Pet.mode === 'guest' && !window.__SITE ? 'Guest demo: progress is saved only in this browser on this device.' : '';      // 89단계: 웹사이트판은 기기 저장이 보통 방식이라 안내 안 함
      };
      shop.addEventListener('click', () => enterShop(shop, openMe));
      paint(); this.offs = [Pet.on(paint), hubFoot(wrap, true)];
      v.appendChild(wrap);
    },
    unmount() { (this.offs || []).forEach((f) => { if (typeof f === 'function') f(); }); this.offs = null; },
  };

  /* 114단계: 왼쪽으로 쓱 밀면 뒤로 (뒤로 단추를 누른 것과 같음). 단추는 따로 없음.
     끌기·그리기·옆으로 넘기는 게임 화면, 입력칸, 글자 조각 위에서는 쓰지 않음. 화면 가장자리(시스템 제스처)에서 시작한 것도 무시 */
  (() => {
    const DENY = ['toeic-p5', 'toeic-rc', 'home', 'merge', 'syllable', 'hg-syllable', 'connect', 'hg-connect', 'rain', 'swipe', 'hg-swipe', 'quest', 'beat', 'hg-beat', 'say', 'hg-say', 'be-say', 'be-match', 'be-swipe', 'walk', 'swipe-test', 'ko-be-learn', 'ja-be-learn', 'zh-be-learn', 'ko-be-test', 'ja-be-test', 'zh-be-test', 'en-shadow', 'hsk-shadow', 'topik-shadow', 'jlpt-shadow'];      // 232단계: 카드 더미(Learn Expressions·Test Yourself)에서 왼쪽으로 밀어도 나가지 않게
    const HG_OK = ['units', 'acts', 'intro', 'intro-play', 'pron', 'pron-lesson', 'sounds', 'review', 'result', 'stats', 'f6-listen', 'f6-read', 'story'];
    const NO = 'input, textarea, select, canvas, [contenteditable], [data-noswipe], .pt, .wc-card, .jamo, .tile, [draggable="true"], .sw, .j-species, .j-breeds';
    let st = null;
    const allowed = () => {
      const b = document.getElementById('btnBack'); if (!b || b.hidden || b.offsetParent === null) return false;
      const scr = app.dataset.screen || '';
      if (DENY.includes(scr)) return false;
      if (scr === 'hangul') return HG_OK.includes(app.dataset.hg || '');
      return true;
    };
    const hScroll = (el) => { for (let n = el; n && n.nodeType === 1; n = n.parentElement || (n.getRootNode && n.getRootNode().host)) { const cs = getComputedStyle(n); if (/(auto|scroll)/.test(cs.overflowX) && n.scrollWidth > n.clientWidth + 4) return true; } return false; };
    document.addEventListener('touchstart', (e) => {
      st = null; if (e.touches.length !== 1) return;
      const t = e.touches[0], tg = (e.composedPath && e.composedPath()[0]) || e.target, W = window.innerWidth;
      if (t.clientX < 24 || t.clientX > W - 24) return;                  // 화면 가장자리 = 휴대폰의 뒤로 제스처
      if (tg && tg.closest && tg.closest(NO)) return;
      if (tg && tg.nodeType === 1 && hScroll(tg)) return;
      if (!allowed()) return;
      st = { x: t.clientX, y: t.clientY, t: Date.now() };
    }, { passive: true, capture: true });
    document.addEventListener('touchmove', (e) => { if (!st || e.touches.length !== 1) return; const t = e.touches[0]; st.dx = t.clientX - st.x; st.dy = t.clientY - st.y; }, { passive: true, capture: true });
    document.addEventListener('touchend', () => {
      const s = st; st = null; if (!s || s.dx == null) return;
      if (s.dx < -90 && Math.abs(s.dy) < Math.abs(s.dx) * 0.5 && Date.now() - s.t < 700 && allowed()) { const x = document.querySelector('.fm-bg .fm-x'); if (x) { x.click(); return; } const b = document.getElementById('btnBack'); if (b) b.click(); }      // 두더지 가게가 열려 있으면 밀기 = 가게 닫기(취소)
    }, { capture: true });
    document.addEventListener('touchcancel', () => { st = null; }, { capture: true });
  })();

