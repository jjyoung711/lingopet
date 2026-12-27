// roommock.mjs PORT SERVER_DIR SITE_PORT [draw] : the real server code (logic.ts) on one in-memory room with players a and b, plus a page that hosts the game the way the app does.
// 'draw' starts the match in the old pick-1-of-2 step (a room that was open while the server was updated)
import http from 'node:http';
const [,, PORT, DIR, SITE, OLD] = process.argv, { execute } = await import(DIR + '/logic.ts'), R = await import(DIR + '/rules.mjs');
const ID = { a: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', b: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb' }, P = { [ID.a]: { name: '가', pet: 'maltese' }, [ID.b]: { name: '나', pet: 'ragdoll' } };
const ids = [ID.a, ID.b], seats = ids.map((id) => ({ id, ...P[id] })), log = [], seen = new Set();
const s0 = R.createMatch({ seats, decks: seats.map((x) => R.freeDeck(x.pet)), pool: R.poolDeck(2), gid: 'mock' + PORT }); s0.due = Date.now() + 40000;
if (OLD === 'draw') { ids.forEach((_, i) => R.mulligan(s0, i, [])); s0.phase = 'draw'; const c = R.current(s0); s0.draw = { seat: c, opts: s0.decks[c].slice(0, 2) }; s0.due = Date.now() + 15000; }
let room = { id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', host_id: ID.a, members: ids.slice(), seat_ids: ids.slice(), status: 'playing', state: s0, rev: 1, updated_at: new Date() };
room.views = s0.seats.map((_, i) => ({ ...R.viewFor(s0, i), due: s0.due }));
const tx = async (str, ...v) => { const q = str.join('?');
  if (q.startsWith('select * from yut_private.lc_rooms where')) return room ? [structuredClone(room)] : [];
  if (q.includes('set state =')) { Object.assign(room, { state: structuredClone(v[0]), views: structuredClone(v[1]), status: v[2], rev: room.rev + 1, updated_at: new Date() }); return []; }
  if (q.includes('set members =')) { room.members = v[0]; room.host_id = v[1]; return []; }
  if (q.includes('as gone')) return [{ gone: 1 }];
  throw new Error('query not in the mock: ' + q.slice(0, 90)); };
tx.json = (x) => x; tx.array = (x) => x;
const snap = (uid) => { const seat = room.seat_ids.indexOf(uid); return { connected: true, self: uid, friends: [], invites: [], room: { id: room.id, rev: room.rev, status: room.status, hostId: room.host_id, seat, members: room.members.map((id) => ({ id, ...P[id], online: true })), waiting: [], view: room.views[seat] } }; };
let chain = Promise.resolve(); const serial = (f) => (chain = chain.then(f, f));
const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'), out = (st, o) => { res.writeHead(st, { ...H, 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
  if (req.method === 'OPTIONS') { res.writeHead(204, H); return res.end(); }
  if (u.pathname === '/__log') return out(200, { log, state: room.state, status: room.status });
  if (u.pathname === '/play') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(); }
  let t = ''; for await (const c of req) t += c; const b = JSON.parse(t || '{}'), uid = ID[(req.headers.authorization || '').slice(-1)]; if (!uid) return out(401, {});
  if (u.pathname.endsWith('lingocard_state')) { const h = uid[0] + room.rev; return out(200, b.p_known === h ? { h } : { h, snap: snap(uid) }); }
  await serial(async () => { const t0 = Date.now(); try { if (b.action !== 'connect' && !seen.has(b.commandId)) { seen.add(b.commandId); const p = room.state.phase; await execute(tx, uid, b); log.push([b.action, p, room.state.phase, room.state.turn]); } out(200, { snapshot: snap(uid), now: t0, took: Date.now() - t0 }); } catch (e) { log.push([b.action, 'ERR', e.message]); out(e.status || 500, { error: e.message }); } });
}).listen(+PORT, '127.0.0.1', () => console.log('mock on', PORT));
