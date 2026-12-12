// node pet_rules_test.js — gauges: 12 active hours a day, −12.5 per active hour, no decrease while sleeping; care fills to 100
const fs = require('fs');
const src = fs.readFileSync('/home/claude/hub/src/core.js', 'utf8');
const { PET_CONFIG, PetCore } = new Function(src + '; return { PET_CONFIG, PetCore };')();
const HR = 3600000, G = ['food', 'water', 'petClean', 'roomClean', 'aff'];
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL', m, x === undefined ? '' : JSON.stringify(x)); } };
const near = (a, b, e = 0.01) => Math.abs(a - b) < e;
const at = (d, h, m = 0) => new Date(2026, 10, d, h, m, 0, 0).getTime();          // November 2026, local time
const fresh = (t, val = 100) => { const S = PetCore.blank('guest', t); PetCore.adopt(S, 'pom', 'Coco', t); for (const k of G) S.dog[k] = val; S.inv.food = S.inv.water = S.inv.shampoo = 99; return S; };
const V = (S, t) => PetCore.view(S.dog, t, []);
// ── config ──
ok(PET_CONFIG.decayPerHour === 12.5 && PET_CONFIG.activeHours === 12 && PET_CONFIG.activeStart === 8 && PET_CONFIG.status.good === 50 && PET_CONFIG.status.care === 25, 'config: 12.5 per hour, 12 active hours from 08:00, ranges 50 / 25');
// ── decay in the active time ──
let S = fresh(at(10, 8));
ok(near(V(S, at(10, 12)).food, 50) && near(V(S, at(10, 14)).food, 25) && near(V(S, at(10, 16)).food, 0), 'active 4 h → 50, 6 h → 25, 8 h → 0', [V(S, at(10, 12)).food, V(S, at(10, 14)).food, V(S, at(10, 16)).food]);
ok(['food', 'water', 'clean', 'aff'].every((k) => near(V(S, at(10, 12))[k], 50)), 'all four gauges go down at the same speed');
ok(near(V(S, at(10, 8, 1)).food, 100 - 12.5 / 60, 1e-6) && near(V(S, at(10, 8, 7)).aff, 100 - 12.5 * 7 / 60, 1e-6), 'decimals are kept (1 minute = 0.2083…)', V(S, at(10, 8, 1)).food);
ok(V(S, at(10, 20)).food === 0 && V(S, at(12, 9)).food === 0 && V(S, at(12, 9)).status === 'home' && V(S, at(12, 9)).label === 'Critical', 'at 0 the pet stays (Critical); it is not removed');
// ── sleeping time: no decrease ──
S = fresh(at(10, 16));
ok(near(V(S, at(10, 20)).food, 50) && near(V(S, at(11, 2)).food, 50) && near(V(S, at(11, 8)).food, 50) && near(V(S, at(11, 9)).food, 37.5), '16:00 100 → 20:00 50 → stays 50 all night → 09:00 37.5', [V(S, at(10, 20)).food, V(S, at(11, 8)).food, V(S, at(11, 9)).food]);
ok(V(S, at(10, 21)).asleep && V(S, at(11, 7, 59)).asleep && !V(S, at(11, 8)).asleep && !V(S, at(10, 19, 59)).asleep, 'asleep 20:00–08:00, awake 08:00–20:00');
ok(V(S, at(10, 23)).wakeAt === at(11, 8) && V(S, at(11, 3)).wakeAt === at(11, 8) && V(S, at(10, 12)).sleepAt === at(10, 20), 'wake / sleep times');
// only the overlap with active hours counts (not "elapsed minus 12")
S = fresh(at(10, 18));
ok(near(V(S, at(11, 10)).food, 50), 'saved 18:00 → next day 10:00 = 2 h + 2 h active → 50', V(S, at(11, 10)).food);
S = fresh(at(10, 22));
ok(near(V(S, at(11, 6)).food, 100) && near(V(S, at(11, 10)).food, 75), 'saved at night 22:00 → 06:00 still 100 → 10:00 75');
// several days offline
S = fresh(at(10, 19), 100);
ok(near(V(S, at(10, 20)).food, 87.5) && near(V(S, at(11, 12)).food, 37.5) && near(V(S, at(11, 15)).food, 0) && V(S, at(15, 13)).food === 0, 'several days away: each day\'s active hours are counted, clamped at 0');
// settle then continue: same result as one long calculation (no double counting)
{ const A = fresh(at(10, 9)), B = fresh(at(10, 9)); PetCore.settle(A, at(10, 11), []); PetCore.settle(A, at(10, 23), []); PetCore.settle(A, at(11, 8, 30), []);
  ok(near(V(A, at(11, 9)).food, V(B, at(11, 9)).food, 1e-6) && A.dog.at === at(11, 8, 30), 'settling in steps = one calculation (no time counted twice)', [V(A, at(11, 9)).food, V(B, at(11, 9)).food]); }
// ── the day in the spec ──
S = fresh(at(10, 8), 60);
const careAll = (t, tag) => { const r = [PetCore.care(S, 'food', t, [], 'f' + tag), PetCore.care(S, 'water', t, [], 'w' + tag)]; r.clean = [PetCore.cleanCycle(S, t, [], 'c' + tag), PetCore.care(S, 'clean', t, [], 'h' + tag)]; S.inv['dog.duck'] = 1; PetCore.toyUse(S, 'dog.duck', t, [], 'u' + tag); r.push(PetCore.bond(S, 'dog.duck', t, [], 'p' + tag)); return r; };
careAll(at(10, 8), 1); let v = V(S, at(10, 8));
ok(['food', 'water', 'clean', 'aff'].every((k) => near(v[k], 100)), '08:00 care → 100');
v = V(S, at(10, 12)); ok(['food', 'water', 'clean', 'aff'].every((k) => near(v[k], 50)) && v.label === 'Good', '12:00 before care 50 (still Good)');
let r = careAll(at(10, 12), 2); v = V(S, at(10, 12));
ok(r.every((x) => x.ok && x.gain === 50) && r.clean.every((x) => x.ok && x.gain === 25) && ['food', 'water', 'clean', 'aff'].every((k) => near(v[k], 100)) && v.cleanPct === 100, '12:00 care: food · water · play +50 each, room cleaning +25 and bath +25 → all 100', [r.map((x) => x.gain), r.clean.map((x) => x.gain)]);
careAll(at(10, 16), 3); v = V(S, at(10, 20)); ok(near(v.food, 50) && near(v.aff, 50), '16:00 care → 20:00 (bedtime) 50');
v = V(S, at(11, 8)); ok(near(v.food, 50) && near(v.clean, 50), 'next day 08:00: still 50 after the night');
careAll(at(11, 8), 4); ok(near(V(S, at(11, 8)).water, 100), 'care → 100 again');
// three visits at once do not last the whole day
S = fresh(at(10, 8), 100); ok(near(V(S, at(10, 20)).food, 0), 'caring only in the morning: 0 by the evening');
// ── status ranges ──
S = fresh(at(10, 8), 100);
ok(V(S, at(10, 12)).label === 'Good' && V(S, at(10, 12, 2)).label === 'Good' && V(S, at(10, 12, 3)).label === 'Needs care' && V(S, at(10, 14)).label === 'Needs care' && V(S, at(10, 14, 3)).label === 'Critical', 'Good 50–100 · Needs care 25–<50 · Critical 0–<25 (by the number shown: 49.6 shows 50 = Good)');
// ── care results ──
S = fresh(at(10, 8), 30);
r = PetCore.care(S, 'food', at(10, 8), [], 'a'); ok(r.ok && r.gain === 70 && S.dog.food === 100 && S.inv.food === 98, 'feeding → 100 (shows the real +70), one item used');
ok(PetCore.care(S, 'food', at(10, 8), [], 'a').ok === false && S.inv.food === 98, 'the same finish event twice → once');
ok(PetCore.canCare(S, 'food', at(10, 8), []).why === 'full' && PetCore.canCare(S, 'food', at(10, 9), []).ok, 'full → not again; an hour later it can be done again (no 6-hour wait)');
r = PetCore.care(S, 'water', at(10, 8), [], 'b'); ok(r.ok && S.dog.water === 100, 'water → 100');
r = PetCore.care(S, 'clean', at(10, 8), [], 'c'); ok(r.ok && r.gain === 35 && S.dog.petClean === 100 && S.dog.roomClean === 30 && V(S, at(10, 8)).clean === 65 && V(S, at(10, 8)).cleanPct === 65 && V(S, at(10, 8)).dust > 0, 'bath finished → pet hygiene 100 only; the room stays 30, total 65 (+35), dust stays', [r.gain, S.dog.petClean, S.dog.roomClean]);
ok(PetCore.canCare(S, 'clean', at(10, 8), []).why === 'full', 'bath again right away → not needed (pet hygiene is 100) even though the total is 65');
S = fresh(at(10, 8), 40); ok(V(S, at(10, 8)).dust === 12, 'dust piles at 40');
r = PetCore.cleanCycle(S, at(10, 8), [], 'cy'); ok(r.ok && r.gain === 30 && S.dog.roomClean === 100 && S.dog.petClean === 40 && V(S, at(10, 8)).clean === 70 && V(S, at(10, 8)).dust === 0, 'a finished cleaning cycle → room 100 only; pet hygiene stays 40, total 70 (+30)', [r.gain, S.dog.roomClean, S.dog.petClean]);
ok(PetCore.cleanCycle(S, at(10, 8), [], 'cy').ok === false, 'the same cycle twice → once');
{ const T = fresh(at(10, 8), 40); PetCore.cleanDust(T, T.dog.dust.length ? T.dog.dust[0][0] : (PetCore.syncDust(T.dog, at(10, 8), [], (s) => [50, 70]), T.dog.dust[0][0]), at(10, 8), [], 'd1'); ok(T.dog.roomClean === 45 && T.dog.petClean === 40 && V(T, at(10, 8)).clean === 42.5, 'one dust pile vacuumed → room +5 only (pet hygiene unchanged), total +2.5', [T.dog.roomClean, T.dog.petClean]); }
// ── cleanliness = (room + pet) ÷ 2 — the table in the request ──
{ const row = (rc, pc) => { const T = fresh(at(10, 8), 50); T.dog.roomClean = rc; T.dog.petClean = pc; const v = V(T, at(10, 8)); return [v.clean, v.cleanPct]; };
  const got = [[0, 0], [100, 0], [0, 100], [100, 60], [100, 100]].map(([a, b]) => row(a, b)), want = [0, 50, 50, 80, 100];
  ok(got.every(([c, p], i) => c === want[i] && p === want[i]), 'room/pet 0/0 → 0, 100/0 → 50, 0/100 → 50, 100/60 → 80, 100/100 → 100', got);
  ok(row(100, 99)[1] === 99 && row(99.2, 100)[1] === 99 && row(100, 99.6)[1] === 100, 'not rounded up to 100: 100/99 → 99, 99.2/100 → 99; 100% only when both show 100', [row(100, 99), row(99.2, 100)]);
  const T = fresh(at(10, 8), 0); let a = PetCore.cleanCycle(T, at(10, 8), [], 'x1'); const v1 = V(T, at(10, 8)).cleanPct; let b = PetCore.care(T, 'clean', at(10, 8), [], 'x2'); const v2 = V(T, at(10, 8)).cleanPct;
  ok(a.ok && v1 === 50 && b.ok && v2 === 100, '0/0: room cleaning only → 50; then a bath → 100 (both needed)', [v1, v2]);
  const U = fresh(at(10, 8), 0); PetCore.care(U, 'clean', at(10, 8), [], 'y1'); ok(V(U, at(10, 8)).cleanPct === 50 && U.dog.roomClean === 0, '0/0: bath only → 50, the room is not touched');
  const W = fresh(at(10, 8), 100); const w = V(W, at(10, 12)); ok(near(w.petClean, 50) && near(w.roomClean, 50) && near(w.clean, 50), 'time: both parts go down 12.5 per active hour, so the total also goes down 12.5 (not twice)', [w.petClean, w.roomClean, w.clean]); }
// ── old saves → new structure (once) ──
{ const O = fresh(at(10, 8), 50); delete O.dog.cv; O.dog.petClean = 60; O.dog.roomClean = 60; PetCore.upgrade(O); ok(O.dog.petClean === 60 && O.dog.roomClean === 60 && V(O, at(10, 8)).cleanPct === 60 && O.dog.cv === 2, 'old single cleanliness 60 → room 60 and pet 60, the total stays 60');
  const O2 = fresh(at(10, 8), 50); delete O2.dog.cv; O2.dog.petClean = 80; O2.dog.roomClean = 60; PetCore.upgrade(O2); ok(O2.dog.petClean === 60 && O2.dog.roomClean === 60, 'old save whose two values differed: both take the value that was shown (the lower one, 60)');
  PetCore.care(O2, 'clean', at(10, 8), [], 'm1'); PetCore.upgrade(O2); PetCore.upgrade(JSON.parse(JSON.stringify(O2))); ok(O2.dog.petClean === 100 && O2.dog.roomClean === 60, 'the switch runs once: after a bath (100/60) another load does not pull the values together again', [O2.dog.petClean, O2.dog.roomClean]);
  const N = PetCore.blank('guest', at(10, 9)); PetCore.adopt(N, 'pom', 'B', at(10, 9)); ok(N.dog.cv === 2, 'a new pet is already in the new structure'); }
// ── toys: consumables (1 toy = 1 play) ──
S = fresh(at(10, 8), 50);
ok(PetCore.toyUse(S, 'dog.rope', at(10, 8), [], 'u0').why === 'none' && PetCore.bond(S, 'dog.rope', at(10, 8), [], 't0').why === 'nouse', 'no toy in the bag → cannot start, and no reward without using one');
S.inv['dog.rope'] = 3; let u = PetCore.toyUse(S, 'dog.rope', at(10, 8), [], 'u1'); ok(u.ok && u.left === 2 && S.inv['dog.rope'] === 2, 'starting a play uses exactly 1 (3 → 2)');
ok(PetCore.toyUse(S, 'dog.rope', at(10, 8), [], 'u1').why === 'dup' && S.inv['dog.rope'] === 2, 'the same start request twice → used once');
r = PetCore.bond(S, 'dog.rope', at(10, 8), [], 't1'); ok(r.ok && r.gain === 50 && S.dog.aff === 100, 'new toy: 50 → 100 (+50)');
ok(PetCore.bond(S, 'dog.rope', at(10, 8), [], 't1').ok === false && PetCore.bond(S, 'dog.rope', at(10, 8), [], 't1b').why === 'nouse', 'the same play finish twice → once; a second reward needs another toy');
S.dog.aff = 80; S.dog.at = at(10, 8); PetCore.toyUse(S, 'dog.rope', at(10, 8), [], 'u2'); r = PetCore.bond(S, 'dog.rope', at(10, 8), [], 't2'); ok(r.gain === 20 && S.dog.aff === 100 && S.inv['dog.rope'] === 1, '80 → 100, shows the real +20 (2 → 1)');
S.dog.aff = 0; PetCore.toyUse(S, 'dog.rope', at(10, 8), [], 'u3'); r = PetCore.bond(S, 'dog.rope', at(10, 8), [], 't3'); ok(r.gain === 50 && S.inv['dog.rope'] === 0, 'can be used again right away (no daily limit, no cooldown): 1 → 0');
ok(PetCore.toyUse(S, 'dog.rope', at(10, 8, 1), [], 'u4').why === 'none' && S.inv['dog.rope'] === 0, 'count 0 → cannot be used (never below 0)');
{ const T = fresh(at(10, 8), 50); T.inv['cat.laser'] = 1; PetCore.toyUse(T, 'cat.laser', at(10, 8), [], 'a'); const b = PetCore.toyBack(T, 'cat.laser'); ok(b.ok && T.inv['cat.laser'] === 1 && PetCore.toyBack(T, 'cat.laser').ok === false && T.inv['cat.laser'] === 1 && PetCore.bond(T, 'cat.laser', at(10, 8), [], 'z').why === 'nouse', 'a play cancelled before it really happened gives the toy back once, and no reward'); }
// old saves: "owned" (kept for ever) → 1 toy, once
{ const O = fresh(at(10, 8), 50); O.owned = { ball: true, 'dog.duck': true, collar: true }; O.inv.bone = 4; O.owned.bone = true; PetCore.upgrade(O);
  ok(O.inv.ball === 1 && O.inv['dog.duck'] === 1 && O.inv.bone === 4 && O.owned.collar === true && !('ball' in O.owned) && !('dog.duck' in O.owned), 'owned toys → 1 each; an existing count is kept (4); other owned things (collar) are untouched', [O.inv, O.owned]);
  PetCore.toyUse(O, 'ball', at(10, 8), [], 'q1'); PetCore.bond(O, 'ball', at(10, 8), [], 'q2'); const again = PetCore.upgrade(JSON.parse(JSON.stringify(O)));
  ok(O.inv.ball === 0 && again.inv.ball === 0 && PetCore.toyUse(again, 'ball', at(10, 8), [], 'q3').why === 'none', 'after it is used up, loading again does not give it back'); }
const DAYMS = 86400000;
// ── toy tiers by price: basic +10 · mid +25 · premium +50 (same play, the dearer toy gives more) ──
{ const T = PET_CONFIG.items.filter((it) => it.kind === 'toy').map((it) => [it.id, it.price, PetCore.tierOf(it).id, PetCore.toyGain(it.id)]);
  ok(T.every(([, p, t, g]) => (p < 30 ? t === 'basic' && g === 10 : p < 60 ? t === 'mid' && g === 25 : t === 'premium' && g === 50)), 'every toy: price < 30 → Basic +10, 30–59 → Mid +25, 60+ → Premium +50', JSON.stringify(T));
  ok(PetCore.toyGain('ball') === 10 && PetCore.toyGain('bone') === 25 && PET_CONFIG.items.filter((it) => it.premium).every((it) => PetCore.toyGain(it.id) === 50), 'Ball (24) +10, chew toy (30) +25, the 8 premium toys (60 / 80) +50'); }
S.inv.ball = 9; S.inv.bone = 9; const play = (id, op) => { PetCore.toyUse(S, id, at(10, 8, 1), [], 'use' + op); return PetCore.bond(S, id, at(10, 8, 1), [], op); }; S.dog.aff = 20; S.dog.at = at(10, 8, 1);
r = play('ball', 'b1'); ok(r.ok && r.gain === 10 && r.tier === 'basic' && S.dog.aff === 30, 'ball: 20 → 30 (+10)');
r = play('bone', 'b2'); ok(r.ok && r.gain === 25 && r.tier === 'mid' && S.dog.aff === 55, 'chew toy: 30 → 55 (+25)');
ok(PetCore.bond(S, 'pet', at(10, 8, 1), [], 'p1').ok === false && S.dog.aff === 55, 'the old button petting (+1 per click) is gone');
S.dog.aff = 95; r = play('bone', 'b3'); ok(r.gain === 5 && S.dog.aff === 100, 'mid toy at 95 → 100, real gain +5');
r = play('ball', 'b4'); ok(r.ok && r.full && r.gain === 0, 'already 100 → gain 0');
// ── rubbing: +1 for every 10 s of valid rubbing; the rest is kept per pet ──
S = fresh(at(10, 8)); S.dog.aff = 50; S.dog.at = at(10, 8); const T0 = at(10, 8);
r = PetCore.rub(S, 6000, T0, [], 'r1'); ok(r.ok && r.units === 0 && r.gain === 0 && S.dog.rub === 6000 && S.dog.aff === 50, '6 s of rubbing: nothing yet, 6 s kept');
r = PetCore.rub(S, 4000, T0, [], 'r2'); ok(r.units === 1 && r.gain === 1 && S.dog.rub === 0 && S.dog.aff === 51, '+4 s later (not in one go) → 10 s → +1, counter back to 0');
ok(PetCore.rub(S, 4000, T0, [], 'r2').ok === false && S.dog.aff === 51 && S.dog.rub === 0, 'the same report twice (retry / re-render) → counted once');
r = PetCore.rub(S, 25000, T0, [], 'r3'); ok(r.units === 2 && r.gain === 2 && S.dog.rub === 5000 && S.dog.aff === 53, '25 s → +2 and 5 s left');
{ const J = JSON.parse(JSON.stringify(S)); r = PetCore.rub(J, 5000, T0 + 30 * DAYMS, [], 'r4'); ok(r.units === 1 && J.dog.rub === 0, 'the left-over 5 s survives saving / a later day: 5 s more → +1'); }
S.dog.aff = 100; S.dog.at = T0; r = PetCore.rub(S, 12000, T0, [], 'r5'); ok(r.units === 1 && r.gain === 0 && S.dog.aff === 100 && S.dog.rub === 7000, 'at 100: the finished 10 s is used up (gain 0, no banking), only the rest stays');
S.dog.aff = 99.6; S.dog.at = T0; r = PetCore.rub(S, 3000, T0, [], 'r6'); ok(r.units === 1 && r.gain === 0.4 && S.dog.aff === 100, '99.6 → 100: shows the real +0.4');
ok(PetCore.rub(S, 0, T0, [], 'r7').ok === false && PetCore.rub(S, -5, T0, [], 'r8').ok === false, 'no time → nothing');
{ const V = PetCore.view(S.dog, T0, []); ok(typeof V.rub === 'number', 'view() reports the kept rubbing time'); }
S.dog.aff = 60; S.dog.rub = 0; S.dog.at = at(10, 8); r = PetCore.rub(S, 10000, at(10, 12), [], 'r9'); ok(near(S.dog.aff, 60 - 50 + 1), 'rubbing uses the same affection value: 4 active hours (−50) are applied first, then +1');
// ── active start time (per user) ──
S = fresh(at(10, 6)); ok(near(V(S, at(10, 8)).food, 100), 'default: nothing before 08:00');
PetCore.setClock(S, 6, at(10, 6), [], 'America/Chicago');
ok(S.clock.start === 6 && S.dog.start === 6 && S.clock.tz === 'America/Chicago' && near(V(S, at(10, 8)).food, 75) && near(V(S, at(10, 18)).food, 0) && V(S, at(10, 18)).asleep && V(S, at(10, 17, 59)).asleep === false, 'start 06:00 → active 06:00–18:00, saved with the time zone');
S = fresh(at(10, 8)); PetCore.setClock(S, 10, at(10, 12), []);     // 08–12 already counted with the old times
ok(near(S.dog.food, 50) && near(V(S, at(10, 14)).food, 25) && near(V(S, at(10, 22)).food, 0) && V(S, at(10, 21)).asleep === false, 'changing the time first counts what has passed, then uses the new 10:00–22:00');
{ const N = PetCore.blank('guest', at(10, 8)); PetCore.setClock(N, 7, at(10, 8), []); PetCore.adopt(N, 'pom', 'B', at(10, 8)); ok(N.dog.start === 7, 'the start time belongs to the user: a newly adopted pet uses it'); }
PetCore.setClock(S, 23, at(10, 12), []); ok(V(S, at(10, 23, 30)).asleep === false && V(S, at(11, 10)).asleep === false && V(S, at(11, 11)).asleep === true, 'a window that crosses midnight (23:00–11:00) works');
// ── teacher pause still stops the decrease ──
S = fresh(at(10, 8)); ok(near(PetCore.view(S.dog, at(10, 12), [{ from: at(10, 9), to: at(10, 11) }]).food, 75), 'a pause 09:00–11:00 inside the active time is not counted');
// ── first adoption ──
{ const N = PetCore.blank('guest', at(10, 9)); PetCore.adopt(N, 'pom', 'B', at(10, 9)); ok(G.every((k) => N.dog[k] === 50) && N.coins.balance === 20 && PetCore.view(N.dog, at(10, 9), []).label === 'Good', 'a new pet starts at 50 (Good)'); }
// ── premium toys: 2 per species, sold with coins, +50 per finished play, no cooldown, no daily limit ──
{ const P = PET_CONFIG.items.filter((it) => it.premium), by = {}; P.forEach((it) => { (by[it.sp] = by[it.sp] || []).push(it.id); });
  ok(P.length === 8 && ['dog', 'cat', 'hamster', 'rabbit'].every((sp) => (by[sp] || []).length === 2) && P.every((it) => it.kind === 'toy' && it.price > 0), '8 premium toys: 2 for each of dog · cat · hamster · rabbit, each with a coin price');
  const N = PetCore.blank('guest', at(10, 9)); PetCore.adopt(N, 'pom', 'B', at(10, 9)); N.coins.balance = 70; N.dog.aff = 0;
  let b = PetCore.buy(N, 'dog.duck', at(10, 9), 'b1'); ok(b.ok && N.inv['dog.duck'] === 1 && !N.owned['dog.duck'] && N.coins.balance === 10, 'buying a premium toy: 70 → 10 coins, count 1');

  ok(PetCore.buy(N, 'dog.rope', at(10, 9), 'b2').why === 'coins' && !N.inv['dog.rope'] && N.coins.balance === 10, 'not enough coins → not sold');
  N.coins.balance = 130; ok(PetCore.buy(N, 'dog.duck', at(10, 9), 'b1').why === 'dup' && N.inv['dog.duck'] === 1 && N.coins.balance === 130, 'the same buy request twice (double tap) → paid once, 1 toy');
  N.coins.balance = 130; b = PetCore.buy(N, 'dog.duck', at(10, 9), 'b3'); const b4 = PetCore.buy(N, 'dog.duck', at(10, 9), 'b4'); ok(b.ok && b4.ok && N.inv['dog.duck'] === 3 && N.coins.balance === 10, 'it can be bought again: each buy adds 1 (1 → 3) and is paid each time');
  const g = [1, 2, 3, 4].map((k) => { const u = PetCore.toyUse(N, 'dog.duck', at(10, 9) + k * 1000, [], 'u' + k); return u.ok ? PetCore.bond(N, 'dog.duck', at(10, 9) + k * 1000, [], 'p' + k).gain : 'none'; });
  ok(g[0] === 50 && g[1] === 50 && g[2] === 0 && g[3] === 'none' && N.inv['dog.duck'] === 0 && Math.round(N.dog.aff) === 100, 'three toys = three plays (+50, +50, then full); the fourth cannot start', g); }
console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
