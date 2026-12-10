// 링고카드 친구 대전 연결 — 오목(omok/game/net.mjs)과 같은 방식, 링고카드 전용 함수·방 (2~4인)
//   · 확인(폴링) = PostgREST 함수 lingocard_state (무료) · 바뀐 게 없으면 지문만 · 명령 = Edge Function 'lingocard'
//   · 화면이 가려지면 확인을 멈추고, 다시 보이면 이어서 (접속 끊김 표시는 윷놀이 쪽이 맡음)
const KEY = 'sb_publishable_IHh7-T02JcP-I2s1k5eP8w_FK9Oo_Zl';
export function createNetwork(options = {}) {
  const origin = String(options.base || '').replace(/\/(functions|rest).*$/, '').replace(/\/$/, '');
  const getToken = options.getToken;
  const slow = options.pollMs ?? 4000, fast = options.fastMs ?? 1200;
  const nonce = () => globalThis.crypto?.randomUUID?.() || Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
  const err = (status, message) => Object.assign(new Error(message), { status });
  let wanted = false, timer = null, known = null, seq = 0, applied = 0, profile = {}, connecting = null;
  let snapshot = { self: null, friends: [], invites: [], room: null, connected: false };
  const notify = (next) => { snapshot = next; options.onChange?.(next); };
  const visible = () => !(globalThis.document?.hidden);
  async function post(url, body) {
    const t = getToken ? await getToken() : null;
    if (typeof t !== 'string' || !t) throw err(401, '로그인이 필요해요.');
    const headers = { apikey: KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' };
    if (url.includes('/functions/v1/')) headers['x-region'] = 'us-east-1';
    let r;
    try { r = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body || {}), cache: 'no-store' }); } catch { throw err(0, '인터넷 연결을 확인해 주세요.'); }
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw err(r.status, data.error || data.message || '잠시 뒤에 다시 해 주세요.');
    return data;
  }
  function apply(next, n) {
    if (!next || n < applied) return;
    applied = n;
    notify(next.connected ? next : { ...snapshot, connected: false });
  }
  async function poll() {
    const n = ++seq;
    const d = await post(origin + '/rest/v1/rpc/lingocard_state', { p_known: known });
    if (!wanted) return;
    options.onOk?.();
    if (d.h) known = d.h;
    if (d.snap) apply(d.snap, n);
    else if (d.connected === false) apply({ connected: false }, n);
  }
  const quick = () => options.quick ? options.quick(snapshot) : !!snapshot.room;
  function schedule() {
    clearTimeout(timer);
    if (!wanted || !visible()) return;
    timer = setTimeout(async () => {
      try { await poll(); } catch (e) { known = null; options.onError?.(e); } finally { schedule(); }
    }, quick() ? fast : slow);
  }
  async function open() {
    if (connecting) return connecting;
    connecting = (async () => {
      const n = ++seq;
      const d = await post(origin + '/functions/v1/lingocard', { action: 'connect', name: profile.name, pet: profile.pet });
      known = null; apply(d.snapshot, n); schedule();
      return snapshot;
    })();
    try { return await connecting; } finally { connecting = null; }
  }
  async function command(action, values = {}) {
    if (!wanted) throw err(409, '먼저 연결해 주세요.');
    const body = { action, roomId: snapshot.room?.id ?? null, rev: snapshot.room?.rev ?? null, ...values, commandId: nonce() };
    const n = ++seq;
    let d;
    try { d = await post(origin + '/functions/v1/lingocard', body); }
    catch (e) { if (e.status) throw e; d = await post(origin + '/functions/v1/lingocard', body); }      // 끊김이면 같은 번호로 한 번 더 (서버가 한 번만 적용)
    known = null; apply(d.snapshot, n); schedule();
    return snapshot;
  }
  function onVisibility() {
    if (!wanted) return;
    if (!visible()) clearTimeout(timer);
    else { known = null; poll().catch(() => {}).finally(schedule); }
  }
  return {
    async connect(value = {}) {
      profile = { name: value.name, pet: value.pet };
      if (!wanted) { wanted = true; globalThis.document?.addEventListener?.('visibilitychange', onVisibility); }
      return open();
    },
    getSnapshot: () => snapshot,
    refresh: () => { known = null; return poll(); },
    invite: (friendId) => command('invite', { friendId }),
    respond: (inviteId, accept) => command('respond', { inviteId, accept }),
    cancel: (friendId) => command('cancel', { friendId }),
    start: () => command('start'),
    act: (kind, hand, shelf, turn) => command('act', { kind, hand: Array.isArray(hand) ? hand : hand ? [hand] : [], shelf, turn }),      // kind = take · meld · tidy
    nudge: (turn) => command('nudge', { turn }),
    again: () => command('again'),
    leave: () => command('leave'),
    disconnect() { wanted = false; clearTimeout(timer); globalThis.document?.removeEventListener?.('visibilitychange', onVisibility); },
  };
}
