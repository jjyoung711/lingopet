  /* ═════════ 218단계: 화면 자판 (휴대폰 자판 대신) ═════════
     · 타자 연습처럼 답을 쳐야 하는 곳(낱말 소나기 등)에서 휴대폰 자판을 띄우지 않고, 화면 아래 그린 자판을 눌러 입력
     · 한국어 = 두벌식 (⇧로 ㅃㅉㄸㄲㅆㅒㅖ) · 일본어 = 히라가나 50음 (゛゜ 小 ー). 가타카나 답도 히라가나로 맞음 (JV.norm)
     · 입력칸은 그대로 두고(readonly · inputmode none) 값만 바꿈 → 게임의 채점·Enter 흐름은 그대로
     · 컴퓨터 자판도 됨: 한국어는 같은 자리 키(영문·한글 상관없이 e.code), Backspace, Enter */
  const OSK = (() => {
    const ROWS = [['ㅂ', 'ㅈ', 'ㄷ', 'ㄱ', 'ㅅ', 'ㅛ', 'ㅕ', 'ㅑ', 'ㅐ', 'ㅔ'], ['ㅁ', 'ㄴ', 'ㅇ', 'ㄹ', 'ㅎ', 'ㅗ', 'ㅓ', 'ㅏ', 'ㅣ'], ['ㅋ', 'ㅌ', 'ㅊ', 'ㅍ', 'ㅠ', 'ㅜ', 'ㅡ']];
    const LATIN = 'qwertyuiop|asdfghjkl|zxcvbnm'.split('|');
    const SHIFTED = { 'ㅂ': 'ㅃ', 'ㅈ': 'ㅉ', 'ㄷ': 'ㄸ', 'ㄱ': 'ㄲ', 'ㅅ': 'ㅆ', 'ㅐ': 'ㅒ', 'ㅔ': 'ㅖ' };
    const L2J = {}; ROWS.forEach((r, i) => r.forEach((j, k) => { L2J[LATIN[i][k]] = j; L2J[LATIN[i][k].toUpperCase()] = SHIFTED[j] || j; }));
    const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
    const JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
    const VV = { 'ㅘ': 'ㅗㅏ', 'ㅙ': 'ㅗㅐ', 'ㅚ': 'ㅗㅣ', 'ㅝ': 'ㅜㅓ', 'ㅞ': 'ㅜㅔ', 'ㅟ': 'ㅜㅣ', 'ㅢ': 'ㅡㅣ' };
    const CC = { 'ㄳ': 'ㄱㅅ', 'ㄵ': 'ㄴㅈ', 'ㄶ': 'ㄴㅎ', 'ㄺ': 'ㄹㄱ', 'ㄻ': 'ㄹㅁ', 'ㄼ': 'ㄹㅂ', 'ㄽ': 'ㄹㅅ', 'ㄾ': 'ㄹㅌ', 'ㄿ': 'ㄹㅍ', 'ㅀ': 'ㄹㅎ', 'ㅄ': 'ㅂㅅ' };
    const VJ = Object.fromEntries(Object.entries(VV).map(([a, b]) => [b, a])), CJ = Object.fromEntries(Object.entries(CC).map(([a, b]) => [b, a]));
    const NOJONG = new Set(['ㄸ', 'ㅃ', 'ㅉ']);
    function keysOf(s) {
      const out = [];
      for (const ch of String(s || '')) {
        const c = ch.charCodeAt(0) - 0xAC00;
        if (c >= 0 && c < 11172) { const a = CHO[Math.floor(c / 588)], b = JUNG[Math.floor((c % 588) / 28)], f = JONG[c % 28]; out.push(a); out.push(...(VV[b] || b)); if (f) out.push(...(CC[f] || f)); }
        else if (VV[ch]) out.push(...VV[ch]); else if (CC[ch]) out.push(...CC[ch]); else if (CHO.includes(ch) || JUNG.includes(ch)) out.push(ch);
      }
      return out;
    }
    const syl = (a, b, f) => String.fromCharCode(0xAC00 + (CHO.indexOf(a) * 21 + JUNG.indexOf(b)) * 28 + JONG.indexOf(f || ''));
    function compose(keys) {
      let out = '', c = null, v = null, f = null;
      const flush = () => { if (c && v) out += syl(c, v, f); else { if (c) out += c; if (v) out += v; } c = v = f = null; };
      for (const k of keys) {
        if (JUNG.includes(k)) {
          if (f) { const sp = CC[f]; const move = sp ? sp[1] : f, keep = sp ? sp[0] : null; f = keep; flush(); c = move; v = k; continue; }
          if (v) { const vv = VJ[v + k]; if (vv) { v = vv; continue; } flush(); v = k; continue; }
          v = k; continue;
        }
        if (c && v && !f) { if (!NOJONG.has(k) && JONG.includes(k)) { f = k; continue; } flush(); c = k; continue; }
        if (c && v && f) { const cc = CJ[f + k]; if (cc) { f = cc; continue; } flush(); c = k; continue; }
        flush(); c = k;
      }
      flush(); return out;
    }
    const BS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5h11v14H9l-6-7z"/><path d="m12.5 9.5 5 5M17.5 9.5l-5 5"/></svg>';
    const ENTER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 6v6a3 3 0 0 1-3 3H6"/><path d="m9.5 11.5-3.5 3.5 3.5 3.5"/></svg>';
    /* 히라가나 50음: 열(あかさたなはまやらわ) × 단(あいうえお) — 표에서 익힌 차례 그대로 */
    const KANA = ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'や ゆ よ', 'らりるれろ', 'わ を ん'];
    const DAK = {}, HAN = {}, SMALL = {};
    'かきくけこさしすせそたちつてとはひふへほ'.split('').forEach((c) => { DAK[c] = String.fromCharCode(c.charCodeAt(0) + 1); });
    'はひふへほ'.split('').forEach((c) => { HAN[c] = String.fromCharCode(c.charCodeAt(0) + 2); });
    'あいうえおつやゆよわ'.split('').forEach((c, i) => { SMALL[c] = 'ぁぃぅぇぉっゃゅょゎ'[i]; });
    const back = (m) => Object.fromEntries(Object.entries(m).map(([a, b]) => [b, a]));
    const UNDAK = back(DAK), UNHAN = back(HAN), UNSMALL = back(SMALL);
    function kanaMod(s, kind) {      // 마지막 글자에 ゛ ゜ 小 (한 번 더 누르면 원래대로)
      if (!s) return s;
      const last = s.slice(-1), head = s.slice(0, -1);
      if (kind === 'dak') return head + (DAK[last] || UNDAK[last] || (UNHAN[last] && DAK[UNHAN[last]]) || last);
      if (kind === 'han') return head + (HAN[last] || UNHAN[last] || (UNDAK[last] && HAN[UNDAK[last]]) || last);
      return head + (SMALL[last] || UNSMALL[last] || last);
    }
    /* 자판 하나: host 안에 그리고, 누를 때마다 onKey(k) — k = 글자 · '⌫' · '↵' · ' ' */
    function board(host, lang, onKey) {
      const el = h('div', 'osk ' + lang);
      if (lang === 'ja') {
        el.innerHTML = `<div class="osk-kana" lang="ja">${[0, 1, 2, 3, 4].map((r) => KANA.map((col) => { const c = col[r]; return c && c !== ' ' ? `<button class="osk-k" type="button" data-k="${c}">${c}</button>` : '<span class="osk-gap" aria-hidden="true"></span>'; }).join('')).join('')}</div>
          <div class="osk-row osk-fn"><button class="osk-k fn" type="button" data-f="dak" aria-label="Voiced mark">゛</button><button class="osk-k fn" type="button" data-f="han" aria-label="Half-voiced mark">゜</button><button class="osk-k fn" type="button" data-f="small" aria-label="Small kana" lang="ja">小</button><button class="osk-k fn" type="button" data-k="ー" aria-label="Long vowel mark">ー</button><button class="osk-k bs" type="button" data-k="⌫" aria-label="Delete">${BS}</button><button class="osk-k ent" type="button" data-k="↵" aria-label="Enter">${ENTER}</button></div>`;
      } else {
        el.innerHTML = ROWS.map((r, i) => `<div class="osk-row r${i}">${i === 2 ? '<button class="osk-k sh" type="button" data-k="⇧" aria-label="Shift">⇧</button>' : ''}${r.map((j) => `<button class="osk-k" type="button" data-k="${j}"><span class="b">${j}</span>${SHIFTED[j] ? `<span class="s">${SHIFTED[j]}</span>` : ''}</button>`).join('')}${i === 2 ? `<button class="osk-k bs" type="button" data-k="⌫" aria-label="Delete">${BS}</button>` : ''}</div>`).join('')
          + `<div class="osk-row osk-fn"><button class="osk-k sp" type="button" data-k=" " aria-label="Space">space</button><button class="osk-k ent" type="button" data-k="↵" aria-label="Enter">${ENTER}</button></div>`;
      }
      host.appendChild(el);
      let shift = false;
      el.addEventListener('pointerdown', (e) => { if (e.target.closest('.osk-k')) e.preventDefault(); });      // 다른 곳의 포커스를 빼앗지 않음
      el.addEventListener('click', (e) => {
        const b = e.target.closest('.osk-k'); if (!b) return;
        b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
        if (b.dataset.f) { onKey({ mod: b.dataset.f }); return; }
        const k = b.dataset.k;
        if (k === '⇧') { shift = !shift; el.classList.toggle('shift', shift); return; }
        onKey(shift && SHIFTED[k] ? SHIFTED[k] : k);
        if (shift) { shift = false; el.classList.remove('shift'); }
      });
      return el;
    }
    /* 낱말 소나기 등: 입력칸(E.input)·폼(E.form)을 그대로 쓰고, 화면 자판으로 값만 바꿈 */
    function rain(E, lang) {
      if (!E || !E.input || !E.form || E.osk) return;
      lang = lang === 'ja' ? 'ja' : 'ko';
      const inp = E.input;
      inp.readOnly = true; inp.setAttribute('inputmode', 'none'); inp.setAttribute('aria-readonly', 'true'); inp.tabIndex = -1;
      inp.placeholder = '';      // 영어 안내 없이 (자판이 바로 아래에 있음)
      const wrap = h('div', 'osk-wrap');
      E.form.after(wrap);
      let pre = '', keys = [], shown = '';
      const sync = () => { if (inp.value !== shown) { pre = ''; keys = lang === 'ko' ? keysOf(inp.value) : []; if (lang === 'ja') pre = inp.value; shown = inp.value; } };      // 맞혀서 게임이 칸을 비우면 다시 처음부터
      const put = () => { shown = inp.value = lang === 'ko' ? pre + compose(keys) : pre; inp.dispatchEvent(new Event('input', { bubbles: true })); };
      const submit = () => { if (E.form.requestSubmit) E.form.requestSubmit(); else E.form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })); };
      function onKey(k) {
        if (inp.disabled) return;
        sync();
        if (k && k.mod) { if (lang === 'ja') { pre = kanaMod(pre, k.mod); put(); } return; }
        if (k === '↵') { submit(); return; }
        if (k === '⌫') { if (lang === 'ko' && keys.length) keys.pop(); else if (lang === 'ko') pre = pre.slice(0, -1); else pre = pre.slice(0, -1); put(); return; }
        if (k === ' ') { if (lang === 'ko') { pre += compose(keys); keys = []; } pre += ' '; put(); return; }
        if (lang === 'ko') keys.push(k); else pre += k;
        put();
      }
      E.osk = board(wrap, lang, (k) => { try { Sound.tap && Sound.tap(); } catch (e) { /* 무시 */ } onKey(k); });
      /* 컴퓨터 자판 */
      const kd = (e) => {
        if (!wrap.isConnected) { document.removeEventListener('keydown', kd, true); return; }
        if (e.ctrlKey || e.metaKey || e.altKey || inp.disabled) return;
        if (e.key === 'Backspace') { e.preventDefault(); onKey('⌫'); return; }
        if (e.key === 'Enter') { if (document.activeElement === inp) return; e.preventDefault(); onKey('↵'); return; }
        if (lang !== 'ko') return;
        if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); onKey(' '); return; }
        const m = /^Key([A-Z])$/.exec(e.code || ''); if (!m) return;
        const j = L2J[e.shiftKey ? m[1] : m[1].toLowerCase()]; if (!j) return;
        e.preventDefault(); onKey(j);
      };
      document.addEventListener('keydown', kd, true);
    }
    return { rain, board, keysOf, compose, L2J };
  })();
  window.OSK = OSK;
