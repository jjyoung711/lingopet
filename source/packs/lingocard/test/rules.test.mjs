// 링고카드 규칙 v3 시험 — node rules.test.mjs
import * as R from '../game/rules.mjs';
let pass = 0, failN = 0;
const ok = (c, name, extra) => { if (c) pass++; else { failN++; console.log('FAIL', name, extra === undefined ? '' : JSON.stringify(extra)); } };
const rngOf = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const C = (s, r, b = 'maltese') => ({ s, r, m: R.FREE[s][r === 1 ? 0 : r === 2 ? 1 : 3], b, st: 'adult' });
const seatsN = (n) => Array.from({ length: n }, (_, i) => ({ id: 'u' + i, name: 'P' + i, pet: R.BREEDS[i] }));
const newGame = (n, seed) => { const rng = rngOf(seed); return R.createMatch({ seats: seatsN(n), decks: seatsN(n).map((s) => R.freeDeck(s.pet)), pool: R.poolDeck(n, rng), rng, gid: 'g' + seed }); };

// 1. 덱 구성
{ const d = R.freeDeck('pom'); ok(d.length === 16, 'free deck 16');
  for (const s of R.SCENES) ok(d.filter((c) => c.s === s && c.r === 1).length === 1 && d.filter((c) => c.s === s && c.r === 2).length === 2 && d.filter((c) => c.s === s && c.r === 3).length === 1, 'scene ' + s + ' = 1성1 2성2 3성1');
  ok(d.every((c) => R.TIERS[c.r].includes(c.m)), 'free art ids exist in their star tier');
  ok(Object.entries(R.SCENE_OF).every(([r, o]) => Object.keys(o).every((m) => R.TIERS[r].includes(m))), 'scene map uses real definition ids');
  ok(R.poolDeck(2).length === 32 && R.poolDeck(3).length === 48 && R.poolDeck(4).length === 64, 'pool 32/48/64 (12턴)');
  ok(R.freeDeck('unknown')[0].b === 'maltese', 'unknown breed → maltese art');
  ok([2, 3, 4, 5, 6, 7].map(R.groupPoints).join() === '1,3,6,10,15,21' && R.groupPoints(1) === 0, '묶음 점수 2~7장 = 1·3·6·10·15·21'); }
// 2. 소장 카드 끼우기 (확인된 장면+별만 · 한 장은 한 칸만)
{ const owned = [{ n: 1, m: 'bowl', rarity: 2, breed: 'pom', st: 'baby' }, { n: 2, m: 'bowl', rarity: 2, breed: 'pom', st: 'adult' }, { n: 3, m: 'water', rarity: 2, breed: 'golden', st: 'adult' }, { n: 4, m: 'starship', rarity: 3, breed: 'pom', st: 'adult' },
    { n: 5, m: 'hello', rarity: 1, breed: 'pom', st: 'adult' }, { n: 7, m: 'brick-fair', rarity: 3, breed: 'sloth', st: 'adult' }, { n: 7, m: 'brick-fair', rarity: 3, breed: 'sloth', st: 'adult' }, { n: 8, m: 'dream', rarity: 1, breed: 'dragon', st: 'adult' }, null];
  const d = R.ownedDeck('maltese', owned), own = d.filter((c) => c.own);
  ok(d.length === 16 && own.length === 6 && own.filter((c) => c.s === 'snack').map((c) => c.own).sort().join() === '1,2' && own.some((c) => c.own === 3 && c.s === 'play' && c.r === 2) && own.some((c) => c.own === 7 && c.s === 'play' && c.r === 3) && !own.some((c) => c.own === 8), 'owned cards slotted by art colour (324: every definition has a colour · one slot each · bad breed skipped)', own); }
// 3. 시작 상태
for (const [n, total, pool] of [[2, 64, 28], [3, 96, 44], [4, 128, 60]]) {
  const s = newGame(n, 7 + n);
  ok(R.audit(s) === total && s.shelf.length === 4 && s.hands.every((h) => h.length === 3) && s.decks.every((d) => d.length === 13) && s.pool.length === pool && s.v === 5 && s.goals.length === n && new Set(s.goals).size === n && s.goals.every((g) => R.SCENES.includes(g)), n + 'p deal: ' + total + ' cards, shelf 4, hands 3');
}
// 4. 행동: 가져오기 · 붙이기 · 정리
{ const mk = () => R.buildState({ seats: seatsN(2), hands: [[C('bath', 1), C('bath', 2), C('nap', 1)], [C('play', 3), C('snack', 1), C('nap', 2)]], shelf: [C('bath', 3), C('bath', 2), C('nap', 1), C('play', 3)],
    decks: [[C('snack', 2), C('snack', 3), C('bath', 2)], [C('bath', 1), C('bath', 3)]], pool: [C('snack', 1), C('play', 1), C('nap', 3), C('snack', 2), C('nap', 2), C('play', 2)] });
  let s = mk(); const [h0, h1, h2] = s.hands[0], [t0, t1, t2, t3] = s.shelf;
  const o = R.options(s, 0);
  ok(o.melds.length === 3 && o.melds.filter((m) => m.pts === 3).length === 2 && o.melds.find((m) => m.shelf === t2).pts === 1 && o.takes.length === 4 && o.tidy, '할 수 있는 것: 목욕 3장 묶음(진열 2장 중 하나) 3점 · 낮잠 짝 1점 · 가져오기 4', o.melds.map((m) => m.pts));
  ok(R.act(s, 1, { kind: 'take', shelf: t0 }).ok === false, 'not my turn');
  ok(R.act(s, 0, { kind: 'meld', shelf: t3 }).ok === false && R.act(s, 0, { kind: 'meld', shelf: t3, hand: [h0] }).ok === false, '다른 장면은 붙일 수 없음');
  ok(R.act(s, 0, { kind: 'meld', shelf: 'c99', hand: [h0] }).ok === false && s.turn === 0 && s.hands[0].length === 3, 'missing shelf card rejected, state kept');
  // 가져오기
  let r = R.act(s, 0, { kind: 'take', shelf: t0 });
  ok(r.ok && s.hands[0].length === 5 && s.hands[0].includes(t0) && s.known[0].join() === t0 && s.shelf.join() === [t1, t2, t3, r.event.add].join() && s.scores[0] === 0 && r.event.drew, '가져오기: 진열대 → 손패(공개) · 진열대는 왼쪽으로 당기고 새 카드는 오른쪽 · 내 덱에서 1장', s.shelf);
  ok(R.act(s, 0, { kind: 'take', shelf: t1 }).ok === false, 'one action per turn');
  R.act(s, 1, { kind: 'tidy', hand: [s.hands[1][1]], shelf: s.shelf[3] });
  ok(s.discard.length === 2 && s.scores[1] === 0 && s.shelf.length === 4 && s.hands[1].length === 3, '정리: 내 사진 1 + 진열대 1(아무거나) → 버림 0점');
  // 붙이기 (전부): 목욕 1·2·3(가져온 것) + 진열대 목욕 2 = 4장 = 6점
  r = R.act(s, 0, { kind: 'meld', shelf: t1 });
  ok(r.ok && r.event.pts === 6 && r.event.hand.length === 3 && s.albums[0][0].cards.length === 4 && s.scores[0] === 6 && s.known[0].length === 0, '붙이기: 같은 장면 손패 전부 + 진열대 1장 = 4장 6점', r.event);
  ok(s.hands[0].length === 3, 'hand 5 − 3 + 1 = 3');
  // 일부만 붙이기
  s = mk(); r = R.act(s, 0, { kind: 'meld', shelf: s.shelf[0], hand: [s.hands[0][1]] });
  ok(r.ok && r.event.pts === 1 && s.albums[0][0].cards.length === 2 && s.hands[0].length === 3, '일부만 골라 붙이기 (짝 1점)');
  // 손패 6장이면 가져오기 불가 · 덱에서도 안 뽑음
  s = R.buildState({ seats: seatsN(2), hands: [[C('bath', 1), C('bath', 2), C('nap', 1), C('nap', 2), C('snack', 1), C('snack', 2)], [C('play', 1)]], shelf: [C('play', 3), C('play', 2), C('play', 1), C('play', 2)], decks: [[C('snack', 3)], [C('bath', 3)]], pool: [C('nap', 3), C('bath', 3)] });
  ok(R.options(s, 0).takes.length === 0 && R.options(s, 0).melds.length === 0 && R.act(s, 0, { kind: 'take', shelf: s.shelf[0] }).why === 'full', '손패 6장: 가져오기 불가');
  r = R.act(s, 0, { kind: 'tidy', hand: [s.hands[0][0]], shelf: s.shelf[0] }); ok(r.ok && s.hands[0].length === 6 && r.event.drew, '정리하면 5장 → 덱에서 1장 = 6장'); }
// 5. 점수: 장면 왕(별 합 혼자 1등) · 네 장면 완성
{ const A = (groups) => groups.map((g) => ({ cards: g, pts: R.groupPoints(g.length) }));
  const al0 = A([[C('bath', 3), C('bath', 2), C('bath', 1)], [C('nap', 1), C('nap', 1)]]), al1 = A([[C('bath', 2), C('bath', 2)], [C('nap', 2), C('nap', 1)], [C('play', 1), C('play', 1)], [C('snack', 3), C('snack', 2)]]);
  const T = R.tally([al0, al1]), K = R.kingsOf(T), tot = R.totalsOf([al0, al1]);
  ok(T[0].st.bath === 6 && T[1].st.bath === 4 && T[0].st.nap === 2 && T[1].st.nap === 3, '장면별 별 합', T.map((x) => x.st));
  ok(K.join() === '1,0,1,1', '장면 왕: 간식 P1 · 목욕 P0(6>4) · 낮잠 P1(3>2) · 놀이 P1', K);
  ok(tot[0].meld === 4 && tot[0].king === 3 && tot[0].complete === 0 && tot[0].total === 7 && tot[1].meld === 4 && tot[1].king === 9 && tot[1].complete === 3 && tot[1].total === 16, '합계 = 묶음 + 왕×3 + 완성 3', tot);
  const tie = R.kingsOf(R.tally([A([[C('bath', 2), C('bath', 2)]]), A([[C('bath', 3), C('bath', 1)]])]));
  ok(tie[1] === -1 && tie[0] === -1, '별 합 동점이면 왕 없음 · 아무도 없는 장면도 없음', tie); }
// 5b. v5: 손에 남은 사진 −1 · 비밀 목표 장면 +2 (그 장면 왕일 때만) · 0점 아래 순위 · 맨 위 1장 공개 · 내 마지막 턴에는 덱에서 안 뽑음
{ const A = (groups) => groups.map((g) => ({ cards: g, pts: R.groupPoints(g.length) }));
  const al0 = A([[C('bath', 3), C('bath', 2), C('bath', 1)], [C('nap', 1), C('nap', 1)]]), al1 = A([[C('bath', 2), C('bath', 2)], [C('nap', 2), C('nap', 1)], [C('play', 1), C('play', 1)], [C('snack', 3), C('snack', 2)]]);
  const base = R.totalsOf([al0, al1]), t5 = R.totalsOf([al0, al1], { hands: [4, 0], goals: ['bath', 'play'] });
  ok(t5[0].rest === -4 && t5[0].goal === 2 && t5[0].total === base[0].total - 4 + 2 && t5[1].rest === 0 && t5[1].goal === 2 && t5[1].total === base[1].total + 2, '남은 손패 −1장당 · 목표 장면 왕이면 +2', t5);
  const miss = R.totalsOf([al0, al1], { hands: [0, 0], goals: ['nap', 'bath'] });
  ok(miss[0].goal === 0 && miss[1].goal === 0 && miss[0].total === base[0].total, '목표 장면의 왕이 아니면 +0 (왕이 아닌 사람 · 동점 · 아무도 없는 장면)', miss);
  const st = R.standings([-3, -1, -5], [], 3); ok(st.winners.join() === '1' && !st.tie, '모두 0점 아래여도 최고점이 1위', st);
  const none = R.totalsOf([al0, al1]); ok(none[0].rest === 0 && none[0].goal === 0, '넘기지 않으면 감점·목표 없음 (진행 중 점수)', none[0]); }
{ const rng = rngOf(77), s = newGame(2, 4242);
  ok(s.goals.length === 2 && s.goals[0] !== s.goals[1], '목표 장면은 사람마다 다름');
  const v0 = R.viewFor(s, 0), v1 = R.viewFor(s, 1), me0 = JSON.stringify(v0), me1 = JSON.stringify(v1);
  ok(v0.goal === s.goals[0] && v1.goal === s.goals[1] && v0.goal !== v1.goal && !me0.includes('"goals"') && !('goals' in v0) && v0.seats.every((x) => !('goal' in x)), '화면에는 내 목표만 (남의 목표 없음)', [v0.goal, v1.goal]);
  ok(v0.next && v0.next.id === s.pool[0] && v1.next.id === v0.next.id, '공용 덱 맨 위 1장이 모두에게 보임', v0.next);
  const seat = R.current(s), nx = s.pool[0], r = R.act(s, seat, R.simpleMove(s, seat, rng, 3)); ok(r.ok && r.event.add === nx && s.shelf[s.shelf.length - 1] === nx && R.viewFor(s, 0).next.id === s.pool[0], '미리 보인 사진이 턴이 끝나면 진열대 맨 오른쪽에 · 다음 사진이 새로 보임');
  const g = newGame(2, 99); let last = null;
  while (g.phase === 'play') { const c = R.current(g), before = g.decks[c].length, hand0 = g.hands[c].length, mv = R.simpleMove(g, c, rng, 3); const rr = R.act(g, c, mv); if (R.turnsDone(g, c) === R.TURNS) last = { c, drew: rr.event && rr.event.drew, deck: g.decks[c].length === before }; }
  ok(last && !last.drew && last.deck, '내 마지막 턴에는 덱에서 뽑지 않음', last);
  ok(g.result.parts.every((p, i) => p.rest === -g.hands[i].length) && g.result.goals.join() === g.goals.join(), '끝나면 남은 손패 감점 · 모두의 목표 공개', g.result.parts.map((p) => p.rest)); }
{ const rng = rngOf(5), s = newGame(3, 7);      // 생각하는 AI: 보이는 맨 위 사진은 그대로 · 남의 목표는 가정 · 목표가 없는 상태(튜토리얼 판)도 문제없이
  const seat = R.current(s), top = s.pool[0], goals0 = s.goals.slice(), mv = R.botMove(s, seat, rng, { k: 3 });
  ok(mv && s.pool[0] === top && s.goals.join() === goals0.join(), '생각하는 AI는 진짜 판을 바꾸지 않음');
  const bs = R.buildState({ seats: [{}, {}], hands: [[C('nap', 2), C('nap', 1), C('play', 1)], [C('bath', 2), C('snack', 3), C('play', 2)]], shelf: [C('nap', 3), C('bath', 1), C('play', 2), C('snack', 1)], decks: [[C('bath', 1)], [C('nap', 2)]], pool: [C('play', 1)] });
  ok(bs.goals.every((x) => x === null) && R.viewFor(bs, 0).goal === null && R.botMove(bs, 0, rng, { k: 3 }) && R.simpleMove(bs, 0, rng, 3), '목표 없는 판(튜토리얼)도 같은 규칙'); }
// 6. 끝까지: 24/36/48턴 · 진열대 4 · 카드 보존 · 화면에 가려진 카드 없음
for (const [n, turns, total, poolLeft] of [[2, 24, 64, 4], [3, 36, 96, 8], [4, 48, 128, 12]]) {
  for (let seed = 1; seed <= 30; seed++) {
    const s = newGame(n, seed * 31 + n), rng = rngOf(seed), counts = Array(n).fill(0); let t = 0, bad = '';
    while (s.phase === 'play') {
      const seat = R.current(s); if (R.turnNo(s, seat) !== counts[seat] + 1) bad = 'turnNo';
      const mv = seed % 3 === 0 ? R.botMove(s, seat, rng, { k: 2 }) : R.simpleMove(s, seat, rng, 2 + (seat % 2)); const r = R.act(s, seat, mv); if (!r.ok) { bad = 'act ' + r.why + ' ' + JSON.stringify(mv); break; }
      counts[seat]++; t++; R.audit(s); if (s.shelf.length !== 4 || s.hands.some((h) => h.length > R.HAND_MAX)) bad = 'shelf/hand at turn ' + t;
      const v = R.viewFor(s, 0), txt = JSON.stringify(v), hidden = s.hands.flatMap((h, i) => (i === 0 ? [] : h.filter((id) => !s.known[i].includes(id)))).concat(s.decks.flat(), s.pool.slice(1));      // v5: 공용 덱 맨 위 1장은 보임
      if (v.last.n !== t || hidden.some((id) => txt.includes('"' + id + '"')) || 'cards' in v || 'decks' in v || 'goals' in v || (v.next ? v.next.id !== s.pool[0] : s.pool.length) || v.goal !== s.goals[0] || (s.phase === 'play' && v.result)) bad = 'view leaks';
    }
    const parts = s.result && s.result.parts, fin = parts && parts.every((p, i) => p.total === p.meld + p.king + p.complete + p.goal + p.rest && p.rest === -R.REST * s.hands[i].length && (p.goal === 0 || (s.result.kings[R.SCENES.indexOf(s.goals[i])] === i && p.goal === R.GOAL)) && p.meld === s.scores[i] && s.result.scores[i] === p.total) && s.result.goals.join() === s.goals.join();
    if (bad || t !== turns || counts.some((c) => c !== 12) || s.pool.length !== poolLeft || R.audit(s) !== total || !fin || s.result.ending !== 'normal') { ok(false, n + 'p full game seed ' + seed, { bad, t, counts, pool: s.pool.length }); break; }
    if (seed === 30) ok(true, n + 'p full games (' + turns + ' turns, pool ' + poolLeft + ' left)');
  }
}
// 7. 화면: 내 손패만 + 남이 가져간 사진은 공개
{ const s = newGame(3, 5); const seat = R.current(s), tk = s.shelf[2]; R.act(s, seat, { kind: 'take', shelf: tk });
  const other = (seat + 1) % 3, v = R.viewFor(s, other);
  ok(v.seats[seat].known.length === 1 && v.seats[seat].known[0].id === tk && v.seats[seat].hand === 5 && v.hand.length === 3 && v.turns === 12 && v.last.kind === 'take' && v.last.shelf.id === tk && v.last.drew === true, '남이 가져간 사진은 보이고, 덱에서 뽑은 사진은 안 보임', v.last); }
// 7b. 공용 덱에 남은 사진 (장면 × 별): 처음 = 벌 수 × [1, 2, 1] − 진열대 · 끝까지 '덱 장수 = 표의 합' · 진열대에 나온 만큼만 줄어듦 · 순서는 안 보임
for (const n of [2, 3, 4]) {
  const s = newGame(n, 50 + n), rng = rngOf(90 + n), sets = R.poolSets(n);
  const sum = (L) => R.SCENES.reduce((a, sc) => a + L[sc][0] + L[sc][1] + L[sc][2], 0);
  const seenOf = () => { const c = {}; for (const sc of R.SCENES) c[sc] = [0, 0, 0]; for (const [id, x] of Object.entries(s.cards)) if (id[0] === 'c' && !s.pool.includes(id)) c[x.s][x.r - 1]++; return c; };
  let L = R.viewFor(s, 0).poolLeft, good = sum(L) === s.pool.length && sum(L) === sets * 16 - R.SHELF, same = true;
  while (s.phase === 'play') {
    const c = R.current(s); R.act(s, c, R.simpleMove(s, c, rng, 3));
    L = R.viewFor(s, c).poolLeft; const seen = seenOf();
    if (sum(L) !== s.pool.length) good = false;
    for (const sc of R.SCENES) [sets, 2 * sets, sets].forEach((tot, k) => { if (L[sc][k] !== tot - seen[sc][k] || L[sc][k] < 0) good = false; });
    if (JSON.stringify(L) !== JSON.stringify(R.viewFor(s, (c + 1) % n).poolLeft)) same = false;
  }
  ok(good, n + '인: 남은 사진 표 = 전체 구성 − 진열대에 나온 사진 (끝까지)', L); ok(same, n + '인: 누구에게나 같은 표');
  ok(!('poolOrder' in R.viewFor(s, 0)) && typeof R.viewFor(s, 0).pool === 'number', '공용 덱 순서는 화면에 안 보냄');
}
// 8. 결과: 무승부 · 공동 1위 · 나간 좌석 제외 · 기권승
{ let r = R.standings([9, 9], [], 2); ok(r.tie === 'draw' && r.winners.join() === '0,1', '2인 동점 = 무승부');
  r = R.standings([14, 14, 12, 9], [], 4); ok(r.tie === 'joint' && r.winners.join() === '0,1', '14·14·12·9 → 앞의 두 사람만 공동 1위');
  r = R.standings([15, 9, 9], [true, false, false], 3); ok(r.winners.join() === '1,2', '나간 좌석은 최고점이어도 우승 자격 없음');
  const s = newGame(3, 9); ok(R.leave(s, 1) && s.phase === 'play' && s.seats[1].auto && R.leave(s, 1) === false, '3인에서 한 명 이탈 → 계속 (AI 대행)');
  ok(R.leave(s, 2) && s.phase === 'over' && s.result.ending === 'forfeit' && s.result.winners.join() === '0', '한 사람만 남으면 기권승', s.result); }
// 9. AI: 늘 둘 수 있는 수 · 시간 · 실력 사다리 (바로 붙이기 < 3장 모으기 < 생각하는 AI)
{ const duel = (A, B, G, seed) => { const rng = rngOf(seed); let w = 0; for (let g = 0; g < G; g++) { const s = newGame(2, seed * 1000 + g); const me = g % 2; while (s.phase === 'play') { const c = R.current(s); R.act(s, c, (c === me ? A : B)(s, c, rng)); } const W = s.result.winners; if (W.includes(me)) w += 1 / W.length; } return w / G * 100; };
  const naive = (s, c, rng) => R.simpleMove(s, c, rng, 2), hoard = (s, c, rng) => R.simpleMove(s, c, rng, 3), bot = (s, c, rng) => R.botMove(s, c, rng, { k: 8 });
  const a = duel(hoard, naive, 1500, 3), t0 = Date.now(), b = duel(bot, naive, 160, 4), ms = (Date.now() - t0) / (160 * 8), c = duel(bot, hoard, 160, 5);
  console.log(`AI: 3장 모으기 > 바로 붙이기 ${a.toFixed(1)}% · 생각하는 AI > 바로 붙이기 ${b.toFixed(1)}% · 생각하는 AI > 3장 모으기 ${c.toFixed(1)}% · AI 한 수 ${ms.toFixed(1)}ms`);
  ok(a > 60 && b > 65 && c > 50, '실력 사다리', { a, b, c }); ok(ms < 60, 'AI 한 수가 빠름', ms); }
console.log(failN ? `FAILED ${failN} (passed ${pass})` : `rules OK ${pass}/${pass}`);
process.exit(failN ? 1 : 0);
