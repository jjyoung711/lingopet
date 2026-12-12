// 7-Day Streak rules: local-midnight days, one per day, keeps yesterday, resets after a missed day, +100 once, new challenge next day
const fs = require('fs');
const src = fs.readFileSync('/home/claude/hub/src/core.js', 'utf8') + fs.readFileSync('/home/claude/hub/src/deco_core.js', 'utf8');
const { StreakCore, DecoCore, DECO } = new Function(src + '; return { StreakCore, DecoCore, DECO };')();
let fails = 0; const ok = (c, l, i = '') => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + l + (i !== '' ? '  ' + JSON.stringify(i) : '')); };
const S = () => ({ coins: { balance: 0, earned: 0, spent: 0 }, ledger: [], seen: {}, purchases: [], days: {} });
const at = (y, m, d, h = 12, mi = 0) => new Date(y, m - 1, d, h, mi).getTime();
let s = S();
ok(StreakCore.view(s, at(2026, 3, 1)).next === 1 && StreakCore.view(s, at(2026, 3, 1)).done === 0, 'new user: 0 done, Day 1 is today\'s target');
let r = StreakCore.mark(s, at(2026, 3, 1, 23, 50)); ok(r.changed && r.n === 1, 'first round today → Day 1');
r = StreakCore.mark(s, at(2026, 3, 1, 23, 58)); ok(!r.changed && s.streak.n === 1, 'more rounds the same day → still 1 day');
r = StreakCore.mark(s, at(2026, 3, 2, 0, 5)); ok(r.changed && r.n === 2, '15 minutes later but after local midnight → Day 2 (date, not 24 hours)');
let v = StreakCore.view(s, at(2026, 3, 3, 8)); ok(v.done === 2 && !v.todayDone && v.next === 3, 'next morning before studying: streak kept (2 done, Day 3 next)', v);
v = StreakCore.view(s, at(2026, 3, 4, 8)); ok(v.done === 0 && v.next === 1, 'a whole day skipped: shows a fresh start', v);
r = StreakCore.mark(s, at(2026, 3, 4, 9)); ok(r.n === 1, '   …and the next finished day is a new Day 1');
for (let d = 5; d <= 9; d++) r = StreakCore.mark(s, at(2026, 3, d, 20));
ok(r.n === 6 && s.coins.balance === 0, 'six days in a row: no reward yet', r);
r = StreakCore.mark(s, at(2026, 3, 10, 7)); ok(r.n === 7 && r.reward === 100 && s.coins.balance === 100 && s.ledger[0].d === 100, 'Day 7 → +100 coins, ledger line', [r, s.coins.balance]);
r = StreakCore.mark(s, at(2026, 3, 10, 21)); ok(!r.changed && r.reward === 0 && s.coins.balance === 100, 'more study / reload on the reward day → no second reward');
v = StreakCore.view(s, at(2026, 3, 10, 22)); ok(v.done === 7 && v.todayDone && v.rewarded, 'reward day keeps all 7 filled', v);
v = StreakCore.view(s, at(2026, 3, 11, 8)); ok(v.done === 0 && v.next === 1, 'next day: new challenge, Day 1 is the target', v);
r = StreakCore.mark(s, at(2026, 3, 11, 9)); ok(r.n === 1 && r.reward === 0, '   studying then starts Day 1 of the new challenge');
// DST day (US spring forward 2026-03-08 is inside the run above) and month ends
s = S(); StreakCore.mark(s, at(2026, 1, 31)); r = StreakCore.mark(s, at(2026, 2, 1)); ok(r.n === 2, 'month change counts as the next day');
// wallpapers and floors
s = S(); s.coins.balance = 250;
ok(Object.keys(DECO).length === 25 && DECO['wall-brick_pop'].price === 450 && DECO['floor-jungle_haven'].price === 450 && DECO['floor-jungle_haven'].kind === 'floor' && DECO['wall-oak'].price === 150 && DECO['wall-gothic'].price === 450 && DECO['wall-modern'].price === 450 && DECO['wall-moon'].price === 450 && DECO['floor-default'].price === 0, '23 paid items (Basic 150, every other style 450: 14 wallpapers + 9 floors, the 4 newest themes have both) + free default wall and floor');
let b = DecoCore.buy(s, 'wall-oak', 1, 'op1'); ok(b.ok && s.coins.balance === 100 && s.deco.wall === 'wall-oak', 'buy wallpaper: −150 once, applied');
b = DecoCore.buy(s, 'wall-oak', 2, 'op2'); ok(!b.ok && b.why === 'owned' && s.coins.balance === 100, 'buying again is refused (owned)');
b = DecoCore.buy(s, 'floor-moon', 3, 'op3'); ok(!b.ok && b.why === 'coins' && b.need === 350 && s.coins.balance === 100, 'not enough coins: refused, says 350 more needed', b);
ok(DecoCore.apply(s, 'wall-default').ok && s.deco.wall === 'wall-default' && DecoCore.apply(s, 'wall-oak').ok && s.coins.balance === 100, 'owned items re-apply for free');
ok(!DecoCore.apply(s, 'floor-moon').ok && s.deco.floor === 'floor-default', 'an item not owned cannot be applied');
process.exit(fails ? 1 : 0);
