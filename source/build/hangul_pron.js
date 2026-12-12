  /* ═════════ 100단계: Unit 7 · Basic Pronunciation Rules (Linking Sounds · Double Batchim · The Sound of ㅎ · Review) ═════════
     짧은 영어 설명 → 큰 글자 → 음성 비교 → 직접 해 보기 → 짧은 확인. 철자(Written)는 늘 그대로 두고,
     그 아래 발음 그림(Sounds like)에서 자음이 움직이거나 사라지거나 합쳐짐. 움직이는 자음은 같은 색(산호색)을 끝까지 유지.
     소리: 자연 발음 = 발음 표기 그대로(예: 보끔밥)를 읽음 (선생님 녹음이 있으면 녹음, 없으면 기기 음성),
           끊어 읽기 = 철자의 음절을 하나씩 따로 읽고 사이를 띄움 (일부러 만든 비교용 시범) */
  /* 104단계: 위·아래로 밀기 (손가락 · 마우스 끌기 · 휠 · 화살표 키). 끌기 조각·고르기 조각 위에서 시작하면 밀기 아님.
     화면 안이 길어 스크롤이 남아 있으면 먼저 스크롤 */
  function Swipe(el, o, offs) {
    const NO = '.pt.drag, .pt.pick, .pt.target, input, textarea, [data-noswipe]';
    let st = null;
    const canScroll = (dir) => { const sc = o.scroller && o.scroller(); if (!sc) return false; return dir > 0 ? sc.scrollTop + sc.clientHeight < sc.scrollHeight - 2 : sc.scrollTop > 2; };
    const start = (x, y, target) => { if (target && target.closest && target.closest(NO)) { st = null; return; } st = { x, y, t: Date.now(), dy: 0, on: false, dead: false }; };
    const move = (x, y, ev) => {
      if (!st || st.dead) return;
      const dx = x - st.x, dy = y - st.y;
      if (!st.on) {
        if (Math.abs(dy) < 10 && Math.abs(dx) < 10) return;
        if (Math.abs(dx) > Math.abs(dy) || canScroll(dy < 0 ? 1 : -1)) { st.dead = true; return; }
        st.on = true;
      }
      st.dy = dy; if (ev && ev.cancelable) ev.preventDefault();
      o.drag(dy * 0.55);
    };
    const end = () => {
      if (!st) return; const s2 = st; st = null; if (!s2.on) return;
      const v = Math.abs(s2.dy) / Math.max(1, Date.now() - s2.t);
      if (s2.dy < -70 || (s2.dy < -25 && v > 0.45)) o.next(); else if (s2.dy > 70 || (s2.dy > 25 && v > 0.45)) o.prev(); else o.cancel();
      if (Math.abs(s2.dy) > 8) { const kill = (e) => { e.stopPropagation(); e.preventDefault(); }; el.addEventListener('click', kill, true); setTimeout(() => el.removeEventListener('click', kill, true), 60); }
    };
    const add = (t, ev, f, op) => { t.addEventListener(ev, f, op); offs.push(() => t.removeEventListener(ev, f, op)); };
    add(el, 'touchstart', (e) => { if (e.touches.length === 1) start(e.touches[0].clientX, e.touches[0].clientY, e.target); else st = null; }, { passive: true });
    add(el, 'touchmove', (e) => { if (e.touches.length === 1) move(e.touches[0].clientX, e.touches[0].clientY, e); }, { passive: false });
    add(el, 'touchend', end); add(el, 'touchcancel', () => { st = null; o.cancel(); });
    add(el, 'pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0) start(e.clientX, e.clientY, e.target); });
    add(window, 'pointermove', (e) => { if (e.pointerType === 'mouse' && st) move(e.clientX, e.clientY, e); });
    add(window, 'pointerup', (e) => { if (e.pointerType === 'mouse') end(); });
    let acc = 0, lastW = 0, cool = 0;
    add(el, 'wheel', (e) => {
      const dir = e.deltaY > 0 ? 1 : -1; if (canScroll(dir)) return;
      e.preventDefault(); const t = Date.now(); if (t < cool) return;
      if (t - lastW > 260) acc = 0; lastW = t; acc += e.deltaY;
      if (Math.abs(acc) > 60) { cool = t + 650; acc = 0; if (dir > 0) o.next(); else o.prev(); }
    }, { passive: false });
    add(document, 'keydown', (e) => {
      if (!el.isConnected || (e.target && /input|textarea/i.test(e.target.tagName))) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); o.next(); } else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); o.prev(); }
    });
  }
  const Pron = (() => {
    const SPLIT = { 'ㄳ': ['ㄱ', 'ㅅ'], 'ㄵ': ['ㄴ', 'ㅈ'], 'ㄶ': ['ㄴ', 'ㅎ'], 'ㄺ': ['ㄹ', 'ㄱ'], 'ㄻ': ['ㄹ', 'ㅁ'], 'ㄼ': ['ㄹ', 'ㅂ'], 'ㄽ': ['ㄹ', 'ㅅ'], 'ㄾ': ['ㄹ', 'ㅌ'], 'ㄿ': ['ㄹ', 'ㅍ'], 'ㅀ': ['ㄹ', 'ㅎ'], 'ㅄ': ['ㅂ', 'ㅅ'] };
    const VV = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅣ', VH = 'ㅗㅛㅜㅠㅡ';
    const CHECK_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const ko = (t) => `<span lang="ko">${esc(t)}</span>`;
    const kb = (t) => String(t).replace(/\{([^}]+)\}/g, (m, a) => `<b lang="ko">${esc(a)}</b>`);      // 설명 속 {한국어}
    /* ───────── 예시: w 철자 · p 발음 · ops 움직임 ─────────
       link i(→i+1) [second: 겹받침의 두 번째만, to: 옮긴 뒤 바뀌는 소리] · split i · drop i [which: 0 첫째 / 1 둘째 / 'all'] · keep i (겹받침에서 하나만 남기고 나머지는 흐려짐)
       merge i (i의 받침 + i+1의 첫소리 → into) · morph i (남은 받침의 소리 표시, 예: ㅍ→ㅂ) · note: 옆에 붙는 작은 참고 */
    const E = {
      '볶음밥': { p: '보끔밥', ops: [['link', 0]], cap: '{ㄲ} moves as one sound into the empty {ㅇ} spot.' },
      '국이': { p: '구기', ops: [['link', 0]] },
      '외국은': { p: '외구근', ops: [['link', 1]], cap: 'The last {ㄱ} links to {은}.' },
      '밥을': { p: '바블', ops: [['link', 0]] },
      '먹어요': { p: '머거요', ops: [['link', 0]] },
      '옷이': { p: '오시', ops: [['link', 0]], cap: 'The written {ㅅ} moves to the next syllable.' },
      '집에': { p: '지베', ops: [['link', 0]] },
      '외국인': { p: '외구긴', ops: [['link', 1]] },
      '떡볶이': { p: '떡뽀끼', ops: [['link', 1]], tense: 1 },
      '군인': { p: '구닌', ops: [['link', 0]] },
      '한국인': { p: '한구긴', ops: [['link', 1]] },
      '독일': { p: '도길', ops: [['link', 0]] },
      '밑에': { p: '미테', ops: [['link', 0]] },
      '단어': { p: '다너', ops: [['link', 0]] },
      '직업': { p: '지겁', ops: [['link', 0]] },
      '발음': { p: '바름', ops: [['link', 0]] },
      '한국어': { p: '한구거', ops: [['link', 1]] },
      '음악': { p: '으막', ops: [['link', 0]] },
      '꽃이': { p: '꼬치', ops: [['link', 0]] },
      // 겹받침: 단어 끝 · 자음 앞 (하나만 들림)
      '닭': { p: '닥', ops: [['split', 0], ['drop', 0, 0]] },
      '삶': { p: '삼', ops: [['split', 0], ['drop', 0, 0]] },
      '읊다': { p: '읍따', ops: [['split', 0], ['drop', 0, 0], ['morph', 0, 'ㅂ']], tense: 1, cap: 'At the bottom, {ㅍ} sounds like {ㅂ}.' },
      '넋': { p: '넉', ops: [['split', 0], ['drop', 0, 1]] },
      '앉다': { p: '안따', ops: [['split', 0], ['drop', 0, 1]], tense: 1 },
      '여덟': { p: '여덜', ops: [['split', 1], ['drop', 1, 1]] },
      '외곬': { p: '외골', ops: [['split', 1], ['drop', 1, 1]] },
      '핥다': { p: '할따', ops: [['split', 0], ['drop', 0, 1]], tense: 1 },
      '값': { p: '갑', ops: [['split', 0], ['drop', 0, 1]] },
      '밟다': { p: '밥따', ops: [['split', 0], ['drop', 0, 0]], tense: 1 },
      '읽고': { p: '일꼬', ops: [['split', 0], ['drop', 0, 1]], tense: 1 },
      // 겹받침 + 모음: 첫째는 남고 둘째가 옮겨 감
      '읽어요': { p: '일거요', ops: [['split', 0], ['link', 0, 1]] },
      '닭이': { p: '달기', ops: [['split', 0], ['link', 0, 1]] },
      '앉아요': { p: '안자요', ops: [['split', 0], ['link', 0, 1]] },
      '젊어요': { p: '절머요', ops: [['split', 0], ['link', 0, 1]] },
      '넓어요': { p: '널버요', ops: [['split', 0], ['link', 0, 1]] },
      '핥아요': { p: '할타요', ops: [['split', 0], ['link', 0, 1]] },
      '읊어요': { p: '을퍼요', ops: [['split', 0], ['link', 0, 1]] },
      '밟아요': { p: '발바요', ops: [['split', 0], ['link', 0, 1]] },
      '긁어요': { p: '글거요', ops: [['split', 0], ['link', 0, 1]] },
      '값이': { p: '갑씨', ops: [['split', 0], ['link', 0, 1, 'ㅆ']], cap: '{ㅂ} stays. {ㅅ} moves and sounds like {ㅆ}.' },
      '없어요': { p: '업써요', ops: [['split', 0], ['link', 0, 1, 'ㅆ']], cap: '{ㅂ} stays. {ㅅ} moves and sounds like {ㅆ}.' },
      '밝아요': { p: '발가요', ops: [['split', 0], ['link', 0, 1]] },
      // ㅎ이 사라짐
      '좋아요': { p: '조아요', ops: [['drop', 0, 'all']] },
      '좋아하다': { p: '조아하다', ops: [['drop', 0, 'all']], cap: 'Only the {ㅎ} in {좋} disappears. {하} keeps its {ㅎ}.' },
      '놓아요': { p: '노아요', ops: [['drop', 0, 'all']] },
      '많아요': { p: '마나요', ops: [['split', 0], ['drop', 0, 1], ['link', 0]], cap: '{ㄶ} splits. {ㅎ} fades, and {ㄴ} links to the vowel.' },
      '싫어요': { p: '시러요', ops: [['split', 0], ['drop', 0, 1], ['link', 0]], cap: '{ㅀ} splits. {ㅎ} fades, and {ㄹ} links to the vowel.' },
      '넣어요': { p: '너어요', ops: [['drop', 0, 'all']] },
      // ㅎ + 자음 → 거센소리
      '백화점': { p: '배콰점', ops: [['merge', 0, 'ㅋ']], cap: '{ㄱ} + {ㅎ} → {ㅋ}, so {화} sounds like {콰}.' },
      '산책하다': { p: '산채카다', ops: [['merge', 1, 'ㅋ']] },
      // 116단계: 읽기 연습 단어 · 문장 낱말
      '좋아해요': { p: '조아해요', ops: [['drop', 0, 'all']] },
      '교실에서': { p: '교시레서', ops: [['link', 1]] },
      '앉아서': { p: '안자서', ops: [['split', 0], ['link', 0, 1]] },
      '책을': { p: '채글', ops: [['link', 0]] },
      '읽으세요': { p: '일그세요', ops: [['split', 0], ['link', 0, 1]] },
      '백화점에서': { p: '배콰저메서', ops: [['merge', 0, 'ㅋ'], ['link', 2]] },
      '쇼핑하는': { p: '쇼핑하는', ops: [] },
      '것을': { p: '거슬', ops: [['link', 0]] },
      '공원에서': { p: '공워네서', ops: [['link', 1]] },
      '산책해요': { p: '산채캐요', ops: [['merge', 1, 'ㅋ']] },
      '좋다': { p: '조타', ops: [['merge', 0, 'ㅌ']], cap: '{ㅎ} + {ㄷ} → {ㅌ}' },
      '맏형': { p: '마텽', ops: [['merge', 0, 'ㅌ']] },
      '입학': { p: '이팍', ops: [['merge', 0, 'ㅍ']] },
      '좁히다': { p: '조피다', ops: [['merge', 0, 'ㅍ']] },
      '좋지': { p: '조치', ops: [['merge', 0, 'ㅊ']], cap: '{ㅎ} + {ㅈ} → {ㅊ}' },
      '꽂히다': { p: '꼬치다', ops: [['merge', 0, 'ㅊ']] },
      '축하해요': { p: '추카해요', ops: [['merge', 0, 'ㅋ']] },
    };
    const ex = (w) => Object.assign({ w }, E[w]);

    /* ───────── 소리 ───────── */
    let L = null;
    const tts = (t, key) => { setListening(1); return HUB.audio.say({ text: t, lang: 'ko', key, noRec: true }).then((r) => { setListening(-1); return r === true; }); };
    const allRec = (e) => !!VOICE[e.p] && [...e.w].every((c) => !!VOICE[c]);                 // 비교 두 소리를 같은 목소리로: 다 녹음돼 있을 때만 녹음
    const natural = (e, same) => (same && !allRec(e) ? tts(e.p, 'pr:' + e.w) : speak(e.p, 'pr:' + e.w));      // 자연 발음 (발음 표기 그대로)
    async function separate(e) {                                                            // 일부러 끊어 읽기 (비교용 시범)
      const ss = [...e.w], run = L, rec = allRec(e);
      for (let i = 0; i < ss.length; i++) { if (!run || !run.alive) return; await (rec ? speak(ss[i], 'prs:' + e.w + i) : tts(ss[i], 'prs:' + e.w + i)); if (i < ss.length - 1) await run.wait(420); }
    }

    /* ───────── 발음 그림: 음절 블록 속 자모 조각이 움직임 ───────── */
    function slots(v, nf) {
      const k = VV.includes(v) ? 'V' : VH.includes(v) ? 'H' : 'C';
      if (!nf) return k === 'V' ? { cho: [.06, .1, .46, .8], jung: [.5, .05, .44, .9] } : k === 'H' ? { cho: [.2, .03, .6, .5], jung: [.06, .42, .88, .54] } : { cho: [.06, .04, .46, .46], jung: [.08, .06, .9, .9] };
      const s = k === 'V' ? { cho: [.08, .03, .44, .5], jung: [.5, .01, .42, .54] } : k === 'H' ? { cho: [.24, .01, .52, .34], jung: [.08, .25, .84, .32] } : { cho: [.08, .02, .4, .36], jung: [.08, .03, .86, .52] };
      s.jong = nf === 1 ? [[.22, .55, .56, .42]] : [[.08, .57, .42, .4], [.5, .57, .42, .4]];
      return s;
    }
    /* 103단계: 자모 조각 = 실제 글꼴(Gothic A1 Bold)의 음절 부품 그대로 (build/make_glyphs.py → PRON_GLY).
       음절이 바뀌면(받침이 넘어감·빠짐 등) 그 순간의 완성형 음절 모양으로 조각마다 자리·모양이 바뀜 */
    const PAIR = Object.fromEntries(Object.entries(SPLIT).map(([k, v]) => [v.join(''), k]));
    const curCh = (s) => { const js = s.jong.map((t) => t.dataset.t), j = js.length === 2 ? PAIR[js.join('')] : js[0] || ''; return j === undefined ? null : compose([s.cho ? s.cho.dataset.t : 'ㅇ', s.jung.dataset.t, j]); };
    function Vis(box, e, bare, maxB) {
      box.innerHTML = '<div class="pv-blocks"></div><svg class="pv-arrow" aria-hidden="true"></svg>'; box.classList.toggle('bare', !!bare);
      const blocks = box.firstElementChild, svg = box.lastElementChild;
      let uid = 0; const tiles = [];
      const tile = (t, cls) => { const el = h('span', 'pt' + (cls ? ' ' + cls : ''), esc(t)); el.lang = 'ko'; el.dataset.t = t; el.dataset.id = ++uid; box.appendChild(el); tiles.push(el); return el; };
      const S = [...e.w].map((ch) => { const d = decompose(ch); return { ch, cho: tile(d.cho, d.cho === 'ㅇ' ? 'mute' : ''), jung: tile(d.jung, 'v'), jong: d.jong ? (e.sp && SPLIT[d.jong] ? SPLIT[d.jong].map((j) => tile(j, 'pair')) : [tile(d.jong)]) : [] }; });
      const bel = S.map(() => blocks.appendChild(h('i', 'pb')));
      let geo = null;
      function measure() {
        const W = box.clientWidth || 300, n = S.length, gap = bare ? 0 : n > 3 ? 8 : 12;
        const b = Math.max(bare ? 28 : 52, Math.min(maxB || (bare ? 96 : 92), Math.floor((W - 8 - gap * (n - 1)) / n)));
        const x0 = (W - (n * b + (n - 1) * gap)) / 2;
        const fk = (bare ? 1 : 0.8) * b / GBOX[2];
        geo = { b, gap, x0, y0: 8, fk, fx: (b - GBOX[2] * fk) / 2, fy: (b - GBOX[3] * fk) / 2 }; box.style.height = (b + 16) + 'px';
        return geo;
      }
      /* 글꼴 부품 하나를 조각에: 부품 테두리 상자 + 여유(pd) 자리로 옮기고, 모양이 바뀌면 겹쳐서 바꿈 */
      function shape(el, key, i, instant) {
        const { b, gap, x0, y0, fk, fx, fy } = geo, [a0, b0, a1, b1] = PRON_GLY.B[key], pd = Math.max(3, Math.round(b * 0.05));
        const first = !el.dataset.k;
        if (instant || first) el.style.transition = 'none';
        el.style.left = (x0 + i * (b + gap) + fx + a0 * fk - pd).toFixed(1) + 'px'; el.style.top = (y0 + fy + b0 * fk - pd).toFixed(1) + 'px';
        el.style.width = ((a1 - a0) * fk + pd * 2).toFixed(1) + 'px'; el.style.height = ((b1 - b0) * fk + pd * 2).toFixed(1) + 'px'; el.style.setProperty('--pd', pd + 'px'); el.style.fontSize = '';
        if (el.dataset.k !== key && !el.dataset.hold) {      // hold: 자리만 옮기고 모양은 도착한 뒤에 바꿈
          const g = `<svg class="pg" viewBox="${a0} ${b0} ${a1 - a0} ${b1 - b0}" preserveAspectRatio="none" aria-hidden="true"><path d="${PRON_GLY.P[key]}"/></svg>`;
          if (first || instant) el.innerHTML = g;
          else { el.querySelectorAll('svg.pg').forEach((o) => { o.classList.add('out'); setTimeout(() => o.remove(), 520); }); el.insertAdjacentHTML('beforeend', g); const nw = el.lastElementChild; nw.classList.add('out'); void nw.getBoundingClientRect(); nw.classList.remove('out'); }
          el.dataset.k = key;
        }
        if (instant || first) { void el.offsetWidth; el.style.transition = ''; }
      }
      function unshape(el) { if (el.dataset.k) { el.textContent = el.dataset.t; delete el.dataset.k; } }
      function place(el, r, i, instant) {
        const { b, gap, x0, y0 } = geo, bx = x0 + i * (b + gap);
        if (bare) { const q = 0.84; r = [0.5 + (r[0] + r[2] / 2 - 0.5) * q - r[2] / 2, 0.5 + (r[1] + r[3] / 2 - 0.5) * q - r[3] / 2, r[2], r[3]]; }   // 글자처럼 촘촘하게
        const fs = Math.max(r[3] * b * (bare ? 1.04 : 0.86), 12);
        if (instant) el.style.transition = 'none';
        el.style.left = (bx + r[0] * b).toFixed(1) + 'px'; el.style.top = (y0 + r[1] * b).toFixed(1) + 'px';
        el.style.width = (r[2] * b).toFixed(1) + 'px'; el.style.height = (r[3] * b).toFixed(1) + 'px'; el.style.fontSize = fs.toFixed(1) + 'px';
        if (instant) { void el.offsetWidth; el.style.transition = ''; }
      }
      function layout(instant) {
        measure();
        S.forEach((s, i) => {
          const { b, gap, x0, y0 } = geo; bel[i].style.cssText = `left:${(x0 + i * (b + gap)).toFixed(1)}px;top:${y0}px;width:${b}px;height:${b}px`;
          const ch = curCh(s), G = ch && PRON_GLY.S[ch];
          if (G && (s.jong.length < 2 || G[3])) {
            s.ch = ch; shape(s.cho, G[0], i, instant); shape(s.jung, G[1], i, instant);
            if (s.jong.length === 2) { shape(s.jong[0], G[3][0], i, instant); shape(s.jong[1], G[3][1], i, instant); } else if (s.jong.length === 1) shape(s.jong[0], G[2], i, instant);
            return;
          }
          [s.cho, s.jung, ...s.jong].forEach(unshape);      // 자료에 없는 음절: 예전처럼 글자 조각
          const sl = slots(s.jung.dataset.t, s.jong.length);
          if (s.cho) place(s.cho, sl.cho, i, instant); place(s.jung, sl.jung, i, instant);
          s.jong.forEach((t, k) => place(t, sl.jong[k], i, instant));
        });
      }
      const center = (el) => { const l = parseFloat(el.style.left), t = parseFloat(el.style.top); return [l + parseFloat(el.style.width) / 2, t + parseFloat(el.style.height) / 2]; };
      function arrow(a, z) {
        if (e.na) return;                                    // 104단계: 화살표 없이 글자만 바뀌는 그림
        const [x1, y1] = center(a), [x2, y2] = center(z), mx = (x1 + x2) / 2, my = Math.min(y1, y2) - geo.b * 0.42;
        svg.setAttribute('viewBox', `0 0 ${box.clientWidth} ${box.clientHeight}`);
        svg.innerHTML = `<path d="M${x1.toFixed(1)} ${(y1 - 6).toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${(x2 - 4).toFixed(1)} ${(y2 - 10).toFixed(1)}" pathLength="1"/><circle cx="${(x2 - 4).toFixed(1)}" cy="${(y2 - 10).toFixed(1)}" r="3.6"/>`;
        svg.classList.remove('on'); void svg.getBoundingClientRect(); svg.classList.add('on');
      }
      const clearArrow = () => svg.classList.remove('on');
      function puff(el) {
        const [x, y] = center(el);
        for (let k = 0; k < 4; k++) { const p = h('i', 'pv-puff'); p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.setProperty('--dx', (14 + k * 7) + 'px'); p.style.setProperty('--dy', (-10 + k * 7) + 'px'); p.style.animationDelay = (k * 70) + 'ms'; box.appendChild(p); setTimeout(() => p.remove(), 1300); }
      }
      const W8 = (ms) => (L ? L.wait(ms) : new Promise((r) => setTimeout(r, ms)));
      /* 106단계: ㅎ에서 바람 줄기가 옆 자음 쪽으로 불고, 그 자음이 바람 방향으로 휘청휘청 */
      async function wind(hT, oT) {
        const [hx, hy] = center(hT), [ox, oy] = center(oT), d = ox >= hx ? 1 : -1, b = geo.b;
        const x0 = hx + d * parseFloat(hT.style.width) * 0.32, x1 = ox + d * parseFloat(oT.style.width) * 0.15, cy = (hy + oy) / 2;
        const ws = [-0.2, 0, 0.2].map((k, j) => {
          const w = h('i', 'pv-wind'); w.style.setProperty('--d', d);
          w.style.left = Math.min(x0, x1).toFixed(1) + 'px'; w.style.width = Math.max(18, Math.abs(x1 - x0)).toFixed(1) + 'px';
          w.style.top = (cy + k * b).toFixed(1) + 'px'; w.style.animationDelay = (j * 120) + 'ms'; box.appendChild(w); return w;
        });
        hT.style.setProperty('--d', d); oT.style.setProperty('--d', d);
        hT.classList.add('blow'); oT.classList.add('sway');
        await W8(1500);
        hT.classList.remove('blow'); oT.classList.remove('sway'); ws.forEach((w) => w.remove());
        await W8(120);
      }
      /* 움직임 하나씩 (각 1.5–2.5초) */
      async function op(o) {
        const [k, i] = o, s = S[i];
        if (k === 'split') {
          const t = s.jong[0], [a, z] = SPLIT[t.dataset.t];
          const A = tile(a), Z = tile(z); [A, Z].forEach((x) => { x.style.transition = 'none'; x.style.cssText += `;left:${t.style.left};top:${t.style.top};width:${t.style.width};height:${t.style.height};font-size:${t.style.fontSize};opacity:0`; });
          t.classList.add('gone'); s.jong = [A, Z]; void A.offsetWidth; A.style.transition = Z.style.transition = ''; A.style.opacity = Z.style.opacity = '';
          A.classList.add('pair'); Z.classList.add('pair');
          layout(); await W8(800); t.remove(); return;
        }
        if (k === 'drop') {
          const which = o[2], list = which === 'all' ? s.jong.slice() : [s.jong[which]];
          list.forEach((t) => t.classList.add('fade'));
          await W8(650);
          list.forEach((t) => t.classList.add('gone'));
          await W8(550);
          s.jong = s.jong.filter((t) => !list.includes(t)); list.forEach((t) => t.remove());
          s.jong.forEach((t) => t.classList.add('keep'));
          layout(); await W8(650); return;
        }
        if (k === 'morph') { const t = s.jong[0]; t.classList.add('swap'); await W8(260); t.dataset.t = o[2]; layout(); t.classList.remove('swap'); await W8(500); return; }
        if (k === 'link') {
          const n = S[i + 1], idx = o[2] === 1 ? 1 : (s.jong.length - 1), t = s.jong[idx], to = o[3];
          if (o[2] === 1 && s.jong[0]) s.jong[0].classList.add('keep');
          t.classList.add('hl'); await W8(380);
          n.cho.classList.add('silent'); await W8(420);
          arrow(t, n.cho); await W8(380);
          n.cho.classList.add('gone'); const old = n.cho;
          s.jong.splice(idx, 1); n.cho = t; layout();
          await W8(820); old.remove(); clearArrow();
          if (to) { t.classList.add('swap'); await W8(240); t.dataset.t = to; layout(); t.classList.remove('swap'); t.classList.add('tense'); await W8(420); }
          return;
        }
        if (k === 'merge') {
          /* 123단계: 두 자음을 겹쳐 뭉개지 않음 — ㅎ은 바람이 되어 흩어지고, 남은 자음 하나가 제자리(다음 음절 첫소리)로 들어가며 거센소리로 모양이 바뀜 */
          const n = S[i + 1], a = s.jong[s.jong.length - 1], z = n.cho;
          a.classList.add('hl'); z.classList.add('hl'); await W8(420);
          const hT = z.dataset.t === 'ㅎ' ? z : a.dataset.t === 'ㅎ' ? a : null;
          if (hT) await wind(hT, hT === z ? a : z);           // 106단계: ㅎ이 바람을 훅 불고 옆 자음이 흔들림
          const go = hT || a, keep = go === a ? z : a;
          go.style.setProperty('--d', parseFloat(keep.style.left) >= parseFloat(go.style.left) ? 1 : -1);
          puff(go); go.classList.add('poof'); await W8(240);
          s.jong.pop(); n.cho = keep; keep.dataset.t = o[2];
          if (keep === a) { keep.dataset.hold = 1; layout(); await W8(820); }      // 받침이 다음 음절 첫소리 자리로 먼저 미끄러져 들어감
          delete keep.dataset.hold; keep.classList.add('mold'); layout();          // 그 자리에서 거센소리 모양으로 스르르
          await W8(640); keep.classList.remove('mold'); keep.classList.add('grow');
          await W8(520); keep.classList.remove('grow');
          go.remove(); tiles.splice(tiles.indexOf(go), 1); return;
        }
      }
      layout(true);
      return {
        S, tiles, box, layout, op,
        splitNow(i) { const s = S[i], t = s.jong[0], pr = t && SPLIT[t.dataset.t]; if (!pr || s.jong.length !== 1) return; t.remove(); tiles.splice(tiles.indexOf(t), 1); s.jong = pr.map((j) => tile(j, 'pair')); layout(true); },
        async run(ops) { for (const o of ops) { if (L && !L.alive) return; await op(o); } },
        changed() { return S.map((s) => [s.cho, ...s.jong].some((t) => t && t.classList.contains('hl'))); },
        center,
      };
    }

    /* ───────── 한 단어 보기: Written · Sounds like ───────── */
    function wordView(e, o = {}) {
      const el = h('div', 'pw' + (o.bare ? ' bare' : ''));
      el.innerHTML = o.bare ? `<div class="pw-vis-wrap bare"><div class="pw-vis"></div><p class="pw-res" aria-live="polite"></p></div>
        ${o.btns === false ? '' : `<div class="pw-btns"><button class="pill2" type="button" data-a="listen">${ICN_SPK} Listen</button><button class="pill2 ghost2" type="button" data-a="replay">${ICN_RE} Replay</button></div>`}`
        : `<div class="pw-row"><span class="pw-lab">Written</span><span class="pw-word" lang="ko">${esc(e.w)}</span></div>
        <div class="pw-vis-wrap"><span class="pw-lab">Sounds like</span><div class="pw-vis"></div><p class="pw-res" aria-live="polite"></p></div>
        ${o.noCap ? '' : `<p class="pw-cap">${e.cap ? kb(e.cap) : ''}</p>`}
        ${o.btns === false ? '' : `<div class="pw-btns"><button class="pill2" type="button" data-a="listen">${ICN_SPK} Listen</button><button class="pill2 ghost2" type="button" data-a="replay">${ICN_RE} Replay</button></div>`}`;
      let V = null, run = 0;
      const res = el.querySelector('.pw-res');
      function result() {
        const ch = V.changed(), p = [...e.p].map((c, i) => (ch[i] ? `<b>${esc(c)}</b>` : esc(c))).join('');
        res.innerHTML = o.bare      // 118단계: 글자가 이미 읽는 소리대로 바뀌었으니 밑에 [발음]은 다시 쓰지 않고 스피커만
          ? `<span class="pw-pron only"><button class="pw-spk" type="button" aria-label="Listen: ${esc(e.w)}">${ICN_SPK}</button></span>`
          : `<span class="pw-pron">[<span lang="ko">${p}</span>]<button class="pw-spk" type="button" aria-label="Listen: ${esc(e.w)}">${ICN_SPK}</button></span>` + (e.tense ? '<small>The tense sound in the next syllable is a different rule.</small>' : '');
        res.querySelector('.pw-spk').addEventListener('click', (ev) => { ev.stopPropagation(); Speech.stop(); const b = ev.currentTarget; b.classList.add('on'); Promise.resolve(natural(e)).then(() => b.classList.remove('on')); });      // 109단계: 누르면 소리
        res.classList.add('on');
      }
      const api = {
        el,
        reset() { run++; res.classList.remove('on'); res.innerHTML = ''; V = Vis(el.querySelector('.pw-vis'), e, o.bare, o.max); return V; },
        async play(withSound = true) {
          const my = ++run; res.classList.remove('on'); res.innerHTML = '';
          V = Vis(el.querySelector('.pw-vis'), e, o.bare, o.max);      // 125단계: 저절로 재생될 때는 영어 설명을 끊지 않음 (끊는 건 Replay를 누를 때만)
          await (L ? L.wait(350) : null);
          for (const o2 of e.ops) { if (my !== run || (L && !L.alive)) return; await V.op(o2); }
          if (my !== run) return;
          result(); if (withSound) natural(e);
        },
        result, get V() { return V; },
      };
      const b = (a) => el.querySelector(`[data-a="${a}"]`);
      if (o.btns !== false) { b('listen').addEventListener('click', () => { Speech.stop(); natural(e); }); b('replay').addEventListener('click', () => { Speech.stop(); api.play(); }); }
      return api;
    }
    const ICN_SPK = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9.5h3.2L12 5.6v12.8l-4.8-3.9H4z"/><path d="M15.4 8.6a4.6 4.6 0 0 1 0 6.8M17.9 6.2a8 8 0 0 1 0 11.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    const ICN_RE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5"/><path d="M4.5 4.5v4h4"/></svg>';

    /* ───────── 단계 종류 ───────── */
    // 설명 (+ 큰 글자)
    const say = (title, html, extra) => ({ kind: 'say', title, html, extra });
    // 한 단어 애니메이션
    const watch = (w, title, html) => ({ kind: 'watch', w, title, html });
    // 예시 여러 개 (단어를 누르면 그 단어의 움직임)
    const examples = (ws, title, html, more) => ({ kind: 'examples', ws, title, html, more });
    // 끊어 읽기 ↔ 자연 발음
    const hear = (w) => ({ kind: 'hear', w });
    // 직접 해 보기
    const tryIt = (w, mode, title, html) => ({ kind: 'try', w, mode, title, html });
    // 짧은 확인 문제
    const check = (qs, title) => ({ kind: 'check', qs, title });
    // 101단계: 규칙 한 줄 + 단어 위 애니메이션 + Compare(끊어 읽기 칸 ↔ 이어 읽기 한 단어)
    const rule = (w, html) => ({ kind: 'rule', w, html });
    const title = (t) => ({ kind: 'title', t });
    const one = (w) => ({ kind: 'one', w });                     // 한 화면에 한 단어 (애니메이션 + 소리)
    const drag = (w, html, mode) => ({ kind: 'drag', w, html, mode: mode || 'link' });       // 받침을 끌어 ㅇ 자리에
    // 102단계: 겹받침 — 종류 → 셋만 기억 → 예시(삶 · 나머지) → 연음
    const DB = ['ㄳ', 'ㄵ', 'ㄶ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅄ'], DB3 = ['ㄺ', 'ㄻ', 'ㄿ'];
    const DB_REST = [['넋', '넉'], ['앉', '안'], ['많', '만'], ['넓', '널'], ['곬', '골'], ['핥', '할'], ['뚫', '뚤'], ['값', '갑']];
    const dbStep = (kind) => ({ kind });
    const guess = (w, p, k) => ({ kind: 'dguess', w, p, k });            // 104단계: 어느 쪽을 읽을까? (k = 읽는 자음 0 앞 · 1 뒤)
    const rword = (w, pic, en) => ({ kind: 'rword', w, pic, en });
    const pq = (w, pic, en, rule, opts, a, why) => ({ kind: 'quiz', pron: true, w, pic, en, rule, opts: opts.map((t) => ({ t })), a, why, say: 'Choose the correct pronunciation.' });      // 130단계: 발음 고르기
    const iq = (q, opts, a, why) => ({ kind: 'quiz', q, opts: opts.map(([t, ic]) => ({ t, ic })), a, why });      // 130단계: 한글 입문 문제
    const QUIZ_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.3 9.4a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.4-2.7 4"/><circle cx="12" cy="17.4" r=".6" fill="currentColor"/></svg>';       // 116단계: Read 누르면 글자가 읽는 소리대로 움직임
    const ICN_BULB = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z" fill="#FFD66B" stroke="#C99400"/><path d="M12 7.5v3" stroke="#C99400"/></svg>';
    const dbTile = (j) => { const [a, z] = SPLIT[j], el = h('div', 'db', `<span class="a" lang="ko">${a}</span><span class="z" lang="ko">${z}</span>`); el.dataset.j = j; return el; };

    const LESSONS = [
      { id: 'link', title: 'Linking Sounds', desc: 'A final consonant moves to the next syllable.', min: 3, steps: [
        rule('볶음밥', 'A final consonant moves into the next {ㅇ}.'),
        title('Let’s see more examples'),
        one('외국인'), one('떡볶이'), one('군인'),
        title('Let’s practice'),
        drag('한국인', 'Drag the final consonant into the {ㅇ}.'),
        drag('독일', 'Drag the final consonant into the {ㅇ}.'),
        drag('밑에', 'Drag the final consonant into the {ㅇ}.'),
        drag('음악', 'Drag the final consonant into the {ㅇ}.'), drag('단어', 'Drag the final consonant into the {ㅇ}.'),
        drag('직업', 'Drag the final consonant into the {ㅇ}.'), drag('발음', 'Drag the final consonant into the {ㅇ}.'),
      ] },
      { id: 'double', title: 'Double Batchim', desc: 'Two final consonants. Which one do you hear?', min: 3, steps: [
        dbStep('dlist'), dbStep('dpanic'), dbStep('dmem'),
        title('Let’s practice'),
        guess('앉', '안', 0), guess('삶', '삼', 1), guess('값', '갑', 0), guess('닭', '닥', 1), guess('넓', '널', 0), guess('읊', '읍', 1),
        dbStep('dnomem'), dbStep('dlink'),
        title('Let’s practice'),
        drag('읊어요', 'Drag the consonant that moves into the {ㅇ}.', 'second'),
        drag('긁어요', 'Drag the consonant that moves into the {ㅇ}.', 'second'),
        drag('없어요', 'Drag the consonant that moves into the {ㅇ}.', 'second'),
      ] },
      { id: 'h', title: 'The Sound of ㅎ', desc: 'ㅎ is weak: it disappears, or it adds air.', min: 3, steps: [
        { kind: 'hdyk', v: 'weak' },
        { kind: 'hdrop', ws: ['좋아하다', '많아요'], html: 'So {ㅎ} doesn’t link like other consonants.<br>It often just disappears.' },
        { kind: 'hdyk', v: 'air' },
        { kind: 'hasp', a: 'ㄱ', z: 'ㅋ', w: '백화점' },
        { kind: 'hasp', a: 'ㄷ', z: 'ㅌ', w: '좋다', note: 'The order doesn’t matter: {ㅎ} + {ㄷ} = {ㅌ}, too.' },
        { kind: 'hasp', a: 'ㅂ', z: 'ㅍ', w: '입학' },
        { kind: 'hasp', a: 'ㅈ', z: 'ㅊ', w: '좋지' },
      ] },
      { id: 'review', title: 'Review', desc: 'Flip word cards, then read three sentences aloud.', min: 4, review: true, steps: [
        { kind: 'rtitle', t: 'Reading practice', sub: 'First, guess how each word sounds. Then read sentences aloud.' },
        rword('외국인', '🧳', 'foreigner'), rword('군인', '🪖', 'soldier'), rword('앉아요', '🪑', 'sit down'),
        rword('좋아해요', '❤️', 'like'), rword('백화점', '🛍️', 'department store'),
        { kind: 'rtitle', t: 'Now read a sentence', sub: 'Read it aloud. Link the sounds!' },
        { kind: 'read', s: '교실에서 앉아서 책을 읽으세요.', p: '교시레서 안자서 채글 일그세요', en: 'Sit in the classroom and read a book.' },
        { kind: 'read', s: '백화점에서 쇼핑하는 것을 좋아해요.', p: '배콰저메서 쇼핑하는 거슬 조아해요', en: 'I like shopping at the department store.' },
        { kind: 'read', s: '좋아요! 공원에서 산책해요.', p: '조아요 공워네서 산채캐요', en: 'Sounds good! Let’s take a walk in the park.' },
      ] },
      /* 130단계: 마지막 퀴즈 — 위로 밀며 한 문제씩. 보기 [발음]을 누르면 그 소리가 남. 다 풀면 +50 (한 번) */
      { id: 'quiz', title: 'Quiz', desc: 'Choose the right pronunciation. 12 questions.', min: 4, quiz: true, coin: 'pron:quiz', steps: [
        { kind: 'qtitle', t: 'Pronunciation Quiz', sub: 'Choose the correct pronunciation.' },
        pq('한국어', '🇰🇷', 'Korean (language)', 'Linking', ['한국어', '한구거', '항구거'], 1, 'The final {ㄱ} moves into the next syllable: 한국어 → [한구거].'),
        pq('음악', '🎵', 'music', 'Linking', ['으막', '음막', '음악'], 0, 'The final {ㅁ} moves into {악}: 음악 → [으막].'),
        pq('직업', '💼', 'job', 'Linking', ['직컵', '직업', '지겁'], 2, 'The final {ㄱ} moves into {업}: 직업 → [지겁].'),
        pq('볶음밥', '🍳', 'fried rice', 'Linking', ['보끔밥', '복음밥', '보금밥'], 0, '{ㄲ} moves as one sound: 볶음밥 → [보끔밥].'),
        pq('단어', '📝', 'word', 'Linking', ['단너', '다너', '단어'], 1, 'The final {ㄴ} moves into {어}: 단어 → [다너].'),
        pq('앉아요', '🪑', 'sit down', 'Double batchim', ['안아요', '안자요', '앉아요'], 1, '{ㄵ}: {ㄴ} stays and {ㅈ} moves into {아}: [안자요].'),
        pq('읽어요', '📖', 'read', 'Double batchim', ['일거요', '이러요', '익거요'], 0, '{ㄺ}: {ㄹ} stays and {ㄱ} moves into {어}: [일거요].'),
        pq('닭', '🐔', 'chicken', 'Double batchim', ['달', '닥', '다'], 1, 'Alone, {ㄺ} sounds like {ㄱ}: 닭 → [닥].'),
        pq('넓어요', '🏞️', 'wide', 'Double batchim', ['널버요', '넙버요', '너버요'], 0, '{ㄼ}: {ㄹ} stays and {ㅂ} moves into {어}: [널버요].'),
        pq('좋아요', '👍', 'good', 'The sound of ㅎ', ['조하요', '조아요', '조타요'], 1, '{ㅎ} before a vowel is silent: 좋아요 → [조아요].'),
        pq('백화점', '🛍️', 'department store', 'The sound of ㅎ', ['배과점', '배하점', '배콰점'], 2, '{ㄱ} + {ㅎ} becomes {ㅋ}: 백화점 → [배콰점].'),
        pq('축하해요', '🎉', 'congratulations', 'The sound of ㅎ', ['추카해요', '추가해요', '추하해요'], 0, '{ㄱ} + {ㅎ} becomes {ㅋ}: 축하해요 → [추카해요].'),
      ] },
    ];
    const INTRO_QUIZ = { id: 'quiz', group: 'intro', title: 'Hangul Quiz', desc: 'Check what you learned. 10 questions.', min: 3, quiz: true, coin: 'intro:quiz',
      back: () => Shell.go(Intro.Home), next: { label: 'Start Unit 1', go: () => Shell.go(Activities, UNITS[0]) }, steps: [
        { kind: 'qtitle', t: 'Hangul Quiz', sub: '' },      // 228단계: 안내 글 없음
        iq('Who created Hangul?', [['King Sejong the Great', '👑'], ['A Buddhist monk', '🧘'], ['A Chinese scholar', '📜']], 0, 'King Sejong the Great, the fourth king of Joseon, created Hangul.'),
        iq('Why did King Sejong create Hangul?', [['To keep writing secret', '🔒'], ['So everyone could read and write', '📖'], ['To write Chinese faster', '✍️']], 1, 'Chinese characters were too hard for most people, so he made letters anyone could learn.'),
        iq('When was Hangul created?', [['1592', '📅'], ['1910', '📅'], ['1443', '📅']], 2, 'He created it in 1443 and shared it with the people in 1446, in the book Hunminjeongeum.'),
        iq('Where do the consonant shapes come from?', [['The mouth and throat making each sound', '👄'], ['Chinese characters', '🈶'], ['Animals and plants', '🌿']], 0, 'Each basic consonant is a picture of the mouth. {ㄱ} shows the back of the tongue blocking the throat.'),
        iq('Vowels are made from three shapes. What do they stand for?', [['Fire, water, and wind', '🔥'], ['Heaven, earth, and a person', '☀️'], ['The sun, the moon, and a star', '🌙']], 1, 'The dot is heaven, the flat line {ㅡ} is earth, and the standing line {ㅣ} is a person.'),
        iq('How many letters does Hangul use today?', [['24', '🔤'], ['26', '🔤'], ['28', '🔤']], 0, 'King Sejong made 28 letters. Four are no longer used, so today there are 24: 14 consonants and 10 vowels.'),
        iq('Which syllable shape does NOT exist in Korean?', [['{가}', 'CV'], ['{산}', 'CVC'], ['{ㅅㅂㅏ}', 'CCV']], 2, 'A Korean syllable never starts with two consonant sounds. Every block is CV or CVC.'),
        iq('A syllable starts with a vowel sound, like “a”. What goes first?', [['{ㅎ}', '하'], ['Nothing. Just write {ㅏ}.', 'ㅏ'], ['{ㅇ}, which is silent here', '아']], 2, 'A block always starts with a consonant letter. {ㅇ} is silent at the start, so “a” is written {아}.'),
        iq('Which vowel goes BELOW the consonant?', [['{ㅓ}', ''], ['{ㅣ}', ''], ['{ㅜ}', '']], 2, 'Flat vowels like {ㅜ} go below: {구}. Tall vowels like {ㅓ} and {ㅣ} go on the right: {거} {기}.'),      // 228단계: 답이 보이던 문제를 바꿈
        iq('What is the consonant at the bottom of a block called?', [['Hanja', '漢'], ['Batchim', '산'], ['Hunminjeongeum', '📜']], 1, 'The bottom consonant is called batchim, like {ㄴ} in {산}.'),
      ] };
    const st = (l) => Progress.get('pron', l.id);

    /* ───────── 목록 화면 ───────── */
    const Home = {
      id: 'pron',
      mount(v) {
        Shell.title(''); Shell.back(() => Shell.go(Units)); Sound.song('calm');
        v.classList.add('scroll');
        const wrap = h('section', 'list', `<h2 class="h-title">Basic Pronunciation Rules</h2><p class="h-sub">Watch, listen, and try: three short lessons, a review, and a quiz. Earn ${SecCoin.N} coins for each lesson and 50 for the quiz!</p>`);
        LESSONS.forEach((l, i) => {
          const s = st(l);
          const c = h('button', 'card unit chap', `<span class="u-num${l.review || l.quiz ? ' rv-ic' : ''}">${l.quiz ? QUIZ_IC : l.review ? REVIEW_IC : i + 1}</span><span class="tx"><b>${esc(l.title)}</b><span class="u-desc">${esc(l.desc)}</span><span class="meta">${status(s)}<span class="min">${l.min} min</span>${l.quiz ? SecCoin.tag(l.coin, 50) : SecCoin.tag('pron:' + l.id)}</span></span><span class="go-ic" aria-hidden="true">${CHEV_R}</span>`);
          c.type = 'button'; c.style.setProperty('--i', i);
          c.setAttribute('aria-label', `${l.quiz ? 'Quiz' : l.review ? 'Review' : 'Lesson ' + (i + 1)}: ${l.title}. ${l.desc} ${STATUS[s]}.`);
          c.addEventListener('click', () => Shell.go(Lesson, i));
          wrap.appendChild(c);
        });
        v.appendChild(wrap);
      },
    };

    /* ───────── 수업 화면 ───────── */
    const Lesson = (() => {
      // 104단계: 틱톡처럼 위로 밀면 다음 화면, 아래로 밀면 이전 화면 (한 화면 = 한 장면)
      let li, les, root, S, stage, hint, offs = [];
      function mount(v, index) {
        if (index && typeof index === 'object') { les = index; li = LESSONS.indexOf(index); } else { li = index; les = LESSONS[li]; }      // 130단계: 퀴즈는 객체로도 열림 (한글 입문 퀴즈)
        L = Life(); S = { i: -1, done: new Set(), busy: false, end: false, ans: {}, right: 0 };
        Progress.start(les.group || 'pron', les.id);
        Shell.title(les.title); Shell.back(() => (les.back ? les.back() : Shell.go(Home))); Sound.hold(true); Sound.song('calm'); Sound.duck(true);      // 138단계: 강의·퀴즈 중에는 배경음악 없음
        v.classList.remove('scroll');
        v.innerHTML = `<section class="ip pr sw">
          <div class="ip-top"><span class="ip-ch">${les.quiz ? 'Quiz' : les.review ? 'Reading Practice' : `Lesson ${li + 1} of 3`}</span><span class="ip-bar" aria-hidden="true"><i></i></span><span class="ip-n"></span></div>
          <div class="pr-stage"><button class="pr-hint" type="button" aria-label="Next"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 14l6-6 6 6"/></svg><span>Swipe up</span></button></div>
        </section>`;
        root = v.firstElementChild; stage = root.querySelector('.pr-stage'); hint = root.querySelector('.pr-hint');
        hint.addEventListener('click', () => next());
        Swipe(stage, { next, prev, scroller: () => stage.querySelector('.pr-card.cur'), drag: (dy) => { const c = stage.querySelector('.pr-card.cur'); if (c) { c.style.transition = 'none'; c.style.transform = `translateY(${dy}px)`; } }, cancel: () => { const c = stage.querySelector('.pr-card.cur'); if (c) { c.style.transition = ''; c.style.transform = ''; } } }, offs);
        go(0, 0);
      }
      const on = (el, ev, f, o) => { el.addEventListener(ev, f, o); return () => el.removeEventListener(ev, f, o); };
      function fit() {
        if (!root || !root.isConnected) return;
        const vh = (window.visualViewport && window.visualViewport.height) || window.innerHeight, top = root.getBoundingClientRect().top;
        root.style.height = Math.max(420, Math.round(vh - Math.max(0, top) - 10)) + 'px';
      }
      function unmount() { if (L) L.end(); L = null; Speech.stop(); Sound.duck(false); Sound.hold(false); offs.forEach((f) => f()); offs = []; }
      const needs = (stp) => stp.kind === 'try' || stp.kind === 'check' || stp.kind === 'drag' || stp.kind === 'read' || stp.kind === 'quiz';
      const locked = () => !S.end && S.i >= 0 && needs(les.steps[S.i]) && !S.done.has(S.i);
      function nav() {
        const n = les.steps.length, i = Math.min(S.i, n - 1);
        root.querySelector('.ip-bar i').style.width = (S.end ? 100 : (i + 1) / n * 100) + '%';
        root.querySelector('.ip-n').textContent = S.end ? '' : `${i + 1}/${n}`;
        hint.hidden = S.end || (S.i !== 0 && !S.flash); hint.classList.toggle('lock', locked()); hint.classList.toggle('first', S.i === 0);      // 106단계: 안내는 첫 화면에만 (못 넘어갈 때만 잠깐)
        hint.querySelector('span').textContent = locked() ? (les.steps[S.i].kind === 'read' ? 'Read it aloud first' : les.steps[S.i].kind === 'quiz' ? 'Choose an answer first' : 'Finish this first') : S.i === n - 1 ? 'Swipe up to finish' : 'Swipe up';
      }
      const ready = () => { S.done.add(S.i); nav(); };
      function next() {
        if (S.busy || S.end) return;
        if (locked()) { bounce(); return; }
        if (S.i < les.steps.length - 1) go(S.i + 1, 1); else finish();
      }
      function prev() { if (S.busy) return; if (S.end) { go(les.steps.length - 1, -1); return; } if (S.i > 0) go(S.i - 1, -1); else bounce(true); }
      function bounce(top) {
        const c = stage.querySelector('.pr-card.cur'); if (!c) return;
        c.style.transition = ''; c.style.transform = ''; c.classList.remove('nudge', 'nudge-d'); void c.offsetWidth; c.classList.add(top ? 'nudge-d' : 'nudge');
        if (!top) { S.flash = true; nav(); clearTimeout(S.ft); S.ft = setTimeout(() => { S.flash = false; if (root && root.isConnected) nav(); }, 1800); hint.classList.remove('shake'); void hint.offsetWidth; hint.classList.add('shake'); }
      }
      /* 새 화면을 아래(위)에서 밀어 올림(내림) */
      function page(dir, fill) {
        const old = stage.querySelector('.pr-card.cur'), card = h('div', 'pr-card cur'), inner = h('div', 'pr-in');
        card.appendChild(inner);
        if (dir) { card.style.transition = 'none'; card.style.transform = `translateY(${dir > 0 ? 100 : -100}%)`; }
        stage.insertBefore(card, hint);
        fill(inner, card);
        if (old) {
          old.classList.remove('cur'); S.busy = true;
          void card.offsetWidth; card.style.transition = ''; card.style.transform = '';
          old.style.transition = ''; old.style.transform = `translateY(${dir > 0 ? -100 : 100}%)`; old.style.opacity = '0.4';
          setTimeout(() => { old.remove(); S.busy = false; }, 460);
        } else { card.style.transition = ''; card.style.transform = ''; }
        return inner;
      }
      function go(i, dir) {
        if (L) L.end(); L = Life(); Speech.stop();
        S.i = i; S.end = false; const stp = les.steps[i];
        page(dir, (card) => {
          if (stp.title && stp.kind !== 'check') card.appendChild(h('h3', 'pr-h', kb(stp.title.replace(/ㅎ/g, '{ㅎ}'))));
          if (stp.html && stp.kind !== 'examples') card.appendChild(h('p', 'pr-say' + (['rule', 'drag', 'hpage'].includes(stp.kind) ? ' one' : ''), kb(stp.html)));
          R[stp.kind](card, stp);
        });
        nav();
      }
      function finish() {
        if (les.quiz) { quizEnd(); return; }
        if (L) L.end(); L = Life(); Speech.stop();
        Progress.done('pron', les.id);
        const won = SecCoin.give('pron:' + les.id, 'Hangul · ' + les.title);      // 103단계: 처음 마치면 +10
        const nx = LESSONS[li + 1]; S.end = true;
        const card = page(1, (c) => {
          c.innerHTML = `<div class="pr-end"><div class="pr-end-ic" aria-hidden="true">${CHECK_IC}</div><h3 class="pr-h">${les.review ? 'Practice complete!' : 'Lesson complete!'}</h3>${won ? `<p class="pr-coin">${SecCoin.COIN}+${SecCoin.N} coins</p>` : ''}
            <p class="pr-say">${les.review ? 'Great reading! Keep linking the sounds.' : 'Keep the spelling. Connect the sounds.'}</p>
            <div class="pr-end-btns">${nx ? `<button class="cta" type="button" data-a="nx">${nx.review ? 'Reading Practice' : 'Next: ' + kb(nx.title.replace(/ㅎ/g, '{ㅎ}'))}</button>` : ''}<button class="ghost" type="button" data-a="list">All lessons</button></div></div>`;
        });
        nav();
        const n2 = card.querySelector('[data-a="nx"]'); if (n2) n2.addEventListener('click', () => Shell.go(Lesson, li + 1));
        card.querySelector('[data-a="list"]').addEventListener('click', () => Shell.go(Home));
        setTimeout(() => { try { confetti(card); } catch (err) { /* 무시 */ } }, 350);
        L.later(() => nar(les.review ? 'Practice complete! Great reading!' : 'Lesson complete!'), 500);
      }
      /* 130단계: 퀴즈 끝 — 점수, 처음 마치면 +50 */
      function quizEnd() {
        if (L) L.end(); L = Life(); Speech.stop();
        Progress.done(les.group || 'pron', les.id);
        const n = les.steps.filter((x) => x.kind === 'quiz').length, right = Object.values(S.ans).filter((a) => a.ok).length;
        const miss = Object.keys(S.ans).filter((k) => !S.ans[k].ok).map((k) => les.steps[+k]).filter(Boolean);      // 228단계: 틀린 문제만 오답 노트
        const won = SecCoin.give(les.coin, 'Hangul · ' + les.title, 50);
        const nx = les.next || (LESSONS[li + 1] ? { label: 'Next: ' + LESSONS[li + 1].title, go: () => Shell.go(Lesson, li + 1) } : null);
        S.end = true;
        const msg = right === n ? 'Perfect score! Amazing!' : right >= n * 0.7 ? 'Great job! You really know this.' : 'Good try! Review the lessons and try again.';
        const card = page(1, (c) => {
          c.innerHTML = `<div class="pr-end qz-end"><div class="pr-end-ic" aria-hidden="true">${CHECK_IC}</div><h3 class="pr-h">Quiz complete!</h3>
            <p class="qz-score"><b>${right}</b><span>/ ${n}</span></p>${won ? `<p class="pr-coin">${SecCoin.COIN}+50 coins</p>` : ''}
            <p class="pr-say">${esc(msg)}</p>${miss.length ? `<div class="qz-notes"><h4>Review</h4>${miss.map((x) => `<div class="qz-note"><p class="qz-nq">${x.pron ? `<span lang="ko">${esc(x.w)}</span> · ${esc(x.en)}` : kb(x.q)}</p><p class="qz-na"><b>${x.pron ? '[' + esc(x.opts[x.a].t) + ']' : kb(x.opts[x.a].t)}</b></p><p class="qz-nw">${kb(x.why)}</p></div>`).join('')}</div>` : ''}
            <div class="pr-end-btns">${nx ? `<button class="cta" type="button" data-a="nx">${esc(nx.label)}</button>` : ''}<button class="ghost" type="button" data-a="again">Try Again</button><button class="ghost" type="button" data-a="list">${les.back ? 'Back to lessons' : 'All lessons'}</button></div></div>`;
        });
        nav();
        const n2 = card.querySelector('[data-a="nx"]'); if (n2) n2.addEventListener('click', () => nx.go());
        card.querySelector('[data-a="again"]').addEventListener('click', () => Shell.go(Lesson, les));
        card.querySelector('[data-a="list"]').addEventListener('click', () => (les.back ? les.back() : Shell.go(Home)));
        setTimeout(() => { try { confetti(card); } catch (err) { /* 무시 */ } }, 350);
        L.later(() => nar(`Quiz complete! You got ${right} out of ${n}.`), 500);
      }
      /* 단계별 그리기 */
      const R = {
        /* 130단계: 퀴즈 */
        qtitle(card, stp) {
          card.appendChild(h('div', 'qz-hero', `<span class="qz-hero-ic" aria-hidden="true">${QUIZ_IC}</span><h3 class="pr-h">${kb(stp.t)}</h3>${stp.sub ? `<p class="pr-say">${kb(stp.sub)}</p>` : ''}`));
          L.later(() => nar(stp.sub ? stp.t + '. ' + stp.sub : stp.t), 300);
        },
        quiz(card, stp) {
          const qi = les.steps.filter((x, k) => x.kind === 'quiz' && k < S.i).length + 1, total = les.steps.filter((x) => x.kind === 'quiz').length, my = S.i;
          const L1 = 'ABC';
          const box = h('div', 'qz' + (stp.pron ? ' pron' : ''));
          box.innerHTML = `<p class="qz-n">Question ${qi} of ${total}${stp.rule ? ` · <span>${kb(stp.rule.replace(/ㅎ/g, '{ㅎ}'))}</span>` : ''}</p>
            ${stp.pron ? `<div class="qz-word"><span class="qz-pic" aria-hidden="true">${stp.pic}</span><span class="qz-w" lang="ko">${esc(stp.w)}</span><span class="qz-en">${esc(stp.en)}</span></div><p class="qz-q">Choose the correct pronunciation.</p>` : `<p class="qz-q">${kb(stp.q)}</p>`}
            <div class="qz-opts">${stp.opts.map((o, k) => `<button class="qz-o" type="button" data-i="${k}"><span class="qz-l">${L1[k]}</span>${stp.pron ? `<span class="qz-t" lang="ko">[${esc(o.t)}]</span><span class="qz-spk" aria-hidden="true">${ICN_SPK}</span>` : `<span class="qz-ic" aria-hidden="true">${o.ic && /^[A-Z]{2,3}$/.test(o.ic) ? `<i class="qz-tag">${o.ic}</i>` : esc(o.ic || '')}</span><span class="qz-t">${kb(o.t)}</span>`}</button>`).join('')}</div>
            <p class="qz-why" hidden></p>`;
          card.appendChild(box);
          const btns = [...box.querySelectorAll('.qz-o')], why = box.querySelector('.qz-why');
          const playP = (k) => { const t = stp.opts[k].t; return VOICE[t] ? speak(t, 'qz:' + my + ':' + k) : tts(t, 'qz:' + my + ':' + k); };
          const show = (k, fresh) => {
            const ok = k === stp.a;
            btns.forEach((b, j) => { b.disabled = true; b.classList.toggle('right', j === stp.a); b.classList.toggle('wrong', j === k && !ok); b.classList.toggle('pick', j === k); });
            why.hidden = false; why.className = 'qz-why ' + (ok ? 'ok' : 'no');
            why.innerHTML = ok ? '<b>Correct!</b>' : `<b>Not quite.</b> ${kb(stp.why)}`;      // 228단계: 맞으면 Correct!만, 틀리면 설명(끝 화면 오답 노트에도)
            if (fresh) {
              S.ans[my] = { k, ok };
              if (ok) { Sound.success(); try { confetti(btns[k]); } catch (err) { /* 무시 */ } } else Sound.pop ? Sound.pop() : Sound.tap();
              Speech.stop();
              const adv = () => L.later(() => { if (S.i === my && !S.end && !S.busy) next(); }, 1000);      // 228단계: 1초 뒤 다음 문제로
              L.later(() => { nar(ok ? 'Correct!' : 'Not quite.').then(() => (stp.pron && S.i === my ? playP(stp.a) : null)).then(adv, adv); }, 120);
            }
            ready();
          };
          if (S.ans[my]) { show(S.ans[my].k, false); return; }      // 이미 푼 문제로 돌아옴: 결과만 보여 줌
          btns.forEach((b, k) => b.addEventListener('click', () => { if (!S.ans[my]) show(k, true); }));      // 누르면 바로 채점
          L.later(() => nar(stp.pron ? 'Choose the correct pronunciation.' : plainQ(stp.q)), 250);
        },
        say(card, stp) {
          if (stp.extra === 'silent') {
            const box = h('div', 'pr-big');
            box.innerHTML = ['아', '이', '오'].map((s) => `<button class="pr-syl" type="button" data-s="${s}" aria-label="Listen: ${s}"><span class="pr-syl-v"></span><span class="tag">silent ㅇ</span></button>`).join('');
            card.appendChild(box);
            box.querySelectorAll('.pr-syl').forEach((b) => { const V = Vis(b.querySelector('.pr-syl-v'), { w: b.dataset.s }); V.S[0].cho.classList.add('silent'); b.addEventListener('click', () => { Speech.stop(); speak(b.dataset.s); }); });
          } else if (stp.extra === 'rule1') {
            card.appendChild(h('p', 'pr-motto', 'Keep the spelling.<br>Connect the sounds.'));
            card.appendChild(h('p', 'pr-note', kb('Note: a final {ㅇ} stays where it is. {ㅎ} and a few other pairs follow their own rules.')));
          } else if (stp.extra === 'kinds') {
            const box = h('div', 'pr-kinds');
            box.innerHTML = `<div class="pr-kind"><b class="pr-kind-t">Same letter twice</b><span class="pr-kind-l" lang="ko">ㄲ ㅆ</span><span class="pr-kind-d">One tense sound.<br>It moves as one.</span></div>
              <div class="pr-kind b"><b class="pr-kind-t">Two different letters</b><span class="pr-kind-l" lang="ko">ㄺ ㄵ ㅄ</span><span class="pr-kind-d">A double batchim.<br>It can split in two.</span></div>`;
            card.appendChild(box);
            const pair = h('div', 'pr-pair');
            card.appendChild(pair);
            const a = wordView(ex('볶음밥'), { noCap: true }), b = wordView(ex('읽어요'), { noCap: true });
            pair.append(a.el, b.el); L.later(() => a.play(false), 300); L.later(() => b.play(false), 2600);
          } else if (stp.extra === 'watchout') {
            const box = h('div', 'pr-watch');
            box.innerHTML = `<p class="pr-watch-t">Watch out</p>
              <p>${kb('{ㄼ} is usually {ㄹ}, but {밟다} → [{밥따}].')}</p>
              <p>${kb('In verbs and adjectives, {ㄺ} before {ㄱ} can keep {ㄹ}: {읽고} → [{일꼬}].')}</p>
              <p class="pr-note">${kb('{ㄶ} and {ㅀ} have {ㅎ} inside. They come in The Sound of {ㅎ}.')}</p>`;
            card.appendChild(box);
            const chips = h('div', 'pr-chips'); card.appendChild(chips);
            const area = h('div', 'pr-area'); card.appendChild(area);
            pick(chips, area, ['밟다', '읽고'], 0);
          } else if (stp.extra === 'combos') {
            card.appendChild(h('p', 'pr-term', 'Aspiration <span lang="ko">(거센소리되기)</span>'));
            const grid = h('div', 'pr-combos');
            const C1 = [['ㄱ', 'ㅋ'], ['ㄷ', 'ㅌ'], ['ㅂ', 'ㅍ'], ['ㅈ', 'ㅊ']], C2 = [['ㄱ', 'ㅋ'], ['ㄷ', 'ㅌ'], ['ㅈ', 'ㅊ']];
            grid.innerHTML = `<div class="pr-combo-col">${C1.map(([a, r]) => `<button class="pr-combo" type="button" data-a="${a}" data-b="ㅎ" data-r="${r}"><span lang="ko"><i>${a}</i> + <i>ㅎ</i> → <b>${r}</b></span></button>`).join('')}</div>
              <div class="pr-combo-col">${C2.map(([a, r]) => `<button class="pr-combo" type="button" data-a="ㅎ" data-b="${a}" data-r="${r}"><span lang="ko"><i>ㅎ</i> + <i>${a}</i> → <b>${r}</b></span></button>`).join('')}</div>`;
            card.appendChild(grid);
            grid.querySelectorAll('.pr-combo').forEach((b) => b.addEventListener('click', () => { const spans = b.querySelectorAll('i, b'); b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); Speech.stop(); speak(b.dataset.r === 'ㅋ' ? '카' : b.dataset.r === 'ㅌ' ? '타' : b.dataset.r === 'ㅍ' ? '파' : '차'); }));
          }
        },
        hear(card, stp) {
          const e = ex(stp.w);
          card.appendChild(h('h3', 'pr-h', 'Listen first'));
          card.appendChild(h('p', 'pr-big-w', ko(e.w)));
          const box = h('div', 'pr-hear');
          box.innerHTML = `<button class="pr-hb" type="button" data-a="sep"><span class="pr-hb-t">Separate syllables</span><span class="pr-hb-s" lang="ko">${[...e.w].join(' / ')}</span><span class="pr-hb-n">Demo: each syllable read on its own</span></button>
            <button class="pr-hb nat" type="button" data-a="nat"><span class="pr-hb-t">Natural pronunciation</span><span class="pr-hb-s" lang="ko">[${esc(e.p)}]</span><span class="pr-hb-n">The way people say it</span></button>`;
          card.appendChild(box);
          card.appendChild(h('div', 'pw-btns', `<button class="pill2" type="button" data-a="cmp">${ICN_SPK} Compare</button>`));
          card.appendChild(h('p', 'pr-say small', 'Notice how the sounds connect in natural speech.'));
          const mark = (b, on) => b.classList.toggle('playing', on);
          const sep = box.querySelector('[data-a="sep"]'), nat = box.querySelector('[data-a="nat"]');
          sep.addEventListener('click', async () => { Speech.stop(); mark(sep, true); await separate(e); mark(sep, false); });
          nat.addEventListener('click', async () => { Speech.stop(); mark(nat, true); await natural(e, true); mark(nat, false); });
          card.querySelector('[data-a="cmp"]').addEventListener('click', async () => {
            Speech.stop(); const run = L;
            mark(sep, true); await separate(e); mark(sep, false); if (!run.alive) return;
            await run.wait(700); if (!run.alive) return;
            mark(nat, true); await natural(e, true); mark(nat, false);
          });
        },
        watch(card, stp) {
          const W = wordView(ex(stp.w)); card.appendChild(W.el); L.later(() => W.play(), 300);
        },
        examples(card, stp) {
          if (stp.html) card.appendChild(h('p', 'pr-say', kb(stp.html)));
          const chips = h('div', 'pr-chips'); card.appendChild(chips);
          const area = h('div', 'pr-area'); card.appendChild(area);
          pick(chips, area, stp.ws, 0);
          if (stp.more) {
            const mb = h('button', 'pr-more', 'More examples'); mb.type = 'button'; card.insertBefore(mb, area);
            mb.addEventListener('click', () => { mb.remove(); stp.more.forEach((w) => chips.appendChild(chip(w, chips, area))); });
          }
          if (stp.more || stp.ws.includes('닭')) card.appendChild(groupsNote());
        },
        try(card, stp) { tryStep(card, stp, ready); },
        drag(card, stp) { tryStep(card, Object.assign({}, stp, { bare: true }), ready); },
        dlist(card) {
          card.appendChild(h('p', 'pr-say one', 'Some syllables have <b>two</b> final consonants.'));
          card.appendChild(h('p', 'pr-say db-sub', 'They are called double batchim (<span lang="ko">겹받침</span>).'));
          const g = h('div', 'db-grid'); DB.forEach((j, k) => { const t = dbTile(j); t.classList.add('pop'); t.style.animationDelay = (k * 55) + 'ms'; g.appendChild(t); }); card.appendChild(g);
          L.later(async () => { await nar('Some syllables have two final consonants.'); await nar('They are called double batchim.'); }, 300);
        },
        dpanic(card) {
          card.appendChild(h('p', 'pr-say one', 'Looks hard? Don’t panic!'));
          const g = h('div', 'db-grid'), l2 = h('p', 'db-line', 'The rest → say the <b>first</b> one.');
          const mem = h('div', 'db-mem', `<div class="db-mem-h">${ICN_BULB}<span>Just remember these 3</span></div><div class="db-mem-row"></div><p class="db-line">These 3 → say the <b>second</b> one.</p><p class="db-line db-exc">There are a few exceptions.</p>`);
          const re = h('button', 'pr-re', `${ICN_RE}<span>Replay</span>`); re.type = 'button';
          card.append(g, l2, mem, re);
          const row = mem.querySelector('.db-mem-row'), l1 = mem.querySelector('.db-line'), exc = mem.querySelector('.db-exc');
          let run = 0;
          const flip = (els, mutate, ms) => {
            const r0 = new Map(els.map((x) => [x, x.getBoundingClientRect()])); mutate();
            els.forEach((x) => { const a = r0.get(x), b2 = x.getBoundingClientRect(); x.style.transition = 'none'; x.style.transform = `translate(${(a.left - b2.left).toFixed(1)}px,${(a.top - b2.top).toFixed(1)}px)`; });
            void g.offsetWidth;
            els.forEach((x, k) => { x.style.transition = `transform ${ms}ms cubic-bezier(.3,.75,.25,1) ${x.dataset.d || 0}ms`; x.style.transform = ''; });
          };
          async function play() {
            const my = ++run, ok = () => my === run && L && L.alive;
            g.innerHTML = ''; row.innerHTML = ''; mem.classList.remove('on'); [l1, l2, exc].forEach((x) => x.classList.remove('on'));
            const tiles = DB.map((j) => g.appendChild(dbTile(j)));
            await L.wait(250); await nar('Looks hard? Don’t panic!'); if (!ok()) return;
            const three = tiles.filter((t) => DB3.includes(t.dataset.j));
            three.forEach((t, k) => { t.dataset.d = k * 140; t.classList.add('pick3'); });
            mem.classList.add('on');
            flip(tiles, () => three.forEach((t) => row.appendChild(t)), 950);
            await nar('Just remember these three.'); await L.wait(200); if (!ok()) return;
            l1.classList.add('on'); three.forEach((t) => { t.querySelector('.a').classList.add('dim'); t.querySelector('.z').classList.add('blink'); });
            await nar('For these three, say the second one.'); if (!ok()) return;
            exc.classList.add('on'); await nar('There are a few exceptions.'); await L.wait(300); if (!ok()) return;
            l2.classList.add('on'); tiles.filter((t) => !three.includes(t)).forEach((t) => { t.querySelector('.z').classList.add('dim'); t.querySelector('.a').classList.add('blink'); });
            await nar('For the rest, say the first one.');
          }
          re.addEventListener('click', play);
          L.later(play, 60);
        },
        // 104단계: 어느 자음을 읽을까? — 1초 뒤 질문 · 누르면 소리 + 읽는 자음이 반짝
        dguess(card, stp) {
          const e = { w: stp.w, p: stp.p, ops: [], sp: 1 }, W = wordView(e, { bare: true, noCap: true, btns: false, max: 120 });
          W.el.classList.add('dg-big'); card.appendChild(W.el);
          const q = h('p', 'db-line dg-q', 'Guess which one you should read.'), tap = h('button', 'dg-tap', `${ICN_SPK}<span>Tap</span>`);
          tap.type = 'button'; tap.setAttribute('aria-label', 'Tap to listen'); card.append(q, tap);
          const rec = !!VOICE[stp.p];
          L.later(() => { q.classList.add('on'); tap.classList.add('on'); nar('Guess which one you should read.'); }, 1000);
          tap.addEventListener('click', async () => {
            Speech.stop(); const V = W.V || W.reset(), [A, Z] = V.S[0].jong, say = stp.k ? Z : A, mute = stp.k ? A : Z;
            say.classList.remove('blink'); void say.offsetWidth; say.classList.add('blink'); mute.classList.add('dim');
            W.result(); tap.classList.add('played'); tap.querySelector('span').textContent = 'Again';
            await (rec ? speak(stp.p) : tts(stp.p));
          });
          W.reset();
        },
        dnomem(card) {
          card.classList.add('pr-title');
          card.appendChild(h('p', 'hk-dyk', 'Good news!'));
          card.appendChild(h('h3', 'pr-big-t mn-t', 'Actually, you don’t need to memorize this.'));
          card.appendChild(h('p', 'pr-say', 'The best way is to pick it up naturally from real sentences.'));
          L.later(async () => { await nar('Good news! Actually, you don’t need to memorize this.'); await nar('The best way is to pick it up naturally from real sentences.'); }, 300);
          card.appendChild(h('div', 'nm-ic', '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="12" width="48" height="34" rx="10" fill="#E6F7F1"/><path d="M20 46l-6 10 14-10" fill="#E6F7F1"/><path d="M20 26h24M20 34h15" stroke="#1E9E6A" stroke-width="4" stroke-linecap="round"/></svg>'));
        },
        // 104단계: ㅎ — 아주 약한 소리 / 숨이 많이 나오는 소리
        hdyk(card, stp) {
          card.classList.add('pr-title');
          if (stp.v === 'air') {      // 107단계: 두 번째 규칙 — 선생님이 빨간 펜으로 체크하고 'Also' 라고 적은 것처럼
            card.appendChild(h('div', 'hk-top', `<p class="hk-dyk">Did you know?</p>${ALSO_HTML()}`));
            L.later(async () => { await nar('Also! Did you know? When you say H, you push out a lot of air.'); await nar('That air changes the consonant next to it.'); }, 300);
          } else { card.appendChild(h('p', 'hk-dyk', 'Did you know?')); L.later(() => nar('Did you know? H is a very weak sound.'), 300); }
          if (stp.v === 'weak') {
            card.appendChild(h('h3', 'pr-big-t mn-t', kb('{ㅎ} is a very weak sound.')));
            card.appendChild(h('div', 'hk-weak', '<i class="hk-sw l" aria-hidden="true"></i><span class="hk-h" lang="ko">ㅎ</span><i class="hk-sw r" aria-hidden="true"></i>'));
          } else {
            card.appendChild(h('h3', 'pr-big-t mn-t', kb('When you say {ㅎ}, you push out a lot of air.')));
            card.appendChild(h('p', 'pr-say', 'That air changes the consonant next to it.'));
            card.appendChild(h('div', 'hk-air', '<span class="hk-h big" lang="ko">ㅎ</span><span class="hk-wind" aria-hidden="true"><i></i><i></i><i></i></span>'));
          }
        },
        hdrop(card, stp) { twoWords(card, stp.ws, 80, () => lead('So H doesn’t link like other consonants. It often just disappears.')); },
        hasp(card, stp) {
          card.appendChild(h('div', 'hk-eq', `<b lang="ko">${stp.a}</b><i>+</i><b lang="ko">ㅎ</b><i>=</i><b class="r" lang="ko">${stp.z}</b>`));
          const W = wordView(Object.assign({}, ex(stp.w), { na: 1 }), { bare: true, noCap: true, btns: false, max: 92 }), re = h('button', 'pr-re', `${ICN_RE}<span>Replay</span>`);
          re.type = 'button'; W.el.appendChild(re); re.addEventListener('click', () => { Speech.stop(); W.play(); }); card.appendChild(W.el); W.reset();
          if (stp.note) card.appendChild(h('p', 'pr-note', kb(stp.note)));
          L.later(async () => { await lead(`${EN_J[stp.a]} plus H becomes ${EN_J[stp.z]}.`); await W.play(); if (stp.note) { await L.wait(700); nar('The order doesn’t matter. H plus D becomes T, too.'); } }, 350);
        },
        // 104단계: Review = 읽기 연습
        rtitle(card, stp) { card.classList.add('pr-title'); card.appendChild(h('h3', 'pr-big-t', esc(stp.t))); if (stp.sub) card.appendChild(h('p', 'pr-say', esc(stp.sub))); L.later(async () => { await nar(stp.t + '.'); await nar(stp.sub); }, 300); },
        // 116단계: Read 누르면 원래 글자 → 읽는 발음으로 자모가 부드럽게 이동, 동시에 소리
        rword(card, stp) {
          card.appendChild(h('div', 'rw-pic', stp.pic));
          const e = ex(stp.w), n = [...stp.w].length, row = h('div', 'rw-row'), vb = h('div', 'pw-vis'), spk = h('button', 'pw-spk rw-spk', ICN_SPK);
          spk.type = 'button'; spk.setAttribute('aria-label', 'Listen: ' + stp.w);
          row.append(vb, spk); card.appendChild(row);
          const avail = Math.max(200, (card.clientWidth || 330) - 52), b = Math.max(40, Math.min(96, Math.floor((avail - 8) / n)));
          vb.style.width = (n * b + 8) + 'px';
          let V = Vis(vb, e, true, b);
          card.appendChild(h('p', 'rw-en', esc(stp.en)));
          card.appendChild(h('p', 'db-line dg-q on', 'Guess how it’s pronounced.'));
          const rb = readBtn(); card.appendChild(rb);
          const sound = () => (VOICE[e.p] ? speak(e.p) : tts(stp.w));
          spk.addEventListener('click', () => { Speech.stop(); spk.classList.add('on'); Promise.resolve(sound()).then(() => spk.classList.remove('on')); });      // 117단계: 단어 옆 작은 스피커 (소리만)
          L.later(() => nar('Guess how it’s pronounced. Then tap Read.'), 300);
          rb.addEventListener('click', async () => {
            if (rb.classList.contains('busy')) return; rb.classList.add('busy'); Speech.stop();
            V = Vis(vb, e, true, b); await L.wait(120);
            await Promise.all([allAtOnce(V, e.ops), sound()]);
            rb.classList.remove('busy'); rb.querySelector('b').textContent = 'Read again';
          });
        },
        read(card, stp) {
          card.appendChild(h('h3', 'pr-h', 'Read it aloud.'));
          const box = h('div', 'rd-s2'), B = 44, words = stp.s.split(' ');
          card.appendChild(box); card.appendChild(h('p', 'rd-en', esc(stp.en)));
          const parts = words.map((w) => {
            const ko = w.replace(/[^가-힣]/g, ''), pn = w.slice(w.indexOf(ko) + ko.length), wd = h('span', 'rd-wd');
            const vb = h('div', 'pw-vis'); vb.style.width = (ko.length * B + 8) + 'px'; wd.appendChild(vb);
            if (pn) wd.appendChild(h('span', 'rd-pn', esc(pn)));
            box.appendChild(wd);
            const e = ex(ko); return { ko, e, vb, V: Vis(vb, e, true, B) };
          });
          const rb = readBtn(); card.appendChild(rb);
          L.later(() => nar('Read it aloud. Then tap Read.'), 300);
          rb.addEventListener('click', async () => {
            if (rb.classList.contains('busy')) return; rb.classList.add('busy'); Speech.stop();
            parts.forEach((q) => { q.V = Vis(q.vb, q.e, true, B); }); await L.wait(120);
            const au = VOICE[stp.s] ? speak(stp.s) : tts(stp.s);
            await Promise.all([...parts.map((q) => allAtOnce(q.V, q.e.ops)), au]);      // 117단계: 모든 변동이 한꺼번에
            rb.classList.remove('busy'); rb.querySelector('b').textContent = 'Read again'; ready();
          });
        },
        // 103단계: 쉽게 외우기 — ㄹㅁ → 20, ㄹㄱ → 27, ㄹㅍ → 2Ⅱ → 22
        dmem(card) {
          const ROMAN2 = '<svg viewBox="0 0 50 60" aria-label="Roman numeral two"><rect x="3" y="5" width="44" height="8" rx="1.5"/><rect x="3" y="47" width="44" height="8" rx="1.5"/><rect x="12" y="5" width="8.5" height="50"/><rect x="29.5" y="5" width="8.5" height="50"/></svg>';
          card.appendChild(h('h3', 'pr-big-t mn-t', 'Easy way to remember'));
          const rows = [['ㄹㅁ', ['2', '0']], ['ㄹㄱ', ['2', '7']], ['ㄹㅍ', ['2', 'Ⅱ'], '2']];
          const list = h('div', 'mn-list'); card.appendChild(list);
          const say = h('p', 'mn-say', 'Just remember <b>20, 27, 22</b>!'); card.appendChild(say);
          const re = h('button', 'pr-re', `${ICN_RE}<span>Replay</span>`); re.type = 'button'; card.appendChild(re);
          let run = 0;
          async function play() {
            const my = ++run, ok = () => my === run && L && L.alive;
            list.innerHTML = ''; say.classList.remove('on');
            const NUMS = ['Twenty.', 'Twenty-seven.', 'Two, and two in Roman numerals.'];
            const R2 = rows.map(([pr, nums, late]) => {
              const r = h('div', 'mn-row');
              r.innerHTML = `<span class="db" lang="ko"><span>${pr[0]}</span><span>${pr[1]}</span></span><span class="mn-ar" aria-hidden="true">→</span>
                <span class="mn-big">${[...pr].map((j, k) => `<span class="mn-c"><i class="j" lang="ko">${j}</i><i class="n${nums[k] === 'Ⅱ' ? ' ro' : ''}">${nums[k] === 'Ⅱ' ? ROMAN2 : nums[k]}</i>${late && k === 1 ? `<i class="n n2">${late}</i>` : ''}</span>`).join('')}</span>
                ${late ? `<small class="mn-note">${ROMAN2} = 2 in Roman numerals</small>` : ''}`;
              list.appendChild(r); return r;
            });
            await nar('Here is an easy way to remember.'); if (!ok()) return;
            for (const [k, r] of R2.entries()) {
              await L.wait(k ? 400 : 200); if (!ok()) return;
              r.classList.add('in'); await L.wait(550); if (!ok()) return;
              r.classList.add('on'); await nar(NUMS[k]); if (!ok()) return;
              if (rows[k][2]) { await L.wait(300); r.classList.add('on2'); await nar('Twenty-two.'); if (!ok()) return; }
            }
            await L.wait(400); if (!ok()) return; say.classList.add('on'); await nar('Just remember twenty, twenty-seven, twenty-two!');
          }
          re.addEventListener('click', play);
          L.later(play, 60);
        },
        dex(card) {
          card.appendChild(h('p', 'pr-say one', 'For example:'));
          const e = { w: '삶', p: '삼', ops: [], sp: 0 }, W = wordView(e, { bare: true, noCap: true, btns: false, max: 92 });
          W.el.classList.add('db-big'); card.appendChild(W.el);
          const note = h('p', 'db-line', '<span lang="ko">ㄹㅁ</span> → say the <b>second</b> one.'); card.appendChild(note);
          const re = h('button', 'pr-re', `${ICN_RE}<span>Replay</span>`); re.type = 'button'; card.appendChild(re);
          const rest = h('div', 'db-rest'); rest.innerHTML = '<p class="db-line on">The rest → say the <b>first</b> one. Tap each.</p><div class="db-cards"></div>'; card.appendChild(rest);
          const all = [['삶', '삼'], ...DB_REST], rec = all.every(([, q]) => !!VOICE[q]);
          const say1 = (q) => (rec ? speak(q) : tts(q));
          let run = 0;
          async function big() {
            const my = ++run, V = W.reset(); note.classList.remove('on'); Speech.stop();
            await L.wait(500); if (my !== run) return;
            await V.op(['split', 0]); if (my !== run) return;
            await L.wait(250);
            const [A, Z] = V.S[0].jong; A.classList.add('dim'); Z.classList.add('blink');
            W.result(); note.classList.add('on'); await say1('삼');
          }
          re.addEventListener('click', big);
          L.later(big, 200);
          L.later(() => {
            rest.classList.add('on'); const box = rest.querySelector('.db-cards');
            DB_REST.forEach(([w, q], k) => {
              const c = h('button', 'db-card'); c.type = 'button'; c.setAttribute('aria-label', `Listen: ${w}`);
              c.innerHTML = '<div class="pw-vis"></div><span class="db-q" lang="ko"></span>'; c.style.animationDelay = (k * 70) + 'ms'; box.appendChild(c);
              const V = Vis(c.querySelector('.pw-vis'), { w, p: q, ops: [], sp: 1 }, true, 56), [A, Z] = V.S[0].jong;
              c.addEventListener('click', async () => {
                Speech.stop(); box.querySelectorAll('.db-card').forEach((x) => x.classList.remove('playing')); c.classList.add('playing');
                A.classList.remove('blink'); void A.offsetWidth; A.classList.add('blink'); Z.classList.add('dim');
                c.querySelector('.db-q').textContent = `[${q}]`; c.classList.add('heard');
                await say1(q); c.classList.remove('playing');
              });
            });
          }, 3600);
        },
        dlink(card) {
          card.appendChild(h('div', 'hk-top up', `<p class="pr-say one">${kb('When it links, the <b>second</b> consonant moves into the {ㅇ}.')}</p>${ALSO_HTML()}`));
          twoWords(card, ['읽어요', '밟아요'], 84, () => lead('Also! When it links, the second consonant moves into the silent circle.'));
        },
        title(card, stp) { card.classList.add('pr-title'); card.appendChild(h('h3', 'pr-big-t', esc(stp.t))); L.later(() => nar(stp.t), 300); },
        one(card, stp) {
          const e = ex(stp.w), W = wordView(e, { bare: true, noCap: true }); card.appendChild(W.el); W.reset(); L.later(() => W.play(), 600);
        },
        rule(card, stp) {
          const e = ex(stp.w), W = wordView(e, { bare: true, noCap: true, btns: false }); card.appendChild(W.el);
          const re = h('button', 'pr-re', `${ICN_RE}<span>Replay</span>`); re.type = 'button'; W.el.appendChild(re);
          re.addEventListener('click', () => { Speech.stop(); W.play(false); });
          W.reset(); L.later(async () => { await lead('A final consonant moves into the silent circle of the next syllable.'); await W.play(false); await L.wait(500); nar('Tap to compare the separate sound and the natural sound.'); }, 350);
          const cmp = h('div', 'pr-cmp');
          cmp.innerHTML = `<p class="pr-cmp-t">Compare</p>
            <svg class="pr-cmp-ar" viewBox="0 0 220 36" aria-hidden="true"><path d="M100 6L48 30M56.9 31.1L48 30L52.9 22.5"/><path d="M120 6L172 30M163.1 31.1L172 30L167.1 22.5"/></svg>
            <div class="pr-cmp-cols">
              <div class="pr-cmp-col"><span class="pr-cmp-lab">Separate sound</span><div class="pr-boxes">${[...e.w].map((c, i) => `<button class="pr-box" type="button" data-i="${i}" lang="ko" aria-label="Listen: ${c}">${esc(c)}</button>`).join('')}</div></div>
              <div class="pr-cmp-col"><span class="pr-cmp-lab">Natural sound</span><button class="pr-nat" type="button" aria-label="Listen: ${esc(e.w)}"><span lang="ko">${esc(e.w)}</span>${ICN_SPK}</button></div>
            </div>`;
          card.appendChild(cmp);
          cmp.querySelectorAll('.pr-box').forEach((b) => b.addEventListener('click', async () => {
            Speech.stop(); cmp.querySelectorAll('.pr-box, .pr-nat').forEach((x) => x.classList.remove('playing')); b.classList.add('playing');
            await (allRec(e) ? speak(e.w[+b.dataset.i]) : tts(e.w[+b.dataset.i])); b.classList.remove('playing');
          }));
          const nat = cmp.querySelector('.pr-nat');
          nat.addEventListener('click', async () => { Speech.stop(); cmp.querySelectorAll('.pr-box').forEach((x) => x.classList.remove('playing')); nat.classList.add('playing'); await natural(e, true); nat.classList.remove('playing'); });
        },
        check(card, stp) { checkStep(card, stp, ready); },
      };
      function chip(w, chips, area) {
        const b = h('button', 'pr-chip', ko(w)); b.type = 'button';
        b.addEventListener('click', () => { Speech.stop(); chips.querySelectorAll('.pr-chip').forEach((c) => c.classList.toggle('on', c === b)); area.innerHTML = ''; const W = wordView(ex(w)); area.appendChild(W.el); W.play(); });
        return b;
      }
      function pick(chips, area, ws, first) {
        ws.forEach((w) => chips.appendChild(chip(w, chips, area)));
        L.later(() => { const c = chips.children[first]; if (c) c.click(); }, 300);
      }
      function groupsNote() {
        const d = h('div', 'pr-groups');
        d.innerHTML = `<div><b>Usually the second one</b><span lang="ko">ㄺ→ㄱ · ㄻ→ㅁ · ㄿ→ㅂ</span></div><div><b>Usually the first one</b><span lang="ko">ㄳ→ㄱ · ㄵ→ㄴ · ㄼ→ㄹ · ㄽ→ㄹ · ㄾ→ㄹ · ㅄ→ㅂ</span></div>`;
        return d;
      }
      return { id: 'pron-lesson', mount, unmount };
    })();

    /* 117단계: 한 단어 안의 변동도 한꺼번에 — 겹받침은 먼저 바로 나누고, 나머지 변동을 동시에 */
    function allAtOnce(V, ops) {
      ops = ops || [];
      ops.filter((o) => o[0] === 'split').forEach((o) => V.splitNow(o[1]));
      return Promise.all(ops.filter((o) => o[0] !== 'split').map((o) => V.op(o)));
    }
    const readBtn = () => { const b = h('button', 'rd-mic rd-play', `<span class="rd-ring"></span>${ICN_SPK}<b>Read</b>`); b.type = 'button'; return b; };
    /* 110단계: 영어 설명 나레이션 — 읽는 동안 기다렸다가 애니메이션 (소리가 안 나면 길이만큼 기다림) */
    // 113단계: 빨간 크레용으로 쓴 'Also' + 체크 (거친 테두리 · 얼룩진 크레용 결)
    let alsoN = 0;
    const CRAYON = (id) => `<filter id="${id}" x="-10%" y="-20%" width="120%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency="1.7" numOctaves="1" seed="7" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.75" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>`;
    /* 122단계: 'Also'를 글꼴 없이 손으로 쓴 획(SVG 선)으로 — 폰마다 필기체 글꼴로 바뀌던 것. 체크 바로 옆에 붙여, 체크를 먼저 긋고 A·l·s·o를 차례로 씀 */
    const ALSO_STROKES = [
      'M4 27c3 2 6 5 8.5 9.5 1 1.8 2.6 1.9 3.6.2C21 26 29 16.5 39 8',                   // 체크
      'M46 40.5c2.8-10 6-20.5 9.6-31.2.4-1.2 1.2-1.2 1.6 0 3.4 10.2 6.4 20.6 8.6 31',     // A
      'M50.2 28.6c4.2-.6 8.4-.9 12.6-.8',                                                // A 가로획
      'M73.4 7.5c-.6 10.8-.5 21.6.6 32.8',                                               // l
      'M90.6 24.4c-2.8-2.6-10.2-2.8-10.4 1.8-.2 4.6 10.6 4.2 10.4 9.4-.2 5.4-8.6 5.6-12 2.6', // s
      'M105.4 22.8c-6.2-.6-9.4 5-8.8 10.2.6 5.4 5.8 8 10 5.4 4.6-2.8 4.4-11.4-1.4-15.6',  // o
    ];
    const ALSO_AT = [0.35, 0.95, 1.2, 1.32, 1.5, 1.72];
    const ALSO_HTML = () => { const id = 'rpc' + (++alsoN); return `<span class="rp2" aria-label="Also"><svg viewBox="0 0 114 46" aria-hidden="true"><defs>${CRAYON(id)}</defs><g filter="url(#${id})">${ALSO_STROKES.map((d, k) => `<path pathLength="1" d="${d}" style="animation-delay:${ALSO_AT[k]}s${k ? ';animation-duration:.2s' : ''}"/>`).join('')}</g></svg></span>`; };
    const EN_J = { 'ㄱ': 'G', 'ㄷ': 'D', 'ㅂ': 'B', 'ㅈ': 'J', 'ㅋ': 'K', 'ㅌ': 'T', 'ㅍ': 'P', 'ㅊ': 'CH', 'ㅎ': 'H' };
    const plain = (t) => String(t || '').replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/\{ㅇ\}|ㅇ/g, 'silent circle').replace(/\{([ㄱ-ㅎ])\}/g, (m, j) => EN_J[j] || j).replace(/[ㄱ-ㅎ]/g, (j) => EN_J[j] || '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
    /* 121단계: 설명이 이미 화면에 있는 장면 — 설명을 끝까지 다 읽을 때까지 기다리지 않고, 읽기 시작하고 잠깐 뒤 애니메이션 (설명은 계속 읽음) */
    const lead = (text, ms = 900) => Promise.race([nar(text), L.wait(ms)]);
    async function nar(text) {
      if (!text || !L || !L.alive) return;
      /* 120단계 → 129단계: 기다리는 시간은 '실제로 읽기 시작한 때'부터 잼. 요청한 때부터 재면 아이폰처럼 음성이 늦게 시작하는 기기에서
         설명이 끝나기 전에 다음 장면·다음 설명이 시작돼 소리가 점점 밀리고 겹쳤음. '끝' 신호가 끝내 안 오는 기기만 넉넉한 시간 뒤에 넘어감 */
      const my = L, t0 = Date.now(), est = text.split(/\s+/).length * 380 + 700; let ok = false, began = 0;
      const said = Speech.say(text, 'en', undefined, () => { began = Date.now(); });
      const cap = new Promise((r) => { const f = () => { if (!my.alive) return; const n = Date.now(); if (began ? n - began > est * 1.8 + 1500 : n - t0 > 5000) r('cap'); else setTimeout(f, 200); }; setTimeout(f, 200); });
      try { ok = await my.guard(Promise.race([said, cap])); } catch (err) { ok = false; }
      if (!my.alive) return new Promise(() => {});
      if (ok !== true && ok !== 'cap') await my.wait(Math.max(0, est - (Date.now() - t0)));      // 음성을 못 냈으면 읽는 시간만큼은 글을 보여 줌
    }
    /* 105단계: 단어 두 개 — 첫 단어는 처음부터 보이고 애니메이션, 끝나면 둘째 단어가 그 밑에 부드럽게 나타난 뒤 애니메이션 */
    function twoWords(card, ws, max, pre) {
      const Ws = ws.map((w, k) => {
        const W = wordView(ex(w), { bare: true, noCap: true, btns: false, max }), re = h('button', 'pr-re', `${ICN_RE}<span>Replay</span>`);
        re.type = 'button'; W.el.appendChild(re); re.addEventListener('click', () => { Speech.stop(); W.play(); }); card.appendChild(W.el);
        if (k) W.el.classList.add('later');
        W.reset(); return W;
      });
      L.later(async () => {
        if (pre) await pre();
        await Ws[0].play(); await L.wait(700); if (!L.alive) return;
        Ws[1].el.classList.add('in'); await L.wait(700); if (L.alive) Ws[1].play();
      }, 400);
    }
    function tryStep(card, stp, ready) {
      const e = ex(stp.w), li = (e.ops.find((o) => o[0] === 'link' || o[0] === 'merge') || [0, 0])[1];      // 움직이는 받침이 있는 음절
      const W = wordView(e, { btns: false, noCap: true, bare: !!stp.bare }); card.appendChild(W.el);
      if (stp.html) L.later(() => nar(plain(stp.html)), 300);
      const msg = h('p', 'pr-msg', stp.mode === 'merge' || stp.bare ? '' : 'Drag it, or tap it and then tap the empty spot.'); card.appendChild(msg);
      let busy = false, sel = null;
      function setup() {
        const V = W.reset(); sel = null; busy = false;
        if (stp.mode === 'second') V.splitNow(li);
        const S = V.S, target = S[li + 1] && S[li + 1].cho;
        if (stp.mode === 'merge') {
          const cons = []; S.forEach((s) => { if (s.cho && s.cho.dataset.t !== 'ㅇ') cons.push(s.cho); s.jong.forEach((t) => cons.push(t)); });
          cons.forEach((t) => { t.classList.add('pick'); t.setAttribute('role', 'button'); t.tabIndex = 0;
            const go = () => { if (busy) return; t.classList.toggle('sel'); const chosen = cons.filter((x) => x.classList.contains('sel')); if (chosen.length === 2) judgeMerge(chosen); };
            t.addEventListener('click', go); t.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(); } }); });
          return;
        }
        target.classList.add('target');
        const movers = stp.mode === 'second' ? S[li].jong.slice() : [S[li].jong[S[li].jong.length - 1]];
        movers.forEach((t) => {
          t.classList.add('drag'); t.setAttribute('role', 'button'); t.tabIndex = 0;
          let pd = null;
          t.addEventListener('pointerdown', (ev) => { if (busy) return; pd = { x: ev.clientX, y: ev.clientY, moved: 0 }; try { t.setPointerCapture(ev.pointerId); } catch (err) { /* 무시 */ } t.classList.add('grab'); });
          t.addEventListener('pointermove', (ev) => { if (!pd) return; const dx = ev.clientX - pd.x, dy = ev.clientY - pd.y; pd.moved = Math.max(pd.moved, Math.hypot(dx, dy)); t.style.transition = 'none'; t.style.transform = `translate(${dx}px,${dy}px)`; });
          const up = (ev) => {
            if (!pd) return; const moved = pd.moved; pd = null; t.classList.remove('grab');
            if (moved < 8) { t.style.transform = ''; t.style.transition = ''; tap(t); return; }
            const r = t.getBoundingClientRect(), g = target.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - g.left - g.width / 2, r.top + r.height / 2 - g.top - g.height / 2);
            t.style.transition = ''; t.style.transform = '';
            if (d < Math.max(34, g.width * 0.9)) judge(t); else msg.textContent = 'Drop it on the empty ㅇ spot.';
          };
          t.addEventListener('pointerup', up); t.addEventListener('pointercancel', () => { pd = null; t.style.transform = ''; t.style.transition = ''; });
          t.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); tap(t); } });
        });
        target.setAttribute('role', 'button'); target.tabIndex = 0;
        const hit = () => { if (sel && !busy) judge(sel); };
        target.addEventListener('click', hit); target.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); hit(); } });
        function tap(t) { if (busy) return; if (sel) sel.classList.remove('sel'); sel = sel === t ? null : t; if (sel) { sel.classList.add('sel'); msg.textContent = 'Now tap the empty ㅇ spot.'; } }
      }
      async function judge(t) {
        busy = true; const V = W.V, S = V.S, okIdx = stp.mode === 'second' ? 1 : S[li].jong.length - 1, ok = S[li].jong.indexOf(t) === okIdx;
        V.tiles.forEach((x) => x.classList.remove('sel', 'drag', 'target'));
        if (ok) {
          msg.textContent = 'Great!'; msg.className = 'pr-msg ok';
          const lk = e.ops.find((o) => o[0] === 'link') || [];
          await V.op(['link', li, stp.mode === 'second' ? 1 : undefined, lk[3]]); W.result(); natural(e); ready();
        } else {
          msg.textContent = 'Keep the first. Move the second. Watch:'; msg.className = 'pr-msg no';
          t.classList.add('shake'); await L.wait(500);
          await W.play(); await L.wait(1400); msg.className = 'pr-msg'; msg.textContent = 'Now you try.'; setup();
        }
      }
      async function judgeMerge(chosen) {
        busy = true; const V = W.V, S = V.S, want = [S[li].jong[S[li].jong.length - 1], S[li + 1].cho];
        const ok = chosen.every((x) => want.includes(x));
        V.tiles.forEach((x) => x.classList.remove('sel', 'pick'));
        if (ok) { msg.textContent = `${chosen[0].dataset.t} + ${chosen[1].dataset.t} → ${e.ops[0][2]}`; msg.className = 'pr-msg ok'; await V.op(e.ops[0]); W.result(); speak(e.p); ready(); }
        else { msg.textContent = 'Not those two. Watch:'; msg.className = 'pr-msg no'; chosen.forEach((x) => x.classList.add('shake')); await L.wait(500); await W.play(); await L.wait(1400); msg.className = 'pr-msg'; msg.textContent = 'Now you try.'; setup(); }
      }
      setup();
    }

    /* ───────── 확인 문제 (오답 보기는 문제 안에서만) ───────── */
    function checkStep(card, stp, ready) {
      let qi = 0;
      const head = h('div', 'pr-qhead'); card.appendChild(head);
      const body = h('div', 'pr-q'); card.appendChild(body);
      function q() {
        const Q = stp.qs[qi], e = ex(Q.w);
        head.innerHTML = `<h3 class="pr-h">${stp.title || 'Quick check'}</h3><span class="pr-qn">${qi + 1} / ${stp.qs.length}</span>`;
        body.innerHTML = '';
        body.appendChild(h('p', 'pr-say', esc(Q.q).replace('ㅎ', '<b lang="ko">ㅎ</b>')));
        let W = null;
        if (Q.t === 'listen') {
          const lb = h('button', 'pr-listen', `${ICN_SPK}<span>Listen</span>`); lb.type = 'button'; body.appendChild(lb);
          lb.addEventListener('click', () => { Speech.stop(); natural(e); });
          L.later(() => natural(e), 450);
        } else { W = wordView(e, { btns: false, noCap: true }); body.appendChild(W.el); W.reset(); }
        const opts = h('div', 'pr-opts' + (Q.t === 'h' ? ' wide' : '')); body.appendChild(opts);
        const fb = h('p', 'pr-msg'); body.appendChild(fb);
        Q.opts.forEach((o) => {
          const b = h('button', 'pr-opt', Q.t === 'sound' || Q.t === 'listen' ? `[${ko(o)}]` : Q.t === 'h' ? esc(o) : ko(o)); b.type = 'button';
          b.addEventListener('click', async () => {
            if (opts.classList.contains('lock')) return;
            if (o === Q.a) {
              opts.classList.add('lock'); b.classList.add('right'); fb.textContent = ['Nice!', 'Correct!', 'Great!'][qi % 3]; fb.className = 'pr-msg ok';
              if (W) await W.play(); else natural(e);
              await L.wait(900);
              if (qi < stp.qs.length - 1) { qi++; q(); } else { fb.textContent = 'All done!'; ready(); }
            } else {
              b.classList.add('wrong'); b.disabled = true; fb.textContent = 'Watch again, then try again.'; fb.className = 'pr-msg no';
              opts.classList.add('lock');
              if (W) await W.play(); else { await L.wait(300); await natural(e); }
              if (W) { await L.wait(1200); W.reset(); }
              opts.classList.remove('lock');
            }
          });
          opts.appendChild(b);
        });
      }
      q();
    }
    const allStatus = () => { const v = LESSONS.map(st); return v.every((x) => x === 2) ? 2 : v.some((x) => x > 0) ? 1 : 0; };
    window.__pronDemo = (w, box) => { if (!E[w]) return false; const W = wordView(ex(w)); box.innerHTML = ''; box.appendChild(W.el); W.play(false); return true; };      // 확인용
    const plainQ = (t) => String(t).replace(/\{([^}]+)\}/g, '$1').replace(/ㅏ/g, 'ah').replace(/ㅇ/g, 'ieung');
    return { Home, Lesson, LESSONS, E, status: allStatus, QUIZ: { intro: INTRO_QUIZ }, QUIZ_IC };
  })();
  window.__pron = Pron;      // 확인용

