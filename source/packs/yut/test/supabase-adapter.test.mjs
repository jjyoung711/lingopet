import test from 'node:test';
import assert from 'node:assert/strict';
import {createSupabaseAdapter} from '../server/supabase-adapter.mjs';
const a='11111111-1111-4111-8111-111111111111', b='22222222-2222-4222-8222-222222222222';
const c='33333333-3333-4333-8333-333333333333', room='eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';
const env={SUPABASE_URL:'https://fixture.supabase.test',SUPABASE_ANON_KEY:'anon',SUPABASE_SERVICE_ROLE_KEY:'private'};
function fake(handlers) {
  const requests=[];
  const adapter=createSupabaseAdapter({env,fetchImpl:async (url,opts)=>{
    const params=Object.fromEntries(url.searchParams);
    requests.push({path:url.pathname,params,opts});
    const h=handlers[url.pathname];
    assert.ok(h, 'unexpected request to '+url.pathname);
    const out=h(params,opts);
    return new Response(JSON.stringify(out.data),{status:out.status || 200});
  }});
  return {adapter,requests};
}
test('identity comes from GoTrue, while secret headers stay on internal server requests',async()=>{
  const f=fake({'/auth/v1/user':()=>({data:{id:a}}),'/rest/v1/board':()=>({data:[{user_id:a,nick:'별',pet:{breed:'giraffe'}}]})});
  assert.deepEqual(await f.adapter.authenticate({headers:{authorization:'Bearer genuine'},userId:b}),{id:a,name:'별',pet:'giraffe'});
  assert.equal(f.requests[0].opts.headers.authorization,'Bearer genuine');
  assert.equal(f.requests[0].opts.headers.apikey,'anon');
  assert.equal(f.requests[1].opts.headers.apikey,'private');
  await f.adapter.authenticate({headers:{authorization:'Bearer genuine'}});
  assert.equal(f.requests.filter(r=>r.path==='/auth/v1/user').length,2);
  assert.equal(f.requests.filter(r=>r.path==='/rest/v1/board').length,1);
  await assert.rejects(f.adapter.authenticate({headers:{}}),{status:401});
  const bad=fake({'/auth/v1/user':()=>({status:401,data:{error:'expired'}})});
  await assert.rejects(bad.adapter.authenticate({headers:{authorization:'Bearer old'}}),{status:401});
});
test('only accepted reciprocal friends are queried, deduped and projected to public profiles',async()=>{
  const f=fake({'/rest/v1/friends':p=>({data:p.offset==='0'?[{a,b},{a:b,b:a},{a,b:c}]:[]}),
    '/rest/v1/board':()=>({data:[{user_id:b,nick:'곰',pet:{breed:'panda'}}]})});
  assert.deepEqual(await f.adapter.listFriends(a),[{id:b,name:'곰',pet:'panda'},{id:c,name:'친구',pet:'maltese'}]);
  assert.equal(f.requests[0].params.status,'eq.accepted');
  assert.equal(f.requests[0].params.or,'(a.eq.' + a + ',b.eq.' + a + ')');
});
test('only a 100-coin same-room receipt can call the RPC and balance reads a single field',async()=>{
  const f=fake({'/rest/v1/rpc/yut_credit_win':()=>({data:100}),'/rest/v1/saves':()=>({data:[{balance:'128'}]})});
  const valid={userId:a,roomId:room,key:'yut:'+room+':winner',amount:100};
  await assert.rejects(f.adapter.creditReward({...valid,amount:1000}));
  await assert.rejects(f.adapter.creditReward({...valid,key:'wrong'}));
  assert.equal(await f.adapter.creditReward(valid),100);
  assert.deepEqual(JSON.parse(f.requests[0].opts.body),{p_user:a,p_room:room,p_key:valid.key,p_amount:100});
  assert.equal(await f.adapter.getBalance(a),128);
  assert.equal(f.requests[1].params.select,'balance:data->S->coins->>balance');
});
