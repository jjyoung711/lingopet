W = '/home/claude/work2/'
src = open('/home/claude/snu/original.html', encoding='utf-8').read()
def rep(old, new, count=1):
    global src
    n = src.count(old)
    assert n == count, (n, old[:90])
    src = src.replace(old, new)
rd = lambda f: open(W + f, encoding='utf-8').read()
# CSS
rep('</style>\n</head>', rd('dogs.css') + rd('pet.css') + rd('srs.css') + rd('swipe.css') + rd('room.css') + '</style>\n</head>')
# title bar chip
rep('      <div class="tools" id="tools"></div>', '      <button id="btnMe" class="me-chip" type="button" aria-label="My Page"></button>\n      <div class="tools" id="tools"></div>')
# sound engine
rep("    return {\n      unlock, revive, setActive, watch,", rd('sound_ext.js') + "    return {\n      unlock, revive, setActive, watch, stall() { stale = true; },")
rep("sfx = ctx.createGain(); sfx.gain.value = 0.9;", "sfx = ctx.createGain(); sfx.gain.value = fxLevel();")
i = src.index('      sparkle() { if (!live()) return;'); j = src.index('\n', i) + 1
src = src[:j] + rd('sound_methods.js') + src[j:]
# Korean speech stops dog sounds
rep("    function say(text, lang) {\n", "    function say(text, lang) {\n      if (Sound.stopClips) Sound.stopClips();\n")
# modules
rep('  /* ───────── 공통: 오디오 활성화, 배경음악 버튼, 화면 높이 ───────── */',
    rd('dogs.js') + rd('sounds.js') + rd('core.js') + rd('srs.js') + rd('pet.js') + rd('srs_ui.js') + rd('swipe.js') + '\n  /* ───────── 공통: 오디오 활성화, 배경음악 버튼, 화면 높이 ───────── */')
# ── game hooks: coins (first right +1, each wrong −1) + spaced repetition (each word 3 rights, spaced) ──
rep("  function finishScreen(view, words, onAgain, onOther) {", "  function finishScreen(view, words, onAgain, onOther, extra) {")
rep("    const cards = fin.querySelector('.fin-cards');\n    words.forEach((w, i) => {", "    if (extra) fin.querySelector('.fin-cards').insertAdjacentHTML('beforebegin', extra);\n    const cards = fin.querySelector('.fin-cards');\n    words.forEach((w, i) => {")
# 1) 자모 게임
rep("    let L, v, topic, words, S, E, prog, hintBtn, ro;\n    function mount(view, tp) {\n      v = view; topic = tp; L = Life();",
    "    let L, v, topic, words, S, E, prog, hintBtn, ro, PS, Q, IND;\n    function mount(view, tp) {\n      v = view; topic = tp; L = Life(); PS = Pet.session('merge', tp);")
rep("      prog = progressBar(); Shell.sub(prog.el);\n      S = { idx: 0, word: null, blocks: [],", "      prog = progressBar(); Shell.sub(prog.el); IND = Study.indicator(); prog.el.appendChild(IND.el);\n      S = { idx: 0, word: null, blocks: [],")
rep("      setWord(0);\n    }\n    function unmount() { L.end(); if (ro) ro.disconnect(); clearTimeout(S.hintT); }",
    "      Study.whenReady(L, () => { Q = Study.session(topic, 'merge', words); setWord(Q.current()); });\n    }\n    function unmount() { L.end(); if (ro) ro.disconnect(); clearTimeout(S.hintT); }")
rep("    function setWord(i) {\n      S.run++;\n      S.idx = i; S.word = words[i];", "    function setWord(t) {\n      S.run++;\n      S.tk = t; S.idx = t.n; S.word = Q.word(t); S.miss = false; S.res = null;")
rep("      prog.set(i + 1, words.length, i);\n      E.art.innerHTML = artHTML(S.word.art);", "      Study.show(prog, Q); IND.set(t, Q.rights(t.id));\n      E.art.innerHTML = artHTML(S.word.art);")
rep("    function reject(tile, b, dx, dy) {\n      tile.state = 'moving';", "    function reject(tile, b, dx, dy) {\n      PS.wrong(S.idx); S.miss = true; artFx(E.art, 'il-nope');   // 한 번이라도 틀리면 이 단어는 오답으로 (다른 문제 2개 뒤에 다시)\n      tile.state = 'moving';")
rep("    async function wordDone() {\n      S.locked = true;", "    async function wordDone() {\n      PS.right(S.idx); artFx(E.art, 'il-pop');\n      S.res = Q.answer(S.tk, !S.miss); if (S.res && S.res.ok && !S.res.fill) IND.hit(S.res.right); Study.show(prog, Q);\n      S.locked = true;")
rep("      prog.set(S.idx + 1, words.length, S.idx + 1);\n      Sound.word();", "      Sound.word();")
rep("      if (S.idx + 1 >= words.length) { finishScreen(v, words, () => Shell.go(MergeGame, topic), () => Shell.go(Modes, topic)); hintBtn.disabled = true; return; }\n      setWord(S.idx + 1);",
    "      const nt = S.res && S.res.finished ? null : Q.next();\n      if (!nt) { IND.set(null); finishScreen(v, words, () => Shell.go(MergeGame, topic), () => Shell.go(Modes, topic), Q.summary()); hintBtn.disabled = true; return; }\n      setWord(nt);")
# 2) 음절 게임
rep("    let L, v, topic, S, E, prog, ro;\n    const sylls", "    let L, v, topic, S, E, prog, ro, PS, Q, IND;\n    const sylls")
src_i = src.index("    let L, v, topic, S, E, prog, ro, PS, Q, IND;")
k = src.index("      v = view; topic = tp; L = Life();", src_i)
src = src[:k] + "      v = view; topic = tp; L = Life(); PS = Pet.session('syllable', tp);" + src[k + len("      v = view; topic = tp; L = Life();"):]
rep("      prog = progressBar(); Shell.sub(prog.el);\n      S = { order: shuffle(wordsFor(tp, 'syllable')),", "      prog = progressBar(); Shell.sub(prog.el); IND = Study.indicator(); prog.el.appendChild(IND.el);\n      S = { order: shuffle(wordsFor(tp, 'syllable')),")
rep("      setQuestion(0);\n    }", "      Study.whenReady(L, () => { Q = Study.session(topic, 'syllable', wordsFor(topic, 'syllable')); setQuestion(Q.current()); });\n    }")
rep("    function setQuestion(i) {\n      S.run++;\n      S.idx = i; S.word = S.order[i]; S.sel = []; S.flying = 0; S.locked = false;\n      prog.set(i + 1, S.order.length, i);",
    "    function setQuestion(t) {\n      S.run++;\n      S.tk = t; S.idx = t.n; S.word = Q.word(t); S.res = null; S.sel = []; S.flying = 0; S.locked = false;\n      Study.show(prog, Q); IND.set(t, Q.rights(t.id));")
rep("      if (guess === S.word.ko.normalize('NFC')) {\n        slots.forEach", "      if (guess === S.word.ko.normalize('NFC')) {\n        PS.right(S.idx); artFx(E.art, 'il-pop');\n        S.res = Q.answer(S.tk, true); if (S.res && !S.res.fill) IND.hit(S.res.right); Study.show(prog, Q);\n        slots.forEach")
i0 = src.index("        if (S.idx + 1 >= S.order.length) { finishScreen(v, S.order,")
i1 = src.index("      } else {\n        slots.forEach((s) => s.classList.add('wrong'));", i0)
src = src[:i0] + "        advance();\n" + src[i1:]
i0 = src.index("      } else {\n        slots.forEach((s) => s.classList.add('wrong'));")
i1 = src.index("        S.sel = []; S.locked = false; refreshLast();\n      }\n    }\n", i0) + len("        S.sel = []; S.locked = false; refreshLast();\n      }\n    }\n")
src = src[:i0] + rd('syl_wrong.js') + src[i1:]
# 3) 소나기 게임
rep("    let L, v, topic, words, E, S, ro, raf = 0,", "    let PS, Q, RP, L, v, topic, words, E, S, ro, raf = 0,")
rep("      const sc = h('div', 'score', '점수 <b>0</b>'); scoreEl = sc.querySelector('b'); Shell.sub(sc);",
    "      const sc = h('div', 'score', '점수 <b>0</b>'); scoreEl = sc.querySelector('b'); Shell.sub(sc);\n      RP = h('div', 'sr-rain', '<span class=\"pnum\"><b>0</b>/<span>0</span></span><div class=\"bar\" aria-hidden=\"true\"><i></i></div>'); $('subbar').appendChild(RP);\n      Study.whenReady(L, () => { Q = Study.session(topic, 'rain', wordsFor(topic, 'rain')); Q.dropAll(); rainProg(); });")
rep("    function unmount() {\n      L.end(); cancelAnimationFrame(raf);", rd('rain_ext.js') + "    function unmount() {\n      if (Q) Q.dropAll();\n      L.end(); cancelAnimationFrame(raf);")
i0 = src.index("    function drawWord() {\n      const onScreen = new Set(S.cards.map((c) => c.word.ko));")
i1 = src.index("      return null;\n    }\n", i0) + len("      return null;\n    }\n")
src = src[:i0] + """    function drawWord() {   // 간격 반복 대기열에서 꺼냄 (화면에 있는 단어는 빼고)
      if (!Q || S.ending) return null;
      const t = Q.next(S.cards.map((c) => c.word.id));
      if (!t) return null;
      const w0 = Q.word(t);
      return { id: t.id, ko: w0.ko.normalize('NFC'), en: w0.en, t, rights: Q.rights(t.id) };
    }
""" + src[i1:]
rep("      el.remove(); S.deck.unshift(word);\n      return false;", "      el.remove(); Q.drop(word.t);\n      return false;")
rep("      card.appendChild(txt); el.appendChild(card);", "      card.appendChild(txt); el.appendChild(card);\n      el.appendChild(h('span', 'rn-dots' + (word.t.fill ? ' fill' : ''), [0, 1, 2].map((k) => `<i class=\"${k < word.rights ? 'on' : ''}\"></i>`).join('')));")
rep("      const c = { word, el, card, txt, state: 'fall', p: 0, x: 0, cx: 0, y: 0, w: 0, h: 0, at: 0 };", "      const c = { word, el, card, txt, state: 'fall', p: 0, x: 0, cx: 0, y: 0, w: 0, h: 0, at: 0, q: ++S.seq };")
rep("      S.score += CONFIG.rain.points;", "      S.score += CONFIG.rain.points;\n      PS.right('c' + c.q);\n      rainAnswer(c, true);")
rep("    function land(c) {\n      c.state = 'landed'; c.at = S.t;", "    function land(c) {\n      rainAnswer(c, false);   // 놓친 단어는 오답으로 (다른 문제 2개 뒤에 다시)\n      c.state = 'landed'; c.at = S.t;")
rep("      else feedback('wrong', 360);", "      else { feedback('wrong', 360); PS.wrong('typed' + (++S.wseq)); }")
rep("    function begin() {\n      for (const c of S.cards) c.el.remove();", "    function begin() {\n      if (!Q) return;\n      for (const c of S.cards) c.el.remove();")
rep("      S.score = 0; scoreEl.textContent = '0';", "      S.score = 0; S.seq = 0; S.wseq = 0; S.ending = false; PS = Pet.session('rain', topic); Q.dropAll(); rainProg(); scoreEl.textContent = '0';")
rep("      if (S.t >= S.nextSpawn) {", "      if (!S.ending && S.t >= S.nextSpawn) {")
# cover: My Page button
rep("  const Cover = {\n    id: 'cover',", "  const Cover = {\n    id: 'cover',\n    unmount() { if (this.off) this.off(); },")
rep('        <button class="cta cv-go" type="button" lang="ko">시작하기</button>', '        <button class="cta cv-go" type="button" lang="ko">시작하기</button>\n        <button class="ghost cv-me" type="button"></button>')
rep("      v.querySelector('.cv-go').addEventListener('click', () => Shell.go(Home));",
    """      v.querySelector('.cv-go').addEventListener('click', () => Shell.go(Home));
      const me = v.querySelector('.cv-me');
      const paintMe = () => { const PS = Pet.S, PD = PS.dog; me.innerHTML = PS.profile && PD
        ? `<span class="me-av" style="--tint:${BREEDS[breedOf(PD.breed)].tint}">${PD.status === 'home' ? dogHead(PD.breed, 'face') : IC.paw}</span><span>${esc(PD.name)} · My Page</span><span class="pts">${coinIc()}${PS.coins.balance}</span>`
        : `<span class="me-av">${IC.paw}</span><span>My Page · Adopt a pet</span>`; };
      paintMe(); const offMe = Pet.on(paintMe); this.off = offMe;
      me.addEventListener('click', openMe);""")
rep("<p class=\"cv-meta\" lang=\"ko\">${TOPICS.length}개 단원 · 단어 ${n}개 · 게임 3가지</p>", "<p class=\"cv-meta\" lang=\"ko\">${TOPICS.length}개 단원 · 단어 ${n}개 · 게임 3가지 · 펫 키우기</p>")
# spaced repetition: home banner, unit card, word status
rep("        grid.appendChild(card);\n      });\n      v.appendChild(wrap);", "        grid.appendChild(card);\n      });\n      Study.tocBadges(grid);\n      v.appendChild(wrap);")
rep("      const wrap = h('section', 'modes', '<h2 class=\"h-title\">게임</h2>');", "      const wrap = h('section', 'modes', '<h2 class=\"h-title\">게임</h2>');\n      Study.unitNote(wrap, tp);")
rep("        cards.appendChild(c);\n      });\n      wrap.appendChild(list);", "        cards.appendChild(c);\n      });\n      Study.decorate(cards, tp);\n      wrap.appendChild(list);")
# ── detailed word pictures: Fluent Emoji (MIT) + drawn scenes; flags stay Twemoji ──
i = src.index('  const ART = {'); j = src.index('\n', i)
src = src[:i] + '  const ART = ' + rd('art.json') + ';' + src[j:]
rep("  function artHTML(name) { const svg = ART[name]; return svg ? `<span class=\"emo\">${svg}</span>` : ''; }",
    "  let artSeq = 0;   // 같은 그림이 한 화면에 여러 번 나와도 그라데이션 id가 겹치지 않게\n  function artSvg(name) { const svg = ART[name]; if (!svg) return ''; if (svg.indexOf('id=\"') < 0) return svg; const k = '_' + (++artSeq).toString(36); return svg.replace(/(id=\"|url\\(#|href=\"#)([^\"\\)]+)/g, (m, a, b) => a + b + k); }\n  function artHTML(name) { const svg = artSvg(name); return svg ? `<span class=\"emo\">${svg}</span>` : ''; }")
rep("map((k) => `<span class=\"cv-ic\">${ART[k]}</span>`)", "map((k) => `<span class=\"cv-ic\">${artSvg(k)}</span>`)")
rep('{ ko: "밑", en: "under, bottom", art: "below" }', '{ ko: "밑", en: "under, bottom", art: "under" }')
rep('<p class="cv-credit">그림 Twemoji (CC BY 4.0)</p>', '')
rep(".art .emo svg,.thumb .emo svg{display:block;width:60%;height:60%;object-fit:contain}", ".art .emo svg,.thumb .emo svg{display:block;width:60%;height:60%;object-fit:contain}\n.art .emo svg.il,.thumb .emo svg.il{width:100%;height:100%}\n.cv-ic svg.il{width:42px;height:32px}\n.art.il-pop .emo svg{animation:il-pop .55s cubic-bezier(.3,1.5,.5,1)}\n.art.il-nope .emo svg{animation:il-nope .38s ease}\n@keyframes il-pop{0%{transform:scale(1)}40%{transform:scale(1.07)}100%{transform:scale(1)}}\n@keyframes il-nope{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}\n@media (prefers-reduced-motion:reduce){.art.il-pop .emo svg,.art.il-nope .emo svg{animation:none}}")
rep("  function artHTML(name) { const svg = artSvg(name); return svg ? `<span class=\"emo\">${svg}</span>` : ''; }", "  function artHTML(name) { const svg = artSvg(name); return svg ? `<span class=\"emo\">${svg}</span>` : ''; }\n  function artFx(el, k) { if (!el) return; el.classList.remove('il-pop', 'il-nope'); void el.offsetWidth; el.classList.add(k); }   // 정답·오답 때만 그림이 한 번 반응")
# ── word swipe mode ──
rep("    return { say, stop, unlock, revive };\n  })();", "    return { say, stop, unlock, revive, voice: (l) => { if (!voices[l]) pickVoices(); return voices[l]; } };\n  })();")
rep("      Study.unitNote(wrap, tp);", "      Study.unitNote(wrap, tp);\n      wrap.prepend(h('h2', 'h-title', '단어 익히기'), Swipe.modeCard(tp));")
open('/home/claude/snu/build2/index.html', 'w', encoding='utf-8').write(src)
s = src; i = s.index('<script>') + 8; j = s.index('</script>')
open('/home/claude/snu/build2/app.js', 'w', encoding='utf-8').write(s[i:j])
print('ok', len(src))
