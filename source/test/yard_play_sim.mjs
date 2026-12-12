// 298단계: 마당 놀이기구 — 54개 기구 × 동작 계산 검사 + 무대 크기·자리 500가지 (node test/yard_play_sim.mjs [runs=500])
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const eng = require('../src/yard_play.js');
const D = new Function(readFileSync(new URL('../src/picnic_data.js', import.meta.url), 'utf8') + ';return PICNIC_DATA;')();
const items = D.dest.yard.items.filter((v) => v.rig), RUNS = +(process.argv[2] || 500);
const bad = []; const note = (m) => { if (bad.length < 40) bad.push(m); };
let rs = 7; const rnd = () => { rs = (Math.imul(1664525, rs) + 1013904223) >>> 0; return rs / 4294967296; };
if (items.length !== 54) note('items ' + items.length);
const POSES = new Set(['prepare', 'jump', 'land', 'walk', 'step', 'sit', 'climb', 'slide']);
for (const v of items) for (const reduced of [false, true]) {
  const T = eng.duration(v, reduced), g = v.rig.bounds[3], dt = 1 / 60; let prev = null, maxJump = 0, steps = new Set();
  for (let t = 0; t <= T + 1e-9; t += dt) {
    const s = eng.sample(v, t, reduced);
    if (!POSES.has(s.pose)) note(`${v.id} pose ${s.pose}`);
    if (!(s.x >= 0 && s.x <= 1 && s.y >= 0 && s.y <= 1)) note(`${v.id} out ${s.x},${s.y} t=${t.toFixed(2)}`);
    if (prev && !reduced) maxJump = Math.max(maxJump, Math.hypot(s.x - prev.x, s.y - prev.y));
    if (v.fam === 'swing' && s.phase === 'ride') { const p = eng.seatAt(v.rig, s.theta); if (Math.hypot(p[0] - s.x, p[1] - s.y) > 1e-9) note(`${v.id} seat/pet apart`); }
    if (v.fam === 'trampoline' && s.phase === 'contact' && Math.abs(s.y - (v.rig.mat[1] + s.sag)) > 1e-9) note(`${v.id} mat/feet apart`);
    if (v.fam === 'slide' && s.phase === 'climb') v.rig.steps.forEach((p, i) => { if (Math.hypot(p[0] - s.x, p[1] - s.y) < 0.004) steps.add(i); });
    prev = s;
  }
  const a = eng.sample(v, 0, reduced), z = eng.sample(v, T, reduced);
  if (Math.abs(a.y - g) > 0.012 || Math.abs(z.y - g) > 0.012) note(`${v.id} ${reduced ? 'reduced ' : ''}not on ground at start/end ${a.y.toFixed(3)} ${z.y.toFixed(3)} vs ${g}`);
  if (!reduced && maxJump > 0.06) note(`${v.id} teleport ${maxJump.toFixed(3)}`);      // 한 프레임에 기구 폭의 6% 넘게 움직이면 순간 이동
  if (v.fam === 'slide' && !reduced && steps.size !== 3) note(`${v.id} stepped on ${steps.size}/3`);
  if (v.fam === 'slide' && !reduced) { const top = eng.sample(v, 2.2), p0 = v.rig.chute[0]; if (Math.hypot(top.x - p0[0], top.y - p0[1]) > 1e-9 || top.pose !== 'sit') note(`${v.id} summit`); }
}
// 무대 크기·기구 자리 500가지: 들어가는 곳·내려오는 곳이 무대 안 (picnic.js의 itemBox·clampPos와 같은 계산)
let edge = 0;
for (let r = 0; r < RUNS; r++) {
  const v = items[Math.floor(rnd() * items.length)], f = D.dest.yard.fam[v.fam];
  const W = 320 + rnd() * 900, H = 480 + rnd() * 500, [bw, bh] = D.dest.yard.size, s = Math.max(W / bw, H / bh), dw = bw * s, U = Math.min(dw, Math.max(W, H * 0.8)), top = Math.min(0.9, Math.max(0, ((H - bh * s) / 2 + 0.36 * bh * s) / H));
  const sz = f.w * U, b = v.bounds, hw = Math.max(0.02, ((v.ground[0] - b[0]) * sz) / W), hw2 = Math.max(0.02, ((b[2] - v.ground[0]) * sz) / W);
  const x = Math.min(1 - hw2, Math.max(hw, rnd())), y = Math.min(0.985, Math.max(top + 0.02, top + rnd() * (1 - top)));
  const pt = (p) => [x * W + (p[0] - v.ground[0]) * sz, y * H + (p[1] - v.ground[1]) * sz];
  for (const t of [0, eng.duration(v)]) { const st = eng.sample(v, t), [px, py] = pt([st.x, st.y]); if (px < -1 || px > W + 1 || py > H * 1.0 + 1) { edge++; note(`stage ${v.id} t=${t} at ${px.toFixed(0)},${py.toFixed(0)} in ${W.toFixed(0)}x${H.toFixed(0)}`); } }
}
// 자세 표: 모든 품종 × 아기·청년, 그림 외곽이 칸 안
for (const [b, ages] of Object.entries(D.yardPets)) for (const [a, P] of Object.entries(ages)) for (const [k, f] of Object.entries(P.fr)) {
  const [x, y, w, h] = f.bb; if (!(x >= 0 && y >= 0 && w > 0.2 && h > 0.2 && x + w <= 1.0001 && y + h <= 1.0001)) note(`pose ${b}/${a}/${k} bb ${f.bb}`);
  if (!(f.i >= 0 && f.i < P.cols * P.rows)) note(`pose ${b}/${a}/${k} cell ${f.i}`);
}
console.log(JSON.stringify({ items: items.length, stageRuns: RUNS, offStage: edge, bad: bad.length }), bad.join('\n'));
