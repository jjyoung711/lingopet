import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
let PGlite;
try { ({PGlite} = await import(process.env.YUT_PGLITE_MODULE || '@electric-sql/pglite')); }
catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; }

test('Postgres reward ledger, access rights, retry, stale save, spending and reset', {
  skip: !PGlite && 'Install @electric-sql/pglite or set YUT_PGLITE_MODULE to run the PostgreSQL fixture.'
},async()=>{
  const db=new PGlite();
  const a='11111111-1111-4111-8111-111111111111', b='22222222-2222-4222-8222-222222222222';
  const room1='99999999-9999-4999-8999-999999999991', room2='99999999-9999-4999-8999-999999999992';
  const room3='99999999-9999-4999-8999-999999999993', room4='99999999-9999-4999-8999-999999999994';
  const credit=(u,r,q=100)=>db.query('select public.yut_credit_win($1,$2,$3,$4) as total',[u,r,'yut:'+r+':winner',q]).then(r=>r.rows[0].total);
  const save=async(u,data,rev)=>db.query('insert into public.saves(user_id,data,rev,updated_at) values ($1,$2,$3,now()) on conflict(user_id) do update set data=excluded.data,rev=excluded.rev,updated_at=excluded.updated_at',[u,JSON.stringify(data),rev]);
  const read=u=>db.query('select data from public.saves where user_id=$1',[u]).then(r=>r.rows[0].data);
  const initial={S:{dog:{id:'pet'},savedAt:20000,coins:{balance:30,earned:40,spent:10,lost:0},room:{theme:'pine'}, ledger:[]},metadata:{schema:'host'}};
  try {
    await db.exec(`create role anon; create role authenticated; create role service_role;
      create schema auth;
      create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$select current_setting('request.jwt.claim.sub',true)::uuid$$;
      create table public.saves(user_id uuid primary key references auth.users(id),data jsonb,rev bigint,updated_at timestamptz);`);
    await db.query('insert into auth.users values($1),($2)',[a,b]);
    await save(a,initial,3);
    const migration=await readFile(new URL('../integration/supabase.sql',import.meta.url),'utf8');
    await db.exec(migration);
    await db.exec(migration);
    await db.exec('set role anon');
    await assert.rejects(credit(a,room1),/permission denied/);
    await assert.rejects(db.query('select public.yut_my_total()'),/permission denied/);
    await db.exec('reset role; set role authenticated');
    await assert.rejects(credit(a,room1),/permission denied/);
    await assert.rejects(db.query('select * from yut_private.win_grants'),/permission denied/);
    await db.exec('reset role; set role service_role');
    assert.equal(await credit(a,room1),100);
    assert.equal(await credit(a,room1),100);
    await assert.rejects(credit(b,room1),/already credited/);
    await assert.rejects(credit(a,room2,99),/Invalid win grant/);
    await db.exec('reset role; set role authenticated');
    await db.query("select set_config('request.jwt.claim.sub',$1,false)",[a]);
    assert.equal((await db.query('select public.yut_my_total() as n')).rows[0].n,100);
    await db.query("select set_config('request.jwt.claim.sub',$1,false)",[b]);
    assert.equal((await db.query('select public.yut_my_total() as n')).rows[0].n,0);
    await db.exec('reset role');
    let synced=await read(a);
    assert.deepEqual(synced.S.coins,{balance:130,earned:140,spent:10,lost:0});
    assert.equal(synced.S.yutCredits[a],100);
    assert.deepEqual(synced.S.room,initial.S.room);
    assert.deepEqual(synced.metadata,initial.metadata);
    await save(a,initial,3); // legacy tab still has pre-win data
    assert.deepEqual((await read(a)).S.coins,synced.S.coins);
    synced.S.coins.balance=25;
    synced.S.coins.spent=115;
    synced.S.savedAt=20800;
    await save(a,synced,4);
    await save(a,initial,3); // stale pre-purchase tab cannot resurrect spent coins
    assert.equal((await read(a)).S.coins.balance,25);
    const staleButStamped=structuredClone(initial);
    staleButStamped.S.savedAt=21000;
    staleButStamped.S.room.theme='lake';
    await save(a,staleButStamped,5);
    synced=await read(a);
    assert.equal(synced.S.coins.balance,25);
    assert.equal(synced.S.coins.spent,115);
    assert.equal(synced.S.room.theme,'lake');
    assert.equal(await credit(a,room1),100);
    assert.equal((await read(a)).S.coins.balance,25);
    assert.equal(await credit(a,room2),200);
    assert.equal((await read(a)).S.coins.balance,125);
    // Paired account on the same device has its own watermark.
    assert.equal(await credit(b,room3),100);
    assert.equal((await read(b)).S,null);
    const firstPet=structuredClone(initial);firstPet.S.yutCredits={[a]:200};
    await save(b,firstPet,1);
    assert.deepEqual((await read(b)).S.yutCredits,{[a]:200,[b]:100});
    assert.equal((await read(b)).S.coins.balance,130);
    await save(a,{S:null,reset:30000},0);
    assert.deepEqual(await read(a),{S:null,reset:30000});
    assert.equal(await credit(a,room2),0); // retry after reset cannot regrant consumed wins
    assert.equal(await credit(a,room4),100);
    assert.equal((await read(a)).S,null);
    await save(a,initial,1);
    assert.equal((await read(a)).S.coins.balance,130);
    assert.equal((await read(a)).S.yutCredits[a],100);
    assert.equal((await db.query('select count(*)::int as n from yut_private.win_grants')).rows[0].n,4);
  } finally {await db.close();}
});
