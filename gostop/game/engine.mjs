// LingoPet 300: 2인 맞고 규칙 엔진 (simulation/rules_ko.md · simulate.py와 같은 판정)
// · 패 = 0~47 (월 = c/4+1, 슬롯 = c%4+1) · 상태는 JSON으로 그대로 저장·전송할 수 있음 (서버에서도 같은 모듈)
// · 연출은 이 모듈이 돌려주는 사건(events) 순서만 따라감. 다음 단계가 규칙상 정해지기 전에는 미리 보여 주지 않음
export const TABLE = ['GRPP', 'ARPP', 'GRPP', 'ARPP', 'ARPP', 'ARPP', 'ARPP', 'GAPP', 'CRPP', 'ARPP', 'GDPP', 'GARD'];
export const CUP = 32, RAIN = 44;
export const BIRDS = [4, 12, 29];
export const RIBBON_SETS = [[1, 5, 9], [13, 17, 25], [21, 33, 37]];
const WEIGHT = { G: 6, C: 5, D: 4, A: 3, R: 2, P: 1 };
export const month = (c) => (c >> 2) + 1;
export const raw = (c) => TABLE[c >> 2][c & 3];
export const kind = (c, cup) => { const k = raw(c); return k === 'C' ? (cup || 'A') : k; };
export const collectible = (c) => WEIGHT[raw(c)] + (BIRDS.includes(c) ? 0.5 : 0);
const maxBy = (arr, f) => { let best = arr[0], bv = f(best); for (let i = 1; i < arr.length; i++) { const v = f(arr[i]); if (v > bv) { best = arr[i]; bv = v; } } return best; };
const counts = (arr) => { const m = {}; for (const c of arr) m[month(c)] = (m[month(c)] || 0) + 1; return m; };

export function score(cards, cup) {
  const t = { G: 0, A: 0, R: 0, P: 0, D: 0 };
  for (const c of cards) t[kind(c, cup)]++;
  const g = t.G, a = t.A, r = t.R, p = t.P + t.D * 2, has = (c) => cards.includes(c);
  const bright = g === 3 ? (has(RAIN) ? 2 : 3) : g === 4 ? 4 : g === 5 ? 15 : 0;
  const bird = BIRDS.every(has) ? 5 : 0;
  const sets = 3 * RIBBON_SETS.filter((s) => s.every(has)).length;
  const base = bright + Math.max(0, a - 4) + bird + Math.max(0, r - 4) + sets + Math.max(0, p - 9);
  return { base, gwang: g, gwang_score: bright, animal: a, ribbon: r, pi: p, godori: bird, ribbon_sets: sets };
}

/* 섞은 48장으로 배분: 선의 상대 5 · 선 5 · 바닥 4 를 두 번 (뒤에서부터 뽑음 = 시뮬레이터와 같음) */
export function deal(cards, starter) {
  const stock = cards.slice(), hands = [[], []], floor = [];
  for (let k = 0; k < 2; k++) {
    for (const p of [1 - starter, starter]) for (let i = 0; i < 5; i++) hands[p].push(stock.pop());
    for (let i = 0; i < 4; i++) floor.push(stock.pop());
  }
  const quad = (g) => Object.values(counts(g)).includes(4);
  const winners = [0, 1].filter((p) => quad(hands[p]));
  if (quad(floor) || winners.length === 2) return { redeal: true };
  return { hands, floor, stock, chongtong: winners.length ? winners[0] : null };
}

export function newGame({ starter = 0, shuffle, names = ['', ''] } = {}) {
  let d, n = 0;
  do { d = deal(shuffle(), starter); n++; } while (d.redeal && n < 200);
  return fromDeal(d, starter, n - 1);
}
export function fromDeal(d, starter, redeals = 0) {
  const s = { v: 1, starter, hands: d.hands, floor: d.floor, stock: d.stock, cap: [[], []], blanks: [0, 0], shown: [[], []], goes: [0, 0], lastGo: [-1, -1],
    stuck: {}, cup: null, turn: starter, phase: 'play', pend: null, seq: 0, turns: 0, redeals, result: null, slots: {} };
  for (const c of s.floor) place(s, c);
  if (d.chongtong != null) { s.phase = 'over'; s.result = { ending: 'chongtong', winner: d.chongtong, score: 5, powers: {} }; }
  return s;
}
/* 바닥 자리: 같은 월은 한 자리에 · 새 월은 비어 있는 자리부터 (재정렬하지 않음) */
function place(s, c) { const m = month(c); if (s.slots[m] == null) { const used = new Set(Object.values(s.slots)); let i = 0; while (used.has(i)) i++; s.slots[m] = i; } }
function unplace(s, m) { if (!s.floor.some((c) => month(c) === m)) delete s.slots[m]; }
const matching = (s, card) => s.floor.filter((c) => month(c) === month(card));
const take = (s, c) => { const i = s.floor.indexOf(c); if (i >= 0) s.floor.splice(i, 1); unplace(s, month(c)); };

/* 지금 플레이어가 할 수 있는 일 (손패마다 짝 · 흔들기 · 폭탄 · 빈패) */
export function options(s, p) {
  if (s.phase !== 'play' || s.turn !== p) return null;
  const hand = s.hands[p], cn = counts(hand);
  const cards = hand.map((c) => {
    const m = matching(s, c), three = cn[month(c)] === 3;
    return { card: c, matches: m, needTarget: m.length === 2, shake: three && m.length === 0 && !s.shown[p].includes(month(c)), bomb: three && m.length === 1 };
  });
  return { cards, blank: s.blanks[p] > 0 };
}

const ev = (s, list, e) => { list.push(Object.assign({ n: ++s.seq }, e)); };
/* 손패 내기: act = { card, target?, shake?, bomb? } 또는 { blank: true } */
export function play(s, p, act) {
  if (s.phase !== 'play' || s.turn !== p) return { ok: false, why: 'turn' };
  const hand = s.hands[p], E = [];
  let played = [], isBomb = false, target = null;
  if (act && act.blank) {
    if (!(s.blanks[p] > 0)) return { ok: false, why: 'blank' };
  } else {
    const card = act && act.card;
    if (!hand.includes(card)) return { ok: false, why: 'card' };
    const m = matching(s, card), cn = counts(hand);
    if (act.bomb) {
      if (!(cn[month(card)] === 3 && m.length === 1)) return { ok: false, why: 'bomb' };
      isBomb = true; played = hand.filter((c) => month(c) === month(card));
    } else {
      played = [card];
      if (m.length === 2) { if (!m.includes(act.target)) return { ok: false, why: 'target', options: m }; target = act.target; }
      if (act.shake) { if (!(cn[month(card)] === 3 && m.length === 0)) return { ok: false, why: 'shake' }; }
    }
  }
  /* 확정 — 여기부터 되돌리지 않음 */
  if (act.blank) { s.blanks[p]--; ev(s, E, { t: 'blank', p }); }
  for (const c of played) hand.splice(hand.indexOf(c), 1);
  if (!isBomb && !act.blank && act.shake) { s.shown[p].push(month(played[0])); ev(s, E, { t: 'shake', p, month: month(played[0]), cards: hand.filter((c) => month(c) === month(played[0])).concat(played) }); }
  const T = { p, claims: [], taken: [], wasNonempty: s.floor.length > 0, last: false, special: [] };
  if (isBomb) {
    const other = matching(s, played[0])[0];
    ev(s, E, { t: 'play', p, cards: played.slice(), onto: other, bomb: true });
    take(s, other); T.taken.push(...played, other);
    s.blanks[p] += 2; s.shown[p].push(month(other)); T.claims.push(1); T.special.push('bomb');
    ev(s, E, { t: 'bomb', p, month: month(other) });
  }
  const draw = s.stock.pop(); T.last = s.stock.length === 0;
  if (!isBomb && played.length) {
    const card = played[0], m = matching(s, card);
    ev(s, E, { t: 'play', p, cards: [card], onto: target != null ? target : m.length === 1 || m.length === 3 ? m[0] : null });
    ev(s, E, { t: 'flip', card: draw });
    if (month(card) === month(draw)) {
      if (m.length === 1) {
        s.floor.push(card, draw); place(s, card); s.stuck[month(card)] = p; ev(s, E, { t: 'ppeok', p, month: month(card), cards: [m[0], card, draw] });
      } else {
        for (const c of m) take(s, c);
        T.taken.push(card, draw, ...m); const sp = m.length ? 'ttadak' : 'jjok'; T.special.push(sp);
        ev(s, E, { t: sp, p, month: month(card) });
        if (!T.last) T.claims.push(1);
      }
      return finishDraw(s, T, E, null);
    }
    if (m.length) stack(s, T, E, card, m, target);
    else { s.floor.push(card); place(s, card); ev(s, E, { t: 'lay', card }); }
  } else {
    ev(s, E, { t: 'flip', card: draw });
  }
  return finishDraw(s, T, E, draw);
}
/* 넷째 패가 묶음을 통째로 가져감 — 플레이 중 생긴 뻑만 피 보너스 (내 뻑 2 · 상대 뻑 1) */
function stack(s, T, E, card, m, target) {
  const chosen = m.length === 3 ? m.slice() : [target != null ? target : maxBy(m, collectible)];
  for (const c of chosen) take(s, c);
  if (m.length === 3) {
    const mo = month(card), owner = s.stuck[mo];
    if (owner != null) { delete s.stuck[mo]; T.claims.push(owner === T.p ? 2 : 1); T.special.push(owner === T.p ? 'selfppeok' : 'takeppeok'); ev(s, E, { t: owner === T.p ? 'selfppeok' : 'takeppeok', p: T.p, month: mo }); }
  }
  T.taken.push(card, ...chosen);
  ev(s, E, { t: 'match', card, with: chosen });
}
function finishDraw(s, T, E, draw) {
  if (draw != null) {
    const m = matching(s, draw);
    if (m.length === 2) { s.phase = 'drawTarget'; s.pend = { T, draw, options: m }; return { ok: true, events: E, need: 'drawTarget', options: m }; }
    if (m.length) stack(s, T, E, draw, m, null);
    else { s.floor.push(draw); place(s, draw); ev(s, E, { t: 'lay', card: draw }); }
  }
  return collect(s, T, E);
}
/* 뒤집은 패가 바닥 두 장과 맞을 때 고름 */
export function chooseDraw(s, p, card) {
  if (s.phase !== 'drawTarget' || s.turn !== p || !s.pend.options.includes(card)) return { ok: false, why: 'choice' };
  const { T, draw } = s.pend, E = []; s.pend = null; s.phase = 'play';
  stack(s, T, E, draw, matching(s, draw), card);
  return collect(s, T, E);
}
function collect(s, T, E) {
  const p = T.p;
  if (T.taken.length) { s.cap[p].push(...T.taken); ev(s, E, { t: 'take', p, cards: T.taken.slice() }); }
  if (T.taken.includes(CUP) && s.cup == null) { s.phase = 'cup'; s.pend = { T }; return { ok: true, events: E, need: 'cup' }; }
  return settleTurn(s, T, E);
}
/* 국진: 처음 먹은 사람이 열끗(A) 또는 쌍피(D) — 한 판 동안 고정 */
export function chooseCup(s, p, mode) {
  if (s.phase !== 'cup' || s.turn !== p || (mode !== 'A' && mode !== 'D')) return { ok: false, why: 'cup' };
  const { T } = s.pend, E = []; s.pend = null; s.phase = 'play'; s.cup = mode;
  ev(s, E, { t: 'cup', p, mode });
  return settleTurn(s, T, E);
}
function settleTurn(s, T, E) {
  const p = T.p;
  if (T.wasNonempty && !s.floor.length && !T.last) { T.claims.push(1); T.special.push('sweep'); ev(s, E, { t: 'sweep', p }); }
  steal(s, p, T.claims.reduce((a, b) => a + b, 0), E);
  s.turns++; s.phase = 'play';
  const sc = score(s.cap[p], s.cup);
  ev(s, E, { t: 'score', p, base: sc.base });
  if (sc.base >= 7 && sc.base > s.lastGo[p]) {
    const future = s.hands[p].length + s.blanks[p];
    if (!future) { stop(s, p, E, true); return { ok: true, events: E }; }
    s.phase = 'gostop'; s.pend = { base: sc.base };
    return { ok: true, events: E, need: 'gostop' };
  }
  return next(s, E);
}
function next(s, E) {
  s.turn = 1 - s.turn;
  if (!s.stock.length) { s.phase = 'over'; s.result = { ending: 'nagari', winner: null, score: 0, powers: {} }; ev(s, E, { t: 'over', ending: 'nagari' }); }
  else ev(s, E, { t: 'turn', p: s.turn });
  return { ok: true, events: E };
}
/* 한 차례에 받을 피를 한 번에: 상대 평피부터 한 장씩, 없으면 쌍피 한 장 통째로 */
function steal(s, p, points, E) {
  const other = s.cap[1 - p];
  while (points > 0) {
    const pay = other.filter((c) => { const k = kind(c, s.cup); return k === 'P' || k === 'D'; });
    if (!pay.length) break;
    const card = pay.reduce((best, c) => ((kind(c, s.cup) === 'D' ? 1 : 0) < (kind(best, s.cup) === 'D' ? 1 : 0) ? c : best), pay[0]);
    other.splice(other.indexOf(card), 1); s.cap[p].push(card);
    ev(s, E, { t: 'steal', from: 1 - p, to: p, card });
    points -= kind(card, s.cup) === 'D' ? 2 : 1;
  }
}
export function goStop(s, p, go) {
  if (s.phase !== 'gostop' || s.turn !== p) return { ok: false, why: 'gostop' };
  const E = [], base = s.pend.base; s.pend = null; s.phase = 'play';
  if (go) { s.goes[p]++; s.lastGo[p] = base; ev(s, E, { t: 'go', p, n: s.goes[p] }); return next(s, E); }
  stop(s, p, E, false); return { ok: true, events: E };
}
export function settlement(s, p) {
  const win = score(s.cap[p], s.cup), lose = score(s.cap[1 - p], s.cup);
  const powers = { shake_bomb: s.shown[p].length, three_plus_go: Math.max(0, s.goes[p] - 2), gwang_bak: +(win.gwang_score > 0 && lose.gwang === 0),
    pi_bak: +(win.pi >= 10 && lose.pi <= 6), seven_animals: +(win.animal >= 7), go_bak: +(s.goes[1 - p] > 0) };
  const pw = Object.values(powers).reduce((a, b) => a + b, 0);
  return { score: (win.base + s.goes[p]) * 2 ** pw, powers, base: win.base };
}
function stop(s, p, E, forced) {
  const st = settlement(s, p);
  s.phase = 'over'; s.result = { ending: 'stop', winner: p, score: st.score, powers: st.powers, base: st.base, forced };
  ev(s, E, { t: 'over', ending: 'stop', winner: p, score: st.score, forced });
}

/* 연습 상대: 자기 손과 공개된 바닥·획득 패만 봄 (시뮬레이터의 정책) */
export function botPlay(s, p, rnd = Math.random) {
  const hand = s.hands[p], cn = counts(hand);
  const bombs = hand.filter((c) => cn[month(c)] === 3 && matching(s, c).length === 1);
  if (bombs.length) return { card: maxBy(bombs, collectible), bomb: true };
  if (s.blanks[p] && (!hand.length || !hand.some((c) => matching(s, c).length))) return { blank: true };
  /* 짝이 없어 버려야 할 때: 공개된 패(내 손·바닥·양쪽이 딴 패)로 같은 달이 아직 안 보인 장수를 세어, 상대가 먹을 수 없는 달(남은 장이 없음)의 패를 먼저 버림 */
  const seen = new Set([...hand, ...s.floor, ...s.cap[0], ...s.cap[1]]);
  const unseen = (c) => { const base = (c >> 2) << 2; let n = 0; for (let k = 0; k < 4; k++) if (!seen.has(base + k)) n++; return n; };
  const pr = (c) => { const m = matching(s, c); return m.length ? 10 + collectible(c) + Math.max(...m.map(collectible)) : -collectible(c) * (unseen(c) ? 1 : 0.35); };
  const best = Math.max(...hand.map(pr)), pool = hand.filter((c) => pr(c) === best), card = pool[Math.floor(rnd() * pool.length)];
  const m = matching(s, card);
  return { card, target: m.length === 2 ? maxBy(m, collectible) : undefined, shake: cn[month(card)] === 3 && !m.length };
}
export const botDraw = (s) => maxBy(s.pend.options, collectible);
export function botCup(s, p) {
  const a = score(s.cap[p], 'A'), d = score(s.cap[p], 'D');
  return a.base > d.base || (a.base === d.base && a.animal >= 4) ? 'A' : 'D';
}
export function botGo(s, p, rnd = Math.random) {
  const me = score(s.cap[p], s.cup).base, op = score(s.cap[1 - p], s.cup).base, left = s.hands[p].length + s.blanks[p];
  return left >= 2 && op < 5 && me < 12 && rnd() < 0.6;
}

/* 확인: 모든 구역을 합치면 늘 서로 다른 48장 */
export function audit(s) {
  const held = s.phase === 'drawTarget' && s.pend ? [...s.pend.T.taken, s.pend.draw] : [];      // 고르는 중: 낸 패·먹을 패·뒤집은 패는 아직 떠 있음
  const all = [...s.hands[0], ...s.hands[1], ...s.floor, ...s.stock, ...s.cap[0], ...s.cap[1], ...held].sort((a, b) => a - b);
  if (all.length !== 48 || all.some((c, i) => c !== i)) throw new Error('card set broken');
  if (s.blanks.some((n) => n < 0)) throw new Error('blanks');
  if (s.phase === 'play' && s.hands[0].length + s.hands[1].length + s.blanks[0] + s.blanks[1] !== s.stock.length) throw new Error('hand/stock');
  return true;
}
/* 한 사람에게 보낼 모습: 상대 손패는 장수만 · 더미는 장수만 */
export function viewFor(s, me) {
  const o = 1 - me;
  return { v: s.v, me, starter: s.starter, hand: s.hands[me].slice(), oppHand: s.hands[o].length, floor: s.floor.slice(), stock: s.stock.length, cap: [s.cap[0].slice(), s.cap[1].slice()],
    blanks: s.blanks.slice(), shown: [s.shown[0].slice(), s.shown[1].slice()], goes: s.goes.slice(), cup: s.cup, turn: s.turn, phase: s.phase, seq: s.seq, slots: Object.assign({}, s.slots),
    stuck: Object.assign({}, s.stuck), pend: s.phase === 'drawTarget' ? Object.assign({ draw: s.pend.draw, held: s.pend.T.taken.slice() }, s.turn === me ? { options: s.pend.options.slice() } : {}) : s.phase === 'gostop' ? { base: s.pend.base } : null,
    result: s.result };
}
