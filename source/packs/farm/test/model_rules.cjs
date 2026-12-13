// 날짜 기준 하루 1번 물주기 + 수익 규칙 확인 (node 만 있으면 됨)
const F = require('/home/claude/hub/src/farm_model.js');
let ok = 0, bad = 0;
const check = (n, c, i) => { (c ? ok++ : bad++); console.log((c ? 'OK   ' : 'FAIL ') + n + (c ? '' : '  ' + JSON.stringify(i))); };
const H = 3600000, D = 86400000;
function run(tz, plantAt) {
  let s = F.create({ coins: 1000 }), t = plantAt;
  const go = (cmd, at) => { s = F.apply(s, Object.assign({ tz }, cmd), { now: at }); t = at; };
  const tryGo = (cmd, at) => { try { go(cmd, at); return null; } catch (e) { return e.message; } };
  go({ type: 'buy', item: 'hoe', tier: 'silver' }, t); go({ type: 'buy', item: 'can', tier: 'silver' }, t + 1); go({ type: 'buy', item: 'seeds' }, t + 2);
  go({ type: 'till', index: 0, tier: 'silver' }, t + 3); go({ type: 'plantBed', index: 0 }, t + 4);
  return { s: () => s, go, tryGo };
}
// KST(+540): 심는 날 23:00 → 물 → 같은 날 23:30 거절 → 다음날 00:05 물 가능 (1시간도 안 지났어도)
{
  const tz = 540, day0 = Date.UTC(2026, 11, 10) - tz * 60000;      // 12/10 00:00 KST
  const r = run(tz, day0 + 22 * H);
  r.go({ type: 'water', index: 0, tier: 'silver' }, day0 + 23 * H);
  check('같은 날 다시 물주기 거절', r.tryGo({ type: 'water', index: 0, tier: 'silver' }, day0 + 23.5 * H) === 'no_water');
  check('자정 직후(1시간 안 지나도) 둘째 물 가능', r.tryGo({ type: 'water', index: 0, tier: 'silver' }, day0 + 24 * H + 5 * 60000) === null);
  check('같은 날(둘째 날) 또 물주기 거절', r.tryGo({ type: 'water', index: 0, tier: 'silver' }, day0 + 30 * H) === 'no_water');
  check('셋째 날 셋째 물', r.tryGo({ type: 'water', index: 0, tier: 'silver' }, day0 + 48 * H + 60000) === null);
  check('셋째 물 준 날에는 아직 못 캠', r.tryGo({ type: 'harvestBed', index: 0 }, day0 + 71 * H + 59 * 60000) === 'not_ready');
  check('다음 날 00:00에 캘 수 있음', r.tryGo({ type: 'harvestBed', index: 0 }, day0 + 72 * H) === null && r.s().potatoes === 10);
}
// 물은 하루 아무 때나: 3일 연속 (아침·밤·낮) → 4일째 수확
{
  const tz = -300, day0 = Date.UTC(2026, 11, 10) - tz * 60000;      // 뉴욕
  const r = run(tz, day0 + 9 * H);
  const w = (at) => r.tryGo({ type: 'water', index: 0, tier: 'silver' }, at);
  check('1일차 밤 물', w(day0 + 23 * H) === null);
  check('2일차 아침 물', w(day0 + 24 * H + 7 * H) === null);
  check('3일차 낮 물', w(day0 + 48 * H + 12 * H) === null);
  check('3일차에는 못 캠', r.tryGo({ type: 'harvestBed', index: 0 }, day0 + 72 * H - 1) === 'not_ready');
  check('4일차 아침 캠', r.tryGo({ type: 'harvestBed', index: 0 }, day0 + 72 * H + 8 * H) === null && r.s().potatoes === 10);
}
// 하루 건너뛰어도 그냥 늦어질 뿐
{
  const tz = 0, day0 = Date.UTC(2026, 11, 10);
  const r = run(tz, day0 + 5 * H);
  const w = (at) => r.tryGo({ type: 'water', index: 0, tier: 'silver' }, at);
  check('1회 물', w(day0 + 6 * H) === null); check('이틀 건너뛰고 2회 물', w(day0 + 3 * D + H) === null); check('3회 물', w(day0 + 4 * D + H) === null);
  check('물 준 날엔 못 캠', r.tryGo({ type: 'harvestBed', index: 0 }, day0 + 4 * D + 20 * H) === 'not_ready');
  check('다음 날 캠', r.tryGo({ type: 'harvestBed', index: 0 }, day0 + 5 * D) === null);
}
// 옛 저장(24시간 굴리기)에서 이어받은 밭도 그대로 동작
{
  const c = { tilled: true, plantedAt: 1700000000000, waters: [1700000000000, 1700000000000 + D + 1000] };
  check('옛 저장 stage 계산', ['seeded', 'sprout', 'growing', 'ready'].includes(F.stage(c, 1700000000000 + 2 * D, 0)));
}
// 안 캐면 썩음: 익은 날(3일째)·다음 날(4일째)까지 캘 수 있고 5일째가 되면 썩음 (심은 날 = 0일째)
{
  const tz = 540, d0 = Date.UTC(2027, 0, 10) - tz * 60000;      // 2027-01-10 00:00 서울 (유예 날짜 뒤)
  const mk = () => { const r = run(tz, d0 + 8 * H); const w = (at) => r.tryGo({ type: 'water', index: 0, tier: 'silver' }, at); w(d0 + 9 * H); w(d0 + D + 9 * H); w(d0 + 2 * D + 9 * H); return r; };
  let r = mk(); const cell = () => r.s().cells[0];
  check('썩음: 3일째(익은 날) 상태 ready', F.stage(cell(), d0 + 3 * D + H, tz) === 'ready');
  check('썩음: 4일째 끝까지도 ready', F.stage(cell(), d0 + 4 * D + 23 * H + 59 * 60000, tz) === 'ready');
  check('썩음: 5일째 0시 rotten', F.stage(cell(), d0 + 5 * D, tz) === 'rotten', F.stage(cell(), d0 + 5 * D, tz));
  check('썩음: 4일째 늦게 캐면 감자 10개', r.tryGo({ type: 'harvestBed', index: 0 }, d0 + 4 * D + 22 * H) === null && r.s().potatoes === 10);
  r = mk();
  check('썩음: 5일째에 캐면 감자 없이 칸만 치워짐', r.tryGo({ type: 'harvestBed', index: 0 }, d0 + 5 * D + H) === null && r.s().potatoes === 0 && r.s().cells.slice(0, 10).every((c) => !c.tilled && c.plantedAt === null && c.waters.length === 0), [r.s().potatoes, r.s().cells[0]]);
  r = mk();
  check('썩음: 썩은 칸은 물주기·심기 불가', r.tryGo({ type: 'water', index: 0, tier: 'silver' }, d0 + 6 * D) === 'no_water');
  check('썩음: 보관함이 가득이어도 썩은 칸은 치울 수 있음', (() => { const q = mk(); q.s().potatoes; const st = JSON.parse(JSON.stringify(q.s())); st.potatoes = 50; try { const n = F.apply(st, { type: 'harvestBed', index: 0, tz }, { now: d0 + 6 * D }); return n.cells[0].tilled === false && n.potatoes === 50; } catch (e) { return false; } })());
  // 유예: 규칙 시작일(2026-12-13) 전에는 오래 익어 있어도 안 썩음
  const old = { tilled: true, plantedAt: Date.UTC(2026, 10, 1), waters: [Date.UTC(2026, 10, 1), Date.UTC(2026, 10, 2), Date.UTC(2026, 10, 3)] };
  check('유예: 규칙 시작 전 옛 감자는 ready', F.stage(old, Date.UTC(2026, 11, 12, 12), 0) === 'ready');
  check('유예: 규칙 시작 뒤에는 rotten', F.stage(old, Date.UTC(2026, 11, 13, 1), 0) === 'rotten');
}
// tz 이상값은 UTC로
check('이상한 tz는 UTC 취급', F.dayOf(Date.UTC(2026, 0, 1, 23), 99999) === F.dayOf(Date.UTC(2026, 0, 1, 23), 0) && F.dayOf(Date.UTC(2026, 0, 1, 23), 'x') === F.dayOf(Date.UTC(2026, 0, 1, 23), 0));
// 수익 규칙
const cost = 1 + 20 / 3 / 10 + 3 * 20 / 3 / 10;
console.log('감자 1개 비용', cost.toFixed(3), '시세', F.PRICES, '납품', F.COOP_PRICE);
check('납품가 ≥ 비용 2배', F.COOP_PRICE >= 2 * cost, [F.COOP_PRICE, cost * 2]);
check('시세 모든 값 ≥ 비용 2배', F.PRICES.every((p) => p >= 2 * cost), F.PRICES);
check('시세는 8·9·10·11·12·15', JSON.stringify(F.PRICES) === '[8,9,10,11,12,15]', F.PRICES);      // 323
const cnt = {}; for (let i = 0; i < 40; i++) { const p = F.priceForSlot(i); cnt[p] = (cnt[p] || 0) + 1; }
check('바퀴: 8×20 · 9×8 · 10×5 · 11×3 · 12×2 · 15×2', cnt[8] === 20 && cnt[9] === 8 && cnt[10] === 5 && cnt[11] === 3 && cnt[12] === 2 && cnt[15] === 2, cnt);      // 323
check('보통≈2배 · 초특급≈4배', Math.abs(8 / cost - 2.18) < .01 && Math.abs(15 / cost - 4.09) < .01, [8 / cost, 15 / cost]);      // 323
// 실제 시세 순서로 긴 기간 분포 (서버와 같은 걸음: 10~30칸)
let slot = 7, tally = {}; for (let d = 1; d <= 20000; d++) { slot = F.advanceSlot(slot, 10 + ((Math.imul(d, 2654435761) >>> 16) % 21)); const p = F.priceForSlot(slot); tally[p] = (tally[p] || 0) + 1; }
console.log('2만 일 분포', Object.fromEntries(Object.entries(tally).map(([k, v]) => [k, (v / 200).toFixed(1) + '%'])));
check('2만 일: 8이 45~55% · 15가 3~8%', tally[8] / 20000 > .45 && tally[8] / 20000 < .55 && tally[15] / 20000 > .03 && tally[15] / 20000 < .08, tally);      // 323
console.log('RESULT', ok, '/', ok + bad); process.exit(bad ? 1 : 0);
