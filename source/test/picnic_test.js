// node picnic_test.js — 265: picnic visit 60 min max, affection natural loss × 0.80 only during the real stay
const fs = require('fs');
const core = fs.readFileSync('/home/claude/hub/src/core.js', 'utf8'), data = fs.readFileSync('/home/claude/hub/src/picnic_data.js', 'utf8');
const pk = fs.readFileSync('/home/claude/hub/src/picnic.js', 'utf8'); const pkCore = pk.slice(0, pk.indexOf('  const Picnic = (() => {'));
const FURN = { 'dog.bed.1': { price: 20 }, 'dog.bed.4': { price: 330 }, 'dog.house.1': { price: 30 }, 'dog.house.4': { price: 420 }, 'dog.lamp.1': { price: 20 }, 'dog.lamp.4': { price: 280 }, 'ham.sandbath.1': { price: 15 }, 'ham.sandbath.4': { price: 240 } }, FURN_PRE = { dog: 'dog', cat: 'cat', hamster: 'ham', rabbit: 'rab' };
const { PET_CONFIG, PetCore, PicnicCore } = new Function('FURN', 'FURN_PRE', core + data + pkCore + '; return { PET_CONFIG, PetCore, PicnicCore };')(FURN, FURN_PRE);
const R = PET_CONFIG.decayPerHour, HR = 3600000, MIN = 60000, G = ['food', 'water', 'petClean', 'roomClean', 'aff'];
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL', m, x === undefined ? '' : JSON.stringify(x)); } };
const near = (a, b, e = 0.01) => Math.abs(a - b) < e;
const at = (d, h, m = 0) => new Date(2026, 10, d, h, m, 0, 0).getTime();
const fresh = (t) => { const S = PetCore.blank('guest', t); PetCore.adopt(S, 'pom', 'Coco', t); for (const k of G) S.dog[k] = 100; S.coins.balance = 1000; return S; };
const V = (S, t) => PetCore.view(S.dog, t, []);
const T0 = at(10, 9);
// 60분 체류 → 0.80R
let S = fresh(T0); let r = PicnicCore.start(S, 'beach', T0, []);
ok(r.ok && S.picnic.visit.to - S.picnic.visit.from === 60 * MIN, 'visit = start + 3,600,000 ms', r);
ok(near(100 - V(S, T0 + HR).aff, 0.8 * R) && near(100 - V(S, T0 + HR).food, R), '60 min stay → aff loss 0.80r (=7 at r=8.75), food normal', [100 - V(S, T0 + HR).aff]);
ok(!PicnicCore.visitNow(S, T0 + HR) && PicnicCore.visitNow(S, T0 + HR - 1), 'ends by itself at 60 min');
// 재탭으로 늘어나지 않음
ok(!PicnicCore.start(S, 'yard', T0 + 10 * MIN, []).ok && S.picnic.visit.to === T0 + HR, 'a second start cannot extend the visit');
// 30분 체류 + 방 30분 → 0.90r
S = fresh(T0); r = PicnicCore.start(S, 'camp', T0, []); PicnicCore.end(S, r.visit.id, T0 + 30 * MIN, []);
ok(near(100 - V(S, T0 + HR).aff, 0.9 * R), '30 min picnic + 30 min room → 0.90r (=7.875)', 100 - V(S, T0 + HR).aff);
ok(!PicnicCore.end(S, r.visit.id, T0 + 40 * MIN, []).ok, 'bringing home twice: only once');
// 입장 직후 닫고 90분 뒤 → 1.30r
S = fresh(T0); PicnicCore.start(S, 'yard', T0, []);
ok(near(100 - V(S, T0 + 90 * MIN).aff, 1.3 * R), 'enter then close, open after 90 min → 1.30r (=11.375)', 100 - V(S, T0 + 90 * MIN).aff);
PetCore.settle(S, T0 + 90 * MIN, []); ok(near(100 - S.dog.aff, 1.3 * R), 'settled value equals display', 100 - S.dog.aff);
// 친구 방문과 겹치면 합집합에 한 번만
S = fresh(T0); PetCore.buddySet(S, [{ id: 'friend', from: T0, to: T0 + HR }], T0, []); PicnicCore.start(S, 'beach', T0, []);
ok(near(100 - V(S, T0 + HR).aff, 0.8 * R), 'friend visit overlapping the picnic: × 0.80 once (union)', 100 - V(S, T0 + HR).aff);
// 친구 방문 목록이 나중에 다시 와도 피크닉 구간은 남음
PetCore.buddySet(S, [{ id: 'friend', from: T0, to: T0 + HR }], T0 + 30 * MIN, []);
ok(S.dog.buddy.some((b) => /^pk:/.test(b.id)), 'friend list refresh keeps the picnic interval');
// 사기 · 가격 · 배치
S = fresh(T0);
ok(PicnicCore.price('beach.red.parasol') === 420 && PicnicCore.price('beach.blue.mat') === 330 && PicnicCore.price('beach.green.sandcastle') === 240 && PicnicCore.price('camp.black.rack') === 280 && PicnicCore.price('camp.red.tent') === 420, 'beach/camp: every color = room non-Basic price');
ok(PicnicCore.price('yard.basic.pool') === 20 && PicnicCore.price('yard.moon.birdhouse') === 420 && PicnicCore.price('yard.oak.statue') === 280 && PicnicCore.price('yard.forest.statue') === 280 && PicnicCore.price('yard.default.pool') === 330 && PicnicCore.price('yard.ribbon.sandbox') === 240, 'yard prices: only Basic cheap, others = room sale price');
r = PicnicCore.buy(S, 'beach.red.chair', T0, 'op1'); const b1 = S.coins.balance;
const pc = PicnicCore.price('beach.red.chair');
ok(r.ok && pc > 100 && b1 === 1000 - pc && S.picnic.scene.beach.items['beach.red.chair'], 'buy: charged once (non-Basic price), placed');
ok(!PicnicCore.buy(S, 'beach.red.chair', T0, 'op2').ok && !PicnicCore.buy(S, 'beach.blue.chair', T0, 'op1').ok && S.coins.balance === b1, 'owned / same request: no double charge');
PicnicCore.buy(S, 'beach.blue.chair', T0, 'op3');
ok(S.picnic.scene.beach.items['beach.blue.chair'] && !S.picnic.scene.beach.items['beach.red.chair'] && S.picnic.own['beach.red.chair'], 'same family other color replaces; old one stays in storage');
const cnt = () => Object.keys(S.picnic.scene.camp.items).filter((k) => /campfire/.test(k)).length;
PicnicCore.ensure(S); PicnicCore.ensure(S); ok(cnt() === 1, 'campfire placed once, never duplicated');
PicnicCore.move(S, 'camp.default.campfire', 0.3, 0.7); PicnicCore.ensure(S); ok(S.picnic.scene.camp.items['camp.default.campfire'].x === 0.3, 'moved campfire position remembered');
console.log(`picnic: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
