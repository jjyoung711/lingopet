"""Turn the stand-alone 'Learn to Read 한글' app into a module that runs inside the integrated app.
   - its CSS goes into a shadow root (no clashes with the vocabulary app's styles)
   - its header is replaced by the common header (title / back / tools go through HUB)
   - its storage goes to the shared user record (HUB.kv)
   Content, units, order, pictures and audio are untouched."""
import re, json
SRC = open('/home/claude/hub/build/hangul_original.html', encoding='utf-8').read()
src = SRC

def cut(a, b):
    i = src.index(a) + len(a); j = src.index(b, i); return src[i:j]

css = cut('<style>', '</style>')
js = cut('<script>\n', '\n</script>')
fonts = re.search(r'<link rel="stylesheet" href="(https://fonts.googleapis.com/[^"]+)">', SRC).group(1)
# 124단계: Gochi Hand 글꼴은 더 안 받음 (Also는 122단계부터 손으로 그린 선)

# ───────── CSS: :root/html/body → :host, document classes → :host(.x) ─────────
def css_fix(c):
    c = c.replace('  --app-h:100vh;\n', '')
    c = re.sub(r'(?m)^:root\{', ':host{', c)
    c = re.sub(r'(?m)^html,body,\.app\{', ':host,.app{', c)
    c = re.sub(r'(?m)^html,body\{', ':host{', c)
    c = re.sub(r'(?m)^html\{', ':host{', c)
    c = c.replace('html.is-listening ', ':host(.is-listening) ')
    c = c.replace('.kb-open ', ':host(.kb-open) ')
    return c
css = css_fix(css)
assert ':root' not in css and 'html' not in re.sub(r'/\*.*?\*/', '', css, flags=re.S).replace('-html', ''), 'leftover html/:root selectors'
css += """
/* ── inside the integrated app: the common header is used, this box fills the screen area ── */
:host{display:block;height:100%;min-height:0;overflow:hidden;background:transparent}
.app{position:relative;top:auto;left:auto;right:auto;height:100%;max-width:none;margin:0;padding:0}
.app[data-screen="rain"]{max-width:none}
.top{display:none!important}
.subbar:empty{display:none}
.prog{flex-wrap:wrap;row-gap:5px;min-height:24px;align-content:flex-start}   /* 98단계: 시간 막대 자리를 늘 비워 둠 */
.q-timer{flex:1 1 100%;height:5px;border-radius:99px;background:#EEF1F3;overflow:hidden}
.q-timer i{display:block;height:100%;width:100%;border-radius:99px;background:#8CC6FA;transition:background .3s}
.q-timer.late i{background:#EE6A60}
.q-timer.off{visibility:hidden}
.q-timer-w{display:flex;align-items:center;gap:7px;flex:1 1 100%}
.q-timer-w .q-timer{flex:1;height:6px}
.q-timer-w .q-timer i{transition:none}
.q-timer-w.off{visibility:hidden}
.q-coin{flex:none;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font:900 11.5px/1 system-ui,sans-serif;color:#7A4E00;background:radial-gradient(circle at 35% 30%,#FFE58A,#F5B81C 62%,#D99410);box-shadow:inset 0 -1.5px #B9770A}
.q-coin[data-n="0"]{color:#8A939B;background:#E3E7EA;box-shadow:inset 0 -1.5px #C7CDD2}
.q-coin.drop{animation:qcoin .45s ease}
@keyframes qcoin{0%{transform:scale(1)}35%{transform:scale(1.35) rotate(-10deg)}100%{transform:scale(1)}}
.toast{left:0;right:0;margin:0 auto;transform:none}
"""

# ───────── JS patches (each must match exactly once) ─────────
def rep(old, new, count=1):
    global js
    n = js.count(old)
    assert n == count, (n, old[:100])
    js = js.replace(old, new)

rep("(() => {\n  'use strict';", "function bootHangul(HROOT, HOSTEL, HUB) {\n  'use strict';")
rep("  const $ = (id) => document.getElementById(id);", "  const $ = (id) => HROOT.getElementById(id);")
rep("      wireInput();\n", "      wireInput(); if (window.OSK) window.OSK.rain(E, 'ko');      // 218단계: 휴대폰 자판 대신 화면 자판\n")
rep("  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 무시 */ } } };",
    "  const store = HUB.kv;      // saved in the shared user record (account or guest demo)")
rep("    document.documentElement.classList.toggle('is-listening', on);", "    HOSTEL.classList.toggle('is-listening', on); HUB.listening(on);")
rep("      document.body.appendChild(el);\n    }\n    return { show, hide,", "      HROOT.appendChild(el);\n    }\n    return { show, hide,")
rep("      document.body.appendChild(el); sync();", "      HROOT.appendChild(el); sync();")
rep("  window.addEventListener('error', (e) => { if (/ResizeObserver|Script error/.test(String(e && e.message))) return; Toast.show('Something went wrong. Please try again.', '', 'Try Again', () => Shell.reload()); });\n", "")
rep("  window.addEventListener('unhandledrejection', () => Toast.show('Something went wrong. Please try again.', '', 'Try Again', () => Shell.reload()));\n", "")
rep("        L.on(document, 'pointerdown', (e) => { if (S.sel && !e.target.closest('.bw-tile') && !e.target.closest('.bw-slot')) deselect(); });",
    "        L.on(HROOT, 'pointerdown', (e) => { if (S.sel && !e.target.closest('.bw-tile') && !e.target.closest('.bw-slot')) deselect(); });")
rep("      L.on(document, 'pointerdown', (e) => { if (P.sel && !e.target.closest('.bw-tile') && !e.target.closest('.f6-drop')) deselect(); });",
    "      L.on(HROOT, 'pointerdown', (e) => { if (P.sel && !e.target.closest('.bw-tile') && !e.target.closest('.f6-drop')) deselect(); });")
rep("if (document.activeElement === E.input) E.input.blur();", "if (HROOT.activeElement === E.input) E.input.blur();")

# 160단계: Learn Sounds — 카드를 누르면(Play All 말고) 세어서 3번마다 +1코인 (같은 카드는 하루 3번까지, HUB.tapCoin)
rep("    async function play(s, el) {\n      S.run++;\n      root.querySelectorAll('.playing')", "    async function play(s, el) {\n      S.run++; try { if (HUB.tapCoin) HUB.tapCoin(u.id, s, 'Hangul · ' + u.title + ' Learn Sounds'); } catch (e) { /* 무시 */ }\n      root.querySelectorAll('.playing')")
# ───────── coins for scored Hangul games: one attempt per question (+1 first try in time, −1 wrong or too slow) ─────────
rep("  function speak(text) {     // learning targets only, always in Korean\n    lastSaid = text;",
    "  const audioBroken = () => Speech.blocked || ['none', 'nokorean'].includes(Speech.status());\n  const closeAtt = (S) => { if (!S) return; if (S.A) S.A.close(); if (S.att) Object.values(S.att).forEach((a) => a.close()); };\n  function speak(text) {     // learning targets only, always in Korean\n    HUB.claimVoice();\n    lastSaid = text;")
rep("function unmount() { S.run++; L.end(); }", "function unmount() { S.run++; L.end(); closeAtt(S); }", 6)
rep("    function unmount() { L.end(); }\n    function ask(i) {\n      S.i = i; S.tries = 0; S.done = false;\n      const q = S.qs[i], n = S.qs.length;",
    "    function unmount() { L.end(); closeAtt(S); }\n    function ask(i) {\n      S.i = i; S.tries = 0; S.done = false;\n      const q = S.qs[i], n = S.qs.length;\n      closeAtt(S); S.A = HUB.attempt({ game: 'hg-letter', cid: u.id + ':' + q.s, kind: 'choice', bar: root.querySelector('.prog') });")
rep("      L.later(() => speak(q.s), 420);", "      L.later(() => S.A.start(speak(q.s), audioBroken), 420);")
rep("        S.done = true;\n        if (S.tries === 0) S.correct++;", "        S.done = true; S.A.right();\n        if (S.tries === 0) S.correct++;")
rep("        S.tries++;\n        b.classList.remove('wrong');", "        S.tries++; S.A.wrong();\n        b.classList.remove('wrong');")
rep("Shell.go(Result, u, { act: 'letter',", "HUB.done('hg-letter'), Shell.go(Result, u, { act: 'letter',")
rep("    function unmount() { L.end(); }\n    function ask(i) {\n      S.i = i; S.pos = 0;", "    function unmount() { L.end(); closeAtt(S); }\n    function ask(i) {\n      S.i = i; S.pos = 0;")
rep("      const w = S.order[i], n = S.order.length, parts = sylls(w.ko);", "      const w = S.order[i], n = S.order.length, parts = sylls(w.ko);\n      closeAtt(S); S.A = HUB.attempt({ game: 'hg-word', cid: u.id + ':' + w.ko, kind: 'build', bar: root.querySelector('.prog') });")
rep("      L.later(() => speak(w.ko), 420);", "      L.later(() => S.A.start(speak(w.ko), audioBroken), 420);")
rep("        S.miss++;\n        b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');\n        fb.textContent = 'Try a different letter.';",
    "        S.miss++; S.A.wrong();\n        b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');\n        fb.textContent = 'Try a different letter.';")
rep("      S.done = true;\n      if (S.miss === 0) S.correct++;", "      S.done = true; S.A.right();\n      if (S.miss === 0) S.correct++;")
rep("Shell.go(Result, u, { act: 'word',", "HUB.done('hg-word'), Shell.go(Result, u, { act: 'word',")
# Build a Syllable (unit game) and Total Review Jamo Game share this code
rep("        const w = S.words[i], n = S.words.length, plan = planOf(u, w);", "        const w = S.words[i], n = S.words.length, plan = planOf(u, w);\n        closeAtt(S); S.A = HUB.attempt({ game: u.home ? 'hg-rv-build' : 'hg-build', cid: u.id + ':' + w.ko, kind: 'build', bar: root.querySelector('.prog') });")
rep("        L.later(() => sayWord(w.ko), 420);", "        L.later(() => S.A.start(sayWord(w.ko), audioBroken), 420);", 2)
rep("        S.misses++; Sound.error();", "        S.misses++; S.A.wrong(); Sound.error();")
rep("        S.locked = true; deselect();\n        const run = S.run, w = S.words[S.i];", "        S.locked = true; deselect(); S.A.right();\n        const run = S.run, w = S.words[S.i];")
rep("Shell.go(Result, u, { act: 'build',", "HUB.done(u.home ? 'hg-rv-build' : 'hg-build'), Shell.go(Result, u, { act: 'build',")
# Total Review: Syllable Game
rep("        S.sel = []; S.flying = 0; S.locked = false; S.miss = false; S.voice = Promise.resolve();", "        S.sel = []; S.flying = 0; S.locked = false; S.miss = false; S.voice = Promise.resolve();\n        closeAtt(S); S.A = HUB.attempt({ game: 'hg-syl', cid: 'review:' + w.ko, kind: 'build', bar: E.root.querySelector('.prog') });")
rep("      function unmount() { S.run++; L.end(); if (ro) ro.disconnect(); }", "      function unmount() { S.run++; L.end(); if (ro) ro.disconnect(); closeAtt(S); }")
rep("          if (!S.miss) S.clean++;\n          Sound.success();", "          S.A.right();\n          if (!S.miss) S.clean++;\n          Sound.success();")
rep("          S.miss = true;\n          S.slots.forEach((s) => s.classList.add('wrong'));", "          S.miss = true; S.A.wrong();\n          S.slots.forEach((s) => s.classList.add('wrong'));")
rep("Shell.go(Result, u, { act: 'syl',", "HUB.done('hg-syl'), Shell.go(Result, u, { act: 'syl',")
# Total Review: Word Rain — each falling word is one question; landing = too slow. Score shows words, not points.
rep("const sc = h('div', 'score rv-score', 'Score <b>0</b>');", "const sc = h('div', 'score rv-score', 'Words <b>0</b>');")
rep("            c.cx = lanes[i]; c.x = x; S.lastLane = i; S.cards.push(c);", "            c.cx = lanes[i]; c.x = x; S.lastLane = i; S.cards.push(c);\n            c.A = HUB.attempt({ game: 'hg-rain', cid: 'review:' + word.key, kind: 'rain', timer: false });")
rep("        c.state = 'landed'; c.at = S.t;\n        c.el.classList.add('landed');", "        c.state = 'landed'; c.at = S.t; if (c.A) c.A.slow();\n        c.el.classList.add('landed');")
rep("        c.y = yOf(c); c.state = 'hit'; c.at = S.t;", "        c.y = yOf(c); c.state = 'hit'; c.at = S.t; if (c.A) c.A.right();")
rep("        if (S.hits === CFG.doneAt) Progress.done(u.id, 'rain');\n        scoreEl.textContent = String(S.score);", "        if (S.hits === CFG.doneAt) { Progress.done(u.id, 'rain'); HUB.done('hg-rain'); }\n        scoreEl.textContent = String(S.hits);")
rep("        c.el.appendChild(h('span', 'plus', '+' + CFG.points));", "        c.el.appendChild(h('span', 'plus', '✓'));")
rep("        S.score = 0; S.hits = 0; scoreEl.textContent = '0';", "        S.cards.forEach((c) => c.A && c.A.close());\n        S.score = 0; S.hits = 0; scoreEl.textContent = '0';")
rep("        S.phase = 'gone'; Sound.setActive(true);", "        S.phase = 'gone'; Sound.setActive(true); S.cards.forEach((c) => c.A && c.A.close());")
# Final consonants: pieces can tell which one is held (the 12-second clock runs only while that piece is in your hand)
rep("        t.el.style.animation = 'none'; t.el.classList.add('lift'); Sound.pop();\n      }\n      function move(e, t) {\n        const d = P.drag;",
    "        t.el.style.animation = 'none'; t.el.classList.add('lift'); Sound.pop(); if (o.pick) o.pick(t);\n      }\n      function move(e, t) {\n        const d = P.drag;")
rep("      function select(t) { if (o.locked() || t.used || t.busy) return; if (P.sel === t) { deselect(); return; } deselect(); P.sel = t; t.el.classList.add('sel'); Sound.pop(); }",
    "      function select(t) { if (o.locked() || t.used || t.busy) return; if (P.sel === t) { deselect(); return; } deselect(); P.sel = t; t.el.classList.add('sel'); Sound.pop(); if (o.pick) o.pick(t); }")
rep("      return { set, tap, layout, deselect, get tiles() { return P.tiles; }, get sel() { return P.sel; } };",
    "      return { set, tap, layout, deselect, holding: (ch) => !!((P.drag && P.drag.t.ch === ch) || (P.sel && P.sel.ch === ch)), get tiles() { return P.tiles; }, get sel() { return P.sel; } };")
rep("          judge: (ch, tg) => ITEMS.find((x) => x.l === ch).g === tg.g,", "          judge: (ch, tg) => ITEMS.find((x) => x.l === ch).g === tg.g,\n          pick: (t) => { const a = S.att && S.att[t.ch]; if (a) a.start(true); },")
rep("            if (S.first[t.ch] === undefined) S.first[t.ch] = true;", "            if (S.first[t.ch] === undefined) S.first[t.ch] = true;\n            if (S.att[t.ch]) S.att[t.ch].right();")
rep("          wrong: (t, tg) => { S.first[t.ch] = false;", "          wrong: (t, tg) => { if (S.att[t.ch]) S.att[t.ch].wrong(); S.first[t.ch] = false;")
rep("        P.set(S.rounds[r].map((x) => x.l));", "        P.set(S.rounds[r].map((x) => x.l));\n        closeAtt(S); S.att = {}; S.rounds[r].forEach((x) => { S.att[x.l] = HUB.attempt({ game: 'hg-f6-sort', cid: 'f6:' + x.l, kind: 'choice', paused: () => !P.holding(x.l) }); });")
rep("        after(u, 'sort',", "        HUB.done('hg-f6-sort'); after(u, 'sort',")
rep("        S.run++; S.i = i; S.sel = null; S.state = 'pick';", "        S.run++; S.i = i; S.sel = null; S.state = 'pick';\n        closeAtt(S); S.A = HUB.attempt({ game: 'hg-f6-listen', cid: 'f6:' + S.qs[i].x.l, kind: 'choice', bar: E.root.querySelector('.prog') });")
rep("        L.later(() => sayEx(q.x), 420);", "        L.later(() => S.A.start(sayEx(q.x), audioBroken), 420);")
rep("          S.state = 'done';\n          if (!q.miss) S.right++;", "          S.state = 'done'; S.A.right();\n          if (!q.miss) S.right++;")
rep("          S.state = 'wrong';\n          if (!q.miss)", "          S.state = 'wrong'; S.A.wrong();\n          if (!q.miss)")
rep("        after(u, 'listen',", "        HUB.done('hg-f6-listen'); after(u, 'listen',")
rep("        S.run++; S.i = i; S.locked = false; S.miss = false;", "        S.run++; S.i = i; S.locked = false; S.miss = false;\n        closeAtt(S); S.A = HUB.attempt({ game: 'hg-f6-read', cid: 'f6:' + S.list[i].l, kind: 'build', bar: E.root.querySelector('.prog') });")
rep("        P.set(shuffle([x.l].concat(others(x))));", "        P.set(shuffle([x.l].concat(others(x))));\n        S.A.start(L.wait(400).then(() => true));")
rep("          wrong: () => { if (!S.miss) { S.miss = true;", "          wrong: () => { S.A.wrong(); if (!S.miss) { S.miss = true;")
rep("        b.done = true;\n        if (!S.miss) S.right++;", "        b.done = true; S.A.right();\n        if (!S.miss) S.right++;")
rep("        after(u, 'bread',", "        HUB.done('hg-f6-read'); after(u, 'bread',")

rep("    function say(text, lang) {\n", "    function say(text, lang) {\n      HUB.claimVoice();\n")
rep("  document.addEventListener('visibilitychange', () => { if (document.hidden) { Speech.stop(); Sound.setActive(false); } else Sound.setActive(true); });",
    "  document.addEventListener('visibilitychange', () => { if (document.hidden) { Speech.stop(); Sound.setActive(false); } else if (HUB.active()) Sound.setActive(true); });")
# Shell: title / back / tools go to the common header
old_shell = js[js.index("  const Shell = (() => {"):js.index("  /* ═════════ Learn to Read 한글: units, activities, and screens")]
new_shell = """  const Shell = (() => {
    let backFn = null, current = null, currentArgs = [], last = null;
    return {
      go(screen, ...args) {
        if (current && current.unmount) current.unmount();
        Speech.stop(); Toast.hide();
        HUB.tools([]); $('subbar').replaceChildren(); $('flyLayer').replaceChildren();
        view.replaceChildren(); view.className = 'view';
        app.dataset.screen = screen.id;
        current = screen; currentArgs = args;
        HUB.screen(screen.id);
        screen.mount(view, ...args);
        view.scrollTop = 0;          // a new screen always starts at the top
        void view.offsetWidth;
        view.classList.add('enter');
        setTimeout(() => view.classList.remove('enter'), 460);
      },
      reload() { if (current) this.go(current, ...currentArgs); },
      title(t) { HUB.title(t || 'Hangul'); },
      back(fn) { backFn = fn; HUB.back(fn); },
      tools(...nodes) { HUB.tools(nodes); },
      sub(node) { $('subbar').replaceChildren(...(node ? [node] : [])); },
      resume(fallback) { const l = last; last = null; if (l) this.go(l[0], ...l[1]); else this.go(fallback); },
      leave() { if (current && current.unmount) current.unmount(); if (current) last = [current, currentArgs]; current = null; Speech.stop(); Toast.hide(); $('flyLayer').replaceChildren(); view.replaceChildren(); },
      get current() { return current; },
    };
  })();


"""
js = js.replace(old_shell, new_shell)
# Unit list = the Hangul table of contents; its back arrow returns to the app's Home
rep("      Shell.title(''); Shell.back(() => Shell.go(Cover)); Sound.song('calm');\n      v.classList.add('scroll');\n      const wrap = h('section', 'list', '<h2 class=\"h-title\">Choose a Unit</h2>');",
    "      Shell.title('Hangul'); Shell.back(() => HUB.exit()); Sound.song('calm');\n      v.classList.add('scroll');\n      const wrap = h('section', 'list', '<h2 class=\"h-title\">Choose a Unit</h2>');")

# ═════════ 2026-11: 목차만 보이는 단원 화면 · 듣기 보기 제한(ㅐ/ㅔ, ㅙ/ㅞ/ㅚ) · 범위별 Word Connect ═════════
def cut_js(a, b, new):
    global js
    i = js.index(a); j = js.index(b, i); js = js[:i] + new + js[j:]
# ── 단원 고르기: 왼쪽 번호·아이콘 + 제목 + 화살표만 (설명·상태 문구 없음, Introduction도 같은 밝은 카드) ──
cut_js("      const is = Intro.status();\n      const ic = h('button', 'card intro-card',", "      ic.addEventListener('click', () => Shell.go(Intro.Home));",
"""      const ic = h('button', 'card unit u-intro', `<span class="u-num u-play" aria-hidden="true">${PLAY}</span><span class="tx"><b>Introduction to Hangeul</b></span><span class="go-ic" aria-hidden="true">${CHEV_R}</span>`);
      ic.type = 'button';
      ic.setAttribute('aria-label', 'Introduction to Hangeul');
""")
rep("""        const s = Progress.unit(u.id);
        const c = h('button', 'card unit', `<span class="u-num">${u.n}</span><span class="tx"><b>${u.title}</b><span class="u-desc">${u.desc}</span>${status(s)}</span><span class="go-ic" aria-hidden="true">${CHEV_R}</span>`);""",
    """        const c = h('button', 'card unit', `<span class="u-num">${u.n}</span><span class="tx"><b>${u.title}</b></span><span class="go-ic" aria-hidden="true">${CHEV_R}</span>`);""")
rep("""        c.setAttribute('aria-label', `Unit ${u.n}: ${u.title}. ${u.desc} ${STATUS[s]}.`);""", """        c.setAttribute('aria-label', `Unit ${u.n}: ${u.title}`);""")
cut_js("      const rs = Review.status();\n      const rc = h('button', 'card unit rv-card',", "      rc.addEventListener('click', () => Shell.go(Review.Home));",
"""      const rc = h('button', 'card unit rv-card', `<span class="u-num rv-ic" aria-hidden="true">${REVIEW_IC}</span><span class="tx"><b>Total Review</b></span><span class="go-ic" aria-hidden="true">${CHEV_R}</span>`);
      rc.type = 'button'; rc.style.setProperty('--i', UNITS.length);
      rc.setAttribute('aria-label', 'Total Review');
""")
css += """
/* 단원 고르기: 제목만 있는 낮은 카드 (긴 제목은 두 줄까지) */
.card.unit{min-height:62px;padding-top:10px;padding-bottom:10px}
.card.unit .tx{justify-content:center}
.card.unit .tx b{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;white-space:normal}
.u-num.u-play svg{width:20px;height:20px}
"""
# ── 듣고 고르는 문제: 소리가 같은 묶음은 한 문제에 하나만 ──
rep("  const BASIC_V = 'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'.split(''), BASIC_C = 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅎ'.split('');",
"""  /* 듣고 고르는 문제에서 소리로 구별하기 어려운 묶음: ㅐ/ㅔ, ㅙ/ㅞ/ㅚ → 한 문제에 한 묶음에서 하나만.
     자모뿐 아니라 초성·받침이 같고 그 모음만 다른 음절·단어(개/게, 돼/되/뒈)도 같은 소리로 봄.
     글자를 보고 익히는 활동(Learn Sounds · Write · Word Cards)과 낱말·글자 자료는 그대로 둠 */
  const SAME_SOUND = [['ㅐ', 'ㅔ'], ['ㅙ', 'ㅞ', 'ㅚ']];
  function soundKey(x) {
    return [...String(x)].map((ch) => {
      const d = decompose(ch), j = d ? d.jung : ch, g = SAME_SOUND.find((s) => s.includes(j));
      return (d ? d.cho : '') + (g ? g[0] : j) + (d && d.jong ? d.jong : '');
    }).join('');
  }
  /* 공통 검증: 정답(keep)과, 또는 보기끼리 소리가 겹치면 뺌. 보기가 모자라도 겹치는 보기를 다시 넣지 않음 */
  function listenSafe(extra, keep) {
    const keys = new Set((keep || []).map(soundKey)), out = [];
    for (const x of extra) { const k = soundKey(x); if (keys.has(k)) continue; keys.add(k); out.push(x); }
    return out;
  }
  const BASIC_V = 'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'.split(''), BASIC_C = 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅎ'.split('');""")
rep("""    if (u.kind === 'final') return shuffle([item.s].concat(finAlts(item.s, 3))).map((s) => ({ l: s, s }));
    const pool = soundItems(u).map((x) => x.l).filter((l) => l !== item.l);""",
"""    if (u.kind === 'final') return shuffle([item.s].concat(listenSafe(finAlts(item.s, 3), [item.s]))).map((s) => ({ l: s, s }));
    const pool = listenSafe(shuffle(soundItems(u).map((x) => x.l).filter((l) => l !== item.l)), [item.l]);   // 정답·다른 보기와 소리가 같은 글자는 뺌""")
rep("""    return shuffle([item.l].concat(pick)).map((l) => ({ l, s: soundOf(l) }));""", """    return shuffle([item.l].concat(listenSafe(pick, [item.l]))).map((l) => ({ l, s: soundOf(l) }));""")
_i = js.index("  function decoysFor(u, word) {"); _j = js.index("\n  }\n", _i)
_f = js[_i:_j]
assert _f.count("out.length < 2") == 3 and _f.count("out.length >= 2") == 1 and _f.count("return out;") == 1 and _f.count("return out.slice(0, 2);") == 1, 'decoysFor changed'
_f = _f.replace("out.length < 2", "out.length < 8").replace("out.length >= 2", "out.length >= 8").replace("return out;", "return listenSafe(out, have).slice(0, 2);").replace("return out.slice(0, 2);", "return listenSafe(out, have).slice(0, 2);")
js = js[:_i] + _f + js[_j:]
_i = js.index("    function planOf(u, w) {"); _j = js.index("      return { sy, toks, decoys };", _i)
_f = js[_i:_j]; assert _f.count("decoys.length < 2") == 2
js = js[:_i] + _f.replace("decoys.length < 2", "decoys.length < 8") + "      return { sy, toks, decoys: listenSafe(decoys, need).slice(0, 2) };" + js[_j + len("      return { sy, toks, decoys };"):]
rep("""        const decoys = related.slice(0, 1);
        for (const c of shuffle(all.slice())) { if (decoys.length >= DECOYS) break; if (!decoys.includes(c)) decoys.push(c); }
        return shuffle(ans.concat(decoys));""",
"""        const decoys = listenSafe(related.slice(0, 1).concat(shuffle(all.slice())), ans).slice(0, DECOYS);   // 정답 블록과 소리가 같은 블록(개/게)은 넣지 않음
        return shuffle(ans.concat(decoys));""")
# ── Word Connect: 각 단원과 Total Review의 고른 범위에서, 그 범위에 등록된 단어만 ──
rep("""  const actsFor = (u) => (u && u.kind === 'final' ? FIN_ACTS : ACTS);""",
"""  const actsFor = (u) => (u && u.kind === 'final' ? FIN_ACTS : ACTS);
  const CONNECT_IC = IC('<rect x="3.5" y="4.5" width="7.5" height="10" rx="2"/><rect x="13" y="9.5" width="7.5" height="10" rx="2"/><path d="M7.2 14.5V17a2 2 0 0 0 2 2H13"/>');
  const connectWords = (ws) => (ws || []).map((w) => ({ ko: w.ko, en: w.en, pic: artHTML(w.art) }));""")
rep("""<p class="h-sub">Go in order, from 1 to ${actsFor(u).length}.</p>""", """<p class="h-sub">Go in order, from 1 to ${actsFor(u).length + 1}.</p>""")
rep("""        wrap.querySelector('.act-list').appendChild(c);
      });
      v.appendChild(wrap);""",
"""        wrap.querySelector('.act-list').appendChild(c);
      });
      { const n = actsFor(u).length + 1, has = (u.words || []).length > 0;
        const c = h('button', 'card act step', `<span class="a-n">${n}</span><span class="a-ic">${CONNECT_IC}</span><span class="tx"><b>Word Connect</b><span class="u-desc">${has ? 'Find two cards with the same word.' : 'No words available yet.'}</span></span><span class="go-ic" aria-hidden="true">${CHEV_R}</span>`);
        c.type = 'button'; c.dataset.act = 'connect'; c.disabled = !has; c.style.setProperty('--i', n - 1);
        c.setAttribute('aria-label', `Step ${n}: Word Connect. ${has ? 'Find two cards with the same word.' : 'No words available yet.'}`);
        c.addEventListener('click', () => { if (has) HUB.connect({ id: u.id, title: u.title, words: connectWords(u.words) }); });
        wrap.querySelector('.act-list').appendChild(c); }
      v.appendChild(wrap);""")
rep("""          list.appendChild(c);
        });
        function paint() {""",
"""          list.appendChild(c);
        });
        { const c = h('button', 'card act step', `<span class="a-n">${GAMES.length + 1}</span><span class="a-ic">${CONNECT_IC}</span><span class="tx"><b>Word Connect</b><span class="u-desc rv-wc"></span></span><span class="go-ic" aria-hidden="true">${CHEV_R}</span>`);
          c.type = 'button'; c.dataset.game = 'connect'; c.style.setProperty('--i', GAMES.length);
          c.addEventListener('click', () => { const ws = wordsOf(); if (ws.length) HUB.connect({ id: 'review-' + pick, title: 'Total Review' + (pick === 'all' ? '' : ' ' + pick), words: connectWords(ws) }); });
          list.appendChild(c); }
        function paint() {""")
rep("""          wrap.querySelector('.rv-n').textContent = '(' + ws.length + ')';""",
"""          wrap.querySelector('.rv-n').textContent = '(' + ws.length + ')';
          { const wc = list.querySelector('[data-game="connect"]'); wc.disabled = !ws.length; wc.querySelector('.rv-wc').textContent = ws.length ? 'Find two cards with the same word.' : 'No words available yet.'; }""")

# ═════════ 2026-11-25: 한 판의 문제 = 단어(글자) 수 + 약 30%, 순서와 단어별 횟수는 매번 무작위 (어휘 게임과 같은 규칙: HUB.deck) ═════════
rep("S = { qs: shuffle(soundItems(u)).slice(0, 10), i: 0, correct: 0, tries: 0, done: false };", "S = { qs: HUB.deck(soundItems(u), 10), i: 0, correct: 0, tries: 0, done: false };")          # Letter Game
rep("S = { order: shuffle(u.words.slice()), i: 0, correct: 0, pos: 0, miss: 0, done: false };", "S = { order: HUB.deck(u.words), i: 0, correct: 0, pos: 0, miss: 0, done: false };")          # Word Game
rep("S = { words: shuffle(u.words.slice()).slice(0, 12), i: 0,", "S = { words: HUB.deck(u.words, 12), i: 0,")                                # Build a Syllable · Total Review Jamo Game
rep("S = { order: shuffle(u.words.slice()).slice(0, ROUND), idx: 0,", "S = { order: HUB.deck(u.words, ROUND), idx: 0,")                      # Total Review Syllable Game
rep("const qs = shuffle(ITEMS.slice()).map((x) => ({ x }));", "const qs = HUB.deck(ITEMS).map((x) => ({ x }));")                             # Final consonants: Listen
rep("S = { list: shuffle(ITEMS.slice()), i: 0,", "S = { list: HUB.deck(ITEMS), i: 0,")                                                      # Final consonants: Build & Read
# Total Review Word Rain: 끝이 있는 한 판 (문제 묶음을 다 풀면 결과 화면). 틀린 철자 = 가장 비슷한 단어의 오답 (−1 코인)
rep("""        for (let pass = 0; pass < 2; pass++) {
          const i = S.deck.findIndex((w) => !onScreen.has(w.key));
          if (i >= 0) return S.deck.splice(i, 1)[0];
          if (S.deck.length < words.length) S.deck.push(...shuffle(words.slice()));
        }
        return null;
      }""", """        const i = S.deck.findIndex((w) => !onScreen.has(w.key));     // 이 판의 문제 묶음에서만 (다 쓰면 더 내지 않음)
        return i >= 0 ? S.deck.splice(i, 1)[0] : null;
      }
      function resolved() {       // 맞히거나 바닥에 닿으면 그 문제는 끝. 묶음을 다 풀면 결과 화면
        S.out++; scoreEl.nextElementSibling.textContent = ' · ' + S.out + '/' + S.total;
        if (S.out >= S.total && !S.ending) { S.ending = true; L.later(() => { if (S.phase === 'gone') return; S.phase = 'done'; voiceTok++; if (HROOT.activeElement === E.input) E.input.blur(); HUB.done('hg-rain'); Shell.go(Result, u, { act: 'rain', correct: S.clean, total: S.total, again: RainGame, back: Home, backLabel: 'Choose a Game' }); }, 2600); }
      }
      function wrongTyped(val) {  // 틀린 철자: 떨어지는 단어 가운데 가장 비슷한 단어의 오답 (문제당 한 번만 −1)
        if (S.cards.some((o) => o.state !== 'fall' && o.word.key === val)) return;      // 방금 바닥에 닿았거나 이미 맞힌 단어를 한발 늦게 친 것: 또 깎지 않음
        const fall = S.cards.filter((o) => o.state === 'fall').sort((a, b) => b.p - a.p);
        const c = fall[HUB.nearest(val, fall.map((o) => o.word.key))];
        Sound.error();
        if (!c) return;
        c.miss = true;
        c.el.classList.remove('nope'); void c.el.offsetWidth; c.el.classList.add('nope');
        if (c.A) c.A.wrong();
      }""")
rep("S.deck = shuffle(words.slice()); S.lastLane = -1;", "S.deck = HUB.deck(words, 12); S.total = S.deck.length; S.out = 0; S.clean = 0; S.ending = false; scoreEl.nextElementSibling.textContent = ' · 0/' + S.total; S.lastLane = -1;")
rep("const sc = h('div', 'score rv-score', 'Words <b>0</b>');", "const sc = h('div', 'score rv-score', 'Words <b>0</b><small></small>');")
rep("        else feedback('wrong', 360);", "        else { feedback('wrong', 360); wrongTyped(val); E.input.value = ''; }")
rep("        if (S.hits === CFG.doneAt) { Progress.done(u.id, 'rain'); HUB.done('hg-rain'); }\n", "        if (!c.miss) S.clean++;       // 결과 화면의 correct = 철자를 틀리지 않고 제때 친 단어\n        resolved();\n")
rep("c.state = 'landed'; c.at = S.t; if (c.A) c.A.slow();", "c.state = 'landed'; c.at = S.t; if (c.A) c.A.miss(); resolved();")      # 74단계: 바닥에 닿으면 늘 −1
rep("        if (S.t >= S.nextSpawn) {\n          if (spawn()) { S.nextSpawn = S.t + CFG.spawnEvery; Sound.tick(); }", "        if (!S.ending && S.t >= S.nextSpawn) {\n          if (spawn()) { S.nextSpawn = S.t + CFG.spawnEvery; Sound.tick(); }")
css += """
.rv-score small{font:800 13px/1 var(--font-ui,inherit);color:var(--muted,#8A94A0)}
.rn-word.nope .rn-card{animation:rn-nope .42s ease}
@keyframes rn-nope{0%,100%{translate:0;box-shadow:0 0 0 0 rgba(238,106,96,0)}20%{translate:-6px;box-shadow:0 0 0 3px #EE6A60}60%{translate:6px;box-shadow:0 0 0 3px #EE6A60}}
"""

# ═════════ 2026-11-25 (2): 듣기 보기 — 같은 글자·같은 소리 묶음은 한 세트에 하나만 (ㅐ/ㅔ · ㅒ/ㅖ · ㅙ/ㅞ/ㅚ), 채점 전 검증 ═════════
rep("  const SAME_SOUND = [['ㅐ', 'ㅔ'], ['ㅙ', 'ㅞ', 'ㅚ']];", "  const SAME_SOUND = [['ㅐ', 'ㅔ'], ['ㅒ', 'ㅖ'], ['ㅙ', 'ㅞ', 'ㅚ']];      // 얘/예도 소리만으로는 고르기 어려움")
cut_js("  function choicesFor(u, item) {", "  function decoysFor(u, word) {", """  /* 듣기 보기 한 세트: 정답 1 + 다른 소리 3.
     · 정답을 먼저 확보 → 비슷한 소리(최대 2) → 같은 단원의 다른 글자 → 그래도 모자라면 다른 소리의 기본 글자
     · 보이는 글자(NFC, 앞뒤 공백 정리)가 같거나 소리 묶음이 같은 보기는 넣지 않음 (같은 것을 복제해 채우지 않음)
     · 섞은 뒤 다시 검사: 정답이 정확히 하나, 글자·소리 중복 없음. 아니면 null (무효 문항 → 부르는 쪽이 채점·코인 없이 바꿈) */
  const showKey = (t) => String(t == null ? '' : t).normalize('NFC').trim();
  function choiceSetOk(set, answer) {
    if (!set || set.length < 2) return false;
    const texts = set.map((c) => showKey(c.s)), keys = texts.map(soundKey), a = showKey(answer);
    return texts.every(Boolean) && new Set(texts).size === set.length && new Set(keys).size === set.length && texts.filter((t) => t === a).length === 1;
  }
  function choicesFor(u, item) {
    const fin = u.kind === 'final', mk = (l) => (fin ? { l, s: l } : { l, s: soundOf(l) });
    const ans = mk(fin ? item.s : item.l);
    let cands;
    if (fin) cands = finAlts(item.s, 6);
    else {
      const pool = shuffle(soundItems(u).map((x) => x.l).filter((l) => l !== item.l));
      const near = shuffle(((JUNG.includes(item.l) ? CONFUSE_V : CONFUSE_C)[item.l] || []).filter((l) => pool.includes(l))).slice(0, 2);
      cands = near.concat(pool, shuffle((JUNG.includes(item.l) ? BASIC_V : BASIC_C).filter((l) => l !== item.l)));
    }
    const out = [ans], texts = new Set([showKey(ans.s)]), keys = new Set([soundKey(showKey(ans.s))]);
    for (const l of cands) {
      if (out.length >= 4) break;
      const c = mk(l), t = showKey(c.s), k = soundKey(t);
      if (!t || texts.has(t) || keys.has(k)) continue;
      texts.add(t); keys.add(k); out.push(c);
    }
    const set = shuffle(out);
    return choiceSetOk(set, ans.s) ? set : null;
  }
""")
rep("""      const q = S.qs[i], n = S.qs.length;
      closeAtt(S); S.A = HUB.attempt({ game: 'hg-letter',""", """      const q = S.qs[i];
      let set = null; for (let k = 0; k < 6 && !set; k++) set = choicesFor(u, q);
      if (!set) {                 // 무효 문항: 채점·코인·오답 기록 없이 빼고 다음 문제로
        S.qs.splice(i, 1);
        if (i < S.qs.length) { ask(i); return; }
        if (!S.qs.length) { Shell.go(Activities, u); return; }
        HUB.done('hg-letter'); Shell.go(Result, u, { act: 'letter', correct: S.correct, total: S.qs.length }); return;
      }
      const n = S.qs.length;
      closeAtt(S); S.A = HUB.attempt({ game: 'hg-letter',""")
rep("root.querySelector('.choices').replaceChildren(...choicesFor(u, q).map((c, k) => {", "root.querySelector('.choices').replaceChildren(...set.map((c, k) => {")

# ═════════ 2026-11-25 (3): 단원 화면 = 공부(긴 상자, 원래 순서) + 게임(정사각형 2열, 어휘와 같은 카드·아이콘) · 게임명 통일 · 자모 게임 모양 통일 · 음절 게임은 공통 끌어 놓기 게임 ═════════
css += open('/home/claude/hub/src/game_art.css', encoding='utf-8').read()
css += '\n/* 79단계: 한글 화면 바탕도 앱 전체와 같은 흰색 */\n.app{background:#fff}\n'
css += '/* 79단계: 단원·공부 줄 카드 = 앱 전체의 카드 모양 (테두리 2px + 아래 5px, 그림자 없음) */\n.card.unit,.card.act{border:2px solid var(--line,#E6E9EC);border-bottom-width:5px;box-shadow:none;border-radius:20px;background:#fff}\n.card.unit:active,.card.act:active{transform:translateY(2px);border-bottom-width:3px}\n'
css += '\n/* 79단계: 단원·공부 카드의 화살표 = 앱 전체와 같은 초록 동그라미 */\n.card.unit .go-ic,.card.act .go-ic{flex:none;width:34px;height:34px;border-radius:50%;background:var(--mint);color:#fff;display:grid;place-items:center;box-shadow:0 3px 0 var(--mint-deep)}\n.card.unit .go-ic svg,.card.act .go-ic svg{width:17px;height:17px}\n'
rep("{ id: 'word', name: 'Word Game', desc: 'Put blocks in order to make a word.',", "{ id: 'word', name: 'Picture Game', desc: 'Match the word with the picture.',")      # 25단계: 이름
rep("{ id: 'build', name: 'Build a Syllable', desc: 'Drag letters to build each word.',", "{ id: 'build', name: 'Jamo Game', desc: 'Drag letters together to build the word.',")
rep("{ id: 'cards', name: 'Word Cards', desc: 'Learn words with pictures.',", "{ id: 'cards', name: 'Learn Words', desc: 'Swipe word cards.',")      # 78단계: 넘기기 카드
cut_js("  const Activities = {", "  /* ───────── 1. Learn Sounds", """  /* 단원 화면: 위 = 공부(가로로 긴 상자, 원래 순서) · 아래 = 게임(정사각형 2열, 동작 아이콘). 진도 표시와 이동 경로는 그대로 */
  const STUDY_IDS = ['sounds', 'learn16', 'write', 'cards'];
  const GAME_KIND = { letter: 'letter', word: 'syllable', build: 'jamo', sort: 'sort', listen: 'listen', bread: 'bread' };
  const playSyllable = (u) => { Progress.start(u.id, 'word'); HUB.syllable({ id: u.id, title: u.title, words: connectWords(u.words), game: 'hg-word', cap: 12, decoys: (ko) => decoysFor(u, ko), done: () => Progress.done(u.id, 'word') }); };      // 79단계: 한 판 12문제
  const Activities = {
    id: 'acts',
    mount(v, u) {
      Shell.title(u.title); Shell.back(() => Shell.go(Units)); Sound.song('calm');
      v.classList.add('scroll');
      const acts = actsFor(u), study = acts.filter((a) => STUDY_IDS.includes(a.id)), games = acts.filter((a) => !STUDY_IDS.includes(a.id));
      const F = { learn16: Fin16.Learn, sort: Fin16.Sort, listen: Fin16.Listen, bread: Fin16.Read };
      const open = (a) => { if (a.id === 'word') { playSyllable(u); return; }
        if (a.id === 'cards') { Progress.start(u.id, 'cards'); HUB.swipe({ id: u.id, title: u.title, words: u.words.map((w) => ({ ko: w.ko, en: w.en, art: w.art, pic: artHTML(w.art) })), done: () => Progress.done(u.id, 'cards') }); return; }      /* 78단계: Learn Words = 어휘와 같은 넘기기 카드 */
        Shell.go(F[a.id] || (a.id === 'build' ? Build.Game : a.id === 'write' ? Write.Game : u.kind === 'final' && a.id === 'sounds' ? Finals.Lessons : SCREENS[a.id]), u); };
      const wrap = h('section', 'list', `<h2 class="h-title">Learn</h2><div class="act-list"></div><h2 class="g-h">Games</h2><div class="ggrid"></div>`);
      study.forEach((a, i) => {
        const s = Progress.get(u.id, a.id), desc = u.kind === 'final' && a.id === 'sounds' ? 'The 7 final sounds, with all 16 letters.' : a.desc;
        const c = h('button', 'card act step', `<span class="a-n">${i + 1}</span><span class="a-ic">${a.icon}</span><span class="tx"><b>${a.name}</b><span class="u-desc">${desc}</span>${status(s)}</span><span class="go-ic" aria-hidden="true">${CHEV_R}</span>`);
        c.dataset.act = a.id; c.type = 'button'; c.style.setProperty('--i', i);
        c.setAttribute('aria-label', `${a.name}. ${desc} ${STATUS[s]}.`);
        c.addEventListener('click', () => open(a));
        wrap.querySelector('.act-list').appendChild(c);
      });
      if (study.some((a) => a.id === 'cards') && (u.words || []).length) {      /* 231단계: Learn Words 바로 아래 Test Yourself (그림만 보고 떠올린 뒤 뒤집어 확인 · 진도와 따로) */
        const c = h('button', 'card act step ty-act', `<span class="a-n">${study.length + 1}</span><span class="a-ic">${HUB.tyIcon || ''}</span><span class="tx"><b>Test Yourself</b><span class="u-desc">Picture first. Tap to check.</span></span><span class="go-ic" aria-hidden="true">${CHEV_R}</span>`);
        c.type = 'button'; c.style.setProperty('--i', study.length); c.setAttribute('aria-label', 'Test Yourself');
        c.addEventListener('click', () => HUB.swipeTest({ id: u.id, title: u.title, words: u.words.map((w) => ({ ko: w.ko, en: w.en, art: w.art, pic: artHTML(w.art) })) }));
        wrap.querySelector('.act-list').appendChild(c);
      }
      const grid = wrap.querySelector('.ggrid'), has = (u.words || []).length > 0;
      grid.innerHTML = games.map((a) => HUB.gameCard(GAME_KIND[a.id], { status: Progress.get(u.id, a.id), attrs: `data-act="${a.id}"` })).join('')
        + HUB.gameCard('connect', { disabled: !has, desc: has ? '' : 'No words available yet.', attrs: 'data-act="connect"' });
      grid.querySelectorAll('.gcard').forEach((c) => c.addEventListener('click', () => {
        const id = c.dataset.act;
        if (id === 'connect') { if (has) HUB.connect({ id: u.id, title: u.title, words: connectWords(u.words) }); return; }
        open(acts.find((a) => a.id === id));
      }));
      v.appendChild(wrap); HUB.artWatch(grid);
    },
  };

""")
# Total Review: 게임 4개도 같은 정사각형 카드
cut_js("        GAMES.forEach((g, i) => {\n          const s = Progress.get('review', g.id);", "        function paint() {", """        list.className = 'ggrid';
        list.innerHTML = [['build', 'jamo'], ['syl', 'syllable'], ['rain', 'rain']].map(([id, kind]) => HUB.gameCard(kind, { status: Progress.get('review', id), attrs: `data-game="${id}"` })).join('') + HUB.gameCard('connect', { attrs: 'data-game="connect"' });
        list.querySelectorAll('.gcard').forEach((c) => c.addEventListener('click', () => {
          const id = c.dataset.game, ws = wordsOf(); if (!ws.length) return;
          if (id === 'connect') HUB.connect({ id: 'review-' + pick, title: 'Total Review' + (pick === 'all' ? '' : ' ' + pick), words: connectWords(ws) });
          else if (id === 'syl') { Progress.start('review', 'syl'); HUB.syllable({ id: 'review-' + pick, title: 'Total Review', words: connectWords(ws), game: 'hg-syl', cap: 12, backLabel: 'Choose a Game', done: () => Progress.done('review', 'syl'),
            decoys: (ko) => { const ans = hsylls(ko); return listenSafe(shuffle([...new Set(ws.flatMap((w) => hsylls(w.ko)))].filter((c) => !ans.includes(c))), ans).slice(0, 2); } }); }
          else Shell.go({ build: Build.Game, rain: RainGame }[id], unit());
        }));
        HUB.artWatch(list);
""")
rep("""          { const wc = list.querySelector('[data-game="connect"]'); wc.disabled = !ws.length; wc.querySelector('.rv-wc').textContent = ws.length ? 'Find two cards with the same word.' : 'No words available yet.'; }""",
    """          list.querySelectorAll('.gcard').forEach((c) => { c.disabled = !ws.length; });""")
# 자모 게임: 나무 블록 대신 일반 자모 글자 (어휘의 자모 게임과 같은 글꼴·굵기·색·선택/끌기 표시), 칸도 같은 흰 네모
rep("const el = h('div', 'bw-tile ' + (JUNG.includes(ch) ? 'v' : 'c'), shapeSVG(ch));", "const el = h('div', 'bw-tile ' + (JUNG.includes(ch) ? 'v' : 'c'), `<span class=\"g\" lang=\"ko\">${ch}</span>`);")
css += """
/* ── 자모 게임: 어휘의 자모 게임과 같은 모양 (일반 자모 글자 · 흰 네모 칸) ── */
.bw-tile{font:700 calc(var(--tile) * .8)/1 var(--font-ko);color:#26303A;cursor:grab;filter:none}
.bw-tile .g{display:block;pointer-events:none;animation:bw-bob 3.4s ease-in-out infinite}
.bw-tile.lift{color:var(--mint-deep);filter:none;cursor:grabbing}
.bw-tile.lift .g{animation:none;filter:drop-shadow(0 12px 10px rgba(23,80,64,.22))}
.bw-tile.sel{color:var(--mint-deep);filter:none}
.bw-tile.sel::after{content:"";position:absolute;left:50%;bottom:-2px;width:7px;height:7px;margin-left:-3.5px;border-radius:50%;background:var(--mint)}
@keyframes bw-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
.bw-blocks{gap:14px}
.bw-slot{border-radius:20px;background:#fff;border:2px solid var(--line-2);border-bottom-width:5px;transition:border-color .25s,background-color .25s,transform .2s,box-shadow .25s}
.bw-slot::after{display:none}
.bw-slot .gh,.bw-slot .cur{font:800 calc(var(--blk) * .5)/1 var(--font-ko)}
.bw-slot .gh{color:#EEF1F3}
.bw-slot.hot{border-color:var(--mint);background:var(--mint-soft);box-shadow:0 0 0 6px rgba(47,192,154,.14);transform:translateY(-2px)}
.bw-slot.hot .gh{color:#D5EFE6}
.bw-slot.done{border-color:var(--mint);background:var(--mint-soft)}
.bw-slot.done .cur,.bw-blocks.is-word .bw-slot .cur{color:var(--mint-deep)}
@media (prefers-reduced-motion:reduce){.bw-tile .g{animation:none}}
"""

# ═════════ 2026-11-25 (4): Word Cards — 단어는 한 번만. 음절을 누르면 그 음절, 단어 오른쪽 빈 곳(스피커)을 누르면 단어 전체 ═════════
cut_js("  const WordCards = (() => {", "  /* ───────── shared by both games ───────── */", """  /* Word Cards: 그림 하나 + 한글 단어 한 줄.
     · 단어의 음절(완성형 글자)을 누르면 그 음절만: 음절 녹음이 있으면 녹음, 없으면 그 음절의 기기 음성 (전체 음원을 잘라 쓰지 않음)
     · 단어 오른쪽의 빈 곳(뜻·스피커)을 누르면 단어 전체: 두 음절 이상은 기기 음성으로 단어를 통째로, 한 음절 단어는 녹음 (음절을 이어 붙이지 않음)
     · 새로 누르면 앞의 소리는 멈추고 마지막에 누른 것만. 재생 중인 음절(또는 단어 한 줄)만 살짝 강조 — 글자를 따로 복제하지 않음 */
  const WordCards = (() => {
    let L, u, S, root;
    const SPK2 = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6.5 9H3v6h3.5L11 19z" fill="currentColor"/><path d="M15.5 8.8a4.6 4.6 0 0 1 0 6.4"/></svg>';
    function mount(v, unit) {
      u = unit; L = Life(); Progress.start(u.id, 'cards');
      Shell.title(u.title); Shell.back(() => Shell.go(Activities, u)); Sound.song('calm');
      S = { order: u.words.slice(), i: 0, run: 0, moved: false };
      v.classList.add('scroll');
      v.innerHTML = `<section class="wc">${instr('Tap a syllable to hear it.')}
        <div class="wc-card">
          <button class="wc-pic" type="button"></button>
          <div class="wc-row"><span class="wc-syls" lang="ko"></span><button class="wc-all" type="button"><span class="wc-en"></span><span class="wc-spk">${SPK2}</span></button></div>
        </div>
        <div class="wc-nav"><button class="round" type="button" data-a="prev" aria-label="Previous">${CHEV_L}</button><span class="p-txt"></span><button class="round fill" type="button" data-a="next" aria-label="Next">${CHEV_R}</button><button class="cta slim" type="button" data-a="done" hidden>Done</button></div></section>`;
      root = v.firstElementChild;
      root.querySelector('.wc-all').addEventListener('click', () => { if (!S.moved) hearAll(); });
      root.querySelector('.wc-pic').addEventListener('click', () => { if (!S.moved) hearAll(); });
      root.querySelector('[data-a="prev"]').addEventListener('click', () => go(S.i - 1));
      root.querySelector('[data-a="next"]').addEventListener('click', () => go(S.i + 1));
      root.querySelector('[data-a="done"]').addEventListener('click', () => { Progress.done(u.id, 'cards'); Shell.go(Activities, u); });
      // swipe left / right on the card (a swipe is not a tap: it does not play a sound)
      const card = root.querySelector('.wc-card');
      let sx = null, sy = 0;
      card.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; S.moved = false; });
      card.addEventListener('pointermove', (e) => { if (sx != null && Math.hypot(e.clientX - sx, e.clientY - sy) > 12) S.moved = true; });
      card.addEventListener('pointerup', (e) => {
        if (sx == null) return;
        const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { S.moved = true; go(S.i + (dx < 0 ? 1 : -1)); }
        if (S.moved) L.later(() => { S.moved = false; }, 350);      // 넘기기 직후의 click만 무시 (그 뒤 키보드 조작은 정상)
      });
      card.addEventListener('pointercancel', () => { sx = null; S.moved = false; });
      go(0);
    }
    function unmount() { S.run++; L.end(); }
    const mark = (el, all) => { const box = root.querySelector('.wc-syls'); box.classList.toggle('all', !!all); box.querySelectorAll('.wc-syl').forEach((x) => x.classList.toggle('on', x === el)); };
    function hearAll() {         // 단어 전체 (한 줄 전체를 강조)
      const run = ++S.run, w = S.order[S.i];
      mark(null, true);
      Promise.all([L.guard(sayWord(w.ko)), L.wait(450)]).then(() => { if (run === S.run) mark(null, false); });
    }
    function hearPart(b) {        // 그 음절만
      const run = ++S.run;
      mark(b, false);
      Promise.all([L.guard(speak(b.dataset.s)), L.wait(350)]).then(() => { if (run === S.run) mark(null, false); });
    }
    function go(i) {
      if (i < 0 || i >= S.order.length) return;
      const dir = i >= S.i ? 1 : -1;
      S.run++; S.i = i; Speech.stop();
      const w = S.order[i], n = S.order.length;
      root.querySelector('.p-txt').textContent = `Card ${i + 1} of ${n}`;
      const pic = root.querySelector('.wc-pic');
      pic.innerHTML = artHTML(w.art); pic.setAttribute('aria-label', 'Listen: ' + w.ko);
      const box = root.querySelector('.wc-syls');
      box.classList.remove('all'); box.dataset.n = String(hsylls(w.ko).length);
      box.replaceChildren(...Array.from(String(w.ko).normalize('NFC')).map((ch) => {
        if (!/[\uAC00-\uD7A3]/.test(ch)) { const t = h('span', 'wc-gap', ch.trim() ? ch : ''); if (!ch.trim()) t.classList.add('sp'); return t; }     // 띄어쓰기·문장 부호는 누르는 글자가 아님
        const b = h('button', 'wc-syl', ch); b.type = 'button'; b.dataset.s = ch;
        b.setAttribute('aria-label', 'Listen: ' + ch);
        b.addEventListener('click', (e) => { e.stopPropagation(); if (!S.moved) hearPart(b); });      // 음절 누르기는 단어 전체 재생으로 번지지 않음
        return b;
      }));
      const all = root.querySelector('.wc-all');
      all.setAttribute('aria-label', 'Listen to the whole word: ' + w.ko);
      root.querySelector('.wc-en').textContent = '— ' + w.en;
      const card = root.querySelector('.wc-card');
      card.classList.remove('in-l', 'in-r'); void card.offsetWidth; card.classList.add(dir > 0 ? 'in-r' : 'in-l');
      const last = i >= n - 1;
      root.querySelector('[data-a="prev"]').disabled = i === 0;
      root.querySelector('[data-a="next"]').hidden = last;
      root.querySelector('[data-a="done"]').hidden = !last;
      if (last) Progress.done(u.id, 'cards');
    }
    return { id: 'cards', mount, unmount };
  })();

""")
css += """
/* ── Word Cards: 단어 한 줄 (음절마다 누름) + 오른쪽 빈 곳 = 단어 전체 ── */
.wc-row{display:flex;align-items:stretch;gap:6px;width:100%;min-height:64px;margin-top:2px}
.wc-syls{flex:none;display:flex;align-items:center;max-width:78%;font:700 clamp(30px,10.5vw,46px)/1.15 var(--font-ko);color:var(--ink);border-radius:14px;transition:background-color .2s}
.wc-syls[data-n="5"],.wc-syls[data-n="6"],.wc-syls[data-n="7"]{font-size:clamp(24px,8vw,38px)}
.wc-syl{position:relative;padding:4px 1px;margin:0;border:0;border-radius:10px;background:none;font:inherit;color:inherit;cursor:pointer;transition:background-color .15s,color .15s}
.wc-syl:first-child{padding-left:6px}.wc-syl:last-child{padding-right:6px}
.wc-syl:focus-visible{outline:3px solid rgba(47,192,154,.5);outline-offset:1px}
.wc-syl.on{background:var(--accent-soft,#E4F6EF);color:var(--accent-2,#128A6B)}
.wc-syls.all{background:var(--accent-soft,#E4F6EF)}.wc-syls.all .wc-syl{color:var(--accent-2,#128A6B)}
.wc-gap{padding:0 1px;color:var(--ink-2)}.wc-gap.sp{width:.28em}
.wc-all{flex:1 1 auto;min-width:56px;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 4px 0 6px;border:0;border-radius:14px;background:none;font:inherit;color:inherit;text-align:left;cursor:pointer}
.wc-all:focus-visible{outline:3px solid rgba(47,192,154,.5);outline-offset:1px}
.wc-all .wc-en{min-width:0;font:600 clamp(15px,4.6vw,19px)/1.2 var(--font-ui);color:var(--accent-2)}
.wc-spk{flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--bg);color:var(--ink-2)}
.wc-spk svg{width:18px;height:18px}
.wc-all:active .wc-spk{transform:scale(.94)}
"""

rep("    lastSaid = text;\n", "    lastSaid = text; if (window.__spoken) window.__spoken.push(text);      // 시험용: 무엇을 소리 내라고 했는지\n")
# (2026-11-25) 끝 화면 간소화: "Done!" + "N wrong out of M" 한 줄만 (긴 설명·반복 숫자 삭제)
_i = js.index('<h2>Great work!</h2><p class="res-sub">You finished this round.</p>'); _j = js.index('</p>', js.index('<p class="res-score">', _i)) + 4
js = js[:_i] + '<h2>Done!</h2><p class="res-score fin-sum">${Math.max(0, r.total - r.correct)} wrong out of ${r.total}</p>' + js[_j:]

# (2026-11-25) 전역 Audio Manager: 한글 모듈은 자기 소리 엔진·음성 재생기를 따로 두지 않음 (앱 전체에 AudioContext·배경음악·발음 대기열 하나)
_i = js.index("  /* ───────── 소리: 게임별 배경음악과 효과음 (Web Audio, 외부 음원 없음) ───────── */"); _j = js.index("  /* ───────── 음성: 한국어(ko-KR)와 영어(en-US)", _i)
js = js[:_i] + "  /* 소리: 호스트의 Sound 엔진을 그대로 씀 (배경음악·효과음·음량 설정 공통) */\n  const Sound = HUB.sound;\n\n" + js[_j:]
_i = js.index("    function say(text, lang) {", _j - 400 if False else js.index("  const Speech = (() => {")); _j = js.index("    function revive() {", _i)
js = js[:_i] + """    function say(text, lang, key, onstart) { return HUB.audio.say({ text, lang: lang === 'en' ? 'en' : 'ko', key, onstart }); }      // 전역 발음 대기열 (앞 소리를 끊지 않음) · 129단계: 실제로 소리가 난 때를 알려 줌
    function stop() { HUB.audio.voiceReset(); }
""" + js[_j:]
_n = js.count("get blocked() { return kick; }"); assert _n == 1, _n
js = js.replace("get blocked() { return kick; }", "get blocked() { return HUB.audio.voiceBlocked(); }")
_i = js.index("  /* ───────── Recorded syllables (Web Audio)"); _j = js.index("  const audioBroken = ", _i)
js = js[:_i] + """  /* 녹음된 소리(자모·음절·단어)도 전역 발음 대기열로: 녹음이 있으면 녹음, 없으면 기기 음성 */
  const Voice = { has: (t) => !!VOICE[t], play: (t, key) => HUB.audio.say({ text: t, lang: 'ko', rec: VOICE[t] || null, key }), stop() {}, ready: true };

""" + js[_j:]
_i = js.index("  function speak(text) {     // learning targets only, always in Korean"); _j = js.index("  const instr = (main, sub) =>", _i)
js = js[:_i] + """  function speak(text, key) {     // learning targets only, always in Korean. key = 이 요청을 구분하는 이름(문제·카드·타일)
    lastSaid = text; if (window.__spoken) window.__spoken.push(text);      // 시험용: 무엇을 소리 내라고 했는지
    setListening(1);
    return HUB.audio.say({ text, lang: 'ko', rec: VOICE[text] || null, key }).then((r) => {
      setListening(-1);
      if (r === false && audioBroken()) audioHelp();
      return r === true;
    });
  }

""" + js[_j:]
_i = js.index("  const firstTouch = () => { if (!Sound.unlocked) { Sound.unlock(); Speech.unlock(); } };"); _j = js.index("\n", js.index("  document.addEventListener('visibilitychange', () => { if (document.hidden) { Speech.stop(); Sound.setActive(false); }", _i)) + 1
js = js[:_i] + "  /* 첫 터치로 소리 풀기·백그라운드 처리는 호스트가 한 번만 함 */\n" + js[_j:]

# 같은 음절 블록이 여러 개여도 블록마다 다른 발음 요청으로 구분 (글자만 보고 합치지 않음)
for _old, _new in [("L.guard(speak(b.dataset.s)) : null));      // each block, as it is put in", "L.guard(speak(b.dataset.s, 'blk:' + vid(b))) : null));      // each block, as it is put in"),
                   ("L.guard(speak(b.s)) : null));", "L.guard(speak(b.s, 'blk:' + vid(b))) : null));"),
                   ("L.guard(speak(tile.ch)) : null));", "L.guard(speak(tile.ch, 'blk:' + vid(tile))) : null));")]:
    assert js.count(_old) == 1, (_old, js.count(_old)); js = js.replace(_old, _new)
_i = js.index("  function speak(text, key) {"); js = js[:_i] + "  let vidSeq = 0; const vid = (o) => (o ? (o._vid || (o._vid = ++vidSeq)) : 0);      // 타일·블록마다 고유 번호\n" + js[_i:]

# ── cheer overlay (stage 16): the Result screen waits until a cheer has passed; cheers come right after the answer's pronunciation; Word Rain stands still meanwhile ──
rep("    let backFn = null, current = null, currentArgs = [], last = null;\n    return {\n      go(screen, ...args) {", "    let backFn = null, current = null, currentArgs = [], last = null;\n    const CH = { hold: null, held: false };\n    return {\n      go(screen, ...args) {")
rep("      go(screen, ...args) {\n        if (current && current.unmount) current.unmount();\n        Speech.stop(); Toast.hide();",
    """      go(screen, ...args) {
        if (screen === Result && HUB.cheer.busy() && !CH.held) {      // last answer earned a cheer: let it pass, then the Done screen
          const me = CH.hold = {};
          HUB.cheer.settle().then(() => { if (CH.hold !== me) return; CH.hold = null; CH.held = true; try { Shell.go(screen, ...args); } finally { CH.held = false; } });
          return;
        }
        CH.hold = null;
        if (current && current.unmount) current.unmount();
        Speech.stop(); Toast.hide();""")
rep("      await L.guard(speak(w.ko));\n      await L.wait(900);\n      if (S.i !== i) return;",
    "      await L.guard(speak(w.ko));\n      const cg = HUB.cheer.gate();\n      await L.wait(900);\n      await L.guard(cg);\n      if (S.i !== i) return;")
rep("        if (run !== S.run) return;\n        await L.wait(1400); if (run !== S.run) return;",
    "        if (run !== S.run) return;\n        const cg = HUB.cheer.gate();\n        await L.wait(1400); await L.guard(cg); if (run !== S.run) return;")
rep("          await L.say(w.en, 'en'); if (run !== S.run) return;           // ② English\n          await L.wait(Math.max(900, 1900 - (performance.now() - shownAt))); if (run !== S.run) return;",
    "          await L.say(w.en, 'en'); if (run !== S.run) return;           // ② English\n          const cg = HUB.cheer.gate();\n          await L.wait(Math.max(900, 1900 - (performance.now() - shownAt))); await L.guard(cg); if (run !== S.run) return;")
rep("        if (S.phase !== 'running') return;\n        S.t += dt;",
    "        if (S.phase !== 'running') return;\n        if (HUB.cheer.passing()) return;\n        S.t += dt;")

# ── Say It on the Beat (stage 18): one more game card in every unit and in Total Review; it opens the host game with that scope's words ──
rep("""        + HUB.gameCard('connect', { disabled: !has, desc: has ? '' : 'No words available yet.', attrs: 'data-act="connect"' });""",
    """        + HUB.gameCard('connect', { disabled: !has, desc: has ? '' : 'No words available yet.', attrs: 'data-act="connect"' })
        + HUB.gameCard('say', { disabled: !has, desc: has ? '' : 'No words available yet.', attrs: 'data-act="say"' })
        + HUB.gameCard('beat', { disabled: !has, desc: has ? '' : 'No words available yet.', attrs: 'data-act="beat"' });""")      # 78단계: Say It on the Beat는 늘 마지막
rep("""        if (id === 'connect') { if (has) HUB.connect({ id: u.id, title: u.title, words: connectWords(u.words) }); return; }""",
    """        if (id === 'connect') { if (has) HUB.connect({ id: u.id, title: u.title, words: connectWords(u.words) }); return; }
        if (id === 'beat') { if (has) HUB.beat({ id: u.id, title: u.title, words: connectWords(u.words) }); return; }
        if (id === 'say') { if (has) HUB.say({ id: u.id, title: u.title, words: connectWords(u.words) }); return; }""")
rep("""+ HUB.gameCard('connect', { attrs: 'data-game="connect"' });""", """+ HUB.gameCard('connect', { attrs: 'data-game="connect"' }) + HUB.gameCard('beat', { attrs: 'data-game="beat"' }) + HUB.gameCard('say', { attrs: 'data-game="say"' });""")
rep("""          if (id === 'connect') HUB.connect({ id: 'review-' + pick,""", """          if (id === 'beat') { HUB.beat({ id: 'review-' + pick, title: 'Total Review' + (pick === 'all' ? '' : ' ' + pick), words: connectWords(ws) }); return; }
          if (id === 'say') { HUB.say({ id: 'review-' + pick, title: 'Total Review' + (pick === 'all' ? '' : ' ' + pick), words: connectWords(ws) }); return; }
          if (id === 'connect') HUB.connect({ id: 'review-' + pick,""")

# ── 단어 그림 (19단계): 한글 단원·복습 단어도 새 그림으로 (그림판은 정사각형) ──
_hah = "  const artHTML = (name) => (ART[name] ? `<span class=\"emo\">${ART[name]}</span>` : '');"
rep(_hah, _hah + "\n  try { if (window.WordArt) window.__wordArt.hangul = window.WordArt.apply(UNITS.map((u) => u.words).concat(REVIEW.map((r) => r.words)), ART, 'sq'); } catch (e) { /* 그림을 못 바꿔도 예전 그림으로 */ }")
# ── 끝 화면 코인 연출 (20단계): 점수 줄 다음에 'Coins collected', 팡파레는 연출이 있으면 짧게 (같은 결과 r은 한 번만 연출) ──
rep("      v.querySelector('[data-a=\"acts\"]').addEventListener('click', back);\n      setTimeout(() => { confetti(v.querySelector('.res-ic')); Sound.fanfare(); }, 120);",
    "      v.querySelector('[data-a=\"acts\"]').addEventListener('click', back);\n      if (HUB.coins) HUB.coins(v.querySelector('.res-score'), r);\n      setTimeout(() => { confetti(v.querySelector('.res-ic')); if (HUB.fanfare) HUB.fanfare(); else Sound.fanfare(); }, 120);")
# ── 끝 화면 오답 복습 (20단계): 한글 게임마다 틀린 순간을 HUB.review로 기록 (문제·고른 답·정답·발음은 이 앱의 녹음 우선) ──
rep("  function speak(text, key) {     // learning targets only, always in Korean.", """  /* 20단계: 오답 복습 기록. w = 단어(또는 { ko }), you = 고른/만든 답 */
  const rvHg = (game, w, you, extra) => { try { if (!w || !w.ko || !HUB.review) return; HUB.review(Object.assign({ game, key: w.ko, ko: w.ko, en: w.en || '', art: w.art ? artHTML(w.art) : (w.pic || ''), you, ans: w.ko, voice: { [w.ko]: VOICE[w.ko] || null } }, extra || {})); } catch (e) { /* 기록 실패는 게임에 영향 없음 */ } };
  const rvFin = (game, x, you, ans) => rvHg(game, { ko: x.ex }, you, { key: x.l + ':' + x.ex, en: `Final ${x.l} sounds like ${x.g}`, ans, art: '' });
  function speak(text, key) {     // learning targets only, always in Korean.""")
rep("        S.tries++; S.A.wrong();", "        S.tries++; S.A.wrong(); rvHg('hg-letter', { ko: q.s }, b.dataset.s, { kind: 'letter', en: q.l && q.l !== q.s ? 'Letter ' + q.l : '', voice: { [q.s]: VOICE[q.s] || null, [b.dataset.s]: VOICE[b.dataset.s] || null } });")
rep("        S.miss++; S.A.wrong();", "        S.miss++; S.A.wrong(); rvHg('hg-word', w, parts.slice(0, S.pos).join('') + b.dataset.s);")
rep("        S.misses++; S.A.wrong(); Sound.error();", "        S.misses++; S.A.wrong(); Sound.error(); { const w = S.words[S.i]; let y = ''; try { y = compose(b.parts.concat(t.ch)); } catch (e) { y = ''; } rvHg('hg-build', w, y || t.ch); }")
rep("          S.miss = true; S.A.wrong();", "          S.miss = true; S.A.wrong(); rvHg('hg-syl', w, guess);")
rep("        c.miss = true;\n        c.el.classList.remove('nope'); void c.el.offsetWidth; c.el.classList.add('nope');\n        if (c.A) c.A.wrong();",
    "        c.miss = true;\n        c.el.classList.remove('nope'); void c.el.offsetWidth; c.el.classList.add('nope');\n        if (c.A) c.A.wrong();\n        rvHg('hg-rain', c.word.ko ? c.word : { ko: c.word.key, en: c.word.en, art: c.word.art }, val);")
rep("          wrong: (t, tg) => { if (S.att[t.ch]) S.att[t.ch].wrong();", "          wrong: (t, tg) => { if (S.att[t.ch]) S.att[t.ch].wrong(); { const x = ITEMS.find((y) => y.l === t.ch); if (x) rvFin('hg-fin-sort', x, tg.g, x.g); }")
rep("          S.state = 'wrong'; S.A.wrong();", "          S.state = 'wrong'; S.A.wrong(); rvFin('hg-fin-listen', q.x, S.sel, q.x.g);")
rep("          wrong: () => { S.A.wrong(); if (!S.miss) { S.miss = true; S.wrong[S.list[S.i].l] = true; markMiss(S.list[S.i].l); }",
    "          wrong: (t) => { S.A.wrong(); rvFin('hg-fin-build', S.list[S.i], t && t.ch ? t.ch : '', S.list[S.i].l); if (!S.miss) { S.miss = true; S.wrong[S.list[S.i].l] = true; markMiss(S.list[S.i].l); }")
css += open('/home/claude/hub/src/coinfx.css', encoding='utf-8').read()
css += open('/home/claude/hub/src/review.css', encoding='utf-8').read()      # 20단계: 끝 화면 오답 복습
# no own viewport code (the common app does it), no own boot
i = js.index("  /* 모바일 자판이 올라와도 화면이 자판 위 공간에 맞도록 높이를 맞춤 */")
j = js.rindex("})();")
js = js[:i] + """  return {
    enter(where) { if (where === 'resume') Shell.resume(Units); else Shell.go(where === 'review' ? Review.Home : Units); },
    leave() { Shell.leave(); },
    get current() { return Shell.current; },
    setMusic() {}, setSfx() {},
    stopVoice() { Speech.stop(); },
    testResult: (o) => Shell.go(Result, UNITS[0], Object.assign({ act: 'letter', correct: 5, total: 5 }, o || {})),      // test hook: go to the result screen now
    Sound, Speech, Progress, UNITS, actsFor, REVIEW, T: { soundKey, listenSafe, choicesFor, choiceSetOk, decoysFor, soundItems, soundOf }, introStatus: () => Intro.status(), reviewStatus: () => Review.status(),
  };
}
""" + js[j + len("})();"):]

# ── 23단계: Jamo Game(낱자 끌어 놓기) — 아래 영어 지시문 없음, 낱자 띠를 낱자 수만큼만 → 칸과 낱자가 화면 가운데에 모임 ──
rep('<p class="i-sub bw-instr">Drag the letters to build the word.</p>', '<p class="i-sub bw-instr" aria-hidden="true"></p>')
rep("""        S.tiles = letters.map((ch, k) => tileOf(ch, k));
        L.later(layout, 30);""", """        S.tiles = letters.map((ch, k) => tileOf(ch, k));
        { const t = window.innerWidth <= 420 ? 56 : 62, pad = t * 0.56 + 4, sep = t * 1.08 + 8, Wf = E.field.clientWidth || 340, per = Math.max(1, Math.floor((Wf - 2 * pad) / (sep * 1.1)) + 1), rows = Math.ceil(letters.length / per);
          E.field.style.height = Math.round(2 * pad + sep * (rows - 1) + Math.max(sep * 1.15, t)) + 'px'; }      // 23단계: 낱자 수만큼의 띠
        L.later(layout, 30);""")
css += """
/* 23단계: Jamo Game — 지시문 없음, 칸과 낱자를 가운데로 */
.game.bw .bw-instr{display:none}
.game.bw > .bw-top{margin-top:auto}
.game.bw > .bw-field{flex:0 1 auto;min-height:150px;margin-bottom:auto}
"""
# ── 24단계: Word Cards — 단어 줄 가운데, 'Card 1 of N' 안 보임(화면 읽기용으로만), 화면 전체를 세로 가운데로 ──
css += """
/* 24단계: Word Cards 가운데 정렬 */
.wc{flex:1 0 auto}
.wc > .instr{margin-top:auto;align-items:center;text-align:center}
.wc > .wc-nav{margin-bottom:auto}
.wc-row{position:relative;flex-wrap:wrap;justify-content:center;align-items:center;column-gap:10px;row-gap:0;padding:0 42px;box-sizing:border-box}
.wc-syls{max-width:100%}
.wc-all{flex:0 1 auto;min-width:0;min-height:44px;justify-content:center;padding:0 4px;text-align:center}
.wc-all .wc-spk{position:absolute;right:0;top:50%;transform:translateY(-50%)}
.wc-all:active .wc-spk{transform:translateY(-50%) scale(.94)}
.wc-nav .p-txt{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
"""
# ── 25단계: Total Review에 Check the Meaning(영어 뜻 → 음절) 추가 · 게임 이름 Picture Game ──
rep("GAME_IDS = ['build', 'syl', 'rain'];", "GAME_IDS = ['build', 'syl', 'meaning', 'rain'];")
rep("{ id: 'syl', name: 'Syllable Game', desc: 'Listen. Tap the blocks in order.', icon: () => ACTS.find((a) => a.id === 'word').icon },",
    "{ id: 'syl', name: 'Picture Game', desc: 'Match the word with the picture.', icon: () => ACTS.find((a) => a.id === 'word').icon },\n      { id: 'meaning', name: 'Check the Meaning', desc: 'Match the word with the meaning.', icon: () => ACTS.find((a) => a.id === 'word').icon },")
rep("[['build', 'jamo'], ['syl', 'syllable'], ['rain', 'rain']]", "[['build', 'jamo'], ['syl', 'syllable'], ['meaning', 'build'], ['rain', 'rain']]")
rep("          else if (id === 'syl') { Progress.start('review', 'syl'); HUB.syllable({",
    """          else if (id === 'meaning') { Progress.start('review', 'meaning'); const mw = connectWords(ws).filter((w) => w.en); HUB.meaning({ id: 'review-' + pick, title: 'Total Review', words: mw, game: 'hg-meaning', cap: 12, backLabel: 'Choose a Game', done: () => Progress.done('review', 'meaning'),
            decoys: (ko) => { const ans = hsylls(ko); return shuffle([...new Set(ws.flatMap((w) => hsylls(w.ko)))].filter((c) => !ans.includes(c))).slice(0, 2); } }); }
          else if (id === 'syl') { Progress.start('review', 'syl'); HUB.syllable({""")
# ── 25단계: 받침 Sort · Build & Read의 글자 조각도 자모 게임과 같은 모양(나무 블록 대신 일반 글자), 조각은 바구니·블록 바로 밑에 ──
rep("        const el = h('div', 'bw-tile', Build.shape(ch));\n        el.dataset.j = ch;", "        const el = h('div', 'bw-tile ' + (JUNG.includes(ch) ? 'v' : 'c'), `<span class=\"g\" lang=\"ko\">${ch}</span>`);      // 25단계: 나무 블록 대신 일반 글자\n        el.dataset.j = ch;")
css += """
/* 25단계: 받침 Sort · Build & Read — 내용을 세로 가운데로 모으고 글자 조각 칸은 낮게 (끄는 거리 줄임) */
.game.f6-sort > .i-sub,.game.f6-read > .i-sub{margin-top:auto}
.game.f6-sort > .bw-field{flex:0 1 auto;height:clamp(170px,26vh,220px);min-height:150px;margin-bottom:auto}
.game.f6-read > .bw-field{margin-bottom:auto}
/* 25단계: 한글 자모 게임의 그림도 어휘 게임처럼 크게 (작은 썸네일 → 넓은 카드) */
.game.bw .bw-pic{width:min(100%,300px);border-radius:24px;display:grid;place-items:center;background:#F1F5F4}
.game.bw .bw-pic .emo{display:grid;place-items:center;width:100%;height:100%}
.game.bw .bw-pic .emo svg{width:62%;height:62%}
@media (max-height:640px){.game.bw .bw-pic{width:min(100%,220px)}}
"""
# 28단계 (00:07 요청): Building Syllables 첫 장면 — ㅂ ㅏ ㄴ 조각이 네모 상자 '뒤'로 들어가서 합쳐지는 게 안 보였음(SVG는 나중에 그린 것이 위).
#   상자를 그린 뒤 조각들을 맨 앞으로 옮겨 붙임 → 조각이 상자 안 C·V·받침 자리로 날아가 꽉 차는 게 보이고, 그다음 '반'으로 바뀜.
rep("        R.box = el('rect', { x: bx, y: by, width: s, height: s, rx: 14, fill: '#fff', stroke: '#CBD2D9', 'stroke-width': 1.6 }, g); hide(R.box);\n",
    "        R.box = el('rect', { x: bx, y: by, width: s, height: s, rx: 14, fill: '#fff', stroke: '#CBD2D9', 'stroke-width': 1.6 }, g); hide(R.box);\n"
    "        R.kor.forEach((t) => g.appendChild(t.P));      // 조각(자리 잡은 바깥 묶음째)을 상자 앞으로 (합쳐지는 모습이 보이게)\n")
rep("          await c.wait(300);\n          R.kor.forEach((t) => c.hide(t.g, { d: 400 }));\n          await c.show(R.res, { d: 400 });\n          await c.ko('반');",
    "          await c.wait(450);\n          R.kor.forEach((t) => c.hide(t.g, { d: 450 }));\n          await c.a(R.res, [{ opacity: 0, transform: 'scale(.85)' }, { opacity: 1, transform: 'none' }], { d: 450 });\n          await c.ko('반');")
# 28단계: 선생님 새 녹음(2026-11-26, 1초 간격으로 읽은 음절 228개 + 단어·표현 139개)으로 VOICE를 통째로 바꿈. 자르기: /home/claude/rec/*.py
_new_voice = json.load(open('/home/claude/hub/build/voice/rec.json', encoding='utf-8'))
_vi = js.index('  const VOICE = {'); _vj = js.index('};', _vi) + 2
js = js[:_vi] + '  const VOICE = REC_VOICE;      // 녹음 표는 페이지 맨 위 전역 REC_VOICE 하나 (어휘 쪽 WORD_REC와 같이 씀)' + js[_vj:]
# ── 68단계: 오답 블록은 녹음이 있는 음절만 ──
rep("""      return listenSafe(out, have).slice(0, 2);
    }
    const vSet = u.kind === 'join'""", """      return RecSyl.pick(listenSafe(out, have), have, 2);
    }
    const vSet = u.kind === 'join'""")
rep("""        const decoys = listenSafe(related.slice(0, 1).concat(shuffle(all.slice())), ans).slice(0, DECOYS);""",
    """        const decoys = RecSyl.pick(listenSafe(related.slice(0, 1).concat(shuffle(all.slice())), ans), ans, DECOYS);      // 68단계: 녹음 있는 음절만""")
rep("""\n    return listenSafe(out, have).slice(0, 2);\n  }""", """\n    return RecSyl.pick(listenSafe(out, have), have, 2);      // 68단계\n  }""")
# ── 66단계: Word Cards — Basic Expressions와 같은 모양 (그림 → 음절 칸 → 뜻 → 아래 큰 스피커) ──
rep("""          <div class="wc-row"><span class="wc-syls" lang="ko"></span><button class="wc-all" type="button"><span class="wc-en"></span><span class="wc-spk">${SPK2}</span></button></div>""",
    """          <div class="be-tiles wc-syls" lang="ko"></div><p class="wc-en"></p><button class="be-spk big wc-all" type="button">${SPK2}</button>""")
rep("""    const mark = (el, all) => { const box = root.querySelector('.wc-syls'); box.classList.toggle('all', !!all); box.querySelectorAll('.wc-syl').forEach((x) => x.classList.toggle('on', x === el)); };""",
    """    const mark = (el, all) => { const box = root.querySelector('.wc-syls'); box.classList.toggle('all', !!all); box.querySelectorAll('.be-t').forEach((x) => x.classList.toggle('on', x === el)); root.querySelector('.wc-all').classList.toggle('on', !!all); };""")
rep("""      box.replaceChildren(...Array.from(String(w.ko).normalize('NFC')).map((ch) => {
        if (!/[가-힣]/.test(ch)) { const t = h('span', 'wc-gap', ch.trim() ? ch : ''); if (!ch.trim()) t.classList.add('sp'); return t; }     // 띄어쓰기·문장 부호는 누르는 글자가 아님
        const b = h('button', 'wc-syl', ch); b.type = 'button'; b.dataset.s = ch;
        b.setAttribute('aria-label', 'Listen: ' + ch);
        b.addEventListener('click', (e) => { e.stopPropagation(); if (!S.moved) hearPart(b); });      // 음절 누르기는 단어 전체 재생으로 번지지 않음
        return b;
      }));""",
    """      { const tmp = document.createElement('div'); tmp.innerHTML = SylTiles.html(w.ko); box.replaceChildren(...tmp.firstElementChild.childNodes); }      // 66단계: 음절마다 네모 칸 (띄어쓰기·문장 부호는 칸이 아님)
      SylTiles.wire(box, (ch, k, b) => { if (!S.moved) hearPart(b); });      // 음절 누르기는 단어 전체 재생으로 번지지 않음
      requestAnimationFrame(() => SylTiles.fit(box, w.ko, 64, 30, 460));""")
rep("""      root.querySelector('.wc-en').textContent = '— ' + w.en;""", """      root.querySelector('.wc-en').textContent = w.en;""")
# ── 57단계: 음절 블록을 누르면 그 음절 소리 (Letter Game: 고른 카드, Word Game: 틀린 블록도) ──
rep("""        fb.textContent = "That's right!"; fb.className = 'fb ok';
        root.querySelector('.help').textContent = '';""", """        fb.textContent = "That's right!"; fb.className = 'fb ok'; L.later(() => speak(b.dataset.s, 'pick:' + S.i), 280);      // 57단계: 고른 카드 소리
        root.querySelector('.help').textContent = '';""")
rep("""        fb.textContent = 'Try again.'; fb.className = 'fb no';
        if (S.tries >= 2)""", """        fb.textContent = 'Try again.'; fb.className = 'fb no'; L.later(() => speak(b.dataset.s, 'pick:' + S.i + ':' + S.tries), 320);      // 57단계: 고른(틀린) 카드 소리 → 들린 소리와 비교
        if (S.tries >= 2)""")
rep("""        fb.textContent = 'Try a different letter.'; fb.className = 'fb no';""", """        fb.textContent = 'Try a different letter.'; fb.className = 'fb no'; L.later(() => speak(b.dataset.s, 'miss:' + S.i + ':' + S.miss), 320);      // 57단계: 누른 블록 소리""")
# ── 78단계: Total Review 없앰 — 그 단어(수업 1-1~3-2)는 글자를 모두 배운 첫 단원에 넣음 (이미 있는 단어는 그대로 하나만) ──
#    단원 순서: 기본 모음(ㅇ+기본 모음) → 기본 자음 → 거센소리·된소리 → 겹모음(ㅐ ㅔ ㅘ ㅟ ㅢ…) → 받침
rep("""\n  /* Word pictures: Twemoji (CC BY 4.0""", """
  (() => {
    const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', V1 = 'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ', C1 = 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅎ';
    const level = (ko) => { let L = 1; for (const ch of ko) { const c = ch.charCodeAt(0) - 0xAC00; if (c < 0 || c > 11171) continue;
      const i = Math.floor(c / 588), m = Math.floor((c % 588) / 28), f = c % 28;
      let l = CHO[i] === 'ㅇ' ? 1 : C1.includes(CHO[i]) ? 2 : 3; if (!V1.includes(JUNG[m])) l = Math.max(l, 4); if (f) l = 5; L = Math.max(L, l); } return L; };
    const ORDER = ['vowels', 'consonants', 'aspirated', 'compound', 'finals'];
    REVIEW.forEach((r) => r.words.forEach((w) => { const u = UNITS.find((x) => x.id === ORDER[level(w.ko) - 1]);
      if (u && !u.words.some((x) => x.ko === w.ko)) u.words.push(Object.assign({ from: r.id }, w)); }));
    window.__hgMerged = UNITS.map((u) => [u.id, u.words.length]);
  })();
  /* Word pictures: Twemoji (CC BY 4.0""")
rep("""      rc.addEventListener('click', () => Shell.go(Review.Home));
      wrap.appendChild(rc);""", """      /* 78단계: Total Review 카드 없음 — 그 단어는 각 단원에 */""")
rep("""else Shell.go(where === 'review' ? Review.Home : Units); },""", """else Shell.go(Units); },      // 78단계: Total Review 없음""")
# ── 79단계: 문제 수 표시를 어휘 게임과 같게 ("Question 1 of 13" · "Word 1 of 16" → "1/13") ──
js = re.sub(r"`(?:Question|Word|Letter|Card) \$\{i \+ 1\} of \$\{n\}`", "`${i + 1}/${n}`", js)
# 91단계: 단어 만들기(Jamo Game) — 다 맞히면 나오는 "한국어 — 영어" 줄의 자리를 처음부터 비워 둠 (나타날 때 화면이 위로 밀리지 않게)
css += """
.bw-res[hidden]{display:flex!important;visibility:hidden}
.bw-res{height:52px;min-height:52px;max-width:100%;overflow:visible}
.bw-res .en{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
"""
# 93단계: 자모 게임(Build)은 자모 순서와 상관없이 — 그 칸에 아직 필요한 자모면 맞음 (모음을 먼저 넣어도). 칸 글자는 늘 바른 순서로 모아 보여 줌
rep("      const nextOf = (b) => (b.done ? null : b.need[b.parts.length + b.incoming] || null);",
    "      const nextOf = (b) => (b.done ? null : b.need[b.parts.length + b.incoming] || null);\n"
    "      const left = (b) => { const r = b.need.slice(); b.parts.concat(b.pend || []).forEach((c) => { const k = r.indexOf(c); if (k >= 0) r.splice(k, 1); }); return r; };\n"
    "      const takes = (b, ch) => !!b && !b.done && left(b).includes(ch);\n"
    "      const shown = (b) => { const got = b.need.map(() => null), rest = b.parts.slice(); b.need.forEach((c, k) => { const j = rest.indexOf(c); if (j >= 0) { got[k] = c; rest.splice(j, 1); } }); const n = got.indexOf(null), pre = n < 0 ? got : got.slice(0, n);\n"
    "        return got.slice(pre.length).some(Boolean) ? got.filter(Boolean).join('') : pre.length === 1 ? pre[0] : compose(pre); };")
rep("mark(b && nextOf(b) === t.ch ? b : null);", "mark(takes(b, t.ch) ? b : null);")
rep("if (nextOf(b) === t.ch) absorb(t, b, d.dx, d.dy); else reject(t, b, d.dx, d.dy);", "if (takes(b, t.ch)) absorb(t, b, d.dx, d.dy); else reject(t, b, d.dx, d.dy);")
rep("if (!b.done && nextOf(b) === t.ch) absorb(t, b, 0, 0);", "if (takes(b, t.ch)) absorb(t, b, 0, 0);")
rep("        b.incoming++;\n", "        b.incoming++; (b.pend = b.pend || []).push(t.ch);\n")
rep("          b.incoming--; b.parts.push(t.ch);\n          const cur = b.el.querySelector('.cur'); cur.textContent = b.parts.length === 1 ? b.parts[0] : compose(b.parts);",
    "          b.incoming--; { const k = (b.pend || []).indexOf(t.ch); if (k >= 0) b.pend.splice(k, 1); } b.parts.push(t.ch);\n          const cur = b.el.querySelector('.cur'); cur.textContent = shown(b);")
# 96단계: 받침 배우기(Learn) 화면 — 모든 받침에서 'Listen Again' 버튼, "Next, you will put in each one." 줄, 빨간 안내 상자(No puff of air…)를 뺌
rep("<p class=\"fl-gs\">Next, you will put in each one.</p>", "")
rep("          + (f.stop ? `<div class=\"fl-stop\">${STOP}<div><p>No puff of air at the end.</p><p>Don’t add an extra vowel.</p></div></div>` : '');", "          + '';")
rep("          <button class=\"pill fl-again\" type=\"button\" data-a=\"again\">${SPK}<span>Listen Again</span></button>\n", "")
rep("        root.querySelector('[data-a=\"again\"]').addEventListener('click', () => pair(++S.run, f));\n", "")
# 97단계: 소리가 안 나면 그냥 조용히 — "Korean audio is not available…" / "Tap to turn on sound." 알림 창을 띄우지 않음 (창이 버튼을 가려 누를 수 없던 것)
rep("      if (r === false && audioBroken()) audioHelp();\n", "")
rep("        box.innerHTML = `<div class=\"cv-err\"><p>${NO_KO[0]}</p><p>${NO_KO[1]}</p><button class=\"ghost slim\" type=\"button\">Try Again</button></div>`;\n        box.querySelector('button').addEventListener('click', () => { Speech.refresh(); waited = 0; check(); });\n", "        box.innerHTML = '';\n")
rep("              if (Speech.blocked && !Toast.open) Toast.show('Tap to turn on sound.', '', 'Turn On Sound', () => { Sound.unlock(); Speech.unlock(); Speech.revive(); setTimeout(() => play(S.i), 180); });\n", "")
# 98단계: 오답 음절 고르기 — 단어에 문장 부호가 있으면(아니요.) 그 칸은 건너뜀 (가끔 오류로 문제가 안 넘어가던 것)
rep("    for (const s of shuffle(have.slice())) {\n      const d = decompose(s);\n", "    for (const s of shuffle(have.slice())) {\n      const d = decompose(s); if (!d) continue;\n")

# 98단계: 받침 설명의 영어 예시 단어(book · cat · K-pop …)는 선생님이 보낸 영어 녹음으로 (없으면 기기 음성)
rep("if (which === 'en') { const t0 = Date.now(), ok = await L.guard(Speech.say(f.en, 'en'));", "if (which === 'en') { const t0 = Date.now(), ok = await L.guard(HUB.audio.say({ text: f.en, lang: 'en', rec: (typeof REC_EN !== 'undefined' && REC_EN[f.en]) || null }).then((r) => r === true));")

# 98단계: 받침 설명 — 영어 예시가 끝난 뒤 1초 쉬고 한국어 (모든 받침)
rep("        await one(run, f, 'en'); if (run !== S.run) return;\n        await L.wait(260); if (run !== S.run) return;\n        await one(run, f, 'ko');", "        await one(run, f, 'en'); if (run !== S.run) return;\n        await L.wait(1000); if (run !== S.run) return;\n        await one(run, f, 'ko');")

# 98단계: 받침 설명 — 위의 받침 칸(ㄱ ㄴ ㄷ …)과 그 아래 글자 칸(ㄱ ㄲ ㅋ)을 누르면 그 차례로 바로 감 (학생이 부족한 받침만 골라 공부)
rep("""const chips = (u, k) => `<div class="fl-chips" aria-hidden="true">${u.finals.map((f, i) => `<span class="${i < k ? 'done' : i === k ? 'cur' : ''}" lang="ko">${f.l}</span>`).join('')}</div>`;""",
    """const chips = (u, k) => `<div class="fl-chips" role="group" aria-label="Final sounds">${u.finals.map((f, i) => `<button type="button" class="${i < k ? 'done' : i === k ? 'cur' : ''}" data-k="${i}" lang="ko" aria-label="Go to ${f.l} (${f.end})"${i === k ? ' aria-current="step"' : ''}>${f.l}</button>`).join('')}</div>`;""")
rep("""${FIN16.filter((y) => y.g === x.g).map((y, i) => `<span class="${i < st.j ? 'done' : i === st.j ? 'cur' : ''}" lang="ko">${y.l}</span>`).join('')}</div>` : '';""",
    """${FIN16.filter((y) => y.g === x.g).map((y, i) => `<button type="button" class="${i < st.j ? 'done' : i === st.j ? 'cur' : ''}" data-j="${i}" lang="ko" aria-label="Go to ${y.l}"${i === st.j ? ' aria-current="step"' : ''}>${y.l}</button>`).join('')}</div>` : '';""")
rep("""        const b = root.querySelector('[data-a="back"]'); if (b) b.addEventListener('click', () => show(S.step - 1));""",
    """        const b = root.querySelector('[data-a="back"]'); if (b) b.addEventListener('click', () => show(S.step - 1));
        root.querySelectorAll('.fl-chips [data-k]').forEach((c) => c.addEventListener('click', () => { const i = S.steps.findIndex((x) => x.t === 'cmp' && x.k === +c.dataset.k); if (i > 0 && i !== S.step) show(i); }));
        root.querySelectorAll('.fl-lets [data-j]').forEach((c) => c.addEventListener('click', () => { const cur = S.steps[S.step] || {}, i = S.steps.findIndex((x) => x.t === 'put' && x.k === cur.k && x.j === +c.dataset.j); if (i > 0 && i !== S.step) show(i); }));""")
css += """
.fl-chips button{display:grid;place-items:center;width:34px;height:34px;padding:0;border:0;border-radius:11px;background:#E9ECEF;color:#A3ACB5;font:700 17px/1 var(--font-ko);cursor:pointer;touch-action:manipulation;transition:transform .1s}
.fl-lets button{display:grid;place-items:center;min-width:30px;height:30px;padding:0 5px;border:0;border-radius:9px;background:#F1F3F5;color:#A3ACB5;font:700 15px/1 var(--font-ko);cursor:pointer;touch-action:manipulation;transition:transform .1s}
.fl-chips button:active,.fl-lets button:active{transform:scale(.92)}
.fl-chips button:focus-visible,.fl-lets button:focus-visible{outline:3px solid rgba(22,179,138,.45);outline-offset:2px}
"""

# 98단계: Learn Letters 첫 화면의 파란 안내 상자(This lesson practices words said on their own…) 없앰
rep("""          <p class="f6-lead">Different letters can have the same final sound.</p>\n          <p class="f6-note">${NOTE}</p>\n""", """          <p class="f6-lead">Different letters can have the same final sound.</p>\n""")

# 98단계: 단원 고르기 화면 = 장난감 기차 여행 지도. 선생님이 보낸 기차·직선 선로·U자 곡선 2장·Last Day 깃발 그림으로 (make_journey.py)
#   위 시작점의 기차 → 가로 선로 → 오른쪽 U자 → 가로 선로 → 왼쪽 U자 … (U자마다 정거장 하나, 번호와 제목은 U자 안쪽 빈 곳에)
#   → 마지막 정거장 뒤 짧은 선로 → 90° 굽음 → 짧은 세로 선로 끝에 깃발. 진도·잠금 없음, 모든 정거장을 바로 고름
_jm = json.load(open('/home/claude/hub/build/journey/meta.json'))
_ua = js.index('  const Units = {\n'); _ub = js.index('  /* ───────── Choose an Activity ───────── */')
import subprocess as _sp; _sp.run(['python3', '/home/claude/hub/build/make_glyphs.py'], check=True)      # 103단계: 발음 그림용 글꼴 부품 (모듈 속 한글이 바뀌면 다시 뽑음)
js = js[:_ua] + '  const PRON_GLY = ' + open('/home/claude/hub/build/pron_glyphs.json', encoding='utf-8').read() + ', GBOX = PRON_GLY.box;\n' + open('/home/claude/hub/build/hangul_pron.js', encoding='utf-8').read() + open('/home/claude/hub/build/hangul_type.js', encoding='utf-8').read() + """
  window.__hgGo = (k) => Shell.go(k === 'type' ? Typing.Home : k === 'type-ch' ? Typing.Challenge : Typing.Home);      // 확인용
  const JR_IMG = """ + json.dumps(_jm) + """;      // 조각 그림 크기와 잇는 자리 (journey/meta.json)
  const JR_COL = [['#EE9A7E', '#D86A4E'], ['#A9C49A', '#7A9E6B'], ['#F1C66D', '#D9A23A'], ['#9DBCD6', '#6E96BA'], ['#C3A6CB', '#9A7BA6'], ['#E8A3A3', '#C87878'], ['#B5CFA0', '#86A970'], ['#F2B07C', '#D9864A']];
  const jrEsc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const JR_BR = { 'Aspirated & Double Consonants': 'Aspirated &amp; Double<br>Consonants' };      // 두 줄로 나눌 자리 (의미 단위)
  const JR_T = """ + json.dumps(json.load(open('/home/claude/hub/build/journey/train_meta.json'))) + """;      // 132단계: 기차 그림 크기·바퀴·굴뚝·탑승 펫 자리
""" + open('/home/claude/hub/build/hangul_journey.js', encoding='utf-8').read() + """

""" + js[_ub:]
css += """
/* 98단계: 장난감 기차 여행 지도 */
""" + open('/home/claude/hub/build/hangul_pron.css', encoding='utf-8').read() + open('/home/claude/hub/build/hangul_type.css', encoding='utf-8').read() + open('/home/claude/hub/src/osk.css', encoding='utf-8').read() + open('/home/claude/hub/build/hangul_journey.css', encoding='utf-8').read() + """
.jr{padding:2px 0 0}
.jr-bg{margin:6px 0 24px;border-radius:26px;overflow:hidden;background:linear-gradient(180deg,#FBF7EF 0,#F8F1E3 55%,#F5ECDB 100%)}
.jr-map{position:relative;max-width:460px;margin:0 auto}
.jr-track{position:absolute;pointer-events:none;opacity:.9;-webkit-user-select:none;user-select:none}
.jr-tk{position:absolute;display:block;pointer-events:none;opacity:.9;background:url(journey/track_full.webp) 0 0 no-repeat}
.jr-tk.m{background-image:url(journey/track_mid.webp);background-repeat:round no-repeat}
.jr-map>.jr-p{position:absolute;display:block;pointer-events:none;-webkit-user-select:none;user-select:none}
.jr-n{position:absolute;padding:0;border:0;border-radius:50%;display:grid;place-items:center;transform:translate(-50%,-50%);cursor:pointer;z-index:2;
  background:radial-gradient(circle at 34% 28%,var(--c1),var(--c2) 80%);color:#fff;font:800 39px/1 var(--font-ui);text-shadow:0 2px 2px rgba(80,40,20,.25);
  box-shadow:0 12px 20px -10px rgba(80,50,20,.6),inset 0 -6px 0 rgba(60,30,10,.12),inset 0 5px 3px rgba(255,255,255,.35);
  -webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:transform .14s cubic-bezier(.3,.7,.3,1)}
.jr-n:active{transform:translate(-50%,-50%) scale(.94)}
.jr-t{position:absolute;transform:translateY(-50%);min-height:56px;padding:11px 12px;border:0;border-radius:18px;display:grid;place-items:center;text-align:center;cursor:pointer;color:var(--ink);
  background:rgba(255,253,248,.95);box-shadow:0 10px 22px -16px rgba(92,62,24,.55),0 1px 0 rgba(222,200,160,.55);
  -webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:transform .14s cubic-bezier(.3,.7,.3,1)}
.jr-t:active{transform:translateY(-50%) scale(.97)}
.jr-t>span{display:block;font:750 var(--fs,17px)/1.34 var(--font-ui);letter-spacing:-.008em;color:#2E3641;text-wrap:balance;word-break:keep-all}
.jr-t [lang="ko"]{font-family:var(--font-ko);font-weight:800;letter-spacing:0}
.jr-t:focus-visible,.jr-n:focus-visible{outline:3px solid rgba(22,179,138,.5);outline-offset:3px}
/* 108단계: 번호·제목을 눌러 보고 싶은 버튼으로 — 밑에 진한 턱이 있는 입체 버튼, 누르면 쑥 들어감 */
.jr-bg{margin:4px 0 8px}
.jr-n{border:3px solid #fff;background:linear-gradient(180deg,var(--c1) 0%,var(--c2) 100%);font-size:calc(var(--dot,95px) * .44);
  box-shadow:0 calc(var(--dot,95px) * .07) 0 var(--c3),0 calc(var(--dot,95px) * .16) 18px -6px rgba(80,50,20,.5),inset 0 3px 0 rgba(255,255,255,.38);
  transform:translate(-50%,-50%);transition:transform .1s,box-shadow .1s}
.jr-n:active{transform:translate(-50%,calc(-50% + var(--dot,95px) * .06));box-shadow:0 1px 0 var(--c3),0 4px 8px -4px rgba(80,50,20,.5),inset 0 3px 0 rgba(255,255,255,.38)}
.jr-n.next::after{content:"";position:absolute;inset:-9px;border-radius:50%;border:3px solid var(--c1);animation:jr-ping 1.8s ease-out infinite;pointer-events:none}
@keyframes jr-ping{0%{opacity:.9;transform:scale(.9)}100%{opacity:0;transform:scale(1.35)}}
.jr-n.next{animation:jr-bob 1.8s ease-in-out infinite}
@keyframes jr-bob{0%,100%{margin-top:0}50%{margin-top:-4px}}
.jr-ok{position:absolute;right:-6px;top:-6px;display:grid;place-items:center;width:calc(var(--dot,95px) * .36);height:calc(var(--dot,95px) * .36);min-width:20px;min-height:20px;border-radius:50%;background:#16B38A;box-shadow:0 0 0 2.5px #fff}
.jr-ok svg{width:64%;height:64%;fill:none;stroke:#fff;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}
.jr-t{padding:8px 12px;border:2px solid #EADBC2;border-bottom-width:5px;border-radius:18px;background:#FFFDF8;box-shadow:0 10px 18px -14px rgba(92,62,24,.6);transition:transform .1s,border-bottom-width .1s}
.jr-t:active{transform:translateY(calc(-50% + 3px));border-bottom-width:2px}
.jr-t>span{font-size:var(--fs,17px)}
.jr-t{width:max-content;padding:8px 14px}
"""

# 100단계: 첫 단원 이름 = Introduction to Hangul (지도·목록·첫 화면 모두)
rep("<h2 class=\"h-title\">Introduction to Hangeul</h2>", "<h2 class=\"h-title\">Introduction to Hangul</h2>")

# 100단계: 진도 화면에 7번(Basic Pronunciation Rules) 상태
rep("introStatus: () => Intro.status(), ", "introStatus: () => Intro.status(), pronStatus: () => Pron.status(), ")

# 103단계: Introduction to Hangul · Basic Pronunciation Rules — 한 과를 처음 마칠 때마다 +10코인, 목록에 +10 표시
rep("  /* ───────── Korean audio: \"Listening...\", and help when sound is blocked or missing ───────── */",
    """  /* 103단계: 한 과(섹션)를 처음 마치면 +10코인 — 받은 과는 사용자 기록(lrh-sec-coins)에 남겨 한 번만 */
  const SecCoin = (() => {
    const K = 'lrh-sec-coins', N = 10;
    const read = () => { try { return JSON.parse(store.get(K) || '{}') || {}; } catch (e) { return {}; } };
    const COIN = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#F0A92E"/><circle cx="32" cy="30" r="26" fill="#FFC94D"/><g transform="translate(9.6 7.5) scale(.7)" fill="#E3961C"><ellipse cx="32" cy="38" rx="9" ry="7.5"/><ellipse cx="21.5" cy="29" rx="3.8" ry="4.6"/><ellipse cx="28" cy="23.5" rx="3.8" ry="4.8"/><ellipse cx="36" cy="23.5" rx="3.8" ry="4.8"/><ellipse cx="42.5" cy="29" rx="3.8" ry="4.6"/></g></svg>';
    const OK = '<svg class="sc-ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    return {
      N, COIN, has: (id) => !!read()[id],
      give(id, why, n) {                                             // 130단계: 퀴즈는 +50 (n)
        const got = read(); if (got[id]) return false;
        got[id] = Date.now(); store.set(K, JSON.stringify(got));
        try { if (HUB.bonus) HUB.bonus(id, why, n || N); } catch (e) { /* 무시 */ }
        return true;
      },
      tag(id, n) { const k = n || N; return read()[id] ? `<span class="sc-tag got" aria-label="${k} coins earned">${COIN}<b>+${k}</b>${OK}</span>` : `<span class="sc-tag" aria-label="Earn ${k} coins">${COIN}<b>+${k}</b></span>`; },
    };
  })();

  /* ───────── Korean audio: \\"Listening...\\", and help when sound is blocked or missing ───────── */""")
rep("Watch and listen: four short lessons.</p>`);", "Watch and listen: four short lessons. Finish each one to earn ${SecCoin.N} coins!</p>`);")
rep('<span class="meta">${status(st)}<span class="min">${ch.min} min</span></span>', '<span class="meta">${status(st)}<span class="min">${ch.min} min</span>${SecCoin.tag(\'intro:\' + ch.id)}</span>')
rep("        Progress.done('intro', ch.id); Sound.success(); sync();", "        Progress.done('intro', ch.id); SecCoin.give('intro:' + ch.id, 'Hangul · ' + ch.title); Sound.success(); sync();")
css += """
/* 103단계: 목록의 +10 코인 표시 */
.sc-tag{display:inline-flex;align-items:center;gap:3px;height:22px;padding:0 8px 0 4px;border-radius:999px;background:#FFF4D6;color:#A86A00;font:800 12.5px/1 var(--font-ui);white-space:nowrap}
.sc-tag svg{width:16px;height:16px;flex:none}
.sc-tag .sc-ok{width:12px;height:12px;color:#1E9E6A;margin-left:1px}
.sc-tag.got{background:#EEF2F0;color:#6B7780}
.sc-tag.got>svg:first-child{filter:grayscale(.6);opacity:.75}
.pr-coin{display:inline-flex;align-items:center;gap:6px;margin:2px 0 0;padding:6px 12px 6px 8px;border-radius:999px;background:#FFF4D6;color:#A86A00;font:800 14px/1 var(--font-ui)}
.pr-coin svg{width:20px;height:20px}
"""

# 104단계: Introduction to Hangul도 틱톡처럼 — 위로 밀면 다음 장면, 아래로 밀면 이전 장면 (장면 하나씩 재생하고 멈춤, 화면을 누르면 다시)
rep("""          <div class="ip-stage"><svg viewBox="0 0 320 240" role="img" aria-label="${ch.title}"></svg></div>
          <p class="ip-cap" aria-live="polite"></p>
          <div class="ip-ctrl">
            <button class="ip-btn" type="button" data-a="prev" aria-label="Previous">${ICN.prev}</button>
            <button class="ip-btn ip-main" type="button" data-a="play" aria-label="Pause">${ICN.pause}</button>
            <button class="ip-btn" type="button" data-a="next" aria-label="Next">${ICN.next}</button>
          </div>""", """          <div class="ip-pg"><div class="ip-stage"><svg viewBox="0 0 320 240" role="img" aria-label="${ch.title}"></svg></div>
          <p class="ip-cap" aria-live="polite"></p></div>
          <div class="ip-ctrl"><button class="pr-hint ip-hint" type="button" data-a="next" aria-label="Next"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 14l6-6 6 6"/></svg><span>Swipe up</span></button></div>""")
rep("""        btn('play').addEventListener('click', () => { if (S.playing) pause(); else play(S.i); });
        btn('prev').addEventListener('click', () => play(Math.max(0, S.i - 1)));
        btn('next').addEventListener('click', () => { if (S.i + 1 < ch.steps.length) play(S.i + 1); else end(); });""",
"""        btn('next').addEventListener('click', () => step(1));
        root.querySelector('.ip-stage').addEventListener('click', () => { if (!S.ended && !S.sliding) play(S.i); });      // 화면을 누르면 이 장면을 다시
        const pg = root.querySelector('.ip-pg'); S.sw = [];
        Swipe(root, { next: () => step(1), prev: () => step(-1), scroller: () => null,
          drag: (dy) => { if (S.sliding) return; pg.getAnimations().forEach((a) => a.cancel()); pg.style.transition = 'none'; pg.style.transform = `translateY(${dy}px)`; pg.style.opacity = String(Math.max(0.35, 1 - Math.abs(dy) / 500)); },
          cancel: () => { pg.style.transition = 'transform .3s cubic-bezier(.3,.7,.3,1),opacity .3s'; pg.style.transform = ''; pg.style.opacity = ''; } }, S.sw);""")
rep("        Shell.title(ch.title); Shell.back(() => Shell.go(Home)); Sound.song('calm'); Sound.duck(true);",
    "        Shell.title(ch.title); Shell.back(() => Shell.go(Home)); Sound.hold(true); Sound.song('calm'); Sound.duck(true);      // 138단계: 강의 중에는 배경음악 없음")
rep("""      function unmount() { S.run++; L.end(); Speech.stop(); Sound.duck(false); }
      function sync() {
        const n = ch.steps.length, done = S.ended ? n : S.i + (S.at > S.i ? 1 : 0);""",
"""      function unmount() { S.run++; L.end(); Speech.stop(); Sound.duck(false); Sound.hold(false); (S.sw || []).forEach((f) => f()); }
      /* 104단계: 밀어서 장면 넘기기 (위로 = 다음, 아래로 = 이전). 화면이 위·아래로 빠지고 새 장면이 들어옴 */
      async function step(dir) {
        if (S.sliding) return;
        const n = ch.steps.length, pg = root.querySelector('.ip-pg');
        if (dir > 0 && S.ended) return;
        if (dir > 0 && S.i + 1 >= n) { slideOut(pg, dir).then(() => { slideIn(pg, dir); end(); }); return; }
        if (dir < 0 && S.i <= 0 && !S.ended) { pg.style.transition = ''; pg.style.transform = ''; pg.style.opacity = ''; pg.animate([{ transform: 'none' }, { transform: 'translateY(18px)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); return; }
        const to = S.ended ? n - 1 : S.i + dir;
        S.sliding = true; S.run++; Speech.stop();
        await slideOut(pg, dir);
        S.ended = false; play(to); slideIn(pg, dir);
        S.sliding = false;
      }
      function slideOut(pg, dir) {
        const from = pg.style.transform || 'none', op = pg.style.opacity || '1';
        pg.style.transition = 'none'; pg.style.transform = ''; pg.style.opacity = '';
        return pg.animate([{ transform: from, opacity: op }, { transform: `translateY(${dir > 0 ? -70 : 70}px)`, opacity: 0 }], { duration: 200, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
      }
      function slideIn(pg, dir) {
        pg.getAnimations().forEach((a) => a.cancel());
        const an = pg.animate([{ transform: `translateY(${dir > 0 ? 70 : -70}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.8,.3,1)' });
        return an.finished.catch(() => {});
      }
      function sync() {
        const n = ch.steps.length, done = S.ended ? n : S.i + (S.at > S.i ? 1 : 0);""")
rep("""        const pb = root.querySelector('[data-a="play"]');
        pb.innerHTML = S.playing ? ICN.pause : ICN.play; pb.setAttribute('aria-label', S.playing ? 'Pause' : 'Play');
        root.querySelector('[data-a="prev"]').disabled = S.i === 0;""",
"""        const hb = root.querySelector('.ip-hint'); if (hb) { hb.hidden = S.i !== 0; hb.classList.toggle('first', S.i === 0); hb.classList.toggle('wait', S.playing); hb.querySelector('span').textContent = S.i + 1 >= n ? 'Swipe up to finish' : 'Swipe up'; }""")
rep("""        S.playing = true; S.ended = false; S.i = i; sync();
        for (let k = i; k < ch.steps.length; k++) {""", """        S.playing = true; S.ended = false; S.i = i; sync();
        for (let k = i; k <= i; k++) {      // 104단계: 한 장면만 재생하고 멈춤 (다음 장면은 위로 밀기)""")
rep("""          await L.wait(k + 1 < ch.steps.length && ch.steps[k + 1].sc !== st.sc ? 650 : 420);
          if (run !== S.run || !L.alive) return;
        }
        end();
      }""", """        }
        if (i >= ch.steps.length - 1) end(); else { S.playing = false; sync(); }
      }""")
css += """
/* 104단계: Introduction to Hangul — 밀어서 넘기기 */
.ip-pg{display:flex;flex-direction:column;align-items:center;gap:12px;touch-action:pan-x pinch-zoom;will-change:transform}
.ip-pg>*{width:100%}
.ip-stage{cursor:pointer}
.ip-ctrl{display:flex;justify-content:center;margin-top:2px}
.ip-ctrl .pr-hint{position:relative;left:auto;bottom:auto;transform:none}
.ip-ctrl .pr-hint.shake{animation:fb-shake .4s}
.ip-ctrl .pr-hint.wait{background:rgba(24,32,42,.5)}
.ip-ctrl .pr-hint.wait svg{animation:none}
.ip.pr.sw>*{width:min(100%,560px)}
"""

# 115단계: Introduction to Hangul 그림 다시 그리기 — 사람·세종대왕·두루마리·책·입 단면·카드 그림을 동화책 느낌으로 (intro_art.js)
_art = open('/home/claude/hub/build/intro_art.js', encoding='utf-8').read()
_pp = re.split(r'^/\*@@(\w+)\*/\n', _art, flags=re.M)
ART = dict(zip(_pp[1::2], _pp[2::2]))
_a = js.index('    /* ─── simple flat people ─── */'); _b = js.index('    /* ─── block building (chapter 4) ─── */')
js = js[:_a] + ART['people'] + '\n' + js[_b:]
for _nm in ['past', 'king', 'book', 'today', 'mouth', 'front', 'tci', 'yy']:
    _s0 = js.index('    const SC = {')
    _m = re.compile(r'^      ' + _nm + r'\(g\) \{\n', re.M).search(js, _s0)
    _n = re.compile(r'^      [a-z0-9]+\(g\) \{\n|^\n      /\* chapter|^    \};', re.M).search(js, _m.end())
    js = js[:_m.start()] + ART[_nm] + js[_n.start():]
_s0 = js.index('    const SC = {'); _s1 = js.index('    /* ═════════ Chapters ═════════ */', _s0)
_sc = js[_s0:_s1]
_sc = _sc.replace("el('rect', { x: 0, y: 0, width: 320, height: 240, fill: '#F6F9FC' }, g);", "bgD(g);").replace("el('rect', { x: 0, y: 0, width: 320, height: 240, fill: '#F2FBF7' }, g);", "bgD(g, 'mint');").replace("el('rect', { x: 0, y: 0, width: 320, height: 240, fill: '#F7F9FB' }, g);", "bgD(g);")
js = js[:_s0] + _sc + js[_s1:]
js = js.replace('    /* ═════════ Chapters ═════════ */', "    window.__introDraw = (name, svg) => { const g = el('g', null, svg); return SC[name](g); };      // 시험용: 장면 하나 그리기\n    /* ═════════ Chapters ═════════ */", 1)
rep("      const bg = el('rect', { x: 0, y: 0, width: s, height: s, rx: s * 0.27, fill: o.fill || '#fff', stroke: o.stroke || C.line, 'stroke-width': 1.5 }, g);",
    "      el('rect', { x: s * 0.02, y: s * 0.07, width: s, height: s, rx: s * 0.27, fill: '#1E3248', opacity: 0.08 }, g);      // 115단계: 살짝 뜬 그림자\n      const bg = el('rect', { x: 0, y: 0, width: s, height: s, rx: s * 0.27, fill: o.fill || '#fff', stroke: o.stroke || '#E4E9EE', 'stroke-width': 1.5 }, g);")

# 91단계: 글씨 쓰기(Write Letters)도 한 글자를 다 쓰면 코인 +1 (다시 써도 깎지 않음, 시간 제한 없음)
rep("        S.plan = plan(syl);\n", "        S.plan = plan(syl);\n        closeAtt(S); S.A = HUB.attempt({ game: 'hg-write', cid: u.id + ':' + syl, kind: 'build', timer: false, why: 'Hangul · Write Letters' });\n")
rep("        // the whole block is written\n", "        // the whole block is written\n        if (S.A) S.A.right();\n")

# 130단계: Introduction to Hangul 끝에 퀴즈 (목록 맨 아래 카드 · 마지막 장의 다음 단추) — 화면은 발음 규칙과 같은 위로 밀기 퀴즈
rep("""          c.addEventListener('click', () => Shell.go(Player, i));
          wrap.appendChild(c);
        });
        v.appendChild(wrap);""", """          c.addEventListener('click', () => Shell.go(Player, i));
          wrap.appendChild(c);
        });
        { const qz = Pron.QUIZ.intro, st = Progress.get('intro', qz.id), c = h('button', 'card unit chap', `<span class="u-num rv-ic">${Pron.QUIZ_IC}</span><span class="tx"><b>Quiz</b><span class="u-desc">${qz.desc}</span><span class="meta">${status(st)}<span class="min">${qz.min} min</span>${SecCoin.tag(qz.coin, 50)}</span></span>`);
          c.type = 'button'; c.style.setProperty('--i', CH.length);
          c.setAttribute('aria-label', `Quiz: ${qz.desc} ${STATUS[st]}.`);
          c.addEventListener('click', () => Shell.go(Pron.Lesson, qz));
          wrap.appendChild(c); }
        v.appendChild(wrap);""")
rep("Watch and listen: four short lessons. Finish each one to earn ${SecCoin.N} coins!</p>`);", "Watch and listen: four short lessons, then a quiz. Earn ${SecCoin.N} coins for each lesson and 50 for the quiz!</p>`);")
rep("""<button class="cta" type="button" data-a="go">${ch.next ? 'Next: ' + ch.next : 'Start Unit 1'}</button>""", """<button class="cta" type="button" data-a="go">${ch.next ? 'Next: ' + ch.next : 'Next: Quiz'}</button>""")
rep("btn('go').addEventListener('click', () => { if (ch.next) Shell.go(Player, ci + 1); else Shell.go(Activities, UNITS[0]); });", "btn('go').addEventListener('click', () => { if (ch.next) Shell.go(Player, ci + 1); else Shell.go(Pron.Lesson, Pron.QUIZ.intro); });")
rep("      done(u, a) { data[u] = data[u] || {}; data[u][a] = 2; save(); },", "      done(u, a) { data[u] = data[u] || {}; data[u][a] = 2; save(); try { if (HUB.lesson) HUB.lesson(u, a); } catch (e) { /* 무시 */ } },")      # 207단계: 강의·활동 끝 → 오늘의 퀘스트

# 228단계: 테두리 줄이기 (앱 전체와 같은 규칙) — 한글 화면의 카드·단추에도
css += open('/home/claude/hub/src/flat.css', encoding='utf-8').read()
css += '\n.card.unit,.card.act,.card{border:0!important;border-bottom-width:0!important;background:#F4F6F7;box-shadow:none}\n.card.unit .go-ic,.card.act .go-ic{background:none!important;box-shadow:none!important;color:#B4BEC5!important}\n.card:active{transform:scale(.97)}\n'
css += '\n/* 239단계: Test Yourself 아이콘 — 뒤집히는 카드 */\n.ty-demo{position:relative;display:block;width:22px;height:30px;perspective:110px}.ty-cd{position:absolute;inset:0;transform-style:preserve-3d;animation:ty-cd 3.4s ease-in-out infinite}.ty-cd>i{position:absolute;inset:0;display:grid;place-items:center;border-radius:5px;background:#fff;box-shadow:0 0 0 2px currentColor;-webkit-backface-visibility:hidden;backface-visibility:hidden}.ty-cd>i.b{transform:rotateY(180deg)}.ty-cd svg{width:17px;height:17px}@keyframes ty-cd{0%,32%{transform:rotateY(0)}48%,82%{transform:rotateY(180deg)}98%,100%{transform:rotateY(360deg)}}@media (prefers-reduced-motion:reduce){.ty-cd{animation:none}}\n'
# 영어 음성 문장 파일과 똑같은 글: Hangeul → Hangul 모두, 한글(한국어 목소리) 끼워 읽기는 영어 문장으로 (tts/en 파일은 글자 그대로 찾음)
js = js.replace('Hangeul', 'Hangul')
_n1 = "['Today, we call it', { ko: '한글' }, 'South Korea celebrates Hangul Day every year on October ninth.']"
_n2 = "['You just read', { ko: '한글' }, 'Now, start Unit 1 to learn every letter.']"
assert js.count(_n1) == 1 and js.count(_n2) == 1, (js.count(_n1), js.count(_n2))
js = js.replace(_n1, "['Today, we call it Hangul.', 'South Korea celebrates Hangul Day every year on October ninth.']")
js = js.replace(_n2, "['You just read Hangul.', 'Now, start Unit 1 to learn every letter.']")
open('/home/claude/hub/build/hangul_module.js', 'w', encoding='utf-8').write(
    '  /* ═════════ Hangul (Learn to Read 한글) — runs in its own shadow root inside this app ═════════ */\n'
    + '  const HG_FONTS = ' + json.dumps(fonts) + ';\n'
    + '  const HG_CSS = ' + json.dumps(css, ensure_ascii=False) + ';\n'
    + js + '\n')
print('hangul module', len(js) // 1024, 'KB js,', len(css) // 1024, 'KB css')
