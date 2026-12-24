// 링고카드 v7(20턴) 모의 대전 — 예전 규칙(v6, 14턴)과 같은 방법으로 나란히 재서 비교
//   node sim_v7.mjs [games=300] [v6 규칙 파일 경로]      (v6 파일을 안 주면 v7만)
//   v6 규칙 파일: 서버 함수의 rules6.mjs (하던 v6 판을 끝까지 두게 하려고 서버에 남겨 둔 파일)
import * as R7 from '../game/rules.mjs';
const G = Math.max(20, +process.argv[2] || 300), v6path = process.argv[3];
const R6 = v6path ? await import(new URL(v6path, 'file://' + process.cwd() + '/').href) : null;
const rngOf = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const seatsN = (R, n) => Array.from({ length: n }, (_, i) => ({ id: 'u' + i, name: 'P' + i, pet: R.BREEDS[i] }));
/* 한 판: who(seat) = { move(s, seat, rng), pick?: 'smart'|'random', mull?: 'smart'|'none' } — v6에는 교체·고르기가 없어 move만 씀 */
function game(R, n, seed, who, stat) {
  const rng = rngOf(seed), seats = seatsN(R, n);
  const s = R.createMatch({ seats, decks: seats.map((x) => R.freeDeck(x.pet)), pool: R.poolDeck(n, rng), rng, gid: 'g' + seed });
  if (s.phase === 'mull') for (let i = 0; i < n; i++) R.mulligan(s, i, who(i).mull === 'none' ? [] : R.mullPick(s, i));
  let turns = 0;
  while (s.phase === 'play') {
    const c = R.current(s), mv = who(c).move(s, c, rng);
    if (!mv) { stat.noMove++; break; }
    if (!R.act(s, c, mv).ok) { stat.bad++; break; }
    if (s.phase === 'draw') { const o = s.draw.opts, k = o.map((id) => s.cards[id]), has = (x) => s.hands[c].some((h) => s.cards[h].s === x.s);
      stat.picks++; if (k[0].s !== k[1].s) stat.pickColors++; if (has(k[0]) !== has(k[1])) stat.pickOneFits++; if (has(k[0]) || has(k[1])) stat.pickAnyFits++; if (k[0].s !== k[1].s || k[0].r !== k[1].r) stat.pickDiffer++;
      R.choose(s, c, who(c).pick === 'random' ? o[Math.floor(rng() * 2)] : R.drawPick(s, c, o)); }
    turns++; if (s.phase === 'play' && s.shelf.length < R.SHELF) stat.shelfShort++;
  }
  if (s.phase !== 'over') { stat.unfinished++; return null; }
  R.audit(s);
  stat.games++; stat.turns += turns; stat.deckMin = Math.min(stat.deckMin, ...s.decks.map((d) => d.length)); stat.poolMin = Math.min(stat.poolMin, s.pool.length);
  const sc = s.result.scores; stat.maxScore = Math.max(stat.maxScore, ...sc); stat.minScore = Math.min(stat.minScore, ...sc); stat.scoreSum += sc.reduce((a, b) => a + b, 0); stat.winSum += Math.max(...sc);
  if (s.result.winners.length > 1) stat.ties++;
  stat.melds += s.albums.reduce((a, al) => a + al.length, 0); stat.meldCards += s.albums.reduce((a, al) => a + al.reduce((b, g) => b + g.cards.length, 0), 0);
  stat.left += s.hands.reduce((a, h) => a + h.length, 0);
  return s;
}
const blank = () => ({ games: 0, turns: 0, picks: 0, pickColors: 0, pickOneFits: 0, pickAnyFits: 0, pickDiffer: 0, noMove: 0, bad: 0, unfinished: 0, shelfShort: 0, ties: 0, maxScore: -99, minScore: 99, scoreSum: 0, winSum: 0, deckMin: 99, poolMin: 99, melds: 0, meldCards: 0, left: 0 });
const mk = (R) => ({
  random: { pick: 'random', mull: 'none', move: (s, c, rng) => { const o = R.options(s, c), all = o.melds.map((m) => ({ kind: 'meld', shelf: m.shelf, hand: m.hand.slice() })).concat(o.takes.map((x) => ({ kind: 'take', shelf: x.shelf }))); if (o.tidy) all.push({ kind: 'tidy', hand: [s.hands[c][Math.floor(rng() * s.hands[c].length)]], shelf: s.shelf[Math.floor(rng() * s.shelf.length)] }); return all.length ? all[Math.floor(rng() * all.length)] : null; } },      // 아무 수나 (무작위 기준 상대)
  naive: { move: (s, c, rng) => R.simpleMove(s, c, rng, 2) },      // 바로 붙이기 (기준 상대)
  hoard: { move: (s, c, rng) => R.simpleMove(s, c, rng, 3) },      // 3장 모으기
  bot: { move: (s, c, rng) => R.botMove(s, c, rng, { k: 8 }) },    // 생각하는 AI (게임의 AI 상대)
});
/* A 한 명 대 나머지 B: A의 승률(공동 1위는 나눠 가짐). 자리는 돌아가며 */
function versus(R, n, A, B, games, seed0) {
  const st = blank(); let w = 0; const t0 = Date.now();
  for (let g = 0; g < games; g++) { const me = g % n, s = game(R, n, seed0 * 100000 + g, (i) => (i === me ? A : B), st); if (s && s.result.winners.includes(me)) w += 1 / s.result.winners.length; }
  return { win: +(w / Math.max(1, st.games) * 100).toFixed(1), fair: +(100 / n).toFixed(1), st, ms: Date.now() - t0 };
}
const report = {};
for (const [name, R] of [['v7', R7]].concat(R6 ? [['v6', R6]] : [])) {
  const S = mk(R), out = report[name] = { rules: R.RULES, turns: R.TURNS, deck: R.DECK, shelf: R.SHELF, byPlayers: {} };
  for (const n of [2, 3, 4]) {
    const a = versus(R, n, S.bot, S.naive, G, 11 + n), b = versus(R, n, S.hoard, S.naive, G * 4, 21 + n), c = versus(R, n, S.bot, S.hoard, G, 31 + n), d = versus(R, n, S.bot, S.random, G, 71 + n), e = versus(R, n, S.hoard, S.random, G * 4, 81 + n), all = blank();
    for (let g = 0; g < G * 2; g++) game(R, n, 900000 + n * 10000 + g, () => S.hoard, all);      // 모두 같은 실력: 점수 분포 · 첫 사람 이점은 아래에서
    let first = 0; const f = blank(); for (let g = 0; g < G * 4; g++) { const s = game(R, n, 700000 + n * 10000 + g, () => S.hoard, f); if (s && s.result.winners.includes(s.first)) first += 1 / s.result.winners.length; }
    const row = out.byPlayers[n] = {
      games: { botVsRandom: d.st.games, hoardVsRandom: e.st.games, botVsNaive: a.st.games, hoardVsNaive: b.st.games, botVsHoard: c.st.games, even: all.games },
      strongVsRandomWin: d.win, hoardVsRandomWin: e.win, strongVsBaselineWin: a.win, hoardVsBaselineWin: b.win, botVsHoardWin: c.win, fairShare: a.fair,
      firstSeatWinEven: +(first / Math.max(1, f.games) * 100).toFixed(1),
      tiesPct: +(all.ties / all.games * 100).toFixed(1), tiesVsRandomPct: +(d.st.ties / Math.max(1, d.st.games) * 100).toFixed(1), noMoveTurns: a.st.noMove + b.st.noMove + c.st.noMove + d.st.noMove + e.st.noMove + all.noMove, illegal: a.st.bad + b.st.bad + c.st.bad + d.st.bad + e.st.bad + all.bad, unfinished: a.st.unfinished + b.st.unfinished + c.st.unfinished + d.st.unfinished + e.st.unfinished + all.unfinished,
      shelfShortTurns: a.st.shelfShort + b.st.shelfShort + c.st.shelfShort + d.st.shelfShort + e.st.shelfShort + all.shelfShort, deckMinAtEnd: Math.min(a.st.deckMin, b.st.deckMin, c.st.deckMin, d.st.deckMin, e.st.deckMin, all.deckMin), poolMinAtEnd: Math.min(a.st.poolMin, b.st.poolMin, c.st.poolMin, d.st.poolMin, e.st.poolMin, all.poolMin),
      maxScore: Math.max(a.st.maxScore, b.st.maxScore, c.st.maxScore, d.st.maxScore, e.st.maxScore, all.maxScore), minScore: Math.min(a.st.minScore, b.st.minScore, c.st.minScore, d.st.minScore, e.st.minScore, all.minScore),
      picksPerPlayer: +(all.picks / all.games / n).toFixed(1), pickTwoColorsPct: all.picks ? +(all.pickColors / all.picks * 100).toFixed(1) : null, pickDifferentCardsPct: all.picks ? +(all.pickDiffer / all.picks * 100).toFixed(1) : null, pickOneFitsHandPct: all.picks ? +(all.pickOneFits / all.picks * 100).toFixed(1) : null, pickAnyFitsHandPct: all.picks ? +(all.pickAnyFits / all.picks * 100).toFixed(1) : null,
      avgScoreEven: +(all.scoreSum / all.games / n).toFixed(1), avgWinnerEven: +(all.winSum / all.games).toFixed(1), pointsPerTurnEven: +(all.scoreSum / all.turns).toFixed(2),
      avgMeldSize: +(all.meldCards / Math.max(1, all.melds)).toFixed(2), handLeftPerPlayer: +(all.left / all.games / n).toFixed(2), turnsPerGame: all.turns / all.games,
      clockMaxMin: +((n * R.TURNS * R.TURN_MS + (R.MULL_MS || 0)) / 60000).toFixed(1), clockAt6sMin: +((n * R.TURNS * 6000 + (R.MULL_MS ? 8000 : 0)) / 60000).toFixed(1), botMsPerGame: Math.round(a.ms / Math.max(1, a.st.games)),
    };
    console.log(name, n + 'p', JSON.stringify(row));
  }
}
/* v7에서 새 선택(시작 교체 · 2장 중 1장)이 실력에 주는 영향: 같은 수를 두되 한쪽만 잘 고름 */
{ const S = mk(R7), smart = S.hoard, out = report.v7.choices = {};
  for (const n of [2, 3, 4]) {
    const a = versus(R7, n, smart, Object.assign({}, S.hoard, { pick: 'random' }), G * 4, 41 + n), b = versus(R7, n, smart, Object.assign({}, S.hoard, { mull: 'none' }), G * 4, 51 + n), c = versus(R7, n, smart, Object.assign({}, S.hoard, { pick: 'random', mull: 'none' }), G * 4, 61 + n);
    out[n] = { games: a.st.games, smartPickVsRandomPickWin: a.win, smartMullVsNoMullWin: b.win, bothVsNeitherWin: c.win, fairShare: a.fair };
    console.log('v7 choices', n + 'p', JSON.stringify(out[n]));
  }
}
console.log('REPORT ' + JSON.stringify(report));
