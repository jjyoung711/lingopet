  /* ═════════ 41단계 → 128단계: Say the Word — 듣고 따라 말하기 (한글 · Basic Expressions · Vocabulary 모든 단어 카드) ═════════
     단어마다: 단어(그림·뜻) → Listen(정답 소리, 이때 마이크는 꺼져 있음) → 마이크 단추를 눌러 녹음 → 말소리 감지 → 녹음 끝 →
               최종 인식 결과가 온 뒤에만 채점 → 결과 카드(Target · You said · Score · Feedback · Listen Again · Try Again · Next)
     · 녹음은 누를 때마다 새 세션 하나. 그 세션의 결과만 받음 (지난 문제·앱 소리가 섞이지 않게: 소리가 나는 동안 마이크는 꺼져 있고,
       녹음 중에 Listen Again을 누르면 그 녹음은 버림)
     · 무음 · 소음만 · 마이크 권한 없음 · 인식 결과 없음 · 엔진 오류 · 인터넷 오류 → 점수 없음, 코인·진도 없음, 다시 말하기 안내
     · 점수 = 인식된 글자와 정답의 한글 자모 비교(누락·삽입·대치). 띄어쓰기·문장부호는 무시, 연음·비음화·유음화·경음화·받침 발음·ㅎ 규칙으로
       바뀐 '소리 나는 대로'의 형태도 정답으로 봄. 인식 엔진의 confidence는 점수로 쓰지 않음 → 화면 이름도 Speech Recognition Score
     · 70점 이상이면 다른 게임처럼 Attempt → 코인·응원 (단어당 한 번). Basic Expressions는 한국어로 들렸는데 50점 아래면 −1 (단어당 한 번).
       시스템 오류에는 아무 불이익 없음
     · 마이크: claude.ai 안에서는 받아쓰기(dictation), 웹사이트판은 site.js가 브라우저 음성 인식을 같은 모양으로 줌 (한 번 듣기 모드: once) */
  const SayWord = (() => {
    const NAME = 'Say the Word', HOW = 'Listen, then tap the microphone and say it.';
    const MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>';
    const STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2.4" fill="currentColor"/></svg>';
    const SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
    const AGAIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/></svg>';
    const NEXT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5l7 7-7 7M13 5l7 7-7 7"/></svg>';
    const GAP_MS = 350, NOSPEECH_MS = 6000, MAX_MS = 9000, SETTLE_MS = 800, WAIT_MS = 2600, PASS = 70, FAIL = 50;
    const MSG = {
      silence: 'No speech detected. Please try again!',
      unclear: "We couldn't recognize your speech. Please try again.",
      mic: 'Please allow microphone access.',
      down: 'Speech recognition is unavailable. Please try again later.',
    };
    const Ear = (() => {                                              // 받아쓰기 (리듬 게임과 같은 방식으로 찾음)
      let api = null, probing = null;
      function probe() {
        if (probing) return probing;
        const cl = window.claude && typeof window.claude.use === 'function' ? window.claude : null;
        probing = !cl ? Promise.resolve(null) : Promise.race([Promise.resolve().then(() => cl.use('dictation')).catch(() => null), new Promise((r) => setTimeout(() => r(null), 9000))])
          .then((x) => { api = x && typeof x.start === 'function' ? x : null; return api; });
        return probing;
      }
      return { probe, get api() { return api; } };
    })();

    /* ───────── 채점 (순수 함수 · 확인용으로 밖에도 내보냄) ───────── */
    const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
    const JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
    const isSyl = (ch) => ch >= '가' && ch <= '힣';
    const dec = (ch) => { const k = ch.charCodeAt(0) - 0xAC00; return { c: CHO[Math.floor(k / 588)], v: JUNG[Math.floor((k % 588) / 28)], f: JONG[k % 28] }; };
    const enc = (s) => String.fromCharCode(0xAC00 + (CHO.indexOf(s.c) * 21 + JUNG.indexOf(s.v)) * 28 + JONG.indexOf(s.f));
    /* 숫자로 받아 적힌 말(예: '2', '3개')은 한자어·고유어 읽기 둘 다로 바꿔 봄 */
    const SINO = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
    function sino(n) {
      if (n === 0) return '영';
      let out = ''; const u = [['천', 1000], ['백', 100], ['십', 10]];
      for (const [w, k] of u) { const d = Math.floor(n / k) % 10; if (d) out += (d === 1 ? '' : SINO[d]) + w; }
      return out + SINO[n % 10];
    }
    const NAT1 = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'], NAT10 = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'];
    const native = (n) => (n > 0 && n < 100 ? NAT10[Math.floor(n / 10)] + NAT1[n % 10] : sino(n));
    function readings(text) {
      const s = String(text || '');
      if (!/\d/.test(s)) return [s];
      const one = (f) => s.replace(/\d+/g, (m) => (m.length > 4 ? m : f(parseInt(m, 10))));
      return [one(sino), one(native)];
    }
    const hangul = (s) => [...String(s || '')].filter(isSyl).join('');
    const latinWords = (s) => (String(s || '').match(/[A-Za-z]+/g) || []).length;
    /* 표준 발음으로 바꾸기 (음절 수는 그대로): ㅎ 규칙 → 연음(구개음화) → 받침 7개 대표음 → 비음화·유음화 → 경음화 */
    const NEUT = { 'ㄲ': 'ㄱ', 'ㅋ': 'ㄱ', 'ㄳ': 'ㄱ', 'ㄺ': 'ㄱ', 'ㅅ': 'ㄷ', 'ㅆ': 'ㄷ', 'ㅈ': 'ㄷ', 'ㅊ': 'ㄷ', 'ㅌ': 'ㄷ', 'ㅎ': 'ㄷ', 'ㅍ': 'ㅂ', 'ㅄ': 'ㅂ', 'ㄿ': 'ㅂ', 'ㄵ': 'ㄴ', 'ㄶ': 'ㄴ', 'ㄼ': 'ㄹ', 'ㄽ': 'ㄹ', 'ㄾ': 'ㄹ', 'ㅀ': 'ㄹ', 'ㄻ': 'ㅁ' };
    const SPLIT = { 'ㄳ': ['ㄱ', 'ㅆ'], 'ㄵ': ['ㄴ', 'ㅈ'], 'ㄺ': ['ㄹ', 'ㄱ'], 'ㄻ': ['ㄹ', 'ㅁ'], 'ㄼ': ['ㄹ', 'ㅂ'], 'ㄽ': ['ㄹ', 'ㅆ'], 'ㄾ': ['ㄹ', 'ㅌ'], 'ㄿ': ['ㄹ', 'ㅍ'], 'ㅄ': ['ㅂ', 'ㅆ'] };
    const ASP = { 'ㄱ': 'ㅋ', 'ㄷ': 'ㅌ', 'ㅂ': 'ㅍ', 'ㅈ': 'ㅊ' }, TENSE = { 'ㄱ': 'ㄲ', 'ㄷ': 'ㄸ', 'ㅂ': 'ㅃ', 'ㅅ': 'ㅆ', 'ㅈ': 'ㅉ' };
    function pron(word) {
      const S = [...hangul(word)].map(dec), n = S.length;
      for (let i = 0; i + 1 < n; i++) {                               // ① ㅎ: 거센소리 · 약화
        const a = S[i], b = S[i + 1], f = a.f;
        if ((f === 'ㅎ' || f === 'ㄶ' || f === 'ㅀ') && ASP[b.c] && b.c !== 'ㅂ') { b.c = ASP[b.c]; a.f = f === 'ㅎ' ? '' : f === 'ㄶ' ? 'ㄴ' : 'ㄹ'; }
        else if (f === 'ㅎ' && b.c === 'ㅅ') { b.c = 'ㅆ'; a.f = ''; }
        else if ((f === 'ㅎ' || f === 'ㄶ') && b.c === 'ㄴ') a.f = 'ㄴ';
        else if (f === 'ㅀ' && b.c === 'ㄴ') { a.f = 'ㄹ'; b.c = 'ㄹ'; }
        else if (b.c === 'ㅎ') {
          const base = SPLIT[f] ? SPLIT[f][1] : f, keep = SPLIT[f] ? SPLIT[f][0] : '', nb = NEUT[base] || base;
          if (ASP[nb]) { b.c = ASP[nb]; a.f = keep; }                  // 백화점 → 배콰점, 못하다 → 모타다
          else if (['ㄴ', 'ㄹ', 'ㅁ'].includes(f)) b.c = 'ㅇ';     // 은행 → 으냉 (약화 · 받침이 다음 음절로 넘어감)
        }
      }
      for (let i = 0; i + 1 < n; i++) {                               // ② 연음 · 구개음화
        const a = S[i], b = S[i + 1], f = a.f;
        if (!f || b.c !== 'ㅇ' || f === 'ㅇ') continue;
        if (f === 'ㅎ') { a.f = ''; continue; }
        if (f === 'ㄶ' || f === 'ㅀ') { a.f = ''; b.c = f === 'ㄶ' ? 'ㄴ' : 'ㄹ'; continue; }
        if (SPLIT[f]) { a.f = SPLIT[f][0]; b.c = SPLIT[f][1]; continue; }
        a.f = ''; b.c = (b.v === 'ㅣ' && f === 'ㄷ') ? 'ㅈ' : (b.v === 'ㅣ' && f === 'ㅌ') ? 'ㅊ' : f;
      }
      S.forEach((s) => { if (NEUT[s.f]) s.f = NEUT[s.f]; });          // ③ 받침 대표음
      for (let i = 0; i + 1 < n; i++) {                               // ④ 비음화 · 유음화
        const a = S[i], b = S[i + 1];
        if (b.c === 'ㄹ' && ['ㄱ', 'ㄷ', 'ㅂ', 'ㅁ', 'ㅇ'].includes(a.f)) b.c = 'ㄴ';      // 음료 → 음뇨, 독립 → 독닙 → 동닙
        if ((b.c === 'ㄴ' || b.c === 'ㅁ') && ['ㄱ', 'ㄷ', 'ㅂ'].includes(a.f)) a.f = { 'ㄱ': 'ㅇ', 'ㄷ': 'ㄴ', 'ㅂ': 'ㅁ' }[a.f];
        if (a.f === 'ㄴ' && b.c === 'ㄹ') a.f = 'ㄹ';                    // 신라 → 실라
        else if (a.f === 'ㄹ' && b.c === 'ㄴ') b.c = 'ㄹ';               // 설날 → 설랄
      }
      for (let i = 0; i + 1 < n; i++) {                               // ⑤ 경음화
        const a = S[i], b = S[i + 1];
        if (['ㄱ', 'ㄷ', 'ㅂ'].includes(a.f) && TENSE[b.c]) b.c = TENSE[b.c];
      }
      return S.map(enc).join('');
    }
    /* 자모 비교: ㅐ/ㅔ처럼 요즘 말소리에서 거의 같은 모음은 조금만 뺌 */
    const NEAR = new Set(['ㅐㅔ', 'ㅔㅐ', 'ㅒㅖ', 'ㅖㅒ', 'ㅙㅚ', 'ㅚㅙ', 'ㅙㅞ', 'ㅞㅙ', 'ㅚㅞ', 'ㅞㅚ']);
    const toks = (w) => [...w].flatMap((ch) => { const d = dec(ch); return d.f ? [d.c, d.v, '_' + d.f] : [d.c, d.v]; });
    const subCost = (x, y) => (x === y ? 0 : NEAR.has(x + y) ? 0.35 : 1);
    function edit(a, b, cost) {
      const m = a.length, n = b.length; let prev = Array.from({ length: n + 1 }, (_, j) => j);
      for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost(a[i - 1], b[j - 1])); prev = cur; }
      return prev[n];
    }
    const sylDist = (x, y) => (isSyl(x) && isSyl(y) ? edit(toks(x), toks(y), subCost) / Math.max(toks(x).length, toks(y).length) : x === y ? 0 : 1);      // 한글이 아닌 글자(일본어)는 같으면 0, 다르면 1
    /* 음절 맞추기: 정답 음절마다 ok(같음) · sub(다르게 들림) · miss(빠짐), 남는 들은 음절은 extra */
    function alignSyl(t, h) {
      const T = [...t], H = [...h], m = T.length, n = H.length, D = [], P = [];
      for (let i = 0; i <= m; i++) { D[i] = []; P[i] = []; for (let j = 0; j <= n; j++) {
        if (!i && !j) { D[i][j] = 0; continue; }
        let best = 1e9, how = '';
        if (i && j) { const c = D[i - 1][j - 1] + sylDist(T[i - 1], H[j - 1]); if (c < best) { best = c; how = 'd'; } }
        if (i) { const c = D[i - 1][j] + 1; if (c < best) { best = c; how = 'u'; } }
        if (j) { const c = D[i][j - 1] + 1; if (c < best) { best = c; how = 'l'; } }
        D[i][j] = best; P[i][j] = how;
      } }
      const cells = Array(m), extra = []; let i = m, j = n;
      while (i || j) {
        const how = P[i][j];
        if (how === 'd') { const s = sylDist(T[i - 1], H[j - 1]); cells[i - 1] = { t: T[i - 1], h: H[j - 1], st: s === 0 ? 'ok' : 'sub', near: s > 0 && s < 0.2 }; i--; j--; }
        else if (how === 'u') { cells[i - 1] = { t: T[i - 1], h: '', st: 'miss' }; i--; }
        else { extra.unshift(H[j - 1]); j--; }
      }
      return { cells, extra, sim: Math.max(0, 1 - D[m][n] / Math.max(m, n, 1)) };
    }
    function sim(t, h) {                                             // 0~1
      const a = toks(t), b = toks(h);
      if (!a.length) return 0;
      return Math.max(0, 1 - edit(a, b, subCost) / Math.max(a.length, b.length));
    }
    /* 채점 한 번: 들은 말(인식 결과 그대로)과 정답 → { score 0~100, korean, cells, extra, via } */
    function grade(heard, target) {
      const raw = String(heard || '').trim(), tw = hangul(target);
      if (!tw) return { score: 0, korean: false, cells: [], extra: [] };
      let best = null;
      for (const r of readings(raw)) {
        const hw = hangul(r);
        if (!hw) continue;
        const lat = latinWords(r), pad = lat ? '꿝'.repeat(lat) : '';      // 한국어 사이에 섞인 영어 낱말은 끼어든 음절로 셈
        for (const [via, T, H] of [['spell', tw, hw + pad], ['sound', pron(tw), pron(hw) + pad]]) {
          const al = alignSyl(T, H), s = H === T ? 1 : sim(T, H) * 0.4 + al.sim * 0.6;      // 자모 단위 40% + 음절 단위 60%
          if (!best || s > best.s) best = { s, via, T, H, al };
        }
      }
      if (!best) return { score: 0, korean: false, cells: [...tw].map((t) => ({ t, h: '', st: 'miss' })), extra: [] };
      const al = best.al;
      al.cells.forEach((c, i) => { c.t = tw[i]; });                    // 화면에는 언제나 정답의 철자
      const okN = al.cells.filter((c) => c.st === 'ok' || c.near).length;
      let score = best.s >= 1 ? 100 : Math.min(99, Math.round(best.s * 100));
      if (!okN && best.s < 0.4) score = 0;                             // 맞는 음절이 하나도 없고 소리도 거의 다름 → 관계없는 말
      return { score, korean: true, cells: al.cells, extra: al.extra.filter((x) => x !== '꿝'), via: best.via, sound: best.via === 'sound' && score === 100 && hangul(raw) !== tw ? pron(tw) : '' };
    }
    /* 133단계: 일본어 — 가타카나는 히라가나로, 문장 부호·띄어쓰기는 빼고 글자 단위로 비교. 한자로 적혀도(元気) 가나로 적혀도(げんき) 정답 */
    const k2h = (t) => String(t || '').normalize('NFKC').replace(/[\u30A1-\u30F6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
    const jn = (t) => k2h(t).replace(/[\s、。！？!?,.・「」『』（）()〜~ー\-]/g, '');
    const isJa = (c) => /[\u3040-\u30ff\u4e00-\u9fff]/.test(c);
    function gradeJa(heard, w) {
      const forms = [...new Set([w.ja, w.kana, ...(w.alts || [])].filter(Boolean).map(jn))], H = jn(heard);
      const disp0 = jn(w.ja);
      if (!H || ![...H].some(isJa)) return { score: 0, japanese: false, cells: [...disp0].map((t) => ({ t, st: 'miss' })), extra: [], show: w.ja };
      let best = null;
      for (const F of forms) {
        const al = alignSyl(F, H), s0 = F === H ? 1 : al.sim;
        if (!best || s0 > best.s) best = { s: s0, F, al };
      }
      const okN = best.al.cells.filter((c) => c.st === 'ok').length;
      let score = best.s >= 1 ? 100 : Math.min(99, Math.round(best.s * 100));
      if (!okN && best.s < 0.4) score = 0;
      return { score, japanese: true, cells: best.al.cells, extra: best.al.extra, show: best.F === disp0 ? w.ja : (w.kana || best.F), lang: 'ja' };
    }
    function gradeZh(heard, w) {
      const clean = str => String(str || '').normalize('NFKC').replace(/[\s，。！？、,.!?·「」『』]/g,'');
      const H = clean(heard), forms = [w.zh, ...(w.alts || [])].map(clean);
      const chinese = /[\u3400-\u9fff]/.test(H);
      let best;
      for (const form of forms) {
        const al = alignSyl(form,H);
        if (!best || al.sim > best.sim) best = al;
      }
      const exact = chinese && forms.includes(H);
      return {score:exact ? 100 : Math.min(PASS-1,Math.round(best.sim*100)), chinese, lang:'zh',
        cells:best.cells, extra:best.extra, show:w.zh};
    }
    const score = (heard, target) => grade(heard, target).score;
    const match = (heard, target) => score(heard, target) >= PASS;
    function feedback(g) {
      if (g.lang === 'ja' && !g.japanese) return "That didn't sound like Japanese. Say the Japanese expression.";
      if (g.lang !== 'ja' && !g.korean) return "That didn't sound like Korean. Say the Korean word.";
      if (g.score === 0) return 'This does not match the target. Listen and try again.';
      if (g.score === 100) return g.lang === 'ja' ? 'Every sound matches. Perfect!' : g.sound ? `Matches the spoken form [${g.sound}]. Perfect!` : 'Every syllable matches. Perfect!';
      const subs = g.cells.filter((c) => c.st === 'sub'), miss = g.cells.filter((c) => c.st === 'miss'), out = [];
      if (subs.length) out.push(subs.slice(0, 3).map((c) => `${c.t} → heard ${c.h}`).join(' · '));
      if (miss.length) out.push('Missing: ' + miss.map((c) => c.t).join(', '));
      if (g.extra.length) out.push('Extra: ' + g.extra.join(', '));
      return out.join('. ') || 'Close! Try once more.';
    }
    const LABEL = (n) => n === 100 ? 'Perfect!' : n >= 80 ? 'Great!' : n >= FAIL ? 'Good try' : n > 0 ? 'Keep practicing' : 'Not a match';

    /* ───────── 화면 ───────── */
    let L = null, v = null, tp = null, G = null, offs = [];
    const log = (ev, o) => { if (window.__sayLog) window.__sayLog.push(Object.assign({ ev, t: Math.round(performance.now()) }, o || {})); };
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const AS = (type) => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch (e) { /* 이 기기에는 없음 */ } };      // 아이폰: 녹음하는 동안만 녹음+재생, 끝나면 재생
    function mount(view, t) {
      v = view; tp = t; L = Life(); offs = [];
      Shell.title(tp.title || NAME); Shell.back(exit); Shell.sub();
      const JA = tp.lang === 'ja', ZH = tp.lang === 'zh';
      const words = (tp.words || []).filter((w) => w && (ZH ? w.zh : JA ? w.ja : hangul(w.ko))).slice(0, 40);
      G = { words: tp.keepOrder ? words.slice() : shuffle(words.slice()), i: 0, phase: 'intro', scored: false, A: null, tok: 0, best: [], paidWrong: false, R: null, sess: 0, lang: ZH ? 'zh' : JA ? 'ja' : 'ko' };
      v.innerHTML = `<section class="sw2 sw3${ZH ? ' py-say' : ''}" data-phase="intro">
        <div class="sw2-top"><div class="sw2-prog"><i></i></div><span class="sw2-n"></span></div>
        <div class="sw2-card"><figure class="sw2-pic" aria-hidden="true"></figure><p class="sw2-ko" lang="${ZH ? (tp.hz ? 'zh-Hans' : 'zh-Latn') : G.lang}"></p><p class="sw2-en"></p>${ZH ? '<small class="py-spoken" lang="zh-Latn" hidden></small><button class="sw2-cspk" type="button" aria-label="Listen again">' + SPK + '</button>' : ''}</div>
        <p class="sw2-st" role="status" aria-live="polite"></p>
        <div class="sw3-live" aria-hidden="true"><span class="sw3-wave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><span class="sw3-part" lang="${G.lang}"></span></div>
        <div class="sw3-ctl">
          <button class="icon-btn sw2-again" type="button" aria-label="Listen again">${SPK}</button>
          <button class="sw3-mic" type="button" aria-label="Tap to speak"><span class="sw2-ring"></span><span class="sw3-mb">${MIC}</span></button>
          <button class="icon-btn sw2-skip" type="button" aria-label="Next word">${NEXT}</button>
        </div>
        <div class="sw3-res" hidden></div>
        <div class="sw2-intro">${ZH ? '' : '<p class="sw2-how">' + HOW + '</p>'}<p class="sw2-mictx"></p>${InApp.chip()}<div class="btns"><button class="cta sw2-start" type="button" disabled>Start</button><button class="ghost sw2-prac" type="button" hidden>Practice without scoring</button></div></div>
        <div class="sw2-done" hidden></div></section>`;
      const q = (s) => v.querySelector(s);
      G.E = { root: q('.sw2'), ko: q('.sw2-ko'), en: q('.sw2-en'), pic: q('.sw2-pic'), st: q('.sw2-st'), n: q('.sw2-n'), bar: q('.sw2-prog i'), start: q('.sw2-start'), prac: q('.sw2-prac'), mictx: q('.sw2-mictx'), done: q('.sw2-done'), res: q('.sw3-res'), mic: q('.sw3-mic'), part: q('.sw3-part'), live: q('.sw3-live') };
      InApp.wire(v);                                                    // 82단계
      if (!G.words.length) { G.E.mictx.textContent = 'No words here yet.'; G.E.start.hidden = true; return; }
      paint(); G.E.mictx.textContent = 'Checking speech recognition…';
      const me = G;
      Ear.probe().then((d) => {
        if (!L || !L.alive || G !== me) return;
        if (d) {
          try {
            offs.push(d.onPartial((e) => onText(me, e && e.text, false, e)));
            offs.push(d.onFinal((e) => onText(me, e && e.text, true, e)));
            offs.push(d.onState((e) => onState(me, e || {})));
            if (typeof d.onSpeech === 'function') offs.push(d.onSpeech((e) => { if (G === me && G.R) { G.R.heardSound = true; voice(true); } }));
          } catch (err) { d = null; }
        }
        G.ear = !!d;
        G.E.mictx.textContent = d ? 'Tap the microphone, then allow it when asked.' : 'Speech recognition is unavailable here, so there are no scores. You can still listen and practice saying the words.';
        G.E.start.disabled = false; G.E.start.textContent = d ? 'Start' : 'Practice'; G.E.prac.hidden = !d;
        if (ZH) {
          if (d) { begin(true); return; }
          G.E.mictx.textContent = 'Microphone scoring unavailable.';
          G.E.start.textContent = 'Practice aloud'; G.E.prac.hidden = !tp.alternative; G.E.prac.textContent = 'Listen & choose';
        }
      });
      G.E.start.addEventListener('click', () => begin(!!G.ear));
      G.E.prac.addEventListener('click', () => { if (ZH && !G.ear && tp.alternative) tp.alternative(); else begin(false); });
      if (ZH) q('.sw2-cspk').addEventListener('click', (e) => { e.stopPropagation(); if (G.phase === 'intro' || G.phase === 'done') return; Sound.tap(); listen(G.phase === 'result'); });      // 228단계: 카드 오른쪽 아래 연한 스피커
      q('.sw2-again').addEventListener('click', () => { if (G.phase === 'intro' || G.phase === 'done') return; Sound.tap(); listen(); });
      q('.sw2-skip').addEventListener('click', () => { if (G.phase !== 'intro' && G.phase !== 'done') { Sound.tap(); next(); } });
      G.E.mic.addEventListener('click', micTap);
      G.E.res.addEventListener('click', (e) => {
        const b = e.target.closest('[data-a]'); if (!b) return;
        Sound.tap();
        if (b.dataset.a === 'listen') listen(true);
        else if (b.dataset.a === 'retry') ready(true);
        else if (b.dataset.a === 'alternative' && tp.alternative) tp.alternative();
        else if (b.dataset.a === 'next') next();
      });
      G.E.pic.addEventListener('click', () => { if (G.phase === 'ready' || G.phase === 'result' || G.phase === 'error') listen(G.phase !== 'ready'); });
      L.on(document, 'visibilitychange', () => { if (document.hidden && G && G.R) abortRec('hidden'); });
    }
    function exit() { abortRec('exit'); if (tp && tp.exit) tp.exit(); else Shell.go(Hub); }
    function paint() {
      const w = G.words[G.i], E = G.E;
      if (G.lang === 'zh') { E.ko.innerHTML = ZV.tiles(w.zh, w.pinyin, tp.hz ? 'hz' : 'py'); ZV.wireTiles(E.ko, w.zh, w.pinyin); }      // 228단계: 음절 상자 (누르면 그 음절)
      else E.ko.textContent = w.ko;
      if (tp.hz) E.en.textContent = w.en;      // 227단계: 중국어 어휘 = 한자 상자 + 글자마다 병음
      else E.en.textContent = G.lang === 'zh' ? w.zh + ' · ' + w.en : w.en || '';
      if (G.lang === 'zh' && !tp.hz) {
        const note = E.root.querySelector('.py-spoken'), neutral = w.pinyin.endsWith('zi');
        note.hidden = !w.spoken && !neutral;
        note.textContent = w.spoken ? w.pinyin + ' → ' + w.spoken : neutral ? 'zi · neutral tone' : '';
      }
      if (window.__fitLine && G.lang !== 'zh') window.__fitLine(E.ko, Math.min(44, Math.round(innerWidth * 0.1)), 18);      // 44단계: 한 줄
      const pic = w.img ? `<img src="${w.img}" alt="" draggable="false">` : (w.pic != null ? w.pic : (typeof artHTML === 'function' && w.art ? artHTML(w.art) : ''));
      E.pic.innerHTML = pic || ''; E.pic.hidden = !pic; E.root.classList.toggle('nopic', !pic);
      E.n.textContent = `${G.i + 1} / ${G.words.length}`; E.bar.style.width = (G.i / G.words.length * 100).toFixed(1) + '%';
    }
    function say(text, kind) { G.E.st.textContent = text; G.E.st.dataset.k = kind || ''; }
    function setPhase(p) { G.phase = p; G.E.root.dataset.phase = p; log('phase', { p, i: G.i }); }
    function voice(on) { const E = G && G.E; if (!E) return; E.live.classList.toggle('voice', !!on); clearTimeout(G.vt); if (on) G.vt = setTimeout(() => { if (G && G.E) G.E.live.classList.remove('voice'); }, 700); }
    function begin(scored) {
      if (G.phase !== 'intro') return;
      Sound.unlock && Sound.unlock(); AudioHub.voiceReset();
      G.scored = !!scored;
      G.E.root.classList.add('on'); G.E.root.classList.toggle('prac', !scored); word();
    }
    function word() {
      if (!L || !L.alive) return;
      paint(); if (G.A) G.A.close();
      const w = G.words[G.i];
      G.A = G.scored && !tp.noScoreCoin ? Attempt.make({ app: tp.app || 'snu', game: tp.game || 'say', cid: (tp.id || 'say') + ':' + w.ko, timer: false, kind: 'choice', why: tp.why || NAME }) : null;
      G.paidWrong = false; G.E.res.hidden = true; G.E.res.innerHTML = '';
      listen();
    }
    /* 정답 소리: 녹음 중이면 그 녹음은 버리고 마이크를 끈 뒤에 재생 (앱 소리가 내 말로 채점되지 않게) */
    function listen(keepResult) {
      if (G.R) abortRec('listen');
      const current = G, tok = ++G.tok, w = G.words[G.i];
      clearTimeout(G.rt);
      if (!keepResult) { G.E.res.hidden = true; }
      setPhase(keepResult && G.phase === 'result' ? 'result' : 'listen'); if (G.phase === 'listen') say('Listen', 'listen');
      G.E.root.classList.add('playing');
      Promise.resolve(tp.play ? tp.play(w) : G.lang === 'ja' ? AudioHub.say({ text: w.ja, lang: 'ja', key: 'say:' + G.i + ':' + tok }) : WordVoice.play(w.ko, 'say:' + G.i + ':' + tok)).then(ok => {
        if (!L || !L.alive || G !== current || tok !== G.tok) return;
        G.E.root.classList.remove('playing');
        if (G.phase === 'listen') L.later(() => {
          if (tok !== G.tok || G.phase !== 'listen') return;
          ready();
          if (G.lang === 'zh' && ok === false) say('Audio unavailable. Tap the speaker to retry.', 'turn');
        }, GAP_MS);
      });
    }
    function ready(retry) {
      if (G.R) abortRec('ready');
      G.tok++; G.E.res.hidden = true; G.E.root.classList.remove('playing');
      setPhase('ready');
      if (!G.scored) { say('Say it out loud, then tap Next', 'turn'); return; }
      say(G.lang === 'zh' ? '' : retry ? 'Try again: tap the microphone' : 'Your turn: tap the microphone', 'turn');
    }
    function micTap() {
      if (!G || !G.scored) return;
      const p = G.phase;
      if (p === 'rec') { stopRec('tap'); return; }                     // 다시 누르면 녹음 끝
      if (p === 'start' || p === 'wait' || p === 'intro' || p === 'done') return;      // 연달아 눌러도 세션은 하나
      if (p === 'listen') { G.tok++; if (tp.stop) tp.stop(); AudioHub.voiceReset(); G.E.root.classList.remove('playing'); setPhase('ready'); L.later(() => { if (G && G.phase === 'ready') startRec(); }, GAP_MS); return; }
      startRec();
    }
    /* ── 녹음 세션 하나: start → (말소리 감지) → stop → 최종 결과 → 채점 ── */
    function startRec() {
      if (tp.onTry && G.scored) { try { tp.onTry(G.words[G.i]); } catch (e) { /* 무시 */ } }      // 215단계: 말해 보려고 누르기만 해도 +1코인 (단어당 하루 3번) — 인식 결과와 상관없이
      const d = Ear.api; if (!d) return;
      if (tp.stop) tp.stop();
      AudioHub.voiceReset(); try { Speech.stop(); } catch (e) { /* 무시 */ }
      Sound.hold(true); AS('play-and-record');                          // 배경음악을 멈추고 녹음
      const R = G.R = { id: ++G.sess, finals: [], partial: '', heardSound: false, at: performance.now(), conf: [] };
      setPhase('start'); say('Starting the microphone…', 'turn'); G.E.part.textContent = '';
      let p; try { p = d.start({ language: G.lang, once: true }); } catch (e) { p = Promise.reject(e); }
      Promise.resolve(p).then(() => {
        if (!G || G.R !== R) return;
        log('rec-start', { id: R.id });
        setPhase('rec'); say('Listening… say it now', 'rec'); G.E.mic.setAttribute('aria-label', 'Stop recording');
        R.t0 = performance.now();
        R.quiet = setTimeout(() => { if (G.R === R && !R.partial && !R.finals.length && !R.heardSound) stopRec('nospeech'); }, NOSPEECH_MS);
        R.max = setTimeout(() => { if (G.R === R) stopRec('max'); }, MAX_MS);
      }, (e) => {
        if (!G || G.R !== R) return;
        log('rec-fail', { code: e && e.code });
        endRec(R, e && /not.?allowed|denied|permission/i.test(String(e.code || e.name || e.message || '')) ? 'mic' : 'down');
      });
    }
    function stopRec(why) {
      const R = G.R; if (!R || R.stopping) return;
      R.stopping = why; clearTimeout(R.quiet); clearTimeout(R.max); clearTimeout(R.settle);
      setPhase('wait'); say('Checking…', 'wait'); G.E.mic.setAttribute('aria-label', 'Tap to speak');
      try { Ear.api.stop(); } catch (e) { /* 무시 */ }
      R.wait = setTimeout(() => { if (G.R === R) finishRec(R); }, why === 'nospeech' ? 900 : WAIT_MS);      // 최종 결과를 조금 기다림
    }
    function abortRec(why) {
      const R = G && G.R; if (!R) return;
      log('rec-abort', { why });
      [R.quiet, R.max, R.settle, R.wait].forEach(clearTimeout);
      G.R = null; voice(false);
      const d = Ear.api;
      try { if (d && typeof d.abort === 'function') d.abort(); else if (d) d.stop(); } catch (e) { /* 무시 */ }
      Sound.hold(false); AS(window.__asPref || 'auto');
    }
    function onText(me, text, fin, e) {
      if (G !== me || !G.R || (G.phase !== 'rec' && G.phase !== 'wait')) return;      // 이 녹음 세션 밖의 글자는 버림
      const R = G.R, s = String(text || '').trim(); if (!s) return;
      log(fin ? 'final' : 'partial', { text: s, id: R.id });
      voice(true);
      if (!fin) { R.partial = s; G.E.part.textContent = s; return; }
      R.finals.push(s); if (e && typeof e.confidence === 'number') R.conf.push(e.confidence);
      G.E.part.textContent = R.finals.join(' ');
      clearTimeout(R.quiet); clearTimeout(R.settle);
      if (R.stopping) { clearTimeout(R.wait); R.wait = setTimeout(() => { if (G.R === R) finishRec(R); }, 250); return; }
      R.settle = setTimeout(() => { if (G.R === R) stopRec('final'); }, SETTLE_MS);      // 말이 끝난 뒤 조금 더 들어 보고 끝냄
    }
    function onState(me, e) {
      log('state', e);
      if (G !== me || !G.R || e.state !== 'idle') return;
      const R = G.R, why = e.reason || '';
      if (why === 'not_allowed' || why === 'not-allowed' || why === 'no_mic') { endRec(R, 'mic'); return; }
      if (why === 'network' || why === 'unavailable' || why === 'upstream_error' || why === 'error') { if (!R.finals.length) { endRec(R, 'down'); return; } }
      if (why === 'aborted') return;
      clearTimeout(R.wait); R.wait = setTimeout(() => { if (G.R === R) finishRec(R); }, R.finals.length ? 120 : 400);      // 세션이 끝남 → 늦게 오는 결과를 잠깐 기다렸다가 판정
    }
    function finishRec(R) {
      if (G.R !== R) return;
      const text = R.finals.join(' ').trim(), conf = R.conf.length ? Math.max(...R.conf) : null;
      if (!text) { endRec(R, R.partial || R.heardSound ? 'unclear' : 'silence'); return; }
      if (G.lang === 'ja' && G.words[G.i] && G.words[G.i].needKana && !/[\u3040-\u30ff]/.test(text)) { log('kanji-only', { text }); endRec(R, 'unclear'); return; }      // 170단계: 숫자·단위명사 — 한자·숫자만 들리면 어느 읽기인지 모름 → 채점하지 않고 다시
      if (conf != null && conf > 0 && conf < 0.15) { log('low-conf', { conf }); endRec(R, 'unclear'); return; }      // 엔진 스스로 믿지 못하는 결과는 채점하지 않음
      endRec(R, null, text);
    }
    function endRec(R, err, text) {
      if (G.R !== R) return;
      [R.quiet, R.max, R.settle, R.wait].forEach(clearTimeout);
      G.R = null; voice(false); G.E.part.textContent = '';
      if (R.stopping == null && !err) { try { Ear.api.stop(); } catch (e) { /* 무시 */ } }
      Sound.hold(false); AS(window.__asPref || 'auto');
      if (err) { showError(err); return; }
      showResult(text);
    }
    function showError(kind) {
      setPhase('error'); log('error', { kind });
      say('', '');
      const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      const tip = kind === 'mic' ? (ios ? 'iPhone: Settings → Safari → Microphone → Allow.' : 'Tap the lock icon next to the address, then allow the microphone.')
        : kind === 'down' ? (ios ? 'iPhone: turn on Dictation (Settings → General → Keyboard), and check the internet.' : 'Check the internet connection.') : 'Hold the phone close and speak clearly.';
      G.E.res.innerHTML = `<div class="sw3-err"><b>${esc(MSG[kind])}</b><span>${esc(tip)}</span></div>
        <div class="sw3-act"><button class="ghost" type="button" data-a="listen">${SPK}Listen Again</button><button class="cta" type="button" data-a="retry">${AGAIN}Try Again</button></div>`;
      if (G.lang === 'zh' && tp.alternative && (kind === 'mic' || kind === 'down')) {
        const alt = h('button','ghost','Listen &amp; choose'); alt.type='button'; alt.dataset.a='alternative';
        G.E.res.querySelector('.sw3-act').appendChild(alt);
      }
      G.E.res.hidden = false;
    }
    function petLine(n) {
      const id = Pet.S && Pet.S.dog && Pet.S.dog.breed;
      if (!id || typeof dogSVG !== 'function') return '';
      const hi = n >= PASS, JA = G && G.lang === 'ja', line = G.lang === 'zh' ? (hi ? '真棒！' : '再试试！') : JA ? (n === 100 ? 'すごい！' : hi ? 'よくできた！' : n >= FAIL ? 'あと少し！' : 'もう一回！') : n === 100 ? '최고야!' : hi ? '잘했어!' : n >= FAIL ? '거의 다 왔어!' : '다시 해 보자!';
      let fig = ''; try { fig = dogSVG(id, hi ? 'happy' : ''); } catch (e) { return ''; }
      return `<div class="sw3-pet ${hi ? 'hi' : 'lo'}"><span class="sw3-fig">${fig}</span><span class="sw3-say" lang="${G.lang}">${line}</span></div>`;
    }
    function showResult(text) {
      const w = G.words[G.i], g = G.lang === 'zh' ? gradeZh(text,w) : G.lang === 'ja' ? gradeJa(text, w) : grade(text, w.ko), n = g.score;
      setPhase('result'); window.__sayScore = n; log('score', { n, text });
      G.best[G.i] = Math.max(G.best[G.i] == null ? -1 : G.best[G.i], n);
      const lv = n >= 90 ? 'a' : n >= PASS ? 'b' : n >= FAIL ? 'c' : 'd';
      G.E.root.dataset.lv = lv;
      say(LABEL(n), n >= PASS ? 'right' : 'wrong');
      let k = 0;                                                       // 정답 그대로(띄어쓰기·문장부호 포함) 쓰고 한글 음절마다 색
      const shown = G.lang === 'zh' || G.lang === 'ja' ? g.show : w.ko, scoreCh = G.lang === 'zh' ? ch => /[\u3400-\u9fff]/.test(ch) : G.lang === 'ja' ? (ch) => jn(ch).length > 0 : isSyl;
      const tgt = g.cells.length ? [...String(shown)].map((ch) => { if (!scoreCh(ch)) return esc(ch); const c = g.cells[k++]; return `<i class="${c && (c.st === 'ok' || c.near) ? 'ok' : 'no'}">${esc(ch)}</i>`; }).join('') : esc(shown);
      G.E.res.innerHTML = `<div class="sw3-card lv-${lv}">
          <div class="sw3-top"><div class="sw3-score"><span>${G.lang === 'zh' ? 'Word match' : 'Score'}</span><b>${n}</b></div>${petLine(n)}</div>
          <dl><dt>Answer</dt><dd class="sw3-tgt" lang="${G.lang}">${tgt}</dd><dt>Response</dt><dd lang="${G.lang}">${esc(text)}</dd></dl>
        </div>
        <div class="sw3-act"><button class="ghost" type="button" data-a="listen">${SPK}Listen Again</button><button class="ghost" type="button" data-a="retry">${AGAIN}Try Again</button><button class="cta" type="button" data-a="next">Next${NEXT}</button></div>`;
      G.E.res.hidden = false;
      if (n >= PASS) {
        window.__sayOk = (window.__sayOk || 0) + 1;
        Sound.success ? Sound.success() : Sound.chime && Sound.chime();
        try { if (G.A) G.A.right(); } catch (e) { /* 무시 */ }        // 단어당 한 번만 (Attempt가 막음)
      } else {
        Sound.pop ? Sound.pop() : Sound.tap();
        if (tp.penalty && n < FAIL && (g.korean || g.japanese || g.chinese) && !G.paidWrong) { G.paidWrong = true; try { if (G.A) G.A.wrong(); } catch (e) { /* 무시 */ } }      // 53단계: Basic Expressions
      }
    }
    function next() {
      if (G.R) abortRec('next');
      clearTimeout(G.rt); G.tok++; AudioHub.voiceReset(); G.E.root.classList.remove('playing');
      if (G.i + 1 >= G.words.length) { finish(); return; }
      G.i++; word();
    }
    function finish() {
      setPhase('done'); if (G.A) G.A.close();
      G.E.bar.style.width = '100%'; G.E.res.hidden = true;
      const got = G.best.filter((x) => x != null), ok = got.filter((x) => x >= PASS).length;
      if (tp.onFinish) tp.onFinish({graded:got.length, total:G.words.length});
      G.E.done.hidden = false;
      G.E.done.innerHTML = `<h2>Done!</h2>${G.scored && got.length ? `<p class="sw2-avg"><b>${Math.round(got.reduce((a, b) => a + b, 0) / got.length)}</b><span>Average score</span></p><p class="fin-sum">${ok} of ${G.words.length} words scored ${PASS}+</p>` : `<p class="fin-sum">You practiced ${G.words.length} words</p>`}<div class="btns"><button class="cta" type="button" data-a="again">Play Again</button><button class="ghost" type="button" data-a="back">Back</button></div>`;
      G.E.done.querySelector('[data-a="again"]').addEventListener('click', () => { Sound.tap(); Shell.go(G.lang === 'zh' ? zhSpeaking : screen, tp); });
      G.E.done.querySelector('[data-a="back"]').addEventListener('click', () => { Sound.tap(); exit(); });
      { const ref = G.E.done.querySelector('.fin-sum'); CoinFx.attach(G.E.done, ref.nextSibling, G); }      // 53단계: 다른 게임처럼 끝 화면 코인 연출
      CoinFx.fanfare();
    }
    function unmount() {
      if (tp && tp.stop) tp.stop();
      if (G) { abortRec('unmount'); clearTimeout(G.rt); clearTimeout(G.vt); G.tok++; if (G.A) G.A.close(); }
      offs.forEach((f) => { try { f(); } catch (e) { /* 무시 */ } }); offs = [];
      Sound.hold(false); AS(window.__asPref || 'auto'); AudioHub.voiceReset(); if (L) L.end(); L = null; G = null;
    }
    const screen = { id: 'say', mount, unmount };
    window.__say = { match, score, grade, gradeJa, gradeZh, pron, feedback, get G() { return G; } };      // 확인용
    return { screen, match };
  })();
  /* 어휘 단원 · 한글 범위 · Basic Expressions 에서 여는 화면 */
  const VocabSay = { id: 'say', mount: (v, tp) => SayWord.screen.mount(v, tp.zv ? { id: 'zh:' + tp.id, lang: 'zh', hz: true, words: ZV.sayWords(wordsFor(tp, 'say')), app: 'zh', game: 'say', why: tp.name + ' Say the Word', play: (w) => (ZV.use(tp), WordVoice.play(w.zh, 'say:' + w.key + ':' + Date.now())), exit: () => Shell.go(ZV.Modes, tp) } : tp.jv ? { id: 'ja:' + tp.id, lang: 'ja', words: JV.sayWords(wordsFor(tp, 'say')), app: 'ja', game: 'say', why: tp.name + ' Say the Word', exit: () => toModes(tp.base || tp) } : { id: 'snu:' + tp.id, words: wordsFor(tp, 'say'), app: 'snu', game: 'say', why: (tp.name ? tp.name + ' ' : '') + 'Say the Word', exit: () => Shell.go(Modes, tp.base || tp) }), unmount: () => SayWord.screen.unmount() };
  const HgSay = { id: 'hg-say', mount: (v, tp) => SayWord.screen.mount(v, tp), unmount: () => SayWord.screen.unmount() };
  const zhSpeaking = { id:'zh-words', mount:(v,tp)=>SayWord.screen.mount(v,tp), unmount:()=>SayWord.screen.unmount() };
  const BeSay = { id: 'be-say', mount: (v, tp) => SayWord.screen.mount(v, tp), unmount: () => SayWord.screen.unmount() };
