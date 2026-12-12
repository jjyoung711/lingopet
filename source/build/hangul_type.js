  /* ═════════ 131단계: Learn to Type in Korean — 한컴 타자처럼 (단모음 → 단자음 → 경음 → 격음 → 이중모음 → 받침 → 60초 타수 도전) ═════════
     · 218단계: 휴대폰 자판은 쓰지 않음 — 화면 아래에 그린 두벌식 자판을 눌러 침 (다음에 누를 키가 반짝, Show/Hide Hint). 위 = 쳐야 할 자모·글자
     · 컴퓨터에서는 실제 자판도 됨 (같은 자리 키 → 자모)
     · 글자 조합 방식에 휘둘리지 않게 '누른 키의 차례'(자모 열)로만 비교 → 앞 글자에 받침으로 붙어도(앙 → 아야) 맞게 셈
     · 하나 다 치면 한국어 소리 + 위로 밀리며 다음 화면. 단계를 처음 마치면 +10
     · 60초 도전: 한글 앱의 낱말이 쉬지 않고 이어서 나옴. 타수 = 1분 동안 맞게 친 키 수 (한컴 방식: 자음·모음 1타,
       복합 모음·겹받침 2타, 쌍자음 1타 — 시프트는 따로 세지 않음) */
  const Typing = (() => {
    /* ── 두벌식 자판 ── */
    const ROWS = [['ㅂ', 'ㅈ', 'ㄷ', 'ㄱ', 'ㅅ', 'ㅛ', 'ㅕ', 'ㅑ', 'ㅐ', 'ㅔ'], ['ㅁ', 'ㄴ', 'ㅇ', 'ㄹ', 'ㅎ', 'ㅗ', 'ㅓ', 'ㅏ', 'ㅣ'], ['ㅋ', 'ㅌ', 'ㅊ', 'ㅍ', 'ㅠ', 'ㅜ', 'ㅡ']];
    const LATIN = 'qwertyuiop|asdfghjkl|zxcvbnm'.split('|');
    const SHIFTED = { 'ㅂ': 'ㅃ', 'ㅈ': 'ㅉ', 'ㄷ': 'ㄸ', 'ㄱ': 'ㄲ', 'ㅅ': 'ㅆ', 'ㅐ': 'ㅒ', 'ㅔ': 'ㅖ' };
    const BASE = Object.fromEntries(Object.entries(SHIFTED).map(([a, b]) => [b, a]));
    const L2J = {}; ROWS.forEach((r, i) => r.forEach((j, k) => { L2J[LATIN[i][k]] = j; const up = LATIN[i][k].toUpperCase(); L2J[up] = SHIFTED[j] || j; }));
    const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
    const JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
    const VV = { 'ㅘ': 'ㅗㅏ', 'ㅙ': 'ㅗㅐ', 'ㅚ': 'ㅗㅣ', 'ㅝ': 'ㅜㅓ', 'ㅞ': 'ㅜㅔ', 'ㅟ': 'ㅜㅣ', 'ㅢ': 'ㅡㅣ' };
    const CC = { 'ㄳ': 'ㄱㅅ', 'ㄵ': 'ㄴㅈ', 'ㄶ': 'ㄴㅎ', 'ㄺ': 'ㄹㄱ', 'ㄻ': 'ㄹㅁ', 'ㄼ': 'ㄹㅂ', 'ㄽ': 'ㄹㅅ', 'ㄾ': 'ㄹㅌ', 'ㄿ': 'ㄹㅍ', 'ㅀ': 'ㄹㅎ', 'ㅄ': 'ㅂㅅ' };
    const VJ = Object.fromEntries(Object.entries(VV).map(([a, b]) => [b, a])), CJ = Object.fromEntries(Object.entries(CC).map(([a, b]) => [b, a]));
    const isV = (k) => JUNG.includes(k) && !VV[k];
    const NOJONG = new Set(['ㄸ', 'ㅃ', 'ㅉ']);
    /* 글자 → 누른 키의 차례 */
    function keysOf(s) {
      const out = [];
      for (const ch of String(s || '')) {
        const c = ch.charCodeAt(0) - 0xAC00;
        if (c >= 0 && c < 11172) {
          const a = CHO[Math.floor(c / 588)], b = JUNG[Math.floor((c % 588) / 28)], f = JONG[c % 28];
          out.push(a); out.push(...(VV[b] || b)); if (f) out.push(...(CC[f] || f));
        } else if (VV[ch]) out.push(...VV[ch]);
        else if (CC[ch]) out.push(...CC[ch]);
        else if (CHO.includes(ch) || JUNG.includes(ch)) out.push(ch);
        else if (L2J[ch]) out.push(L2J[ch]);
      }
      return out;
    }
    const syl = (a, b, f) => String.fromCharCode(0xAC00 + (CHO.indexOf(a) * 21 + JUNG.indexOf(b)) * 28 + JONG.indexOf(f || ''));
    /* 키의 차례 → 화면에 보일 글자 (두벌식 조합) */
    function compose(keys) {
      let out = '', c = null, v = null, f = null;
      const flush = () => { if (c && v) out += syl(c, v, f); else { if (c) out += c; if (v) out += v; } c = v = f = null; };
      for (const k of keys) {
        if (JUNG.includes(k)) {
          if (f) { const sp = CC[f]; const move = sp ? sp[1] : f, keep = sp ? sp[0] : null; f = keep; flush(); c = move; v = k; continue; }      // 받침이 다음 글자로 넘어감
          if (v) { const vv = VJ[v + k]; if (vv) { v = vv; continue; } flush(); v = k; continue; }
          v = k; continue;
        }
        if (c && v && !f) { if (!NOJONG.has(k) && JONG.includes(k)) { f = k; continue; } flush(); c = k; continue; }
        if (c && v && f) { const cc = CJ[f + k]; if (cc) { f = cc; continue; } flush(); c = k; continue; }
        flush(); c = k;
      }
      flush(); return out;
    }
    /* 타수 (한컴 방식) */
    const strokes = (s) => keysOf(s).length;
    const NAME = { 'ㄱ': '기역', 'ㄴ': '니은', 'ㄷ': '디귿', 'ㄹ': '리을', 'ㅁ': '미음', 'ㅂ': '비읍', 'ㅅ': '시옷', 'ㅇ': '이응', 'ㅈ': '지읒', 'ㅊ': '치읓', 'ㅋ': '키읔', 'ㅌ': '티읕', 'ㅍ': '피읖', 'ㅎ': '히읗', 'ㄲ': '쌍기역', 'ㄸ': '쌍디귿', 'ㅃ': '쌍비읍', 'ㅆ': '쌍시옷', 'ㅉ': '쌍지읒' };
    const soundOf = (t) => (t.length === 1 && JUNG.includes(t) ? syl('ㅇ', t, '') : t.length === 1 && NAME[t] ? NAME[t] : t);      // 모음 하나 = 그 소리, 자음 하나 = 이름
    const say = (t, key) => { const s = soundOf(t); return HUB.audio.say({ text: s, lang: 'ko', rec: VOICE[s] || null, key }); };

    /* ── 단계 ── */
    const STAGES = [
      { id: 'vowels', title: 'Simple Vowels', ko: '단모음', desc: 'ㅏ ㅑ ㅓ ㅕ ㅗ ㅛ ㅜ ㅠ ㅡ ㅣ', items: ['ㅏ', 'ㅑ', 'ㅓ', 'ㅕ', 'ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ', 'ㅣ', '아야', '어여', '오요', '우유', '오이', '아이', '이유', '여우'], tip: 'Vowels are on the right side. A syllable starts with ㅇ when there is no consonant sound.' },
      { id: 'consonants', title: 'Basic Consonants', ko: '단자음', desc: 'ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅅ ㅈ ㅎ', items: ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅈ', 'ㅎ', '나무', '바다', '모자', '아기', '가수', '하마', '지도', '나비', '머리', '우리'], tip: 'Consonants are on the left side.' },
      { id: 'tense', title: 'Tense Consonants', ko: '경음', desc: 'ㄲ ㄸ ㅃ ㅆ ㅉ with Shift', items: ['ㄲ', 'ㄸ', 'ㅃ', 'ㅆ', 'ㅉ', '아빠', '오빠', '꼬리', '뿌리', '아저씨', '가짜', '이따가', '싸요'], tip: 'Hold Shift (⇧), then tap ㄱ ㄷ ㅂ ㅅ ㅈ.' },
      { id: 'aspirated', title: 'Aspirated Consonants', ko: '격음', desc: 'ㅋ ㅌ ㅍ ㅊ', items: ['ㅋ', 'ㅌ', 'ㅍ', 'ㅊ', '코', '기차', '치마', '포도', '토마토', '피아노', '커피', '우표', '스키', '고추'], tip: 'These four are on the bottom row.' },
      { id: 'compound', title: 'Compound Vowels', ko: '이중모음', desc: 'ㅐ ㅔ ㅒ ㅖ ㅘ ㅝ ㅚ ㅟ ㅢ…', items: ['ㅐ', 'ㅔ', 'ㅒ', 'ㅖ', 'ㅘ', 'ㅝ', 'ㅚ', 'ㅟ', 'ㅢ', '개', '얘기', '시계', '사과', '돼지', '회사', '뭐', '웨이터', '귀', '의자'], tip: 'ㅘ = ㅗ + ㅏ, ㅝ = ㅜ + ㅓ. Tap the two vowels one after the other.' },
      { id: 'finals', title: 'Final Consonants', ko: '받침', desc: 'Batchim: 산 · 밥 · 한국 · 선생님', items: ['산', '밥', '물', '집', '책', '강', '곰', '꽃', '한국', '친구', '학생', '선생님', '닭', '앉다', '있어요', '없어요'], tip: 'Type the bottom consonant right after the vowel.' },
    ];
    const ST = (id) => Progress.get('type', id);
    const KB_ON = 'lrh-type-hint';
    const hintOn = () => store.get(KB_ON) !== '0';
    const KB_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12.5" rx="2.5"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M6.5 14.5h11"/></svg>';
    const BOLT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2 4.5 13.5H11L9.8 22l9.2-12h-6.6z" fill="currentColor"/></svg>';
    const BS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5h11v14H9l-6-7z"/><path d="m12.5 9.5 5 5M17.5 9.5l-5 5"/></svg>';

    /* ── 그림 자판 (누르면 입력됨) ── */
    function Keyboard(host, onKey) {
      const el = h('div', 'tk-kb');
      el.innerHTML = ROWS.map((r, i) => `<div class="tk-row r${i}">${i === 2 ? '<button class="tk-k sh" type="button" data-k="⇧" aria-label="Shift">⇧</button>' : ''}${r.map((j) => `<button class="tk-k" type="button" data-k="${j}"><span class="b">${j}</span>${SHIFTED[j] ? `<span class="s">${SHIFTED[j]}</span>` : ''}</button>`).join('')}${i === 2 ? `<button class="tk-k bs" type="button" data-k="⌫" aria-label="Delete">${BS}</button>` : ''}</div>`).join('');
      host.appendChild(el);
      let shift = false;
      const keyEl = (j) => el.querySelector(`[data-k="${j}"]`);
      el.addEventListener('pointerdown', (e) => { if (e.target.closest('.tk-k')) e.preventDefault(); });      // 입력칸의 포커스(휴대폰 자판)를 빼앗지 않음
      el.addEventListener('click', (e) => {
        const b = e.target.closest('.tk-k'); if (!b) return;
        const k = b.dataset.k;
        if (k === '⇧') { shift = !shift; el.classList.toggle('shift', shift); return; }
        b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
        onKey(k === '⌫' ? k : shift && SHIFTED[k] ? SHIFTED[k] : k);
        if (shift) { shift = false; el.classList.remove('shift'); }
      });
      return {
        el,
        mark(next, bad) {                                            // 다음 키 반짝 · 틀렸을 때는 지우기 키
          el.querySelectorAll('.tk-k.on, .tk-k.bad').forEach((b) => b.classList.remove('on', 'bad'));
          if (bad) { const b = keyEl('⌫'); if (b) b.classList.add('bad'); return; }
          if (!next) return;
          const base = BASE[next] || next, b = keyEl(base);
          if (b) b.classList.add('on');
          if (BASE[next]) { const s = keyEl('⇧'); if (s) s.classList.add('on'); }
        },
      };
    }

    /* ── 입력: 숨은 입력칸 하나를 계속 씀 (휴대폰 자판이 화면 바뀔 때마다 닫히지 않게) ── */
    function Stream(host, onChange) {
      const inp = h('textarea', 'tk-in');
      inp.setAttribute('autocapitalize', 'off'); inp.setAttribute('autocomplete', 'off'); inp.setAttribute('autocorrect', 'off'); inp.setAttribute('spellcheck', 'false');
      inp.setAttribute('aria-label', 'Type here'); inp.rows = 1; inp.lang = 'ko';
      inp.readOnly = true; inp.setAttribute('inputmode', 'none'); inp.tabIndex = -1;      // 218단계: 휴대폰 자판이 뜨지 않게 (화면 자판만)
      host.appendChild(inp);
      let base = 0, composing = false;
      const K = () => keysOf(inp.value);
      const trim = () => {                                           // 이미 끝낸 부분은 지움 (조합 중이 아닐 때만 — 아이폰 자판이 꼬이지 않게)
        if (composing || !base) return;
        const v = inp.value; let n = 0, j = 0;
        for (const ch of v) { const k = keysOf(ch).length; if (n + k > base) break; n += k; j += ch.length; if (n === base) break; }
        if (n === base && j > 0) { inp.value = v.slice(j); base = 0; }
      };
      const fire = () => { const all = K(); if (all.length < base) base = all.length; onChange(all.slice(base)); };
      inp.addEventListener('compositionstart', () => { composing = true; });
      inp.addEventListener('compositionend', () => { composing = false; setTimeout(() => { trim(); }, 0); });
      inp.addEventListener('input', (e) => { if (e && e.isComposing === false) composing = false; fire(); if (!composing) trim(); });
      return {
        inp,
        keys: () => K().slice(base),
        reset() { base = K().length; trim(); },                      // 다음 문제: 지금까지 친 것은 끝난 것으로
        push(k) {                                                   // 그림 자판
          const all = K();
          if (k === '⌫') { if (all.length > base) all.pop(); } else all.push(k);
          inp.value = compose(all); composing = false; fire(); trim();
        },
        focus() { /* 218단계: 휴대폰 자판을 띄우지 않음 */ },
        blur() { inp.blur(); },
      };
    }

    /* 218단계: 컴퓨터 자판 (같은 자리 키 → 자모 · Backspace) */
    function hardKeys(L, onKey) {
      L.on(document, 'keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === 'Backspace') { e.preventDefault(); onKey('⌫'); return; }
        const m = /^Key([A-Z])$/.exec(e.code || ''); if (!m) return;
        const j = L2J[e.shiftKey ? m[1] : m[1].toLowerCase()]; if (!j) return;
        e.preventDefault(); onKey(j);
      });
    }
    /* ── 목록 ── */
    const Home = {
      id: 'type',
      mount(v) {
        Shell.title(''); Shell.back(() => Shell.go(Units)); Sound.song('calm');
        v.classList.add('scroll');
        const best = +store.get('lrh-type-best') || 0;
        const wrap = h('section', 'list', `<h2 class="h-title">Learn to Type in Korean</h2>`);
        STAGES.forEach((s, i) => {
          const st = ST(s.id), c = h('button', 'card unit chap', `<span class="u-num">${i + 1}</span><span class="tx"><b>${esc2(s.title)} <span class="tk-ko" lang="ko">${s.ko}</span></b><span class="u-desc">${esc2(s.desc)}</span><span class="meta">${status(st)}<span class="min">${s.items.length} items</span>${SecCoin.tag('type:' + s.id)}</span></span>`);
          c.type = 'button'; c.style.setProperty('--i', i);
          c.setAttribute('aria-label', `Step ${i + 1}: ${s.title}. ${STATUS[st]}.`);
          c.addEventListener('click', () => Shell.go(Stage, i));
          wrap.appendChild(c);
        });
        const ch = h('button', 'card unit chap tk-chc', `<span class="u-num rv-ic">${BOLT}</span><span class="tx"><b>Challenge Your Typing Speed</b><span class="u-desc">Type as many words as you can in 60 seconds.</span><span class="meta">${best ? `<span class="tk-best">Best: ${best} 타</span>` : ''}<span class="sc-tag" aria-label="Earn 20 coins each time">${SecCoin.COIN}<b>+20</b></span></span></span>`);
        ch.type = 'button'; ch.style.setProperty('--i', STAGES.length);
        ch.addEventListener('click', () => Shell.go(Challenge));
        wrap.appendChild(ch);
        v.appendChild(wrap);
      },
    };
    const esc2 = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

    /* ── 단계 화면: 위로 밀며 하나씩 ── */
    const Stage = (() => {
      let L, S, root, stage, kb, io, offs = [];
      function mount(v, idx) {
        const sg = STAGES[idx]; L = Life(); offs = [];
        S = { sg, idx, i: 0, busy: false, ok: new Set(), err: false, errs: 0 };
        Progress.start('type', sg.id);
        Shell.title(sg.title); Shell.back(() => Shell.go(Home)); Sound.song('calm');
        v.classList.remove('scroll');
        v.innerHTML = `<section class="tk">
          <div class="ip-top"><span class="ip-ch">Step ${idx + 1} · ${sg.ko}</span><span class="ip-bar" aria-hidden="true"><i></i></span><span class="ip-n"></span></div>
          <div class="tk-stage"></div>
          <div class="tk-type" aria-hidden="true"></div>
          <div class="tk-kbw"><div class="tk-kbh"><button class="tk-hint" type="button" aria-pressed="true"></button></div></div>
        </section>`;
        root = v.firstElementChild; stage = root.querySelector('.tk-stage');
        kb = Keyboard(root.querySelector('.tk-kbw'), (k) => io.push(k));
        io = Stream(root.querySelector('.tk-type'), onKeys);
        hardKeys(L, (k) => { if (!root.classList.contains('ended')) io.push(k); });
        const hb = root.querySelector('.tk-hint');
        const syncHint = () => { const on = hintOn(); hb.textContent = on ? 'Hide Hint' : 'Show Hint'; hb.setAttribute('aria-pressed', String(on)); root.classList.toggle('nohint', !on); };
        hb.addEventListener('pointerdown', (e) => e.preventDefault());
        hb.addEventListener('click', () => { store.set(KB_ON, hintOn() ? '0' : '1'); syncHint(); Sound.tap(); });
        syncHint();
        Swipe(stage, { next: () => go(S.i + 1, 1), prev: () => go(S.i - 1, -1), scroller: () => null, drag: () => {}, cancel: () => {} }, offs);
        if (window.visualViewport) { const fit = () => { if (!root.isConnected) return; const vv = window.visualViewport, top = root.getBoundingClientRect().top; root.style.height = Math.max(300, Math.round(vv.height + vv.offsetTop - Math.max(0, top) - 6)) + 'px'; }; L.on(window.visualViewport, 'resize', fit); fit(); }
        go(0, 0);
      }
      function unmount() { if (L) L.end(); L = null; offs.forEach((f) => f()); offs = []; if (io) io.blur(); HUB.audio.voiceReset(); }
      function go(i, dir) {
        if (S.busy || i < 0) return;
        if (i > S.i && !S.ok.has(S.i)) { nudge(); return; }      // 다 치기 전에는 못 넘어감
        if (i >= S.sg.items.length) { finish(); return; }
        S.i = i; S.err = false; io.reset();
        const t = S.sg.items[i], card = h('div', 'tk-card cur');
        const single = [...t].length === 1;
        card.innerHTML = `<p class="tk-tgt${single ? ' one' : ''}" lang="ko">${esc2(t)}</p><p class="tk-got" lang="ko" aria-live="polite"></p><p class="tk-msg"></p>`;
        const old = stage.querySelector('.tk-card.cur');
        if (old && dir) { old.classList.remove('cur'); old.classList.add(dir > 0 ? 'up' : 'down'); setTimeout(() => old.remove(), 420); card.classList.add(dir > 0 ? 'from-b' : 'from-t'); S.busy = true; setTimeout(() => { S.busy = false; }, 380); }
        else if (old) old.remove();
        stage.appendChild(card); void card.offsetWidth; card.classList.remove('from-b', 'from-t');
        nav(); onKeys(io.keys());
      }
      function nav() {
        const n = S.sg.items.length;
        root.querySelector('.ip-bar i').style.width = ((S.i + (S.ok.has(S.i) ? 1 : 0)) / n * 100) + '%';
        root.querySelector('.ip-n').textContent = `${S.i + 1}/${n}`;
      }
      function nudge() { const c = stage.querySelector('.tk-card.cur'); if (!c) return; c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); }
      function onKeys(cur) {
        if (!L || !L.alive) return;
        const t = S.sg.items[S.i], T = keysOf(t), card = stage.querySelector('.tk-card.cur'); if (!card) return;
        const got = card.querySelector('.tk-got'), msg = card.querySelector('.tk-msg');
        if (S.ok.has(S.i)) { kb.mark(null); return; }
        let m = 0; while (m < cur.length && m < T.length && cur[m] === T[m]) m++;
        const bad = m < cur.length;
        got.innerHTML = cur.length ? `<span class="ok">${esc2(compose(cur.slice(0, m)))}</span>${bad ? `<span class="no">${esc2(compose(cur).slice(compose(cur.slice(0, m)).length) || cur.slice(m).join(''))}</span>` : ''}` : '';
        if (bad) {
          if (!S.err) { S.err = true; S.errs++; Sound.error ? Sound.error() : Sound.pop(); }
          msg.textContent = ''; msg.className = 'tk-msg bad';      // 219단계: 영어 설명 없이 — 빨간 글자와 반짝이는 ⌫ 키로 알려 줌
          kb.mark(null, true); return;
        }
        S.err = false;
        if (m === T.length) { win(card); return; }
        if (msg.classList.contains('bad')) { msg.textContent = ''; msg.className = 'tk-msg'; }
        kb.mark(T[m]);
      }
      function win(card) {
        S.ok.add(S.i); kb.mark(null); nav();
        const t = S.sg.items[S.i], my = S.i;
        card.classList.add('won'); card.querySelector('.tk-msg').textContent = ''; card.querySelector('.tk-got').innerHTML = `<span class="ok">${esc2(t)}</span>`;
        Sound.success(); HUB.audio.voiceReset(); say(t, 'tk:' + my);
        try { confetti(card.querySelector('.tk-tgt')); } catch (e) { /* 무시 */ }
        L.later(() => { if (S.i === my) go(my + 1, 1); }, 900);      // 위로 밀리며 다음
      }
      function finish() {
        Progress.done('type', S.sg.id);
        const won = SecCoin.give('type:' + S.sg.id, 'Hangul · Typing · ' + S.sg.title);
        const nx = STAGES[S.idx + 1];
        const card = h('div', 'tk-card cur tk-end');
        card.innerHTML = `<div class="pr-end-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></div>
          <h3 class="pr-h">Step complete!</h3>${won ? `<p class="pr-coin">${SecCoin.COIN}+${SecCoin.N} coins</p>` : ''}<p class="pr-say">${S.errs ? `${S.errs} mistake${S.errs > 1 ? 's' : ''}. ` : 'No mistakes! '}Great typing.</p>
          <div class="pr-end-btns">${nx ? `<button class="cta" type="button" data-a="nx">Next: ${esc2(nx.title)}</button>` : '<button class="cta" type="button" data-a="ch">Challenge Your Typing Speed</button>'}<button class="ghost" type="button" data-a="list">All steps</button></div>`;
        const old = stage.querySelector('.tk-card.cur'); if (old) { old.classList.remove('cur'); old.classList.add('up'); setTimeout(() => old.remove(), 420); }
        card.classList.add('from-b'); stage.appendChild(card); void card.offsetWidth; card.classList.remove('from-b');
        root.querySelector('.ip-bar i').style.width = '100%'; root.querySelector('.ip-n').textContent = '';
        io.blur(); root.classList.add('ended'); kb.mark(null);
        const b = card.querySelector('[data-a="nx"]'); if (b) b.addEventListener('click', () => Shell.go(Stage, S.idx + 1));
        const c2 = card.querySelector('[data-a="ch"]'); if (c2) c2.addEventListener('click', () => Shell.go(Challenge));
        card.querySelector('[data-a="list"]').addEventListener('click', () => Shell.go(Home));
        setTimeout(() => { try { confetti(card); } catch (e) { /* 무시 */ } }, 300);
      }
      return { id: 'type-stage', mount, unmount };
    })();

    /* ── 60초 타수 도전 ── */
    const Challenge = (() => {
      const SEC = 60;
      let L, S, root, kb, io, offs = [];
      function words() {
        const seen = new Set(), out = [];
        const add = (ko) => { const w = String(ko || '').replace(/[^가-힣]/g, ''); if (w.length >= 1 && w.length <= 4 && !seen.has(w)) { seen.add(w); out.push(w); } };
        UNITS.forEach((u) => (u.words || []).forEach((w) => add(w.ko)));
        try { REVIEW.forEach((r) => r.words.forEach((w) => add(w.ko))); } catch (e) { /* 없음 */ }
        STAGES.forEach((s) => s.items.forEach((t) => { if ([...t].length > 1) add(t); }));
        return shuffle(out);
      }
      function mount(v) {
        L = Life(); offs = [];
        S = { phase: 'ready', list: words(), qi: 0, keys: 0, wrong: 0, done: 0, err: false, t0: 0, combo: 0, best: +store.get('lrh-type-best') || 0 };
        Shell.title('Typing Speed'); Shell.back(() => Shell.go(Home)); Sound.song('calm');
        v.classList.remove('scroll');
        v.innerHTML = `<section class="tk tkc" data-phase="ready">
          <div class="tkc-top"><span class="tkc-time"><b>${SEC}</b>s</span><span class="tkc-bar"><i></i></span><span class="tkc-spd"><b>0</b> 타</span></div>
          <div class="tkc-stage"><div class="tkc-q"></div><p class="tk-got" lang="ko"></p><p class="tkc-next" lang="ko"></p></div>
          <div class="tk-type" aria-hidden="true"></div>
          <div class="tk-kbw"><div class="tk-kbh"><span class="tkc-cnt">0 words</span><button class="tk-hint" type="button"></button></div></div>
          <div class="tkc-intro"><div class="tkc-ic" aria-hidden="true">${BOLT}</div><h3 class="pr-h">Challenge Your Typing Speed</h3><p class="pr-coin" aria-label="+20 coins">${SecCoin.COIN}+20</p>${S.best ? `<p class="tk-best big">Best: ${S.best} 타</p>` : ''}<button class="cta tkc-go" type="button">Start</button></div>
          <div class="tkc-end" hidden></div>
        </section>`;
        root = v.firstElementChild;
        kb = Keyboard(root.querySelector('.tk-kbw'), (k) => { if (S.phase === 'run') io.push(k); });
        io = Stream(root.querySelector('.tk-type'), onKeys);
        const hb = root.querySelector('.tk-hint');
        const syncHint = () => { const on = hintOn(); hb.textContent = on ? 'Hide Hint' : 'Show Hint'; root.classList.toggle('nohint', !on); };
        hb.addEventListener('pointerdown', (e) => e.preventDefault());
        hb.addEventListener('click', () => { store.set(KB_ON, hintOn() ? '0' : '1'); syncHint(); });
        syncHint();
        root.querySelector('.tkc-go').addEventListener('click', start);
        hardKeys(L, (k) => { if (S.phase === 'run') io.push(k); });
        if (window.visualViewport) { const fit = () => { if (!root.isConnected) return; const vv = window.visualViewport, top = root.getBoundingClientRect().top; root.style.height = Math.max(300, Math.round(vv.height + vv.offsetTop - Math.max(0, top) - 6)) + 'px'; }; L.on(window.visualViewport, 'resize', fit); fit(); }
        L.on(document, 'visibilitychange', () => { if (document.hidden && S.phase === 'run') end(true); });
      }
      function unmount() { if (L) L.end(); L = null; cancelAnimationFrame(S && S.raf); offs.forEach((f) => f()); offs = []; if (io) io.blur(); HUB.audio.voiceReset(); }
      function start() {
        if (S.phase !== 'ready') return;
        Sound.unlock && Sound.unlock();
        root.dataset.phase = 'run'; S.phase = 'run'; S.t0 = performance.now(); io.reset(); show();
        const tick = () => {
          if (!L || !L.alive || S.phase !== 'run') return;
          const left = Math.max(0, SEC - (performance.now() - S.t0) / 1000);
          root.querySelector('.tkc-time b').textContent = Math.ceil(left);
          root.querySelector('.tkc-bar i').style.width = (left / SEC * 100) + '%';
          root.classList.toggle('late', left < 10);
          const el = (performance.now() - S.t0) / 60000;
          root.querySelector('.tkc-spd b').textContent = el > 0.05 ? Math.round(S.keys / el) : 0;
          if (left <= 0) { end(false); return; }
          S.raf = requestAnimationFrame(tick);
        };
        S.raf = requestAnimationFrame(tick);
      }
      function show() {                                              // 다음 낱말: 기다리지 않고 바로
        if (S.qi >= S.list.length) { S.list = S.list.concat(shuffle(S.list.slice())); }
        const w = S.list[S.qi], q = root.querySelector('.tkc-q');
        q.innerHTML = `<span class="tkc-w" lang="ko">${esc2(w)}</span>`;
        q.classList.remove('pop'); void q.offsetWidth; q.classList.add('pop');
        root.querySelector('.tkc-next').textContent = S.list.slice(S.qi + 1, S.qi + 3).join('  ·  ');
        S.err = false; onKeys(io.keys());
      }
      function onKeys(cur) {
        if (!S || S.phase !== 'run') return;
        const w = S.list[S.qi], T = keysOf(w), got = root.querySelector('.tk-got');
        let m = 0; while (m < cur.length && m < T.length && cur[m] === T[m]) m++;
        const bad = m < cur.length;
        got.innerHTML = cur.length ? `<span class="ok">${esc2(compose(cur.slice(0, m)))}</span>${bad ? `<span class="no">${esc2(cur.slice(m).join(''))}</span>` : ''}` : '';
        if (bad) { if (!S.err) { S.err = true; Sound.error ? Sound.error() : Sound.pop(); } S.wrong++; S.combo = 0; kb.mark(null, true); root.classList.add('oops'); return; }
        root.classList.remove('oops'); S.err = false;
        S.partial = m;
        if (m === T.length) {
          S.keys += T.length; S.done++; S.combo++; S.qi++; S.partial = 0;
          root.querySelector('.tkc-cnt').textContent = `${S.done} word${S.done > 1 ? 's' : ''}${S.combo >= 3 ? ` · ${S.combo} combo!` : ''}`;
          HUB.audio.voiceReset(); HUB.audio.say({ text: w, lang: 'ko', rec: VOICE[w] || null, key: 'tkc:' + S.qi });      // 친 낱말 소리 (앞 소리는 끊고 지금 것만)
          Sound.tap(); io.reset(); show(); return;
        }
        kb.mark(T[m]);
      }
      function end(hidden) {
        if (S.phase !== 'run') return;
        S.phase = 'end'; root.dataset.phase = 'end'; cancelAnimationFrame(S.raf); io.blur(); kb.mark(null);
        const keys = S.keys + (S.partial || 0), spd = Math.round(keys / (SEC / 60)), acc = keys + S.wrong ? Math.round(keys / (keys + S.wrong) * 100) : 100;
        const rec = !hidden && spd > S.best; if (rec) store.set('lrh-type-best', String(spd));
        const coins = hidden || !S.done ? 0 : 20;      // 134단계: 타수와 관계없이 한 판(60초)을 끝내면 +20 (한 낱말도 안 쳤거나 도중에 나가면 없음)
        if (coins) { try { HUB.bonus('type:ch:' + Date.now().toString(36), 'Hangul · Typing Speed', coins); } catch (e) { /* 무시 */ } }
        const lv = spd >= 500 ? 'Typing master!' : spd >= 350 ? 'Very fast!' : spd >= 200 ? 'Nice speed!' : spd >= 100 ? 'Good start!' : 'Keep practicing!';
        const e = root.querySelector('.tkc-end'); e.hidden = false;
        e.innerHTML = `<p class="tkc-lv">${lv}</p><p class="tkc-big"><b>${spd}</b><span>타</span></p>${rec ? '<p class="tkc-rec">New record!</p>' : S.best ? `<p class="tk-best">Best: ${S.best} 타</p>` : ''}
          <div class="tkc-stats"><span><b>${S.done}</b>words</span><span><b>${acc}%</b>accuracy</span><span><b>${keys}</b>keys</span></div>
          ${coins ? `<p class="pr-coin">${SecCoin.COIN}+${coins} coins</p>` : ''}
          <div class="pr-end-btns"><button class="cta" type="button" data-a="again">Try Again</button><button class="ghost" type="button" data-a="list">All steps</button></div>`;
        e.querySelector('[data-a="again"]').addEventListener('click', () => Shell.go(Challenge));
        e.querySelector('[data-a="list"]').addEventListener('click', () => Shell.go(Home));
        Sound.fanfare ? Sound.fanfare() : Sound.success();
        setTimeout(() => { try { confetti(e); } catch (x) { /* 무시 */ } }, 250);
        window.__typeResult = { spd, keys, done: S.done, acc };
      }
      return { id: 'type-ch', mount, unmount };
    })();
    window.__type = { keysOf, compose, strokes };      // 확인용
    return { Home, Stage, Challenge, STAGES, status: () => { const v = STAGES.map((s) => ST(s.id)); return v.every((x) => x === 2) ? 2 : v.some((x) => x > 0) ? 1 : 0; } };
  })();
