/* One free club machine bonus per account day. The reel animation is independent. */
(function(host){
  'use strict';
  const AMOUNT=10, memory=new Map();
  const owns=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
  let opening;
  const clockZone=()=>Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  function dateKey(ms,zone){
    const parts=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(ms);
    const values=Object.fromEntries(parts.map(p=>[p.type,p.value]));
    return values.year+'-'+values.month+'-'+values.day;
  }
  function open(){
    if(!host.indexedDB)return Promise.resolve(null);
    if(!opening)opening=new Promise(resolve=>{
      let request;
      try{request=host.indexedDB.open('lingopet-club-bonus-v1',1);}catch{resolve(null);return;}
      request.onupgradeneeded=()=>request.result.createObjectStore('wallets');
      request.onsuccess=()=>{const db=request.result;db.onversionchange=()=>{db.close();opening=undefined;};resolve(db);};
      request.onerror=()=>resolve(null);
    });
    return opening;
  }
  function dbOp(db,account,claim,step){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('wallets',claim?'readwrite':'readonly'),store=tx.objectStore('wallets');
      const query=store.get(account);let result;
      query.onsuccess=()=>{
        try{const change=step(query.result,true);result=change.report;
          if(change.changed)store.put(change.next,account);
        }catch(e){tx.abort();reject(e);}
      };
      tx.oncomplete=()=>resolve(result);
      tx.onabort=()=>reject(tx.error || Error('Local club wallet transaction was interrupted'));
    });
  }
  function demo(account='local-demo',options={}){
    if(typeof account!=='string'||!account.length)throw TypeError('A stable account key is required');
    const run=async claim=>{
      const now=options.now?options.now():Date.now();
      function step(old,durable){
        const next=old || {zone:options.zone || clockZone(),days:{}};
        const day=dateKey(now,next.zone),awarded=claim && !owns(next.days,day);
        if(awarded)next.days[day]=now;
        const receipts=Object.entries(next.days).map(([day,t])=>({day,t})).sort((a,b)=>a.t-b.t);
        return {changed:awarded,next,report:{uid:account,day,awarded,amount:awarded?AMOUNT:0,balance:receipts.length*AMOUNT,receipts,durable}};
      }
      const db=await open();
      if(db)return dbOp(db,account,claim,step);
      const storageKey='lingopet-club-v1/'+account;
      if(host.navigator?.locks){
        return host.navigator.locks.request(storageKey,async()=>{
          let serialized;
          try{serialized=host.localStorage.getItem(storageKey);}catch{const c=step(memory.get(account),false);if(c.changed)memory.set(account,c.next);return c.report;}
          const c=step(serialized?JSON.parse(serialized):null,true);
          if(c.changed)host.localStorage.setItem(storageKey,JSON.stringify(c.next));
          return c.report;
        });
      }
      const c=step(memory.get(account),false);if(c.changed)memory.set(account,c.next);return c.report;
    };
    return {claim:()=>run(true),read:()=>run(false)};
  }

  /* Replay authoritative receipts into a version-3 Pet save, including receipts missed offline.
     The save owns both the applied markers and all monetary effects. */
  function project(S,report,core){
    const uid=String(report.uid||'');
    if(!uid || !Array.isArray(report.receipts) || !S.coins)throw TypeError('Invalid club wallet report');
    const receipts=report.receipts.map(r=>{
      if(!/^\d{4}-\d{2}-\d{2}$/.test(r.day)||!Number.isSafeInteger(r.t)||r.t<0)throw TypeError('Invalid club receipt');
      return r;
    }).sort((a,b)=>a.t-b.t);
    const key='u:'+uid,prior=S.clubDaily?.[key] || {};
    let count=0;
    for(const r of receipts){
      if(owns(prior,r.day))continue;
      S.days=S.days||{};S.ledger=S.ledger||[];
      const daily=S.days[r.day]||(S.days[r.day]={ms:0,done:0,right:0,wrong:0,slow:0});
      if(daily.earn==null){const old=core.dayView(S,r.day);daily.earn=old.earn;daily.lost=old.lost;}
      daily.earn+=AMOUNT;
      S.coins.balance+=AMOUNT;S.coins.earned=(S.coins.earned||0)+AMOUNT;
      S.ledger.push({t:r.t,d:AMOUNT,w:'Club daily bonus'});
      prior[r.day]=r.t;count++;
    }
    if(count){
      (S.clubDaily||(S.clubDaily={}))[key]=prior;
      S.ledger.sort((a,b)=>b.t-a.t);S.ledger.length=Math.min(200,S.ledger.length);
    }
    return count*AMOUNT;
  }
  function requestId(){
    if(host.crypto.randomUUID)return host.crypto.randomUUID();
    const bytes=host.crypto.getRandomValues(new Uint8Array(16));bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;
    const h=Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('');
    return [h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join('-');
  }
  function live(Pet,Cloud){
    const uid=Cloud.user?.id;
    if(!uid||Pet.gradTry)throw Error('No signed-in LingoPet account');
    async function run(claim,id){
      if(Cloud.user?.id!==uid)throw Error('LingoPet account changed');
      const report=await Cloud.clubDaily(claim,Pet.S.clock?.tz || clockZone(),claim?(id||requestId()):null,uid);
      if(report.uid!==uid||Cloud.user?.id!==uid)throw Error('LingoPet account changed');
      const balance=Pet.clubWalletSync(report);
      return {awarded:!!report.awarded,amount:report.awarded?AMOUNT:0,balance,day:report.day,durable:true};
    }
    return {read:()=>run(false),claim:id=>run(true,id)};
  }
  function guest(Pet,accountKey){
    const id='local:'+accountKey,local=demo(id,{zone:Pet.S.clock?.tz || clockZone()});
    async function run(claim){
      const report=await (claim?local.claim():local.read());
      if(!report.durable)throw Error('Persistent guest wallet is unavailable');
      const balance=Pet.clubWalletSync(report);
      return {...report,balance};
    }
    return {read:()=>run(false),claim:()=>run(true)};
  }
  const api={demo,project,live,guest};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  host.LingoPetClubReward=api;
})(typeof window!=='undefined'?window:globalThis);
