// node stats_core_test.js — per-day coins / time and the month grid
const fs = require('fs');
const core = fs.readFileSync('/home/claude/hub/src/core.js', 'utf8'), deco = fs.readFileSync('/home/claude/hub/src/deco_core.js', 'utf8');
let st = fs.readFileSync('/home/claude/hub/src/stats.js', 'utf8'); st = st.slice(0, st.indexOf('  const ICON_CAL'));
const { PetCore, StreakCore, StatsCore } = new Function(core + deco + st + '\nreturn { PetCore, StreakCore, StatsCore };')();
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL', m, x === undefined ? '' : JSON.stringify(x)); } };
const HR = 3600000, t0 = new Date(2026, 10, 25, 9, 0, 0).getTime(), K = PetCore.dayKey(t0);
ok(K === '2026-11-25', 'day key', K);
// a new account: welcome gift, right answers, wrong answers
let S = PetCore.blank('guest', t0);
PetCore.adopt(S, 'pom', 'Coco', t0);
for (let i = 0; i < 12; i++) PetCore.award(S, 'r' + i, 'right', 'syllable', 'Syllable Game', t0 + i * 1000);
for (let i = 0; i < 3; i++) PetCore.award(S, 'w' + i, i < 2 ? 'wrong' : 'slow', 'syllable', 'Syllable Game', t0 + 20000 + i);
PetCore.use(S, 25 * 60000, t0 + HR); PetCore.study(S, 'syllable', 10 * 60000, t0 + HR); PetCore.finish(S, 'done1', 'syllable', t0 + HR);
let d = PetCore.dayView(S, K);
ok(d.earn === 32 && d.lost === 3 && d.ms === 25 * 60000 && d.done === 1, 'today: gift 20 + 12 right = 32 earned, 3 lost, 25 min in the app, 1 game', d);
ok(S.coins.balance === 29, 'balance', S.coins.balance);
// losing at zero coins is not counted as lost
{ const Z = PetCore.blank('guest', t0); Z.giftGiven = true; PetCore.adopt(Z, 'pom', 'C', t0); PetCore.award(Z, 'w', 'wrong', 'rain', 'Word Rain', t0); const z = PetCore.dayView(Z, K); ok(z.earn === 0 && z.lost === 0 && Z.coins.balance === 0, 'wrong answer with 0 coins: nothing lost', z); }
// shop purchases are not "lost coins"
PetCore.buy(S, 'food', t0 + 2 * HR, 'op1'); d = PetCore.dayView(S, K);
ok(d.lost === 3 && d.earn === 32, 'buying pet food is not a coin lost', d);
// 7-day streak reward counts as earned that day
{ const T = PetCore.blank('guest', t0); T.streak = { n: 6, last: PetCore.dayKey(t0 - 24 * HR), days: [], rewards: [] }; const r = StreakCore.mark(T, t0); ok(r.reward === 100 && PetCore.dayView(T, K).earn === 100, '7-day streak +100 is in that day', PetCore.dayView(T, K)); }
// records made before this feature (no earn/lost fields): taken from the coin history, then kept in step
{ const O = PetCore.blank('guest', t0); O.days[K] = { ms: 8 * 60000, done: 2, right: 9, wrong: 2, slow: 0 };
  O.ledger = [{ t: t0 - 100, d: 1, w: 'Jamo Game' }, { t: t0 - 200, d: -1, w: 'Jamo Game (incorrect)' }, { t: t0 - 300, d: 20, w: 'Welcome gift' }, { t: t0 - 400, d: -24, w: 'Bought Ball' }, { t: t0 - 30 * HR, d: 1, w: 'Old day' }];
  O.coins.balance = 5;
  let o = PetCore.dayView(O, K); ok(o.earn === 21 && o.lost === 1 && o.ms === 8 * 60000, 'old record: earned from history (21), lost 1, study time as time', o);
  PetCore.award(O, 'x1', 'right', 'merge', 'Jamo Game', t0 + 10); o = PetCore.dayView(O, K);
  ok(o.earn === 22 && o.lost === 1 && O.days[K].earn === 22, 'next coin on the same day adds to it (no double count)', o);
  O.days['2026-11-20'] = { ms: 0, done: 1, right: 7, wrong: 0, slow: 0 }; ok(PetCore.dayView(O, '2026-11-20').earn === 7, 'old day without history: right answers = coins earned'); }
ok(PetCore.dayView(S, '2026-11-01').ms === 0 && PetCore.dayView(S, '2026-11-01').earn === 0, 'a day with no record');
// time text
ok([0, 20000, 60000, 59 * 60000, 60 * 60000, 65 * 60000, 150 * 60000].map(StatsCore.fmt).join('|') === '|1m|1m|59m|1h|1h 5m|2h 30m', 'time text', [0, 20000, 60000, 59 * 60000, 60 * 60000, 65 * 60000, 150 * 60000].map(StatsCore.fmt));
// month grid: November 2026 starts on a Sunday and has 30 days; December starts on Tuesday
let M = StatsCore.month((k) => PetCore.dayView(S, k), 2026, 10, K);
ok(M.first === 0 && M.cells.length === 30 && M.cells[24].today && M.cells[24].on && !M.cells[23].on && M.cells[25].future && !M.cells[24].future, 'November 2026: starts Sunday, 30 days, the 25th is today', [M.first, M.cells.length]);
ok(M.total.earn === 32 && M.total.ms === 25 * 60000 && M.total.days === 1, 'month totals', M.total);
M = StatsCore.month(() => ({ ms: 0, earn: 0, lost: 0, done: 0 }), 2026, 11, K); ok(M.first === 2 && M.cells.length === 31 && M.cells.every((c) => c.future), 'December 2026: starts Tuesday, 31 days, all in the future');
M = StatsCore.month(() => ({ ms: 0, earn: 0, lost: 0, done: 0 }), 2028, 1, K); ok(M.cells.length === 29, 'February 2028 has 29 days');
console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
