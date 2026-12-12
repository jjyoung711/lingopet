  /* ═════════ 게임 한 판의 문제 묶음 (한글·어휘 게임 공통) — 숫자는 여기서만 고치면 됩니다 ═════════
     · 한 판의 문제 수 = 단어 수 + 약 30% (10개 → 13문제, 7개 → 9문제)
     · 모든 단어가 적어도 한 번 나오고, 덤(30%)은 그때그때 무작위로 고른 단어가 한 번 더 (한 단어 최대 3번)
     · 순서도 매번 새로 섞음. 같은 단어가 바로 이어서 나오지는 않게 함
     · 게임에 들어갈 때마다 새로 만듦 (저장하지 않음) → 매번 순서와 단어별 횟수가 다름 */
  const DECK_CONFIG = { extra: 0.3, maxPerWord: 3 };
  const DeckCore = (() => {
    const C = DECK_CONFIG;
    function mix(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    /* 한 판의 문제 수 (단어 n개일 때) */
    const size = (n) => (n < 2 ? n : n + Math.max(1, Math.round(n * C.extra)));
    /* list: 이 게임에서 쓸 단어들 · cap: 한 판에 쓰는 서로 다른 단어 수의 상한 (없으면 전부) */
    function make(list, cap, rnd = Math.random) {
      let base = mix(list.slice(), rnd);
      if (cap && base.length > cap) base = base.slice(0, cap);
      const n = base.length;
      if (n < 2) return base;
      const count = base.map(() => 1);
      for (let e = size(n) - n; e > 0; e--) {
        const open = count.map((c, i) => (c < C.maxPerWord ? i : -1)).filter((i) => i >= 0);
        if (!open.length) break;
        count[open[Math.floor(rnd() * open.length)]]++;
      }
      const idx = [];
      count.forEach((c, i) => { for (let k = 0; k < c; k++) idx.push(i); });
      /* 섞기: 같은 단어가 붙지 않을 때까지 다시 섞음. 끝까지 안 되면 많이 남은 단어부터 번갈아 놓음 */
      const touching = (a) => a.some((x, i) => i > 0 && a[i - 1] === x);
      let ok = false;
      for (let k = 0; k < 40 && !ok; k++) { mix(idx, rnd); ok = !touching(idx); }
      if (!ok) {
        const left = count.slice(); let last = -1; idx.length = 0;
        for (let total = left.reduce((a, b) => a + b, 0); total > 0; total--) {
          let pick = -1;
          mix(left.map((_, i) => i), rnd).forEach((i) => { if (left[i] > 0 && i !== last && (pick < 0 || left[i] > left[pick])) pick = i; });
          if (pick < 0) pick = last;
          idx.push(pick); left[pick]--; last = pick;
        }
      }
      return idx.map((i) => base[i]);
    }
    /* 한글을 자모로 풀어서 (냉장고 → ㄴㅐㅇㅈㅏㅇㄱㅗ) 두 낱말이 얼마나 다른지 셈 (글자 하나 고치기·넣기·빼기 = 1) */
    const jamo = (t) => String(t || '').normalize('NFD');
    function distance(a, b) {
      const x = jamo(a), y = jamo(b);
      let prev = Array.from({ length: y.length + 1 }, (_, j) => j);
      for (let i = 1; i <= x.length; i++) {
        const cur = [i];
        for (let j = 1; j <= y.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
        prev = cur;
      }
      return prev[y.length];
    }
    /* 잘못 입력한 낱말이 어느 단어를 쓰려던 것인지: 가장 비슷한 것 (같으면 앞의 것) */
    function nearest(typed, words) {
      let best = -1, bd = Infinity;
      words.forEach((w, i) => { const d = distance(typed, w); if (d < bd) { bd = d; best = i; } });
      return best;
    }
    return { size, make, distance, nearest };
  })();
