/* 89단계: 웹사이트판 전용 (Claude 밖). 앱 본문보다 먼저 실행
   1) 말하기 채점: 폰 브라우저 음성 인식(Web Speech API)을 claude.use('dictation')과 같은 모양으로 → Say the Word·리듬 게임이 그대로 씀
   2) 기록: 계정이 없으니 폰 저장소(localStorage) — 지워지지 않게 '오래 보관' 요청
   3) 홈 화면에 앱으로 설치 (처음 열면 큰 '홈 화면에 추가' 단추 · 안드로이드는 바로 설치 창, 아이폰은 화살표로 한 단계씩)
   4) 오프라인·빠른 열기: sw.js */
(function () {
  window.__SITE = true;
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function makeDictation() {
    var subs = { partial: [], final: [], state: [], speech: [] }, rec = null, want = false, stopping = null, startP = null, fails = 0, state = 'idle';
    var one = null;                                                  // 128단계: 한 번 듣기 세션 (Say the Word) — 누를 때마다 새로 만들고, 그 세션의 결과만 보냄
    function emit(k, e) { subs[k].slice().forEach(function (f) { try { f(e); } catch (err) { /* 무시 */ } }); }
    function on(k) { return function (cb) { subs[k].push(cb); return function () { var i = subs[k].indexOf(cb); if (i >= 0) subs[k].splice(i, 1); }; }; }
    function setState(s, reason) { state = s; emit('state', reason ? { state: s, reason: reason } : { state: s }); }
    function settle(ok, e) { if (!startP) return; var p = startP; startP = null; if (ok) p.ok(); else p.no(e); }
    function build() {
      var r = new SR(); r.lang = 'ko-KR'; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
      r.onstart = function () { settle(true); if (state !== 'listening') setState('listening'); };
      r.onresult = function (ev) {
        fails = 0; var interim = '';
        for (var i = ev.resultIndex; i < ev.results.length; i++) { var t = ev.results[i][0].transcript; if (ev.results[i].isFinal) emit('final', { text: t }); else interim += t; }
        if (interim) emit('partial', { text: interim });
      };
      r.onerror = function (ev) {
        var c = ev.error;
        if (c === 'not-allowed' || c === 'service-not-allowed' || c === 'audio-capture') { want = false; if (startP) settle(false, { code: 'not-allowed' }); else setState('idle', 'not_allowed'); }
        else if (c !== 'no-speech' && c !== 'aborted') fails++;
      };
      r.onend = function () {                                        // 폰은 조용하면 스스로 멈춤 → 끝낼 때까지 다시 켜서 계속 듣기
        if (stopping) { var s = stopping; stopping = null; setState('idle', 'stopped'); s(); if (!want) return; }      // 끄는 사이에 다시 켜 달라고 했으면 이어서 켬
        if (want && fails < 6) { try { r.start(); return; } catch (e) { /* 아래 */ } }
        if (want) { want = false; settle(false, { code: 'unavailable' }); setState('idle', 'upstream_error'); }
      };
      return r;
    }
    /* 128단계: 한 번 듣기 — 말 한마디를 듣고 스스로 끝남. 오류는 이유와 함께 알림 (no_speech · not_allowed · no_mic · network · unavailable) */
    function startOnce(o) {
      return new Promise(function (ok, no) {
        if (want && rec) { want = false; try { rec.abort(); } catch (e) { /* 무시 */ } }      // 계속 듣기가 켜져 있으면 끔
        if (one) { var old = one; one = null; try { old.r.abort(); } catch (e) { /* 무시 */ } }
        var r = new SR(), me = { r: r, err: '', stopReq: false, started: false, done: false };
        one = me;
        r.lang = ({ja:'ja-JP', zh:'zh-CN', ko:'ko-KR'})[o && o.language] || 'ko-KR'; r.continuous = false; r.interimResults = true; r.maxAlternatives = 1;
        var fin = function (reason) { if (me.done) return; me.done = true; if (one === me) one = null; setState('idle', reason); };
        r.onstart = function () { if (one !== me) return; me.started = true; setState('listening'); ok(); };
        r.onspeechstart = function () { if (one === me) emit('speech', { on: true }); };
        r.onsoundstart = function () { if (one === me) emit('speech', { on: true, sound: true }); };
        r.onresult = function (ev) {
          if (one !== me) return;
          var interim = '';
          for (var i = ev.resultIndex; i < ev.results.length; i++) { var a = ev.results[i][0]; if (ev.results[i].isFinal) emit('final', { text: a.transcript, confidence: a.confidence }); else interim += a.transcript; }
          if (interim) emit('partial', { text: interim });
        };
        r.onerror = function (ev) {
          var c = ev.error, why = c === 'not-allowed' ? 'not_allowed' : c === 'audio-capture' ? 'no_mic' : c === 'no-speech' ? 'no_speech' : c === 'aborted' ? 'aborted' : c === 'network' ? 'network' : 'unavailable';
          me.err = why;
          if (!me.started) { if (one === me) one = null; me.done = true; no({ code: why }); setState('idle', why); }
        };
        r.onend = function () { if (one !== me && !me.stopReq) return; fin(me.err || (me.stopReq ? 'stopped' : 'ended')); };
        try { r.start(); } catch (e) { one = null; me.done = true; no({ code: 'unavailable' }); return; }
        setTimeout(function () { if (!me.started && !me.done) { if (one === me) one = null; me.done = true; try { r.abort(); } catch (e) { /* 무시 */ } no({ code: 'unavailable' }); setState('idle', 'unavailable'); } }, 10000);
      });
    }
    return {
      start: function (o) {
        if (o && o.once) return startOnce(o);
        var lg = ({ja:'ja-JP', zh:'zh-CN', ko:'ko-KR'})[o && o.language] || 'ko-KR';      // 229단계: 계속 듣기(Say It on the Beat)도 고른 언어로 (예전엔 늘 한국어로 들어서 중국어·일본어가 안 맞았음)
        return new Promise(function (ok, no) {
          if (want && rec && state === 'listening' && rec.lang === lg) { ok(); return; }
          if (rec && rec.lang !== lg) { var old = rec; rec = null; old.onend = old.onresult = old.onerror = old.onstart = null; try { old.abort(); } catch (e) { /* 무시 */ } if (stopping) { var s0 = stopping; stopping = null; s0(); } }
          want = true; fails = 0; rec = rec || build(); rec.lang = lg; startP = { ok: ok, no: no };
          if (!stopping) { try { rec.start(); } catch (e) { settle(true); } }      // 이미 켜져 있음 · 끄는 중이면 끝난 뒤 onend에서 다시 켬
          setTimeout(function () { settle(true); }, 8000);              // 마이크 허락을 오래 기다리면 일단 시작 (거절하면 상태로 알림)
        });
      },
      stop: function () {
        if (one) { var me = one; me.stopReq = true; try { me.r.stop(); } catch (e) { /* 무시 */ } return new Promise(function (ok) { var t = setInterval(function () { if (me.done) { clearInterval(t); ok(); } }, 50); setTimeout(function () { clearInterval(t); if (!me.done) { me.done = true; if (one === me) one = null; setState('idle', 'stopped'); } ok(); }, 2500); }); }
        return new Promise(function (ok) {
          if (!rec || !want) { ok(); return; }
          want = false; setState('finishing'); stopping = ok;
          try { rec.stop(); } catch (e) { stopping = null; setState('idle', 'stopped'); ok(); }
          setTimeout(function () { if (stopping) { stopping = null; setState('idle', 'stopped'); ok(); } }, 2500);
        });
      },
      abort: function () { if (one) { var me = one; one = null; me.done = true; try { me.r.abort(); } catch (e) { /* 무시 */ } } },
      onPartial: on('partial'), onFinal: on('final'), onState: on('state'), onSpeech: on('speech')
    };
  }
  var dict = null;
  window.claude = { use: function (name) { if (name === 'dictation') { if (!SR) return Promise.resolve(null); dict = dict || makeDictation(); return Promise.resolve(dict); } return Promise.resolve(null); } };
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) { /* 무시 */ }
  if ('serviceWorker' in navigator && /^https:|^http:\/\/(localhost|127\.0\.0\.1)/.test(location.href)) window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  /* 160단계: 새 버전 바로 반영 — 홈 화면 앱은 켜 둔 채로 두면 예전 버전이 계속 돌아감.
     5분 넘게 다른 앱에 가 있다 돌아오면 서버의 version.txt를 보고, 새 버전이면 새로 고침 (기록은 기기에 저장돼 있어 그대로).
     화면을 계속 켜 둔 경우에도 30분마다 확인해서, 공부·게임 중이 아니라 첫 화면일 때 새로 고침 */
  /* 199단계: 더 빨리 — 앱으로 돌아올 때마다(얼마나 떠나 있었든) · 켜 둔 동안 5분마다 · 열고 5초 뒤 한 번 확인.
     새 버전이 있으면 공부·게임·비행 중이 아닐 때(펫 방·목차 화면) 바로 새로 고침, 게임 중이면 끝나고 안전한 화면에 오면 */
  var APPV = '__APPVER__', pend = false, busy = false;
  var SAFE = { room: 1, hub: 1, home: 1, levels: 1, books: 1, modes: 1, units: 1, stats: 1, progress: 1, start: 1, lang: 1, hangul: 1, basic: 1, campus: 1, 'ja-hub': 1, 'jv-topics': 1, 'jv-sub': 1, 'jv-modes': 1, 'cj-books': 1, 'cj-levels': 1, review: 1, 'rv-book': 1, 'rv-games': 1 };      // 목차·펫 방 화면
  function safe() {
    var app = document.getElementById('app'), sc = app && app.dataset ? app.dataset.screen : '';
    if (!SAFE[sc]) return false;
    if (document.querySelector('.gf, .gt-card, .ig.on, .pm, .gy-ov, dialog[open], .pr-bar.busy, .rm-dog[data-playing-toy], .rm-dog[data-room-motion]')) return false;      // 비행·표 사기·안내 창이 열려 있으면 기다림 · 282: 윷놀이 같은 게임 창(dialog)이 열려 있어도 (친구 초대로 펫 방 위에 열릴 수 있음)
    return true;
  }
  var pendVer = '';
  function apply() {
    if (!(pend && document.visibilityState === 'visible' && safe())) return;
    pend = false;
    try { var k = 'upd:' + pendVer, n = +(sessionStorage.getItem(k) || 0); if (n >= 2) return; sessionStorage.setItem(k, String(n + 1)); } catch (e) { /* 무시 */ }      // 209단계: 같은 새 버전으로 두 번까지만 새로 고침 (느린 망에서 저장본이 아직 옛것이면 되풀이하지 않게)
    window.__skipExitSave = false; location.reload();
  }
  function newVer() {
    if (!/^https:/.test(location.href) || busy) return; busy = true;
    fetch('version.txt?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      busy = false; t = String(t || '').trim(); if (!t || t === APPV || !/^\d+\.\d+\.\d+$/.test(t)) return;
      try { navigator.serviceWorker.getRegistration().then(function (g) { if (g) g.update(); }); } catch (e) { /* 무시 */ }
      pendVer = t; pend = true; apply();
    }).catch(function () { busy = false; });
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') newVer(); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) newVer(); });      // 뒤로 가기 캐시에서 되살아난 경우
  window.addEventListener('focus', newVer);
  setTimeout(newVer, 5000);
  setInterval(function () { if (document.visibilityState === 'visible') newVer(); }, 5 * 60 * 1000);
  setInterval(apply, 4000);

  /* 126단계: 홈 화면에 추가 — 처음 열면 큰 단추 하나. 안드로이드(크롬·삼성 인터넷)는 단추 한 번 + '설치'로 끝.
     아이폰은 애플이 자동 설치를 막아 두어서, 눌러야 할 자리를 화살표로 짚어 주며 한 단계씩 안내 (영어 + 한국어) */
  var ua = navigator.userAgent || '', ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
  var inapp = /KAKAOTALK|KAKAOSTORY|NAVER\(inapp|DaumApps|Instagram|FBAN|FBAV|FB_IAB|FBIOS|Line\/|BAND\/|everytimeApp|Barcelona|musical_ly|BytedanceWebview|TikTok|Snapchat|MicroMessenger/i.test(ua);
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var iosOther = ios && /CriOS|FxiOS|EdgiOS|OPiOS/.test(ua), samsung = /SamsungBrowser/.test(ua);
  var sv = +((ua.match(/Version\/(\d+)/) || [])[1] || 0), ios26 = ios && !iosOther && sv >= 26;      // 아이폰 사파리 26부터: 공유가 ··· 안에
  var deferred = null, shown = false, root = null;
  /* 126단계: 홈 화면 아이콘 = 키우는 펫 (입양 전이면 여기서 고른 펫, 없으면 말티즈) */
  var PETS = ['maltese', 'pom', 'golden', 'shihtzu', 'yorkie', 'jrt', 'chihuahua', 'greyhound', 'korshort', 'ragdoll', 'siamese', 'british', 'hamster', 'djungarian', 'lop', 'minirex', 'giraffe', 'sloth'];
  function adopted() { try { var o = JSON.parse(localStorage.getItem('korean-study-guest-v1') || 'null'), b = o && o.dog && o.dog.breed; return PETS.indexOf(b) >= 0 ? b : ''; } catch (e) { return ''; } }
  function picked() { try { var c = localStorage.getItem('site-icon-pet'); return PETS.indexOf(c) >= 0 ? c : ''; } catch (e) { return ''; } }
  var iconPet = adopted() || picked() || 'maltese';
  function iconSrc(id, n) { return n === 180 ? 'icons/apple-touch-icon.png' : 'icons/icon-192.png'; }      // 300단계: 앱 아이콘은 모두 같은 그림 (펫별 아이콘 없음)
  function setIcon(id) {
    iconPet = id;
    var m = document.getElementById('siteManifest'), t = document.getElementById('siteTouch'), f = document.getElementById('siteIcon');
    if (m) m.setAttribute('href', 'manifest.webmanifest');
    if (t) t.setAttribute('href', iconSrc(id, 180));
    if (f) f.setAttribute('href', iconSrc(id, 192));
  }
  setIcon(iconPet);
  function later() { try { localStorage.setItem('site-install-later', String(Date.now())); } catch (e) { /* 무시 */ } }
  function snoozed() { try { var t = +localStorage.getItem('site-install-later') || 0; return Date.now() - t < 3 * 864e5; } catch (e) { return false; } }
  function close() { if (root && root.parentNode) root.parentNode.removeChild(root); root = null; }
  var SVG = {
    share: '<svg viewBox="0 0 24 24"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 11v8.5A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    dots: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/></svg>',
    vdots: '<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="19" r="2" fill="currentColor"/></svg>',
    burger: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8.5v7M8.5 12h7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    down: '<svg viewBox="0 0 40 56"><path d="M20 4v40M8 32l12 14 12-14" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  var ic = function (k) { return '<span class="si-ic">' + SVG[k] + '</span>'; };
  /* 226단계: 그림 위주 안내 — 단계마다 작은 폰 그림(누를 자리가 반짝) + 아래에 짧은 말 (영어 · 한국어) */
  var framed = (function () { try { return window.top !== window.self; } catch (e) { return true; } })();      // Claude 미리보기(틀 안)에서는 설치 안내 없음
  window.__inClaude = framed || /(^|\.)claude\.ai$|claudeusercontent|anthropic/i.test(location.hostname);      // 앱의 설치 안내(InstallGuide)도 이것을 봄
  var hit = function (inner, cls) { return '<span class="si-hit' + (cls ? ' ' + cls : '') + '">' + inner + '</span>'; };
  var bar = function (where, pos, icon) { return '<div class="si-bar ' + where + '"><i class="u"></i>' + '<span class="si-at ' + pos + '">' + hit(SVG[icon]) + '</span></div>'; };
  var rows = function (icon, n) { var o = ''; for (var i = 0; i < 4; i++) o += i === n ? '<span class="si-row on">' + hit('<span class="si-rc">' + SVG[icon] + '</span><i></i>', 'row') + '</span>' : '<span class="si-row"><b></b><i></i></span>'; return '<div class="si-menu">' + o + '</div>'; };
  var dlg = function () { return '<div class="si-dlg"><img src="' + iconSrc(iconPet, 192) + '" alt=""><i></i>' + hit('', 'btn') + '</div>'; };
  var sheetAdd = function () { return '<div class="si-sh"><span class="si-shh"><i></i>' + hit('', 'add') + '</span><img src="' + iconSrc(iconPet, 192) + '" alt=""><i class="l"></i></div>'; };
  var ph = function (inner) { return '<span class="si-ph">' + inner + '</span>'; };
  function plan() {      // 단계: [그림, 영어, 한국어] · 화살표 자리
    if (ios && !iosOther && ios26) return { at: 'br', steps: [
      [ph(bar('b', 'r', 'dots')), 'Tap ···', '··· 누르기'],
      [ph(rows('share', 0)), 'Share', '공유'],
      [ph(rows('plus', 2)), 'Add to Home Screen', '홈 화면에 추가'],
      [ph(sheetAdd()), 'Add', '추가']] };
    if (ios && !iosOther) return { at: 'bc', steps: [
      [ph(bar('b', 'c', 'share')), 'Tap Share', '공유 누르기'],
      [ph(rows('plus', 2)), 'Add to Home Screen', '홈 화면에 추가'],
      [ph(sheetAdd()), 'Add', '추가']] };
    if (ios) return { at: 'tr', steps: [
      [ph(bar('t', 'r', 'share')), 'Tap Share', '공유 누르기'],
      [ph(rows('plus', 1)), 'Add to Home Screen', '홈 화면에 추가'],
      [ph(sheetAdd()), 'Add', '추가']] };
    if (samsung) return { at: 'br', steps: [
      [ph(bar('b', 'r', 'burger')), 'Tap ☰', '☰ 누르기'],
      [ph(rows('plus', 1)), 'Add page to<br>→ Home screen', '현재 페이지 추가<br>→ 홈 화면'],
      [ph(dlg()), 'Add', '추가']] };
    return { at: 'tr', steps: [
      [ph(bar('t', 'r', 'vdots')), 'Tap ⋮', '⋮ 누르기'],
      [ph(rows('plus', 1)), 'Add to Home screen', '홈 화면에 추가'],
      [ph(dlg()), 'Install', '설치']] };
  }
  /* 펫은 홈 화면 앱 안에 저장됨 → 꼭 새 아이콘으로 열기 (그림 한 줄) */
  function note() { return '<p class="si-note"><img src="' + iconSrc(iconPet, 192) + '" alt=""><span>Your pet lives in this icon.<small lang="ko">펫은 이 아이콘 안에 살아요.</small></span></p>'; }
  function home() {      // 홈 화면 그림: 앱 칸들 사이에 내 펫 아이콘
    var t = ''; for (var i = 0; i < 8; i++) t += i === 5 ? '<span class="si-me"><img class="si-app" src="' + iconSrc(iconPet, 192) + '" alt=""><i class="si-plus">+</i></span>' : '<i class="si-tile c' + (i % 4) + '"></i>';
    return '<div class="si-home" aria-hidden="true">' + t + '</div>';
  }
  function welcome() {
    if (shown || standalone || inapp || window.__inClaude || window.__install || !(ios || android) || snoozed()) return; shown = true;      // 226단계: 앱 안의 그림 안내(InstallGuide)가 있으면 이 옛 안내는 띄우지 않음 (두 번 겹쳐 뜨던 것)
    root = document.createElement('div'); root.className = 'si-wrap'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Add to Home Screen');
    var pick = true ? '' : '<div class="si-pets" aria-label="Choose your app icon">' +
      PETS.map(function (id) { return '<button type="button" class="si-pet' + (id === iconPet ? ' on' : '') + '" data-id="' + id + '" aria-label="' + id + '"><img src="' + iconSrc(id, 192) + '" alt="" width="52" height="52" loading="lazy"></button>'; }).join('') + '</div>';
    root.innerHTML = '<div class="si-card">' + home() + '<b class="si-name">LingoPet</b>' + pick +
      '<button type="button" class="si-go">' + ic('plus') + '<span>Add to Home Screen<small lang="ko">홈 화면에 추가하기</small></span></button>' +
      '<button type="button" class="si-no">Not now · <span lang="ko">나중에</span></button></div>';
    document.body.appendChild(root);
    root.querySelector('.si-go').addEventListener('click', go);
    Array.prototype.forEach.call(root.querySelectorAll('.si-pet'), function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-id'); if (id === iconPet) return;
        try { localStorage.setItem('site-icon-pet', id); } catch (e) { /* 무시 */ }
        if (android) { location.reload(); return; }      // 안드로이드는 설치 창이 페이지를 열 때의 아이콘을 쓰므로 새 아이콘으로 다시 열기
        setIcon(id); Array.prototype.forEach.call(root.querySelectorAll('.si-app,.si-note img'), function (im) { im.src = iconSrc(id, 192); });
        Array.prototype.forEach.call(root.querySelectorAll('.si-pet'), function (x) { x.classList.toggle('on', x === b); });
      });
    });
    var on = root.querySelector('.si-pet.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'center' });
    root.querySelector('.si-no').addEventListener('click', function () { later(); close(); });
    window.__siteInstallShown = true;
  }
  function go() {
    if (deferred) {                                          // 안드로이드: 휴대폰의 '설치' 창이 바로 뜸
      var d = deferred; deferred = null;
      try { d.prompt(); } catch (e) { guide(); return; }
      (d.userChoice || Promise.resolve({})).then(function (c) { if (c && c.outcome === 'accepted') done(); else guide(); }, guide);
      return;
    }
    guide();
  }
  function guide() {
    var P = plan(); if (!root) { root = document.createElement('div'); document.body.appendChild(root); }
    root.className = 'si-wrap guide at-' + P.at;
    root.innerHTML = '<div class="si-arrow" aria-hidden="true">' + SVG.down + '</div><div class="si-card"><b class="si-t">Add to Home Screen<small lang="ko">홈 화면에 추가하기</small></b><ol class="si-steps n' + P.steps.length + '">' +
      P.steps.map(function (st, i) { return '<li><i class="si-n">' + (i + 1) + '</i>' + st[0] + '<b class="si-cap">' + st[1] + '<small lang="ko">' + st[2] + '</small></b></li>'; }).join('') + '</ol>' +
      '<button type="button" class="si-no">Close · <span lang="ko">닫기</span></button></div>';
    root.querySelector('.si-no').addEventListener('click', function () { later(); close(); });
  }
  function done() {
    if (!root) { root = document.createElement('div'); document.body.appendChild(root); }
    root.className = 'si-wrap';
    root.innerHTML = '<div class="si-card">' + home() + '<b class="si-name">Done! · <span lang="ko">완료!</span></b>' +
      '<p class="si-sub">Open <b>LingoPet</b> from your home screen.<small lang="ko">홈 화면의 <b>LingoPet</b>으로 여세요.</small></p>' +
      '<button type="button" class="si-no ok">OK</button></div>';
    root.querySelector('.si-no').addEventListener('click', function () { later(); close(); });
  }
  window.__siteInstall = { welcome: function () { shown = false; welcome(); }, guide: guide, done: done };      // 확인용
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; });
  window.addEventListener('appinstalled', function () { later(); done(); });
  document.addEventListener('DOMContentLoaded', function () {
    var st = document.createElement('style');
    st.textContent = '.si-wrap{position:fixed;inset:0;z-index:3500;display:flex;align-items:flex-end;justify-content:center;padding:16px 14px calc(16px + env(safe-area-inset-bottom));background:rgba(28,34,32,.55);animation:si-fade .25s both;font:600 15px/1.4 system-ui,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;color:#24302C}' +
      '.si-card{width:min(100%,400px);display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px;padding:22px 18px 12px;border-radius:28px;background:#fff;box-shadow:0 20px 40px -12px rgba(0,0,0,.4);animation:si-up .35s cubic-bezier(.2,.9,.3,1.2) both}' +
      '.si-card small{display:block;font-size:.8em;font-weight:700;color:#7A8782;margin-top:1px}.si-card p{margin:0;text-wrap:balance}' +
      '.si-home{display:grid;grid-template-columns:repeat(4,46px);gap:12px;padding:16px 18px;border-radius:24px;background:linear-gradient(160deg,#E9F7F2,#FDEFF3)}' +
      '.si-tile{width:46px;height:46px;border-radius:13px;background:#fff;opacity:.85}.si-tile.c1{background:#FFF3D6}.si-tile.c2{background:#E3EEFF}.si-tile.c3{background:#F1E7FF}' +
      '.si-me{position:relative;width:46px;height:46px}.si-me .si-app{position:absolute;inset:-10px;width:66px;height:66px;border-radius:17px;box-shadow:0 8px 16px -6px rgba(200,70,110,.55);animation:si-pop 2.4s ease-in-out infinite}' +
      '.si-plus{position:absolute;right:-16px;top:-16px;width:24px;height:24px;border-radius:50%;background:#2FC09A;color:#fff;font:900 18px/24px system-ui,sans-serif;font-style:normal;box-shadow:0 0 0 3px #fff}' +
      '.si-name{font-size:24px;font-weight:900;letter-spacing:-.01em;margin-top:2px}' +
      '.si-go{display:flex;align-items:center;justify-content:center;gap:12px;width:100%;min-height:72px;border:0;border-radius:20px;background:#2FC09A;color:#fff;box-shadow:0 6px 0 #1E9677;font:900 21px/1.15 system-ui,-apple-system,sans-serif;cursor:pointer}' +
      '.si-go:active{transform:translateY(4px);box-shadow:0 2px 0 #1E9677}.si-go span{display:flex;flex-direction:column;align-items:flex-start}.si-go small{font-size:14px;color:#fff;opacity:.92}.si-go .si-ic{width:32px;height:32px;color:#fff}.si-go .si-ic svg{width:32px;height:32px}' +
      '.si-pets{width:100%;display:flex;gap:6px;overflow-x:auto;padding:2px 2px 6px;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none}.si-pets::-webkit-scrollbar{display:none}' +
      '.si-pet{flex:none;width:56px;height:56px;padding:3px;border:3px solid transparent;border-radius:17px;background:none;cursor:pointer;scroll-snap-align:center}.si-pet img{width:100%;height:100%;border-radius:12px;display:block}' +
      '.si-pet.on{border-color:#2FC09A}' +
      '.si-note{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;box-sizing:border-box;padding:10px 14px;border-radius:16px;background:#FFF5DC;color:#7A5A1F;font-size:14px;font-weight:800;text-align:left}' +
      '.si-note img{flex:none;width:36px;height:36px;border-radius:10px}.si-note small{color:#9A7A3C}' +
      '.si-sub{color:#4C5A55}' +
      '.si-no{border:0;background:none;padding:8px 14px;font:700 15px system-ui,-apple-system,sans-serif;color:#7A8782;cursor:pointer}.si-no.ok{min-width:140px;padding:12px 20px;border-radius:16px;background:#2FC09A;color:#fff;font-weight:900;box-shadow:0 4px 0 #1E9677}' +
      '.si-ic{display:inline-grid;place-items:center;width:24px;height:24px;color:#2F7CF6}.si-ic svg{width:22px;height:22px}' +
      '.si-t{font-size:20px;font-weight:900;line-height:1.2}.si-t small{font-size:14px}' +
      '.si-steps{list-style:none;margin:2px 0 0;padding:0;width:100%;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.si-steps.n4{grid-template-columns:repeat(2,1fr);max-width:260px;margin:2px auto 0}' +
      '.si-steps li{position:relative;display:flex;flex-direction:column;align-items:center;gap:8px;min-width:0}' +
      '.si-n{position:absolute;left:-4px;top:-6px;z-index:2;display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#2FC09A;color:#fff;font:900 14px system-ui,sans-serif;font-style:normal;box-shadow:0 0 0 3px #fff}' +
      '.si-cap{font-size:13px;font-weight:900;line-height:1.25;text-wrap:balance}.si-cap small{font-size:12px}' +
      '.si-ph{position:relative;display:block;width:100%;max-width:112px;aspect-ratio:4/5;border:2px solid #E1E7E4;border-radius:16px;background:#F5F8F6;overflow:hidden;box-sizing:border-box}' +
      '.si-bar{position:absolute;left:0;right:0;height:26%;display:flex;align-items:center;padding:0 8%;background:#fff;box-shadow:0 1px 0 #E1E7E4}.si-bar.t{top:0}.si-bar.b{bottom:0;box-shadow:0 -1px 0 #E1E7E4}' +
      '.si-bar .u{display:block;height:34%;width:58%;border-radius:99px;background:#E6ECE9}.si-bar.b .u{display:none}' +
      '.si-at{position:absolute;top:50%;transform:translate(-50%,-50%)}.si-at.r{left:82%}.si-at.c{left:50%}' +
      '.si-hit{position:relative;display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;color:#2F7CF6;background:#fff}.si-hit svg{width:20px;height:20px}' +
      '.si-hit::after{content:"";position:absolute;inset:-4px;border-radius:inherit;border:3px solid #FF5A7A;animation:si-ping 1.4s ease-out infinite;pointer-events:none}' +
      '.si-menu{position:absolute;inset:10% 8%;display:flex;flex-direction:column;justify-content:space-evenly;padding:4px 6px;border-radius:10px;background:#fff;box-shadow:0 4px 10px -6px rgba(0,0,0,.3)}' +
      '.si-row{display:flex;align-items:center;gap:6px;height:18%}.si-row b{width:14px;height:14px;border-radius:4px;background:#E6ECE9}.si-row i{flex:1;height:5px;border-radius:9px;background:#E6ECE9}' +
      '.si-hit.row{display:flex;align-items:center;gap:6px;width:100%;height:100%;padding:0 4px;border-radius:8px;background:#EAF3FF}.si-hit.row i{flex:1;height:5px;border-radius:9px;background:#9CC0FA}.si-rc{display:grid;place-items:center}.si-rc svg{width:16px;height:16px}' +
      '.si-dlg{position:absolute;left:8%;right:8%;top:22%;bottom:22%;display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;border-radius:12px;background:#fff;box-shadow:0 6px 14px -6px rgba(0,0,0,.35)}' +
      '.si-dlg img{width:30%;border-radius:8px}.si-dlg>i{display:block;width:60%;height:5px;border-radius:9px;background:#E6ECE9}' +
      '.si-hit.btn{width:62%;height:18%;border-radius:99px;background:#2FC09A}.si-hit.add{width:30%;height:70%;border-radius:99px;background:#2F7CF6}' +
      '.si-sh{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;gap:12%;background:#fff}.si-shh{display:flex;align-items:center;justify-content:space-between;width:100%;height:24%;padding:0 6% 0 10%;box-sizing:border-box;background:#F5F8F6}.si-shh>i{width:30%;height:5px;border-radius:9px;background:#E1E7E4}' +
      '.si-sh img{width:34%;border-radius:9px}.si-sh .l{display:block;width:56%;height:6px;border-radius:9px;background:#E6ECE9}' +
      '.si-wrap.guide{background:rgba(28,34,32,.35)}.si-wrap.guide.at-tr{align-items:flex-end}.si-wrap.guide.at-br,.si-wrap.guide.at-bc{align-items:flex-start;padding-top:calc(16px + env(safe-area-inset-top))}' +
      '.si-arrow{position:fixed;width:44px;height:62px;color:#FF5A7A;filter:drop-shadow(0 3px 6px rgba(0,0,0,.35));animation:si-bob 1s ease-in-out infinite}.si-arrow svg{width:100%;height:100%}' +
      '.at-br .si-arrow{right:16px;bottom:calc(8px + env(safe-area-inset-bottom))}.at-bc .si-arrow{left:calc(50% - 22px);bottom:calc(8px + env(safe-area-inset-bottom))}' +
      '.at-tr .si-arrow{right:10px;top:calc(6px + env(safe-area-inset-top));transform:rotate(180deg);animation-name:si-bob-up}' +
      '@keyframes si-ping{0%{opacity:.95;transform:scale(.85)}100%{opacity:0;transform:scale(1.35)}}@keyframes si-pop{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}' +
      '@keyframes si-bob{50%{translate:0 10px}}@keyframes si-bob-up{50%{translate:0 -10px}}@keyframes si-up{from{transform:translateY(40px);opacity:0}}@keyframes si-fade{from{opacity:0}}' +
      '@media (prefers-reduced-motion:reduce){.si-hit::after,.si-me .si-app,.si-arrow{animation:none}}';
    document.head.appendChild(st);
    setTimeout(welcome, 700);
  });
})();
