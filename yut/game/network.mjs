/** Browser client. A signed-in host may supply {apiBase,getToken} via LingoPetYut. */
export function createNetwork(options = {}) {
  const config = globalThis.LingoPetYut || {};
  const base = (options.base || config.apiBase || '/api/yut').replace(/\/$/, '');
  const getToken = options.getToken || config.getToken;
  let storage = options.storage;
  if (storage === undefined) { try { storage = globalThis.localStorage; } catch {} }
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const doc = options.document ?? globalThis.document;
  const win = options.window ?? globalThis.window;
  const tokenKey = 'lingopet.yut.demo.' + base;
  const nonce = () => globalThis.crypto?.randomUUID?.() ||
    Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2,'0')).join('');
  const errorWith = (status, message) => Object.assign(new Error(message), {status});
  let guestToken = null;
  try { guestToken = storage?.getItem(tokenKey); } catch {}
  let session = null;
  let profile = {};
  let wanted = false;
  let pageHidden = false;
  let watching = false;
  let polling = null;
  let retryResume = null;
  let snapshot = {self:null, friends:[], invites:[], room:null, connected:false};
  const notify = next => { snapshot = next; options.onChange?.(next); };
  const live = s => wanted && session === s && !pageHidden && !doc?.hidden;

  async function request(s, endpoint, body, cleanupToken) {
    const closing = endpoint === 'disconnect';
    const token = closing ? cleanupToken : getToken ? await getToken() : guestToken;
    if (!closing && !live(s)) return null;
    if (getToken && (typeof token !== 'string' || !token.trim())) throw errorWith(401,'링고펫에 다시 로그인해 주세요.');
    const headers = {'X-Yut-Connection':s.id};
    if (getToken) headers['X-Yut-Mode'] = 'host';
    if (token) headers.Authorization = 'Bearer '+token;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (!closing) s.token = token;
    let response;
    try {
      response = await fetchImpl(base+'/'+endpoint,{
        method:body===undefined?'GET':'POST', headers,
        body:body===undefined?undefined:JSON.stringify(body), credentials:'same-origin',
        cache:'no-store', keepalive:closing
      });
    } catch { throw new Error('윷놀이 서버에 연결할 수 없어요. 인터넷 연결을 확인해 주세요.'); }
    const data = await response.json().catch(()=>({}));
    if (!response.ok) throw errorWith(response.status,data.error || '윷놀이 서버가 요청을 처리하지 못했어요.');
    if (!closing && getToken && data.snapshot?.mode !== 'host') throw errorWith(503,'링고펫 계정 서버 연결을 확인해 주세요.');
    return data;
  }

  // Closing a single lease cannot mark a second tab or a newer login offline.
  function closeLease(s, token = s?.token) {
    if (!s || !token) return Promise.resolve();
    return request(s,'disconnect',{},token).catch(()=>{});
  }
  async function sync(s, endpoint, body, retry = false) {
    const sequence = ++s.counter;
    let data;
    try { data = await request(s,endpoint,body); }
    catch (error) {
      if (!live(s)) return snapshot;
      if (!retry || error.status) throw error;
      data = await request(s,endpoint,body);
    }
    if (!data) return snapshot;
    if (!live(s)) {
      // The server may have received this heartbeat after our first disconnect.
      // Initial demo connections also receive their credential only in this reply.
      await closeLease(s,data.token || s.token);
      return snapshot;
    }
    if (data.token && !getToken) {
      guestToken = s.token = data.token;
      try { storage?.setItem(tokenKey,guestToken); } catch {}
    }
    const next=data.snapshot;
    if (next && (next.serial > s.serial || (next.serial===s.serial && sequence>=s.applied))) {
      s.serial = next.serial; s.applied = sequence;
      notify({...next,connected:true});
    }
    return snapshot;
  }
  function schedule(s) {
    clearTimeout(polling);
    if (!live(s)) return;
    polling = setTimeout(async()=>{
      if (!live(s)) return;
      try { await sync(s,'state'); }
      catch (error) {
        if (live(s) && snapshot.connected) { notify({...snapshot,connected:false}); options.onError?.(error); }
      } finally { if (live(s)) schedule(s); }
    },options.pollMs ?? 1200);
  }
  function dropLease() {
    clearTimeout(polling); clearTimeout(retryResume);
    const previous=session; session=null;
    if (snapshot.connected) notify({...snapshot,connected:false});
    return closeLease(previous);
  }
  async function openLease() {
    if (!wanted || pageHidden || doc?.hidden) return snapshot;
    const s=session ||= {id:nonce(),token:null,counter:0,applied:0,serial:-1,connecting:null};
    if (s.connecting) return s.connecting;
    const job=(async()=>{
      const result=await sync(s,'connect',{name:profile.name,pet:profile.pet});
      if (live(s)) schedule(s);
      return result;
    })();
    s.connecting=job;
    try { return await job; }
    catch(error) { if (live(s)) await dropLease(); throw error; }
    finally { s.connecting=null; }
  }
  function resume() {
    if (!wanted || session || pageHidden || doc?.hidden) return;
    openLease().catch(error=>{
      if (!wanted || session || pageHidden || doc?.hidden) return;
      options.onError?.(error);
      retryResume=setTimeout(resume,3000);
    });
  }
  function visibility() { if (doc?.hidden) void dropLease(); else resume(); }
  function hide() { pageHidden=true; void dropLease(); }
  function show() { pageHidden=false; resume(); }
  function watch(enable) {
    if (watching===enable) return;
    watching=enable;
    const method=enable?'addEventListener':'removeEventListener';
    doc?.[method]?.('visibilitychange',visibility);
    win?.[method]?.('pagehide',hide);
    win?.[method]?.('pageshow',show);
  }
  /* 실시간 알림(poke): 앱이 열어 둔 실시간 연결(window.LPPoke)로 "지금 확인해!"를 보내고 받음 — 초대·수락·시작·내 수가 상대 화면에 바로 뜸. 알림이 없거나 끊겨도 주기 확인이 그대로 일함 */
  const hubOf=()=>{ try { return globalThis.LPPoke || globalThis.parent?.LPPoke || null; } catch { return null; } };
  const UUID_RE=/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
  let offPoke=null, pokeAt=0;
  const peers=s=>{ const out=new Set(); try { const r=s && s.room ? {...s.room,view:undefined,state:undefined} : null; ((JSON.stringify({r,i:s && s.invites})||'').match(UUID_RE)||[]).forEach(x=>out.add(x.toLowerCase())); } catch {} return out; };
  const poke=(...sets)=>{ try { const to=new Set(); sets.forEach(x=>x.forEach(y=>to.add(y))); const h=hubOf(); if (h && to.size) h.send([...to].slice(0,8),'yut'); } catch {} };
  let pokeTimer=null;
  const onPoke=p=>{
    if (!wanted || !session || !live(session) || !p || p.g!=='yut' || doc?.hidden || pokeTimer) return;
    pokeTimer=setTimeout(()=>{      // 연달아 와도 마지막 것까지 한 번은 확인 (너무 자주는 150ms 간격)
      pokeTimer=null;
      const s=session; if (!wanted || !s || !live(s)) return;
      pokeAt=Date.now(); clearTimeout(polling);
      sync(s,'state').catch(()=>{}).finally(()=>{ if (live(s)) schedule(s); });
    },Math.max(0,150-(Date.now()-pokeAt)));
  };
  const listen=()=>{ if (offPoke) return; const h=hubOf(); if (h) offPoke=h.on(onPoke); };
  function command(action,values={}) {
    if (!session || !live(session)) return Promise.reject(errorWith(409,'먼저 윷놀이에 접속해 주세요.'));
    const body={action,...values,commandId:nonce(),roomId:snapshot.room?.id ?? null};
    if (action==='move' || action==='roll') body.revision=snapshot.room?.state?.revision;
    const before=peers(snapshot);
    return sync(session,'command',body,true).then(r=>{ poke(before,peers(snapshot),typeof values.friendId==='string'?new Set([values.friendId.toLowerCase()]):new Set()); return r; });
  }
  return {
    async connect(value={}) {
      profile={name:value.name,pet:value.pet};
      wanted=true; watch(true);
      listen();
      return openLease();
    },
    getSnapshot:()=>snapshot,
    refresh:()=>session && live(session)?sync(session,'state'):Promise.reject(errorWith(409,'먼저 윷놀이에 접속해 주세요.')),
    invite:friendId=>command('invite',{friendId}),
    respond:(inviteId,accept)=>command('respond',{inviteId,accept}),
    start:()=>command('start'),
    roll:strength=>command('roll',{strength}),
    move:moveId=>command('move',{moveId}),
    leave:()=>command('leave'),
    disconnect() {
      wanted=false; watch(false); pageHidden=false;
      try { offPoke?.(); } catch {} offPoke=null;
      return dropLease();
    }
  };
}
