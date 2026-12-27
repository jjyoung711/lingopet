// [2026-12-27 전의 규칙: 턴마다 2장 중 1장 고르기를 기다림 — 지금은 roommock.mjs + online_play.py를 씀]
// 링고카드 서버 v7 시험 — 시험 서버(8790, 진짜 logic.ts + Postgres)에 HTTP로: 시작 교체 · 2장 중 1장 · 비공개 · 중복 요청 · 시간 초과 · 끝까지 · v6 판 이어 두기 · 옛 화면 안내
//   실행: node server.test.mjs   (시험 서버가 8790에 떠 있어야 함 — 서버 함수 소스는 이 저장소에 없음: Supabase 함수 'lingocard' + 리뷰 저장소 사본)
import * as R from '../game/rules.mjs';
const R6 = await import(process.env.LC_RULES6 || '/home/claude/lc20/server/rules6.mjs');      // v6 규칙(하던 판을 끝까지 두게 서버에만 남긴 파일) — 서버 함수 소스와 함께 저장소 밖에 있음
const B = 'http://127.0.0.1:8790', ID = { a: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', b: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', c: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc' };
let pass = 0, failN = 0, n = 0;
const ok = (c, name, extra) => { if (c) { pass++; if (process.env.V) console.log('ok  ', name); } else { failN++; console.log('FAIL', name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 500)); } };
const raw = async (path, body) => (await fetch(B + path, { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) })).json();
const sql = (q) => raw('/__sql', q);
const post = async (path, who, body) => { const r = await fetch(B + path, { method: 'POST', headers: { Authorization: 'Bearer tok-' + ID[who], 'content-type': 'application/json', 'user-agent': 'node' }, body: JSON.stringify(body || {}) }); return { status: r.status, ...(await r.json().catch(() => ({}))) }; };
const cmd = (who, action, v = {}, id, modern = true) => post('/functions/v1/lingocard', who, { action, ...(modern ? { rules: 7 } : {}), ...v, commandId: id || 'c' + Date.now().toString(36) + (++n) });
const snap = async (who) => (await post('/rest/v1/rpc/lingocard_state', who, { p_known: null })).snap;
const view = async (who) => { const s = await snap(who); return s && s.room && s.room.view; };
const room = async () => (await sql('select id, status, rev, state, seat_ids from yut_private.lc_rooms order by updated_at desc limit 1'))[0];
const setDue = (ms) => sql(`update yut_private.lc_rooms set state = jsonb_set(state, '{due}', '${Math.round(ms)}')`);      // 마감 시각을 옮김 (서버 시계 = 이 컴퓨터 시계)
const dueNow = () => setDue(1);      // 마감이 이미 지난 상태로
async function reset(users = 'ab') {
  await raw('/__set', { lat: 0, down: false }); await sql('truncate auth.users cascade');
  for (const t of ['yut_private.receipts', 'yut_private.players', 'yut_private.lc_rooms', 'yut_private.lc_invites']) await sql(`truncate ${t} cascade`);
  for (const u of users) await sql(`insert into auth.users values('${ID[u]}')`);
  for (let i = 0; i < users.length; i++) for (let j = i + 1; j < users.length; j++) await sql(`insert into public.friends(a,b,status) values('${ID[users[i]]}','${ID[users[j]]}','accepted')`);
}
async function lobby(users = 'ab', modern = true) {
  await reset(users);
  for (const u of users) await cmd(u, 'connect', { name: u.toUpperCase(), pet: 'maltese' }, null, modern);
  const host = users[0];
  for (const u of users.slice(1)) { const r = await cmd(host, 'invite', { friendId: ID[u] }, null, modern); if (r.status !== 200) return r; const inv = (await snap(u)).invites[0]; const a = await cmd(u, 'respond', { inviteId: inv.id, accept: true }, null, modern); if (a.status !== 200) return a; }
  return { status: 200, roomId: (await snap(host)).room.id };
}
const who = (seatIds, seat) => Object.keys(ID).find((k) => ID[k] === seatIds[seat]);

// ── 1. 시작 → 시작 교체 ──
{ const L = await lobby('ab'); ok(L.status === 200, '대기실 만들기', L);
  const st = await cmd('a', 'start', { roomId: L.roomId }); ok(st.status === 200, '시작', st);
  const rm = await room(), s = rm.state; ok(s.v === 7 && s.phase === 'mull' && s.shelf.length === 5 && s.hands.every((h) => h.length === 3) && s.decks.every((d) => d.length === 21), '시작: v7 · 교체 단계 · 진열대 5 · 손패 3 · 덱 21', { v: s.v, phase: s.phase });
  ok(s.due > Date.now() + 15000 && s.due < Date.now() + 30000, '교체 마감 = 연출 + 15초', s.due - Date.now());
  const va = await view('a'), vb = await view('b');
  ok(va.phase === 'mull' && va.hand.length === 3 && JSON.stringify(va.mull) === '[false,false]' && va.cur === -1 && va.shelf.length === 5, '내 화면: 손패 3장 · 준비 표시만', va.mull);
  ok(!JSON.stringify(va).includes(vb.hand[0].id) && !JSON.stringify(vb).includes(va.hand[0].id), '남의 손패는 내 화면 자료에 없음');
  const early = await cmd('a', 'act', { roomId: L.roomId, turn: 0, kind: 'take', shelf: va.shelf[0].id }); ok(early.status === 409, '교체 단계에서는 행동 못 함', early);
  const sa = rm.seat_ids.indexOf(ID.a), back = va.hand.slice(0, 2).map((c) => c.id);
  const m1 = await cmd('a', 'mull', { roomId: L.roomId, hand: back }); ok(m1.status === 200, '교체 2장', m1);
  const s2 = (await room()).state, va2 = await view('a'), vb2 = await view('b');
  ok(va2.hand.length === 3 && !va2.hand.some((c) => back.includes(c.id)) && s2.decks[sa].slice(-2).join() === back.join() && s2.decks[sa].length === 21, '바꾼 2장은 덱 맨 아래 · 새 2장을 받음');
  ok(va2.mull[va2.me] === true && vb2.mull[va2.me] === true && vb2.mull[vb2.me] === false && vb2.phase === 'mull', '상대에게는 준비됐다는 것만 보임', vb2.mull);
  ok(!('swap' in vb2) && !JSON.stringify(vb2).includes(back[0]) && vb2.seats[va2.me].hand === 3 && vb2.seats[va2.me].deck === 21, '몇 장을 무엇으로 바꿨는지는 안 보임');
  const m2 = await cmd('a', 'mull', { roomId: L.roomId, hand: [va2.hand[0].id] }); const s3 = (await room()).state;
  ok(m2.status === 200 && JSON.stringify(s3.hands[sa]) === JSON.stringify(s2.hands[sa]), '두 번째 교체는 무시됨 (한 번만)');
  const bad = await cmd('b', 'mull', { roomId: L.roomId, hand: ['zz'] }); ok(bad.status === 409, '없는 카드로 교체 → 거절', bad);
  const m3 = await cmd('b', 'mull', { roomId: L.roomId, hand: [] }); const s4 = (await room()).state;
  ok(m3.status === 200 && s4.phase === 'play' && s4.due > Date.now() + 13000 && s4.due <= Date.now() + 15100, '모두 정하면 첫 턴 · 15초 시계 시작', { phase: s4.phase, due: s4.due - Date.now() });
  ok(va.due === s.due && vb.due === s.due && Math.abs(m3.now - Date.now()) < 1500 && typeof st.now === 'number', '화면에 마감 시각(view.due)과 서버 시계(now)가 감', { due: va.due, now: m3.now });

  // ── 2. 행동 → 2장 중 1장 ──
  const cur = R.current(s4), me = who(rm.seat_ids, cur), other = who(rm.seat_ids, 1 - cur);
  const v0 = await view(me);
  const nudgeEarly = await cmd(other, 'nudge', { roomId: L.roomId, turn: 0, step: v0.seq }); ok(nudgeEarly.status === 409, '시간 전의 재촉은 거절', nudgeEarly);
  const wrong = await cmd(other, 'act', { roomId: L.roomId, turn: 0, step: v0.seq, kind: 'take', shelf: v0.shelf[0].id }); ok(wrong.status === 409, '남의 차례에 행동 → 거절');
  const cid = 'same-' + Date.now();
  const t1 = await cmd(me, 'act', { roomId: L.roomId, turn: 0, step: v0.seq, kind: 'take', shelf: v0.shelf[0].id }, cid);
  const t1b = await cmd(me, 'act', { roomId: L.roomId, turn: 0, step: v0.seq, kind: 'take', shelf: v0.shelf[1].id }, cid);      // 같은 요청 번호 = 두 번 누름
  const s5 = (await room()).state, v1 = await view(me), w1 = await view(other);
  ok(t1.status === 200 && t1b.status === 200 && s5.phase === 'draw' && s5.turn === 0 && s5.hands[cur].length === 4 && s5.shelf.length === 5, '가져오기 → 고르기 단계 (턴은 아직 · 같은 요청 두 번은 한 번만)', { phase: s5.phase, hand: s5.hands[cur].length });
  ok(v1.draw && v1.draw.seat === cur && v1.draw.opts.length === 2 && v1.draw.opts[0].id === s5.decks[cur][0] && v1.draw.opts[1].id === s5.decks[cur][1], '고르는 사람은 덱 위 2장을 봄');
  ok(w1.draw && w1.draw.seat === cur && w1.draw.opts === null && !JSON.stringify(w1).includes(v1.draw.opts[0].id) && !JSON.stringify(w1).includes(v1.draw.opts[1].id), '상대는 고르는 중이라는 것만 봄 (두 장은 안 보임)');
  ok(s5.due === s4.due && v1.due === s4.due && w1.due === s4.due, '고르기 = 그 턴의 마감 그대로 (시간을 새로 주지 않음 · 화면에도 같은 마감)', [s5.due - s4.due, v1.due, w1.due]);
  const again = await cmd(me, 'act', { roomId: L.roomId, turn: 0, step: v1.seq, kind: 'take', shelf: v1.shelf[0].id }); ok(again.status === 409 && /먼저 골라/.test(again.error || ''), '고르기 전에 또 행동 → 거절', again);
  const steal = await cmd(other, 'draw', { roomId: L.roomId, turn: 0, step: v1.seq, pick: v1.draw.opts[0].id }); ok(steal.status === 409, '남이 대신 고르기 → 거절', steal);
  const inj = await cmd(me, 'draw', { roomId: L.roomId, turn: 0, step: v1.seq, pick: s5.decks[cur][5] }); ok(inj.status === 409, '보여 준 두 장이 아닌 카드 고르기 → 거절', inj);
  const stale = await cmd(me, 'draw', { roomId: L.roomId, turn: 0, step: v1.seq - 1, pick: v1.draw.opts[0].id }); ok(stale.status === 409, '옛 화면(순번이 다름)에서 고르기 → 거절');
  const pick = v1.draw.opts[1].id, rest = v1.draw.opts[0].id, c1 = 'pick-' + Date.now();
  const [d1, d2] = await Promise.all([cmd(me, 'draw', { roomId: L.roomId, turn: 0, step: v1.seq, pick }, c1), cmd(me, 'draw', { roomId: L.roomId, turn: 0, step: v1.seq, pick }, c1 + 'x')]);      // 동시에 두 번
  const s6 = (await room()).state;
  ok([d1.status, d2.status].sort().join() === '200,409' && s6.phase === 'play' && s6.turn === 1 && s6.hands[cur].includes(pick) && s6.hands[cur].length === 5 && s6.decks[cur][s6.decks[cur].length - 1] === rest && s6.decks[cur].length === 20, '고른 카드는 손으로 · 다른 1장은 덱 맨 아래 · 동시에 두 번 눌러도 한 번만', { st: [d1.status, d2.status], turn: s6.turn, hand: s6.hands[cur].length });
  const w2 = await view(other); ok(w2.seats[cur].hand === 5 && w2.seats[cur].known.length === 1 && !JSON.stringify(w2).includes(pick), '상대는 장수만 앎 (뽑은 카드는 안 보임)');

  // ── 3. 시간 초과: 행동 + 고르기를 한 번에 대신 ──
  await dueNow(); const v2 = await view(other);
  const nd = await cmd(me, 'nudge', { roomId: L.roomId, turn: 1, step: v2.seq }); const s7 = (await room()).state;
  ok(nd.status === 200 && s7.turn === 2 && s7.phase === 'play' && s7.last.auto === true, '시간이 지나면 재촉 한 번으로 그 턴이 끝남 (고르기까지)', { st: nd.status, turn: s7.turn, phase: s7.phase });
  // 손패가 6장이 되면 뽑지 않고 바로 다음 턴
  const v3 = await view(me); const t3 = await cmd(me, 'act', { roomId: L.roomId, turn: 2, step: v3.seq, kind: 'take', shelf: v3.shelf[0].id });
  const s8 = (await room()).state; ok(t3.status === 200 && s8.hands[cur].length === 6 && s8.phase === 'play' && s8.turn === 3 && s8.decks[cur].length === 20, '손패 6장이면 고르기 없이 다음 턴', { hand: s8.hands[cur].length, phase: s8.phase });
  const full = await view(me); ok(full.hand.length === 6, '내 화면 손패 6장');
  // 고르기 단계에서 시간 초과 (상대 차례)
  const oc = 1 - cur, v4 = await view(other), hb = s8.hands[oc].length;
  const t4 = await cmd(other, 'act', { roomId: L.roomId, turn: 3, step: v4.seq, kind: hb >= 6 ? 'tidy' : 'take', shelf: v4.shelf[0].id, hand: hb >= 6 ? [v4.hand[0].id] : [] });
  const s8b = (await room()).state; ok(t4.status === 200 && s8b.phase === 'draw' && s8b.draw.seat === oc, '상대의 고르기 단계', { st: t4.status, phase: s8b.phase });
  const v5 = await view(me); const n0 = await cmd(me, 'nudge', { roomId: L.roomId, turn: 3, step: v5.seq }); ok(n0.status === 409, '고르는 중에도 시간 전 재촉은 거절', n0);
  await dueNow(); const n1 = await cmd(me, 'nudge', { roomId: L.roomId, turn: 3, step: v5.seq }); const s9 = (await room()).state;
  ok(n1.status === 200 && s9.phase === 'play' && s9.turn === 4 && s9.hands[oc].length === s8b.hands[oc].length + 1 && s9.last.kind === 'draw' && s9.last.auto === true && s9.decks[oc].length === s8b.decks[oc].length - 1, '고르기 시간이 지나면 정해진 규칙으로 대신 고름', { turn: s9.turn, phase: s9.phase });

  // ── 4. 끝까지 (시간 초과로 계속 진행) ──
  let guard = 0, sx = s9;
  while (sx.phase !== 'over' && guard++ < 60) { await dueNow(); const v = await view('a'); const r = await cmd('a', 'nudge', { roomId: L.roomId, turn: v.turn, step: v.seq }); if (r.status !== 200) { ok(false, '끝까지 진행', r); break; } sx = (await room()).state; }
  const fin = await room(), va9 = await view('a');
  ok(sx.phase === 'over' && sx.turn === 40 && fin.status === 'finished' && va9.result && va9.result.scores.length === 2, '20턴씩 40턴에 끝', { turn: sx.turn, phase: sx.phase });
  ok(va9.seats.every((x) => x.deck >= 1) && va9.shelf.length === 5, '덱이 모자라지 않음 · 진열대는 끝까지 5장', va9.seats.map((x) => x.deck));
  ok(R.audit(sx) === 2 * 24 + 48, '카드 96장 보존');
  const ag = await cmd('a', 'again', { roomId: L.roomId }); ok(ag.status === 200 && (await room()).status === 'lobby', '한 판 더 → 대기실');
}

// ── 5. 시작 교체 시간 초과 · 나가기 ──
{ const L = await lobby('abc'); await cmd('a', 'start', { roomId: L.roomId });
  let rm = await room(); const before = JSON.stringify(rm.state.hands);
  const e = await cmd('b', 'nudge', { roomId: L.roomId, turn: 0, step: 0 }); ok(e.status === 409, '교체 시간 전 재촉은 거절');
  await cmd('c', 'mull', { roomId: L.roomId, hand: [] });
  await dueNow(); const t = await cmd('b', 'nudge', { roomId: L.roomId, turn: 0, step: 0 }); rm = await room();
  ok(t.status === 200 && rm.state.phase === 'play' && JSON.stringify(rm.state.hands) === before && rm.state.mull.filter((x) => x === 'auto').length === 2, '교체 시간이 지나면 안 정한 사람은 그대로 두고 시작', rm.state.mull);
  // 고르는 중에 나가기 → 정해진 규칙으로 고르고 AI가 이어 둠
  const cur = R.current(rm.state), me = who(rm.seat_ids, cur), v = await view(me);
  await cmd(me, 'act', { roomId: L.roomId, turn: 0, step: v.seq, kind: 'take', shelf: v.shelf[0].id }); ok((await room()).state.phase === 'draw', '3인: 고르기 단계');
  const lv = await cmd(me, 'leave', {}); rm = await room();
  ok(lv.status === 200 && rm.state.seats[cur].left && rm.state.phase === 'play' && rm.state.turn === 1 && !rm.state.draw, '고르는 중에 나가면 대신 골라지고 판이 이어짐', { phase: rm.state.phase, turn: rm.state.turn });
  ok(R.audit(rm.state) === 3 * 24 + 72, '카드 144장 보존');
}

// ── 6. 옛 화면(v6) 안내와 하던 v6 판 ──
{ await reset('ab'); await cmd('a', 'connect', { name: 'A', pet: 'maltese' }, null, false); await cmd('b', 'connect', { name: 'B', pet: 'pom' }, null, false);
  const inv = await cmd('a', 'invite', { friendId: ID.b }, null, false); ok(inv.status === 409 && /다시 열어/.test(inv.error || ''), '옛 화면의 새 초대 → "다시 열어 주세요"', inv);
  // 배포 순간에 하고 있던 v6 판을 그대로 만들어 넣음
  const seats = [{ id: ID.a, name: 'A', pet: 'maltese' }, { id: ID.b, name: 'B', pet: 'pom' }], s6 = R6.createMatch({ seats, decks: seats.map((x) => R6.freeDeck(x.pet)), pool: R6.poolDeck(2), gid: 'old6' });
  const views = [0, 1].map((i) => R6.viewFor(s6, i));
  await sql(`insert into yut_private.lc_rooms (host_id, members, seat_ids, status, state, views) values ('${ID.a}', array['${ID.a}','${ID.b}']::uuid[], array['${ID.a}','${ID.b}']::uuid[], 'playing', '${JSON.stringify(s6).replace(/'/g, "''")}'::jsonb, '${JSON.stringify(views).replace(/'/g, "''")}'::jsonb)`);
  let rm = await room(); ok(rm.state.v === 6 && rm.state.shelf.length === 4, 'v6 판이 있음');
  const cur = R6.current(rm.state), me = who(rm.seat_ids, cur), v = await view(me);
  const newUi = await cmd(me, 'act', { roomId: rm.id, turn: 0, kind: 'take', shelf: v.shelf[0].id }, null, true); rm = await room();
  ok(newUi.status === 200 && rm.state.v === 6 && rm.state.turn === 1 && rm.state.shelf.length === 4 && rm.state.phase === 'play', 'v6 판은 v6 규칙으로 이어 둠 (4장 진열 · 바로 다음 턴)', { st: newUi.status, turn: rm.state.turn });
  let guard = 0;
  while (rm.state.phase !== 'over' && guard++ < 40) { const c = R6.current(rm.state), u = who(rm.seat_ids, c), mv = R6.simpleMove(rm.state, c, Math.random, 2); const r = await cmd(u, 'act', { roomId: rm.id, turn: rm.state.turn, ...mv }, null, false); if (r.status !== 200) { ok(false, 'v6 끝까지', r); break; } rm = await room(); }
  ok(rm.state.phase === 'over' && rm.state.turn === 28 && rm.status === 'finished' && R6.audit(rm.state) === 64, 'v6 판은 14턴씩 끝까지 · 닫히지 않음', { turn: rm.state.turn });
  const st = await cmd('a', 'again', { roomId: rm.id }, null, false); ok(st.status === 409 && /다시 열어/.test(st.error || ''), '옛 화면의 한 판 더 → "다시 열어 주세요"');
  const st7 = await cmd('a', 'again', { roomId: rm.id }, null, true); ok(st7.status === 200 && (await room()).status === 'lobby', '새 화면은 끝난 v6 판에서 한 판 더 → 대기실 (다음 판은 v7)');
}
// ── 7. 마감(15초)은 서버가 지킴: 늦은 명령은 적용하지 않음 · 재촉은 마감 뒤에만 · 동시에 와도 한 번만 ──
{ const L = await lobby('ab'); await cmd('a', 'start', { roomId: L.roomId });
  let rm = await room(); const h0 = JSON.stringify(rm.state.hands), va = await view('a');
  // 늦은 시작 교체: 바꿔 달라고 해도 그대로 시작
  await dueNow(); const lm = await cmd('a', 'mull', { roomId: L.roomId, hand: va.hand.slice(0, 2).map((c) => c.id) }); rm = await room();
  ok(lm.status === 200 && rm.state.phase === 'play' && JSON.stringify(rm.state.hands) === h0 && rm.state.mull.every((x) => x === 'auto'), '마감 뒤의 교체는 적용 안 됨 → 모두 그대로 시작', rm.state.mull);
  ok(rm.state.due > Date.now() + 13000, '첫 턴은 새 15초', rm.state.due - Date.now());
  // 마감 직전의 행동은 적용 · 그때의 재촉은 거절
  let cur = R.current(rm.state), me = who(rm.seat_ids, cur), other = who(rm.seat_ids, 1 - cur), v = await view(me);
  await setDue(Date.now() + 1500);
  const [nE, aE] = await Promise.all([cmd(other, 'nudge', { roomId: L.roomId, turn: 0, step: v.seq }), cmd(me, 'act', { roomId: L.roomId, turn: 0, step: v.seq, kind: 'take', shelf: v.shelf[2].id })]); rm = await room();
  ok(nE.status === 409 && aE.status === 200 && rm.state.phase === 'draw' && rm.state.hands[cur].includes(v.shelf[2].id) && !rm.state.last.auto, '마감 전: 행동은 적용 · 같이 온 재촉은 거절', { n: nE.status, a: aE.status, phase: rm.state.phase });
  ok(rm.state.due < Date.now() + 1600, '고르기 단계로 넘어가도 마감은 그대로 (늘지 않음)', rm.state.due - Date.now());
  // 늦은 고르기: 고른 카드가 아니라 정해진 규칙으로
  v = await view(me); const want = v.draw.opts[0].id, rule = R.drawPick(rm.state, cur, rm.state.draw.opts);
  await dueNow(); const lateD = await cmd(me, 'draw', { roomId: L.roomId, turn: 0, step: v.seq, pick: want }); rm = await room();
  ok(lateD.status === 200 && rm.state.phase === 'play' && rm.state.turn === 1 && rm.state.last.kind === 'draw' && rm.state.last.auto === true && rm.state.hands[cur].includes(rule), '마감 뒤의 고르기는 적용 안 됨 → 정해진 규칙으로 대신 고름', { want, rule, auto: rm.state.last.auto });
  // 늦은 행동: 요청한 수가 아니라 대신 둔 수 (턴은 한 번만 넘어감)
  cur = R.current(rm.state); me = who(rm.seat_ids, cur); other = who(rm.seat_ids, 1 - cur); v = await view(me);
  await dueNow(); const lateA = await cmd(me, 'act', { roomId: L.roomId, turn: 1, step: v.seq, kind: 'take', shelf: v.shelf[4].id }); rm = await room();
  ok(lateA.status === 200 && rm.state.turn === 2 && rm.state.phase === 'play' && rm.state.log.filter((e) => e.t === 2 || e.t === 1).every((e) => e.auto) && rm.state.log.some((e) => e.auto && e.seat === cur), '마감 뒤의 행동은 적용 안 됨 → 그 턴은 대신 둠 (고르기까지)', { st: lateA.status, turn: rm.state.turn });
  // 마감 뒤: 늦은 행동과 재촉이 동시에 와도 턴은 한 번만 넘어감
  cur = R.current(rm.state); me = who(rm.seat_ids, cur); other = who(rm.seat_ids, 1 - cur); v = await view(me);
  await dueNow();
  const both = await Promise.all([cmd(me, 'act', { roomId: L.roomId, turn: 2, step: v.seq, kind: 'take', shelf: v.shelf[0].id }), cmd(other, 'nudge', { roomId: L.roomId, turn: 2, step: v.seq }), cmd(me, 'nudge', { roomId: L.roomId, turn: 2, step: v.seq })]); rm = await room();
  ok(both.filter((r) => r.status === 200).length === 1 && both.filter((r) => r.status === 409).length === 2 && rm.state.turn === 3 && rm.state.last.auto === true && R.audit(rm.state) === 96, '마감 뒤: 늦은 행동·재촉 3개가 동시에 와도 한 번만 처리 (턴 +1 · 카드 96장 그대로)', { st: both.map((r) => r.status), turn: rm.state.turn });
  // 경계: 마감 0.25초 뒤 = 늦음 · 마감 0.6초 전 = 제때
  cur = R.current(rm.state); me = who(rm.seat_ids, cur); v = await view(me);
  await setDue(Date.now() - 250); const b1 = await cmd(me, 'act', { roomId: L.roomId, turn: 3, step: v.seq, kind: 'take', shelf: v.shelf[0].id }); rm = await room();
  ok(b1.status === 200 && rm.state.turn === 4 && rm.state.last.auto === true, '마감 0.25초 뒤에 닿은 행동 = 늦음 (대신 둠)', { turn: rm.state.turn, auto: rm.state.last.auto });
  cur = R.current(rm.state); me = who(rm.seat_ids, cur); v = await view(me);
  const mv = R.simpleMove(rm.state, cur, Math.random, 2);
  await setDue(Date.now() + 600); const b2 = await cmd(me, 'act', { roomId: L.roomId, turn: 4, step: v.seq, ...mv }); rm = await room();
  ok(b2.status === 200 && !rm.state.log.find((e) => e.seat === cur && e.t >= 4 && e.kind !== 'draw').auto, '마감 0.6초 전에 닿은 행동 = 제때 (그대로 적용)', rm.state.last);
  // 끝난 판에는 마감이 없음
  let guard = 0; while (rm.state.phase !== 'over' && guard++ < 90) { await dueNow(); const w = await view('a'); await cmd('a', 'nudge', { roomId: L.roomId, turn: w.turn, step: w.seq }); rm = await room(); }
  const fv = await view('a'); ok(rm.state.phase === 'over' && fv.due === null && fv.result, '끝난 판의 화면에는 마감이 없음', fv.due);
}
console.log(`server v7: ${pass} passed, ${failN} failed`);
process.exit(failN ? 1 : 0);
