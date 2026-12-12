// 링고카드 v5 모의 대전 (실제 rules.mjs): 생각하는 AI(botMove) 대 쉬운 상대(simpleMove) 승률 · 시작 순서 유리함 · 감점·목표 영향
//   node sim_v5.mjs [판수=200] [생각 횟수=6]
const R = await import(process.env.RULES || '../game/rules.mjs');
const rngOf = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const N = +process.argv[2] || 200, K = +process.argv[3] || 6;
const BR = ['maltese', 'pom', 'golden'];
function play(n, seed, think) {      // think = 생각하는 좌석(들) · 나머지는 simpleMove(3)
  const rng = rngOf(seed);
  const seats = Array.from({ length: n }, (_, i) => ({ id: 'u' + i, name: 'P' + i, pet: BR[i % 3], ai: true }));
  const s = R.createMatch({ seats, decks: seats.map((x) => R.freeDeck(x.pet)), pool: R.poolDeck(n, rng), rng, gid: 'sim' });
  let g = 0;
  while (s.phase === 'play' && g++ < 400) {
    const c = R.current(s), mv = think.includes(c) ? R.botMove(s, c, rng, { k: K }) : R.simpleMove(s, c, rng, +process.env.OPPK || 3, !process.env.NAIVE);
    if (!mv || !R.act(s, c, mv).ok) { const o = R.options(s, c); const f = o.melds[0] ? { kind: 'meld', shelf: o.melds[0].shelf, hand: o.melds[0].hand } : o.takes[0] || { kind: 'tidy', hand: [s.hands[c][0]], shelf: s.shelf[0] }; R.act(s, c, f); }
  }
  R.audit(s); return s;
}
for (const n of [2, 3, 4]) {
  let win = 0, games = 0, pts = [], rest = 0, restN = 0, goalHit = 0, goalN = 0, firstWin = 0, neg = 0, tieAll = 0, hist = {};
  const fromT = Date.now();
  for (let g = 0; g < N; g++) {
    const seat = g % n, s = play(n, 1000 * n + g, [seat]), r = s.result;      // 생각하는 쪽을 좌석별로 돌려 가며
    games++; win += r.winners.includes(seat) ? 1 / r.winners.length : 0;
    r.parts.forEach((p, i) => { pts.push(p.total); rest += p.rest || 0; restN++; if (s.goals && s.goals[i]) { goalN++; if (p.goal) goalHit++; } if (p.total < 0) neg++; });
    if (r.winners.includes(s.first)) firstWin += 1 / r.winners.length;
    if (r.winners.length > 1) tieAll++;
    const key = r.parts[seat].rest || 0; hist[key] = (hist[key] || 0) + 1;
  }
  const avg = pts.reduce((a, b) => a + b, 0) / pts.length;
  console.log(`${n}p  생각${K} 승률 ${(100 * win / games).toFixed(0)}% (기준 ${(100 / n).toFixed(0)}%) · 먼저 시작한 쪽 승률 ${(100 * firstWin / games).toFixed(0)}% · 평균 점수 ${avg.toFixed(1)} · 평균 감점 ${(rest / restN).toFixed(2)} · 목표 성공 ${(100 * goalHit / goalN).toFixed(0)}% · 0점 미만 ${(100 * neg / pts.length).toFixed(1)}% · 동점 ${(100 * tieAll / games).toFixed(0)}% · 생각하는 쪽 감점 분포 ${JSON.stringify(hist)} (${((Date.now() - fromT) / 1000).toFixed(0)}s)`);
}
