import os
"""Build the integrated Korean study app:
   vocabulary app (SNU Korean+) as the host  +  Hangul app (Learn to Read 한글) as a module  +  common home, coins, pet."""
import json, re, subprocess
# ── 80단계: 펫 그림 자리표(pet_manifest.json)를 pet_sheets.js 안의 PET_MANIFEST에 늘 그대로 넣음 (따로 놀면 새 표정 시트의 자리가 앱에 반영되지 않음) ──
def _sync_manifest():
    import json as _j, os as _o
    _d = _o.path.dirname(_o.path.abspath(__file__)) + '/../src/'
    _s = open(_d + 'pet_sheets.js', encoding='utf-8').read(); _k = 'const PET_MANIFEST = '; _i = _s.index(_k) + len(_k)
    _old, _end = _j.JSONDecoder().raw_decode(_s[_i:]); _new = _j.load(open(_d + 'pet_manifest.json', encoding='utf-8'))
    if _old != _new: open(_d + 'pet_sheets.js', 'w', encoding='utf-8').write(_s[:_i] + _j.dumps(_new, ensure_ascii=False, separators=(',', ':')) + _s[_i + _end:])
_sync_manifest()
subprocess.run(['python3', os.path.dirname(os.path.abspath(__file__)) + '/make_cabinet.py'], check=True, stdout=subprocess.DEVNULL)      # 295단계: 진열장 자료 (manifest.json → src/cabinet_meta.js)
B = '/home/claude/hub/build/'
subprocess.run(['python3', B + 'build_hangul.py'], check=True)
subprocess.run(['python3', B + 'make_toeic.py'], check=True, stdout=subprocess.DEVNULL)      # 278단계: TOEIC 문제은행 검사·생성

# ───────── 1) the vocabulary app with its existing hooks (same build as before, sources from hub/src) ─────────
vs = open(B + 'vocab_splice.py', encoding='utf-8').read()
vs = vs.replace("W = '/home/claude/work2/'", "W = '/home/claude/hub/src/'")
vs = vs.replace("src = open('/home/claude/snu/original.html', encoding='utf-8').read()", "src = open('" + B + "vocab_original.html', encoding='utf-8').read()")
vs = vs[:vs.index("open('/home/claude/snu/build2/index.html'")]
vs = vs.replace("rd('dogs.js') + rd('sounds.js')", "rd('dogs.js') + rd('ui_icons_meta.js') + rd('ui_icons_more.js') + rd('ui_icons_shop.js') + rd('fit_meta.js') + rd('pet_sheets.js') + rd('baby_meta.js') + rd('other_meta.js') + rd('baby.js') + rd('sounds.js')")      # 86단계: 방 아이콘 7개
vs = vs.replace("rd('srs.js') + rd('pet.js')", "rd('srs.js') + rd('act_meta.js') + rd('clip_meta.js') + rd('acc_meta.js') + rd('baby_acc_meta.js') + rd('acc.js') + rd('bowl_meta.js') + rd('ptoys.js') + rd('play_meta.js') + rd('pickup_link.js') + rd('pet.js') + rd('cabinet.js') + rd('picnic_data.js') + rd('yard_play.js') + rd('picnic.js') + rd('bathroom.js') + rd('grad_meta.js') + rd('grad_frames_meta.js') + rd('grad.js') + rd('album.js') + rd('quest.js') + rd('village_ui.js') + rd('farm_model.js') + rd('farm_core.js') + rd('farm_trade.js') + rd('farm.js') + rd('osk.js')")      # 171단계: 졸업      # 156단계: 강아지 액세서리
vs = vs.replace("rd('swipe.js')", "rd('swipe.js') + rd('walk_meta.js') + rd('walk2_meta.js') + rd('walk.js') + rd('inapp.js')")      # 80단계: 산책
import glob as _glob
_LANG = ['lang.js'] + sorted(os.path.basename(x) for x in _glob.glob('/home/claude/hub/src/lang_dict_*.js'))
vs = vs.replace("rd('core.js') + ", "".join("rd('%s') + " % x for x in _LANG) + "rd('core.js') + ")      # 12.77.6: 앱 언어 (English / 한국어) — 맨 앞에서 불러야 모든 화면 글자가 바뀜
vs = vs.replace("rd('lang.js') + ", "rd('diag.js') + rd('lang.js') + ", 1); assert "rd('diag.js')" in vs      # 12.78: 오류·로딩 속도 모으기 — 맨 앞에서 불러야 이후 코드의 오류도 잡힘
vs = vs.replace("rd('core.js') + ", "rd('core.js') + rd('deck_core.js') + rd('home_rooms.js') + rd('furn_styles.js') + rd('furn_atlas.js') + rd('home_fx.js') + rd('bowl2_meta.js') + rd('cabinet_meta.js') + rd('home_items.js') + rd('village_geo.js') + rd('village.js') + rd('home_core.js') + rd('deco_core.js') + ")
ns = {}
exec(vs, ns)
src = ns['src']
rd = ns['rd']
def rep(old, new, count=1):
    global src
    n = src.count(old)
    assert n == count, (n, old[:110])
    src = src.replace(old, new)

# ───────── 소리 세션: 소리 엔진(unlock)이 첫 터치마다 '재생'으로 되돌리던 것을 설정(Mix with Other Apps)을 따르게 함 ─────────
#  · 설정이 꺼져 있으면(기본) 예전과 같이 'playback' · 켜져 있으면 'ambient'(유튜브·음악과 함께, 무음 스위치를 따름) · 녹음 중(play-and-record)은 건드리지 않음
#  · 앰비언트일 때는 소리 세션을 붙들려고 돌리던 조용한 오디오(holdSession)도 멈춤 (다른 앱의 '지금 재생 중'을 가져가지 않게)
rep("try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* 미지원 */ }",
    "try { const as = navigator.audioSession; if (as && as.type !== 'play-and-record') as.type = window.__asPref || 'playback'; } catch (e) { /* 미지원 */ }")
rep("    function holdSession() {\n      if (!IOS || document.hidden) return;\n",
    "    function holdSession() {\n      if (!IOS || document.hidden) return;\n      if (window.__asPref === 'ambient') { try { if (media && !media.paused) media.pause(); } catch (e) { /* 무시 */ } return; }\n")


# ───────── 2) extra modules and styles ─────────
rooms = json.load(open('/home/claude/hub/assets/rooms_b64.json'))
pets_small = json.load(open('/home/claude/hub/assets/pets_small.json'))   # 표정 시트 768×512 (원본 1536×1024는 pets/*.webp 파일)
rep("</style>\n</head>", rd('room2.css') + rd('hub.css') + rd('pet_sheets.css') + rd('home.css') + rd('connect.css') + rd('ui_icons.css') + rd('room_full.css') + rd('extras.css') + rd('coinfx.css') + rd('review.css') + rd('game_art.css') + rd('home_hero.css') + rd('conj.css') + rd('ja.css') + rd('grad.css') + rd('quest_album.css') + rd('osk.css') + rd('flat.css') + rd('en.css') + rd('toeic.css') + rd('hsk.css') + rd('picnic.css') + rd('bathroom.css') + rd('hail.css') + rd('duel.css') + rd('race.css') + rd('cabinet.css') + rd('village.css') + rd('farm.css') + rd('chat.css') + "</style>\n</head>")
rep("</style>\n</head>", '</style>\n<script src="acc/fit-v3/data.js"></script>\n<script src="acc/fit-v3/render.js"></script>\n<link rel="stylesheet" href="pc/photocards.css">\n<script src="pc/photocards.js"></script>\n<script src="enrichment/action-player.js"></script>\n<script src="assets/pet-pickup/pickup.js"></script>\n</head>')      # 172단계: 머리띠 4종·미니 갓 착용 보정 (앱 스크립트보다 먼저)
i = src.index('  /* ───────── 공통: 오디오 활성화, 배경음악 버튼, 화면 높이 ───────── */')
src = src[:i] + ('  /* 방 배경: 첨부한 PNG 4장 (원본 1448×1086을 그대로 WebP로) */\n'
                 + rd('audio_hub.js') + rd('alarm.js') + rd('music_sheet.js') + rd('hero_meta.js') + rd('home_hero.js') + rd('cheer_meta.js') + rd('cheer.js') + rd('review.js') + rd('coinfx.js') + rd('conj.js') + '  const JA_STROKES = ' + open(B + 'ja_strokes.json', encoding='utf-8').read() + ';      // 133단계: 가나 획순 (KanjiVG, CC BY-SA 3.0)\n' + rd('install.js') + rd('cloud.js') + rd('rank.js') + rd('friends.js') + rd('chat.js') + rd('race.js') + rd('hail_words.js') + rd('hail_engine.js') + rd('hail.js') + rd('duel.js') + rd('ja.js') + rd('ja_vocab_data.js') + rd('ja_vocab.js') + rd('zh_vocab.js') + rd('en.js') + rd('reading.js') + rd('toeic.js') + rd('nomusa.js') + rd('hub.js') + open(B + 'hangul_module.js', encoding='utf-8').read()) + src[i:]
# 표정 시트(작은 것)는 품종 코드보다 먼저: 머리줄 아바타가 시작하자마자 그려짐
k = src.index('  /* ───────── 펫 품종: 강아지 5')
open(B + 'pets/small.json', 'w').write(json.dumps(pets_small, ensure_ascii=False, separators=(',', ':')) + '\n')      # 238단계: 팩 등록기와 같은 모양(끝 줄바꿈)      # 209단계: 작은 표정 시트(1.6MB)도 본문 밖 파일로
src = src[:k] + "  /* 표정 시트 768×512 — 209단계: pets/small.json을 따로 받아 채움 (방에서는 원본 크기 1536×1024 pets/*.webp) */\n  const PET_SMALL = {};\n  const PET_SMALL_READY = (() => { try { return fetch('pets/small.json').then((r) => (r.ok ? r.json() : {})).then((d) => { Object.assign(PET_SMALL, d); return true; }).catch(() => false); } catch (e) { return Promise.resolve(false); } })();\n" + src[k:]
rep("""Shell.go({ merge: MergeGame, syllable: SyllableGame, rain: RainGame }[g.id], tp)""", """Shell.go({ merge: MergeGame, syllable: SyllableGame, connect: ConnectGame, rain: RainGame }[g.id], tp)""")
# 단원 단어 가운데 한글 앱에 녹음이 있는 단어는 그 녹음을 씀 (나머지는 기기 음성)
_hg = open(B + 'hangul_module.js', encoding='utf-8').read()
_voice = json.load(open(B + 'voice/rec.json', encoding='utf-8'))      # 28단계: 새 녹음 (한글 모듈도 같은 표 REC_VOICE를 씀)
_tw = set(re.findall(r'ko: "([^"]+)"', src[src.index('  const TOPICS = ['):src.index('\n  ];', src.index('  const TOPICS = ['))]))
_tw |= set(re.findall(r'"ko": "([^"]+)", "en"', _hg))        # Hangul 범위의 단어도 (Hangul에서 여는 Word Connect용)
_rec = {k: _voice[k] for k in sorted(_tw) if k in _voice}
print('word recordings:', list(_rec))
k = src.index('  /* ───────── 공통: 오디오 활성화, 배경음악 버튼, 화면 높이 ───────── */')
src = src[:k] + '  /* 단어 녹음 (한글 앱의 녹음과 같은 파일) */\n  const WORD_REC = REC_VOICE;   // 28단계: 한글 쪽 VOICE(새 녹음 음절·단어 전부)를 같이 씀 — 같은 소리를 두 번 싣지 않음\n' + rd('word_voice.js') + rd('connect.js') + rd('beat_core.js') + rd('dj_meta.js') + rd('beat.js') + rd('stats.js') + rd('basic_exp.js') + rd('say_word.js') + rd('game_art.js') + rd('syl_drag.js') + src[k:]
rep('<span class="mark" aria-hidden="true">한</span>', '')   # 머리줄의 '한' 배지 없앰
rep('<html lang="ko">', '<html lang="en">')
rep('<title>서울대 한국어+ 어휘 공부장</title>', '<title>LingoPet</title>')

# ───────── 3) common header: [back] [title] [screen tools] [avatar + Coins → My Page] [menu] ─────────
rep('      <button id="btnMe" class="me-chip" type="button" aria-label="My Page"></button>\n      <div class="tools" id="tools"></div>',
    '      <div class="tools" id="tools"></div>\n      <button id="btnMe" class="me-chip" type="button" aria-label="My Page"></button>')
rep('<button id="btnMusic" class="icon-btn" type="button" aria-pressed="true" aria-label="배경음악 끄기" title="배경음악">',
    '<button id="btnMenu" class="icon-btn" type="button" aria-label="Menu" title="Menu" aria-haspopup="menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" fill="#6E7883"/><circle cx="12" cy="12" r="3.3" fill="#fff"/></svg></button>\n      <button id="btnMusic" class="icon-btn" type="button" aria-pressed="true" aria-label="Music off" title="Music" hidden>')
rep('<button id="btnBack" class="icon-btn" type="button" aria-label="뒤로" title="뒤로" hidden>', '<button id="btnBack" class="icon-btn" type="button" aria-label="Back" title="Back" hidden>')
rep('<span class="t" id="titleText">서울대 한국어+</span>', '<span class="t" id="titleText">LingoPet</span>')
rep("""    const l = Sound.musicOn ? '배경음악 끄기' : '배경음악 켜기';""", """    const l = Sound.musicOn ? 'Music off' : 'Music on';""")
rep("""  btnMusic.addEventListener('click', () => { Sound.setMusic(!Sound.musicOn); Sound.unlock(); store.set('snu-music', Sound.musicOn ? '1' : '0'); syncMusicBtn(); });""",
    """  btnMusic.addEventListener('click', () => { setMusicAll(!Sound.musicOn); syncMusicBtn(); });
  $('btnMenu').addEventListener('click', () => { Sound.tap(); MainMenu.open(); });""")
rep("""    const saved = data && typeof data.music === 'boolean' ? data.music : store.get('snu-music') !== '0';""", """    const saved = data && typeof data.music === 'boolean' ? data.music : store.get('hub-music') !== '0';""")
rep("""    Shell.go(Cover);
    const hot = window.claude && window.claude.hot;""", """    Shell.go(Start);      // 26단계: 시작 화면 → 펫 방
    const hot = window.claude && window.claude.hot;""")
# host music can be held (silent) while the Hangul app plays its own music
k = src.index("    function musicLevel() { return musicOn ? (ducks ? DUCKED : MUSIC) : 0; }")
src = src[:k] + "    let held = false;\n    function musicLevel() { return musicOn && !held ? (ducks ? DUCKED : MUSIC) : 0; }" + src[k + len("    function musicLevel() { return musicOn ? (ducks ? DUCKED : MUSIC) : 0; }"):]
D0 = "      duck(on) { ducks = Math.max(0, ducks + (on ? 1 : -1)); if (ctx) glide(music.gain, musicLevel(), on ? 0.06 : 0.3); },"
k = src.index(D0); src = src[:k] + D0 + "\n      hold(on) { held = !!on; window.__bgmHeld = held; if (ctx) glide(music.gain, musicLevel(), 0.25); }," + src[k + len(D0):]
# Shell: remember the screen for reload; every screen change stops all sounds (both apps)
rep("""    let backFn = null, current = null;
    $('btnBack').addEventListener('click', () => { if (backFn) backFn(); });
    return {
      go(screen, ...args) {
        if (current && current.unmount) current.unmount();
        Speech.stop();""", """    let backFn = null, current = null, currentArgs = [], escFn = null, prev = null;
    $('btnBack').addEventListener('click', () => { if (escFn && escFn()) return; if (backFn) backFn(); });
    return {
      go(screen, ...args) {
        if (current && current !== screen) prev = [current, currentArgs];
        escFn = null;
        if (current && current.unmount) current.unmount();
        Speech.stop(); if (typeof AudioHub !== 'undefined') AudioHub.stopAll(); if (Sound.stopClips) Sound.stopClips();""")
rep("""        current = screen;
        screen.mount(view, ...args);""", """        current = screen; currentArgs = args;
        screen.mount(view, ...args);""")
rep("""      title(t) { $('titleText').textContent = t; },""", """      title(t) {      // 머리줄 제목은 … 로 자르지 않고 낱말 중간에서도 끊지 않음: 글씨 줄이기 → 두 줄 → 그래도 안 들어가면(코인이 많거나 단추가 많은 화면) 공부방 단추(btnWork), 다음엔 펫 단추(btnPet)를 잠시 빼서 자리를 넓힘
        const el = $('titleText'), bar = el.closest('.titlebar'), two = { 'white-space': 'normal', display: '-webkit-box', '-webkit-box-orient': 'vertical', '-webkit-line-clamp': '2', 'line-height': '1.1', 'overflow-wrap': 'normal', 'word-break': 'keep-all', 'text-overflow': 'clip' };
        const wide = () => el.scrollWidth > el.clientWidth, over = () => wide() || el.scrollHeight > el.clientHeight + 1;
        const clear = () => ['font-size', ...Object.keys(two)].forEach((k) => el.style.removeProperty(k));
        const fit = () => {
          clear(); let f = parseFloat(getComputedStyle(el).fontSize) || 18;
          while (f > 13 && wide()) el.style.fontSize = --f + 'px';
          if (!wide()) return true;
          for (const k in two) el.style.setProperty(k, two[k]);
          for (f = 14, el.style.fontSize = '14px'; f > 12 && over();) el.style.fontSize = (f -= .5) + 'px';
          return !over();
        };
        el.textContent = t; clear(); bar.classList.remove('tight', 'tight2');
        requestAnimationFrame(() => { if (el.textContent !== t || !el.offsetParent || (el.clientWidth && fit())) return; for (const c of ['tight', 'tight2']) { bar.classList.add(c); if (fit()) return; } });
      },
      reload() { if (current) this.go(current, ...currentArgs); },
      prev() { return prev; },
      esc(fn) { escFn = fn; },
      canBack() { return !!(escFn || backFn); },""")
# the phone's back key (Android, browser back) = the app's back button, instead of leaving the app
rep("""  /* ───────── 첫 화면 ───────── */""", """  /* ───────── 휴대폰 '뒤로' = 화면 왼쪽 위 뒤로 버튼 ─────────
     230단계: 크롬은 '뒤로'를 누른 뒤 화면에 손대지 않고 새로 넣은 방문 기록을 통째로 건너뜀 → 뒤로를 두 번 누르면 앱이 꺼졌음.
     그래서 화면을 누를 때 기록을 미리 여러 칸(GUARD) 채워 두고, 뒤로를 누른 뒤에는 다시 넣지 않음.
     펫 방(뒤로 버튼 없음)에 오면 남은 칸을 지움 → 펫 방에서 누르는 뒤로만 앱을 끔 */
  const BackKey = (() => {
    const GUARD = 12;
    const posOf = (st) => (st && st.kb > 0 ? st.kb | 0 : 0);
    let pos = posOf(history.state), unwinding = false, fresh = false, safeT = 0;
    if (pos > 0) { unwinding = true; try { history.go(-pos); } catch (e) { unwinding = false; } }      // 새로 고침 전에 넣어 둔 칸이 남아 있으면 처음 칸으로 (한 번만)
    const OVERLAYS = [['.cab-sheet', '.cab-x'], ['.hl-ask', '.hl-no'], ['.hl-quit', '.hl-quit-no'], ['.hl-end', '.hl-exit'], ['.hl-game', '.hl-x'], ['.pk-pick', '.pk-x'], ['.qs-sheet', '.qs-x, .qs-shade'], ['.pr-inv:not([hidden])', '.iv-grip'], ['.fm-bg', '.fm-x'], ['.pc-zoom:not(.out)', '.pz-ok'], ['.tour.on', '.tour-skip']];      // 293: 한글 우박      // 289단계: 펫 방 위에 뜨는 창(피크닉 고르기·퀘스트·장난감) — 뒤로 = 창 닫기
    const overlay = () => { for (const [s, x] of OVERLAYS) { const el = document.querySelector(s), b = el && el.querySelector(x); if (b) return b; } return null; };
    const menuOpen = () => !!overlay() || (typeof MainMenu !== 'undefined' && MainMenu.isOpen()) || (typeof Settings !== 'undefined' && Settings.isOpen());
    const canBack = () => menuOpen() || !$('btnBack').hidden;
    function topUp() {
      if (unwinding || !fresh || !canBack()) return;
      try { while (pos < GUARD) { history.pushState({ kb: pos + 1 }, ''); pos++; } } catch (e) { /* 기록을 못 쓰는 곳 */ }
    }
    function unwind() {
      if (unwinding || pos <= 0 || canBack()) return;
      unwinding = true; clearTimeout(safeT); safeT = setTimeout(() => { unwinding = false; pos = posOf(history.state); }, 2000);
      try { history.go(-pos); } catch (e) { unwinding = false; }
    }
    function step() {
      try { const Y = window.LingoPetYut; if (Y && Y.isOpen && Y.isOpen()) { Y.back(); return true; } } catch (e) { /* 무시 */ }      // 279단계: 윷놀이 중 뒤로 = 게임 종료 단추
      { const ob = overlay(); if (ob) { ob.click(); return true; } }
      if (typeof MainMenu !== 'undefined' && MainMenu.isOpen()) { MainMenu.close(); return true; }
      if (typeof Settings !== 'undefined' && Settings.isOpen()) { Settings.close(); return true; }
      if (!$('btnBack').hidden) { $('btnBack').click(); return true; }
      return false;
    }
    window.addEventListener('popstate', (e) => {
      const was = pos; pos = posOf(e.state); fresh = false;
      if (unwinding) { if (pos === 0) { unwinding = false; clearTimeout(safeT); } return; }
      for (let k = was - pos; k > 0; k--) if (!step()) break;      // 뒤로 한 번 = 앱 안에서 한 단계
      unwind();
    });
    /* 크롬이 '사용자가 눌렀다'고 보는 순간: 손가락을 뗄 때(스크롤 제외)·마우스 누를 때·키·클릭 */
    const touched = (e) => { if (!e.isTrusted) return; fresh = true; topUp(); setTimeout(() => { topUp(); unwind(); }, 0); };      // 코드가 누른 클릭(뒤로 처리 중)은 제외
    document.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') touched(e); }, true);
    document.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') touched(e); }, true);
    document.addEventListener('click', touched, true);
    document.addEventListener('keydown', (e) => { if (e.key !== 'Escape') touched(e); }, true);
    try { const bb = $('btnBack'); if (bb) new MutationObserver(() => { topUp(); unwind(); }).observe(bb, { attributes: true, attributeFilter: ['hidden'] }); } catch (e) { /* 무시 */ }
    return { get pos() { return pos; } };
  })();

  /* ───────── 첫 화면 ───────── */""")
# every Korean pronunciation goes through the shared audio manager
rep("""    function say(text, lang) {
      if (Sound.stopClips) Sound.stopClips();""", """    function say(text, lang) {
      if (Sound.stopClips) Sound.stopClips();
      if (typeof AudioHub !== 'undefined') AudioHub.claim('vocab');""")
rep("""  /* ───────── 공통: 오디오 활성화, 배경음악 버튼, 화면 높이 ───────── */""", """  AudioHub.add('vocab', { stop: () => SwipeVoice.stop(), speaking: () => false });
  /* ───────── 공통: 오디오 활성화, 배경음악 버튼, 화면 높이 ───────── */""")
# keyboard inside the Hangul shadow root counts as typing; mirror the class for its styles
rep("""    const ae = document.activeElement;
    const typing""", """    let ae = document.activeElement;
    while (ae && ae.shadowRoot && ae.shadowRoot.activeElement) ae = ae.shadowRoot.activeElement;
    const typing""")
rep("""    document.documentElement.classList.toggle('kb-open', kbOpen);
  }""", """    document.documentElement.classList.toggle('kb-open', kbOpen);
    if (HG.host) HG.host.classList.toggle('kb-open', kbOpen);
  }""")

# ───────── 4) vocabulary navigation: Home → Vocabulary Practice → SNU Korean+ → units → words & games ─────────
rep("""      Shell.title('서울대 한국어+'); Shell.back(() => Shell.go(Cover)); Sound.song('calm');
      v.classList.add('scroll');
      const wrap = h('section', 'toc', '<h2 class="h-title">목차</h2><div class="toc-grid"></div>');""",
    """      Shell.title('SNU Korean+ 1A'); Shell.back(() => Shell.go(SnuLevels)); Sound.song('calm');
      v.classList.add('scroll');
      const wrap = h('section', 'toc', '<div class="toc-grid"></div>');""")
rep("""<span lang="ko">${tp.theme}</span><small lang="ko">단어 ${tp.words.length}개</small></div>`);""", """<span class="toc-en">${tp.en}</span></div>`);""")
rep("""        card.setAttribute('aria-label', `${tp.name} ${tp.theme}, 단어 ${tp.words.length}개`);""", """        card.setAttribute('aria-label', `Unit ${tp.name}, ${tp.en}`);""")
rep("""    { id: 'merge', name: '자모 게임', desc: '자모를 끌어 합쳐서 글자 만들기',""", """    { id: 'merge', name: 'Jamo Game', desc: 'Drag letters together to build the word.',""")
rep("""    { id: 'syllable', name: '음절 게임', desc: '흩어진 음절을 골라 단어 만들기',""", """    { id: 'syllable', name: 'Syllable Game', desc: 'Tap the blocks in order to make the word.',""")
rep("""    { id: 'rain', name: '소나기 게임', desc: '떨어지는 단어를 입력해서 없애기',""", """    { id: 'rain', name: 'Word Rain', desc: 'Type the falling words before they land.',""")
# ── 단원 게임 순서: 자모 게임 → 음절 게임 → Word Connect → Word Rain ──
rep("""    { id: 'rain', name: 'Word Rain', desc: 'Type the falling words before they land.', demo:""",
    """    { id: 'connect', name: 'Word Connect', desc: 'Match identical Korean words.', demo: '<div class="d5"><i class="d">말</i><i class="c">집</i><i class="b">물</i><i class="a">말</i></div>' },
    { id: 'rain', name: 'Word Rain', desc: 'Type the falling words before they land.', demo:""")
rep("""      Shell.title(`${tp.name} ${tp.theme}`); Shell.back(() => Shell.go(Home)); Sound.song('calm');""", """      Shell.title(`${tp.name} ${tp.en}`); Shell.back(() => Shell.go(Home)); Sound.song('calm');""")
rep("""      const wrap = h('section', 'modes', '<h2 class="h-title">게임</h2>');""", """      const wrap = h('section', 'modes', '<h2 class="h-title">Games</h2>');""")
rep("""<span class="tx"><b lang="ko">${g.name}</b><span lang="ko">${g.desc}</span></span>""", """<span class="tx"><b>${g.name}</b><span>${g.desc}</span></span>""")
rep("""      const list = h('div', 'unit-words', `<h2 class="h-title">이 단원의 단어 <small>누르면 들려요</small></h2><div class="fin-cards"></div>`);""",
    """      const list = h('div', 'unit-words', `<h2 class="h-title">Words in This Unit <small>Tap to listen</small></h2><div class="fin-cards"></div>`);""")
rep("""c.setAttribute('aria-label', w.ko + ', ' + w.en + ' 듣기');""", """c.setAttribute('aria-label', 'Listen: ' + w.ko + ', ' + w.en);""", 2)
rep("""      wrap.prepend(h('h2', 'h-title', '단어 익히기'), Swipe.modeCard(tp));""", """      wrap.prepend(h('h2', 'h-title', 'Learn'), Swipe.modeCard(tp), Swipe.testCard(tp));""")      # 231단계: Test Yourself      # 79단계: 세 앱 모두 'Learn' · 'Games'
rep("""`<h2>완료!</h2><p class="sub">${words.length} / ${words.length}</p><div class="fin-cards"></div><div class="btns"><button class="cta" type="button" data-a="again">다시 하기</button><button class="ghost" type="button" data-a="other">다른 게임</button></div>`""",
    """`<h2>Done!</h2><p class="sub">${words.length} / ${words.length}</p><div class="fin-cards"></div><div class="btns"><button class="cta" type="button" data-a="again">Play Again</button><button class="ghost" type="button" data-a="other">Other Games</button></div>`""")
rep("""      hintBtn = iconBtn(ICON.hint, '힌트');""", """      hintBtn = iconBtn(ICON.hint, 'Hint');""")
rep("""aria-label="단어 그림\"""", """aria-label="Word picture\"""", 2)
rep("""<section class="mg-field" aria-label="자모">""", """<section class="mg-field" aria-label="Letters">""")
rep("""<button class="replay" type="button" aria-label="다시 듣기">""", """<button class="replay" type="button" aria-label="Listen again">""")
rep("""b.el.setAttribute('aria-label', b.done ? g.textContent + ' 완성' : '음절 ' + g.textContent);""", """b.el.setAttribute('aria-label', b.done ? g.textContent + ' done' : 'Block ' + g.textContent);""")
rep("""el.setAttribute('aria-label', '자모 ' + ch);""", """el.setAttribute('aria-label', 'Letter ' + ch);""")
rep("""chip.setAttribute('aria-label', last ? chip.textContent + ' 빼기' : chip.textContent);""", """chip.setAttribute('aria-label', last ? 'Take back ' + chip.textContent : chip.textContent);""")
rep("""      btnPause = iconBtn(ICON.pause, '일시정지'); btnRestart = iconBtn(ICON.restart, '다시 시작');""", """      btnPause = iconBtn(ICON.pause, 'Pause'); btnRestart = iconBtn(ICON.restart, 'Restart');""")
rep("""      const sc = h('div', 'score', '점수 <b>0</b>');""", """      const sc = h('div', 'score', 'Words <b>0</b>');""")
rep("""<button class="cta" type="button">시작</button></div><div class="rn-over dim pause" hidden><button class="cta" type="button">계속하기</button>""", """<button class="cta" type="button">Start</button></div><div class="rn-over dim pause" hidden><button class="cta" type="button">Continue</button>""")
rep("""placeholder="단어 입력 후 Enter" aria-label="단어 입력\"""", """placeholder="Type the word, then Enter" aria-label="Type the word\"""")
rep("""      const l = S.phase === 'paused' ? '계속하기' : '일시정지';""", """      const l = S.phase === 'paused' ? 'Continue' : 'Pause';""")
# 229단계: swipe 제목은 src/swipe.js에서 (게임 이름만)
rep("""<b lang="ko">단어 넘기기</b>""", """<b>Learn Words</b>""")      # 79단계: 한글 단원과 같은 이름

# ───────── 5) vocabulary games: one coin decision per question, with time limits ─────────
# 자모 게임 (Jamo Game): build the word — 20 s
rep("      v = view; topic = tp; L = Life(); PS = Pet.session('merge', tp);", "      v = view; topic = tp; L = Life(); PS = null;")
rep("""      S.tk = t; S.idx = t.n; S.word = Q.word(t); S.miss = false; S.res = null;""", """      S.tk = t; S.idx = t.n; S.word = Q.word(t); S.miss = false; S.res = null;
      if (PS) PS.close(); PS = Attempt.make({ app: 'snu', game: 'merge', cid: topic.id + ':' + S.word.ko, kind: 'build', bar: prog.el, why: GAME_NAMES.merge });""")
rep("""      PS.wrong(S.idx); S.miss = true; artFx(E.art, 'il-nope');""", """      PS.wrong(); S.miss = true; artFx(E.art, 'il-nope');\n      Review.miss(rvWord('merge', S.word, compose(b.parts.concat(tile.ch)) || tile.ch));      // 20단계: 끝 화면 오답 복습 (만들려던 음절)""")
rep("""      PS.right(S.idx); artFx(E.art, 'il-pop');
      S.res = Q.answer(S.tk, !S.miss);""", """      PS.right(); artFx(E.art, 'il-pop');
      S.res = Q.answer(S.tk, !S.miss);""")
rep("""    function unmount() { L.end(); if (ro) ro.disconnect(); clearTimeout(S.hintT); }""", """    function unmount() { L.end(); if (ro) ro.disconnect(); clearTimeout(S.hintT); if (PS) PS.close(); }""")
# 음절 게임 (Syllable Game): build the word — 20 s
rep("      v = view; topic = tp; L = Life(); PS = Pet.session('syllable', tp);", "      v = view; topic = tp; L = Life(); PS = null;")
rep("""      S.tk = t; S.idx = t.n; S.word = Q.word(t); S.res = null; S.sel = []; S.flying = 0; S.locked = false;""", """      S.tk = t; S.idx = t.n; S.word = Q.word(t); S.res = null; S.sel = []; S.flying = 0; S.locked = false;
      if (PS) PS.close(); PS = Attempt.make({ app: 'snu', game: 'syllable', cid: topic.id + ':' + S.word.ko, kind: 'build', bar: prog.el, why: GAME_NAMES.syllable });""")
rep("""        PS.right(S.idx); artFx(E.art, 'il-pop');
        S.res = Q.answer(S.tk, true);""", """        PS.right(); artFx(E.art, 'il-pop');
        S.res = Q.answer(S.tk, true);""")
# 소나기 (Word Rain): each falling word = one question; landing = too slow
rep("""      PS.right('c' + c.q);
      rainAnswer(c, true);""", """      if (c.A) c.A.right();
      rainAnswer(c, true);""")
rep("""      rainAnswer(c, false);   // 놓친 단어는 오답으로 (다른 문제 2개 뒤에 다시)""", """      rainAnswer(c, false);   // 놓친 단어는 오답으로 (다른 문제 2개 뒤에 다시)
      if (c.A) c.A.slow();""")
rep("""      if (c.A) c.A.slow();\n      c.state = 'landed'; c.at = S.t;""", """      if (c.A) c.A.miss();      // 74단계: 바닥에 닿으면 늘 −1 (틀려서 이미 깎인 단어도)\n      c.state = 'landed'; c.at = S.t;""")
rep("""      else { feedback('wrong', 360); PS.wrong('typed' + (++S.wseq)); }""", """      else { feedback('wrong', 360); wrongTyped(val); E.input.value = ''; }""")   # 틀린 철자 = 가장 비슷한 단어의 오답 (−1 코인)
rep("""      S.score = 0; S.seq = 0; S.wseq = 0; S.ending = false; PS = Pet.session('rain', topic); Q.dropAll(); rainProg(); scoreEl.textContent = '0';""",
    """      S.cards.forEach((c) => c.A && c.A.close());
      S.score = 0; S.seq = 0; S.wseq = 0; S.hits = 0; S.ending = false; Q.reset(); CoinFx.restart(); rainProg(); scoreEl.textContent = '0';""")   # Start / Restart = 새 문제 묶음 (코인 연출도 새로)
rep("""      const c = { word, el, card, txt, state: 'fall', p: 0, x: 0, cx: 0, y: 0, w: 0, h: 0, at: 0, q: ++S.seq };""",
    """      const c = { word, el, card, txt, state: 'fall', p: 0, x: 0, cx: 0, y: 0, w: 0, h: 0, at: 0, q: ++S.seq };
      c.A = Attempt.make({ app: 'snu', game: 'rain', cid: topic.id + ':' + word.ko, kind: 'rain', timer: false, why: GAME_NAMES.rain });""")
rep("""      el.remove(); Q.drop(word.t);
      return false;""", """      el.remove(); Q.drop(word.t); if (c.A) c.A.close();
      return false;""")
rep("""    function unmount() {
      if (Q) Q.dropAll();
      L.end(); cancelAnimationFrame(raf);""", """    function unmount() {
      if (Q) Q.dropAll();
      if (S && S.cards) S.cards.forEach((c) => c.A && c.A.close());
      L.end(); cancelAnimationFrame(raf);""")
rep("IND.set(t, Q.rights(t.id));", "IND.set(t, Q.rights(t.id)); PS.start(L.wait(300).then(() => true));", 2)
rep("""      scoreEl.textContent = String(S.score);""", """      S.hits = (S.hits || 0) + 1; scoreEl.textContent = String(S.hits);""")
rep("""      const plus = h('span', 'plus', '+' + CONFIG.rain.points);""", """      const plus = h('span', 'plus', '✓');""")
# ───────── 6) 2026-11-25: 한 판의 문제 = 단어 수 + 약 30%, 매번 무작위 (정답 3번 방식 없앰) ─────────
# 음절 게임: 화면을 떠나면 그 문제의 시간 재기도 끝 (예전에는 20초 타이머가 남아 다른 화면에서 'too slow −1'이 깎였음)
rep("""    function unmount() { L.end(); if (ro) ro.disconnect(); }""", """    function unmount() { L.end(); if (ro) ro.disconnect(); if (PS) PS.close(); }""")
rep("""      el.appendChild(h('span', 'rn-dots' + (word.t.fill ? ' fill' : ''), [0, 1, 2].map((k) => `<i class="${k < word.rights ? 'on' : ''}"></i>`).join('')));\n""", "")   # 소나기 카드 밑의 동그라미 3개 없앰
rep("""      S.res = Q.answer(S.tk, !S.miss); if (S.res && S.res.ok && !S.res.fill) IND.hit(S.res.right); Study.show(prog, Q);""", """      S.res = Q.answer(S.tk, !S.miss); Study.show(prog, Q);""")
rep("""        S.res = Q.answer(S.tk, true); if (S.res && !S.res.fill) IND.hit(S.res.right); Study.show(prog, Q);""", """        S.res = Q.answer(S.tk, true); Study.show(prog, Q);""")
# ───────── 7) 2026-11-25 (2): 단원 화면 = 공부(긴 상자) + 게임(정사각형 2열, 동작 아이콘) · 음절 게임 = 끌어 놓기(SylDrag) ─────────
rep("""      for (const g of GAMES) {
        const card = h('button', 'tile-card mode', `<span class="ic" aria-hidden="true">${g.demo}</span><span class="tx"><b>${g.name}</b><span>${g.desc}</span></span><span class="go">${ICON.go}</span>`);
        card.type = 'button';
        card.addEventListener('click', () => Shell.go({ merge: MergeGame, syllable: SyllableGame, connect: ConnectGame, rain: RainGame }[g.id], tp));
        wrap.appendChild(card);
      }""", """      { const KIND = { merge: 'jamo', syllable: 'syllable', connect: 'connect', rain: 'rain' };       // 한글과 같은 카드·아이콘 (GAME_CARD)
        const grid = h('div', 'ggrid', GAMES.map((g) => GameArt.card(KIND[g.id], { attrs: `data-game="${g.id}"` })).join(''));
        grid.querySelectorAll('.gcard').forEach((c) => c.addEventListener('click', () => Shell.go({ merge: MergeGame, syllable: SylDrag, connect: ConnectGame, rain: RainGame }[c.dataset.game], tp)));
        wrap.appendChild(grid); GameArt.watch(grid); }""")
rep("""desc: 'Tap the blocks in order to make the word.',""", """desc: 'Drag the syllables into the boxes.',""")
rep("""{ id: 'syllable', name: 'Syllable Game', desc: 'Drag the syllables into the boxes.',""", """{ id: 'syllable', name: 'Picture Game', desc: 'Match the word with the picture.',""")      # 25단계: 그림 보고 하는 게임
# ───────── (2026-11-25) 전역 Audio Manager: 호스트 Sound 엔진에 BGM·발음 버스와 제어 함수 추가 ─────────
rep("    let ctx = null, master, music, sfx, noiseBuf, stoppedSince = 0, active = true;",
    "    let ctx = null, master, music, sfx, noiseBuf, stoppedSince = 0, active = true, bgmBus = null, fileBus = null, voiceBus = null, procWant = true, voiceVol = 1;\n    const BG = { on: true, vol: 0.8, trim: 1, fade: 1, duck: false };      // 배경음악 버스 하나의 크기 = 켜짐 × 사용자 음량 × 곡별 보정 × 전환 페이드 × (발음 중 30%)")
rep("      music = ctx.createGain(); music.gain.value = musicLevel(); music.connect(master);",
    "      bgmBus = ctx.createGain(); bgmBus.gain.value = musicLevel(); bgmBus.connect(master);            // 배경음악은 모두 이 버스 하나로 (Original 합성 + 음원 파일)\n      music = ctx.createGain(); music.gain.value = MUSIC / 0.8; music.connect(bgmBus);                 // Original: 기본 음량(0.8)일 때 예전과 같은 크기\n      fileBus = ctx.createGain(); fileBus.gain.value = 1; fileBus.connect(bgmBus);\n      voiceBus = ctx.createGain(); voiceBus.gain.value = voiceVol; voiceBus.connect(master);            // 학습 발음(녹음)")
_n = src.count("glide(music.gain, musicLevel()"); assert _n >= 4, _n
src = src.replace("glide(music.gain, musicLevel()", "glide(bgmBus.gain, musicLevel()")
rep("    function musicLevel() { return musicOn && !held ? (ducks ? DUCKED : MUSIC) : 0; }",
    "    function musicLevel() { return BG.on && !held ? BG.vol * BG.trim * BG.fade * (ducks || BG.duck ? 0.3 : 1) : 0; }")
rep("    function startLoop() {\n      if (!ensure() || timer) return;", "    function startLoop() {\n      if (!ensure() || timer || !procWant) return;")
rep("      kickSilent();\n      if (musicOn) startLoop();\n    }", "      kickSilent();\n      try { AudioHub.kick(); } catch (e) { /* 아직 준비 전 */ }      // 배경음악은 전역 관리자가 시작 (곡·켜짐 설정에 따라)\n    }")
rep("        try { ctx.onstatechange = null; ctx.close(); } catch (e) { /* 무시 */ }\n        ctx = null;", "        try { ctx.onstatechange = null; ctx.close(); } catch (e) { /* 무시 */ }\n        clearInterval(timer); timer = 0; try { AudioHub.lost(); } catch (e) { /* 무시 */ }\n        ctx = null;")
_a = src.index("      setMusic(on) {\n        musicOn = !!on;"); _b = src.index("      song(name) {", _a)
src = src[:_a] + """      setMusic(on) { AudioHub.set({ bgmOn: !!on }); },             // 켜기·끄기는 전역 관리자를 거침 (설정 저장 포함)
      /* 전역 Audio Manager가 쓰는 낮은 단계 */
      context() { return ctx && ctx.state !== 'closed' ? ctx : null; },
      ensureCtx() { return ensure(); },
      voiceOut() { return ctx ? voiceBus : null; },
      fileOut() { return ctx ? fileBus : null; },
      setVoiceVol(v) { voiceVol = Math.max(0, Math.min(1, v)); if (voiceBus) voiceBus.gain.value = voiceVol; },
      setBgm(o) {
        for (const k of ['on', 'vol', 'trim', 'fade', 'duck']) if (o[k] !== undefined) BG[k] = o[k];
        musicOn = !!BG.on;
        if (ctx && bgmBus) { if (o.tc === 0) { const now = ctx.currentTime; bgmBus.gain.cancelScheduledValues(now); bgmBus.gain.setValueAtTime(musicLevel(), now); } else glide(bgmBus.gain, musicLevel(), o.tc || 0.08); }
      },
      bgmLevel() { return Math.round(musicLevel() * 1000) / 1000; },
      duckFx(on) { fxDuck = !!on; if (ctx && sfx) glide(sfx.gain, fxLevel(), 0.06); }, fxGain() { return Math.round(fxLevel() * 1000) / 1000; },
      proc(on, at) {                                               // Original(합성 음악) 켜기·끄기
        procWant = !!on;
        if (!on) { clearInterval(timer); timer = 0; return; }
        if (!ensure() || timer) return;
        step = at == null ? 0 : ((at | 0) % 128 + 128) % 128; nextT = ctx.currentTime + 0.1;
        timer = setInterval(pump, 25); pump();
      },
      procOn() { return !!timer; }, procPos() { return step; },
      meter() { if (!ctx || !bgmBus) return null; if (!bgmBus._m) { const an = ctx.createAnalyser(); an.fftSize = 8192; bgmBus.connect(an); bgmBus._m = an; } return bgmBus._m; },      // 확인용: 배경음악 버스의 실제 신호
      get sfxOn() { return fxOn; }, setSfx(on) { AudioHub.set({ sfxOn: !!on }); },
""" + src[_b:]
rep("  const gameTitle = (id, tp) => (tp ? tp.name + ' · ' : '') + GAMES.find((x) => x.id === id).name;", "  const gameTitle = (id, tp) => (tp && tp.jv && JV.NAMES[id]) || GAMES.find((x) => x.id === id).name;      // 229단계: 게임 화면 제목 = 게임 이름만 (단원 이름은 앞 화면에)")
rep("      get musicOn() { return musicOn; },", "      get musicOn() { return AudioHub.cfg.bgmOn; },")

# 호스트 Speech: 기기 음성은 '한 건 재생'만 맡고(raw), 순서·중복·취소는 전역 대기열(AudioHub)이 맡음
_a = src.index("    function say(text, lang) {\n      if (Sound.stopClips) Sound.stopClips();"); _b = src.index("    function revive() {        // 터치할 때", _a)
src = src[:_a] + """    /* 129단계: 아이폰(iOS Safari)용으로 다시 씀
       · cancel()은 아이폰에서 늦게 끝남 → 엔진이 조용해질 때까지 기다렸다가 말함 (바로 말하면 새 문장이 같이 지워지거나 앞 문장과 겹침)
       · 새 문장이 시작도 안 하고 곧바로 끝나거나 지워지면(아이폰의 '삼킴') 한 번 다시 말함
       · '끝' 신호가 오지 않아도 엔진이 말을 멈춘 것이 보이면 끝으로 봄 → 대기열이 몇십 초씩 막혀 뒤 소리가 밀리던 것 없앰
       · 안전 시간은 실제로 말하기 시작한 때부터 잼 (요청한 때부터 재면 앞 소리가 길 때 잘림) */
    let live = null;                                                   // 말하는 중인 문장을 붙잡아 둠 (아이폰에서 사라지면 '끝' 신호가 안 옴)
    const idle = () => { try { return !synth.speaking && !synth.pending; } catch (e) { return true; } };
    function whenIdle(max) {
      return new Promise((res) => { const t0 = Date.now(); const f = () => { if (idle() || Date.now() - t0 >= max) res(); else setTimeout(f, 40); }; if (max <= 0) res(); else setTimeout(f, 60); });
    }
    function raw(text, lang, vol, onstart, opt) {                       // → { done: Promise<bool>, cancel() }. 다른 소리를 끊지 않음 (차례는 AudioHub가 정함)
      let cancel = () => {};
      const done = new Promise((resolve) => {
        if (!synth || !Utter) { resolve(false); return; }
        if ((lang === 'zh' || lang === 'ja') && !voices[lang]) { pickVoices(); if (!voices[lang]) { resolve(false); return; } }      // 229단계: 기기에 중국어·일본어 음성이 없으면 읽지 않음 (기본 한국어 음성이 한자를 한자음으로 읽던 것)
        let started = false, finished = false, mine = false, tries = 0, spokeAt = 0, t1 = 0, t2 = 0, poll = 0, quiet = 0, u = null;
        const finish = (ok) => { if (finished) return; finished = true; clearTimeout(t1); clearTimeout(t2); clearInterval(poll); if (u) u.onstart = u.onend = u.onerror = null; if (live === u) live = null; if (cut === finish) cut = null; Sound.revive(false); resolve(ok); };
        cut = finish;
        const begin = () => {
          if (started || finished) return; started = true; kick = false; if (onstart) onstart();
          clearTimeout(t2); t2 = setTimeout(() => { mine = true; try { synth.cancel(); } catch (e) { /* 무시 */ } finish(true); }, 5000 + String(text).length * 220);      // 기기 오류용 마지막 안전장치
          poll = setInterval(() => { if (finished) return; if (idle()) { if (++quiet >= 3) finish(true); } else quiet = 0; }, 250);      // '끝' 신호를 못 받은 경우
        };
        const make = () => {
          const x = new Utter(text);
          x.lang = lang === 'en' ? 'en-US' : lang === 'ja' ? 'ja-JP' : lang === 'zh' ? 'zh-CN' : 'ko-KR';      // 영어는 영어 음성, 한국어는 한국어 음성, 일본어는 일본어 음성
          if (!voices[lang]) pickVoices();
          if (voices[lang]) x.voice = voices[lang];
          x.rate = (opt && opt.rate) || (lang === 'en' ? 0.95 : lang === 'ja' ? 0.9 : lang === 'zh' ? 0.85 : 0.88); x.pitch = (opt && opt.pitch) || 1; x.volume = Math.max(0, Math.min(1, vol == null ? 1 : vol));      // opt: 응원 한 마디만 조금 높고 빠르게
          x.onstart = begin;
          x.onend = () => { if (!started && !mine && tries < 2 && Date.now() - spokeAt < 400) { retry(); return; } finish(true); };      // 시작도 안 하고 바로 끝남 = 삼켜짐
          x.onerror = (e) => {
            const er = e && e.error;
            if (!started && !mine && tries < 2 && (er === 'interrupted' || er === 'canceled')) { retry(); return; }      // 앞 문장의 cancel에 같이 지워짐
            if (!er || (er !== 'interrupted' && er !== 'canceled')) kick = true;
            finish(false);
          };
          return x;
        };
        const go = () => {
          if (finished) return;
          u = make(); live = u; tries++; spokeAt = Date.now();
          try { if (synth.paused) synth.resume(); synth.speak(u); } catch (e) { finish(false); }
        };
        const retry = () => { if (u) u.onstart = u.onend = u.onerror = null; setTimeout(() => { if (!finished) whenIdle(500).then(go); }, 180); };
        cancel = () => { if (finished) return; mine = true; try { synth.cancel(); } catch (e) { /* 무시 */ } finish(false); };
        t1 = setTimeout(() => { if (started || finished) return; if (!idle()) { begin(); return; } kick = true; mine = true; try { synth.cancel(); } catch (e) { /* 무시 */ } finish(false); }, 3200);      // 시작 신호 없이 말하고 있으면 시작으로 봄
        let busy = false;
        try { busy = !idle(); if (busy) synth.cancel(); } catch (e) { /* 무시 */ }
        whenIdle(busy ? 700 : 0).then(() => (busy ? new Promise((r) => setTimeout(r, 140)) : null)).then(go);      // 지운 직후 조금 더 쉼 (아이폰)
      });
      return { done, cancel: () => cancel() };
    }
    function say(text, lang, key) { return AudioHub.say({ text, lang: lang === 'en' ? 'en' : 'ko', key }); }
    function hush() { if (synth) { try { if (synth.speaking || synth.pending) synth.cancel(); } catch (e) { /* 무시 */ } } if (cut) cut(false); }
    function stop() { AudioHub.voiceReset(); }
""" + src[_b:]
rep("    return { say, stop, unlock, revive, voice: (l) => { if (!voices[l]) pickVoices(); return voices[l]; } };", "    return { say, raw, hush, stop, unlock, revive, get blocked() { return kick; }, voice: (l) => { if (!voices[l]) pickVoices(); return voices[l]; } };")

# ───────── (2026-11-25) Vocabulary: "Words in This Unit" 영역 삭제 + Build the Word 게임 추가 ─────────
_a = src.index("      const list = h('div', 'unit-words',"); _b = src.index("      wrap.appendChild(list);\n", _a) + len("      wrap.appendChild(list);\n")
src = src[:_a] + src[_b:]
rep("    { id: 'connect', name: 'Word Connect', desc: 'Match identical Korean words.',", "    { id: 'build', name: 'Check the Meaning', desc: 'Match the word with the meaning.', demo: '' },\n    { id: 'connect', name: 'Word Connect', desc: 'Match identical Korean words.',")
rep("const KIND = { merge: 'jamo', syllable: 'syllable', connect: 'connect', rain: 'rain' };", "const KIND = { merge: 'jamo', syllable: 'syllable', build: 'build', connect: 'connect', rain: 'rain' };")
rep("Shell.go({ merge: MergeGame, syllable: SylDrag, connect: ConnectGame, rain: RainGame }[c.dataset.game], tp)", "Shell.go({ merge: MergeGame, syllable: SylDrag, build: BuildWord, connect: ConnectGame, rain: RainGame }[c.dataset.game], tp)")

# ── 응원 오버레이 (16단계): 화면 이동 때 정리, 자모 게임은 정답 발음 뒤에, Word Rain은 지나가는 동안 멈춤·끝나기 전에 지나감 ──
rep("        escFn = null;\n        if (current && current.unmount) current.unmount();",
    "        escFn = null;\n        Cheer.screen();                                    // 새 화면: 응원용 누적 정답은 0부터, 지나가던 응원은 정리\n        CoinFx.screen();                                   // 새 화면: 끝 화면 코인 연출 정리, 지갑은 실제 잔액\n        if (current && current.unmount) current.unmount();")
rep("      await L.wait(1500);\n      while (S.replaying && run === S.run) await L.guard(S.replaying);",
    "      const cg = Cheer.gate();                            // 정답 발음(한국어·영어)이 끝난 자리: 응원 차례면 지금 지나감\n      await L.wait(1500);\n      await L.guard(cg);\n      while (S.replaying && run === S.run) await L.guard(S.replaying);")
rep("      if (S.phase !== 'running') return;\n      S.t += dt;",
    "      if (S.phase !== 'running') return;\n      if (Cheer.passing()) return;                        // 응원이 지나가는 동안은 단어가 떨어지지 않음 (시간 손해 없음)\n      S.t += dt;")
rep("L.later(rainFinish, 2600);", "L.later(() => L.guard(Cheer.gate()).then(rainFinish), 2600);")

# ── (17단계) 리듬 게임 트랙용 줄: Sound 엔진에 변수 추가 ──
rep("procWant = true, voiceVol = 1;", "procWant = true, voiceVol = 1, beatBus = null, beatVol = 0.8, beatDuck = null, beatDucked = false, beatNoise = null;")

# ── (18단계) 새 게임 Say It on the Beat: 어휘 단원의 게임 목록·카드·화면 연결 ──
rep("  ];\n  const gameTitle = ", "    { id: 'beat', name: 'Say It on the Beat', desc: 'Look at the pictures and say the Korean words on the beat.', demo: '' },\n  ];\n  const gameTitle = ")
rep("connect: 'connect', rain: 'rain' };", "connect: 'connect', rain: 'rain', beat: 'beat' };")
rep("connect: ConnectGame, rain: RainGame }[c.dataset.game]", "connect: ConnectGame, rain: RainGame, beat: BeatGame, say: VocabSay }[c.dataset.game]")
# ── (41단계) Say the Word: 어휘 단원마다 듣고 따라 말하기 ──
rep("    { id: 'beat', name: 'Say It on the Beat', desc: 'Look at the pictures and say the Korean words on the beat.', demo: '' },\n", "    { id: 'beat', name: 'Say It on the Beat', desc: 'Look at the pictures and say the Korean words on the beat.', demo: '' },\n    { id: 'say', name: 'Say the Word', desc: 'Listen, then say the word.', demo: '' },\n")
rep("connect: 'connect', rain: 'rain', beat: 'beat' };", "connect: 'connect', rain: 'rain', beat: 'beat', say: 'say' };")
rep("    { id: 'beat', name: 'Say It on the Beat', desc: 'Look at the pictures and say the Korean words on the beat.', demo: '' },\n    { id: 'say', name: 'Say the Word', desc: 'Listen, then say the word.', demo: '' },\n", "    { id: 'say', name: 'Say the Word', desc: 'Listen, then say the word.', demo: '' },\n    { id: 'beat', name: 'Say It on the Beat', desc: 'Look at the pictures and say the Korean words on the beat.', demo: '' },\n")      # 78단계: Say It on the Beat는 게임 목록 맨 끝

# ── 단어 그림 (19단계): 지피티 시트에서 자른 그림으로 바꿈 ──
_ah = "  function artHTML(name) { const svg = artSvg(name); return svg ? `<span class=\"emo\">${svg}</span>` : ''; }"
rep(_ah, _ah + "\n" + rd('wordart_meta.js') + rd('wordart_snu.js') + rd('wordart.js'))      # 160단계: SNU Korean+ 4-2~8-2 + 그림 6개 교체
# 82단계: 휴대폰에서 입력란을 쓰다가 단추를 누르면, 포커스가 단추로 옮겨 가는 순간 앱 높이를 되돌려 화면이 밀림 → 손을 떼는 자리에 다른 것이 와서 탭이 사라짐.
#        입력란이 아닌 곳으로 포커스가 옮겨 갈 때는 그 탭(click)이 끝난 뒤에 화면을 되돌림
rep("""  document.addEventListener('focusin', syncViewport);
  document.addEventListener('focusout', () => setTimeout(syncViewport, 30));""",
"""  let lastPtr = -1e9;
  document.addEventListener('pointerdown', () => { lastPtr = performance.now(); }, true);
  const typingNow = () => { let ae = document.activeElement; while (ae && ae.shadowRoot && ae.shadowRoot.activeElement) ae = ae.shadowRoot.activeElement; return !!(ae && ae.matches && ae.matches('input[type="text"]:not([readonly])')); };
  function syncAfterTap() {                                        // 누르는 중이면 그 탭이 끝난 뒤에 (늦어도 0.45초)
    if (typingNow() || performance.now() - lastPtr > 800) { syncViewport(); return; }
    let done = false; const go = () => { if (done) return; done = true; document.removeEventListener('click', onClick, true); syncViewport(); };
    const onClick = () => setTimeout(go, 80);
    document.addEventListener('click', onClick, true); setTimeout(go, 450);
  }
  document.addEventListener('focusin', syncAfterTap);
  document.addEventListener('focusout', () => setTimeout(syncAfterTap, 30));""")

# ── 끝 화면: "Done!" + 요약 한 줄 + 틀린 단어만. 단어 카드 전체 목록·반복 숫자는 뺌. 위쪽 진행 표시(14/14·막대)는 숨김 ──
_a = src.index("  function finishScreen(view, words, onAgain, onOther, extra) {"); _b = src.index("    Sound.fanfare();", _a)
src = src[:_a] + """  function finishScreen(view, words, onAgain, onOther, extra) {
    view.classList.add('scroll'); Shell.sub();
    const fin = h('section', 'fin', `<h2>Done!</h2>${extra || ''}<div class="btns"><button class="cta" type="button" data-a="again">Play Again</button><button class="ghost" type="button" data-a="other">Other Games</button></div>`);
    fin.querySelector('[data-a="again"]').addEventListener('click', onAgain);
    fin.querySelector('[data-a="other"]').addEventListener('click', onOther);
    view.replaceChildren(fin);
    { const ref = fin.querySelector('.fin-sum'); CoinFx.attach(fin, ref ? ref.nextSibling : fin.querySelector('h2').nextSibling, fin); }      // 코인 연출 (20단계)
    CoinFx.fanfare();
  }
""" + src[src.index("\n  }", _b) + 4:]
# ── 23단계: 어휘 자모 게임 — 자모 띠를 자모 수만큼만 (칸 바로 밑, nearBand는 syl_drag.js) ──
rep("        const b = { s: y.s, add: y.add.slice(), parts: [y.init], incoming: 0, done: false, el };", "        const b = { s: y.s, add: y.add.slice(), parts: [y.init], incoming: 0, done: false, el }; el.dataset.s = y.s;      // 확인용: 이 칸의 글자")
# 93단계: 어휘 자모 게임(Jamo Game)도 순서 상관없이 — 받침을 모음보다 먼저 넣어도 그 칸에 필요한 자모면 맞음. 칸 글자는 늘 바른 순서로
rep("    const nextNeed = (b) => (b.done ? null : b.add[b.parts.length - 1 + b.incoming] || null);\n    const accepts = (b, ch) => nextNeed(b) === ch;",
    "    const leftAdd = (b) => { const r = b.add.slice(); b.parts.slice(1).concat(b.pend || []).forEach((c) => { const k = r.indexOf(c); if (k >= 0) r.splice(k, 1); }); return r; };\n"
    "    const nextNeed = (b) => (b.done ? null : leftAdd(b)[0] || null);      // 힌트: 아직 안 들어간 것 가운데 바른 순서로 첫 번째\n"
    "    const accepts = (b, ch) => !b.done && leftAdd(b).includes(ch);")
rep("      tile.el.classList.remove('is-selected');\n      b.incoming++;", "      tile.el.classList.remove('is-selected');\n      b.incoming++; (b.pend = b.pend || []).push(tile.ch);")
rep("        b.incoming--; b.parts.push(tile.ch);", "        b.incoming--; { const k = (b.pend || []).indexOf(tile.ch); if (k >= 0) b.pend.splice(k, 1); } b.parts.push(tile.ch);")
rep("      g.textContent = compose(b.parts);",
    "      { const got = b.add.map(() => null), rest = b.parts.slice(1); b.add.forEach((c, k) => { const j = rest.indexOf(c); if (j >= 0) { got[k] = c; rest.splice(j, 1); } });\n"
    "        g.textContent = got[0] ? compose([b.parts[0], got[0]].concat(got[1] ? [got[1]] : [])) : [b.parts[0]].concat(got.filter(Boolean)).join(''); }      // 자모를 어느 순서로 넣어도 바른 글자로")
rep("S.tiles = pool.map((ch, k) => makeTile(ch, k));", "S.tiles = pool.map((ch, k) => makeTile(ch, k));\n      E.field.style.height = nearBand(E.field.clientWidth || 340, pool.length, window.innerWidth <= 420 ? 54 : 58, 1.08, 8) + 'px';      // 23단계: 자모가 칸 바로 밑에 모임")
# 28단계: 선생님 녹음 표(음절 228 + 단어 139) — 맨 첫 스크립트 맨 위 전역에 한 번만 (한글 VOICE · 어휘 WORD_REC 둘 다 이것)
_si = src.index('<script>\n') + len('<script>\n')
# 209단계: 녹음 표(2.2MB)는 앱 본문 밖 파일(voice/rec.json)로 — 앱을 열 때마다 받는 본문이 가벼워짐. 열자마자 따로 받아서 같은 표(REC_VOICE)에 채움
src = src[:_si] + "const REC_VOICE = {};\nconst REC_READY = (() => { try { return new Promise((go) => { const start = () => setTimeout(go, 700); if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true }); }).then(() => { const get = (n) => fetch('voice/rec.json').then((r) => (r.ok ? r.json() : Promise.reject(r.status))).catch((e) => (n ? new Promise((r) => setTimeout(r, 1000)).then(() => get(n - 1)) : Promise.reject(e))); const put = (d) => { Object.assign(REC_VOICE, d); window.__recReady = true; try { window.dispatchEvent(new Event('rec-ready')); } catch (e) { /* 무시 */ } return true; }; return get(5).then(put, () => { const iv = setInterval(() => get(0).then((d) => { clearInterval(iv); put(d); }, () => {}), 30000); return false; }); }).catch(() => false); } catch (e) { return Promise.resolve(false); } })();\n" + src[_si:]
# 98단계: 영어 녹음 (받침 설명의 영어 예시 단어 7개: book sun cat bell ham K-pop song)
_ven = json.load(open(B + 'voice/rec_en.json', encoding='utf-8'))
src = src[:_si] + 'const REC_EN = ' + json.dumps(_ven, ensure_ascii=False) + ';\n' + src[_si:]
# 127단계: 게임별 총복습 — 복습 판에서는 단어 기록을 원래 단원으로 (w._u), 게임에서 나가면 범위 고르기 화면으로
def _r(old, new, n=1):
    global src
    assert src.count(old) == n, (old[:60], src.count(old)); src = src.replace(old, new)
# 129단계: 영어 설명 목소리 — 여성 음성을 먼저 (남성 음성 가산점 없앰)
_r("if (/samantha|aria|jenny|ava|allison|zira|alex|guy|michelle/.test(nm)) s += 12;", "if (/samantha|aria|jenny|ava|allison|zira|michelle|karen|moira|tessa|serena|susan|victoria|kate|female/.test(nm)) s += 12; if (/\\b(alex|guy|david|daniel|fred|tom|aaron|arthur|eddy|reed|rocko|grandpa|ralph|junior)\\b/.test(nm)) s -= 8;", 2)
# 132단계: 기차 여행 지도 효과음 (효과음 줄 = 효과음 켬/끔·음량을 따름)
_r("      sparkle() { if (!live()) return;", """      /* 기차: 뿌우~(출발 · 길게) / 뿝(눌렀을 때 · 짧게) · 칙 / 폭(달리는 소리) · 치익(멈출 때 증기) */
      trainWhistle(long) {
        if (!live()) return;
        const t = ctx.currentTime + 0.01, d = long ? 1.1 : 0.38, g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.05); g.gain.setValueAtTime(0.16, t + d - 0.14); g.gain.exponentialRampToValueAtTime(0.0001, t + d); g.connect(sfx);
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400; lp.connect(g);
        [587.33, 739.99, 880].forEach((f, i) => { const o = ctx.createOscillator(); o.type = i ? 'triangle' : 'sawtooth'; o.frequency.setValueAtTime(f * 0.94, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.07); o.frequency.setValueAtTime(f, t + d - 0.16); o.frequency.exponentialRampToValueAtTime(f * 0.95, t + d);
          const og = ctx.createGain(); og.gain.value = i ? 0.55 : 0.18; o.connect(og); og.connect(lp); o.start(t); o.stop(t + d + 0.05); });
        noise(t, 0.035, d * 0.9, 'bandpass', 2200, 1.4, sfx);
      },
      trainChuff(kind, vol) {
        if (!live()) return;
        const t = ctx.currentTime + 0.004, v = Math.max(0.2, Math.min(1, vol == null ? 1 : vol));
        if (kind === 'pok') { noise(t, 0.16 * v, 0.09, 'lowpass', 700, 0.8, sfx); tone('sine', 150, 90, t, 0.004, 0.12 * v, 0.08, sfx, 0.06); }
        else noise(t, 0.12 * v, 0.07, 'bandpass', 3200, 1.1, sfx);
      },
      trainHiss() { if (!live()) return; const t = ctx.currentTime + 0.005; noise(t, 0.09, 0.75, 'highpass', 2600, 0.5, sfx); noise(t + 0.05, 0.05, 0.5, 'bandpass', 5200, 0.8, sfx); },
      sparkle() { if (!live()) return;""")
# 133단계: 일본어 기기 음성 고르기 (Kyoko · Otoya · Google 日本語 …)
_r("const voices = { ko: null, en: null };", "const voices = { ko: null, en: null, ja: null };", 2)
_r("for (const want of ['ko', 'en'])", "for (const want of ['ko', 'en', 'ja', 'zh'])", 2)      # 226단계: 중국어(보통화) 기기 음성도
_r("const voices = { ko: null, en: null, ja: null };", "const voices = { ko: null, en: null, ja: null, zh: null };", 2)
_r("      else { if (!lang.startsWith('en')) return -1; s = lang === 'en-us' ? 100 : 40;", "      else if (want === 'zh') { if (!/^(zh|cmn)/.test(lang) || /hk|tw|yue|hant|mo/.test(lang)) return -1; s = lang === 'zh-cn' ? 100 : 60; if (nm.includes('google')) s += 20; if (/tingting|ting-ting|lili|lilian|yu-shu|xiaoxiao|yunxi|yunyang|huihui|yaoyao|kangkang|xiaoyi/.test(nm)) s += 12; if (/cantonese|taiwan|粵|台灣/.test(nm)) s -= 60; }\n      else if (want === 'ja') { if (!lang.startsWith('ja')) return -1; s = lang === 'ja-jp' ? 100 : 60; if (nm.includes('google')) s += 20; if (/kyoko|otoya|nanami|haruka|ayumi|sayaka|mizuki|o-ren|hattori|ichiro|keita/.test(nm)) s += 12; }\n      else { if (!lang.startsWith('en')) return -1; s = lang === 'en-us' ? 100 : 40;", 2)
_r("    const idOf = (tp, w) => tp.id + ':' + w.ko;   // 고유 단어 ID", "    const idOf = (tp, w) => (w._u || tp.id) + ':' + w.ko;   // 고유 단어 ID (총복습은 원래 단원으로)")
_r("const now = Pet.now(), r = SrsCore.rec(data(), c.id, tp.id), it = s.items[c.id];", "const now = Pet.now(), r = SrsCore.rec(data(), c.id, c.id.slice(0, c.id.lastIndexOf(':')) || tp.id), it = s.items[c.id];")
_r("Shell.back(() => Shell.go(Modes, topic))", "Shell.back(() => toModes(topic))", 3)
_r("() => Shell.go(Modes, topic), Q.summary()", "() => toModes(topic), Q.summary()", 3)
_r("exit: () => Shell.go(Modes, tp.base || tp) })", "exit: () => toModes(tp.base || tp) })")
_r("  const Modes = {\n    id: 'modes',", "  const toModes = (t) => (t && t.exit ? t.exit() : Shell.go(Modes, t));\n  const Modes = {\n    id: 'modes',")
# 227단계: 중국어 글꼴 하나로 (Noto Sans SC 700, 구글 글꼴이 글자 묶음별로 필요한 것만 받음) — 화면마다 굵기가 달라 보이던 것
rep('family=Nunito:wght@700;800;900&amp;display=swap">', 'family=Nunito:wght@700;800;900&amp;display=swap">\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@700&amp;display=swap">')
rep('--font-ui:"Nunito","Gothic A1","Apple SD Gothic Neo"', '--font-ui:"Nunito","Gothic A1","Noto Sans SC","Apple SD Gothic Neo"')
# 170단계: 일본어 Vocabulary — 한국어 엔진에 일본어 처리만 얹음 (낱말에 jv가 있으면)
rep("const idOf = (tp, w) => (w._u || tp.id) + ':' + w.ko;", "const idOf = (tp, w) => (w._u || tp.id) + ':' + (w.key || w.ko);      // 170단계: 일본어는 고정 id")
rep("const wordsFor = (tp, gameId) => tp.words.filter((w) => !w.only || w.only.includes(gameId));", "const wordsFor = (tp, gameId) => tp.words.filter((w) => !w.only || w.only.includes(gameId)).map((w) => (tp.jv ? JV.pick(w) : w));      // 170단계: 요일은 그림 중 하나")
# 229단계: gameTitle은 위(286줄 근처)에서 한 번에 바꿈
rep("function mergePlan(w) {\n    const syllables = Array.from(w.ko)", "function mergePlan(w) {\n    if (w.jv) return JV.mergePlan(w);      // 170단계: 가나 조합\n    const syllables = Array.from(w.ko)")
rep("function compose(parts) {\n    const [c, v, t] = parts;", "function compose(parts) {\n    if (typeof JV !== 'undefined' && JV.isKanaParts(parts)) return JV.compose(parts);\n    const [c, v, t] = parts;", 2)
rep("E.rKo.textContent = S.word.ko;", "if (S.word.jv) E.rKo.innerHTML = JV.ruby(S.word); else E.rKo.textContent = S.word.ko;")
rep("words = wordsFor(tp, 'rain').map((w) => ({ ko: w.ko.normalize('NFC'), en: w.en }));", "words = wordsFor(tp, 'rain').map((w) => ({ ko: w.ko.normalize('NFC'), en: w.en, jv: w.jv, key: w.key }));")
rep("return { id: t.id, ko: w0.ko.normalize('NFC'), en: w0.en, t, rights: Q.rights(t.id) };", "return { id: t.id, ko: w0.ko.normalize('NFC'), en: w0.en, jv: w0.jv, t, rights: Q.rights(t.id) };")
rep("txt = h('span', 'ko', word.ko)", "txt = h('span', 'ko', word.jv ? JV.ruby(word) : word.ko)", 2)
rep("o.word.ko === val", "(o.word.jv ? JV.typedOk(o.word, val) : o.word.ko === val)", 2)
rep('<input type="text" lang="ko" inputmode="text" enterkeyhint="enter"', '<input type="text" lang="${typeof tp !== \'undefined\' && tp && tp.jv ? \'ja\' : \'ko\'}" inputmode="text" enterkeyhint="enter"', 2)
rep("      wireInput();\n", "      wireInput(); OSK.rain(E, typeof tp !== 'undefined' && tp && tp.jv ? 'ja' : 'ko');      // 218단계: 휴대폰 자판 대신 화면 자판\n")
rep("const typing = coarse && ae && ae.matches && ae.matches('input[type=\"text\"]');", "const typing = coarse && ae && ae.matches && ae.matches('input[type=\"text\"]:not([readonly])');      // 218단계: 화면 자판 칸(readonly)은 휴대폰 자판이 열린 것으로 보지 않음")
_vp = '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">'      # 167단계: 태블릿 화면 맞춤
if 'tablet_fit' not in src: src = src.replace(_vp, _vp + '\n<link rel="stylesheet" href="pinyin/style.css">\n<script defer src="pinyin/course.js"></script>\n' + open(B + '../src/tablet_fit.js', encoding='utf-8').read().replace('<script>', '<script data-k="tablet_fit">'), 1)
# 198단계: 새 화면은 언제나 맨 위부터 — 긴 목록(단원 4-2 아래)을 내려서 누르면 아이폰에서 이전 스크롤 자리가 남아 새 화면이 빈 칸처럼 보이던 문제
_a = "        view.replaceChildren(); view.className = 'view';\n        app.dataset.screen = screen.id;"
assert src.count(_a) >= 1, 'shell go'      # 첫 번째 = 본 앱 Shell (두 번째는 한글 앱, 이미 맨 위로 감)
src = src.replace(_a, "        view.scrollTop = 0; view.replaceChildren(); view.className = 'view'; view.scrollTop = 0;\n        app.dataset.screen = screen.id;", 1)
_a = "        screen.mount(view, ...args);\n        void view.offsetWidth;"
assert src.count(_a) == 1, 'shell mount'
src = src.replace(_a, "        screen.mount(view, ...args);\n        view.scrollTop = 0; requestAnimationFrame(() => { if (current === screen && !view.dataset.keepScroll) view.scrollTop = 0; });\n        void view.offsetWidth;", 1)
# 201단계: 자모 게임 — 띄어쓰기·문장부호가 있는 말(캠핑을 하다 등)은 음절 조합 칸이 맞지 않아 화면이 비던 문제 → 자모 게임에서만 뺌
_a = "      words = wordsFor(tp, 'merge').map((w) => Object.assign({}, w, mergePlan(w)));"
assert src.count(_a) == 1, 'merge words'
src = src.replace(_a, "      words = wordsFor(tp, 'merge').filter((w) => w.jv || /^[가-힣]+$/.test(String(w.ko || ''))).map((w) => Object.assign({}, w, mergePlan(w)));")
# 201단계: 뒤로 단추는 언제나 — 게임 중 정리(unmount)·소리 끄기에서 오류가 나도(아이폰 마이크 등) 화면 이동은 끝까지
_n = src.count("        if (current && current.unmount) current.unmount();")
assert _n >= 1, 'unmount'
src = src.replace("        if (current && current.unmount) current.unmount();", "        try { if (current && current.unmount) current.unmount(); } catch (e) { console.error('unmount', e); }")
_a = "        Speech.stop(); if (typeof AudioHub !== 'undefined') AudioHub.stopAll(); if (Sound.stopClips) Sound.stopClips();"
if _a in src: src = src.replace(_a, "        try { Speech.stop(); if (typeof AudioHub !== 'undefined') AudioHub.stopAll(); if (Sound.stopClips) Sound.stopClips(); } catch (e) { console.error('stop', e); }")
_a = "$('btnBack').addEventListener('click', () => { if (escFn && escFn()) return; if (backFn) backFn(); });"
if _a in src: src = src.replace(_a, "$('btnBack').addEventListener('click', () => { let used = false; try { used = !!(escFn && escFn()); } catch (e) { console.error(e); } if (used) return; if (backFn) backFn(); });")
# 205단계: 아이폰 — 영어 설명(기기 음성)이 몇 마디 뒤 끊기던 문제. 기기 음성이 말하는 동안 iOS가 앱 오디오(Web Audio)를 잠시 멈추는데,
#   1초마다 도는 '오디오 다시 켜기'(revive)와 '멈춤 감지'(watch)가 그걸 고장으로 보고 resume()·새로 만들기를 해서 음성을 끊었음 → 기기 음성이 말하는 동안은 건드리지 않음
_a = "    function revive(fromGesture) {   // 음성·화면 전환 등으로 오디오가 멈췄을 때 다시 켜기\n"
assert src.count(_a) == 1, 'revive'
src = src.replace(_a, _a + "      if (ttsBusy()) return;                                          // 205단계: 기기 음성이 말하는 중 (끝나면 음성 쪽에서 다시 켬)\n")
_a = "    function watch() {\n      if (!ctx || !active || document.hidden || ctx.state !== 'running') { lastT = -1; return; }"
assert src.count(_a) == 1, 'watch'
src = src.replace(_a, "    const ttsBusy = () => { try { const s = window.speechSynthesis; return !!(s && (s.speaking || s.pending)); } catch (e) { return false; } };\n    function watch() {\n      if (!ctx || !active || document.hidden || ctx.state !== 'running' || ttsBusy()) { lastT = -1; return; }      // 205단계: 기기 음성 중에는 멈춤으로 보지 않음")
if os.environ.get('GRAD') == '0': src = src.replace('  const GRAD_ON = true;', '  const GRAD_ON = false;', 1)      # 189단계: 졸업 기능 공개 (GRAD=0이면 끈 빌드)
# 189단계: 안 쓰는 그림 데이터 — 머리띠 4종은 acc/fit-v3가 그리므로 예전 머리띠 맞춤 그림(acc/bf) 목록은 비움 · 미니 갓 아이콘은 fit-v3의 gat-icon
import re as _re
_n0 = len(src); src = _re.sub(r'const ACC_BANDART = \{.*?\};', 'const ACC_BANDART = {};', src, count=1, flags=_re.S); assert len(src) < _n0, 'ACC_BANDART not found'
assert src.count('"acc/kr-gat.webp"') == 1 and src.count('"acc/kr-gat-right.webp"') == 1
src = src.replace('"acc/kr-gat.webp"', '"acc/fit-v3/gat-icon.webp"').replace('"acc/kr-gat-right.webp"', '"acc/fit-v3/gat-icon.webp"')
# 230단계: 앱이 뜨기 전 첫 화면 = 하얀 바탕에 'Loading...' 글자만 (휴대폰 시작 화면 바로 다음, 무거운 스크립트를 읽는 동안)
_BOOT = ('<div id="bootLoad" aria-live="polite" style="position:fixed;inset:0;z-index:99999;background:#fff;display:flex;align-items:center;justify-content:center;transition:opacity .25s">'
         '<style>@keyframes bootDot{0%,20%{opacity:.15}50%{opacity:1}100%{opacity:.15}}#bootLoad b{font:800 20px/1 system-ui,-apple-system,"Segoe UI",sans-serif;color:#8C97A3;letter-spacing:.02em}#bootLoad i{font-style:normal;animation:bootDot 1.2s infinite}#bootLoad i:nth-child(2){animation-delay:.2s}#bootLoad i:nth-child(3){animation-delay:.4s}</style>'
         '<b>Loading<i>.</i><i>.</i><i>.</i></b></div>')
assert src.count('<body>') == 1; src = src.replace('<body>', '<body>' + _BOOT, 1)
# 274단계: 사천성(Word Connect)은 모든 언어의 게임 목록·복습·퀘스트에서 뺌 (공부는 안 되고 코인만 벌림). 화면 코드는 남겨 둠 (제목 찾기용)
rep("{ id: 'connect', name: 'Word Connect',", "{ id: 'connect', off: true, name: 'Word Connect',")
rep("GAMES.map((g) => GameArt.card(", "GAMES.filter((g) => !g.off).map((g) => GameArt.card(")
src = src.replace("GAMES.filter((g) => GAMES_ZH.includes(g.id)", "GAMES.filter((g) => !g.off && GAMES_ZH.includes(g.id)").replace("GAMES.filter((g) => ZV.GAMES_ZH.includes(g.id)", "GAMES.filter((g) => !g.off && ZV.GAMES_ZH.includes(g.id)")
rep("GAMES.filter((g) => g.id !== 'merge' && g.id !== 'rain')", "GAMES.filter((g) => !g.off && g.id !== 'merge' && g.id !== 'rain')", 2)
rep("ko: { back: () => Shell.go(VocabBooks), games: () => GAMES },", "ko: { back: () => Shell.go(VocabBooks), games: () => GAMES.filter((g) => !g.off) },")
rep("      ['connect', 'finish Word Connect', 'Word Connect', 1, 'done', 'connect'],\n", "")
rep("      ['connect', 'Play Word Connect', 'Word Connect', 1, 'done'],\n", "")
rep("""        + HUB.gameCard('connect', { disabled: !has, desc: has ? '' : 'No words available yet.', attrs: 'data-act="connect"' })\n""", "")      # 274단계: 한글 단원·총복습에서도 뺌
rep(""" + HUB.gameCard('connect', { attrs: 'data-game="connect"' })""", "")
# 275단계: 자모 게임 — 음절 칸에 처음부터 보이던 첫 자음(정답 일부)을 없앰. 칸은 비어 있고 초성·중성·종성을 모두 끌어 넣음
rep("const syllables = Array.from(w.ko).map((s) => { const d = decompose(s); return { s, init: d.cho, add: [d.jung].concat(d.jong ? [d.jong] : []) }; });",
    "const syllables = Array.from(w.ko).map((s) => { const d = decompose(s); return { s, init: '', add: [d.cho, d.jung].concat(d.jong ? [d.jong] : []) }; });")
rep("g.textContent = got[0] ? compose([b.parts[0], got[0]].concat(got[1] ? [got[1]] : [])) : [b.parts[0]].concat(got.filter(Boolean)).join(''); }",
    "g.textContent = !b.parts[0] ? (got[0] && got[1] ? compose([got[0], got[1]].concat(got[2] ? [got[2]] : [])) : got.filter(Boolean).join('')) : got[0] ? compose([b.parts[0], got[0]].concat(got[1] ? [got[1]] : [])) : [b.parts[0]].concat(got.filter(Boolean)).join(''); }")
rep("Review.miss(rvWord('merge', S.word, compose(b.parts.concat(tile.ch)) || tile.ch));", "Review.miss(rvWord('merge', S.word, compose(b.parts.filter(Boolean).concat(tile.ch)) || tile.ch));")
# 276단계: 자모 게임 시간 = 6초 + 자모 하나에 1.5초 (긴 단어도 2코인 받을 수 있게)
rep("PS = Attempt.make({ app: 'snu', game: 'merge', cid: topic.id + ':' + S.word.ko, kind: 'build', bar: prog.el, why: GAME_NAMES.merge });",
    "PS = Attempt.make({ app: 'snu', game: 'merge', cid: topic.id + ':' + S.word.ko, kind: 'build', bar: prog.el, limitMs: 6000 + 1500 * S.word.syllables.reduce((n, y) => n + (y.init ? 1 : 0) + y.add.length, 0), why: GAME_NAMES.merge });")
rep("        wrap.appendChild(grid); GameArt.watch(grid); }", "        Duel.decorate(grid, tp); wrap.appendChild(grid); GameArt.watch(grid); }")      # 298단계: 친구 대전 단추 (Jamo · Picture · Meaning 카드)
open(B + 'index.html', 'w', encoding='utf-8').write(src)
s = src; i = s.index('<script>') + 8; j = s.index('</script>')
open(B + 'app.js', 'w', encoding='utf-8').write(s[i:j])
print('ok', len(src) // 1024, 'KB')
