// 업데이트 순간에 하고 있던 v6 판(예전 규칙: 14턴 · 진열대 4장)을 그대로 만들어 넣는 SQL을 출력. usage: node v6room.mjs <이미 둔 턴 수>
const R6 = await import(process.env.LC_RULES6 || '/home/claude/lc20/server/rules6.mjs');
const ID = { a: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', b: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb' }, N = +(process.argv[2] || 6);
const seats = [{ id: ID.a, name: '아라', pet: 'hamster' }, { id: ID.b, name: '바다', pet: 'maltese' }];
const s = R6.createMatch({ seats, decks: seats.map((x) => R6.freeDeck(x.pet)), pool: R6.poolDeck(2), gid: 'old6' + Date.now().toString(36).slice(-4) });
for (let i = 0; i < N; i++) { const c = R6.current(s), mv = R6.simpleMove(s, c, Math.random, 2); if (!R6.act(s, c, mv).ok) throw new Error('move'); }      // 사람이 둔 턴으로 (auto 표시 없음)
const views = [0, 1].map((i) => R6.viewFor(s, i)), q = (o) => JSON.stringify(o).replace(/'/g, "''");
console.log(`insert into yut_private.lc_rooms (host_id, members, seat_ids, status, state, views) values ('${ID.a}', array['${ID.a}','${ID.b}']::uuid[], array['${ID.a}','${ID.b}']::uuid[], 'playing', '${q(s)}'::jsonb, '${q(views)}'::jsonb)`);
