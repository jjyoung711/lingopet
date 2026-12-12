// 171: survival XP + graduation engine (node, no browser). Run: node grad_core.js
const fs = require('fs');
global.window = {}; global.BREEDS = { pom: { sp: 'dog' }, yorkie: { sp: 'dog' }, korshort: { sp: 'cat' } };
const src = fs.readFileSync(__dirname + '/../src/core.js', 'utf8');
const { PET_CONFIG, PetCore } = new Function(src + '; return { PET_CONFIG, PetCore };')();
const H = 3600000, DAY = 24 * H, FREEZE = [{ from: 0, to: Infinity }];
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'PASS ' : 'FAIL ') + m + (c && x === undefined ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
const t0 = Date.UTC(2026, 10, 1, 15, 0, 0);
const fresh = (breed = 'pom') => { const S = PetCore.blank('guest', t0); S.profile = { nick: 'T' }; PetCore.adopt(S, breed, 'Max', t0); return S; };
// ① alive pet (decay frozen by a pause), wall-clock days
{ const S = fresh(); const at = (ms) => PetCore.xpView(S, t0 + ms, FREEZE).v;
  const seq = [[0, 0], [DAY - 60000, 0], [DAY, 10], [6 * DAY, 60], [7 * DAY, 70], [13 * DAY, 130], [14 * DAY, 140], [20 * DAY, 140]].map(([ms, want]) => [ms / H, at(ms), want]);
  ok(seq.every(([, g, w]) => g === w), '① 0 → 23:59 0 → 24h 10 → 6d 60 → 7d 70 → 13d 130 → 14d 140 → 20d 140', seq);
  ok(PetCore.xpView(S, t0 + 7 * DAY, FREEZE).stage === 'adult' && PetCore.xpView(S, t0 + 6 * DAY, FREEZE).stage === 'baby', '   stage: baby below 70, adult from 70');
  // persist at 3 days, then the device clock goes back 5 hours and forward again: no double
  PetCore.xpSync(S, t0 + 3 * DAY + 5, FREEZE); const v3 = S.dog.xp.v; PetCore.xpSync(S, t0 + 3 * DAY - 5 * H, FREEZE); const back = S.dog.xp.v; PetCore.xpSync(S, t0 + 3 * DAY + 10, FREEZE);
  ok(v3 === 30 && back === 30 && S.dog.xp.v === 30, '   clock back 5h then forward: still 30 (no double, no loss)', [v3, back, S.dog.xp.v]);
  // two tabs: both sync the same moment → same stored value
  const S2 = JSON.parse(JSON.stringify(S)); PetCore.xpSync(S, t0 + 4 * DAY, FREEZE); PetCore.xpSync(S2, t0 + 4 * DAY, FREEZE);
  ok(S.dog.xp.v === 40 && S2.dog.xp.v === 40, '   two tabs syncing the same time give the same 40'); }
// ② deaths
{ const S = fresh(); const D = S.dog; D.at = t0 + 7 * H; D.food = 0; D.water = D.petClean = D.roomClean = D.aff = 100;
  const v = PetCore.view(D, t0 + 5 * DAY, []); ok(v.status === 'dead' && v.endAt === t0 + 55 * H, '② food 0 from 7h, others 0 at 15h → dies at 55h', (v.endAt - t0) / H);
  ok(PetCore.xpView(S, t0 + 5 * DAY, []).v === 20, '   opened 5 days later: 20 XP (lived 55h)', PetCore.xpView(S, t0 + 5 * DAY, []).v); }
{ const S = fresh(); const D = S.dog; D.food = 0; D.water = D.petClean = D.roomClean = D.aff = 100;      // food 0 from adoption
  const v = PetCore.view(D, t0 + 3 * DAY, []); ok(v.endAt === t0 + 48 * H, '   death exactly at the 48h boundary', (v.endAt - t0) / H);
  ok(PetCore.xpView(S, t0 + 3 * DAY, []).v === 10, '   → 10 XP (death wins the 48h boundary)', PetCore.xpView(S, t0 + 3 * DAY, []).v); }
{ // spec example: dies at 60 XP, 3 days as a tombstone, revive → 60 until 23:59, 70 at 24h
  const S = fresh(); const D = S.dog; S.coins.balance = 1000;
  D.at = t0 + 4.5 * DAY; D.food = 0; D.water = D.petClean = D.roomClean = D.aff = 100; D.zero = {};      // food 0 from 4.5 days → dies at 6.5 days
  const death = t0 + 6.5 * DAY, wake = death + 3 * DAY;
  ok(PetCore.view(D, wake, []).endAt === death, '③ dies at 6.5 days');
  ok(PetCore.xpView(S, wake, []).v === 60, '   opened 3 days after death: 60 (only lived days)', PetCore.xpView(S, wake, []).v);
  PetCore.settle(S, wake, []); ok(D.status === 'dead' && D.xp.seg === null && D.xp.v === 60, '   tombstone: XP frozen at 60');
  ok(PetCore.xpView(S, wake + 2 * DAY, []).v === 60, '   still 60 two days later');
  const r = PetCore.revive(S, wake, [], D.endAt); ok(r.ok, '   revive');
  ok(PetCore.xpView(S, wake + DAY - 60000, FREEZE).v === 60 && PetCore.xpView(S, wake + DAY, FREEZE).v === 70, '   after revive: 60 at 23:59, 70 at 24h (dead days not counted)', [PetCore.xpView(S, wake + DAY - 60000, FREEZE).v, PetCore.xpView(S, wake + DAY, FREEZE).v]); }
{ // old save without xp: history complete → back-filled from adoption; incomplete → from now
  const S = fresh(); delete S.dog.xp; ok(PetCore.xpView(S, t0 + 9 * DAY, FREEZE).v === 90, '   old save, full history: back-filled 90 at 9 days');
  const S2 = fresh(); delete S2.dog.xp; S2.dog.revives = 1; const v = PetCore.xpView(S2, t0 + 9 * DAY, FREEZE); ok(v.v === 0 && v.src === 'upd', '   old save, missing revive record: measured from the update (0)', v); }
// ③ purchase
{ const mk = (bal, xpDays) => { const S = fresh(); S.coins.balance = bal; S.dog.xp = { v: 0, seg: t0, nx: t0 + DAY, at: t0, src: 'born' }; return [S, t0 + xpDays * DAY]; };
  let [S, t] = mk(500, 13); let r = PetCore.graduate(S, t, FREEZE, 'pink'); ok(!r.ok && r.why === 'xp' && S.coins.balance === 500, '③ 130 XP: no purchase', r);
  [S, t] = mk(199, 14); r = PetCore.graduate(S, t, FREEZE, 'pink'); ok(!r.ok && r.need === 1 && S.coins.balance === 199, '   199 coins: 1 short, nothing charged', r);
  [S, t] = mk(200, 14); r = PetCore.graduate(S, t, FREEZE, 'pink'); ok(r.ok && S.coins.balance === 0 && S.dog.status === 'departing', '   200 coins: paid, balance 0, departing', [r, S.coins.balance]);
  const again = PetCore.graduate(S, t + 5, FREEZE, 'black'); ok(again.ok && again.dup && S.coins.balance === 0 && S.grad.list.length === 1 && S.grad.list[0].color === 'pink', '   tapping again: same ticket, no second charge', again);
  [S, t] = mk(201, 14); r = PetCore.graduate(S, t, FREEZE); ok(r.ok && S.coins.balance === 1 && S.grad.list[0].color === 'navy', '   201 coins: 1 left, default navy jacket');
  const xpAfter = S.dog.xp.v, v1 = PetCore.view(S.dog, t + 30 * DAY, []); ok(v1.status === 'departing' && PetCore.xpView(S, t + 30 * DAY, []).v === xpAfter, '   departed pet: no decay/death/XP afterwards', [v1.status, v1.food]);
  const L1 = PetCore.landed(S, r.gid, t + 9000), L2 = PetCore.landed(S, r.gid, t + 99000); ok(L1.changed && !L2.changed && S.dog.status === 'grad' && S.grad.list[0].done === t + 9000 && S.grad.cur === null, '   landing completes once (skip/resume converge)');
  [S, t] = mk(900, 14); S.dog.food = 0; S.dog.zero = {}; S.dog.at = t - 49 * H; S.dog.xp = { v: 140, seg: null, nx: null, at: t, src: 'born' }; S.dog.status = 'dead'; S.dog.endAt = t - H;
  r = PetCore.graduate(S, t, [], 'navy'); ok(!r.ok && r.why === 'dead' && S.coins.balance === 900, '   140 XP but a tombstone: cannot graduate', r);
  S.dog.revives = 0; S.revived = {}; const rv = PetCore.revive(S, t, [], S.dog.endAt); r = PetCore.graduate(S, t + 1, FREEZE, 'navy'); ok(rv.ok && r.ok, '   revived at 140: can graduate right away', [rv.ok, r]); }
// ⑤ seats
{ const S = fresh(); const G = PetCore.gradOf(S); const add = (breed, n) => { for (let i = 0; i < n; i++) { const S2 = { dog: { id: 'p' + G.list.length, breed, born: t0, status: 'home', xp: { v: 140, seg: t0, nx: t0 + DAY } }, coins: { balance: 200, spent: 0 }, grad: G, purchases: [], ledger: [], careLog: [], revived: {}, acc: { own: {}, wear: {}, gone: {} }, inv: {}, owned: {} }; Object.assign(S2.dog, { food: 100, water: 100, petClean: 100, roomClean: 100, aff: 100, at: t0 + 15 * DAY }); const r = PetCore.graduate(S2, t0 + 15 * DAY, FREEZE); if (!r.ok) console.log(r); } };
  add('pom', 1); ok(G.list[0].seat === 0, '⑤ first graduate: class 1 seat 1');
  add('yorkie', 1); ok(G.list[1].seat === 4, '   Yorkie takes the first empty window seat (seat 5)', G.list[1].seat);
  add('pom', 18); ok(G.list.length === 20 && new Set(G.list.map((g) => g.seat)).size === 20 && Math.max(...G.list.map((g) => g.seat)) === 19, '   20 graduates fill class 1 exactly');
  add('pom', 1); ok(G.list[20].seat === 20, '   21st → class 2 seat 1', G.list[20].seat);
  add('yorkie', 1); ok(G.list[21].seat === 24, '   next Yorkie → class 2 first window seat (seat 5)', G.list[21].seat); }
console.log(fails ? `FAILS: ${fails}` : 'ALL PASS');
