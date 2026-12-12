// 오목 서버 검증 — 가짜 Postgres(PGlite)에 마이그레이션 302를 올리고, 실제 함수 코드(logic.ts)의 명령을 그대로 돌림.
//   실행: cd packs/omok/test && node server_pglite.mjs   (node_modules → PGlite 설치 폴더 링크 필요)
import { PGlite } from '@electric-sql/pglite';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import * as RS from '../../../supabase/functions/omok/rules.mjs';
import { execute } from '../../../supabase/functions/omok/logic.ts';
const require = createRequire(import.meta.url);
const ENGINE = require('../game/engine.js');

const db = new PGlite();
await db.exec(`create role anon; create role authenticated; create schema auth; create schema yut_private;
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
create table yut_private.players (id uuid primary key, name text, pet text, seen_at timestamptz default now());
create table yut_private.receipts (user_id uuid, command_id text, primary key (user_id, command_id));
create table public.friends (a uuid, b uuid, status text);
create table public.board (user_id uuid primary key, nick text, pet jsonb);`);
await db.exec(fs.readFileSync(new URL('../../../supabase/migrations/302_omok.sql', import.meta.url), 'utf8'));
const A = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', B = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', C = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', D = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
await db.exec(`insert into yut_private.players (id, name, pet) values ('${A}','가','maltese'),('${B}','나','red_panda'),('${C}','다','capybara'),('${D}','라','maltese');
insert into public.friends values ('${A}','${B}','accepted'),('${A}','${C}','accepted'),('${B}','${C}','accepted');
insert into public.board values ('${B}','나나','{"breed":"red_panda"}');`);

// postgres.js 흉내: 태그 템플릿 + .json
function mk(q) {
  const tag = (strings, ...vals) => {
    let text = strings[0]; const params = [];
    vals.forEach((v, i) => { params.push(v && v.__json !== undefined ? JSON.stringify(v.__json) : v); text += '$' + params.length + strings[i + 1]; });
    return q.query(text, params).then((r) => r.rows);
  };
  tag.json = (x) => ({ __json: x });
  return tag;
}
let cmdSeq = 0;
class Fail extends Error {}
// index.ts 의 처리와 같은 순서: 접속 확인 → 영수증(같은 번호는 한 번만) → execute → 스냅샷
async function cmd(uid, body, commandId) {
  let err = null;
  try {
    await db.transaction(async (t) => {
      const tx = mk(t);
      const [me] = await tx`select id from yut_private.players where id = ${uid} for update`;
      if (!me) throw Object.assign(new Error('먼저 접속해 주세요.'), { status: 409 });
      const fresh = await tx`insert into yut_private.receipts (user_id, command_id) values (${uid}, ${'om:' + (commandId || 'c' + ++cmdSeq)}) on conflict do nothing returning 1`;
      await tx`update yut_private.players set seen_at = now() where id = ${uid}`;
      if (!fresh.length) return;
      await execute(tx, uid, body);
    });
  } catch (e) { err = e; }
  const snap = (await db.query('select yut_private.om_snapshot($1::uuid) as s', [uid])).rows[0].s;
  return { err, snap, status: err && err.status };
}
const snapOf = async (uid) => (await db.query('select yut_private.om_snapshot($1::uuid) as s', [uid])).rows[0].s;
const results = [];
const ok = (name, cond, info) => { results.push({ name, ok: !!cond, info }); };
const roomRow = async () => (await db.query('select * from yut_private.om_rooms order by updated_at desc limit 1')).rows[0];
const touch = (...ids) => db.exec(`update yut_private.players set seen_at = now() where id in (${ids.map((i) => `'${i}'`).join(',')})`);

// 1) 초대
await touch(A, B, C);
let r = await cmd(A, { action: 'invite', friendId: D });
ok('친구 아닌 사람은 초대 못 함 (403)', r.status === 403, r.err?.message);
await db.exec(`update yut_private.players set seen_at = now() - interval '5 minutes' where id = '${B}'`);
r = await cmd(A, { action: 'invite', friendId: B });
ok('접속 안 한 친구는 초대 못 함 (409)', r.status === 409, r.err?.message);
await touch(B);
r = await cmd(A, { action: 'invite', friendId: B });
ok('초대 성공: 대기실 lobby + waiting=[B]', !r.err && r.snap.room.status === 'lobby' && r.snap.room.waiting[0] === B && r.snap.room.members.length === 1, JSON.stringify(r.snap.room));
let sb = await snapOf(B);
ok('B에게 초대 카드 데이터 (보낸 사람 이름·펫·방)', sb.invites.length === 1 && sb.invites[0].fromId === A && sb.invites[0].fromPet === 'maltese' && sb.invites[0].fromName === '가', JSON.stringify(sb.invites));
ok('친구 목록: 보드 닉네임 우선, 온라인 표시', sb.friends.some((f) => f.id === A && f.online === true), JSON.stringify(sb.friends));
r = await cmd(A, { action: 'invite', friendId: B });
sb = await snapOf(B);
ok('같은 친구에게 다시 초대하면 이전 초대는 사라지고 하나만 남음', !r.err && sb.invites.length === 1 && (await db.query('select count(*)::int n from yut_private.om_rooms')).rows[0].n === 1, r.err?.message + JSON.stringify(sb.invites));

// 2) 거절
let inviteId = sb.invites[0].id;
r = await cmd(B, { action: 'respond', inviteId, accept: false });
ok('거절: B 초대 사라짐', !r.err && r.snap.invites.length === 0 && r.snap.room === null, JSON.stringify(r.snap));
let sa = await snapOf(A);
ok('거절 후 A: 대기실은 남고 waiting 비어 있음 (화면이 친구 선택으로 돌아감)', sa.room && sa.room.status === 'lobby' && sa.room.waiting.length === 0, JSON.stringify(sa.room));

// 3) 취소
r = await cmd(A, { action: 'invite', friendId: B });
sb = await snapOf(B); inviteId = sb.invites[0].id;
r = await cmd(A, { action: 'cancel' });
ok('취소: A 대기실 삭제', !r.err && r.snap.room === null, JSON.stringify(r.snap.room));
sb = await snapOf(B);
ok('취소: B 초대 사라짐', sb.invites.length === 0);
r = await cmd(B, { action: 'respond', inviteId, accept: true });
ok('취소된 초대를 수락하면 409 (초대가 끝났어요)', r.status === 409 && /초대가 끝났어요/.test(r.err.message), r.err?.message);

// 4) 수락 → 대국 시작
await cmd(A, { action: 'invite', friendId: B });
sb = await snapOf(B); inviteId = sb.invites[0].id;
r = await cmd(B, { action: 'respond', inviteId, accept: true });
ok('수락: B room playing, 이동 0, seat=1', !r.err && r.snap.room.status === 'playing' && r.snap.room.seat === 1 && r.snap.room.view.moves.length === 0, JSON.stringify(r.snap.room));
sa = await snapOf(A);
ok('A도 같은 방 (seat 0), 두 멤버 모두 이름·펫 표시', sa.room.id === r.snap.room.id && sa.room.seat === 0 && sa.room.members.length === 2 && sa.room.members[1].pet === 'red_panda', JSON.stringify(sa.room.members));
ok('수락 뒤 초대 줄 전부 정리', (await db.query('select count(*)::int n from yut_private.om_invites')).rows[0].n === 0);
const first = sa.room.view.first;
ok('선공(흑) 자리는 0 또는 1', first === 0 || first === 1);
const seatOfBlack = first, seatOfWhite = 1 - first;
const uidAt = (seat) => seat === 0 ? A : B;
let rev = sa.room.rev;

// 5) 착수 검증
r = await cmd(uidAt(seatOfWhite), { action: 'move', roomId: sa.room.id, rev, row: 7, col: 7 });
ok('후공이 먼저 두면 거절 (내 차례 아님)', r.status === 409 && /차례/.test(r.err.message), r.err?.message);
r = await cmd(uidAt(seatOfBlack), { action: 'move', roomId: sa.room.id, rev, row: 15, col: 3 });
ok('판 밖 좌표 거절', r.status === 409, r.err?.message);
r = await cmd(uidAt(seatOfBlack), { action: 'move', roomId: sa.room.id, rev, row: 2.5, col: 3 });
ok('정수 아닌 좌표 거절', r.status === 409, r.err?.message);
r = await cmd(uidAt(seatOfBlack), { action: 'move', roomId: sa.room.id, rev: rev + 5, row: 7, col: 7 });
ok('틀린 이전 상태 번호(rev) 거절', r.status === 409 && /게임이 바뀌었어요/.test(r.err.message), r.err?.message);
r = await cmd(uidAt(seatOfBlack), { action: 'move', roomId: sa.room.id, rev, row: 7, col: 7 }, 'dbl-1');
ok('정상 착수: moves=[[7,7]], rev+1', !r.err && r.snap.room.view.moves.length === 1 && r.snap.room.rev === rev + 1, JSON.stringify(r.snap.room.view));
const r2 = await cmd(uidAt(seatOfBlack), { action: 'move', roomId: sa.room.id, rev, row: 7, col: 7 }, 'dbl-1');
ok('같은 요청 번호 재전송(더블탭·재시도)은 한 번만 적용', !r2.err && r2.snap.room.view.moves.length === 1 && r2.snap.room.rev === rev + 1);
r = await cmd(uidAt(seatOfBlack), { action: 'move', roomId: sa.room.id, rev: rev + 1, row: 7, col: 8 });
ok('흑이 연속으로 두면 거절', r.status === 409, r.err?.message);
r = await cmd(uidAt(seatOfWhite), { action: 'move', roomId: sa.room.id, rev: rev + 1, row: 7, col: 7 });
ok('이미 놓인 자리 거절', r.status === 409 && /이미 오목알/.test(r.err.message), r.err?.message);
r = await cmd(uidAt(seatOfWhite), { action: 'move', roomId: 'ffffffff-ffff-4fff-8fff-ffffffffffff', rev: rev + 1, row: 0, col: 0 });
ok('다른 방 번호 거절', r.status === 409, r.err?.message);
r = await cmd(C, { action: 'move', roomId: sa.room.id, rev: rev + 1, row: 0, col: 0 });
ok('방 밖의 사람은 못 둠', r.status === 409, r.err?.message);

// 6) 승리 (가로 다섯)
async function sequence(list) {      // list: [행,열] 번갈아 (흑부터), 현재 방의 최신 snapshot 기준
  let snap = await snapOf(A), result = null;
  for (let i = 0; i < list.length; i++) {
    const rm = snap.room, mv = rm.view.moves.length, turnSeat = mv % 2 === 0 ? rm.view.first : 1 - rm.view.first;
    result = await cmd(uidAt(turnSeat), { action: 'move', roomId: rm.id, rev: rm.rev, row: list[i][0], col: list[i][1] });
    if (result.err) return result;
    snap = await snapOf(A);
  }
  return result;
}
// 이어서 둔다: 현재 [7,7] 흑 1개 → 백 (0,0), 흑 (7,8), 백 (0,2), 흑 (7,9), 백 (0,4), 흑 (7,10), 백 (0,6), 흑 (7,11)
r = await sequence([[0, 0], [7, 8], [0, 2], [7, 9], [0, 4], [7, 10], [0, 6], [7, 11]]);
sa = await snapOf(A);
ok('가로 다섯: status finished, winner = 흑 자리, ending five', sa.room.status === 'finished' && sa.room.view.winner === seatOfBlack && sa.room.view.ending === 'five', JSON.stringify(sa.room.view));
r = await cmd(uidAt(seatOfWhite), { action: 'move', roomId: sa.room.id, rev: sa.room.rev, row: 9, col: 9 });
ok('끝난 판에는 못 둠', r.status === 409, r.err?.message);

// 7) 한 판 더 (양쪽 동의, 선후공 교대)
r = await cmd(uidAt(seatOfWhite), { action: 'again', roomId: sa.room.id });
ok('한 쪽만 한 판 더: 아직 finished, again 플래그 하나', !r.err && r.snap.room.status === 'finished' && r.snap.room.view.again[seatOfWhite] === true && r.snap.room.view.again[seatOfBlack] === false, JSON.stringify(r.snap.room.view.again));
const revA = r.snap.room.rev;
r = await cmd(uidAt(seatOfWhite), { action: 'again', roomId: sa.room.id });
ok('같은 사람이 다시 눌러도 변화 없음 (rev 그대로)', !r.err && r.snap.room.rev === revA);
r = await cmd(uidAt(seatOfBlack), { action: 'again', roomId: sa.room.id });
ok('둘 다 동의하면 새 판: moves 비고 선공이 서로 바뀜, games=2', !r.err && r.snap.room.status === 'playing' && r.snap.room.view.moves.length === 0 && r.snap.room.view.first === seatOfWhite && r.snap.room.view.games === 2 && r.snap.room.view.again.every((x) => x === false), JSON.stringify(r.snap.room.view));

// 8) 6목도 승리 + 대각선 · 무승부는 아래 별도
const f2 = r.snap.room.view.first;
await db.exec(`update yut_private.om_rooms set state = jsonb_set(state, '{moves}', '[]'), status = 'playing'`);
{
  // 흑: 행 3 열 0,1,2,4,5 → 3번째 칸(열 3)에 두면 6목. 백은 행 10 에 흩어 두기
  const blacks = [[3, 0], [3, 1], [3, 2], [3, 4], [3, 5]], whites = [[10, 0], [10, 2], [10, 4], [10, 6], [10, 8]];
  const list = []; for (let i = 0; i < 5; i++) { list.push(blacks[i], whites[i]); } list.push([3, 3]);
  const res = await sequence(list);
  const s = (await snapOf(A)).room;
  ok('6목(여섯 개 이상 연속)도 승리', !res.err && s.status === 'finished' && s.view.winner === f2 && s.view.ending === 'five', res.err?.message + JSON.stringify(s.view));
}
// 대각선(\\ 와 /) 승리
for (const [name, mk5] of [['대각선 \\', (i) => [2 + i, 3 + i]], ['대각선 /', (i) => [10 - i, 3 + i]]]) {
  await db.exec(`update yut_private.om_rooms set state = jsonb_set(jsonb_set(state, '{moves}', '[]'), '{winner}', '-1'), status = 'playing'`);
  const list = []; for (let i = 0; i < 5; i++) { list.push(mk5(i)); if (i < 4) list.push([13, i * 2]); }
  const res = await sequence(list);
  const s = (await snapOf(A)).room;
  ok(name + ' 다섯 승리', !res.err && s.status === 'finished' && s.view.winner === f2, res.err?.message);
}
// 네 개까지는 승리 아님
await db.exec(`update yut_private.om_rooms set state = jsonb_set(jsonb_set(state, '{moves}', '[]'), '{winner}', '-1'), status = 'playing'`);
{
  const list = [[5, 0], [14, 0], [5, 1], [14, 2], [5, 2], [14, 4], [5, 3]];
  const res = await sequence(list); const s = (await snapOf(A)).room;
  ok('네 개 연속은 승리 아님', !res.err && s.status === 'playing' && s.view.winner === -1);
}

// 9) 무승부 — 다섯이 한 번도 안 생기는 가득 찬 판 (225번째 수가 마지막 빈자리)
{
  const col = (r, c) => (((c >> 1) + r) % 2);
  const zero = [], one = [];
  for (let rr = 0; rr < 15; rr++) for (let cc = 0; cc < 15; cc++) (col(rr, cc) === 0 ? zero : one).push([rr, cc]);
  const [blackCells, whiteCells] = zero.length === 113 ? [zero, one] : [one, zero];
  ok('무승부 판 준비: 흑 113·백 112', blackCells.length === 113 && whiteCells.length === 112, zero.length + '/' + one.length);
  const list = []; for (let i = 0; i < 113; i++) { list.push(blackCells[i]); if (i < 112) list.push(whiteCells[i]); }
  // 서버 판정과 클라이언트 엔진이 같은지도 같이: 같은 순서를 엔진에 넣어 봄
  const g = ENGINE.createGame(); let engineOk = true; for (const [rr, cc] of list) engineOk = engineOk && ENGINE.play(g, rr, cc);
  ok('같은 판을 클라이언트 엔진에 넣어도 무승부', engineOk && g.draw && !g.winner && g.moves.length === 225);
  await db.exec(`update yut_private.om_rooms set state = jsonb_set(jsonb_set(state, '{moves}', '[]'), '{winner}', '-1'), status = 'playing'`);
  const res = await sequence(list);
  const s = (await snapOf(A)).room;
  ok('서버: 225수에 무승부 (finished, draw, winner -1)', !res.err && s.status === 'finished' && s.view.draw === true && s.view.winner === -1 && s.view.ending === 'draw' && s.view.moves.length === 225, res.err?.message + ' ' + JSON.stringify({ n: s.view.moves.length, st: s.status }));
}

// 10) 끝난 방에서 한 판 더 → 새 판 → 중간에 나가기 = 기권
sa = (await snapOf(A)).room;
await cmd(A, { action: 'again', roomId: sa.id }); r = await cmd(B, { action: 'again', roomId: sa.id });
ok('무승부 뒤에도 한 판 더 가능', !r.err && r.snap.room.status === 'playing' && r.snap.room.view.moves.length === 0, r.err?.message);
r = await sequence([[7, 7], [7, 8]]);
r = await cmd(B, { action: 'leave' });
sa = await snapOf(A);
const seatB = 1;
ok('진행 중 나가기: 남은 사람 승리(ending left), 방 finished', sa.room.status === 'finished' && sa.room.view.winner === 0 && sa.room.view.ending === 'left', JSON.stringify(sa.room.view));
ok('나간 자리는 null (자리 번호가 밀리지 않음), 남은 사람은 seat 0', sa.room.seat === 0 && sa.room.members[1].id === null && sa.room.members[0].id === A, JSON.stringify(sa.room.members));
sb = await snapOf(B);
ok('나간 사람 B는 방 없음', sb.room === null);
r = await cmd(A, { action: 'again', roomId: sa.room.id });
ok('상대가 나간 방에서 한 판 더는 거절', r.status === 409, r.err?.message);
r = await cmd(A, { action: 'leave' });
ok('남은 사람도 나가면 방 삭제', !r.err && r.snap.room === null && (await db.query('select count(*)::int n from yut_private.om_rooms')).rows[0].n === 0);

// 11) 다른 게임 중인 친구는 초대 못 함 · 끝난 방은 새 초대 때 자동 정리
await touch(A, B, C);
await cmd(A, { action: 'invite', friendId: B }); sb = await snapOf(B); await cmd(B, { action: 'respond', inviteId: sb.invites[0].id, accept: true });
r = await cmd(C, { action: 'invite', friendId: B });
ok('대국 중인 친구에게 초대하면 409 (다른 게임 중)', r.status === 409 && /다른 게임/.test(r.err.message), r.err?.message);
r = await cmd(C, { action: 'invite', friendId: A });
ok('대국 중인 다른 친구(A)에게도 409', r.status === 409, r.err?.message);
// 진행 중 A가 다른 사람(C)을 초대하려 하면 '지금 게임 중'
r = await cmd(A, { action: 'invite', friendId: C });
ok('내가 대국 중이면 새 초대 거절 (지금 게임 중)', r.status === 409 && /게임 중/.test(r.err.message), r.err?.message);
// 방이 finished 인 상태에서는 새 초대 가능, 이전 방은 정리
await db.exec(`update yut_private.om_rooms set status = 'finished'`);
r = await cmd(A, { action: 'invite', friendId: C });
ok('끝난 방이 있어도 새 초대 가능 (이전 방 정리)', !r.err && r.snap.room.status === 'lobby' && r.snap.room.waiting[0] === C, r.err?.message);
sb = await snapOf(B);
ok('이전 방 상대(B)에게는 상대가 나간 것으로 보임', sb.room && sb.room.members.find((m) => m.id === A) === undefined || sb.room.members.some((m) => m.id === null), JSON.stringify(sb.room?.members));

// 12) 응답 규칙: 남의 초대는 못 받음 · 잘못된 번호
sa = await snapOf(C); const invC = sa.invites[0].id;
r = await cmd(B, { action: 'respond', inviteId: invC, accept: true });
ok('남의 초대는 수락 불가', r.status === 409, r.err?.message);
r = await cmd(C, { action: 'respond', inviteId: 'not-a-uuid', accept: true });
ok('잘못된 초대 번호 400', r.status === 400, r.err?.message);
r = await cmd(C, { action: 'bogus', roomId: 'x' });
ok('알 수 없는 명령은 거절', !!r.err, r.err?.message);

// 13) omok_state RPC: 지문(h) — 바뀐 게 없으면 지문만, 바뀌면 snap
await db.exec(`set test.uid = '${C}'`);
let q = (await db.query(`select public.omok_state(null) as s`)).rows[0].s;
ok('omok_state: 처음엔 snap 포함', q.h && q.snap && q.snap.connected === true);
const q2 = (await db.query(`select public.omok_state($1) as s`, [q.h])).rows[0].s;
ok('omok_state: 같으면 지문만', q2.h === q.h && !q2.snap);
await cmd(A, { action: 'cancel' });
const q3 = (await db.query(`select public.omok_state($1) as s`, [q.h])).rows[0].s;
ok('omok_state: 바뀌면 새 snap (초대 사라짐)', q3.snap && q3.snap.invites.length === 0);
await db.exec(`reset test.uid`);
q = (await db.query(`select public.omok_state(null) as s`)).rows[0].s;
ok('omok_state: 로그인 없으면 connected=false', q.connected === false);

// 14) 서버 규칙 ↔ 클라이언트 엔진: 무작위 판 4000개에서 승패·무승부·승리 줄이 같음
{
  let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  let games = 0, wins = 0, mismatch = 0, sixes = 0;
  for (let n = 0; n < 4000; n++) {
    const g = ENGINE.createGame(); const moves = [];
    while (!g.winner && !g.draw) {
      // 한쪽 주변을 우선해서 승부가 나도록 (가끔 무작위)
      let row, col;
      if (moves.length && rnd() < 0.85) { const m = moves[Math.floor(rnd() * moves.length)]; row = m[0] + Math.floor(rnd() * 5) - 2; col = m[1] + Math.floor(rnd() * 5) - 2; }
      else { row = Math.floor(rnd() * 15); col = Math.floor(rnd() * 15); }
      const res = RS.check(moves, row, col);
      const before = g.moves.length; const played = ENGINE.play(g, row, col);
      if (res.ok !== played) { mismatch++; break; }
      if (!res.ok) continue;
      moves.push([row, col]);
      if ((res.line.length > 0) !== (g.winner !== 0) || res.draw !== g.draw || (res.line.length && res.line.length !== g.winningLine.length)) { mismatch++; break; }
      if (res.line.length > 5) sixes++;
    }
    games++; if (g.winner) wins++;
  }
  ok(`서버 규칙 = 클라이언트 엔진 (무작위 ${games}판, 승리 ${wins}, 6목 이상 ${sixes}, 불일치 ${mismatch})`, mismatch === 0 && wins > 1000);
}

const bad = results.filter((x) => !x.ok);
for (const x of results) console.log(x.ok ? 'OK ' : 'NG ', x.name, x.ok ? '' : String(x.info || '').slice(0, 300));
console.log(`\n${results.length - bad.length}/${results.length}`, bad.length ? 'FAIL' : 'ALL OK');
process.exit(bad.length ? 1 : 0);
