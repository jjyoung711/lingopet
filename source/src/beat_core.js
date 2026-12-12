  /* ───────── Say It on the Beat — 규칙만 모은 부분 (화면·소리 없음, node로 시험) ─────────
     · 한 게임 = 서로 다른 단어 4개(A·B·C·D) × 8라운드 × 카드 8장(4열 × 2행) = 말하기 기회 64번
     · layout: 라운드별 카드 배열 (1~5 고정, 6~8은 네 단어가 두 번씩)
     · pick: 공부카드별 사용 이력으로 다음 네 단어 고르기 (안 쓴 단어 먼저, 모자라면 필요한 만큼만 다시)
     · stream + align: 받아쓰기 글자(도착 시각만 있음)를 카드 순서에 맞춰 봄 — 박자별 발화 시각은 알 수 없으므로
       '그 카드 차례에 그 단어가 순서대로 들렸는가'만 판정. 늦게 온 글자는 그 글자가 속할 수 있는 지난 카드에 붙음 */
  const BeatCore = (() => {
    const BPM = 60, CARDS = 8, ROUNDS = 8, LEAD = 4, GAP = 8, TEACH = 3, REST = 8;      // TEACH: 시작할 때 네 단어를 보여 주는 횟수, REST: 1라운드 앞 쉬는 박, GAP: 라운드 사이 쉬는 박, LEAD: 다시 시작할 때 세는 박
    const FIXED = [
      [0, 0, 0, 0, 0, 0, 0, 0],      // 1: A 하나로 박자에 적응
      [0, 0, 1, 1, 1, 1, 0, 0],      // 2: A와 B를 묶어서
      [0, 1, 0, 1, 1, 0, 1, 0],      // 3: A와 B를 번갈아
      [0, 1, 2, 2, 0, 1, 3, 3],      // 4: C·D 도입 (같은 단어를 연달아)
      [0, 1, 2, 3, 0, 1, 2, 3],      // 5: 네 단어를 일정한 순서로
      [3, 2, 1, 0, 2, 3, 0, 1],      // 6~8: 순서를 섞어 빠르게 떠올리기
      [1, 2, 3, 0, 3, 0, 1, 2],
      [2, 0, 3, 1, 0, 3, 1, 2],
    ];
    const shuffle = (a, rand) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

    /* 라운드 배열. variant = 같은 네 단어를 다시 쓸 때: 6~8라운드를 새로 섞음(각 단어 두 번씩, 세 라운드가 서로 다르고 지난번과도 다르게) */
    function layout(variant, rand, avoid) {
      const out = FIXED.map((r) => r.slice());
      if (!variant) return out;
      rand = rand || Math.random;
      const seen = new Set((avoid || FIXED.slice(5)).map((r) => r.join('')));
      for (let r = 5; r < 8; r++) {
        for (let n = 0; n < 200; n++) {
          const row = shuffle([0, 1, 2, 3], rand).concat(shuffle([0, 1, 2, 3], rand)), k = row.join('');
          if (seen.has(k) || k === '01230123' || row[3] === row[4]) continue;      // 지난 배열·5라운드와 같지 않게, 줄이 바뀔 때 같은 단어가 붙지 않게
          seen.add(k); out[r] = row; break;
        }
      }
      return out;
    }

    /* 다음 게임의 네 단어. all = 그 공부카드의 단어 [{ ko, … }], hist = { c: 이번 바퀴에서 쓴 ko[], l: 직전 네 단어 ko[] }
       → { words: [A, B, C, D], hist, variant } 또는 { error: 'few' } (서로 다른 단어가 4개 미만) */
    function pick(all, hist, rand) {
      rand = rand || Math.random;
      const uniq = []; const seen = new Set();
      (all || []).forEach((w) => { if (w && w.ko && !seen.has(w.ko)) { seen.add(w.ko); uniq.push(w); } });
      if (uniq.length < 4) return { error: 'few', n: uniq.length };
      const h = hist && typeof hist === 'object' ? hist : {};
      const used = (Array.isArray(h.c) ? h.c : []).filter((k) => seen.has(k)), last = (Array.isArray(h.l) ? h.l : []).filter((k) => seen.has(k));
      let words, cyc, variant = false;
      if (uniq.length === 4) {                                      // 정확히 4개: 같은 네 단어, 역할(A·B·C·D)과 뒤쪽 배열을 바꿈
        words = shuffle(uniq, rand);
        for (let n = 0; n < 20 && last.length === 4 && words.every((w, i) => w.ko === last[i]); n++) words = shuffle(uniq, rand);
        cyc = words.map((w) => w.ko); variant = last.length === 4;
      } else {
        const fresh = uniq.filter((w) => used.indexOf(w.ko) < 0);
        if (fresh.length >= 4) { words = shuffle(fresh, rand).slice(0, 4); cyc = used.concat(words.map((w) => w.ko)); }
        else {                                                      // 안 쓴 단어가 4개가 안 됨: 남은 것을 먼저 넣고 필요한 만큼만 다시 씀 (직전에 쓴 단어는 맨 나중에)
          const take = shuffle(fresh, rand), mine = new Set(take.map((w) => w.ko));
          const rest = uniq.filter((w) => !mine.has(w.ko));
          const old = shuffle(rest.filter((w) => last.indexOf(w.ko) < 0), rand).sort((a, b) => used.indexOf(a.ko) - used.indexOf(b.ko));      // 오래전에 쓴 것부터
          const recent = shuffle(rest.filter((w) => last.indexOf(w.ko) >= 0), rand);
          const fill = old.concat(recent).slice(0, 4 - take.length);
          words = shuffle(take.concat(fill), rand);
          cyc = fill.map((w) => w.ko).concat(take.map((w) => w.ko));      // 새 바퀴 시작: 이번에 쓴 것부터 다시 셈
          if (take.length) cyc = take.map((w) => w.ko).concat(fill.map((w) => w.ko));
        }
      }
      return { words, variant, hist: { c: cyc, l: words.map((w) => w.ko) } };
    }

    /* ── 한글 글자 비교 (학습자 발음·받아쓰기 표기 차이에 너그럽게) ── */
    const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', JONG = ' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
    /* 170단계: 일본어 낱말 — 가나 한 글자가 한 단위. JA = [표기, 읽기] 바꾸기 목록 (받아쓴 한자 표기를 읽기로) · null이면 한국어 */
    let JA = null;
    const k2h = (t) => String(t).replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
    const VOI = 'かがきぎくぐけげこごさざしじすずせぜそぞただちぢつづてでとどはばひびふぶへべほぼ', SMK = { 'っ': 'つ', 'ゃ': 'や', 'ゅ': 'ゆ', 'ょ': 'よ', 'ぁ': 'あ', 'ぃ': 'い', 'ぅ': 'う', 'ぇ': 'え', 'ぉ': 'お' };
    const kanaBase = (c) => { const i = VOI.indexOf(c); if (i >= 0) return VOI[i - (i % 2)]; const hj = 'ぱぴぷぺぽ'.indexOf(c); return hj >= 0 ? 'はひふへほ'[hj] : SMK[c] || c; };
    let ZH = null;      // 227단계: 중국어 낱말 — 한자 한 글자가 한 단위. ZH = [같은 소리로 인정하는 표기, 대표 표기] (他·她·它)
    function setLang(lang, map) { JA = lang === 'ja' ? (map || []) : null; ZH = lang === 'zh' ? (map || []) : null; }
    /* 247단계: 중국어는 글자가 달라도 소리(성조 뺀 병음)가 같으면 같은 말로 봄 — 받아쓰기는 따로 말한 낱말을 같은 소리의 다른 한자로 적는 일이 많음 (谁 → 水·睡).
       PY: 한자 → 병음 모음 (zv/py.json, 자주 쓰는 한자 3,755자). 소리가 비슷한 것(zh·z, ch·c, sh·s, n·l, -ng·-n)은 반쯤 인정 */
    let PY = null;
    const pyNear = (x) => x.replace(/^zh/, 'z').replace(/^ch/, 'c').replace(/^sh/, 's').replace(/^l/, 'n').replace(/ng$/, 'n');
    function setPy(tbl) {
      if (!tbl) { PY = null; return; }
      const m = new Map();
      for (const k in tbl) for (const ch of tbl[k]) { let a = m.get(ch); if (!a) m.set(ch, (a = [])); if (a.indexOf(k) < 0) a.push(k); }
      PY = m;
    }
    function zhDist(p, q) {
      const a = PY && PY.get(p), b = PY && PY.get(q); if (!a || !b) return 1;
      if (a.some((x) => b.indexOf(x) >= 0)) return 0.1;
      const na = a.map(pyNear), nb = b.map(pyNear);
      return na.some((x) => nb.indexOf(x) >= 0) ? 0.45 : 1;
    }
    const isSyl = (ch) => (ZH ? /[\u3400-\u9fff]/.test(ch) : JA ? /[\u3041-\u3096ー]/.test(ch) : ch >= '가' && ch <= '힣');
    const ZNUM = '零一二三四五六七八九';
    const zhNum = (n, want) => (n === 2 && want.has('两') && !want.has('二') ? '两' : n <= 9 ? ZNUM[n] : n === 10 ? '十' : n < 20 ? '十' + ZNUM[n - 10] : n < 100 ? ZNUM[Math.floor(n / 10)] + '十' + (n % 10 ? ZNUM[n % 10] : '') : '');
    const split = (ch) => { const c = ch.charCodeAt(0) - 0xAC00; return [Math.floor(c / 588), Math.floor((c % 588) / 28), c % 28]; };
    const CGRP = ['ㄱㅋㄲ', 'ㄷㅌㄸ', 'ㅂㅍㅃ', 'ㅈㅊㅉ', 'ㅅㅆ'];
    const choCost = (a, b) => {
      if (a === b) return 0; const x = CHO[a], y = CHO[b];
      if (CGRP.some((g) => g.indexOf(x) >= 0 && g.indexOf(y) >= 0)) return 0.3;
      if ('ㅇㅎ'.indexOf(x) >= 0 && 'ㅇㅎ'.indexOf(y) >= 0) return 0.5;
      if ('ㄴㄹ'.indexOf(x) >= 0 && 'ㄴㄹ'.indexOf(y) >= 0) return 0.6;
      return 1;
    };
    const VNEAR = [['ㅐㅔ', 0.1], ['ㅒㅖ', 0.1], ['ㅚㅙㅞ', 0.1], ['ㅓㅗ', 0.5], ['ㅡㅜ', 0.5], ['ㅓㅡ', 0.5], ['ㅕㅛ', 0.5], ['ㅏㅑ', 0.6], ['ㅓㅕ', 0.6], ['ㅗㅛ', 0.6], ['ㅜㅠ', 0.6], ['ㅢㅣ', 0.4], ['ㅢㅡ', 0.4], ['ㅟㅣ', 0.5], ['ㅘㅏ', 0.5], ['ㅝㅓ', 0.5]];
    const jungCost = (a, b) => { if (a === b) return 0; const x = JUNG[a], y = JUNG[b]; for (const [g, c] of VNEAR) if (g.indexOf(x) >= 0 && g.indexOf(y) >= 0) return c; return 1; };
    const REP = { 'ㄱ': 'ㄱ', 'ㄲ': 'ㄱ', 'ㅋ': 'ㄱ', 'ㄳ': 'ㄱ', 'ㄺ': 'ㄱ', 'ㄴ': 'ㄴ', 'ㄵ': 'ㄴ', 'ㄶ': 'ㄴ', 'ㄷ': 'ㄷ', 'ㅅ': 'ㄷ', 'ㅆ': 'ㄷ', 'ㅈ': 'ㄷ', 'ㅊ': 'ㄷ', 'ㅌ': 'ㄷ', 'ㅎ': 'ㄷ', 'ㄹ': 'ㄹ', 'ㄼ': 'ㄹ', 'ㄽ': 'ㄹ', 'ㄾ': 'ㄹ', 'ㅀ': 'ㄹ', 'ㅁ': 'ㅁ', 'ㄻ': 'ㅁ', 'ㅂ': 'ㅂ', 'ㅍ': 'ㅂ', 'ㅄ': 'ㅂ', 'ㄿ': 'ㅂ', 'ㅇ': 'ㅇ' };
    const jongCost = (a, b) => { if (a === b) return 0; if (!a || !b) return 0.5; return REP[JONG[a]] === REP[JONG[b]] ? 0.1 : 0.7; };      // 받침은 덜 엄격하게
    const sylDist = (p, q) => { if (p === q) return 0; if (ZH) return zhDist(p, q); if (JA) return kanaBase(p) === kanaBase(q) ? 0.35 : 1; const a = split(p), b = split(q); return (choCost(a[0], b[0]) + jungCost(a[1], b[1]) + 0.6 * jongCost(a[2], b[2])) / 2.6; };
    /* 두 글자열의 거리(0 = 같음 … 1 = 전혀 다름): 음절 단위 편집 거리 ÷ 긴 쪽 길이 */
    function dist(a, b) {
      const n = a.length, m = b.length; if (!n || !m) return 1;
      let prev = Array.from({ length: m + 1 }, (_, j) => j);
      for (let i = 1; i <= n; i++) {
        const cur = [i];
        for (let j = 1; j <= m; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + sylDist(a[i - 1], b[j - 1]));
        prev = cur;
      }
      return prev[m] / Math.max(n, m);
    }
    const NATIVE = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'], SINO = ['영', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구', '십'];
    /* 받아쓴 글 → 한글 음절만. 숫자로 적힌 수는 이번 네 단어에 있는 읽기(하나 / 일)로 바꿈 */
    function hangul(text, vocab) {
      if (ZH) { const want = new Set((vocab || []).join('')); let s = String(text || '').normalize('NFKC').replace(/\d+/g, (d) => zhNum(+d, want)); ZH.forEach(([f, r]) => { s = s.split(f).join(r); }); let out = ''; for (const ch of s) if (isSyl(ch)) out += ch; return out; }      // 227단계: 받아쓴 글 → 한자만 (숫자는 한자로)
      if (JA) { let s = String(text || '').normalize('NFKC'); JA.forEach(([f, r]) => { s = s.split(f).join(r); }); s = k2h(s); let out = ''; for (const ch of s) if (isSyl(ch)) out += ch; return out; }      // 170단계
      const want = new Set(vocab || []);
      let s = String(text || '').normalize('NFC').replace(/\d+/g, (d) => {
        const n = +d; if (!(n >= 0 && n <= 10)) return '';
        return want.has(SINO[n]) && !want.has(NATIVE[n]) ? SINO[n] : (NATIVE[n] || SINO[n]);
      });
      let out = ''; for (const ch of s) if (isSyl(ch)) out += ch;
      return out;
    }
    /* 이 단어를 다른 세 단어와 구별하는 데 필요한 앞 음절 수 (첫음절이 같은 단어가 있으면 그만큼 더) */
    function need(word, vocab) {
      for (let k = 1; k < word.length; k++) { const p = word.slice(0, k); if (!vocab.some((v) => v !== word && v.slice(0, k) === p)) return k; }
      return word.length;
    }
    const OK = 0.62, PRE = 0.78, OTHER = 0.7;
    /* 들린 조각 piece가 이번 카드의 단어(target)로 볼 수 있는가 → { kind: 'ok' | 'wrong' | 'unclear', sim, said } */
    function judge(piece, target, vocab) {
      const sims = vocab.map((v) => 1 - dist(v, piece)), ti = vocab.indexOf(target), st = sims[ti];
      let bi = ti; sims.forEach((x, i) => { if (x > sims[bi] + 1e-9) bi = i; });
      const k = need(target, vocab);
      /* 첫머리가 같은 단어가 함께 있으면(볼펜·볼링), 둘을 가르는 음절이 실제로 비슷하게 들려야 함 ('볼'을 두 번 말한 '볼볼'은 볼펜이 아님) */
      const keyOk = k < 2 || (piece.length >= k && sylDist(target[k - 1], piece[k - 1]) <= 0.5);
      if (keyOk && st >= OK && sims[bi] - st < 0.15) return { kind: 'ok', sim: st };              // 조금 다른 받침·모음·된소리는 같은 단어로 봄
      if (keyOk && piece.length < target.length && piece.length >= k && 1 - dist(target.slice(0, piece.length), piece) >= PRE) return { kind: 'ok', sim: 0.6, part: true };      // '볼…'처럼 앞부분만 들림: 다른 단어와 구별될 만큼이면 인정
      if (bi !== ti && sims[bi] >= OTHER) return { kind: 'wrong', sim: sims[bi], said: bi };       // 다른 목표 단어를 말함
      return { kind: 'unclear', sim: Math.max(st, 0) };
    }

    /* ── 받아쓰기 글자 모으기: 글자마다 '처음 화면에 온 시각'을 붙여 둠 (말한 시각이 아니라 도착 시각) ── */
    function stream(vocab) {
      let fin = [], par = [];
      /* 받아쓴 글을 띄어쓰기로 나눈 낱말마다 음절로. 낱말이 이번 네 단어 중 하나와 거의 같으면 lk(잠금): 그 낱말은 쪼개서 다른 카드에 나눠 주지 않음 ('책상'을 '책'+'상'으로 자르지 않게) */
      const syl = (text) => {
        const out = [];
        String(text || '').split(/\s+/).forEach((tok) => {
          const h = [...hangul(tok, vocab)]; if (!h.length) return;
          const w = h.join(''), lk = vocab.some((v) => v.length === w.length && 1 - dist(v, w) >= 0.7);
          h.forEach((ch, i) => out.push({ ch, s: i === 0, e: i === h.length - 1, lk }));
        });
        return out;
      };
      const same = (s) => { let k = 0; while (k < s.length && k < par.length && s[k].ch === par[k].ch) k++; return k; };      // 81단계: 앞에서부터 같은 글자인 만큼만 시각·표시를 이어받음
      return {
        /* 지금 말하는 구절의 임시 받아쓰기: 직전 임시값을 통째로 바꿈. 같은 자리의 글자는 먼저 온 시각을 유지 */
        partial(text, t) { const s = syl(text), k = same(s); par = s.map((x, i) => Object.assign(x, { t: i < k ? Math.min(par[i].t, t) : t, gone: i < k && !!par[i].gone })); },
        /* 확정된 조각: 뒤에 이어 붙임. 시각은 임시값에서 같은 자리에 있던 것을 씀 */
        final(text, t) { const s = syl(text), k = same(s); const add = s.map((x, i) => Object.assign(x, { t: i < k ? Math.min(par[i].t, t) : t, gone: i < k && !!par[i].gone })).filter((x) => !x.gone); fin = fin.concat(add); par = []; },
        all() { return fin.concat(par.filter((x) => !x.gone)); }, settled() { return fin.slice(); }, size() { return fin.length + par.length; },
        /* 버릴 구간(연습·다시 시작한 라운드 앞)의 글자. 아직 확정 전인 임시 글자는 '버림' 표시만 해 둠 → 같은 말이 나중에 확정돼 들어와도 다시 세지 않음 (22단계) */
        drop(t0, t1) { const out = (x) => x.t >= t0 && x.t < t1; fin = fin.filter((x) => !out(x)); par.forEach((x) => { if (out(x)) x.gone = true; }); },
      };
    }

    /* ── 카드 순서에 글자 맞추기 ──
       cards: [{ w: 단어 번호(0~3), t: 그 카드의 박자 시각(초), off?: true = 그때 듣고 있지 않았음 }], 시간 순
       text:  [{ ch, t }] 도착 순,  vocab: 네 단어(한글 음절만)
       → 카드마다 { st: 'ok' | 'wrong' | 'unclear' | 'none' | 'tech', heard, said }
       순서를 지키는 가장 그럴듯한 맞춤(동적 계획법). 글자는 그 카드 박자보다 일찍 도착할 수 없고(EARLY), 너무 늦게 온 것도 그 카드 것이 아님(LATE) */
    const INS = 0.55, MISS = 1.0, EARLY = 0.35, LATE = 6;
    function align(cards, text, vocab, opt) {
      const o = opt || {}, late = o.late == null ? LATE : o.late, early = o.early == null ? EARLY : o.early;
      const N = cards.length, M = text.length, INF = 1e9;
      const f = Array.from({ length: N + 1 }, () => new Float64Array(M + 1).fill(INF)), bk = Array.from({ length: N + 1 }, () => new Array(M + 1).fill(null));
      const maxLen = Math.max(...vocab.map((v) => v.length)) + 1;
      const memo = new Map();
      const J = (c, j, m) => { const key = cards[c].w + ':' + j + ':' + m; let r = memo.get(key); if (!r) { let p = ''; for (let k = 0; k < m; k++) p += text[j + k].ch; r = judge(p, vocab[cards[c].w], vocab); r.heard = p; memo.set(key, r); } return r; };
      f[0][0] = 0;
      for (let c = 0; c <= N; c++) {
        for (let j = 0; j <= M; j++) {
          const cur = f[c][j]; if (cur >= INF) continue;
          if (j < M && cur + INS < f[c][j + 1]) { f[c][j + 1] = cur + INS; bk[c][j + 1] = { c, j, k: 'skip' }; }                     // 어느 카드에도 붙지 않는 글자
          if (c === N) continue;
          const card = cards[c];
          if (card.off) { if (cur < f[c + 1][j]) { f[c + 1][j] = cur; bk[c + 1][j] = { c, j, k: 'tech' }; } continue; }             // 듣고 있지 않던 카드: 채점하지 않음
          if (cur + MISS < f[c + 1][j]) { f[c + 1][j] = cur + MISS; bk[c + 1][j] = { c, j, k: 'none' }; }                          // 이 카드에서는 아무것도 못 들음
          for (let m = 1; m <= maxLen && j + m <= M; m++) {
            if (text[j].t < card.t - (card.early != null ? card.early : early) || text[j].t > card.t + late) break;      // 81단계: 라운드 첫 카드는 Go!가 뜬 때부터
            if (text[j].lk && !text[j].s) break;                                                                          // 잠긴 낱말의 가운데서 시작할 수 없음
            if (text[j + m - 1].lk && !text[j + m - 1].e) continue;                                                       // 잠긴 낱말의 가운데서 끝날 수 없음
            const r = J(c, j, m);
            const lag = Math.min(3, Math.max(0, text[j].t - card.t)) * 0.02;                                                    // 같은 값이면 도착 시각에 더 가까운 카드에
            const cost = lag + (r.kind === 'ok' ? (1 - r.sim) * 0.9 + (r.part ? 0.12 : 0) : r.kind === 'wrong' ? 0.8 + (1 - r.sim) * 0.3 : 0.95 + 0.25 * m);
            if (cur + cost < f[c + 1][j + m]) { f[c + 1][j + m] = cur + cost; bk[c + 1][j + m] = { c, j, k: r.kind, r }; }
          }
        }
      }
      const res = new Array(N); let c = N, j = M;
      while (c > 0 || j > 0) {
        const b = bk[c][j]; if (!b) break;
        if (b.k !== 'skip') res[b.c] = b.k === 'none' ? { st: 'none' } : b.k === 'tech' ? { st: 'tech' } : { st: b.k, heard: b.r.heard, said: b.r.said, part: !!b.r.part };
        c = b.c; j = b.j;
      }
      for (let i = 0; i < N; i++) if (!res[i]) res[i] = { st: cards[i].off ? 'tech' : 'none' };
      return res;
    }
    /* 결과 모으기 */
    function tally(res) { const n = { ok: 0, wrong: 0, unclear: 0, none: 0, tech: 0, wait: 0 }; res.forEach((r) => { n[r.st] = (n[r.st] || 0) + 1; }); return n; }
    /* 라운드 한 판의 코인 판정: 8장 중 6장 이상 맞으면 +1, 다른 단어·알아듣기 어려운 말이 3장 이상이면 −1. 못 들음·미확인은 감점하지 않음 */
    function roundKind(res) { const n = tally(res); if (n.tech > 2 || n.wait) return null; if (n.ok >= 6) return 'right'; if (n.wrong + n.unclear >= 3) return 'wrong'; return null; }
    return { BPM, CARDS, ROUNDS, LEAD, GAP, TEACH, REST, FIXED, layout, pick, hangul, setLang, setPy, dist, need, judge, stream, align, tally, roundKind };
  })();
