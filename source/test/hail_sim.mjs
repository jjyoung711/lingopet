// 한글 우박 500판 시뮬레이션: 규칙(hail_engine.js) 두 개 + 로봇 둘 + 지연·끊김이 있는 연결
// node test/hail_sim.mjs [games=500] [seed=1]
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../src/hail_engine.js', import.meta.url), 'utf8');
const words = (() => { const t = readFileSync(new URL('../src/hail_words.js', import.meta.url), 'utf8'); return [...new Set(new Function(t + '; return HAIL_WORDS;')())].filter((w) => w.length >= 2 && w.length <= 5); })();
const E = new Function(src.replace(/if \(typeof module[^\n]*/, '') + '; return HailEngine;')();
const GAMES = +(process.argv[2] || 500); let rs = +(process.argv[3] || 1) >>> 0 || 1;
const rnd = () => { rs = (Math.imul(1664525, rs) + 1013904223) >>> 0; return rs / 4294967296; };

function play(g) {
  const DT = 1 / 30, A = { id: 'a', eng: E.create({ words, rnd, prefix: 'a' }) }, B = { id: 'b', eng: E.create({ words, rnd, prefix: 'b' }) };
  A.op = B; B.op = A;
  for (const P of [A, B]) { P.think = E.bot(P.eng, { rnd, tpm: 300 + rnd() * 400 }); P.inbox = []; P.lastHeard = 0; P.result = null; P.theirDead = null; P.gone = false; }
  const quit = rnd() < 0.08 ? (rnd() < 0.5 ? A : B) : null, quitAt = 20 + rnd() * 120;      // 가끔 한 사람이 앱을 닫음
  const lag = () => 0.03 + rnd() * 0.35 + (rnd() < 0.03 ? 1.5 + rnd() * 3 : 0);          // 지연 (가끔 몇 초)
  const send = (from, msg) => { if (from.gone) return; from.op.inbox.push({ at: t + lag(), msg }); };
  let t = 0, bad = [];
  /* 끝내기 약속: 살아 있는데 상대 'dead'를 받으면 → 이김 + 'over' 보냄 · 내가 죽으면 'dead' 보내고 기다림
     → 상대 'dead'를 받으면 둘의 시각으로(winnerOf) · 상대 'over'를 받으면 짐 · 20초 동안 아무 소식 없으면 상대가 나간 것 → 이김 */
  const decide = (P, m) => {
    if (P.result) return;
    if (m && m.t === 'dead') {
      if (!P.eng.S.over) { P.result = 'win'; P.eng.stop(); send(P, { t: 'over' }); return; }
      P.result = E.winnerOf({ id: P.id, deadAt: P.eng.S.deadAt }, { id: P.op.id, deadAt: m.at }) === P.id ? 'win' : 'lose'; return;
    }
    if (m && m.t === 'over') { P.result = 'lose'; P.eng.stop(); return; }
    if (t - P.lastHeard > 20) { P.result = 'win-left'; P.eng.stop(); }
  };
  while (t < 900) {
    t += DT;
    for (const P of [A, B]) {
      if (P === quit && t > quitAt) P.gone = true;
      if (P.gone) continue;
      // 받기
      for (const m of P.inbox.filter((x) => x.at <= t).sort((x, y) => x.at - y.at)) {
        P.inbox.splice(P.inbox.indexOf(m), 1); P.lastHeard = t;
        if (m.msg.t === 'atk' && !P.result) P.eng.receive(m.msg.w);
        decide(P, m.msg);
      }
      if ((P.hb = (P.hb || 0) - DT) <= 0) { P.hb = 2; send(P, { t: 'hb' }); }
      if (!P.eng.S.over) { P.eng.step(DT); P.think(DT); }
      for (const e of P.eng.drain()) {
        if (e.type === 'clear' && e.stone.kind !== 'sent') send(P, { t: 'atk', w: e.stone.w });      // 297: 받은 돌은 그냥 없어짐
        if (e.type === 'dead') send(P, { t: 'dead', at: e.t });
        if (e.type === 'hit' && (e.hearts < 0 || e.hearts > E.HEARTS)) bad.push('hearts ' + e.hearts);
      }
      decide(P, null);
    }
    const done = [A, B].filter((P) => P.gone || P.result);
    if (done.length === 2) break;
  }
  const live = [A, B].filter((P) => !P.gone);
  if (live.some((P) => !P.result)) bad.push('no result ' + live.map((P) => P.id + ':' + P.result + ':' + P.eng.S.hearts).join(' '));
  if (live.length === 2) { const w = live.filter((P) => P.result === 'win' || P.result === 'win-left').length; if (w !== 1) bad.push('winners ' + w + ' ' + live.map((P) => P.result + '@' + (P.eng.S.deadAt || '-')).join(' ')); }
  for (const P of [A, B]) if (P.eng.S.hearts < 0) bad.push('neg hearts');
  return { g, t, bad, quit: !!quit, len: Math.round(Math.max(A.eng.S.t, B.eng.S.t)), cleared: A.eng.S.cleared + B.eng.S.cleared, got: A.eng.S.got + B.eng.S.got, sent: A.eng.S.sent + B.eng.S.sent };
}
const res = []; for (let g = 1; g <= GAMES; g++) res.push(play(g));
const bad = res.filter((r) => r.bad.length), lens = res.map((r) => r.len).sort((a, b) => a - b);
console.log(JSON.stringify({ games: GAMES, bad: bad.length, quits: res.filter((r) => r.quit).length, medianSec: lens[Math.floor(lens.length / 2)], p10: lens[Math.floor(lens.length * 0.1)], p90: lens[Math.floor(lens.length * 0.9)], avgCleared: Math.round(res.reduce((a, r) => a + r.cleared, 0) / GAMES), lostAttacks: res.reduce((a, r) => a + (r.sent - r.got), 0) }));
for (const r of bad.slice(0, 5)) console.log('bad', JSON.stringify(r));
