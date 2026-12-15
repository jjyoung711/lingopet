// 12.78 오류 모으기 서버 검증 — 가짜 Postgres(PGlite)에 마이그레이션 305를 올리고 diag_report 를 시험
import { PGlite } from '@electric-sql/pglite';
import fs from 'node:fs';
const db = new PGlite();
await db.exec(`create role anon; create role authenticated; create schema cron;
create function cron.schedule(a text, b text, c text) returns bigint language sql as $$ select 1::bigint $$;`);
await db.exec(fs.readFileSync(new URL('../../../supabase/migrations/305_diag.sql', import.meta.url), 'utf8'));
let pass = 0, fail = 0; const ok = (c, m, d) => { if (c) { pass++; console.log('ok  ', m); } else { fail++; console.log('FAIL', m, d ?? ''); } };
const one = async (sql) => (await db.query(sql)).rows;
const call = (obj) => db.query('select public.diag_report($1::jsonb)', [JSON.stringify(obj)]);
await db.exec('set role anon');
await call({ did: 'abcd', ver: '12.78.0', scr: '390x844@3', ua: 'UA', net: '4g', ev: [
  { k: 'err', m: 'x is not defined', s: 'index.html:10:5', n: 3, x: { st: 'a | b' } },
  { k: 'perf', m: '', s: '', n: 1, x: { fcp: 900, load: 3000 } },
  { k: 'net', m: '', s: '', n: 1, x: { '/rest/v1/saves': { n: 4, avg: 300, max: 900, slow: 0, err: 0 } } }] });
await db.exec('reset role');
let r = await one('select kind, n, did, ver, x is not null as hx from diag_private.events order by id');
ok(r.length === 3 && r[0].kind === 'err' && r[0].n === 3 && r[0].did === 'abcd' && r[0].ver === '12.78.0', 'A1. 3 rows saved with counts and device id', r);
ok(r[1].hx && r[2].hx, 'A2. perf and net keep their numbers');
// 길이 제한 · 숫자 상한
await db.exec('set role anon');
await call({ did: 'd'.repeat(100), ev: [{ k: 'err'.repeat(10), m: 'm'.repeat(1000), s: 's'.repeat(1000), n: 999999 }] });
await db.exec('reset role');
r = await one(`select length(did) ld, length(kind) lk, length(msg) lm, length(src) ls, n from diag_private.events order by id desc limit 1`);
ok(r[0].ld === 24 && r[0].lk === 12 && r[0].lm === 300 && r[0].ls === 160 && r[0].n === 9999, 'B1. long text is cut, count capped at 9999', r);
// 한 번에 25건
await db.exec('set role anon');
await call({ did: 'z', ev: Array.from({ length: 40 }, (_, i) => ({ k: 'err', m: 'e' + i })) });
await db.exec('reset role');
r = await one(`select count(*)::int c from diag_private.events where did = 'z'`);
ok(r[0].c === 25, 'B2. at most 25 events per call', r);
// 이상한 입력은 조용히 무시 (앱을 막지 않음)
await db.exec('set role anon');
let bad = 0;
for (const v of [null, 5, 'x', [], {}, { ev: 'no' }, { ev: [1, 'a', null] }, { ev: [{ k: 'err', n: 'abc' }] }, { ev: [{ k: 'err', x: 'str' }] }]) { try { await call(v); } catch (e) { bad++; console.log('  threw', JSON.stringify(v), e.message); } }
await db.exec('reset role');
ok(bad === 0, 'C1. odd input never throws', bad);
// 큰 본문 거부
const before = (await one('select count(*)::int c from diag_private.events'))[0].c;
await db.exec('set role anon');
await call({ did: 'big', ev: [{ k: 'err', m: 'q', x: { pad: 'p'.repeat(30000) } }] });
await db.exec('reset role');
ok((await one('select count(*)::int c from diag_private.events'))[0].c === before, 'C2. body over 20000 chars is ignored');
// 직접 읽기·쓰기 금지
await db.exec('set role anon');
let denied = 0;
for (const q of ['select * from diag_private.events', "insert into diag_private.events (kind) values ('x')", 'delete from diag_private.events']) { try { await db.exec(q); } catch (e) { denied++; } }
await db.exec('reset role');
ok(denied === 3, 'D1. anon cannot read / write / delete the table directly', denied);
await db.exec('set role authenticated');
denied = 0; try { await db.exec('select * from diag_private.events'); } catch (e) { denied++; }
await db.exec('reset role');
ok(denied === 1, 'D2. signed-in users cannot read it either');
// 하루 2만 줄 상한
await db.exec(`insert into diag_private.events (kind, did) select 'err', 'fill' from generate_series(1, 20001)`);
const c0 = (await one(`select count(*)::int c from diag_private.events where did = 'late'`))[0].c;
await db.exec('set role anon');
await call({ did: 'late', ev: [{ k: 'err', m: 'after cap' }] });
await db.exec('reset role');
ok((await one(`select count(*)::int c from diag_private.events where did = 'late'`))[0].c === c0, 'E1. over the daily cap new rows are ignored');
console.log(`\n${pass}/${pass + fail}`); process.exit(fail ? 1 : 0);
