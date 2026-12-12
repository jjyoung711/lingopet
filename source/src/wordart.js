  /* 단어 그림: 새 그림이 있는 단어는 art를 'wa:<id>'로 바꿈. 모든 화면이 artHTML(w.art)로 그리므로 여기 한 곳에서 바뀜.
     그림은 <svg> 안의 <image>라서 기존 그림(svg)에 걸린 크기·애니메이션 규칙을 그대로 받음.
     mode 'il' = 어휘 앱 그림판(4:3, 160×120, 둘레 여백) / 'sq' = 한글 앱 그림판(정사각형 100×100, 가득) */
  const WordArt = (() => {
    const idOf = (w) => WORDART_WORDS[w.ko + '|' + w.en] || (w.ko === '차' ? WORDART_WORDS['차|' + w.en] : WORDART_WORDS[w.ko]) || null;      // 160단계: '한국어|뜻' 먼저 (같은 꼴 다른 뜻 구별)
    function svg(id, mode) {
      const [SW, SH, sx, sy, w, h] = WORDART_RECT[id], il = mode === 'il';
      const VW = il ? 160 : 100, VH = il ? 120 : 100, BW = il ? 148 : 100, BH = il ? 114 : 100;
      const k = Math.min(BW / w, BH / h), iw = +(w * k).toFixed(2), ih = +(h * k).toFixed(2);
      /* 묶음 시트(wordart/bNN.webp)에서 이 그림 칸만 보이게: 안쪽 svg의 viewBox가 칸을 잘라 냄 */
      return `<svg xmlns="http://www.w3.org/2000/svg" class="${il ? 'il ' : ''}wa" viewBox="0 0 ${VW} ${VH}" aria-hidden="true"><svg x="${+((VW - iw) / 2).toFixed(2)}" y="${+((VH - ih) / 2).toFixed(2)}" width="${iw}" height="${ih}" viewBox="${sx} ${sy} ${w} ${h}"><image href="wordart/${id.split('-')[0]}.webp" width="${SW}" height="${SH}"/></svg></svg>`;
    }
    function apply(lists, art, mode) {
      let n = 0;
      lists.forEach((ws) => (ws || []).forEach((w) => {
        if (!w || !w.ko) return;
        const id = idOf(w); if (!id || !WORDART_RECT[id]) return;
        const k = 'wa:' + id + (mode === 'il' ? '' : ':sq');
        if (!art[k]) art[k] = svg(id, mode);
        w.art = k; n++;
      }));
      return n;
    }
    /* 미리 받아 두기(리듬 게임처럼 박자에 맞춰 바로 보여야 할 때) */
    const seen = new Set();
    function preload(ws) {
      (ws || []).forEach((w) => { const m = w && /^wa:(b\d+)-\d/.exec(String(w.art || '')); if (!m || seen.has(m[1])) return; seen.add(m[1]); const im = new Image(); im.decoding = 'async'; im.src = `wordart/${m[1]}.webp`; });
    }
    return { apply, preload, idOf };
  })();
  window.WordArt = WordArt;
  window.__wordArt = { vocab: WordArt.apply(TOPICS.map((t) => t.words), ART, 'il'), topics: () => TOPICS, rect: WORDART_RECT,      // 확인용: 바꾼 단어 수 · 단원 · 그림 칸
    rec: (ko) => !!(typeof WORD_REC !== 'undefined' && WORD_REC[ko]), basic: () => (typeof BASIC_EXP !== 'undefined' ? BASIC_EXP : null) };
