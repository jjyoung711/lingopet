// LingoPet 275: 온라인 윷놀이 — Supabase (B)
//   · 상태 확인(폴링) = PostgREST 함수 yut_state (요청 수 무제한·무료) · 바뀐 게 없으면 지문만 돌아옴
//   · 명령(접속·초대·응답·시작·던지기·옮기기·나가기) = Edge Function 'yut'
//   · 화면이 가려지면 멈추고(접속 끊김 표시), 다시 보이면 이어서. 방에 있을 때만 빠르게(1.5초) 확인
const KEY = 'sb_publishable_IHh7-T02JcP-I2s1k5eP8w_FK9Oo_Zl';
export function createNetwork(options = {}) {
  const origin = String(options.base || '').replace(/\/(functions|rest).*$/, '').replace(/\/$/, '');
  const getToken = options.getToken;
  const slow = options.pollMs ?? 4000, fast = options.fastMs ?? 1500;
  const nonce = () => globalThis.crypto?.randomUUID?.() || Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
  const err = (status, message) => Object.assign(new Error(message), { status });
  let wanted = false, timer = null, known = null, seq = 0, applied = 0, profile = {}, connecting = null;
  let snapshot = { self: null, friends: [], invites: [], room: null, connected: false };
  const notify = next => { snapshot = next; options.onChange?.(next); };
  const visible = () => !(globalThis.document?.hidden);
  async function token() {
    const t = getToken ? await getToken() : null;
    if (typeof t !== 'string' || !t) throw err(401, '로그인이 필요해요.');
    return t;
  }
  async function post(url, body, keep) {
    const t = await token();
    let r;
    const headers = { apikey: KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' };
    if (url.includes('/functions/v1/')) headers['x-region'] = 'us-east-1';      // 294: 심판(Edge Function)을 데이터베이스가 있는 미국 동부에서 — 한 수마다 바다를 여러 번 건너지 않게
    try { r = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body || {}), cache: 'no-store', signal: AbortSignal.timeout?.(15000), keepalive: !!keep }); }
    catch { throw err(0, '인터넷 연결을 확인해 주세요.'); }
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw err(r.status, data.error || data.message || '잠시 뒤에 다시 해 주세요.');
    return data;
  }
  function apply(next, n) {
    if (!next || n < applied) return;
    applied = n;
    if (!next.connected) { notify({ ...snapshot, connected: false }); return; }
    notify(next);
  }
  async function poll() {
    const n = ++seq;
    const d = await post(origin + '/rest/v1/rpc/yut_state', { p_known: known });
    if (!wanted) return;
    if (d.h) known = d.h;
    if (d.snap) apply(d.snap, n);
    else if (d.connected === false) apply({ connected: false }, n);
  }
  function schedule() {
    clearTimeout(timer);
    if (!wanted || !visible()) return;
    timer = setTimeout(async () => {
      try { await poll(); }
      catch (e) { known = null; if (wanted && snapshot.connected) { notify({ ...snapshot, connected: false }); options.onError?.(e); } }      // 288: 다음 확인 때 전체를 받아 '연결됨'으로 돌아옴 (지문만 오면 영영 끊긴 채)
      finally { schedule(); }
    }, snapshot.room ? fast : slow);
  }
  async function open() {
    if (connecting) return connecting;
    connecting = (async () => {
      const n = ++seq;
      const d = await post(origin + '/functions/v1/yut', { action: 'connect', name: profile.name, pet: profile.pet });
      known = null; apply(d.snapshot, n); schedule();
      return snapshot;
    })();
    try { return await connecting; } finally { connecting = null; }
  }
  async function command(action, values = {}) {
    if (!wanted) throw err(409, '먼저 연결해 주세요.');
    const body = { action, ...values, commandId: nonce(), roomId: snapshot.room?.id ?? null };
    if (action === 'move' || action === 'roll' || action === 'nudge') body.revision = snapshot.room?.state?.revision;
    const n = ++seq;
    let d;
    try { d = await post(origin + '/functions/v1/yut', body); }
    catch (e) { if (e.status) throw e; d = await post(origin + '/functions/v1/yut', body); }      // 끊김이면 같은 번호로 한 번 더 (서버가 한 번만 적용)
    known = null; apply(d.snapshot, n); schedule();
    return snapshot;
  }
  function onVisibility() {
    if (!wanted) return;
    if (!visible()) { clearTimeout(timer); post(origin + '/rest/v1/rpc/yut_offline', {}, true).catch(() => {}); if (snapshot.connected) notify({ ...snapshot, connected: false }); }
    else open().catch(e => { options.onError?.(e); known = null; schedule(); });      // 288: 다시 접속이 실패해도 확인은 계속 (확인이 '접속됨'을 되살림)
  }
  return {
    async connect(value = {}) {
      profile = { name: value.name, pet: value.pet };
      if (!wanted) { wanted = true; globalThis.document?.addEventListener?.('visibilitychange', onVisibility); }
      return open();
    },
    getSnapshot: () => snapshot,
    refresh: () => poll(),
    invite: friendId => command('invite', { friendId }),
    respond: (inviteId, accept) => command('respond', { inviteId, accept }),
    start: () => command('start'),
    roll: strength => command('roll', { strength }),
    move: moveId => command('move', { moveId }),
    leave: () => command('leave'),
    nudge: () => command('nudge'),      // 288: 차례인 친구가 오래 안 오면 서버가 대신 한 번 둠
    resume: () => command('resume'),      // 297: 자동 두기에서 돌아옴
    async disconnect() {
      if (!wanted) return;
      wanted = false; clearTimeout(timer);
      globalThis.document?.removeEventListener?.('visibilitychange', onVisibility);
      await post(origin + '/rest/v1/rpc/yut_offline', {}, true).catch(() => {});
      notify({ ...snapshot, connected: false });
    },
  };
}
