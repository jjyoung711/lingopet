// 링고카드 시험용 서버: 진짜 서버 코드(supabase/functions/lingocard/logic.ts + 마이그레이션 303)를 가짜 Postgres(PGlite)에 올려 HTTP로 내놓음.
//   실행: cd packs/lingocard/test && node mock_lingocard.mjs 8774
//   · POST /functions/v1/lingocard  (index.ts 와 같은 순서: 접속 → 영수증 → execute → 스냅샷)  · POST /rest/v1/rpc/lingocard_state
//   · 토큰 'tok-<이름>' = 그 사용자 (a·b·c·d·e) · /__age?u=a&s=60 으로 접속 시각을 과거로 · /__expire 로 초대 만료 · /__reset 으로 사용자·친구 관계를 처음 상태로 · /__room 으로 방 줄 확인 · /__delay?ms=300 으로 응답 지연
import http from 'node:http';
import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { execute } from '../../../supabase/functions/lingocard/logic.ts';

const PORT = Number(process.argv[2] || 8774);
const ID = { a: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', b: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', c: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', d: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd', e: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee' };
let db, delay = 0, log = [];
async function fresh() {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create schema auth; create schema yut_private;
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
create table yut_private.players (id uuid primary key, name text, pet text, seen_at timestamptz default now());
create table yut_private.receipts (user_id uuid, command_id text, primary key (user_id, command_id));
create table public.friends (a uuid, b uuid, status text);
create table public.board (user_id uuid primary key, nick text, pet jsonb);
create table public.saves (user_id uuid primary key, data jsonb);`);
  await db.exec(fs.readFileSync(new URL('../../../supabase/migrations/303_lingocard.sql', import.meta.url), 'utf8'));
  await db.exec(`insert into public.friends values ('${ID.a}','${ID.b}','accepted'),('${ID.a}','${ID.c}','accepted'),('${ID.a}','${ID.d}','accepted'),('${ID.a}','${ID.e}','accepted'),('${ID.b}','${ID.c}','accepted'),('${ID.b}','${ID.d}','accepted'),('${ID.c}','${ID.d}','accepted');`);
  log = [];
}
await fresh();
function mk(q) {
  const tag = (strings, ...vals) => {
    let text = strings[0]; const params = [];
    vals.forEach((v, i) => { params.push(v && v.__json !== undefined ? JSON.stringify(v.__json) : v); text += '$' + params.length + strings[i + 1]; });
    return q.query(text, params).then((r) => r.rows);
  };
  tag.json = (x) => ({ __json: x });
  tag.array = (x) => x;
  return tag;
}
const uidOf = (req) => { const m = /^Bearer\s+tok-([a-e])$/.exec(req.headers.authorization || ''); return m ? ID[m[1]] : null; };
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST,GET,OPTIONS' };
const send = (res, status, obj) => { res.writeHead(status, { ...cors, 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(obj)); };
const body = (req) => new Promise((ok) => { let t = ''; req.on('data', (c) => { t += c; }); req.on('end', () => { try { ok(JSON.parse(t || '{}')); } catch { ok(null); } }); });
let chain = Promise.resolve();
const serial = (fn) => { const p = chain.then(fn, fn); chain = p.catch(() => {}); return p; };

http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/__reset') { await serial(fresh); delay = 0; return send(res, 200, { ok: true }); }
  if (url.pathname === '/__delay') { delay = Number(url.searchParams.get('ms') || 0); return send(res, 200, { delay }); }
  if (url.pathname === '/__log') return send(res, 200, log);
  if (url.pathname === '/__room') { const r = await db.query('select id, host_id, members, seat_ids, status, state, rev from yut_private.lc_rooms'); return send(res, 200, r.rows); }
  if (url.pathname === '/__invites') { const r = await db.query('select * from yut_private.lc_invites'); return send(res, 200, r.rows); }
  if (url.pathname === '/__age') { await serial(() => db.query(`update yut_private.players set seen_at = now() - ($2 || ' seconds')::interval where id = $1`, [ID[url.searchParams.get('u')], url.searchParams.get('s') || '60'])); return send(res, 200, { ok: true }); }
  if (url.pathname === '/__stale') { await serial(() => db.query(`update yut_private.lc_rooms set updated_at = now() - ($1 || ' seconds')::interval`, [url.searchParams.get('s') || '70'])); return send(res, 200, { ok: true }); }
  if (url.pathname === '/__expire') { await serial(() => db.query(`update yut_private.lc_invites set expires = now() - interval '1 second'`)); return send(res, 200, { ok: true }); }
  if (url.pathname === '/__save') { const u = url.searchParams.get('u'); const data = await body(req); await serial(() => db.query(`insert into public.saves values ($1, $2) on conflict (user_id) do update set data = excluded.data`, [ID[u], JSON.stringify(data)])); return send(res, 200, { ok: true }); }
  if (url.pathname === '/__nick') { const u = url.searchParams.get('u'), n = url.searchParams.get('n'), pet = url.searchParams.get('pet'); await serial(() => db.query(`insert into public.board values ($1,$2,$3) on conflict (user_id) do update set nick = excluded.nick, pet = excluded.pet`, [ID[u], n, JSON.stringify({ breed: pet })])); return send(res, 200, { ok: true }); }
  const uid = uidOf(req);
  if (!uid) return send(res, 401, { error: '로그인이 필요해요.' });
  const b = await body(req);
  if (b === null) return send(res, 400, { error: '요청 형식을 확인해 주세요.' });
  if (delay) await new Promise((r) => setTimeout(r, delay));
  try {
    if (url.pathname === '/rest/v1/rpc/lingocard_state') {
      const out = await serial(() => db.transaction(async (t) => { await t.query(`select set_config('test.uid', $1, true)`, [uid]); const r = await t.query('select public.lingocard_state($1) as s', [b.p_known ?? null]); return r.rows[0].s; }));
      return send(res, 200, out);
    }
    if (url.pathname === '/functions/v1/lingocard') {
      log.push({ uid: Object.keys(ID).find((k) => ID[k] === uid), action: b.action, kind: b.kind, turn: b.turn, cmd: b.commandId });
      let err = null;
      await serial(async () => {
        try {
          if (b.action === 'connect') {
            const [bd] = (await db.query('select nick, pet->>\'breed\' as breed from public.board where user_id = $1', [uid])).rows;
            const name = String(bd?.nick || '').trim().slice(0, 40) || (typeof b.name === 'string' ? b.name.trim().slice(0, 40) : '') || '친구';
            const pet = /^[\w-]{1,80}$/.test(bd?.breed || '') ? bd.breed : /^[\w-]{1,80}$/.test(b.pet || '') ? b.pet : 'maltese';
            await db.query('insert into yut_private.players (id, name, pet, seen_at) values ($1,$2,$3, now()) on conflict (id) do update set name = excluded.name, pet = excluded.pet, seen_at = now()', [uid, name, pet]);
          } else {
            if (!/^[a-zA-Z0-9._:@-]{1,160}$/.test(b.commandId || '')) throw Object.assign(new Error('요청 번호를 확인해 주세요.'), { status: 400 });
            await db.transaction(async (t) => {
              const tx = mk(t);
              const [me] = await tx`select id from yut_private.players where id = ${uid} for update`;
              if (!me) throw Object.assign(new Error('먼저 접속해 주세요.'), { status: 409 });
              const fr = await tx`insert into yut_private.receipts (user_id, command_id) values (${uid}, ${'lc:' + b.commandId}) on conflict do nothing returning 1`;
              await tx`update yut_private.players set seen_at = now() where id = ${uid}`;
              if (!fr.length) return;
              await execute(tx, uid, b);
            });
          }
        } catch (e) { err = e; }
      });
      if (err) return send(res, err.status || 500, { error: err.status && err.status < 500 ? err.message : '잠시 뒤에 다시 해 주세요.' });
      const s = (await db.query('select yut_private.lc_snapshot($1::uuid) as s', [uid])).rows[0].s;
      return send(res, 200, { snapshot: s });
    }
    return send(res, 404, { error: 'not found' });
  } catch (e) { return send(res, 500, { error: String(e.message || e) }); }
}).listen(PORT, '127.0.0.1', () => console.log('mock lingocard on', PORT));
