// DecoCore 문 선택 + keepDoors 단위 검사 (node)
const fs = require('fs'), vm = require('vm');
const src = '/home/claude/hub/src/';
let code = fs.readFileSync(src + 'deco_core.js', 'utf8');
const pet = fs.readFileSync(src + 'pet.js', 'utf8');
const kd = pet.slice(pet.indexOf('function keepDoors'), pet.indexOf('function keepCabs'));
const ctx = { window: {}, console, PetCore: {}, Album: undefined };
vm.createContext(ctx);
vm.runInContext(code + '\n;this.DecoCore = DecoCore; this.DECO = DECO;\n' + kd.replace(/\/\*[\s\S]*?\*\//, '') + '\n;this.keepDoors = keepDoors;', ctx);
const { DecoCore, DECO, keepDoors } = ctx; let bad = 0;
const eq = (a, b, m) => { const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + m + (ok ? '' : '  got ' + JSON.stringify(a) + ' want ' + JSON.stringify(b))); };
const mk = (wall) => ({ coins: { balance: 0, spent: 0, earned: 0 }, seen: {}, purchases: [], ledger: [], deco: { wall, floor: 'floor-default', owned: { [wall]: 1 } } });
// 1) 새 계정·옛 저장(doors 칸 없음) = 벽지를 따라감, 기본(default)과 basic은 다른 테마
let S = mk('wall-default'); eq([DecoCore.doorTheme(S, 'front'), DecoCore.doorTheme(S, 'bath')], ['default', 'default'], 'old save follows wall-default → "default" (not basic)');
S = mk('wall-ribbon'); eq(DecoCore.doorTheme(S, 'front'), 'ribbon', 'wall-ribbon → ribbon'); S = mk('wall-moon'); eq(DecoCore.doorTheme(S, 'bath'), 'moon', 'wall-moon → moon');
const themes = [...new Set(Object.values(DECO).filter((x) => x.kind === 'wall').map((x) => x.theme))];
eq(themes.filter((t) => !DecoCore.doorIds().includes(t)), [], 'every wallpaper theme has a door theme (' + themes.length + ')');
// 2) 맞는 테마가 없으면 basic
DecoCore.doorIds(['basic', 'oak']); S = mk('wall-default'); eq(DecoCore.doorTheme(S, 'front'), 'basic', 'no matching door theme → basic'); DecoCore.doorIds(['basic', 'modern', 'pure_white', 'default', 'oak', 'cozy_cabin', 'forest', 'jungle_haven', 'dancheong', 'gothic', 'baroque', 'royal', 'princess', 'ribbon', 'lavender', 'space', 'moon', 'brick_pop']);
// 3) 두 문 함께 · 한 문만 · 자동으로 돌리기
S = mk('wall-default'); eq(S.deco.doors, undefined, 'no doors key until chosen');
let r = DecoCore.setDoors(S, 'both', 'modern'); eq([r.ok, r.changed, S.deco.doors], [true, true, { front: 'modern', bath: 'modern' }], 'both doors → modern/modern');
S.deco.wall = 'wall-default'; eq([DecoCore.doorTheme(S, 'front'), DecoCore.doorTheme(S, 'bath')], ['modern', 'modern'], 'manual doors ignore the wallpaper');
r = DecoCore.setDoors(S, 'bath', 'oak'); eq(S.deco.doors, { front: 'modern', bath: 'oak' }, 'bath only → front unchanged');
r = DecoCore.setDoors(S, 'front', null); eq(S.deco.doors, { front: null, bath: 'oak' }, 'front back to Match wallpaper (explicit null)');
S.deco.wall = 'wall-ribbon'; S.deco.owned['wall-ribbon'] = 1; eq([DecoCore.doorTheme(S, 'front'), DecoCore.doorTheme(S, 'bath')], ['ribbon', 'oak'], 'wallpaper change moves only the auto door');
r = DecoCore.setDoors(S, 'both', null); eq([S.deco.doors, r.changed], [{ front: null, bath: null }, true], 'both doors → Match wallpaper');
r = DecoCore.setDoors(S, 'both', null); eq(r.changed, false, 'same choice again = no change (no save)');
eq(DecoCore.setDoors(S, 'both', 'nope').ok, false, 'unknown theme refused'); eq(DecoCore.setDoors(S, 'side', 'oak').ok, false, 'unknown door refused');
S = mk('wall-default'); S.deco.doors = { front: 'future_theme', bath: null }; eq(DecoCore.doorTheme(S, 'front'), 'default', 'unknown saved id → follows wallpaper (value kept in the save)'); eq(S.deco.doors.front, 'future_theme', '   saved value untouched');
S = mk('wall-default'); S.deco.owned = {}; S.coins.balance = 5; DecoCore.setDoors(S, 'front', 'gothic'); eq([S.coins.balance, S.coins.spent, S.purchases.length], [5, 0, 0], 'no coins charged');
const before = JSON.stringify(Object.assign({}, S.deco, { doors: 0 })); DecoCore.setDoors(S, 'bath', 'royal'); eq(JSON.stringify(Object.assign({}, S.deco, { doors: 0 })), before, 'other deco fields untouched');
// 4) 계정 동기화: 칸이 없는 것(옛 버전) ≠ null(자동으로 돌려 둔 선택)
const L = mk('wall-default'); L.deco.doors = { front: 'gothic', bath: 'oak' };
let N = mk('wall-default'); keepDoors(L, N); eq(N.deco.doors, { front: 'gothic', bath: 'oak' }, 'remote without doors (old app) → keep this device choice');
N = mk('wall-default'); N.deco.doors = { front: null, bath: null }; keepDoors(L, N); eq(N.deco.doors, { front: null, bath: null }, 'remote explicit auto (null) wins over local manual');
N = mk('wall-default'); N.deco.doors = { front: 'modern' }; keepDoors(L, N); eq(N.deco.doors, { front: 'modern', bath: 'oak' }, 'per door: missing key keeps local, present key follows account');
N = mk('wall-default'); const L2 = mk('wall-default'); keepDoors(L2, N); eq(N.deco.doors, undefined, 'local without doors → nothing invented');
console.log(bad ? 'FAILED ' + bad : 'ALL PASS'); process.exit(bad ? 1 : 0);
