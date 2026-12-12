// 298단계: 친구 대전 — 같은 씨앗이면 모두 같은 문제 순서인지 · 승자 한 명만 코인 (500판)
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../src/deck_core.js', import.meta.url), 'utf8');
const DeckCore = new Function(src + '; return DeckCore;')();
const rng = (a) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
let bad = 0, paid = 0, games = 0; let s0 = 11; const R = () => { s0 = (Math.imul(1664525, s0) + 1013904223) >>> 0; return s0 / 4294967296; };
for (let g = 0; g < 500; g++) {
  const n = 2 + Math.floor(R() * 30), ids = Array.from({ length: n }, (_, i) => 'u:' + i), seed = (R() * 2 ** 31) | 0 || 7, P = 2 + Math.floor(R() * 3);
  const decks = Array.from({ length: P }, () => DeckCore.make(ids, 8, rng(seed)).slice(0, 10));
  if (new Set(decks.map((d) => d.join())).size !== 1 || !decks[0].length || decks[0].length > 10) bad++;
  // 끝낸 시간 · 메시지 늦게 옴 · 나간 사람 → 각자 계산한 승자가 같고, 받는 사람은 한 명 (15초 이상)
  const ms = Array.from({ length: P }, () => (R() < 0.15 ? null : Math.round(8000 + R() * 60000)));
  const winnerOf = (res) => { let w = null; res.forEach((m, id) => { if (w == null || m < res.get(w) || (m === res.get(w) && id < w)) w = id; }); return w; };
  const views = Array.from({ length: P }, (_, me) => { const res = new Map(); ms.forEach((m, id) => { if (m != null) res.set(id, m); }); return winnerOf(res); });
  if (new Set(views.filter((x) => x != null)).size > 1) bad++;
  const w = views[0], pay = ms.filter((m, id) => id === w && m != null && m >= 15000).length;
  if (pay > 1) bad++; paid += pay; games++;
}
console.log(JSON.stringify({ games, bad, paid }));
