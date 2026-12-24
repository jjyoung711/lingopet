// v7 규칙 빠른 확인: 사람처럼(교체 → 행동 → 고르기) 끝까지, 매 단계 카드 보존 검사
import * as R from '../game/rules.mjs';
const rngOf = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
let games = 0, draws = 0, singles = 0, mulls = 0, maxScore = 0, shelfMin = 9, noMove = 0, turns = 0;
for (const n of [2, 3, 4]) for (let seed = 1; seed <= 60; seed++) {
  const rng = rngOf(seed * 7 + n), seats = Array.from({ length: n }, (_, i) => ({ id: 'u' + i, name: 'P' + i, pet: R.BREEDS[(i + seed) % 22] }));
  const s = R.createMatch({ seats, decks: seats.map((x) => R.freeDeck(x.pet)), pool: R.poolDeck(n, rng), rng, gid: 'g' + seed });
  if (s.phase !== 'mull' || s.shelf.length !== 5 || s.hands.some((h) => h.length !== 3) || s.decks.some((d) => d.length !== 21)) throw new Error('start shape');
  R.audit(s);
  for (let i = 0; i < n; i++) { const ids = i % 2 ? R.mullPick(s, i) : s.hands[i].slice(0, (seed + i) % 4); const before = s.hands[i].slice(), r = R.mulligan(s, i, ids); if (!r.ok) throw new Error('mull ' + r.why); mulls += ids.length;
    if (s.hands[i].length !== 3 || s.decks[i].length !== 21) throw new Error('mull size'); if (ids.some((id) => s.hands[i].includes(id))) throw new Error('returned card came back'); if (s.decks[i].slice(-ids.length).join() !== ids.join() && ids.length) throw new Error('returned cards not at bottom');
    if (R.mulligan(s, i, []).ok) throw new Error('second mulligan allowed'); R.audit(s); void before; }
  if (s.phase !== 'play') throw new Error('not play after mull');
  let guard = 0;
  while (s.phase !== 'over' && guard++ < 400) {
    const seat = R.current(s), mv = R.simpleMove(s, seat, rng, 3);
    if (!mv) { noMove++; throw new Error('no move'); }
    const last = R.turnsDone(s, seat) + 1 === R.TURNS, hb = s.hands[seat].length;
    const r = R.act(s, seat, mv); if (!r.ok) throw new Error('act ' + r.why); turns++; R.audit(s);
    if (s.phase === 'draw') { draws++; if (last) throw new Error('draw on last turn'); const o = s.draw.opts, v = R.viewFor(s, seat), w = R.viewFor(s, (seat + 1) % n);
      if (!v.draw.opts || v.draw.opts.length !== 2 || w.draw.opts !== null) throw new Error('draw privacy');
      if (R.choose(s, (seat + 1) % n, o[0]).ok) throw new Error('other seat chose'); if (R.choose(s, seat, 'zz').ok) throw new Error('bad pick ok'); if (R.act(s, R.current(s), mv).ok) throw new Error('act during draw');
      const pick = o[(seed + guard) % 2], other = o.find((x) => x !== pick), dl = s.decks[seat].length; const c = R.choose(s, seat, pick); if (!c.ok) throw new Error('choose');
      if (!s.hands[seat].includes(pick) || s.decks[seat][s.decks[seat].length - 1] !== other || s.decks[seat].length !== dl - 1) throw new Error('choose result'); if (R.choose(s, seat, pick).ok) throw new Error('double choose'); R.audit(s); }
    else if (!last && s.phase !== 'over' && s.hands[seat].length < R.HAND_MAX && s.decks[seat].length === 0 && hb) singles++;
    if (s.phase !== 'over') shelfMin = Math.min(shelfMin, s.shelf.length);
  }
  if (s.phase !== 'over' || s.turn !== n * R.TURNS) throw new Error('not finished ' + s.turn);
  maxScore = Math.max(maxScore, ...s.result.scores); games++;
}
console.log(JSON.stringify({ games, turns, draws, mulls, maxScore, shelfMin, noMove }));
