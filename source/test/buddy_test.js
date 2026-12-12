// node buddy_test.js — 259: a friend's pet visiting → my pet's affection drops 20% slower (other gauges unchanged)
const fs = require('fs');
const src = fs.readFileSync('/home/claude/hub/src/core.js', 'utf8');
const { PET_CONFIG, PetCore } = new Function(src + '; return { PET_CONFIG, PetCore };')();
const R = PET_CONFIG.decayPerHour;
const HR = 3600000, G = ['food', 'water', 'petClean', 'roomClean', 'aff'];
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL', m, x === undefined ? '' : JSON.stringify(x)); } };
const near = (a, b, e = 0.01) => Math.abs(a - b) < e;
const at = (d, h, m = 0) => new Date(2026, 10, d, h, m, 0, 0).getTime();
const fresh = (t, val = 100) => { const S = PetCore.blank('guest', t); PetCore.adopt(S, 'pom', 'Coco', t); for (const k of G) S.dog[k] = val; return S; };
const V = (S, t) => PetCore.view(S.dog, t, []);
// visit known ahead (live): 10:00–12:00 guest; 8:00 start at 100
let S = fresh(at(10, 8));
PetCore.buddySet(S, [{ id: 'a', from: at(10, 10), to: at(10, 12) }], at(10, 9), []);
// 9:00 settle: 100-12.5 = 87.5. By 12:00: 1h normal (9-10) + 2h slow (0.8) → 87.5 - 12.5 - 20 = 55
ok(near(V(S, at(10, 12)).aff, 100 - 3.6 * R) && near(V(S, at(10, 12)).food, 100 - 4 * R), 'aff slower during visit, food normal', [V(S, at(10, 12)).aff, V(S, at(10, 12)).food]);
ok(near(V(S, at(10, 14)).aff, 100 - 5.6 * R), 'after visit normal speed again', V(S, at(10, 14)).aff);
// zero time later than without visit: without → 87.5/12.5 = 7h after 9:00 = 16:00; with 2h*0.2*12.5=5 → +0.4h → 16:24
{ const D0 = S.dog, tz0 = at(10, 9) + (100 - R) / R * HR, tz = tz0 + 0.4 * HR;      // 2h × 20% = 0.4h later
  const v1 = PetCore.view(D0, tz - 60000, []).aff, v2 = PetCore.view(D0, tz + 1000, []).aff;
  ok(tz < at(10, 20) ? v1 > 0 && v2 === 0 : true, 'reaches 0 exactly 0.4h later than without the visit', [v1, v2]); }
// visit learned later (already settled past): credit back
S = fresh(at(10, 8));
PetCore.settle(S, at(10, 13), []);      // 5h → aff 37.5
ok(near(S.dog.aff, 100 - 5 * R), 'settled without knowing', S.dog.aff);
let r = PetCore.buddySet(S, [{ id: 'b', from: at(10, 9), to: at(10, 11) }], at(10, 13), []);
ok(near(S.dog.aff, 100 - 5 * R + 0.4 * R) && near(r.credit, 0.4 * R, 0.06), 'learned 2h visit later → +0.4R back', [S.dog.aff, r.credit]);
r = PetCore.buddySet(S, [{ id: 'b', from: at(10, 9), to: at(10, 11) }], at(10, 13), []);
ok(near(S.dog.aff, 100 - 4.6 * R) && r.credit === 0, 'same list again → no double credit', [S.dog.aff, r.credit]);
r = PetCore.buddySet(S, [{ id: 'b', from: at(10, 9), to: at(10, 10) }], at(10, 13), []);
ok(near(S.dog.aff, 100 - 4.8 * R), 'call-back early (shorter) → take back the extra', S.dog.aff);
// two guests at once count once
S = fresh(at(10, 8));
PetCore.buddySet(S, [{ id: 'c', from: at(10, 8), to: at(10, 10) }, { id: 'd', from: at(10, 8), to: at(10, 10) }], at(10, 8), []);
ok(near(V(S, at(10, 10)).aff, 100 - 1.6 * R), 'two guests together = still 20% slower', V(S, at(10, 10)).aff);
// sleeping hours don't count
{ const st = PET_CONFIG.activeStart + PET_CONFIG.activeHours;      // bedtime
S = fresh(at(10, st - 1));
PetCore.buddySet(S, [{ id: 'e', from: at(10, st - 1), to: at(10, st + 3) }], at(10, st - 1), []);
ok(near(V(S, at(10, st + 3)).aff, 100 - 0.8 * R * (PET_CONFIG.activeHours >= 24 ? 4 : 1)), 'slow while visiting (sleep hours, if any, lose nothing)', V(S, at(10, st + 3)).aff); }
console.log(`buddy: ${pass} passed, ${fail} failed`);
