import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createYutServer} from '../server/http.mjs';
import {createNetwork} from '../game/network.mjs';
import {legalMoves} from '../game/rules.mjs';

const disk = () => {
  const values = new Map();
  return {getItem:key=>values.get(key), setItem:(key,value)=>values.set(key,value)};
};
async function listen(options, port = 0) {
  const srv = await createYutServer(options);
  await new Promise((resolve,reject)=>srv.once('error',reject).listen(port,'127.0.0.1',resolve));
  return {base:'http://127.0.0.1:'+srv.address().port+'/api/yut',srv};
}
const close = srv => new Promise(resolve=>srv.close(resolve));
const connect = async (base,name,extra={}) => {
  const client = createNetwork({base,storage:disk(),pollMs:60000,...extra});
  await client.connect({name,pet:'maltese'});
  return client;
};
const posted = async (base,token,body) => {
  const response = await fetch(base+'/command',{method:'POST',headers:{'Content-Type':'application/json',
    Authorization:'Bearer '+token,'X-Yut-Connection':'test-request'},body:JSON.stringify(body)});
  return {response,data:await response.json()};
};
function track(t, client) { t.after(()=>client.disconnect()); return client; }

test('four online clients invite, decline, accept, reserve seats, roll, reconnect and reconcile one payout after restart', async t => {
  const dir = await mkdtemp(join(tmpdir(),'lingopet-yut-'));
  const file = join(dir,'state.json');
  // The first player receives Do then Backdo repeatedly. Other players intentionally throw off the board.
  let count = 0;
  const faces = [0.8,0.1,0.8,0.8, 0.1,0.8,0.8,0.8];
  let stamp = 100000;
  const options = {file,rng:()=>faces[count++ % faces.length],clock:()=>stamp};
  const {base,srv} = await listen(options);
  let current = srv;
  t.after(async()=>{await close(current);await rm(dir,{recursive:true,force:true});});
  const stores = Array.from({length:5},disk);
  const players = [];
  for (const [i,name] of ['기린','말티즈','햄스터','나무늘보','토끼'].entries()) {
    players.push(track(t,await connect(base,name,{storage:stores[i]})));
  }
  const [host,second,third,fourth,fifth] = players;
  const ids = players.map(c=>c.getSnapshot().self.id);
  assert.equal((await host.refresh()).friends.filter(f=>f.online).length,4);
  await host.invite(ids[1]);
  await second.respond((await second.refresh()).invites[0].id,false);
  assert.equal((await host.refresh()).room.pending.length,0);
  for (let i=1;i<=3;i++) await host.invite(ids[i]);
  await assert.rejects(host.invite(ids[4]),{status:409});
  await Promise.all(players.slice(1,4).map(async c=>c.respond((await c.refresh()).invites[0].id,true)));
  const ready = (await host.refresh()).room;
  assert.equal(ready.members.length,4);
  await assert.rejects(second.start(),{status:409});
  await host.start();
  await third.refresh();
  await assert.rejects(third.roll(.4),{status:409});
  await host.roll(.4);
  const afterRoll = host.getSnapshot().room;
  assert.equal(afterRoll.state.pending.kind,'do');
  await assert.rejects(host.roll(.4),{status:409});
  await assert.rejects(host.move('not-a-legal-move'),{status:409});
  const initialRevision = afterRoll.state.revision;
  await host.move(legalMoves(afterRoll.state)[0].id);
  const port = current.address().port;
  await close(current);
  current=(await listen(options,port)).srv;
  // Same stored token resumes the same identity and game; no second bonus or move.
  for (const c of players) await c.connect({name:'돌아온 친구'});
  assert.equal(host.getSnapshot().room.state.revision,initialRevision+1);
  assert.equal(host.getSnapshot().self.id,ids[0]);
  let finalCommand;
  for (let i=0;i<100;i++) {
    const room = (await host.refresh()).room;
    if (room.status==='finished') break;
    const state = room.state;
    const actor = players.find(c=>c.getSnapshot().self.id === state.players[state.turn].id);
    await actor.refresh();
    if(state.phase==='roll') { await actor.roll(actor===host ? .4: .99); continue; }
    const move = legalMoves(state)[0];
    if (actor===host && move.finished && state.players[0].tokens.filter(t=>t.pos==='finished').length===3) {
      finalCommand = {commandId:'the-final-move', roomId:room.id, revision:state.revision,action:'move',moveId:move.id};
      const token = stores[0].getItem('lingopet.yut.demo.'+base);
      const replies = await Promise.all([posted(base,token,finalCommand),posted(base,token,finalCommand)]);
      assert.deepEqual(replies.map(r=>r.response.status),[200,200]);
      break;
    }
    await actor.move(move.id);
  }
  assert.ok(finalCommand);
  const finished=await host.refresh();
  assert.equal(finished.room.status,'finished');
  assert.equal(finished.room.state.winner,ids[0]);
  assert.equal(finished.room.reward,'credited');
  assert.equal(finished.self.coins,100);
  assert.equal((await second.refresh()).self.coins,0);
  await host.leave();
  assert.equal((await second.refresh()).room.state.winner,ids[0]);
  await third.disconnect(); await fourth.disconnect();
  assert.equal((await fifth.refresh()).friends.find(f=>f.id===ids[2]).online,false);
  stamp += 16000; // A tab closed without disconnecting is eventually marked offline as well.
  assert.equal((await fifth.refresh()).friends.find(f=>f.id===ids[1]).online,false);
  await assert.rejects(fifth.invite(ids[1]),{status:409});
});

test('trusted host identity, friendship enforcement, exact origins and session isolation',async t=>{
  const users={anna:{id:'anna',name:'안나',pet:'panda'},bo:{id:'bo',name:'보',pet:'sloth'},
    kim:{id:'kim',name:'김',pet:'maltese'}};
  const adapter={
    authenticate:async req=>users[(req.headers.authorization||'').slice(7)],
    listFriends:async id => id==='anna'?[users.bo]:id==='bo'?[users.anna]:[],
    creditReward:async()=>{}, getBalance:async()=>57
  };
  const {base,srv} = await listen({adapter,origins:'https://game.example'});
  t.after(()=>close(srv));
  const [anna,bo,kim] = await Promise.all(Object.keys(users).map(async id=>track(t,await connect(base,'사칭 시도',{getToken:async()=>id}))));
  const host=await anna.refresh();
  assert.equal(host.self.name,'안나');
  assert.equal(host.self.coins,57);
  assert.deepEqual(host.friends.map(f=>f.id),['bo']);
  await assert.rejects(anna.invite('kim'),{status:403});
  await anna.invite('bo');
  const invitation=(await bo.refresh()).invites[0];
  await assert.rejects(kim.respond(invitation.id,true),{status:409});
  await bo.respond(invitation.id,true);
  await anna.start();
  assert.equal(anna.getSnapshot().room.state.players.length,2);
  for (const [origin,status] of [['https://game.example',204],['https://outside.example',403]]) {
    const res = await fetch(base+'/connect',{method:'OPTIONS',headers:{origin}});
    assert.equal(res.status,status);
  }
  const response = await fetch(base+'/connect',{method:'POST',headers:{'Content-Type':'application/json','X-Yut-Connection':'unknown-client'},
    body:JSON.stringify({id:'anna',name:'안나'})});
  assert.equal(response.status,401);
});

test('host wallet retries a pending award with one durable key after an interrupted acknowledgment',async t=>{
  const dir = await mkdtemp(join(tmpdir(),'yut-credit-'));
  const file = join(dir,'wallet-test.json');
  const profiles=[{id:'a',name:'민수',pet:'maltese'},{id:'b',name:'수진',pet:'sloth'}];
  const wallet=new Map();
  let attempts=0;
  let count=0;
  const values=[.8,.1,.8,.8,.1,.8,.8,.8];
  const adapter={
    authenticate:async req=>profiles.find(u=>u.id===(req.headers.authorization||'').slice(7)),
    listFriends:async id=>profiles.filter(u=>u.id!==id),
    creditReward:async({key,amount})=>{
      attempts++;
      if (!wallet.has(key)) wallet.set(key,amount);
      if (attempts===1) throw new Error('Lost wallet response after commit');
    }
  };
  const opts={file,adapter,rng:()=>values[count++%values.length]};
  const {createService}=await import('../server/service.mjs');
  let service=await createService(opts);
  t.after(()=>rm(dir,{recursive:true,force:true}));
  const req=id=>({headers:{authorization:'Bearer '+id,'x-yut-connection':'wallet-'+id}});
  let serial=0;
  const get=async id=>(await service.handle('state',req(id))).snapshot;
  const command=async(id,action,params={})=>{
    const s=await get(id);
    return (await service.handle('command',req(id),{commandId:'c-'+(++serial),roomId:s.room?.id??null,
      revision:s.room?.state?.revision,action,...params})).snapshot;
  };
  for (const person of profiles) await service.handle('connect',req(person.id),{});
  await command('a','invite',{friendId:'b'});
  await command('b','respond',{inviteId:(await get('b')).invites[0].id,accept:true});
  await command('a','start');
  for(let i=0;i<80;i++){
    const room=(await get('a')).room;
    if(room.status==='finished') break;
    const state=room.state;
    const actor=state.players[state.turn].id;
    if(state.phase==='roll') await command(actor,'roll',{strength:actor==='a'?.35:1});
    else await command(actor,'move',{moveId:legalMoves(state)[0].id});
  }
  assert.equal((await get('a')).room.reward,'pending');
  assert.equal(wallet.size,1);
  service=await createService(opts);
  await Promise.all([service.retryAwards(),service.retryAwards()]);
  assert.equal((await get('a')).room.reward,'credited');
  assert.equal(attempts,2);
  assert.deepEqual([...wallet.values()],[100]);
});

const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const gate=()=>{let open;const pending=new Promise(resolve=>{open=resolve;});return {pending,open};};
async function until(check) {
  for(let n=0;n<100;n++){if(await check())return;await delay(5);}
  assert.fail('Timed out waiting for the expected presence change.');
}

test('a signed-out or misconfigured host client cannot create a standalone demo identity',async t=>{
  const {base,srv}=await listen({});
  t.after(()=>close(srv));
  const witness=track(t,await connect(base,'관찰자'));
  const missing=createNetwork({base,storage:disk(),getToken:async()=>null,fetchImpl:()=>assert.fail('A signed-out tab sent a request.')});
  t.after(()=>missing.disconnect());
  await assert.rejects(missing.connect({name:'로그아웃'}),{status:401});
  const wrong=createNetwork({base,storage:disk(),getToken:async()=>'signed.in.host.jwt'});
  t.after(()=>wrong.disconnect());
  await assert.rejects(wrong.connect({name:'운영 계정'}),{status:503});
  assert.deepEqual((await witness.refresh()).friends,[]);
});

test('disconnect during a delayed connect response closes that lease and never restarts polling',async t=>{
  const {base,srv}=await listen({});
  t.after(()=>close(srv));
  const witness=track(t,await connect(base,'관찰자'));
  const ready=gate(),unblock=gate();
  let polls=0;
  const client=createNetwork({base,storage:disk(),pollMs:5,fetchImpl:async(url,opts)=>{
    const response=await fetch(url,opts);
    if(url.endsWith('/connect')){ready.open();await unblock.pending;}
    if(url.endsWith('/state'))polls++;
    return response;
  }});
  const opening=client.connect({name:'늦게 응답한 탭'});
  await ready.pending;
  assert.equal((await witness.refresh()).friends[0].online,true);
  await client.disconnect();
  unblock.open();
  await opening;
  assert.equal((await witness.refresh()).friends[0].online,false);
  await delay(25);
  assert.equal(polls,0);
  assert.equal(client.getSnapshot().connected,false);

  const token=gate();
  const signedOut=createNetwork({base,storage:disk(),getToken:()=>token.pending,fetchImpl:()=>assert.fail('A canceled auth lookup sent a request.')});
  const slowAuth=signedOut.connect();
  await signedOut.disconnect();
  token.open('old.account.token');
  await slowAuth;
});

test('visible tabs own independent leases and pagehide/pageshow resume a game identity',async t=>{
  const {base,srv}=await listen({});
  t.after(()=>close(srv));
  const store=disk();
  const doc1=new EventTarget(),win1=new EventTarget(),doc2=new EventTarget(),win2=new EventTarget();
  doc1.hidden=doc2.hidden=false;
  const tab1=track(t,await connect(base,'동일 사용자',{storage:store,document:doc1,window:win1}));
  const tab2=track(t,await connect(base,'동일 사용자',{storage:store,document:doc2,window:win2}));
  const observer=track(t,await connect(base,'다른 사용자'));
  const userId=tab1.getSnapshot().self.id;
  assert.equal(tab2.getSnapshot().self.id,userId);
  const seen=async()=>(await observer.refresh()).friends.find(f=>f.id===userId)?.online;
  doc1.hidden=true;doc1.dispatchEvent(new Event('visibilitychange'));
  await delay(15);
  assert.equal(await seen(),true);
  win2.dispatchEvent(new Event('pagehide'));
  await until(async()=>!await seen());
  win2.dispatchEvent(new Event('pageshow'));
  await until(seen);
  assert.equal(tab2.getSnapshot().self.id,userId);
  await tab2.disconnect();
  await until(async()=>!await seen());
  doc1.hidden=false;doc1.dispatchEvent(new Event('visibilitychange'));
  await until(seen);
  await tab1.disconnect();
  doc1.dispatchEvent(new Event('visibilitychange'));
  win2.dispatchEvent(new Event('pageshow'));
  await delay(15);
  assert.equal(await seen(),false);
});
