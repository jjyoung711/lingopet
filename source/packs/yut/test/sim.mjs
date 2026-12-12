// 윷놀이 온라인 500판 시뮬레이션 — 실제 network-sb.mjs 두 개 + 서버(Edge Function·yut_state 흉내) + ui.mjs와 같은 판단
// node test/sim.mjs [games=500] [server=old|new] [seed=1]
//   · 가짜 시계(가상 시간)로 빠르게 · 요청 실패·응답 분실·지연 · 앱 가리기(백그라운드) · 20초 자동 던지기/옮기기
//   · 멈춤 = 게임 중인데 60초 넘게 판이 안 바뀜 (지금 차례인 사람이 화면을 보고 있을 때)
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash, randomUUID } from 'node:crypto';

const HERE = dirname(fileURLToPath(import.meta.url));
const GAMES = +(process.argv[2] || 500), SERVER = process.argv[3] || 'old', SEED = +(process.argv[4] || 1);
const OPT = new Set(process.argv.slice(5));      // fixpoll · nudge
const C = await import(pathToFileURL(join(HERE, '../game/rules.mjs')).href);
const S = await import(pathToFileURL(SERVER === 'old' ? '/tmp/ft/server_rules_old.mjs' : join(HERE, '../game/rules.mjs')).href);

/* ── 가상 시간 ── */
let now = 0, tid = 0, Q = [];
globalThis.setTimeout = (fn, ms = 0, ...a) => { const id = ++tid; Q.push({ t: now + Math.max(0, +ms || 0), id, fn: () => fn(...a) }); return id; };
globalThis.clearTimeout = (id) => { const i = Q.findIndex((e) => e.id === id); if (i >= 0) Q.splice(i, 1); };
const drain = async () => { for (let i = 0; i < 6; i++) await new Promise((r) => setImmediate(r)); };
let rs = SEED >>> 0 || 1;
const rnd = () => { rs = (Math.imul(1664525, rs) + 1013904223) >>> 0; return rs / 4294967296; };
const pick = (a) => a[Math.floor(rnd() * a.length)];

/* ── 클라이언트마다 network-sb.mjs 사본 (document를 따로) ── */
const TMP = mkdtempSync(join(tmpdir(), 'yutsim-'));
const SRC = readFileSync(join(HERE, '../game/network-sb.mjs'), 'utf8');
async function netModule(k, src) {
  const f = join(TMP, `net${k}-${Math.random().toString(36).slice(2)}.mjs`);
  writeFileSync(f, src.replaceAll('globalThis.document', `globalThis.__docs[${k}]`));
  return import(pathToFileURL(f).href);
}
globalThis.__docs = [];
function fakeDoc() { const ls = new Set(); return { hidden: false, addEventListener: (t, f) => ls.add(f), removeEventListener: (t, f) => ls.delete(f), fire() { ls.forEach((f) => f()); } }; }

/* ── 서버 (index.ts · yut_state · snapshot_for 와 같게) ── */
let DB;
const fresh = () => ({ players: new Map(), rooms: [], invites: [], receipts: new Set(), grants: {} });
const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
const online = (id) => { const p = DB.players.get(id); return !!(p && p.seen != null && p.seen > now - 30000); };
function snapshotFor(uid) {
  const me = DB.players.get(uid); if (!me) return { connected: false };
  const friends = [...DB.players.values()].filter((p) => p.id !== uid).map((p) => ({ id: p.id, name: p.name, pet: p.pet, online: online(p.id) }));
  const invites = DB.invites.filter((i) => i.to === uid && i.expires > now && DB.rooms.some((r) => r.id === i.room && r.status === 'lobby')).map((i) => ({ id: i.id, fromId: i.from, roomId: i.room, expires: i.expires }));
  const r = DB.rooms.filter((x) => x.members.includes(uid)).sort((a, b) => b.updated - a.updated)[0];
  const room = r ? { id: r.id, hostId: r.host, status: r.status, state: r.state, lastThrow: r.lastThrow, members: r.members.map((m) => ({ id: m, name: DB.players.get(m)?.name, pet: DB.players.get(m)?.pet, online: online(m) })), pending: DB.invites.filter((i) => i.room === r.id && i.expires > now).map((i) => i.to), reward: null } : null;
  return { connected: true, mode: 'host', serial: r ? r.updated : 0, self: { id: me.id, name: me.name, pet: me.pet, coins: 0 }, friends, invites, room };
}
const live = (uid) => DB.rooms.filter((x) => x.members.includes(uid) && (x.status === 'lobby' || x.status === 'playing')).sort((a, b) => b.updated - a.updated)[0];
function execute(uid, b) {
  let room = live(uid);
  const a = b.action;
  if (a === 'invite') {
    if (room && b.roomId && room.id !== b.roomId) fail(409, 'room changed');
    if (room && (room.host !== uid || room.status !== 'lobby')) fail(409, 'host only');
    const f = b.friendId; if (!online(f)) fail(409, 'friend offline');
    if (live(f)) fail(409, 'friend busy');
    if (!room) { room = { id: randomUUID(), host: uid, members: [uid], status: 'lobby', state: null, lastThrow: null, updated: now }; DB.rooms.push(room); }
    if (DB.invites.some((i) => i.room === room.id && i.to === f && i.expires > now)) fail(409, 'already');
    DB.invites.push({ id: randomUUID(), room: room.id, from: uid, to: f, expires: now + 120000 }); room.updated = now; return;
  }
  if (a === 'respond') {
    const inv = DB.invites.find((i) => i.id === b.inviteId);
    if (!inv || inv.to !== uid || inv.expires < now) fail(409, 'invite over');
    DB.invites = DB.invites.filter((i) => i !== inv);
    if (b.accept !== true) return;
    if (room) fail(409, 'leave first');
    const rm = DB.rooms.find((x) => x.id === inv.room); if (!rm || rm.status !== 'lobby') fail(409, 'closed');
    rm.members.push(uid); rm.updated = now; DB.invites = DB.invites.filter((i) => i.to !== uid); return;
  }
  if (a === 'leave') {
    const rm = DB.rooms.filter((x) => x.members.includes(uid)).sort((p, q) => q.updated - p.updated)[0]; if (!rm) return;
    if (rm.status === 'playing' && rm.state && rm.state.phase !== 'over' && !(rm.state.ranks || []).includes(uid)) {      // 297: index.ts와 같게 — 나간 사람은 자동 두기
      const others = rm.members.filter((m) => m !== uid);
      if (others.length) { rm.members = others; rm.state = { ...rm.state, auto: [...new Set([...(rm.state.auto || []), uid])], left: [...new Set([...(rm.state.left || []), uid])] }; rm.updated = now; return; }
    }
    if (rm.status === 'playing' || (rm.status === 'lobby' && rm.host === uid)) { DB.rooms = DB.rooms.filter((x) => x !== rm); return; }
    rm.members = rm.members.filter((m) => m !== uid); rm.updated = now; return;
  }
  if (!room || room.id !== b.roomId) fail(409, 'check room');
  if (a === 'start') {
    if (room.status !== 'lobby' || room.host !== uid || room.members.length < 2) fail(409, 'need two');
    for (const m of room.members) if (!online(m)) fail(409, 'all online');
    room.state = S.createGame(room.members.map((id) => ({ id, name: DB.players.get(id).name, pet: DB.players.get(id).pet })));
    room.status = 'playing'; room.lastThrow = null; room.updated = now; DB.invites = DB.invites.filter((i) => i.room !== room.id); return;
  }
  if (a === 'nudge' && OPT.has('nudge')) return nudge(room, uid, b);
  if (a === 'resume') { const st = room.state; if (room.status === 'playing' && st && (st.auto || []).includes(uid)) room.state = { ...st, auto: st.auto.filter((x) => x !== uid) }; return; }
  if (a !== 'roll' && a !== 'move') fail(400, 'unknown');
  const st = room.state;
  if (room.status !== 'playing' || !st || st.players[st.turn]?.id !== uid) fail(409, 'not your turn');
  if (b.revision !== st.revision) fail(409, 'game changed');
  if ((st.auto || []).includes(uid)) st.auto = st.auto.filter((x) => x !== uid);
  if (a === 'roll') {
    if (st.phase !== 'roll') fail(409, 'move first');
    const result = S.throwFromStrength(b.strength, rnd), next = S.roll(st, result);
    room.state = next; room.lastThrow = { revision: next.revision, playerId: uid, strength: b.strength, result }; room.updated = now; return;
  }
  if (st.phase !== 'move' || !S.legalMoves(st).some((m) => m.id === b.moveId)) fail(409, 'pick a piece');
  const next = S.move(st, b.moveId); room.state = next; room.status = next.phase === 'over' ? 'finished' : 'playing'; room.updated = now; grant(room, st, next);
}
/* index.ts grantsFor와 같게: 등수가 정해지는 순간 1등 100 · 2등 50(셋 이상) */
function grant(room, prev, next) {
  const from = (prev.ranks || []).length, ranks = next.ranks || [], gone = new Set(next.left || []);
  for (let r = from; r < ranks.length; r++) {
    if (gone.has(ranks[r])) continue;
    const key = room.id + (r === 0 ? ':winner' : ':second');
    if (r === 0 || (r === 1 && next.players.length >= 3)) { if (DB.grants[key] && DB.grants[key].user !== ranks[r]) throw new Error('grant clash'); DB.grants[key] ||= { user: ranks[r], amount: r === 0 ? 100 : 50 }; }
  }
}
/* 서버가 대신 두기 (차례인 사람이 오래 안 움직이면 다른 사람이 요청) */
function nudge(room, uid, b) {
  const st = room.state;
  if (room.status !== 'playing' || !st || st.players[st.turn]?.id === uid) fail(409, 'no nudge');
  if (b.revision !== st.revision) fail(409, 'game changed');
  const pid = st.players[st.turn].id, autos = new Set(st.auto || []), idle = now - room.updated, pp = DB.players.get(pid);
  const away = !room.members.includes(pid) || !pp || pp.seen == null || now - pp.seen > 10000;
  if (autos.has(pid)) { if (idle < 1100) fail(409, 'too soon'); }
  else if (away) { if (idle < 10000) fail(409, 'too soon'); autos.add(pid); stats.autoOn = (stats.autoOn || 0) + 1; }
  else if (idle < 40000) fail(409, 'too soon');
  stats.autoActs = (stats.autoActs || 0) + 1;
  if (st.phase === 'roll') { const result = S.throwSticks(rnd), next = { ...S.roll(st, result), auto: [...autos] }; room.state = next; room.lastThrow = { revision: next.revision, playerId: pid, strength: .5, result }; }
  else { const id = S.bestMove(st); if (!id) fail(409, 'no move'); const next = { ...S.move(st, id), auto: [...autos] }; room.state = next; room.status = next.phase === 'over' ? 'finished' : 'playing'; grant(room, st, next); }
  room.updated = now;
}
const md5 = (o) => createHash('md5').update(JSON.stringify(o)).digest('hex');
const stats = { fetch: 0, lost: 0, dropped: 0, err: {} };
const FAULT = { drop: +(process.env.DROP ?? 0.02), lose: +(process.env.LOSE ?? 0.01) };
function server(url, body, uid) {
  if (url.endsWith('/rest/v1/rpc/yut_state')) {
    const p = DB.players.get(uid); if (p) p.seen = now;
    const s = snapshotFor(uid), h = md5(s);
    return h === body.p_known ? { h } : { h, snap: s };
  }
  if (url.endsWith('/rest/v1/rpc/yut_offline')) { const p = DB.players.get(uid); if (p) p.seen = null; return null; }
  if (body.action === 'connect') { DB.players.set(uid, { id: uid, name: body.name, pet: body.pet, seen: now }); return { snapshot: snapshotFor(uid) }; }
  if (!DB.players.has(uid)) fail(409, 'connect first');
  const key = uid + ':' + body.commandId, first = !DB.receipts.has(key);
  DB.receipts.add(key); DB.players.get(uid).seen = now;
  if (first) execute(uid, body);
  return { snapshot: snapshotFor(uid) };
}
globalThis.fetch = (url, opts) => new Promise((resolve, reject) => {
  stats.fetch++;
  const uid = /Bearer (\S+)/.exec(opts.headers.Authorization)[1], body = JSON.parse(opts.body || '{}');
  const lat1 = 40 + rnd() * 400, lat2 = 40 + rnd() * 400, r = rnd();
  if (r < FAULT.drop) { stats.dropped++; setTimeout(() => reject(new TypeError('network')), lat1 + 3000); return; }
  setTimeout(() => {
    let out, status = 200;
    try { out = server(url, body, uid); } catch (e) { status = e.status || 500; out = { error: e.message }; stats.err[e.message] = (stats.err[e.message] || 0) + 1; }
    Promise.resolve(out).then((data) => {
      if (r < FAULT.drop + FAULT.lose) { stats.lost++; setTimeout(() => reject(new TypeError('lost')), lat2); return; }
      setTimeout(() => resolve({ ok: status < 300, status, json: async () => data ?? {} }), lat2);
    });
  }, lat1);
});

/* ── 클라이언트 (ui.mjs와 같은 판단) ── */
const TURN_MS = 20000;
class Client {
  constructor(k, uid, name, pet, mod) {
    Object.assign(this, { k, uid, name, pet, snapshot: null, shown: null, busy: false, requesting: false, lastRev: -1, roomKey: '', epoch: 0, transition: Promise.resolve(), clock: { key: '', end: 0 }, view: { live: false, moves: [] }, wait: { key: '', at: 0 }, silent: 0, errors: [] });
    this.doc = globalThis.__docs[k] = fakeDoc(); globalThis.__cl.push(this);
    this.net = mod.createNetwork({ base: 'https://x.supabase.co', getToken: async () => uid, onChange: (n) => this.incoming(n), onError: (e) => this.errors.push('poll:' + e.message) });
  }
  myTurn() { const s = this.shown; return !!s && s.phase !== 'over' && !!this.snapshot?.connected && this.snapshot?.self?.id === s.players[s.turn]?.id; }
  activeMoves() { return this.shown && this.shown.phase === 'move' && this.myTurn() && !this.busy && !this.requesting ? C.legalMoves(this.shown) : []; }
  async animWait(ms, serial) { let left = ms; while (left > 0) { if (serial !== this.epoch) return; await new Promise((r) => setTimeout(r, 100)); if (!this.doc.hidden) left -= 100; } }      // rAF는 가려지면 멈춤
  resetScene() { this.clock.key = ''; this.epoch++; this.transition = Promise.resolve(); this.lastRev = -1; this.roomKey = ''; this.busy = false; this.shown = null; }
  enqueueState(next, key) {
    if (!next) return;
    if (this.roomKey !== key) { this.resetScene(); this.roomKey = key; this.lastRev = next.revision; this.shown = next; this.render(); return; }
    if (next.revision <= this.lastRev) return;
    this.lastRev = next.revision; const serial = this.epoch;
    this.transition = this.transition.then(async () => {
      if (serial !== this.epoch) return;
      this.busy = true; this.render();
      const last = next.last;
      if ((last.type === 'roll' || last.type === 'pass') && last.result) { await this.animWait(1600, serial); if (last.type === 'pass') await this.animWait(1100, serial); }
      else if (last.type === 'move') await this.animWait(300 + 260 * (last.move?.path?.length || 1), serial);
      if (serial !== this.epoch) return;
      this.shown = next; this.busy = false; this.render();
    });
  }
  incoming(next) {      // ui.mjs incoming 그대로 (FIX에서만 다시 그림)
    const previous = this.snapshot; this.snapshot = next;
    if (previous?.connected && !next.connected && this.shown) { if (OPT.has('fixui')) this.render(); return; }
    const room = next.room;
    if (room?.state && (room.state.auto || []).includes(next.self?.id) && !this.doc.hidden && !this.resuming && this.net.resume) { this.resuming = true; stats.resumes = (stats.resumes || 0) + 1; this.net.resume().catch(() => {}).finally(() => setTimeout(() => { this.resuming = false; }, 3000)); }      // 297
    if (room?.state) { this.enqueueState(room.state, room.id); if (OPT.has('fixui') && previous && !previous.connected && !this.busy) this.render(); return; }
    if (this.shown) this.resetScene();
    this.render();
  }
  async action(work) {
    if (this.requesting) return; this.requesting = true; this.view.live = false;
    try { await work(); } catch (e) { this.errors.push(e.status + ':' + e.message); }
    finally { this.requesting = false; if (!this.busy) this.render(); }
  }
  doThrow(p) { if (!this.shown || this.shown.phase !== 'roll' || !this.myTurn() || this.busy || this.requesting) { this.silent++; return; } this.action(() => this.net.roll(Math.min(1, Math.max(0, p)))); }
  doMove(id) { if (!this.activeMoves().some((m) => m.id === id)) { this.silent++; return; } this.action(() => this.net.move(id)); }
  render() {      // 화면에 보이는 것 (방석 live · 갈 수 있는 말) + 시계
    const s = this.shown;
    this.view = { live: !!(s && s.phase === 'roll' && this.myTurn() && !this.busy && !this.requesting), moves: this.activeMoves().map((m) => m.id) };
    (this.dbg ||= []).push([Math.round(now / 100) / 10, this.view.live ? 'L' : '-', this.busy ? 'B' : '', this.requesting ? 'R' : '', this.myTurn() ? 'T' : '', this.snapshot?.connected ? 'C' : 'off', s?.revision]); if (this.dbg.length > 12) this.dbg.shift();
    this.clockSync();
  }
  clockSync() {
    if (OPT.has('nudge')) this.waitSync();
    const s = this.shown, live = s && this.myTurn() && !this.busy && !this.requesting && (s.phase === 'roll' || s.phase === 'move');
    const key = live ? this.roomKey + ':' + s.revision + ':' + s.phase : '';
    if (key === this.clock.key) return;
    this.clock.key = key; if (!key) return;
    this.clock.end = now + TURN_MS;
    const tick = () => { if (this.clock.key !== key) return; if (!this.doc.hidden && now >= this.clock.end) return this.timeUp(key); setTimeout(tick, 100); };
    setTimeout(tick, 100);
  }
  waitSync() {      // 다른 사람 차례가 45초 넘게 그대로면 서버에 '대신 두기'를 부탁 (ui.mjs와 같게)
    const s = this.shown, key = s && s.phase !== 'over' && s.players[s.turn]?.id !== this.snapshot?.self?.id ? this.roomKey + ':' + s.revision : '';
    if (process.env.TG == globalThis.__g) console.log(Math.round(now), this.name, 'waitSync', key, this.wait.key);
    if (key === this.wait.key) return;
    this.wait = { key, at: now };
    if (!key) return;
    const tick = () => {
      if (this.wait.key !== key || this.stop) return;
      if (process.env.TG == globalThis.__g && now - this.wait.at >= 44000) console.log(Math.round(now), this.name, 'tick', this.doc.hidden, !!this.snapshot?.connected, this.requesting, this.busy, Math.round(now - this.wait.at));
      const auto = (s.auto || []).includes(s.players[s.turn]?.id), W = auto ? 1300 : 11000;
      if (!this.doc.hidden && this.snapshot?.connected && !this.requesting && !this.busy && !this.wait.asking && now - this.wait.at >= W) { this.wait.asking = true; this.wait.at = now - W + (auto ? 1500 : 4000); this.net.nudge().catch((e) => this.errors.push('nudge:' + e.message)).finally(() => { this.wait.asking = false; }); }
      setTimeout(tick, 1000);
    };
    setTimeout(tick, 1000);
  }
  humanLoop() {      // 사람: 화면에 던질 수 있게 보이면 던지고, 말이 보이면 옮김 (가끔 딴짓 → 20초 자동)
    setTimeout(() => {
      this.hl = (this.hl || 0) + 1;
      if (!this.doc.hidden && rnd() < .7) {
        if (this.view.live) this.doThrow(rnd() < .06 ? .95 : .2 + rnd() * .6);
        else if (this.view.moves.length) this.doMove(pick(this.view.moves));
      }
      if (!this.stop) this.humanLoop();
    }, 1500 + rnd() * 6000);
  }
  timeUp(key) {
    if (key !== this.clock.key || !this.shown || !this.myTurn()) return;
    if (this.busy || this.requesting) { setTimeout(() => this.timeUp(key), 300); return; }
    if (this.shown.phase === 'roll') this.doThrow(.3 + rnd() * .35);
    else { const ms = this.activeMoves(); if (ms.length) { const b = C.bestMove(this.shown); this.doMove(ms.some((m) => m.id === b) ? b : ms[0].id); } }
  }
  hide(ms) { if (this.doc.hidden) return; this.doc.hidden = true; this.doc.fire(); setTimeout(() => { this.doc.hidden = false; this.doc.fire(); }, ms); }
}

/* ── 한 판 (2~4명) ── */
const NP = OPT.has('p4') ? [4] : OPT.has('p3') ? [3] : OPT.has('mix') ? [2, 3, 4] : [2];
const PETS = ['shiba', 'capybara', 'maltese', 'pom'], NAMES = ['A', 'B', 'C', 'D'];
async function game(g) {
  DB = fresh(); Q = []; now = 0;
  globalThis.__cl = [];
  const n = NP[g % NP.length], cl = [];
  for (let k = 0; k < n; k++) cl.push(new Client(k, NAMES[k].toLowerCase() + g, NAMES[k], PETS[k], await netModule(k, SRC)));
  const A = cl[0];
  const run = async (until, cond) => { while (now < until) { await drain(); if (cond && cond()) return true; Q.sort((p, q) => p.t - q.t || p.id - q.id); const e = Q.shift(); if (!e) return false; now = e.t; e.fn(); } return false; };
  const sync = async (p) => { let done = false; p.then(() => { done = true; }, () => { done = true; }); await run(now + 60000, () => done); };
  for (let i = 0; i < 5 && !cl.every((c) => c.snapshot?.connected); i++) for (const c of cl) if (!c.snapshot?.connected) await sync(c.net.connect({ name: c.name, pet: c.pet }));      // 사람이 다시 누름
  for (let i = 0; i < 20 && !DB.rooms.some((r) => r.status === 'playing'); i++) {
    const inRoom = () => DB.rooms.find((r) => r.members.includes(A.uid))?.members || [];
    for (const c of cl.slice(1)) if (!inRoom().includes(c.uid)) { await sync(A.net.invite(c.uid)); await run(now + 2500); const inv = c.snapshot?.invites?.[0]; if (inv) await sync(c.net.respond(inv.id, true)); await run(now + 1500); }
    if (inRoom().length === n) { await sync(A.net.start()); await run(now + 2000); }
  }
  const room = () => DB.rooms.find((r) => r.status === 'playing' || r.status === 'finished');
  if (!room()) return { g, result: 'nostart' };
  const hider = (c) => { const t = 20000 + rnd() * 150000; setTimeout(() => { if (room()?.status === 'playing') { c.hide(3000 + rnd() * 37000); hider(c); } }, t); };
  for (const c of cl) { hider(c); c.humanLoop(); }
  if (OPT.has('absent')) { const c = pick(cl); setTimeout(() => { c.doc.hidden = false; c.hide(6 * 60000); }, 30000 + rnd() * 120000); }
  const quitters = new Set();
  if (OPT.has('quit')) { const c = pick(cl); setTimeout(() => { if (room()?.status !== 'playing') return; quitters.add(c.uid); c.stop = true; c.net.leave().catch(() => {}).finally(() => { c.net.disconnect().catch(() => {}); }); }, 20000 + rnd() * 200000); }      // 297: 게임 중에 한 사람이 나감 → 자동 두기로 끝까지
  let lastRev = -1, since = 0;
  const LIMIT = 180 * 60000;
  const info = (c) => ({ who: c.name, connected: !!c.snapshot?.connected, busy: c.busy, requesting: c.requesting, hidden: c.doc.hidden, live: c.view.live, silent: c.silent, shownRev: c.shown?.revision, clientMoves: c.shown ? C.legalMoves(c.shown).map((m) => m.id) : null, errors: c.errors.slice(-3), clock: c.clock.key, clockLeft: Math.round((c.clock.end || 0) - now), auto: (c.shown?.auto || []).map((x) => x === c.uid ? "ME" : "x"), srvAuto: (DB.rooms.find((r) => r.members.includes(c.uid))?.state?.auto || []).length, resuming: !!c.resuming, stop: !!c.stop, dbg: (c.dbg || []).map((x) => x.join(' ')), now: Math.round(now / 100) / 10, humans: c.hl || 0 });
  while (now < LIMIT) {
    await run(now + 1000);
    const r = room(); if (!r) return { g, n, result: 'gone' };
    if (r.status === 'finished') {      // 291: 등수·코인 확인
      const st = r.state, ranks = st.ranks || [], bad = [];
      if (ranks.length !== n || new Set(ranks).size !== n) bad.push('ranks ' + JSON.stringify(ranks));
      if (st.winner !== ranks[0]) bad.push('winner');
      const w = DB.grants[r.id + ':winner'], s2 = DB.grants[r.id + ':second'];
      const gone = new Set(st.left || []);
      if (gone.has(ranks[0]) ? !!w : (!w || w.user !== ranks[0] || w.amount !== 100)) bad.push('winner grant');
      if (n >= 3 && !gone.has(ranks[1]) ? !s2 || s2.user !== ranks[1] || s2.amount !== 50 : !!s2) bad.push('second grant');
      if ([...quitters].some((q) => !gone.has(q))) bad.push('quitter not auto');
      if (st.players.filter((p) => p.tokens.every((t) => t.pos === 'finished')).length !== n - 1) bad.push('finished count');
      await run(now + 20000);      // 끝난 화면이 모두에게 보이는지 (밀린 애니메이션·잠깐 끊김 포함)
      for (const c of cl) if (!quitters.has(c.uid) && c.shown?.phase !== 'over' && !c.doc.hidden) bad.push(c.name + ' not over ' + JSON.stringify({ rank: ranks.indexOf(c.uid), connected: !!c.snapshot?.connected, busy: c.busy, req: c.requesting, shownRev: c.shown?.revision, final: st.revision, snapRev: c.snapshot?.room?.state?.revision, snapRoom: c.snapshot?.room ? c.snapshot.room.status : null, errs: c.errors.slice(-2) }));
      return bad.length ? { g, n, result: 'BADEND', bad } : { g, n, result: 'over', t: now, rev: st.revision };
    }
    if (r.state.revision !== lastRev) { lastRev = r.state.revision; since = now; }
    if ((r.state.ranks || []).includes(r.state.players[r.state.turn].id)) return { g, n, result: 'BADTURN', ranks: r.state.ranks, turn: r.state.turn };
    if (Math.floor(now / 60000) !== Math.floor((now - 1000) / 60000)) (globalThis.__tl ||= []).push(r.state.revision + cl.filter((c) => c.doc.hidden).map((c) => c.name.toLowerCase()).join(''));
    const cur = r.state.players[r.state.turn].id, curC = cl.find((c) => c.uid === cur);
    if (curC.doc.hidden && !OPT.has('absent') && !(r.state.auto || []).includes(cur)) since = Math.max(since, now - 1);      // 차례인 사람이 앱을 가린 동안은 기다리는 게 맞음
    if (now - since > (OPT.has('absent') ? 90000 : 60000)) {      // 297: 나간 사람도 자동 두기라서 60초 안에 판이 움직여야 함 (absent는 둘 다 잠깐 끊기는 경우가 있어 90초)
      const st = r.state;
      return { g, n, result: 'STALL', rev: st.revision, phase: st.phase, turn: curC.name, ranks: st.ranks, pending: st.pending?.kind, serverMoves: S.legalMoves(st).map((m) => m.id + '@' + m.from), clients: cl.map(info) };
    }
  }
  { const r = room(), st = r?.state; return { g, n, result: 'timeout', tl: globalThis.__tl.join(' '), rev: st?.revision, phase: st?.phase, ranks: st?.ranks, clients: cl.map(info) }; }
}
async function gameOnce(g) { globalThis.__g = g; globalThis.__tl = []; const r = await game(g); for (const c of globalThis.__cl || []) c.stop = true; return r; }

const out = { over: 0, STALL: 0, other: 0 }, stalls = [], byN = {};
for (let g = 1; g <= GAMES; g++) {
  const r = await gameOnce(g);
  byN[r.n] = byN[r.n] || {}; byN[r.n][r.result] = (byN[r.n][r.result] || 0) + 1; if (r.result === 'over') { byN[r.n].min = (byN[r.n].min || 0) + r.t / 60000; byN[r.n].revs = (byN[r.n].revs || 0) + r.rev; }
  if (r.result === 'over') out.over++; else if (r.result === 'STALL') { out.STALL++; stalls.push(r); } else { out.other++; stalls.push(r); }
}
const kinds = {};
for (const s of stalls) { const k = s.result + ' ' + (s.clients ? s.clients.map((c) => `${c.who}:${c.connected ? 'on' : 'OFF'}${c.busy ? ',busy' : ''}${c.requesting ? ',req' : ''}`).join(' ') + ` phase=${s.phase} clientMoves=${JSON.stringify(s.clients.find((c) => c.who === s.turn)?.clientMoves)}` : ''); kinds[k] = (kinds[k] || 0) + 1; }
for (const k in byN) if (byN[k].over) { byN[k].avgMin = Math.round(byN[k].min / byN[k].over); byN[k].avgRev = Math.round(byN[k].revs / byN[k].over); delete byN[k].min; delete byN[k].revs; }
console.log(JSON.stringify({ server: SERVER, opts: [...OPT], ...out, byN, fetch: stats.fetch, dropped: stats.dropped, lost: stats.lost, errors: stats.err }));
for (const [k, n] of Object.entries(kinds).sort((a, b) => b[1] - a[1]).slice(0, 8)) console.log(n, k);
for (const x of stalls.slice(0, 6)) console.log('example', JSON.stringify(x));
