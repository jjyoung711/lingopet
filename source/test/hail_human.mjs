// 한글 우박: 사람 둘(한국인 평균 약 500타/분)이 주고받을 때 한 판이 몇 분 가는지 — 속도표 고르기
// node test/hail_human.mjs [runs=300] [seed=1] [tpm=500]  (tpm: 분당 타수 평균)
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../src/hail_engine.js', import.meta.url), 'utf8');
const words = (() => { const t = readFileSync(new URL('../src/hail_words.js', import.meta.url), 'utf8'); return [...new Set(new Function(t + '; return HAIL_WORDS;')())].filter((w) => w.length >= 2 && w.length <= 5); })();
const E = new Function(src.replace(/if \(typeof module[^\n]*/, '') + '; return HailEngine;')();
const RUNS = +(process.argv[2] || 300), TPM = +(process.argv[4] || 500); let rs = +(process.argv[3] || 1) >>> 0 || 1;
const rnd = () => { rs = (Math.imul(1664525, rs) + 1013904223) >>> 0; return rs / 4294967296; };
const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
/* 두벌식 타수: 초성 1 · 중성 1(ㅘ·ㅝ 같은 겹모음 2) · 종성 1(ㄳ·ㄺ 같은 겹받침 2) */
const keys = (w) => { let k = 0; for (const ch of w) { const c = ch.charCodeAt(0) - 0xac00; if (c < 0 || c > 11171) { k++; continue; } const jung = Math.floor(c / 28) % 21, jong = c % 28; k += 1 + ([9, 10, 11, 14, 15, 16, 19].includes(jung) ? 2 : 1) + (jong ? ([3, 5, 6, 9, 10, 11, 12, 13, 14, 15, 18].includes(jong) ? 2 : 1) : 0); } return k; };

function human(eng, tpm) {      // 사람: 가장 아래 돌을 보고(반응) → 친다(타수) · 가끔 오타
  const kps = tpm / 60; let busy = 0, target = null;
  return (dt) => {
    if (eng.S.over) return;
    if (target && !eng.S.stones.includes(target)) { target = null; busy = 0; }
    if (!target) { const vis = eng.S.stones.filter((s) => s.y > 0.06); if (!vis.length) return; target = vis.sort((a, b) => b.y - a.y)[0]; busy = 0.55 + rnd() * 0.6 + keys(target.w) / kps; if (rnd() < 0.07) busy += keys(target.w) / kps * 0.8 + 0.3; }
    if ((busy -= dt) <= 0) { eng.type(target.w); target = null; }
  };
}
function play(pace) {
  const DT = 1 / 20, P = [0, 1].map((i) => ({ eng: E.create({ words, rnd, prefix: 'p' + i, pace }), inbox: [], id: 'p' + i }));
  const LO = +(process.env.LO || 320), HI = +(process.env.HI || 720);
  for (const [i, X] of P.entries()) X.h = human(X.eng, i === 1 && process.env.VSBOT ? +process.env.VSBOT : Math.max(LO, Math.min(HI, TPM + gauss() * 70)));
  let firstDead = null;
  let t = 0, sent = 0, maxOn = 0;
  while (t < 900) {
    t += DT;
    for (const [i, X] of P.entries()) {
      const O = P[1 - i];
      for (const m of X.inbox.filter((m) => m.at <= t)) { X.inbox.splice(X.inbox.indexOf(m), 1); X.eng.receive(m.w); }
      X.eng.step(DT); X.h(DT);
      for (const e of X.eng.drain()) if (e.type === 'clear' && (e.stone.kind !== 'sent' || process.env.PINGPONG)) { sent++; O.inbox.push({ at: t + 0.46 + 0.05 + rnd() * 0.2, w: e.stone.w }); }
      maxOn = Math.max(maxOn, X.eng.S.stones.length);
    }
    if (P.some((X) => X.eng.S.over)) { firstDead = P.findIndex((X) => X.eng.S.over); break; }
  }
  return { t, sent, maxOn, botLost: firstDead === 1 };
}
function stats(pace) {
  const r = []; for (let k = 0; k < RUNS; k++) r.push(play(pace));
  const ts = r.map((x) => x.t).sort((a, b) => a - b), q = (p) => Math.round(ts[Math.floor(ts.length * p)]);
  return { p10: q(0.1), med: q(0.5), p90: q(0.9), max: Math.round(ts[ts.length - 1]), botLost: Math.round(100 * r.filter((x) => x.botLost).length / r.length), over300: Math.round(100 * ts.filter((x) => x > 300).length / ts.length), under90: Math.round(100 * ts.filter((x) => x < 90).length / ts.length), sentPerMin: Math.round(r.reduce((a, x) => a + x.sent / (x.t / 60), 0) / r.length), maxOn: Math.round(r.reduce((a, x) => a + x.maxOn, 0) / r.length) };
}
const base = E.PACE;
const cands = process.argv[5] === 'cur' ? [base] : process.argv[5] === 'grid6' ? [
  { gap0: 5.5, fall0: 13, k: 0.88, step: 15, gapMin: 0.7, fallMin: 2.2, sent: 1.3, cap: 6 },
  { gap0: 5.5, fall0: 13, k: 0.9, step: 15, gapMin: 0.7, fallMin: 2.2, sent: 1.3, cap: 6 },
  { gap0: 5.5, fall0: 13, k: 0.86, step: 15, gapMin: 0.7, fallMin: 2.2, sent: 1.3, cap: 6 },
  { gap0: 5, fall0: 12, k: 0.88, step: 15, gapMin: 0.7, fallMin: 2.2, sent: 1.3, cap: 6 },
  { gap0: 5.5, fall0: 13, k: 0.88, step: 15, gapMin: 0.7, fallMin: 2.2, sent: 1.3, cap: 7 },
  { gap0: 6, fall0: 14, k: 0.87, step: 15, gapMin: 0.7, fallMin: 2.2, sent: 1.3, cap: 6 },
] : process.argv[5] === 'grid5' ? [
  { gap0: 6, gapMin: 2.5, gapK: 0.03, fall0: 14, fallMin: 6, fallK: 0.05, sent: 1.3, cap: 6 },
  { gap0: 5.5, gapMin: 2.4, gapK: 0.03, fall0: 13, fallMin: 6, fallK: 0.05, sent: 1.3, cap: 6 },
  { gap0: 5, gapMin: 2.2, gapK: 0.025, fall0: 13, fallMin: 5.5, fallK: 0.05, sent: 1.35, cap: 6 },
  { gap0: 6, gapMin: 2.2, gapK: 0.035, fall0: 14, fallMin: 5.5, fallK: 0.06, sent: 1.35, cap: 7 },
  { gap0: 5, gapMin: 2, gapK: 0.03, fall0: 12, fallMin: 5, fallK: 0.05, sent: 1.4, cap: 7 },
  { gap0: 4.5, gapMin: 2, gapK: 0.025, fall0: 12, fallMin: 5, fallK: 0.05, sent: 1.4, cap: 7 },
] : process.argv[5] === 'grid4' ? [
  base,
  { gap0: 9, gapMin: 4.5, gapK: 0.02, fall0: 19, fallMin: 7.5, fallK: 0.045, sent: 1.0, cap: 6 },
  { gap0: 8, gapMin: 4, gapK: 0.02, fall0: 18, fallMin: 7, fallK: 0.045, sent: 1.0, cap: 6 },
  { gap0: 8, gapMin: 4, gapK: 0.025, fall0: 18, fallMin: 7, fallK: 0.05, sent: 1.05, cap: 6 },
  { gap0: 7.5, gapMin: 3.8, gapK: 0.02, fall0: 17, fallMin: 7, fallK: 0.045, sent: 1.05, cap: 6 },
  { gap0: 7, gapMin: 3.5, gapK: 0.02, fall0: 16, fallMin: 6.5, fallK: 0.04, sent: 1.05, cap: 6 },
  { gap0: 8, gapMin: 3.6, gapK: 0.025, fall0: 17, fallMin: 6.5, fallK: 0.05, sent: 1.1, cap: 6 },
] : process.argv[5] === 'grid3' ? [
  { gap0: 10, gapMin: 5, gapK: 0.025, fall0: 20, fallMin: 8, fallK: 0.05, sent: 1.0, cap: 7 },
  { gap0: 10, gapMin: 5, gapK: 0.025, fall0: 20, fallMin: 7, fallK: 0.05, sent: 1.0, cap: 6 },
  { gap0: 9, gapMin: 4.5, gapK: 0.025, fall0: 18, fallMin: 7, fallK: 0.045, sent: 1.0, cap: 6 },
  { gap0: 10, gapMin: 5, gapK: 0.02, fall0: 20, fallMin: 8, fallK: 0.045, sent: 1.0, cap: 6 },
  { gap0: 8, gapMin: 4, gapK: 0.02, fall0: 18, fallMin: 7.5, fallK: 0.04, sent: 1.0, cap: 6 },
  { gap0: 9, gapMin: 4.5, gapK: 0.02, fall0: 19, fallMin: 7, fallK: 0.04, sent: 1.0, cap: 5 },
] : process.argv[5] === 'grid2' ? [
  { gap0: 12, gapMin: 5, gapK: 0.03, fall0: 18, fallMin: 10, fallK: 0.03, sent: 1.0 },
  { gap0: 10, gapMin: 5, gapK: 0.02, fall0: 18, fallMin: 10, fallK: 0.02, sent: 1.0 },
  { gap0: 11, gapMin: 6, gapK: 0.025, fall0: 17, fallMin: 11, fallK: 0.02, sent: 1.0 },
  { gap0: 9, gapMin: 5.5, gapK: 0.015, fall0: 18, fallMin: 12, fallK: 0.02, sent: 1.0 },
  { gap0: 10, gapMin: 6, gapK: 0.02, fall0: 20, fallMin: 12, fallK: 0.03, sent: 1.0 },
  { gap0: 9, gapMin: 6, gapK: 0.015, fall0: 20, fallMin: 13, fallK: 0.025, sent: 1.0 },
] : process.argv[5] === 'grid' ? [
  base,
  { gap0: 6, gapMin: 2.6, gapK: 0.015, fall0: 12, fallMin: 7, fallK: 0.025, sent: 1.05 },
  { gap0: 5, gapMin: 2.4, gapK: 0.012, fall0: 11, fallMin: 6.5, fallK: 0.02, sent: 1.08 },
  { gap0: 4.5, gapMin: 2.2, gapK: 0.012, fall0: 10, fallMin: 6, fallK: 0.02, sent: 1.1 },
  { gap0: 4, gapMin: 2, gapK: 0.01, fall0: 9, fallMin: 5.5, fallK: 0.018, sent: 1.1 },
  { gap0: 3.6, gapMin: 1.9, gapK: 0.01, fall0: 8.5, fallMin: 5.2, fallK: 0.016, sent: 1.12 },
  { gap0: 3.2, gapMin: 1.7, gapK: 0.009, fall0: 8, fallMin: 5, fallK: 0.015, sent: 1.12 },
] : [base];
for (const c of cands) console.log(JSON.stringify(c), JSON.stringify(stats(c)));
