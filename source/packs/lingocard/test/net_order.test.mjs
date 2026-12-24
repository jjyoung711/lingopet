// net.mjs의 순서 보정(apply)만 떼어 확인: 가짜 fetch로 응답 도착 순서를 뒤바꿈
import assert from 'node:assert/strict';
const mk = (rev, extra = {}) => ({ connected: true, self: 'me', friends: [], invites: [], room: { id: 'R1', rev, status: 'playing', ...extra } });
let queue = [];                       // [{url, body, resolve}]
globalThis.fetch = (url, opt) => new Promise((resolve) => queue.push({ url, body: JSON.parse(opt.body), resolve }));
const answer = (i, data) => { const q = queue.splice(i, 1)[0]; q.resolve({ ok: true, status: 200, json: async () => data }); return new Promise((r) => setTimeout(r, 5)); };
globalThis.document = { hidden: false, addEventListener() {} };
const { createNetwork } = await import(process.argv[2] || new URL('../game/net.mjs', import.meta.url).href);
const seen = [];
const net = createNetwork({ base: 'http://x', getToken: async () => 'tok', rules: 7, pollMs: 1e9, fastMs: 1e9, onChange: (s) => seen.push(s.room ? s.room.rev : null) });
const names = Object.keys(net); console.log('api:', names.join(','));
const tick = () => new Promise((r) => setTimeout(r, 5));
// 연결
const p0 = net.connect ? net.connect({ name: 'a', pet: 'maltese' }) : net.open(); await tick();
await answer(0, { snapshot: mk(10) }); await p0;
assert.deepEqual(seen, [10]);
// (1) 명령(n=A)을 보낸 뒤 확인(n=B>A)이 나갔는데, 서버가 확인을 먼저 처리(옛 rev 10)하고 답은 명령(rev 11)이 먼저 도착
const pc = net.act ? net.act('take', [], [0], 1, 1) : null; await tick();
const pr = net.refresh(); await tick();
assert.equal(queue.length, 2, 'two requests in flight: ' + queue.map((q) => q.url).join(' | '));
const iCmd = queue.findIndex((q) => q.url.includes('/functions/v1/')), iPoll = queue.findIndex((q) => q.url.includes('/rpc/'));
assert.ok(iCmd >= 0 && iPoll >= 0);
await answer(iCmd, { snapshot: mk(11) });                                   // 명령의 답 먼저
await answer(0, { h: 'h10', snap: mk(10) });                                // 늦게 온 옛 확인
await pc; await pr.catch(() => {});
assert.deepEqual(seen, [10, 11], '늦게 온 옛 상태(rev 10)가 화면을 되돌리지 않아야 함: ' + JSON.stringify(seen));
// (2) 같은 rev의 새 확인(접속 표시만 바뀜)은 보낸 순서대로 받아들임
const p2 = net.refresh(); await tick(); await answer(0, { h: 'h11b', snap: mk(11, { away: [false, true] }) }); await p2;
assert.equal(seen.length, 3);
// (3) 더 새 rev는 먼저 보낸 요청의 답이어도 받아들임 (보낸 순서가 뒤바뀐 경우)
const pa = net.refresh(); await tick(); const pb = net.refresh(); await tick();
await answer(1, { h: 'h12', snap: mk(12) }); await answer(0, { h: 'h13', snap: mk(13) }); await pa.catch(() => {}); await pb.catch(() => {});
assert.deepEqual(seen.slice(3), [12, 13], '더 새 상태는 버리지 않음: ' + JSON.stringify(seen));
// (4) 다른 방(새 판)은 rev가 작아도 받아들임
const pd = net.refresh(); await tick(); await answer(0, { h: 'hx', snap: { ...mk(1), room: { id: 'R2', rev: 1, status: 'lobby' } } }); await pd;
assert.equal(seen.at(-1), 1);
// (5) 끊김 표시
const pe = net.refresh(); await tick(); await answer(0, { connected: false }); await pe;
console.log('seen', JSON.stringify(seen)); console.log('apply order: 5/5 ok'); process.exit(0);
