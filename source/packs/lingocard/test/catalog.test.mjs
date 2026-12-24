// 포토카드 카탈로그 시험 (pc/photocards.js) — LP01은 그대로 · 새 2성 8종(LP01X, 352장)은 링고카드에서만 — node catalog.test.mjs
import * as R from '../game/rules.mjs';
import { existsSync, readFileSync } from 'node:fs';
let pass = 0, failN = 0;
const ok = (c, name, extra) => { if (c) pass++; else { failN++; console.log('FAIL', name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 300)); } };
const root = new URL('../../../../', import.meta.url), has = (p) => existsSync(new URL(p, root));
const load = (p) => { const w = {}; new Function('window', readFileSync(new URL(p, root), 'utf8'))(w); return w.LingoPhotocards; };
const P = load('pc/photocards.js');
ok(readFileSync(new URL('pc/photocards.js', root), 'utf8') === readFileSync(new URL('source/build/pc/photocards.js', root), 'utf8'), '사이트 파일과 소스 사본이 같음');
ok(P.series === 'LP01' && P.setSize === 12, '시리즈 LP01 · 한 등급 12장 (그대로)');
// 1. 뽑기: LP01 정의만 · 새 그림은 절대 안 나옴 · 같은 열쇠는 같은 카드 · 70/25/5
{ const ext = new Set(P.extension.map((x) => x.id)), cnt = [0, 0, 0, 0]; let bad = 0, same = true;
  for (let i = 0; i < 30000; i++) { const d = P.draw('grant-' + i); cnt[d.rarity]++; if (![1, 2, 3].includes(d.rarity) || !R.TIERS[d.rarity].includes(d.m) || ext.has(d.m)) bad++; if (i < 200) { const e = P.draw('grant-' + i); if (e.rarity !== d.rarity || e.m !== d.m) same = false; } }
  ok(bad === 0, '뽑기 3만 번: 모두 LP01 정의 · 새 2성 그림은 뽑히지 않음', bad);
  ok(same, '같은 열쇠 = 같은 카드 (중복 지급 방지 그대로)');
  ok(Math.abs(cnt[1] / 300 - 70) < 1.5 && Math.abs(cnt[2] / 300 - 25) < 1.5 && Math.abs(cnt[3] / 300 - 5) < 1, '등급 비율 70 / 25 / 5', cnt);
  let h = 0; for (let i = 0; i < 2000; i++) { const d = P.draw('holo-' + i, { holo: 1 }); if (d.rarity !== 3 || ext.has(d.m)) h++; const e = P.draw('holo-' + i, { holo: 0 }); if (e.rarity === 3 || ext.has(e.m)) h++; } ok(h === 0, '홀로 옵션(꼭 홀로 · 홀로 없음)도 그대로'); }
// 2. LP01 그림: 22종 × 유아/청년 × 36장 — 번호·경로 그대로, 파일이 있음
{ const keys = new Set(); let bad = [];
  for (const b of R.BREEDS) for (const st of ['baby', 'adult']) for (const r of [1, 2, 3]) R.TIERS[r].forEach((m, i) => {
    const d = P.describe({ breed: b, st, rarity: r, m }), want = 'pc/series-01/' + b + '/' + st + '/s' + r + '-' + String(i + 1).padStart(2, '0') + '.webp';
    keys.add(d.key); if (d.file !== want || d.extension || d.rarity !== r || !d.ko || !d.title || d.holo !== (r === 3) || !has(d.file) || d.file !== R.artFile({ s: R.SCENE_OF[r][m], r, m, b, st })) bad.push(want);
  });
  ok(bad.length === 0 && keys.size === 22 * 2 * 36, 'LP01 1,584장: 경로·번호·이름·홀로 표시 그대로, 규칙 파일과 같은 경로, 파일 있음', bad.slice(0, 3));
  ok(P.describe({ breed: 'pom', st: 'adult', rarity: 2, m: 'nope' }).file.endsWith('/s2-01.webp') && P.describe({ breed: 'dragon', st: 'adult', rarity: 1, m: 'hello' }).file === '', '모르는 그림 번호 → 01 · 모르는 펫 → 그림 없음 (그대로)'); }
// 3. 새 2성 8종: 컬러마다 2종 · LP01 번호와 겹치지 않음 · 22 × 2 × 8 = 352장이 모두 제 경로
{ const E = P.extension, lp = new Set([].concat(R.TIERS[1], R.TIERS[2], R.TIERS[3])), keys = new Set(), files = new Set(); let bad = [];
  ok(E.length === 8 && new Set(E.map((x) => x.id)).size === 8 && new Set(E.map((x) => x.file)).size === 8 && E.every((x) => !lp.has(x.id) && x.title && x.ko), '새 테마 8개: 이름·파일이 서로 다르고 LP01 번호와 겹치지 않음');
  for (const s of R.SCENES) ok(E.filter((x) => x.color === s).length === 2, s + ': 새 테마 2개');
  ok(E.every((x) => R.EXTRA[x.id] && R.EXTRA[x.id].s === x.color && R.EXTRA[x.id].file === x.file && R.EXTRA[x.id].ko === x.ko) && Object.keys(R.EXTRA).length === 8, '카탈로그와 규칙 파일의 테마·컬러·파일·이름이 같음');
  for (const b of R.BREEDS) for (const st of ['baby', 'adult']) for (const x of E) {
    const d = P.describe({ breed: b, st, rarity: 2, m: x.id }), want = 'pc/expansion-01/' + b + '/' + st + '/' + x.file + '.webp';
    keys.add(d.key); files.add(d.file); if (d.file !== want || !d.extension || d.rarity !== 2 || d.holo || d.color !== x.color || d.ko !== x.ko || !d.key.startsWith('LP01X-') || !has(d.file) || d.file !== R.artFile({ s: x.color, r: 2, m: x.id, b, st })) bad.push(want);
  }
  ok(bad.length === 0 && keys.size === 352 && files.size === 352, '새 그림 352장: 종·단계·테마마다 제 경로 (다른 펫 그림으로 떨어지지 않음) · 파일 있음', bad.slice(0, 3));
  ok(P.describe({ breed: 'dragon', st: 'adult', rarity: 2, m: 'snow-globe-wish' }).file === '', '모르는 펫이면 새 그림도 없음 (엉뚱한 펫 그림을 보여 주지 않음)'); }
console.log(failN ? `FAILED ${failN} (passed ${pass})` : `catalog OK ${pass}/${pass}`);
process.exit(failN ? 1 : 0);
