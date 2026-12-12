  /* ═════════ Syllable Game — 음절을 끌어서 네모칸에 놓기 (어휘 단원 · 한글 범위가 같은 게임을 씀) ═════════
     tp = { id, name, words:[{ ko, en, art | pic }] }  +  한글에서 열 때: { app:'hangul', game, title, exit(), done(r), again(), decoys(ko), cap, listen }
     · 음절(타일)을 누른 채 끌어서 빈 칸에 놓아야 들어감. 그냥 누르기만 해서는 움직이지 않음
     · 칸 밖에 놓거나 끌기가 취소되면 제자리로 (오답 아님, 코인 그대로). 찬 칸에는 놓을 수 없음(덮어쓰지 않음)
     · 칸에 놓은 음절은 확정 전까지 다시 끌어 옮기거나 밖으로 끌어내 제자리로 돌릴 수 있음
     · 칸이 다 차면 검사(기존 규칙: 단어 전체): 다 맞으면 성공. 틀린 음절은 흔들리고 제자리로 돌아가며 맞은 음절은 그 칸에 확정.
       오답 차감은 문제당 한 번, 성공 보상은 단어당 한 번
     · 타일마다 고유 번호 → '바나나'의 '나' 두 개는 서로 다른 타일
     · 위치는 놓는 순간의 실제 칸 좌표(getBoundingClientRect)로 판정 → 화면 크기·스크롤이 바뀌어도 맞음
     · 키보드: 음절에서 Enter/Space = 집기 → 칸에서 Enter/Space = 놓기 · Esc = 취소 · 칸에 놓인 음절에서 Backspace = 되돌리기 */
  /* 23단계: 끌어 놓는 게임의 타일 자리 = 칸 바로 밑의 낮은 띠(끄는 거리를 줄임). 크기 t인 타일 n개가 흩어져 들어갈 높이 (어휘의 자모 게임도 씀) */
  function nearBand(W, n, t, gk, gp) {
    const pad = t * 0.56 + 4, sep = t * gk + gp, per = Math.max(1, Math.floor((W - 2 * pad) / (sep * 1.1)) + 1), rows = Math.ceil(n / per);      // 한 줄에 다 들어가도 흩어질 여유를 둠
    return Math.round(2 * pad + sep * (rows - 1) + Math.max(sep * 1.15, t));
  }
  const SylDrag = (() => {
    const isSyl = (c) => /[가-힣]/.test(c);
    const toks = (ko) => Array.from(String(ko).normalize('NFC'));
    let L, v, tp, S, E, prog, ro, PS, Q, words, HG, BW;      // BW = Build the Word: 영어 뜻을 보고 음절을 끌어 넣기 (정답 + 헷갈리는 음절 2개, 놓는 즉시 판정, 음절·단어 발음)
    const exit = () => (tp.exit ? tp.exit() : Shell.go(Modes, tp.base || tp));
    const qkey = () => `${tp.game || 'syllable'}:${tp.id}:${Q && Q.session ? Q.session.id : ''}:${S && S.tk ? S.tk.n : 0}`;      // 발음 요청을 구분: 게임·단원·판·문제
    const sayEn = (again) => (S && S.word ? AudioHub.say({ text: S.word.en, lang: 'en', key: qkey() + (again ? ':en-again' : ':en') }) : Promise.resolve(false));
    const picOf = (w) => (w.pic != null ? w.pic : artHTML(w.art));
    const sayKo = (ko) => L.guard(HG ? WordVoice.play(ko) : Speech.say(ko, 'ko'));
    /* 타일 한 장의 소리. 중국어: 정답 글자만, 그 낱말 병음에서 그 글자 몫의 녹음 음절 (덤 글자는 소리 없음) */
    const tileVoice = (tile, tag, k) => {
      if (S.word && S.word.zv) { const i = k != null ? k : S.slots.findIndex((x) => x.ch === tile.ch); return ZV.tileSay(S.word, i < 0 ? null : i, qkey() + tag, tile.ch); }      // 229단계: 덤 글자도 기기 음성으로
      return AudioHub.say({ text: tile.ch, lang: 'ko', key: qkey() + tag });
    };
    const SPEAK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6.5 9H3v6h3.5L11 19z" fill="currentColor"/><path d="M15.5 8.8a4.6 4.6 0 0 1 0 6.4M18.300 6a8.500 8.500 0 0 1 0 12"/></svg>';

    function mount(view, t) {
      v = view; tp = t; L = Life(); PS = null; Q = null; HG = tp.app === 'hangul'; BW = !!tp.build;
      words = (HG ? tp.words.slice() : wordsFor(tp, 'syllable')).filter((w) => !BW || (w.en && (w.jv || w.zv || toks(w.ko).some(isSyl))));      // Check the Meaning: 영어 뜻이 있는 단어만 (한글 Total Review도)
      Shell.title(HG ? (tp.title || 'Picture Game') : gameTitle(BW ? 'build' : 'syllable', tp));      // 229단계: 게임 제목 = 게임 이름만 (세 언어 같게) Shell.back(exit); Sound.song('uke');
      prog = progressBar(); Shell.sub(prog.el);
      S = { word: null, tiles: [], slots: [], drag: null, kb: null, locked: false, run: 0, t: 68, s: 72, fw: 0, fh: 0, miss: false, clean: 0, asked: 0 };
      v.innerHTML = `<div class="sy sd${BW ? ' bw' : ''}"><div class="sd-top">${BW ? `<figure class="art" hidden></figure><p class="bw-en" lang="en"></p><button class="sd-say icon-btn" type="button" aria-label="Listen again">${SPEAK}</button>` : `<figure class="art" role="img" aria-label="Word picture"></figure>${HG ? `<button class="sd-say icon-btn" type="button" aria-label="Listen again">${SPEAK}</button>` : ''}`}</div>
        <div class="sy-answer"><div class="sy-slots" role="group" aria-label="Boxes"></div><p class="sy-meaning" lang="en" aria-live="polite"></p></div>
        <div class="sy-field"></div></div>`;      // 23단계: 영어 지시문 없음
      const root = v.firstElementChild;
      E = { root, art: root.querySelector('.art'), slots: root.querySelector('.sy-slots'), meaning: root.querySelector('.sy-meaning'), field: root.querySelector('.sy-field'), say: root.querySelector('.sd-say'), en: root.querySelector('.bw-en') };
      if (E.say) E.say.addEventListener('click', () => { if (!S.word) return; if (BW) sayEn(true); else sayKo(S.word.ko); });
      L.on(document, 'keydown', (e) => { if (e.key === 'Escape' && S.kb != null) { e.stopPropagation(); kbCancel(); } });
      if ('ResizeObserver' in window) { ro = new ResizeObserver(() => L.later(() => { if (Math.abs(E.field.clientWidth - S.fw) > 4) fit(); if (Math.abs(E.field.clientWidth - S.fw) > 4 || Math.abs(E.field.clientHeight - S.fh) > 4) layout(false); else place(false); }, 100)); ro.observe(E.field); ro.observe(E.slots); }
      L.on(window, 'scroll', () => place(false), { passive: true });
      Study.whenReady(L, () => {
        if (!words.length) { E.root.innerHTML = '<p class="sd-how">No words available yet.</p>'; return; }
        Q = Study.session(tp, tp.game || 'syllable', words);
        setQuestion(Q.current());
      });
    }
    function unmount() { cancelDrag(); L.end(); if (ro) ro.disconnect(); if (PS) PS.close(); if (HG) WordVoice.stop(); }

    /* 보기 음절: 정답 음절 + 헷갈리는 음절 2개 (한글 범위는 그 범위의 규칙으로, 어휘는 같은 단원의 다른 단어에서) */
    function decoysFor(word) {
      if (word.jv) return JV.decoys(word, words, CONFIG.syllableDecoys);
      if (word.zv) return ZV.decoys(word, words, CONFIG.syllableDecoys);      // 227단계: 같은 단원 → 같은 급수의 한자      // 170단계: 같은 묶음 다른 낱말의 박
      const ans = toks(word.ko).filter(isSyl);
      if (tp.decoys) return RecSyl.pick(tp.decoys(word.ko).filter((c) => !ans.includes(c)), ans, CONFIG.syllableDecoys);      // 68단계: 녹음 있는 음절만
      const all = [...new Set(words.flatMap((w) => toks(w.ko).filter(isSyl)))].filter((c) => !ans.includes(c));
      const related = shuffle([...new Set(words.filter((w) => w !== word && toks(w.ko).some((c) => ans.includes(c))).flatMap((w) => toks(w.ko).filter(isSyl)))].filter((c) => !ans.includes(c)));
      const out = related.slice(0, 1);
      for (const c of shuffle(all.slice())) { if (out.length >= CONFIG.syllableDecoys) break; if (!out.includes(c) && RecSyl.has(c)) out.push(c); }
      return RecSyl.pick(out, ans, CONFIG.syllableDecoys);      // 68단계: 녹음 있는 음절만 (모자라면 닮은 녹음 음절로)
    }
    const tileOf = (id) => S.tiles[id];
    const fieldPt = (el) => { const f = E.field.getBoundingClientRect(), c = centerOf(el); return { x: c.x - f.left, y: c.y - f.top }; };

    function setQuestion(t) {
      S.run++; cancelDrag(); S.kb = null;
      S.tk = t; S.word = Q.word(t); S.locked = false; S.miss = false; S.asked++; window.__sdNow = S.word.ko;      // 시험용: 지금 문제의 단어
      if (PS) PS.close();
      PS = Attempt.make({ app: HG ? 'hangul' : 'snu', game: tp.game || 'syllable', cid: tp.id + ':' + S.word.ko, kind: 'build', bar: prog.el, limitMs: 6000 + 2500 * Math.max(1, toks(S.word.ko).filter(isSyl).length || toks(S.word.ko).length), why: HG ? undefined : GAME_NAMES[tp.game || 'syllable'] });      // 276단계: 음절 수만큼 시간 (한 음절 2.5초 + 6초)
      Study.show(prog, Q);
      E.art.innerHTML = picOf(S.word); E.art.dataset.art = S.word.art || '';
      if (S.word.zv && !BW) E.art.setAttribute('aria-label', S.word.zv.pictureDescriptionEn || 'Word picture');      // 227단계: 그림 설명 (정답 한자는 넣지 않음)
      E.slots.replaceChildren(); E.slots.classList.remove('shake');
      E.meaning.textContent = ''; E.meaning.classList.remove('show'); E.root.classList.remove('rv');
      if (BW) { E.en.textContent = S.word.en; S.wordSaid = false; if (S.word.zv) { const hn = ZV.hint(S.word); if (hn) E.en.appendChild(h('small', 'zv-hint', esc(hn))); } }      // 영어 뜻만 보여 줌 (한국어 정답은 처음부터 보이지 않음)
      S.slots = [];
      (S.word.jv ? S.word.jv.mora : S.word.zv ? [...S.word.ko] : toks(S.word.ko)).forEach((ch) => {      // 227단계: 중국어 = 한자 한 글자가 한 칸 (谢谢 = 두 칸)      // 170단계: 일본어 = 발음 박(moraTiles) 하나가 한 칸
        if (!S.word.jv && !S.word.zv && !isSyl(ch)) { E.slots.appendChild(h('span', ch.trim() ? 'sd-fix' : 'sd-gap', ch.trim() ? esc(ch) : '')); return; }
        const k = S.slots.length, el = h('div', 'sy-slot');
        el.dataset.k = k; el.setAttribute('role', 'button'); el.setAttribute('aria-label', `Box ${k + 1}, empty`); el.tabIndex = -1;
        el.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && S.kb != null) { e.preventDefault(); kbDrop(k); } });
        el.addEventListener('click', () => { if (S.kb != null) kbDrop(k); });      // 보조 입력: 음절을 골라 둔 뒤 빈 칸을 누름
        E.slots.appendChild(el);
        S.slots.push({ k, ch, el, tile: null, locked: false });
      });
      E.field.replaceChildren(); E.field.classList.add('placing');
      const ans = S.slots.map((s) => s.ch);
      const dec = decoysFor(S.word); (window.__sylDec = window.__sylDec || []).push([S.word.ko, dec.slice()]); if (window.__sylDec.length > 200) window.__sylDec.splice(0, 100);      // 확인용
      S.tiles = shuffle(ans.concat(dec)).map((ch, id) => {      // 23단계: Build the Word도 헷갈리는 음절 2개를 섞음
        const ghost = h('span', 'sd-ghost'); ghost.setAttribute('aria-hidden', 'true'); E.field.appendChild(ghost);
        const el = h('button', 'sy-tile sd-tile', S.word.zv ? ZV.ruby(ch, ZV.pyOf(ch, S.word)) : esc(ch));      // 230단계: 중국어 한자 타일 = 위에 병음 (같이 움직임)
        el.type = 'button'; el.lang = S.word.jv ? 'ja' : S.word.zv ? 'zh-Hans' : 'ko'; el.dataset.id = id; el.dataset.ch = ch; el.setAttribute('aria-label', `${S.word.zv ? 'Character' : 'Syllable'} ${ch}`);
        const r = Math.round((Math.random() * 2 - 1) * 60) / 10;
        el.style.setProperty('--r', r + 'deg'); el.style.setProperty('--d', (id * 45) + 'ms'); ghost.style.setProperty('--r', r + 'deg');
        const tile = { id, ch, el, ghost, r, x: 0, y: 0, slot: null, locked: false };
        el.addEventListener('pointerdown', (e) => down(e, tile));
        el.addEventListener('pointermove', (e) => move(e, tile));
        el.addEventListener('pointerup', (e) => up(e, tile, false));
        el.addEventListener('pointercancel', (e) => up(e, tile, true));
        el.addEventListener('lostpointercapture', (e) => { if (S.drag && S.drag.tile === tile && S.drag.pid === e.pointerId) up(e, tile, true); });
        el.addEventListener('contextmenu', (e) => e.preventDefault());
        el.addEventListener('dragstart', (e) => e.preventDefault());
        el.addEventListener('keydown', (e) => kbKey(e, tile));
        E.field.appendChild(el);
        return tile;
      });
      fit(); layout(true);
      void E.field.offsetWidth; E.field.classList.remove('placing');
      const first = BW ? L.wait(300).then(() => true) : HG || tp.listen ? L.wait(420).then(() => sayKo(S.word.ko)).then((r) => r !== false) : L.wait(300).then(() => true);
      PS.start(first);
      if (BW) { const run = S.run; L.later(() => { if (run === S.run) sayEn(false); }, 350); }      // ① 새 문제: 영어 뜻을 영어 음성으로 한 번 (그동안에도 끌 수 있음)
    }
    /* 타일 띠의 높이: 이 문제의 타일 수만큼만 (칸 바로 밑, 칸과 띠는 화면 가운데에 모임) */
    function fit() { const W = E.field.clientWidth || E.root.clientWidth || 340; S.tt = W >= 520 ? 76 : 68; E.field.style.height = nearBand(W, S.tiles.length, S.tt, 1.12, 12) + 'px'; }
    /* 흩어 놓기 (제자리 좌표를 새로 정함) + 칸에 놓인 타일은 칸 가운데로 */
    function layout(fresh) {
      const Wd = E.field.clientWidth, Hd = E.field.clientHeight;
      if (!Wd || !Hd || !S.tiles.length) return;
      /* 94단계: 새로 흩어 놓는 것은 새 문제이거나 폭이 실제로 바뀔 때만 (회전 등). 높이만 조금 바뀌면 자리를 비율대로 옮기기만 함
         → 칸 크기를 바꾸면 띠 높이가 바뀌고 다시 흩어 놓는 되풀이로 타일이 계속 춤추던 것 (단어에 따라 생김) */
      const reflow = !fresh && S.norm && S.norm.length === S.tiles.length && Math.abs(Wd - (S.fw || 0)) <= 4;
      if (reflow) {
        S.fh = Hd;
        S.tiles.forEach((tile, i) => { tile.x = S.norm[i].x * Wd; tile.y = S.norm[i].y * Hd; tile.ghost.style.left = tile.x.toFixed(1) + 'px'; tile.ghost.style.top = tile.y.toFixed(1) + 'px'; });
        place(false); window.__sdReflow = (window.__sdReflow || 0) + 1; return;
      }
      S.fw = Wd; S.fh = Hd; window.__sdScatter = (window.__sdScatter || 0) + 1;
      const base = Math.sqrt((Wd * Hd) / (S.tiles.length * 3.2));
      const { pts, t } = scatter(Wd, Hd, S.tiles.length, Math.max(52, Math.min(80, S.tt || base)), 1.12, 12);
      S.norm = pts.map((p) => ({ x: p.x / Wd, y: p.y / Hd }));
      S.t = Math.round(t);
      const nS = S.slots.length, fixes = E.slots.querySelectorAll('.sd-fix,.sd-gap').length, Wr = E.root.clientWidth || 360, sg = nS >= 5 ? 8 : 12;
      S.s = Math.max(40, Math.min(Math.round(Math.max(58, Math.min(78, S.t * 1.04))), Math.floor((Wr - 4 - (nS - 1 + fixes) * sg) / Math.max(1, nS + fixes * 0.42))));
      E.slots.style.gap = sg + 'px';
      E.root.style.setProperty('--t', S.t + 'px'); E.root.style.setProperty('--s', S.s + 'px');
      S.tiles.forEach((tile, i) => { tile.x = pts[i].x; tile.y = pts[i].y; tile.ghost.style.left = tile.x.toFixed(1) + 'px'; tile.ghost.style.top = tile.y.toFixed(1) + 'px'; });
      place(!fresh);
    }
    /* 타일을 지금 있어야 할 곳(제자리 또는 칸 가운데)에 둠 — 칸 좌표는 그때그때 실제 위치에서 */
    function place(anim, only) {
      if (!S || !S.tiles) return;
      S.tiles.forEach((tile) => {
        if (only && tile !== only) return;
        if (S.drag && S.drag.tile === tile) return;
        const inSlot = tile.slot != null, p = inSlot ? fieldPt(S.slots[tile.slot].el) : { x: tile.x, y: tile.y };
        tile.el.classList.toggle('no-anim', !anim);
        tile.el.style.left = p.x.toFixed(1) + 'px'; tile.el.style.top = p.y.toFixed(1) + 'px';
        tile.el.style.transform = '';
        if (inSlot) tile.el.classList.add('live');
        tile.el.classList.toggle('in-slot', inSlot); tile.el.classList.toggle('ok', !!tile.locked);
        tile.ghost.classList.toggle('show', inSlot);
        { const nm = S.word && S.word.zv ? 'Character' : 'Syllable'; tile.el.setAttribute('aria-label', inSlot ? `${nm} ${tile.ch}, in box ${tile.slot + 1}` : `${nm} ${tile.ch}`); }
        if (!anim) { void tile.el.offsetWidth; tile.el.classList.remove('no-anim'); }
      });
      S.slots.forEach((s) => { s.el.classList.toggle('res', s.tile != null); s.el.setAttribute('aria-label', `Box ${s.k + 1}, ${s.tile == null ? 'empty' : tileOf(s.tile).ch}`); s.el.tabIndex = S.kb != null && s.tile == null ? 0 : -1; });
    }
    /* 놓을 수 있는 빈 칸 가운데 (x, y)에 가장 가까운 칸 — 칸 크기의 0.75배 안쪽일 때만 */
    function slotAt(x, y) {
      let best = null, bd = Infinity;
      for (const s of S.slots) {
        if (s.tile != null || s.locked) continue;
        const c = centerOf(s.el), d = Math.hypot(c.x - x, c.y - y), r = s.el.getBoundingClientRect();
        if (d < Math.max(r.width, 44) * 0.78 && d < bd) { bd = d; best = s; }
      }
      return best;
    }
    const hot = (s) => S.slots.forEach((o) => o.el.classList.toggle('hot', o === s));

    /* ── 끌기 ── */
    function down(e, tile) {
      if (S.locked || tile.locked || S.drag || (e.button != null && e.button > 0)) return;
      e.preventDefault(); kbCancel();
      try { tile.el.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
      const c = centerOf(tile.el);
      S.drag = { tile, pid: e.pointerId, sx: e.clientX, sy: e.clientY, ox: c.x - e.clientX, oy: c.y - e.clientY, moved: false, run: S.run };
      tile.el.classList.add('drag', 'live'); tile.el.classList.remove('no-anim');
      Sound.pop && Sound.pop();
    }
    function move(e, tile) {
      const d = S.drag; if (!d || d.tile !== tile || d.pid !== e.pointerId) return;
      e.preventDefault();
      const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
      if (!d.moved && Math.hypot(dx, dy) > 6) d.moved = true;
      tile.el.style.transform = `translate(${dx}px,${dy}px) rotate(0deg) scale(1.1)`;
      hot(d.moved ? slotAt(e.clientX + d.ox, e.clientY + d.oy) : null);
    }
    function up(e, tile, cancel) {
      const d = S.drag; if (!d || d.tile !== tile || (e && d.pid !== e.pointerId)) return;
      S.drag = null; hot(null);
      try { tile.el.releasePointerCapture(d.pid); } catch (err) { /* 무시 */ }
      tile.el.classList.remove('drag');
      if (d.run !== S.run || S.locked) { place(true, tile); return; }
      const target = !cancel && d.moved && e ? slotAt(e.clientX + d.ox, e.clientY + d.oy) : null;
      /* 화면 좌표를 유지한 채 left/top 기준으로 바꿔서, 놓인 자리에서 목적지까지 부드럽게 */
      if (e && d.moved) { const f = E.field.getBoundingClientRect(); tile.el.classList.add('no-anim'); tile.el.style.left = (e.clientX + d.ox - f.left).toFixed(1) + 'px'; tile.el.style.top = (e.clientY + d.oy - f.top).toFixed(1) + 'px'; tile.el.style.transform = ''; void tile.el.offsetWidth; tile.el.classList.remove('no-anim'); }
      if (target) drop(tile, target);
      else if (cancel || !d.moved) { place(true, tile); if (!cancel) { window.__sylTap = (window.__sylTap || 0) + 1; tileVoice(tile, ':tap' + tile.id + ':' + (S.tapN = (S.tapN || 0) + 1)); } if (BW && !cancel && !tile.locked) pick(tile); }      // 57단계: 음절 칸을 누르면 그 음절 소리 (선생님 녹음)      // 그냥 누르기·취소: 있던 자리 그대로. Build the Word에서는 누르면 '고름' → 빈 칸을 누르면 놓임
      else {                                                                    // 칸이 아닌 곳에 놓음: 칸에서 꺼낸 것이면 제자리로, 아니면 그대로 제자리
        if (tile.slot != null) { S.slots[tile.slot].tile = null; tile.slot = null; Sound.back && Sound.back(); }
        place(true);
      }
    }
    function cancelDrag() { if (S && S.drag) { const t = S.drag.tile; S.drag = null; t.el.classList.remove('drag'); S.slots.forEach((o) => o.el.classList.remove('hot')); place(true, t); } }
    function pick(tile) { if (S.kb === tile.id) { kbCancel(); return; } kbCancel(); S.kb = tile.id; tile.el.classList.add('sel', 'live'); place(true); }
    function drop(tile, slot) {
      if (slot.tile != null || slot.locked || tile.locked) { place(true, tile); return; }     // 찬 칸은 덮어쓰지 않음
      if (BW) {                                                                 // 놓는 순간 그 칸의 음절인지 바로 판정
        if (tile.ch !== slot.ch) {                                              // 틀린 칸: 짧은 효과음 + 흔들림 → 제자리로 (발음은 요청하지 않음)
          if (!S.miss) { S.miss = true; PS.wrong(); }
          Review.miss(rvWord(HG ? (tp.game || 'hg-meaning') : 'build', S.word, S.slots.map((s) => (s === slot ? tile.ch : s.tile != null ? tileOf(s.tile).ch : '□')).join(''), null, { art: picOf(S.word) }));      // 20단계: 어느 칸에 무엇을 놓았는지
          Sound.error(); tile.el.classList.remove('wrong'); void tile.el.offsetWidth; tile.el.classList.add('wrong');
          const run = S.run; L.later(() => { tile.el.classList.remove('wrong'); if (run === S.run && tile.slot == null) place(true, tile); }, 240);
          return;
        }
        tile.slot = slot.k; slot.tile = tile.id; tile.locked = true; slot.locked = true;
        Sound.pop(); place(true);
        tileVoice(tile, ':tile' + tile.id, slot.k);       // ② 맞게 놓인 음절을 한 번 (타일마다 다른 요청 → '나'가 두 개여도 둘 다 남)
        if (S.slots.every((x) => x.locked)) bwDone();
        return;
      }
      if (tile.slot != null) S.slots[tile.slot].tile = null;
      tile.slot = slot.k; slot.tile = tile.id;
      Sound.tap();
      place(true);
      if (S.slots.every((s) => s.tile != null)) { const run = S.run; L.later(() => { if (run === S.run && !S.locked && !S.drag && S.slots.every((s) => s.tile != null)) check(); }, 300); }
    }

    /* ── 키보드: 집기 → 칸 고르기 → 놓기 ── */
    function kbKey(e, tile) {
      if (S.locked || tile.locked) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (S.kb === tile.id) { kbCancel(); return; }
        kbCancel(); S.kb = tile.id; tile.el.classList.add('sel', 'live'); place(true);
        const s = S.slots.find((o) => o.tile == null); if (s) s.el.focus({ preventScroll: true });
      } else if ((e.key === 'Backspace' || e.key === 'Delete') && tile.slot != null) {
        e.preventDefault(); S.slots[tile.slot].tile = null; tile.slot = null; Sound.back && Sound.back(); place(true); tile.el.focus({ preventScroll: true });
      }
    }
    function kbDrop(k) { const tile = tileOf(S.kb), slot = S.slots[k]; kbCancel(); if (tile && slot) { drop(tile, slot); const nx = S.tiles.find((t) => t.slot == null && !t.locked); if (nx && !S.locked) nx.el.focus({ preventScroll: true }); } }
    function kbCancel() { if (S.kb == null) return; const t = tileOf(S.kb); S.kb = null; if (t) { t.el.classList.remove('sel'); t.el.focus({ preventScroll: true }); } place(true); }

    /* ── Build the Word: 모든 칸이 맞게 참 → 마지막 음절 소리 다음에 완성 단어를 한 번 → 그 소리가 끝나면 다음 문제 ── */
    async function bwDone() {
      if (S.locked) return;
      const run = S.run; S.locked = true;
      PS.right(); if (!S.miss) S.clean++;
      S.res = Q.answer(S.tk, !S.miss); Study.show(prog, Q);
      S.slots.forEach((x, k) => { const el = tileOf(x.tile).el; el.style.setProperty('--i', k); el.classList.add('right'); });
      S.tiles.forEach((t) => { if (t.slot == null) t.el.classList.add('spare'); }); if (S.word.jv || S.word.zv) E.root.classList.add('rv');      // 229단계: 일본어·중국어는 뜻이 두 줄 → 남은 글자·빈 자리 표시는 치움 (겹침 없음)      // 남은 음절(헷갈리는 것)은 흐리게
      Sound.success();                                                          // 효과음은 발음 차례를 기다리지 않고 바로
      if (S.word.jv) { E.meaning.innerHTML = JV.reveal(S.word); E.meaning.classList.add('show'); }
      else if (S.word.zv) { E.meaning.innerHTML = ZV.reveal(S.word); E.meaning.classList.add('show'); }      // 227단계: 다 맞힌 뒤 한자·병음      // 170단계: 다 맞힌 뒤 표기·읽기
      let whole = Promise.resolve(false);
      if (!S.wordSaid) { S.wordSaid = true; whole = WordVoice.play(S.word.ko, qkey() + ':word'); }      // ③ 완성된 단어 (전역 대기열 → 마지막 음절 뒤에)
      await L.guard(whole);
      if (run !== S.run) return;
      const cg = Cheer.gate();                                                  // 정답 발음이 끝난 자리: 응원 차례면 지금 지나감
      await L.wait(550);
      await L.guard(cg); if (run !== S.run) return;                             // 다 지나간 뒤 다음 문제(또는 끝 화면)
      E.root.classList.add('out'); await L.wait(340); E.root.classList.remove('out');
      next();
    }

    /* ── 검사: 칸이 다 찼을 때 (단어 전체) ── */
    async function check() {
      const run = S.run, bad = S.slots.filter((s) => tileOf(s.tile).ch !== s.ch);
      if (!bad.length) {
        S.locked = true; S.tiles.forEach((t) => { if (t.slot != null) t.locked = true; });
        PS.right(); artFx(E.art, 'il-pop');
        if (!S.miss) S.clean++;
        S.res = Q.answer(S.tk, !S.miss); Study.show(prog, Q);
        S.slots.forEach((s, k) => { const el = tileOf(s.tile).el; el.style.setProperty('--i', k); el.classList.add('right'); });
        S.tiles.forEach((t) => { if (t.slot == null) t.el.classList.add('spare'); }); if (S.word.jv || S.word.zv) E.root.classList.add('rv');      // 229단계: 일본어·중국어는 뜻이 두 줄 → 남은 글자·빈 자리 표시는 치움 (겹침 없음)
        Sound.success();
        await L.wait(560);
        await sayKo(S.word.ko);                               // ① 한국어
        if (run !== S.run) return;
        if (S.word.jv) E.meaning.innerHTML = JV.reveal(S.word); else if (S.word.zv) { E.meaning.innerHTML = ZV.reveal(S.word); E.art.setAttribute('aria-label', S.word.ko + ', ' + S.word.en); } else E.meaning.textContent = S.word.en; E.meaning.classList.add('show');      // 170단계: 일본어는 다 맞힌 뒤에 표기·읽기
        const shownAt = performance.now();
        await L.wait(250);
        await L.say(S.word.en, 'en');                         // ② 영어
        if (run !== S.run) return;
        const cg = Cheer.gate();                              // 정답 발음이 끝난 자리: 응원 차례면 지금 지나감
        await L.wait(Math.max(900, 2000 - (performance.now() - shownAt)));
        await L.guard(cg); if (run !== S.run) return;
        E.root.classList.add('out'); await L.wait(340); E.root.classList.remove('out');
        next();
        return;
      }
      /* 틀린 음절만 흔들고 제자리로. 맞은 음절은 그 칸에 확정. 차감은 이 문제에서 한 번만 */
      S.locked = true;
      if (!S.miss) { S.miss = true; PS.wrong(); }
      Review.miss(rvWord(HG ? 'hg-syldrag' : 'syldrag', S.word, S.slots.map((s) => tileOf(s.tile).ch).join(''), null, { art: picOf(S.word) }));      // 20단계: 내가 맞춘 단어
      artFx(E.art, 'il-nope'); Sound.fail();
      S.slots.forEach((s) => { const t = tileOf(s.tile); if (bad.includes(s)) t.el.classList.add('wrong'); else { t.locked = true; s.locked = true; } });
      place(true);
      await L.wait(620);
      if (run !== S.run) return;
      bad.forEach((s) => { const t = tileOf(s.tile); t.el.classList.remove('wrong'); t.slot = null; s.tile = null; });
      S.locked = false;
      place(true);
    }
    function next() {
      const nt = S.res && S.res.finished ? null : Q.next();
      if (nt) { setQuestion(nt); E.root.classList.add('in'); L.later(() => E.root.classList.remove('in'), 480); return; }
      const total = Q.progress().total;
      if (tp.done) tp.done({ correct: S.clean, total });
      if (!HG) { finishScreen(v, words, () => (BW ? Shell.go(BuildWord, tp.base || tp) : Shell.go(SylDrag, tp)), exit, Q.summary()); return; }
      v.classList.add('scroll');
      Shell.sub();                                              // 끝 화면에서는 위쪽 진행 표시(14/14·막대)를 숨김
      const fin = h('section', 'fin sd-fin', `<h2>Done!</h2>${Q.summary() || `<p class="fin-sum">${total - S.clean} wrong out of ${total}</p>`}<div class="btns"><button class="cta" type="button" data-a="again">Play Again</button><button class="ghost" type="button" data-a="other">${esc(tp.backLabel || 'Choose an Activity')}</button></div>`);
      fin.querySelector('[data-a="again"]').addEventListener('click', () => (tp.again ? tp.again() : Shell.go(SylDrag, tp)));
      fin.querySelector('[data-a="other"]').addEventListener('click', exit);
      v.replaceChildren(fin);
      { const ref = fin.querySelector('.fin-sum'); CoinFx.attach(fin, ref ? ref.nextSibling : fin.querySelector('h2').nextSibling, fin); }      // 코인 연출 (20단계)
      CoinFx.fanfare();
    }
    return { id: 'syllable', mount, unmount };
  })();
  window.__sylTest = (words, o) => Shell.go(SylDrag, Object.assign({ id: 'test', name: 'Test', words, app: 'hangul', game: 'hg-word', exit: () => Shell.go(Hub) }, o || {}));      // 시험용: 원하는 단어로 음절 게임 열기
  const HgSyllable = { id: 'hg-syllable', mount: (v, tp) => SylDrag.mount(v, tp), unmount: () => SylDrag.unmount() };
  /* Build the Word — 영어 뜻을 보고 한국어 음절 타일을 끌어 넣어 단어를 완성 (같은 끌기 엔진, 규칙만 다름) */
  const HgMeaning = { id: 'hg-meaning', mount: (v, tp) => SylDrag.mount(v, Object.assign({}, tp, { build: true })), unmount: () => SylDrag.unmount() };      // 25단계: 한글 Total Review의 Check the Meaning (게임 이름·기록은 tp.game)
  const BuildWord = { id: 'build', mount: (v, tp) => SylDrag.mount(v, Object.assign({}, tp, { build: true, game: 'build', base: tp })), unmount: () => SylDrag.unmount() };
