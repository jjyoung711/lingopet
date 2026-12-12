// 링고카드 규칙 설계 2 — "모아서 한 번에 붙이기" 계열 후보를 모의 대전으로 비교
//   턴마다 하나: 가져오기(진열대 → 손패) · 붙이기(같은 장면 여러 장을 한 번에) · 정리(손패 1 + 진열대 1 버림). 턴 끝에 내 덱에서 1장.
//   · naive = 붙일 수 있으면 바로 붙임 (생각 없이) · hoard(k) = k장이 모일 때까지 참음 · mc = 가려진 카드를 가정해 끝까지 두어 보고 고름
//   node design_sim2.mjs [판수] [mc 횟수]
const rngOf = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const SC = (c) => (c / 3) | 0, ST = (c) => (c % 3) + 1;
const DECK = []; for (let s = 0; s < 4; s++) for (const r of [1, 2, 2, 3]) DECK.push(s * 3 + r - 1);
const shuffle = (a, rng) => { for (let i = a.length - 1; i > 0; i--) { const j = (rng() * (i + 1)) | 0; const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
const D = { hand: 3, hmax: 6, shelf: 4, turns: 8, table: [0, 0, 1, 3, 6, 10, 15, 21], anchor: 1, king: 3, kingTie: 0, kingBy: 'stars', complete: 3, star4: 0, left: 0, tidy: 1 };

export function newGame(n, P0, rng) {
  const P = Object.assign({}, D, P0);
  const decks = Array.from({ length: n }, () => shuffle(DECK.slice(), rng));
  const sets = P.sets || (n <= 3 ? 2 : 3); let pl = []; for (let i = 0; i < sets; i++) pl = pl.concat(DECK);      // 공용 덱: 2·3인 2세트(32장) · 4인 3세트(48장) — 끝까지 진열대 4장이 유지됨
  const pool = shuffle(pl, rng);
  const hands = decks.map((d) => d.splice(0, P.hand));
  const shelf = pool.splice(0, P.shelf);
  return { P, n, decks, hands, pool, shelf, known: Array.from({ length: n }, () => []), al: Array.from({ length: n }, () => []), pts: Array(n).fill(0), left: Array(n).fill(P.turns), cur: (rng() * n) | 0, over: false };
}
const clone = (s) => ({ P: s.P, n: s.n, decks: s.decks.map((d) => d.slice()), hands: s.hands.map((d) => d.slice()), pool: s.pool.slice(), shelf: s.shelf.slice(), known: s.known.map((d) => d.slice()), al: s.al.map((a) => a.map((m) => m.slice())), pts: s.pts.slice(), left: s.left.slice(), cur: s.cur, over: s.over });
/* 앨범 = 묶음들 (카드 코드 배열) */
export function meldPoints(P, cards) { let v = P.table[Math.min(cards.length, P.table.length - 1)]; if (P.star4 && cards.length === 2 && ST(cards[0]) + ST(cards[1]) === 4) v += P.star4; return v; }
export function finalScores(s) {
  const P = s.P, out = s.pts.slice();
  const cnt = s.al.map((al) => { const c = [0, 0, 0, 0], st = [0, 0, 0, 0]; for (const m of al) for (const x of m) { c[SC(x)]++; st[SC(x)] += ST(x); } return { c, st }; });
  for (let i = 0; i < s.n; i++) { if (P.complete && cnt[i].c.every((x) => x > 0)) out[i] += P.complete; if (P.left) out[i] -= P.left * s.hands[i].length; }
  if (P.king) for (let sc = 0; sc < 4; sc++) {
    const v = cnt.map((x) => (P.kingBy === 'stars' ? x.st[sc] : x.c[sc])), top = Math.max(...v); if (top <= 0) continue;
    const who = v.map((x, i) => (x === top ? i : -1)).filter((i) => i >= 0);
    if (who.length === 1) out[who[0]] += P.king; else if (P.kingTie) for (const i of who) out[i] += P.kingTie;
  }
  return out;
}
export function moves(s) {
  const P = s.P, seat = s.cur, hand = s.hands[seat], out = [];
  const by = [[], [], [], []]; hand.forEach((c, i) => by[SC(c)].push(i));
  if (P.anchor) {
    for (let t = 0; t < s.shelf.length; t++) { const g = by[SC(s.shelf[t])]; if (!g.length) continue; out.push({ k: 'M', t, hs: g.slice() }); if (g.length > 1 && P.partial) for (const h of g) out.push({ k: 'M', t, hs: [h] }); }
  } else for (let sc = 0; sc < 4; sc++) if (by[sc].length >= 2) out.push({ k: 'M', t: -1, hs: by[sc].slice() });
  if (hand.length < P.hmax) for (let t = 0; t < s.shelf.length; t++) out.push({ k: 'T', t });
  if (P.tidy && hand.length) for (let h = 0; h < hand.length; h++) for (let t = 0; t < s.shelf.length; t++) out.push({ k: 'X', h, t });
  if (!out.length) out.push({ k: 'P' });
  return out;
}
const unknow = (s, seat, c) => { const i = s.known[seat].indexOf(c); if (i >= 0) s.known[seat].splice(i, 1); };
export function apply(s, m) {
  const P = s.P, seat = s.cur, hand = s.hands[seat];
  if (m.k === 'T') { const c = s.shelf.splice(m.t, 1)[0]; hand.push(c); s.known[seat].push(c); }
  else if (m.k === 'M') {
    const cards = m.hs.map((h) => hand[h]); for (const c of cards) unknow(s, seat, c);
    m.hs.slice().sort((a, b) => b - a).forEach((h) => hand.splice(h, 1));
    if (m.t >= 0) cards.push(s.shelf.splice(m.t, 1)[0]);
    s.al[seat].push(cards); s.pts[seat] += meldPoints(P, cards);
  } else if (m.k === 'X') { unknow(s, seat, hand[m.h]); hand.splice(m.h, 1); s.shelf.splice(m.t, 1); }
  while (s.shelf.length < P.shelf && s.pool.length) s.shelf.push(s.pool.shift());
  if (hand.length < P.hmax && s.decks[seat].length) hand.push(s.decks[seat].shift());
  s.left[seat]--;
  let k = 0; do { s.cur = (s.cur + 1) % s.n; k++; } while (s.left[s.cur] <= 0 && k <= s.n);
  if (s.left.every((x) => x <= 0)) s.over = true;
}
const size = (s, m) => m.hs.length + (m.t >= 0 ? 1 : 0);
const pick = (L, rng) => L[(rng() * L.length) | 0];
function takeFor(s, ms, rng) {      // 손패에 가장 많은 장면과 같은 진열대 카드를 가져옴 (없으면 별 높은 것)
  const hand = s.hands[s.cur], cnt = [0, 0, 0, 0]; hand.forEach((c) => cnt[SC(c)]++);
  const T = ms.filter((m) => m.k === 'T'); if (!T.length) return null;
  let best = -1, L = [];
  for (const m of T) { const c = s.shelf[m.t], v = cnt[SC(c)] * 10 + ST(c); if (v > best) { best = v; L = [m]; } else if (v === best) L.push(m); }
  return pick(L, rng);
}
export const randomBot = (s, rng) => pick(moves(s), rng);
/* 생각 없이: 붙일 수 있으면 가장 큰 묶음을 바로 · 아니면 맞는 카드 가져오기 */
export const naive = (s, rng) => {
  const ms = moves(s), M = ms.filter((m) => m.k === 'M');
  if (M.length) { const top = Math.max(...M.map((m) => meldPoints(s.P, m.hs.map((h) => s.hands[s.cur][h]).concat(m.t >= 0 ? [s.shelf[m.t]] : [])))); return pick(M.filter((m) => meldPoints(s.P, m.hs.map((h) => s.hands[s.cur][h]).concat(m.t >= 0 ? [s.shelf[m.t]] : [])) === top), rng); }
  return takeFor(s, ms, rng) || pick(ms, rng);
};
/* k장이 될 때까지 모음 (끝이 가까우면 있는 대로 붙임) */
export const hoard = (k) => (s, rng) => {
  const ms = moves(s), M = ms.filter((m) => m.k === 'M'), seat = s.cur, late = s.left[seat] <= 2;
  const big = M.filter((m) => size(s, m) >= k);
  if (big.length) return big.sort((a, b) => size(s, b) - size(s, a))[0];
  if (late && M.length) return M.sort((a, b) => size(s, b) - size(s, a))[0];
  return takeFor(s, ms, rng) || (M.length ? M.sort((a, b) => size(s, b) - size(s, a))[0] : pick(ms, rng));
};
function determinize(s, me, rng) {
  const d = clone(s);
  shuffle(d.pool, rng); shuffle(d.decks[me], rng);
  for (let i = 0; i < d.n; i++) if (i !== me) {
    const kn = d.known[i].slice(), rest = d.hands[i].slice();
    for (const c of kn) { const j = rest.indexOf(c); if (j >= 0) rest.splice(j, 1); }
    const all = shuffle(rest.concat(d.decks[i]), rng), k = rest.length;
    d.hands[i] = kn.concat(all.slice(0, k)); d.decks[i] = all.slice(k);
  }
  return d;
}
const value = (sc, me) => { const top = Math.max(...sc), w = sc.filter((x) => x === top).length; const rest = Math.max(...sc.filter((_, i) => i !== me)); return (sc[me] === top ? 1 / w : 0) + 0.02 * (sc[me] - rest); };
export const mcBot = (K = 16, policy = naive) => (s, rng) => {
  const me = s.cur; let ms = moves(s); if (ms.length === 1) return ms[0];
  const X = ms.filter((m) => m.k === 'X'); if (X.length > 6) { const keep = new Set(shuffle(X.slice(), rng).slice(0, 6)); ms = ms.filter((m) => m.k !== 'X' || keep.has(m)); }      // 정리 수는 몇 개만 살펴봄
  const tot = ms.map(() => 0);
  for (let k = 0; k < K; k++) {
    const d0 = determinize(s, me, rng);
    for (let i = 0; i < ms.length; i++) { const d = clone(d0); apply(d, ms[i]); while (!d.over) apply(d, policy(d, rng)); tot[i] += value(finalScores(d), me); }
  }
  let b = 0; for (let i = 1; i < ms.length; i++) if (tot[i] > tot[b]) b = i;
  return ms[b];
};
export function duel(n, P, A, B, G, seed) {
  const rng = rngOf(seed); let win = 0, sa = 0, sb = 0, ties = 0; const st = { turns: 0, M: 0, T: 0, X: 0, P: 0, sizes: [0, 0, 0, 0, 0, 0, 0, 0], first: 0 };
  for (let g = 0; g < G; g++) {
    const s = newGame(n, P, rng), bots = [A].concat(Array(n - 1).fill(B)); const start = s.cur;
    while (!s.over) { const m = bots[s.cur](s, rng); if (s.cur === 0) { st.turns++; st[m.k]++; if (m.k === 'M') st.sizes[size(s, m)]++; } apply(s, m); }
    const sc = finalScores(s), top = Math.max(...sc), w = sc.filter((x) => x === top).length;
    if (sc[0] === top) { win += 1 / w; if (w > 1) ties++; }
    sa += sc[0]; sb += sc.slice(1).reduce((a, b) => a + b, 0) / (n - 1);
    if (sc[start] === top) st.first += 1 / w;
  }
  return { win: +(win / G * 100).toFixed(1), a: +(sa / G).toFixed(1), b: +(sb / G).toFixed(1), tie: +(ties / G * 100).toFixed(1), meld: +(st.M / st.turns * 100).toFixed(0), take: +(st.T / st.turns * 100).toFixed(0), tidy: +(st.X / st.turns * 100).toFixed(0), sizes: st.sizes.slice(2, 6).join('/'), first: +(st.first / G * 100).toFixed(1) };
}
if (process.argv[1] && process.argv[1].endsWith('design_sim2.mjs')) {
  const G = Number(process.argv[2] || 300), K = Number(process.argv[3] || 12);
  const V = {
    'J1 진열대 짝(앵커) · 별 왕 +3 · 완성 +3 · 8턴': {},
    'J2 손패만 붙이기 · 별 왕 +3 · 완성 +3 · 8턴': { anchor: 0 },
    'J3 앵커 · 왕 없음 · 완성 +3': { king: 0 },
    'J4 앵커 · 별 왕 +3 · 완성 없음': { complete: 0 },
    'J5 앵커 · 점수표 1·2·4·7': { table: [0, 0, 1, 2, 4, 7, 11, 16] },
    'J6 앵커 · 6턴': { turns: 6 },
    'J7 앵커 · 별 합 4 짝 +1': { star4: 1, partial: 1 },
  };
  console.log(`2인 · ${G}판`);
  for (const [name, P] of Object.entries(V)) {
    const a = duel(2, P, mcBot(K), naive, G, 21), b = duel(2, P, hoard(3), naive, 2000, 22), c = duel(2, P, hoard(4), naive, 2000, 23), d = duel(2, P, mcBot(K, hoard(3)), hoard(3), G, 24), e = duel(2, P, naive, randomBot, 1000, 25);
    console.log(name.padEnd(36), `생각>바로붙이기 ${a.win}% (${a.a}:${a.b}, 붙${a.meld}/가${a.take}/정${a.tidy}%, 크기2/3/4/5=${a.sizes}) · 3장모으기>바로 ${b.win}% · 4장모으기>바로 ${c.win}% · 생각>3장모으기 ${d.win}% · 바로>아무렇게 ${e.win}% · 동점 ${a.tie}%`);
  }
}
