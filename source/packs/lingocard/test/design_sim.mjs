// 링고카드 규칙 설계용 모의 대전 — 규칙 후보마다 "생각하는 쪽이 얼마나 더 이기는가"를 잼
//   node design_sim.mjs            (후보 전체 · 2인)
//   · greedy = 지금 점수가 가장 큰 수 (생각 없이 큰 숫자 누르기) · mc = 가려진 카드를 여러 번 가정해 끝까지 두어 보고 고름 (깊이 생각하는 사람의 상한)
//   · 카드 = 장면(0~3)*3 + (별-1) · 덱 구성은 실제 게임과 같음 (장면마다 1성 1 · 2성 2 · 3성 1)
const rngOf = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const SC = (c) => (c / 3) | 0, ST = (c) => (c % 3) + 1;
const DECK = []; for (let s = 0; s < 4; s++) for (const r of [1, 2, 2, 3]) DECK.push(s * 3 + r - 1);
const shuffle = (a, rng) => { for (let i = a.length - 1; i > 0; i--) { const j = (rng() * (i + 1)) | 0; const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

export function newGame(n, P, rng) {
  const decks = Array.from({ length: n }, () => shuffle(DECK.slice(), rng));
  const pool = shuffle(n === 2 && !P.bigPool ? DECK.slice() : DECK.concat(DECK), rng);
  const hands = decks.map((d) => d.splice(0, P.hand || 3));
  const shelf = pool.splice(0, P.shelf || 4);
  return { n, decks, hands, pool, shelf, al: Array.from({ length: n }, () => []), imm: Array(n).fill(0), left: Array(n).fill(P.turns || 6), cur: (rng() * n) | 0, over: false, held: Array(n).fill(-1) };
}
const clone = (s) => ({ n: s.n, decks: s.decks.map((d) => d.slice()), hands: s.hands.map((d) => d.slice()), pool: s.pool.slice(), shelf: s.shelf.slice(), al: s.al.map((a) => a.slice()), imm: s.imm.slice(), left: s.left.slice(), cur: s.cur, over: s.over, held: s.held.slice() });
/* 앨범 항목 = 장면*8 + 별합4(4) + 3성 포함(2) + 쌍둥이(1) */
const counts = (al) => { const c = [0, 0, 0, 0]; for (const e of al) c[e >> 3]++; return c; };
export function immediate(s, seat, P, h, t) {      // 짝을 붙이는 순간 얻는 점수
  const a = s.hands[seat][h], b = s.shelf[t];
  let v = P.pair == null ? 1 : P.pair;
  if (ST(a) + ST(b) === 4) v += P.star4 == null ? 1 : P.star4;
  if (P.first && !s.al[seat].some((e) => (e >> 3) === SC(a))) v += 1;
  if (P.starPts) v += ST(b) - 1;      // 진열대 카드의 별만큼 (1성 0 · 2성 1 · 3성 2)
  return v;
}
export function finalScores(s, P) {
  const C = s.al.map(counts), out = s.imm.slice();
  for (let i = 0; i < s.n; i++) {
    if (P.complete && C[i].every((x) => x > 0)) out[i] += P.complete;
    if (P.convex) for (const x of C[i]) out[i] += P.convex[Math.min(x, P.convex.length - 1)];
    if (P.sets) out[i] += P.sets * Math.min(...C[i]);      // 네 장면 한 벌마다
  }
  if (P.major) for (let sc = 0; sc < 4; sc++) {
    const top = Math.max(...C.map((c) => c[sc])); if (top < (P.majorMin || 1)) continue;
    const who = C.map((c, i) => (c[sc] === top ? i : -1)).filter((i) => i >= 0);
    if (who.length === 1) out[who[0]] += P.major; else if (P.majorTie) for (const i of who) out[i] += P.majorTie;
  }
  return out;
}
export function moves(s, P) {
  const seat = s.cur, hand = s.hands[seat], out = [];
  for (let h = 0; h < hand.length; h++) for (let t = 0; t < s.shelf.length; t++) if (SC(hand[h]) === SC(s.shelf[t])) out.push({ k: 0, h, t, v: immediate(s, seat, P, h, t) });
  if (P.tidy !== 'none' || !out.length) for (let h = 0; h < hand.length; h++) { if (P.tidy === 'any') for (let t = 0; t < s.shelf.length; t++) out.push({ k: 1, h, t, v: 0 }); else out.push({ k: 1, h, t: 0, v: 0 }); }
  if (P.swap) for (let h = 0; h < hand.length; h++) for (let t = 0; t < s.shelf.length; t++) if (hand[h] !== s.shelf[t]) out.push({ k: 2, h, t, v: 0 });      // 바꾸기: 손패 ↔ 진열대 (0점)
  return out;
}
export function apply(s, P, m) {
  const seat = s.cur, hand = s.hands[seat];
  const a = hand[m.h], b = s.shelf[m.t];
  if (m.k === 2) { hand[m.h] = b; s.shelf[m.t] = a; }
  else {
    hand.splice(m.h, 1); s.shelf.splice(m.t, 1);
    if (m.k === 0) { s.al[seat].push(SC(a) * 8 + (ST(a) + ST(b) === 4 ? 4 : 0) + (ST(a) === 3 || ST(b) === 3 ? 2 : 0) + (a === b ? 1 : 0)); s.imm[seat] += m.v; }
    if (s.pool.length) s.shelf.push(s.pool.shift());
    if (s.decks[seat].length) hand.push(s.decks[seat].shift());
  }
  s.left[seat]--;
  const chain = P.chain && m.k === 0 && ST(a) + ST(b) === 4 && s.left[seat] > 0;      // 별 합 4면 이어서 한 번 더 (자기 턴을 당겨 씀)
  if (!chain) { let k = 0; do { s.cur = (s.cur + 1) % s.n; k++; } while (s.left[s.cur] <= 0 && k <= s.n); }
  if (s.left.every((x) => x <= 0)) s.over = true;
}
/* ── 두는 방식 ── */
export const randomBot = (s, P, rng) => { const ms = moves(s, P), pr = ms.filter((m) => m.k === 0), L = pr.length ? pr : ms.filter((m) => m.k === 1); return L[(rng() * L.length) | 0]; };
export const greedy = (s, P, rng) => {
  const ms = moves(s, P), pr = ms.filter((m) => m.k === 0);
  if (!pr.length) { const L = ms.filter((m) => m.k === 1); return L[(rng() * L.length) | 0]; }
  const top = Math.max(...pr.map((m) => m.v)), L = pr.filter((m) => m.v === top); return L[(rng() * L.length) | 0];
};
function determinize(s, me, rng) {      // 내가 모르는 것(남의 손패·모든 덱 순서·공용 덱 순서)을 가능한 한 가지로 정함
  const d = clone(s);
  shuffle(d.pool, rng); shuffle(d.decks[me], rng);
  for (let i = 0; i < d.n; i++) if (i !== me) { const all = shuffle(d.hands[i].concat(d.decks[i]), rng), k = d.hands[i].length; d.hands[i] = all.slice(0, k); d.decks[i] = all.slice(k); }
  return d;
}
const value = (sc, me) => { const top = Math.max(...sc), w = sc.filter((x) => x === top).length; const rest = Math.max(...sc.filter((_, i) => i !== me)); return (sc[me] === top ? 1 / w : 0) + 0.02 * (sc[me] - rest); };
export const mcBot = (K = 24, policy = greedy) => (s, P, rng) => {
  const me = s.cur, ms = moves(s, P); if (ms.length === 1) return ms[0];
  const tot = ms.map(() => 0);
  for (let k = 0; k < K; k++) {
    const d0 = determinize(s, me, rng);
    for (let i = 0; i < ms.length; i++) {
      const d = clone(d0); apply(d, P, ms[i]);
      while (!d.over) apply(d, P, policy(d, P, rng));
      tot[i] += value(finalScores(d, P), me);
    }
  }
  let b = 0; for (let i = 1; i < ms.length; i++) if (tot[i] > tot[b]) b = i;
  return ms[b];
};
export function play(n, P, bots, rng, stat) {
  const s = newGame(n, P, rng);
  while (!s.over) {
    const seat = s.cur, m = bots[seat](s, P, rng);
    if (stat) { stat.turns++; if (m.k === 1) stat.tidy++; if (m.k === 2) stat.swap++; if (stat.cmp) { const g = greedy(s, P, rng); const ms = moves(s, P).filter((x) => x.k === 0); if (seat === 0) { stat.mine++; if (m.k !== 0 || !ms.length || m.v < Math.max(...ms.map((x) => x.v))) stat.diff++; } } }
    apply(s, P, m);
  }
  return finalScores(s, P);
}
export function duel(n, P, A, B, G, seed, cmp = true) {      // A 한 명 대 B 나머지 — 자리를 돌려 가며
  const rng = rngOf(seed), stat = { turns: 0, tidy: 0, swap: 0, mine: 0, diff: 0, cmp };
  let win = 0, sa = 0, sb = 0, ties = 0;
  for (let g = 0; g < G; g++) {
    const seatA = g % n, bots = Array.from({ length: n }, (_, i) => (i === seatA ? A : B));
    // stat은 0번 자리 기준이라 A를 0번에 두고 시작 자리만 무작위(newGame이 정함)
    const b2 = [A].concat(Array(n - 1).fill(B));
    const sc = play(n, P, b2, rng, stat);
    const top = Math.max(...sc), w = sc.filter((x) => x === top).length;
    if (sc[0] === top) { win += 1 / w; if (w > 1) ties++; }
    sa += sc[0]; sb += sc.slice(1).reduce((a, b) => a + b, 0) / (n - 1);
  }
  return { win: +(win / G * 100).toFixed(1), a: +(sa / G).toFixed(2), b: +(sb / G).toFixed(2), tie: +(ties / G * 100).toFixed(1), tidy: +(stat.tidy / stat.turns * 100).toFixed(1), swap: +(stat.swap / stat.turns * 100).toFixed(1), think: +(stat.diff / Math.max(1, stat.mine) * 100).toFixed(1) };
}

if (process.argv[1] && process.argv[1].endsWith('design_sim.mjs')) {
  const V = {
    'V0 지금(첫 장면+1 · 맨 왼쪽 정리)': { first: 1, tidy: 'left' },
    'V1 지금 + 정리 카드 고르기': { first: 1, tidy: 'any' },
    'V2 장면 1등 +3(동점 +1) · 네 장면 +2': { major: 3, majorTie: 1, complete: 2, tidy: 'any' },
    'V3 장면 1등 +3(동점 0) · 네 장면 +3': { major: 3, majorTie: 0, complete: 3, tidy: 'any' },
    'V4 V2 + 바꾸기': { major: 3, majorTie: 1, complete: 2, tidy: 'any', swap: 1 },
    'V5 같은 장면 쌓기(1·3·6) · 네 장면 +3': { pair: 0, convex: [0, 1, 3, 6, 10, 15, 21], complete: 3, tidy: 'any' },
    'V6 V2 + 별 합 4면 한 번 더': { major: 3, majorTie: 1, complete: 2, tidy: 'any', chain: 1 },
    'V7 장면 1등 +4(동점 +1) · 한 벌마다 +2': { major: 4, majorTie: 1, sets: 2, tidy: 'any' },
    'V8 V2 · 8턴': { major: 3, majorTie: 1, complete: 2, tidy: 'any', turns: 8 },
  };
  const G = Number(process.argv[2] || 600), K = Number(process.argv[3] || 16);
  console.log(`2인 · ${G}판 · 생각(mc ${K}) 대 큰 숫자 누르기(greedy)`);
  for (const [name, P] of Object.entries(V)) {
    const r = duel(2, P, mcBot(K), greedy, G, 11);
    const g = duel(2, P, greedy, randomBot, 3000, 12, false);
    console.log(name.padEnd(34), `생각 승률 ${r.win}% (평균 ${r.a} : ${r.b}) · 다르게 둔 턴 ${r.think}% · 정리 ${r.tidy}% · 바꾸기 ${r.swap}% · 동점 ${r.tie}% | greedy>random ${g.win}%`);
  }
}
