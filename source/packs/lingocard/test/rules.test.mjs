// 링고카드 규칙 v7 시험 (20턴 · 덱 24장 · 진열대 5장 · 2장 중 1장 · 시작 교체) — node rules.test.mjs
import * as R from '../game/rules.mjs';
import { existsSync, readdirSync } from 'node:fs';
let pass = 0, failN = 0;
const ok = (c, name, extra) => { if (c) pass++; else { failN++; console.log('FAIL', name, extra === undefined ? '' : JSON.stringify(extra)); } };
const rngOf = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const C = (s, r, b = 'maltese') => ({ s, r, m: R.FREE[s][r === 1 ? 0 : r === 2 ? 1 : 5], b, st: 'adult' });
const seatsN = (n) => Array.from({ length: n }, (_, i) => ({ id: 'u' + i, name: 'P' + i, pet: R.BREEDS[i] }));
const dealt = (n, seed) => { const rng = rngOf(seed); return R.createMatch({ seats: seatsN(n), decks: seatsN(n).map((s) => R.freeDeck(s.pet)), pool: R.poolDeck(n, rng), rng, gid: 'g' + seed }); };      // 시작 교체 단계
const newGame = (n, seed) => { const s = dealt(n, seed); for (let i = 0; i < n; i++) R.mulligan(s, i, []); return s; };      // 모두 그대로 시작 → 첫 턴
const turn = (s, seat, mv, pick) => { const r = R.act(s, seat, mv); if (r.ok && s.phase === 'draw') R.choose(s, seat, pick || R.drawPick(s, seat, s.draw.opts)); return r; };      // 사람의 한 턴: 행동 + 2장 중 1장

// 1. 덱 구성 · 점수표 (v6와 같은 점수 체계 · 평균 별 2)
{ const d = R.freeDeck('pom'); ok(d.length === 24 && R.DECK === 24, 'free deck 24');
  for (const s of R.SCENES) ok(d.filter((c) => c.s === s && c.r === 1).length === 1 && d.filter((c) => c.s === s && c.r === 2).length === 4 && d.filter((c) => c.s === s && c.r === 3).length === 1, 'scene ' + s + ' = 1성1 2성4 3성1 (6장)');
  ok(new Set(d.map((c) => c.m)).size === 24 && d.every((c) => R.sceneOfCard(c.m, c.r) === c.s), '24장 모두 다른 그림 · 그림의 컬러 = 칸의 컬러');
  ok(d.reduce((a, c) => a + c.r, 0) / d.length === 2, '평균 별 2 (v6와 같음)');
  ok(Object.entries(R.SCENE_OF).every(([r, o]) => Object.keys(o).every((m) => R.TIERS[r].includes(m))), 'scene map uses real definition ids');
  ok(R.poolSets(2) === 2 && R.poolSets(3) === 3 && R.poolSets(4) === 4 && R.poolDeck(2).length === 48 && R.poolDeck(3).length === 72 && R.poolDeck(4).length === 96, 'pool 48/72/96 (20턴 + 진열대 5장이 끝까지 참)');
  ok(R.freeDeck('unknown')[0].b === 'maltese', 'unknown breed → maltese art');
  ok([2, 3, 4, 5, 6, 7].map(R.groupPoints).join() === '1,3,6,10,15,21' && R.groupPoints(1) === 0 && R.KING === 3 && R.COMPLETE === 3 && R.REST === 1 && R.GOAL === 2, '묶음 점수 2~7장 = 1·3·6·10·15·21 · 왕 3 · 완성 3 · 남은 손패 −1 · 목표 2 (그대로)');
  ok(R.RULES === 7 && R.TURNS === 20 && R.SHELF === 5 && R.HAND === 3 && R.HAND_MAX === 6 && R.TURN_MS === 15000, 'v7: 20턴 · 진열대 5 · 손패 3(최대 6) · 한 턴 15초'); }
// 1b. 새 그림 352장: 22종 × 유아/청년 × 8테마 — 경로가 모두 다르고, 파일이 있고, 남는 파일이 없음 · 옛 그림은 옛 경로 그대로
{ const root = new URL('../../../../', import.meta.url), paths = new Set(), missing = [];
  for (const b of R.BREEDS) for (const st of ['baby', 'adult']) for (const m of Object.keys(R.EXTRA)) { const p = R.artFile({ s: R.EXTRA[m].s, r: 2, m, b, st }); paths.add(p); if (!existsSync(new URL(p, root))) missing.push(p); }
  let files = 0; for (const b of readdirSync(new URL('pc/expansion-01/', root))) for (const st of readdirSync(new URL('pc/expansion-01/' + b + '/', root))) files += readdirSync(new URL('pc/expansion-01/' + b + '/' + st + '/', root)).length;
  ok(R.BREEDS.length === 22 && Object.keys(R.EXTRA).length === 8 && paths.size === 352 && [...paths].every((p) => p.startsWith('pc/expansion-01/')), '새 그림 경로 352개 (겹침 없음)', paths.size);
  ok(missing.length === 0 && files === 352, '새 그림 파일 352개가 모두 있고 남는 파일 없음', { missing: missing.slice(0, 3), files });
  for (const s of R.SCENES) ok(Object.values(R.EXTRA).filter((x) => x.s === s).length === 2, s + ': 새 2성 테마 2개');
  const old = []; for (const b of R.BREEDS) for (const c of R.freeDeck(b)) if (!R.EXTRA[c.m]) { const p = R.artFile(c); if (!p.startsWith('pc/series-01/') || !existsSync(new URL(p, root))) old.push(p); }
  ok(old.length === 0, '옛 카드 그림은 pc/series-01/ 그대로 (22종 × 16장)', old.slice(0, 3));
  ok(R.artFile({ s: 'bath', r: 2, m: 'snow-globe-wish', b: 'dragon', st: 'x' }) === 'pc/expansion-01/maltese/adult/s2-snow-globe-wish.webp' && R.artFile({ s: 'bath', r: 3, m: 'snow-globe-wish', b: 'pom', st: 'adult' }).startsWith('pc/series-01/'), '모르는 펫 → 말티즈 · 새 그림은 2성만'); }
// 2. 소장 카드 끼우기 (확인된 장면+별만 · 한 장은 한 칸만 · 새 2성 칸은 누구나 그대로)
{ const owned = [{ n: 1, m: 'bowl', rarity: 2, breed: 'pom', st: 'baby' }, { n: 2, m: 'bowl', rarity: 2, breed: 'pom', st: 'adult' }, { n: 3, m: 'water', rarity: 2, breed: 'golden', st: 'adult' }, { n: 4, m: 'starship', rarity: 3, breed: 'pom', st: 'adult' },
    { n: 5, m: 'hello', rarity: 1, breed: 'pom', st: 'adult' }, { n: 7, m: 'brick-fair', rarity: 3, breed: 'sloth', st: 'adult' }, { n: 7, m: 'brick-fair', rarity: 3, breed: 'sloth', st: 'adult' }, { n: 8, m: 'dream', rarity: 1, breed: 'dragon', st: 'adult' }, null,
    { n: 9, m: 'trampoline', rarity: 2, breed: 'pom', st: 'adult' }, { n: 10, m: 'honey-toast-picnic', rarity: 2, breed: 'pom', st: 'adult' }];
  const d = R.ownedDeck('maltese', owned), own = d.filter((c) => c.own);
  ok(d.length === 24 && own.length === 6 && own.filter((c) => c.s === 'snack').map((c) => c.own).sort().join() === '2,9' && own.some((c) => c.own === 3 && c.s === 'play' && c.r === 2) && own.some((c) => c.own === 7 && c.s === 'play' && c.r === 3) && !own.some((c) => c.own === 8), 'owned cards slotted by art colour (최근 카드 먼저 · 한 칸에 한 장 · 모르는 펫 제외)', own);
  ok(d.filter((c) => R.EXTRA[c.m]).length === 8 && d.filter((c) => R.EXTRA[c.m]).every((c) => !c.own && c.b === 'maltese') && !own.some((c) => c.own === 10), '새 2성 칸 8개는 그대로 (소장 카드가 들어가지 않음)');
  for (const s of R.SCENES) ok(d.filter((c) => c.s === s && c.r === 1).length === 1 && d.filter((c) => c.s === s && c.r === 2).length === 4 && d.filter((c) => c.s === s && c.r === 3).length === 1, '소장 카드를 끼워도 ' + s + ' = 1·4·1'); }
// 3. 시작 상태: 시작 교체 단계 · 진열대 5 · 손패 3 · 덱 21
for (const [n, total, pool] of [[2, 96, 43], [3, 144, 67], [4, 192, 91]]) {
  const s = dealt(n, 7 + n);
  ok(R.audit(s) === total && s.shelf.length === 5 && s.hands.every((h) => h.length === 3) && s.decks.every((d) => d.length === 21) && s.pool.length === pool && s.v === 7 && s.phase === 'mull' && s.mull.every((x) => x === false) && s.turn === 0 && s.goals.length === n && new Set(s.goals).size === n && s.goals.every((g) => R.SCENES.includes(g)), n + 'p deal: ' + total + ' cards, shelf 5, hands 3, decks 21, phase mull');
}
// 3b. 시작 교체: 0~3장 한 번 · 덱 위에서 받고 돌려준 카드는 덱 맨 아래 · 모두 끝나야 첫 턴 · 남에게는 끝냈는지만 보임
{ const s = dealt(3, 11), h = s.hands[0].slice(), top = s.decks[0].slice(0, 2);
  ok(R.act(s, R.current(s), { kind: 'take', shelf: s.shelf[0] }).why === 'phase' && R.options(s, R.current(s)).takes.length === 0, '교체 단계에서는 행동할 수 없음');
  ok(R.mulligan(s, 0, [s.hands[1][0]]).why === 'hand' && R.mulligan(s, 0, ['zz']).why === 'hand' && s.hands[0].join() === h.join(), '남의 카드·없는 카드는 바꿀 수 없음 (그대로)');
  const r = R.mulligan(s, 0, [h[0], h[2], h[0]]);
  ok(r.ok && r.swapped === 2 && s.hands[0].length === 3 && s.decks[0].length === 21 && s.hands[0].includes(h[1]) && top.every((id) => s.hands[0].includes(id)) && s.decks[0].slice(-2).join() === [h[0], h[2]].join() && !s.hands[0].includes(h[0]), '2장 바꾸기: 덱 위 2장을 받고, 돌려준 2장은 덱 맨 아래 (같은 카드 두 번 적어도 한 번)', s.hands[0]);
  ok(R.mulligan(s, 0, [h[1]]).why === 'done' && s.phase === 'mull', '교체는 한 번만 · 다른 사람이 남았으면 아직 교체 단계');
  const v1 = R.viewFor(s, 1), txt = JSON.stringify(v1);
  ok(v1.mull.join() === 'true,false,false' && v1.cur === -1 && !txt.includes('"' + h[0] + '"') && !txt.includes('"' + top[0] + '"') && !('swapped' in v1), '남의 화면: 끝냈는지만 (무엇을·몇 장 바꿨는지 안 보임)', v1.mull);
  const h1 = s.hands[1].slice(); R.mulligan(s, 1, []); ok(s.hands[1].join() === h1.join() && s.decks[1].length === 21, '0장 = 그대로');
  const h2 = s.hands[2].slice(), d2 = s.decks[2].slice(0, 3); R.mulligan(s, 2, h2.slice());
  ok(s.phase === 'play' && s.turn === 0 && s.hands[2].join() === d2.join() && s.decks[2].slice(-3).join() === h2.join() && R.viewFor(s, 0).mull === null && R.audit(s) === 144, '3장 모두 바꾸기 · 모두 끝나면 첫 턴');
  ok(R.mulligan(s, 0, []).why === 'phase', '턴이 시작된 뒤에는 바꿀 수 없음');
  const a = dealt(2, 12), ha = a.hands.map((x) => x.join()); ok(R.autoStep(a) && a.phase === 'play' && a.mull.join() === 'auto,auto' && a.hands.map((x) => x.join()).join('|') === ha.join('|'), '시간이 지나면 안 정한 사람은 그대로 시작');
  const rng = rngOf(5), ai = R.createMatch({ seats: [{ id: 'u0', name: 'me', pet: 'pom' }, { name: 'AI', pet: 'lop', ai: true }], decks: [R.freeDeck('pom'), R.freeDeck('lop')], pool: R.poolDeck(2, rng), rng, gid: 'ai' });
  ok(ai.phase === 'mull' && ai.mull[0] === false && ai.mull[1] === 'auto' && ai.hands[1].length === 3 && ai.decks[1].length === 21, 'AI 좌석은 시작할 때 스스로 정함 — 사람만 기다림');
  const mp = R.buildState({ seats: seatsN(2), hands: [[C('bath', 1), C('bath', 2), C('nap', 1)], [C('play', 3), C('snack', 1), C('nap', 2)]], shelf: [C('bath', 3)], decks: [[C('snack', 2)], [C('bath', 1)]], goals: ['snack', 'nap'], phase: 'mull' });
  ok(R.mullPick(mp, 0).join() === mp.hands[0][2] && R.mullPick(mp, 1).join() === mp.hands[1][1], 'AI의 교체: 짝 없는 카드 가운데 목표 컬러도 3성도 아닌 것만'); }
// 4. 행동: 가져오기 · 붙이기 · 정리 (+ 내 덱 위 2장 중 1장)
{ const mk = () => R.buildState({ seats: seatsN(2), hands: [[C('bath', 1), C('bath', 2), C('nap', 1)], [C('play', 3), C('snack', 1), C('nap', 2)]], shelf: [C('bath', 3), C('bath', 2), C('nap', 1), C('play', 3), C('snack', 1)],
    decks: [[C('snack', 2), C('snack', 3), C('bath', 2)], [C('bath', 1), C('bath', 3)]], pool: [C('snack', 1), C('play', 1), C('nap', 3), C('snack', 2), C('nap', 2), C('play', 2)] });
  let s = mk(); const [h0, h1, h2] = s.hands[0], [t0, t1, t2, t3, t4] = s.shelf, [d0, d1, d2] = s.decks[0];
  const o = R.options(s, 0);
  ok(o.melds.length === 3 && o.melds.filter((m) => m.pts === 3).length === 2 && o.melds.find((m) => m.shelf === t2).pts === 1 && o.takes.length === 5 && o.tidy, '할 수 있는 것: 목욕 3장 묶음(진열 2장 중 하나) 3점 · 낮잠 짝 1점 · 가져오기 5', o.melds.map((m) => m.pts));
  ok(R.act(s, 1, { kind: 'take', shelf: t0 }).ok === false, 'not my turn');
  ok(R.act(s, 0, { kind: 'meld', shelf: t3 }).ok === false && R.act(s, 0, { kind: 'meld', shelf: t3, hand: [h0] }).ok === false, '다른 장면은 붙일 수 없음');
  ok(R.act(s, 0, { kind: 'meld', shelf: 'c99', hand: [h0] }).ok === false && s.turn === 0 && s.hands[0].length === 3, 'missing shelf card rejected, state kept');
  // 가져오기 → 고르기 단계
  let r = R.act(s, 0, { kind: 'take', shelf: t0 });
  ok(r.ok && r.draw && s.phase === 'draw' && s.turn === 0 && s.hands[0].length === 4 && s.hands[0].includes(t0) && s.known[0].join() === t0 && s.shelf.join() === [t1, t2, t3, t4, r.event.add].join() && s.scores[0] === 0 && !r.event.drew && s.draw.seat === 0 && s.draw.opts.join() === [d0, d1].join(), '가져오기: 진열대 → 손패(공개) · 진열대는 왼쪽으로 당기고 새 카드는 오른쪽 · 내 덱 위 2장이 나옴 (턴은 아직)', s.shelf);
  ok(R.act(s, 0, { kind: 'take', shelf: t1 }).why === 'phase' && R.act(s, 1, { kind: 'take', shelf: t1 }).why === 'phase' && R.options(s, 0).takes.length === 0, '고르기 전에는 누구도 행동할 수 없음');
  ok(R.choose(s, 1, d0).why === 'turn' && R.choose(s, 0, d2).why === 'pick' && R.choose(s, 0, t1).why === 'pick' && s.phase === 'draw' && R.audit(s), '남은 고를 수 없음 · 나온 2장이 아닌 카드는 고를 수 없음');
  const v0 = R.viewFor(s, 0), v1 = R.viewFor(s, 1);
  ok(v0.draw.opts.map((c) => c.id).join() === [d0, d1].join() && v1.draw.seat === 0 && v1.draw.opts === null && !JSON.stringify(v1).includes('"' + d0 + '"') && v0.cur === 0 && v1.cur === 0, '고르는 2장은 나만 봄 (남은 누가 고르는 중인지만)');
  r = R.choose(s, 0, d1);
  ok(r.ok && s.phase === 'play' && s.turn === 1 && s.hands[0].length === 5 && s.hands[0].includes(d1) && s.decks[0].join() === [d2, d0].join() && r.event.kind === 'draw' && R.viewFor(s, 0).last.drew.id === d1 && R.viewFor(s, 1).last.drew === true && !s.known[0].includes(d1), '1장 고르기: 고른 카드는 손으로 · 다른 1장은 덱 맨 아래 · 턴이 넘어감 · 남에게는 장수만', s.decks[0]);
  ok(R.choose(s, 0, d0).why === 'phase' && R.act(s, 0, { kind: 'take', shelf: t1 }).ok === false, 'one action · one pick per turn');
  turn(s, 1, { kind: 'tidy', hand: [s.hands[1][1]], shelf: s.shelf[3] });
  ok(s.discard.length === 2 && s.scores[1] === 0 && s.shelf.length === 5 && s.hands[1].length === 3 && s.decks[1].length === 1, '정리: 내 사진 1 + 진열대 1(아무거나) → 버림 0점 · 덱 2장 중 1장');
  // 붙이기 (전부): 목욕 1·2·3(가져온 것) + 진열대 목욕 2 = 4장 = 6점
  r = turn(s, 0, { kind: 'meld', shelf: t1 });
  ok(r.ok && r.event.pts === 6 && r.event.hand.length === 3 && s.albums[0][0].cards.length === 4 && s.scores[0] === 6 && s.known[0].length === 0, '붙이기: 같은 장면 손패 전부 + 진열대 1장 = 4장 6점', r.event);
  ok(s.hands[0].length === 3 && s.turn === 3, 'hand 5 − 3 + 1 = 3');
  r = R.act(s, 1, { kind: 'take', shelf: s.shelf[0] }); ok(r.ok && !r.draw && r.event.drew && s.phase === 'play' && s.decks[1].length === 0 && s.hands[1].length === 5, '덱이 1장뿐이면 고르지 않고 그냥 받음');
  turn(s, 0, { kind: 'take', shelf: s.shelf[0] }); r = R.act(s, 1, { kind: 'tidy', hand: [s.hands[1][0]], shelf: s.shelf[0] }); ok(r.ok && !r.draw && !r.event.drew && s.phase === 'play' && s.hands[1].length === 4, '덱이 비면 받지 않고 계속 (판은 멈추지 않음)');
  // 일부만 붙이기
  s = mk(); r = turn(s, 0, { kind: 'meld', shelf: s.shelf[0], hand: [s.hands[0][1]] });
  ok(r.ok && r.event.pts === 1 && s.albums[0][0].cards.length === 2 && s.hands[0].length === 3, '일부만 골라 붙이기 (짝 1점)');
  // 시간 초과로 대신 둔 턴 · AI 좌석: 고르기까지 한 번에
  s = mk(); r = R.act(s, 0, { kind: 'take', shelf: s.shelf[0], auto: true }); ok(r.ok && s.phase === 'play' && s.turn === 1 && s.hands[0].length === 5 && r.event.drew && r.event.auto, '대신 둔 턴은 고르기까지 한 번에');
  s = mk(); R.act(s, 0, { kind: 'take', shelf: s.shelf[0] }); const want = R.drawPick(s, 0, s.draw.opts); ok(R.autoStep(s) && s.phase === 'play' && s.turn === 1 && s.hands[0].includes(want) && s.last.auto && s.last.kind === 'draw', '고르다 시간이 지나면 정해진 규칙으로 대신 고름');
  s = R.buildState({ seats: [{ id: 'u0' }, { ai: true }], hands: [[C('bath', 1)], [C('play', 3), C('play', 1)]], shelf: [C('bath', 3), C('play', 2), C('nap', 1), C('snack', 1), C('snack', 2)], decks: [[C('snack', 2), C('snack', 3)], [C('nap', 2), C('play', 2), C('bath', 1)]], pool: [C('nap', 3)], first: 1, goals: ['bath', 'nap'] });
  const [e0, e1, e2] = s.decks[1];      // 보라 2성 · 초록 2성 · 파랑 1성
  r = R.act(s, 1, { kind: 'take', shelf: s.shelf[2] }); ok(r.ok && s.phase === 'play' && s.turn === 1 && s.hands[1].length === 4 && s.hands[1].includes(e1) && s.decks[1].join() === [e2, e0].join(), 'AI는 바로 고름: 손에 같은 컬러가 많은 쪽(초록) · 다른 1장은 덱 맨 아래', s.decks[1]);
  // 손패 6장이면 가져오기 불가 · 덱에서도 안 받음
  s = R.buildState({ seats: seatsN(2), hands: [[C('bath', 1), C('bath', 2), C('nap', 1), C('nap', 2), C('snack', 1), C('snack', 2)], [C('play', 1)]], shelf: [C('play', 3), C('play', 2), C('play', 1), C('play', 2), C('play', 3)], decks: [[C('snack', 3), C('nap', 3)], [C('bath', 3)]], pool: [C('nap', 3), C('bath', 3)] });
  ok(R.options(s, 0).takes.length === 0 && R.options(s, 0).melds.length === 0 && R.act(s, 0, { kind: 'take', shelf: s.shelf[0] }).why === 'full', '손패 6장: 가져오기 불가');
  r = R.act(s, 0, { kind: 'tidy', hand: [s.hands[0][0]], shelf: s.shelf[0] }); ok(r.ok && r.draw && s.hands[0].length === 5 && R.choose(s, 0, s.draw.opts[0]).ok && s.hands[0].length === 6, '정리하면 5장 → 2장 중 1장 = 6장');
  s = R.buildState({ seats: seatsN(2), hands: [[C('bath', 1), C('bath', 2), C('nap', 1), C('nap', 2), C('snack', 1), C('snack', 2)], [C('play', 1)]], shelf: [C('bath', 3), C('play', 2), C('play', 1), C('play', 2), C('play', 3)], decks: [[C('snack', 3), C('nap', 3)], [C('bath', 3)]], pool: [C('nap', 3), C('bath', 3)] });
  r = R.act(s, 0, { kind: 'meld', shelf: s.shelf[0] }); ok(r.ok && r.draw && s.hands[0].length === 4, '붙이고 나면 4장 → 고르기'); }
// 5. 점수: 장면 왕(별 합 혼자 1등) · 네 장면 완성
{ const A = (groups) => groups.map((g) => ({ cards: g, pts: R.groupPoints(g.length) }));
  const al0 = A([[C('bath', 3), C('bath', 2), C('bath', 1)], [C('nap', 1), C('nap', 1)]]), al1 = A([[C('bath', 2), C('bath', 2)], [C('nap', 2), C('nap', 1)], [C('play', 1), C('play', 1)], [C('snack', 3), C('snack', 2)]]);
  const T = R.tally([al0, al1]), K = R.kingsOf(T), tot = R.totalsOf([al0, al1]);
  ok(T[0].st.bath === 6 && T[1].st.bath === 4 && T[0].st.nap === 2 && T[1].st.nap === 3, '장면별 별 합', T.map((x) => x.st));
  ok(K.join() === '1,0,1,1', '장면 왕: 간식 P1 · 목욕 P0(6>4) · 낮잠 P1(3>2) · 놀이 P1', K);
  ok(tot[0].meld === 4 && tot[0].king === 3 && tot[0].complete === 0 && tot[0].total === 7 && tot[1].meld === 4 && tot[1].king === 9 && tot[1].complete === 3 && tot[1].total === 16, '합계 = 묶음 + 왕×3 + 완성 3', tot);
  const tie = R.kingsOf(R.tally([A([[C('bath', 2), C('bath', 2)]]), A([[C('bath', 3), C('bath', 1)]])]));
  ok(tie[1] === -1 && tie[0] === -1, '별 합 동점이면 왕 없음 · 아무도 없는 장면도 없음', tie); }
// 5b. 손에 남은 사진 −1 · 비밀 목표 장면 +2 (그 장면 왕일 때만) · 0점 아래 순위 · 맨 위 1장 공개 · 내 마지막 턴에는 덱에서 안 받음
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
  const v0 = R.viewFor(s, 0), v1 = R.viewFor(s, 1), me0 = JSON.stringify(v0);
  ok(v0.goal === s.goals[0] && v1.goal === s.goals[1] && v0.goal !== v1.goal && !me0.includes('"goals"') && !('goals' in v0) && v0.seats.every((x) => !('goal' in x)), '화면에는 내 목표만 (남의 목표 없음)', [v0.goal, v1.goal]);
  ok(v0.next && v0.next.id === s.pool[0] && v1.next.id === v0.next.id, '공용 덱 맨 위 1장이 모두에게 보임', v0.next);
  const seat = R.current(s), nx = s.pool[0], r = turn(s, seat, R.simpleMove(s, seat, rng, 3)); ok(r.ok && r.event.add === nx && s.shelf[s.shelf.length - 1] === nx && R.viewFor(s, 0).next.id === s.pool[0], '미리 보인 사진이 턴이 끝나면 진열대 맨 오른쪽에 · 다음 사진이 새로 보임');
  const g = newGame(2, 99); let last = null;
  while (g.phase === 'play') { const c = R.current(g), before = g.decks[c].length, rr = R.act(g, c, R.simpleMove(g, c, rng, 3)); if (g.phase === 'draw') R.choose(g, c, g.draw.opts[0]); else if (R.turnsDone(g, c) === R.TURNS) last = { c, drew: rr.event && rr.event.drew, draw: !!rr.draw, deck: g.decks[c].length === before }; }
  ok(last && !last.drew && !last.draw && last.deck, '내 마지막 턴에는 덱에서 받지 않음 (고르기도 없음)', last);
  ok(g.result.parts.every((p, i) => p.rest === -g.hands[i].length) && g.result.goals.join() === g.goals.join(), '끝나면 남은 손패 감점 · 모두의 목표 공개', g.result.parts.map((p) => p.rest)); }
{ const rng = rngOf(5), s = newGame(3, 7);      // 생각하는 AI: 보이는 맨 위 사진은 그대로 · 남의 목표는 가정 · 목표가 없는 상태(튜토리얼 판)도 문제없이
  const seat = R.current(s), top = s.pool[0], goals0 = s.goals.slice(), deck0 = s.decks.map((d) => d.join()).join('|'), mv = R.botMove(s, seat, rng, { k: 3 });
  ok(mv && s.pool[0] === top && s.goals.join() === goals0.join() && s.decks.map((d) => d.join()).join('|') === deck0 && s.phase === 'play' && s.turn === 0, '생각하는 AI는 진짜 판을 바꾸지 않음');
  const bs = R.buildState({ seats: [{}, {}], hands: [[C('nap', 2), C('nap', 1), C('play', 1)], [C('bath', 2), C('snack', 3), C('play', 2)]], shelf: [C('nap', 3), C('bath', 1), C('play', 2), C('snack', 1), C('snack', 2)], decks: [[C('bath', 1)], [C('nap', 2)]], pool: [C('play', 1)] });
  ok(bs.goals.every((x) => x === null) && R.viewFor(bs, 0).goal === null && R.botMove(bs, 0, rng, { k: 3 }) && R.simpleMove(bs, 0, rng, 3), '목표 없는 판(튜토리얼)도 같은 규칙');
  ok(R.botMove(dealt(2, 3), 0, rng, { k: 2 }) === null, '교체 단계에서는 AI도 두지 않음'); }
// 6. 끝까지: 40/60/80턴 · 진열대 5 · 카드 보존 · 화면에 가려진 카드 없음 · 덱이 모자라지 않음
let deckMin = 99, picks = 0;
for (const [n, turns, total, poolLeft] of [[2, 40, 96, 3], [3, 60, 144, 7], [4, 80, 192, 11]]) {
  for (let seed = 1; seed <= 30; seed++) {
    const s = dealt(n, seed * 31 + n), rng = rngOf(seed), counts = Array(n).fill(0); let t = 0, bad = '';
    for (let i = 0; i < n; i++) R.mulligan(s, i, seed % 2 ? R.mullPick(s, i) : s.hands[i].slice(0, (seed + i) % 4));
    while (s.phase === 'play') {
      const seat = R.current(s); if (R.turnNo(s, seat) !== counts[seat] + 1) bad = 'turnNo';
      const mv = seed % 3 === 0 ? R.botMove(s, seat, rng, { k: 2 }) : R.simpleMove(s, seat, rng, 2 + (seat % 2)); const r = R.act(s, seat, mv); if (!r.ok) { bad = 'act ' + r.why + ' ' + JSON.stringify(mv); break; }
      if (s.phase === 'draw') {
        const o = s.draw.opts, w = R.viewFor(s, (seat + 1) % n); R.audit(s); picks++;
        if (w.draw.opts !== null || o.some((id) => JSON.stringify(w).includes('"' + id + '"')) || R.viewFor(s, seat).draw.opts.length !== 2 || counts[seat] + 1 === R.TURNS) bad = 'draw view / last turn draw';
        if (!R.choose(s, seat, o[(seed + t) % 2]).ok) { bad = 'choose'; break; }
      }
      counts[seat]++; t++; R.audit(s); if ((s.phase === 'play' && s.shelf.length !== R.SHELF) || s.hands.some((h) => h.length > R.HAND_MAX)) bad = 'shelf/hand at turn ' + t;
      const v = R.viewFor(s, 0), txt = JSON.stringify(v), hidden = s.hands.flatMap((h, i) => (i === 0 ? [] : h.filter((id) => !s.known[i].includes(id)))).concat(s.decks.flat(), s.pool.slice(1));      // 공용 덱 맨 위 1장은 보임
      if (v.turn !== t || v.seq !== s.seq || v.last.n !== s.seq || hidden.some((id) => txt.includes('"' + id + '"')) || 'cards' in v || 'decks' in v || 'goals' in v || (v.next ? v.next.id !== s.pool[0] : s.pool.length) || v.goal !== s.goals[0] || (s.phase === 'play' && v.result)) bad = 'view leaks';
    }
    deckMin = Math.min(deckMin, ...s.decks.map((d) => d.length));
    const parts = s.result && s.result.parts, fin = parts && parts.every((p, i) => p.total === p.meld + p.king + p.complete + p.goal + p.rest && p.rest === -R.REST * s.hands[i].length && (p.goal === 0 || (s.result.kings[R.SCENES.indexOf(s.goals[i])] === i && p.goal === R.GOAL)) && p.meld === s.scores[i] && s.result.scores[i] === p.total) && s.result.goals.join() === s.goals.join();
    if (bad || t !== turns || counts.some((c) => c !== R.TURNS) || s.pool.length !== poolLeft || R.audit(s) !== total || !fin || s.result.ending !== 'normal' || s.shelf.length !== R.SHELF) { ok(false, n + 'p full game seed ' + seed, { bad, t, counts, pool: s.pool.length, shelf: s.shelf.length }); break; }
    if (seed === 30) ok(true, n + 'p full games (' + turns + ' turns, pool ' + poolLeft + ' left)');
  }
}
ok(deckMin === 2 && picks > 3000, '덱이 모자라지 않음: 끝났을 때 개인 덱이 가장 적어도 2장 (24 − 손패 3 − 19번 받기)', { deckMin, picks });
// 7. 화면: 내 손패만 + 남이 가져간 사진은 공개
{ const s = newGame(3, 5); const seat = R.current(s), tk = s.shelf[2]; turn(s, seat, { kind: 'take', shelf: tk });
  const other = (seat + 1) % 3, v = R.viewFor(s, other);
  ok(v.seats[seat].known.length === 1 && v.seats[seat].known[0].id === tk && v.seats[seat].hand === 5 && v.seats[seat].deck === 20 && v.hand.length === 3 && v.turns === 20 && v.last.kind === 'draw' && v.last.drew === true && v.log.some((e) => e.kind === 'take' && e.shelf.id === tk && e.drew === null), '남이 가져간 사진은 보이고, 덱에서 고른 사진은 안 보임', v.last); }
// 7b. 공용 덱에 남은 사진 (장면 × 별): 처음 = 벌 수 × [1, 4, 1] − 진열대 · 끝까지 '덱 장수 = 표의 합' · 진열대에 나온 만큼만 줄어듦 · 순서는 안 보임
for (const n of [2, 3, 4]) {
  const s = newGame(n, 50 + n), rng = rngOf(90 + n), sets = R.poolSets(n);
  const sum = (L) => R.SCENES.reduce((a, sc) => a + L[sc][0] + L[sc][1] + L[sc][2], 0);
  const seenOf = () => { const c = {}; for (const sc of R.SCENES) c[sc] = [0, 0, 0]; for (const [id, x] of Object.entries(s.cards)) if (id[0] === 'c' && !s.pool.includes(id)) c[x.s][x.r - 1]++; return c; };
  let L = R.viewFor(s, 0).poolLeft, good = sum(L) === s.pool.length && sum(L) === sets * R.DECK - R.SHELF, same = true;
  while (s.phase === 'play') {
    const c = R.current(s); turn(s, c, R.simpleMove(s, c, rng, 3));
    L = R.viewFor(s, c).poolLeft; const seen = seenOf();
    if (sum(L) !== s.pool.length) good = false;
    for (const sc of R.SCENES) [sets, 4 * sets, sets].forEach((tot, k) => { if (L[sc][k] !== tot - seen[sc][k] || L[sc][k] < 0) good = false; });
    if (JSON.stringify(L) !== JSON.stringify(R.viewFor(s, (c + 1) % n).poolLeft)) same = false;
  }
  ok(good, n + '인: 남은 사진 표 = 전체 구성 − 진열대에 나온 사진 (끝까지)', L); ok(same, n + '인: 누구에게나 같은 표');
  ok(!('poolOrder' in R.viewFor(s, 0)) && typeof R.viewFor(s, 0).pool === 'number', '공용 덱 순서는 화면에 안 보냄');
}
// 8. 결과: 무승부 · 공동 1위 · 나간 좌석 제외 · 기권승 · 교체·고르기 중에 나가도 판이 멈추지 않음
{ let r = R.standings([9, 9], [], 2); ok(r.tie === 'draw' && r.winners.join() === '0,1', '2인 동점 = 무승부');
  r = R.standings([14, 14, 12, 9], [], 4); ok(r.tie === 'joint' && r.winners.join() === '0,1', '14·14·12·9 → 앞의 두 사람만 공동 1위');
  r = R.standings([15, 9, 9], [true, false, false], 3); ok(r.winners.join() === '1,2', '나간 좌석은 최고점이어도 우승 자격 없음');
  const s = newGame(3, 9); ok(R.leave(s, 1) && s.phase === 'play' && s.seats[1].auto && R.leave(s, 1) === false, '3인에서 한 명 이탈 → 계속 (AI 대행)');
  ok(R.leave(s, 2) && s.phase === 'over' && s.result.ending === 'forfeit' && s.result.winners.join() === '0', '한 사람만 남으면 기권승', s.result);
  const m = dealt(3, 21); R.mulligan(m, 0, []); ok(R.leave(m, 1) && m.phase === 'mull' && m.mull[1] === 'auto' && R.mulligan(m, 2, []).ok && m.phase === 'play', '교체 중에 나가면 그 사람은 그대로 두고 넘어감');
  const d = newGame(3, 22), c = R.current(d); R.act(d, c, { kind: 'take', shelf: d.shelf[0] });
  ok(d.phase === 'draw' && R.leave(d, c) && d.phase === 'play' && d.draw === null && d.hands[c].length === 5 && R.current(d) !== c && R.audit(d) === 144, '고르는 중에 나가면 대신 골라 주고 다음 사람 차례');
  const e = newGame(2, 23), c2 = R.current(e); R.act(e, c2, { kind: 'take', shelf: e.shelf[0] }); ok(e.phase === 'draw' && R.leave(e, 1 - c2) && e.phase === 'over' && e.draw === null && e.result.winners.join() === String(c2) && R.audit(e) === 96, '상대가 나가 판이 끝나면 고르기도 끝남'); }
// 9. AI: 늘 둘 수 있는 수 · 시간 · 실력 사다리 (바로 붙이기 < 3장 모으기 < 생각하는 AI)
{ const duel = (A, B, G, seed) => { const rng = rngOf(seed); let w = 0; for (let g = 0; g < G; g++) { const s = newGame(2, seed * 1000 + g); const me = g % 2; while (s.phase === 'play') { const c = R.current(s); turn(s, c, (c === me ? A : B)(s, c, rng)); } const W = s.result.winners; if (W.includes(me)) w += 1 / W.length; } return w / G * 100; };
  const naive = (s, c, rng) => R.simpleMove(s, c, rng, 2), hoard = (s, c, rng) => R.simpleMove(s, c, rng, 3), bot = (s, c, rng) => R.botMove(s, c, rng, { k: 8 });
  const a = duel(hoard, naive, 1500, 3), t0 = Date.now(), b = duel(bot, naive, 160, 4), ms = (Date.now() - t0) / (160 * 20), c = duel(bot, hoard, 160, 5);
  console.log(`AI: 3장 모으기 > 바로 붙이기 ${a.toFixed(1)}% · 생각하는 AI > 바로 붙이기 ${b.toFixed(1)}% · 생각하는 AI > 3장 모으기 ${c.toFixed(1)}% · AI 한 수 ${ms.toFixed(1)}ms`);
  ok(a > 60 && b > 65 && c > 50, '실력 사다리', { a, b, c }); ok(ms < 60, 'AI 한 수가 빠름', ms);
  const s4 = newGame(4, 77), t1 = Date.now(); R.botMove(s4, R.current(s4), rngOf(9), { k: 8 }); ok(Date.now() - t1 < 1500, '4인 첫 수(끝까지 80수를 봄)도 빠름', Date.now() - t1); }
console.log(failN ? `FAILED ${failN} (passed ${pass})` : `rules OK ${pass}/${pass}`);
process.exit(failN ? 1 : 0);
