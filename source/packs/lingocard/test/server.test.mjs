// 링고카드 서버 시험 — 진짜 logic.ts + 마이그레이션 303을 PGlite에 올린 가짜 서버(mock_lingocard.mjs)로 2~4인 초대·시작·턴·이탈을 확인
//   실행: cd packs/lingocard/test && node server.test.mjs
import { spawn } from 'node:child_process';
import * as R from '../game/rules.mjs';
const PORT = 8794, B = 'http://127.0.0.1:' + PORT;
const srv = spawn(process.execPath, ['mock_lingocard.mjs', String(PORT)], { cwd: new URL('.', import.meta.url).pathname, stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((ok) => srv.stdout.on('data', (d) => { if (String(d).includes('mock lingocard on')) ok(); }));
let pass = 0, failN = 0;
const ok = (c, name, extra) => { if (process.env.V) console.log(c ? 'ok  ' : 'FAIL', name); if (c) pass++; else { failN++; console.log('FAIL', name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 400)); } };
const post = async (path, who, body) => { const r = await fetch(B + path, { method: 'POST', headers: { Authorization: 'Bearer tok-' + who, 'content-type': 'application/json' }, body: JSON.stringify(body || {}) }); return { status: r.status, ...(await r.json()) }; };
let n = 0;
const cmd = (who, action, v = {}, id) => post('/functions/v1/lingocard', who, { action, ...v, commandId: id || 'c' + (++n) });
const snap = async (who) => (await post('/rest/v1/rpc/lingocard_state', who, { p_known: null })).snap;
const raw = async () => (await (await fetch(B + '/__room')).json());
const get = (p) => fetch(B + p).then((r) => r.json());
const ID = { a: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', b: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', c: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', d: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd', e: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee' };
const who = (id) => Object.keys(ID).find((k) => ID[k] === id);
async function reset() { await get('/__reset'); for (const u of 'abcde') await cmd(u, 'connect', { name: u.toUpperCase(), pet: 'pom' }); }
const inviteOf = async (u) => (await snap(u)).invites[0];
async function lobby(host, guests) {
  for (const g of guests) ok((await cmd(host, 'invite', { friendId: ID[g] })).status === 200, 'invite ' + g);
  for (const g of guests) { const it = await inviteOf(g); ok((await cmd(g, 'respond', { inviteId: it.id, accept: true })).status === 200, g + ' accepts'); }
}
/* 사람처럼 두기: 내 화면(view)만 보고 — 같은 장면 3장 이상이면 붙이고, 아니면 맞는 사진을 가져옴 (끝이 가까우면 있는 대로 붙임) */
function pick(v) {
  const by = {}; v.hand.forEach((c) => { (by[c.s] = by[c.s] || []).push(c.id); });
  let best = null; for (const t of v.shelf) { const g = by[t.s]; if (g && (!best || g.length > best.hand.length)) best = { kind: 'meld', shelf: t.id, hand: g }; }
  if (best && (best.hand.length >= 2 || v.turn >= v.n * 6)) return best;
  if (v.hand.length < 6) { let tb = v.shelf[0], tv = -1; for (const t of v.shelf) { const val = (by[t.s] || []).length * 10 + t.r; if (val > tv) { tv = val; tb = t; } } return { kind: 'take', shelf: tb.id, hand: [] }; }
  return best || { kind: 'tidy', shelf: v.shelf[0].id, hand: [v.hand[0].id] };
}
async function playOut(players, check) {
  for (let k = 0; k < 200; k++) {
    let any = false;
    for (const u of players) {
      const s = await snap(u); const v = s.room && s.room.view;
      if (!v || v.phase !== 'play') continue;
      if (v.cur !== v.me) continue;
      any = true; const mv = pick(v);
      const r = await cmd(u, 'act', { ...mv, roomId: s.room.id, turn: v.turn });
      if (r.status !== 200) { ok(false, 'act ' + u, r); return; }
      if (check) await check(u, v, r);
    }
    if (!any) { const s = await snap(players[0]); if (s.room && s.room.view && s.room.view.phase === 'over') return s.room.view; }
  }
  return null;
}

// 1. 초대: 최대 3명 · 중복 · 자기 자신 · 친구 아님 · 만석
await reset();
ok((await cmd('a', 'invite', { friendId: ID.a })).status === 403, 'self invite rejected');
ok((await cmd('b', 'invite', { friendId: ID.e })).status === 403, 'non-friend rejected');
await cmd('a', 'invite', { friendId: ID.b }); ok((await cmd('a', 'invite', { friendId: ID.b })).status === 409, 'duplicate invite rejected');
await cmd('a', 'invite', { friendId: ID.c }); await cmd('a', 'invite', { friendId: ID.d });
let r = await cmd('a', 'invite', { friendId: ID.e }); ok(r.status === 409 && /4명/.test(r.error), 'fourth invite (5 people) rejected', r);
let s = await snap('a'); ok(s.room.status === 'lobby' && s.room.members.length === 1 && s.room.waiting.length === 3, 'host lobby: 1 member, 3 waiting', s.room);
ok((await snap('b')).invites.length === 1 && (await snap('b')).invites[0].fromName === 'A', 'b sees invite from A');
// 만료된 초대
await get('/__expire');
r = await cmd('b', 'respond', { inviteId: (await raw0()).b, accept: true }); ok(r.status === 409 && /끝났/.test(r.error), 'expired invite cannot be accepted', r);
async function raw0() { const inv = await get('/__invites'); const o = {}; for (const i of inv) o[who(i.to_id)] = i.id; return o; }
ok((await snap('c')).invites.length === 0, 'expired invite hidden');
// 다시 초대 → 수락 → 중복 수락은 한 번만
await reset(); await lobby('a', ['b']);
s = await snap('b'); ok(s.room && s.room.members.map((m) => m.id).join() === [ID.a, ID.b].join() && s.room.hostId === ID.a, 'b joined, host a');
ok((await cmd('b', 'invite', { friendId: ID.c })).status === 409, 'only host invites');
ok((await cmd('b', 'start', { roomId: s.room.id })).status === 409, 'only host starts');
// 동시 수락: 남은 자리가 하나일 때 (c·d 초대 → 둘 다 수락 신호가 같이 와도 4명을 넘지 않음)
await cmd('a', 'invite', { friendId: ID.c }); await cmd('a', 'invite', { friendId: ID.d });
const ic = await inviteOf('c'), id_ = await inviteOf('d');
const [rc, rd] = await Promise.all([cmd('c', 'respond', { inviteId: ic.id, accept: true }), cmd('d', 'respond', { inviteId: id_.id, accept: true })]);
s = await snap('a'); ok(rc.status === 200 && rd.status === 200 && s.room.members.length === 4, 'two accepts at once → 4 seats exactly', s.room.members.length);
ok((await cmd('a', 'invite', { friendId: ID.e })).status === 409, 'full room: no more invites');
// 2. 시작: 좌석 순서·규칙 버전 확정, 4인 한 판 56턴
const room0 = s.room.id;
r = await cmd('a', 'start', { roomId: room0 }); ok(r.status === 200 && r.snapshot.room.status === 'playing', 'host starts with 4', r.error);
let rw = (await raw())[0]; ok(rw.seat_ids.length === 4 && new Set(rw.seat_ids).size === 4 && rw.state.v === R.RULES && rw.state.n === 4, 'seats + rule version fixed at start');
ok(R.audit(rw.state) === 128 && rw.state.shelf.length === 4 && rw.state.pool.length === 60 && rw.state.v === 6 && new Set(rw.state.goals).size === 4, '4p deal: 128 cards, shelf 4, pool 60, rules v5, 4 different secret goals');
// 화면에는 남의 손패·덱이 없음
for (const u of 'abcd') {
  const sn = await snap(u), txt = JSON.stringify(sn), seat = rw.seat_ids.indexOf(ID[u]);
  const hidden = rw.state.hands.flatMap((h, i) => (i === seat ? [] : h.filter((id) => !rw.state.known[i].includes(id)))).concat(rw.state.decks.flat(), rw.state.pool.slice(1));      // v5: 공용 덱 맨 위 1장은 모두에게 보임
  ok(sn.room.seat === seat && sn.room.view.me === seat && sn.room.view.hand.length === 3 && hidden.every((cid) => !txt.includes('"' + cid + '"')), u + ': own hand only, no hidden ids');
  ok(sn.room.view.goal === rw.state.goals[seat] && !txt.includes('"goals"') && sn.room.view.next && sn.room.view.next.id === rw.state.pool[0] && rw.state.goals.filter((g, i) => i !== seat).every((g) => g === sn.room.view.goal || !txt.includes('"goal":"' + g + '"')), u + ': 내 비밀 목표만 보임 · 덱 맨 위 1장 공개');
  const L = sn.room.view.poolLeft, sum = L && R.SCENES.reduce((t, sc) => t + L[sc][0] + L[sc][1] + L[sc][2], 0);
  ok(L && sum === 60 && sum === sn.room.view.pool && R.SCENES.every((sc) => JSON.stringify(L[sc]) === JSON.stringify(R.poolLeft(rw.state)[sc])), u + ': 공용 덱 남은 사진 표 (장면 × 별 · 합 60) — 카드 ID·순서는 없음', L);
}
// 같은 턴 두 번 (같은 요청 번호) → 한 번만 · 오래된 턴 번호 → 거절 · 내 차례 아님 → 거절
{
  const cur = rw.seat_ids[R.current(rw.state)], u = who(cur), v = (await snap(u)).room.view, mv = pick(v);
  const other = who(rw.seat_ids[(R.current(rw.state) + 1) % 4]), ov = (await snap(other)).room.view;
  ok((await cmd(other, 'act', { kind: 'take', hand: [], shelf: ov.shelf[0].id, roomId: room0, turn: v.turn })).status === 409, 'not your turn rejected');
  const [x1, x2] = await Promise.all([cmd(u, 'act', { ...mv, roomId: room0, turn: v.turn }, 'dup-1'), cmd(u, 'act', { ...mv, roomId: room0, turn: v.turn }, 'dup-1')]);
  rw = (await raw())[0]; ok(x1.status === 200 && x2.status === 200 && rw.state.turn === 1, 'double tap (same request id) applied once', [x1.status, x2.status, rw.state.turn]);
  const u2 = who(rw.seat_ids[R.current(rw.state)]), v2 = (await snap(u2)).room.view;
  r = await cmd(u2, 'act', { ...pick(v2), roomId: room0, turn: 0 }); ok(r.status === 409 && /바뀌었/.test(r.error), 'stale turn number → refresh and pick again', r);
  r = await cmd(u2, 'act', { kind: 'take', hand: [], shelf: 'c99', roomId: room0, turn: v2.turn }); ok(r.status === 409 && /이미 없어요/.test(r.error), 'card no longer on shelf → rejected', r);
  const wrong = v2.shelf.find((t) => t.s !== v2.hand[0].s); if (wrong) { r = await cmd(u2, 'act', { kind: 'meld', hand: [v2.hand[0].id], shelf: wrong.id, roomId: room0, turn: v2.turn }); ok(r.status === 409 && /같은 컬러/.test(r.error), 'different scene meld rejected', r); }
  r = await cmd(u2, 'act', { kind: 'pair', hand: [v2.hand[0].id], shelf: v2.shelf[0].id, roomId: room0, turn: v2.turn }); ok(r.status === 409, 'old-rule action kind rejected', r);
}
let fin = await playOut(['a', 'b', 'c', 'd'], async () => { const x = (await raw())[0]; if (x.state.phase === 'play') R.audit(x.state); });
rw = (await raw())[0];
ok(fin && rw.status === 'finished' && rw.state.turn === 56 && rw.state.pool.length === 4 && rw.state.decks.every((d) => d.length <= 13) && rw.state.shelf.length === 4 && rw.state.hands.every((h) => h.length <= 6) && R.audit(rw.state) === 128, '4p normal end: 56 turns, pool 4, shelf 4, 128 cards', rw.state && { turn: rw.state.turn, pool: rw.state.pool.length });
ok(fin && fin.result && fin.result.ending === 'normal' && fin.result.winners.length >= 1 && fin.result.parts.every((p, i) => p.total === p.meld + p.king + p.complete + p.goal + p.rest && p.rest === -rw.state.hands[i].length && fin.result.scores[i] === p.total) && fin.result.kings.length === 4 && fin.result.goals.join() === rw.state.goals.join(), 'result: winners + 합계 = 묶음 + 왕 + 완성 + 목표 − 남은 손패 · 목표 공개', fin && fin.result);
// 한 판 더 → 같은 사람들과 대기실
r = await cmd('b', 'again', { roomId: room0 }); s = await snap('a'); ok(s.room.status === 'lobby' && s.room.members.length === 4 && !s.room.view, 'again → back to lobby with the same 4');
// 3. 2인·3인 끝까지 (14/21턴) + 소장 카드
await reset();
await fetch(B + '/__save?u=a', { method: 'POST', body: JSON.stringify({ S: { album: { cards: [{ n: 1, m: 'bowl', rarity: 2, breed: 'golden', st: 'adult' }, { n: 2, m: 'brick-fair', rarity: 3, breed: 'sloth', st: 'adult' }, { n: 3, m: 'starship', rarity: 3, breed: 'pom', st: 'adult' }] } } }) });
await lobby('a', ['b']); s = await snap('a'); await cmd('a', 'start', { roomId: s.room.id });
rw = (await raw())[0]; const seatA = rw.seat_ids.indexOf(ID.a);
const owned = Object.entries(rw.state.cards).filter(([k, c]) => k.startsWith('p' + seatA + '-') && c.own).map(([, c]) => c.m + ':' + c.b).sort();
ok(owned.join() === 'bowl:golden,brick-fair:sloth,starship:pom', 'owned photocards slotted from cloud save (all three map to a color)', owned);
ok(R.audit(rw.state) === 64 && rw.state.pool.length === 28, '2p deal 64 / pool 28');
fin = await playOut(['a', 'b']); rw = (await raw())[0];
ok(fin && rw.state.turn === 28 && rw.state.pool.length === 0 && R.audit(rw.state) === 64, '2p normal end: 28 turns, pool 0');
ok(fin && (fin.result.tie === null || fin.result.tie === 'draw'), '2p tie is draw', fin && fin.result);
await reset(); await lobby('a', ['b', 'c']); s = await snap('a'); await cmd('a', 'start', { roomId: s.room.id });
fin = await playOut(['a', 'b', 'c']); rw = (await raw())[0];
ok(fin && rw.state.turn === 42 && rw.state.pool.length === 2 && R.audit(rw.state) === 96, '3p normal end: 42 turns, pool 2, 96 cards');
// 4. 시작과 수락이 겹침 → 시작이 확정한 사람만
await reset(); await lobby('a', ['b', 'c']); await cmd('a', 'invite', { friendId: ID.d });
s = await snap('a'); const inv = await inviteOf('d');
const [st, ac] = await Promise.all([cmd('a', 'start', { roomId: s.room.id }), cmd('d', 'respond', { inviteId: inv.id, accept: true })]);
rw = (await raw())[0];
ok(st.status === 200 && rw.status === 'playing' && rw.seat_ids.length === rw.state.n && rw.members.length === rw.seat_ids.length && rw.seat_ids.every((x) => rw.members.includes(x)) && ((ac.status === 200 && rw.state.n === 4) || (ac.status === 409 && rw.state.n === 3)), 'start vs accept race: seats = confirmed members only', { st: st.status, ac: ac.status, n: rw.state.n });
ok((await get('/__invites')).length === 0, 'start closes remaining invites');
// 5. 이탈: 차례인 사람이 끊김(45초) → 이탈 확정 · AI가 남은 차례 · 우승 자격 없음 / 혼자 남으면 기권승
await reset(); await lobby('a', ['b', 'c']); s = await snap('a'); await cmd('a', 'start', { roomId: s.room.id });
rw = (await raw())[0];
for (let k = 0; k < 6; k++) {      // c 차례가 올 때까지 둠
  rw = (await raw())[0]; if (rw.seat_ids[R.current(rw.state)] === ID.c) break;
  const u = who(rw.seat_ids[R.current(rw.state)]), v = (await snap(u)).room.view; await cmd(u, 'act', { ...pick(v), roomId: rw.id, turn: v.turn });
}
rw = (await raw())[0]; const cSeat = rw.seat_ids.indexOf(ID.c), tBefore = rw.state.turn;
ok(rw.seat_ids[R.current(rw.state)] === ID.c, 'c to move');
r = await cmd('a', 'nudge', { roomId: rw.id, turn: rw.state.turn }); ok(r.status === 409, 'nudge too early refused', r);
await get('/__age?u=c&s=60');
r = await cmd('a', 'nudge', { roomId: rw.id, turn: rw.state.turn }); rw = (await raw())[0];
ok(r.status === 200 && rw.state.seats[cSeat].left && !rw.members.includes(ID.c) && rw.state.turn > tBefore && rw.state.log.some((e) => e.seat === cSeat && e.auto), 'away 45s+ → seat left, AI played its turn', { st: r.status, left: rw.state.seats[cSeat].left });
s = await snap('a'); ok(s.room.view.seats[cSeat].left === true && s.room.status === 'playing', 'others see the left seat, game goes on');
fin = await playOut(['a', 'b']); rw = (await raw())[0];
ok(fin && rw.state.turn === 42 && rw.state.result.ending === 'normal' && !rw.state.result.winners.includes(cSeat), '3p with a left seat: ends at 42, left seat cannot win', rw.state.result);
await reset(); await lobby('a', ['b']); s = await snap('a'); await cmd('a', 'start', { roomId: s.room.id });
r = await cmd('b', 'leave'); rw = (await raw())[0]; s = await snap('a');
ok(rw.status === 'finished' && s.room.view.result.ending === 'forfeit' && s.room.view.result.winners.join() === String(rw.seat_ids.indexOf(ID.a)), '2p: one leaves → forfeit win for the other', s.room.view.result);
// 6. 오래 안 두면 그 턴만 AI (이탈은 아님)
await reset(); await lobby('a', ['b']); s = await snap('a'); await cmd('a', 'start', { roomId: s.room.id });
rw = (await raw())[0]; const mover = who(rw.seat_ids[R.current(rw.state)]), other = mover === 'a' ? 'b' : 'a';
await get('/__stale?s=70');
r = await cmd(other, 'nudge', { roomId: rw.id, turn: rw.state.turn }); rw = (await raw())[0];
ok(r.status === 200 && rw.state.turn === 1 && !rw.state.seats.some((x) => x.left), 'idle 60s+ → AI plays that one turn, no one leaves', r.error);
// 6a. 한 턴 15초: 차례인 사람 본인도 시간이 지나면 알림 → 그 턴만 간단한 수 · 시간 전에는 거절
{ rw = (await raw())[0]; const me2 = who(rw.seat_ids[R.current(rw.state)]), t1 = rw.state.turn;
  r = await cmd(me2, 'nudge', { roomId: rw.id, turn: t1 }); ok(r.status === 409, 'self nudge before 15s refused', r);
  await get('/__stale?s=16');
  r = await cmd(me2, 'nudge', { roomId: rw.id, turn: t1 }); rw = (await raw())[0];
  ok(r.status === 200 && rw.state.turn === t1 + 1 && rw.state.log.some((e) => e.n === t1 + 1 && e.auto) && !rw.state.seats.some((x) => x.left), 'self nudge after 15s → simple move for that turn', r.error);
  r = await cmd(me2 === 'a' ? 'b' : 'a', 'nudge', { roomId: rw.id, turn: t1 }); ok(r.status === 409, 'old turn nudge refused (no double move)', r); }
// 6b. 가져간 사진은 남에게 공개 · 덱에서 뽑은 사진은 비공개
await reset(); await lobby('a', ['b']); s = await snap('a'); await cmd('a', 'start', { roomId: s.room.id });
rw = (await raw())[0]; { const u = who(rw.seat_ids[R.current(rw.state)]), o2 = u === 'a' ? 'b' : 'a', v = (await snap(u)).room.view; const tk = v.shelf[1];
  r = await cmd(u, 'act', { kind: 'take', hand: [], shelf: tk.id, roomId: rw.id, turn: v.turn }); const ov = (await snap(o2)).room.view;
  ok(r.status === 200 && ov.seats[1 - ov.me].known.length === 1 && ov.seats[1 - ov.me].known[0].id === tk.id && ov.seats[1 - ov.me].hand === 5 && ov.last.drew === true, 'taken card is public to others, drawn card is not', ov.last); }
// 7. 대기실: 손님이 나가면 자리만 비고, 방장이 나가면 닫힘
await reset(); await lobby('a', ['b', 'c']); await cmd('c', 'leave'); s = await snap('a'); ok(s.room.members.length === 2 && s.room.status === 'lobby', 'guest leaves lobby → seat freed');
await cmd('a', 'leave'); s = await snap('b'); ok(!s.room, 'host leaves lobby → room closed');

srv.kill();
console.log(failN ? `FAILED ${failN} (passed ${pass})` : `server OK ${pass}/${pass}`);
process.exit(failN ? 1 : 0);
