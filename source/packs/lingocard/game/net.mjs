// 링고카드 친구 대전 연결 — 오목(omok/game/net.mjs)과 같은 방식, 링고카드 전용 함수·방 (2~4인)
//   · 확인(폴링) = PostgREST 함수 lingocard_state (무료) · 바뀐 게 없으면 지문만 · 명령 = Edge Function 'lingocard'
//   · 화면이 가려지면 확인을 멈추고, 다시 보이면 이어서 (접속 끊김 표시는 윷놀이 쪽이 맡음)
const KEY = 'sb_publishable_IHh7-T02JcP-I2s1k5eP8w_FK9Oo_Zl';
export function createNetwork(options = {}) {
  const origin = String(options.base || '').replace(/\/(functions|rest).*$/, '').replace(/\/$/, '');
  const getToken = options.getToken;
  const slow = options.pollMs ?? 4000, fast = options.fastMs ?? 1200;
  const ver = Number(options.rules) > 0 ? { rules: Number(options.rules) } : {};      // 화면이 아는 규칙 버전 — 새 화면만 보냄 (없으면 서버가 "다시 열어 주세요"라고 알려 줌 · 옛 화면이 새 판을 받지 않게)
  const nonce = () => globalThis.crypto?.randomUUID?.() || Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
  const err = (status, message) => Object.assign(new Error(message), { status });
  let wanted = false, timer = null, known = null, seq = 0, applied = 0, profile = {}, connecting = null;
  let skew = 0, skewNet = Infinity;      // 서버 시계 − 내 시계. 명령의 답에 실려 오는 now(보낸 때)·took(처리한 시간)으로 잼 — 오가는 데 가장 덜 걸린 답을 믿음 (오차 = 그 시간의 절반 이하)
  let snapshot = { self: null, friends: [], invites: [], room: null, connected: false };
  const notify = (next) => { snapshot = next; options.onChange?.(next); };
  const visible = () => !(globalThis.document?.hidden);

  /* 실시간 알림(poke): 앱이 열어 둔 실시간 연결(window.LPPoke)로 "지금 확인해!"를 보내고 받음 — 초대·수락·시작·내 수가 상대 화면에 바로 뜸. 알림이 없거나 끊겨도 아래의 주기 확인이 그대로 일함 */
  const GAME = 'lingocard';
  const hubOf = () => { try { return globalThis.LPPoke || globalThis.parent?.LPPoke || null; } catch { return null; } };
  const UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
  let offPoke = null, pokeAt = 0;
  const peers = (s) => { const out = new Set(); try { const r = s && s.room ? { ...s.room, view: undefined, state: undefined } : null; ((JSON.stringify({ r, i: s && s.invites }) || '').match(UUID_RE) || []).forEach((x) => out.add(x.toLowerCase())); } catch { /* 무시 */ } return out; };
  const poke = (...sets) => { try { const to = new Set(); sets.forEach((x) => x.forEach((y) => to.add(y))); const h = hubOf(); if (h && to.size) h.send([...to].slice(0, 8), GAME); } catch { /* 무시 */ } };
  let pokeTimer = null;
  const onPoke = (p) => { if (!wanted || !p || p.g !== GAME || !visible() || pokeTimer) return; pokeTimer = setTimeout(() => { pokeTimer = null; if (!wanted) return; pokeAt = Date.now(); clearTimeout(timer); poll().catch(() => {}).finally(schedule); }, Math.max(0, 150 - (Date.now() - pokeAt))); };      // 연달아 와도 마지막 것까지 한 번은 확인 (너무 자주는 150ms 간격)
  const listen = () => { if (offPoke) return; const h = hubOf(); if (h) offPoke = h.on(onPoke); };
  async function post(url, body) {
    const t = getToken ? await getToken() : null;
    if (typeof t !== 'string' || !t) throw err(401, '로그인이 필요해요.');
    const headers = { apikey: KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' };
    if (url.includes('/functions/v1/')) headers['x-region'] = 'us-east-1';
    let r; const t0 = Date.now();
    try { r = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body || {}), cache: 'no-store', signal: AbortSignal.timeout?.(15000) }); } catch { throw err(0, '인터넷 연결을 확인해 주세요.'); }
    const data = await r.json().catch(() => ({}));
    if (typeof data.now === 'number') { const t1 = Date.now(), took = Math.max(0, Math.min(Number(data.took) || 0, t1 - t0)), way = t1 - t0 - took; if (way <= skewNet) { skewNet = way; skew = data.now - took / 2 - (t0 + t1) / 2; } }
    if (!r.ok) throw err(r.status, data.error || data.message || '잠시 뒤에 다시 해 주세요.');
    return data;
  }
  /* 늦게 도착한 옛 상태로 화면을 되돌리지 않기: 같은 방이면 방의 rev(바뀔 때마다 서버가 올림)로 순서를 정하고, 아니면 보낸 순서로.
     (행동 → 2장 중 1장처럼 명령을 잇달아 보낼 때, 사이에 보낸 확인이 서버에서 명령보다 먼저 처리되면 옛 상태를 들고 나중에 도착함) */
  function apply(next, n) {
    if (!next) return;
    const cur = snapshot.room, got = next.room, have = Number(cur?.rev), came = Number(got?.rev);
    const byRev = !!cur && !!got && got.id === cur.id && Number.isFinite(have) && Number.isFinite(came) && have !== came;
    if (byRev ? came < have : n < applied) return;
    applied = Math.max(applied, n);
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
      const d = await post(origin + '/functions/v1/lingocard', { action: 'connect', name: profile.name, pet: profile.pet, ...ver });
      known = null; apply(d.snapshot, n); schedule();
      return snapshot;
    })();
    try { return await connecting; } finally { connecting = null; }
  }
  async function command(action, values = {}) {
    if (!wanted) throw err(409, '먼저 연결해 주세요.');
    const before = peers(snapshot);
    const body = { action, roomId: snapshot.room?.id ?? null, rev: snapshot.room?.rev ?? null, ...ver, ...values, commandId: nonce() };
    const n = ++seq;
    let d;
    try { d = await post(origin + '/functions/v1/lingocard', body); }
    catch (e) { if (e.status) throw e; d = await post(origin + '/functions/v1/lingocard', body); }      // 끊김이면 같은 번호로 한 번 더 (서버가 한 번만 적용)
    known = null; apply(d.snapshot, n); schedule();
    poke(before, peers(d.snapshot), typeof values.friendId === 'string' ? new Set([values.friendId.toLowerCase()]) : new Set());      // 상대 화면이 바로 새로 확인하게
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
      listen();
      return open();
    },
    getSnapshot: () => snapshot,
    serverNow: () => Date.now() + skew,      // 서버 시계로 지금 (마감 view.due 까지 남은 시간 = due − serverNow)
    refresh: () => { known = null; return poll(); },
    invite: (friendId) => command('invite', { friendId }),
    respond: (inviteId, accept) => command('respond', { inviteId, accept }),
    cancel: (friendId) => command('cancel', { friendId }),
    start: () => command('start'),
    act: (kind, hand, shelf, turn, step) => command('act', { kind, hand: Array.isArray(hand) ? hand : hand ? [hand] : [], shelf, turn, step }),      // kind = take · meld · tidy · step = 화면이 본 사건 번호(view.seq)
    mull: (hand) => command('mull', { hand: Array.isArray(hand) ? hand : [] }),      // 시작 교체: 바꿀 손패 (빈 배열 = 그대로)
    draw: (pick, turn, step) => command('draw', { pick, turn, step }),      // 2장 중 1장 고르기
    nudge: (turn, step) => command('nudge', { turn, step }),
    again: () => command('again'),
    leave: () => command('leave'),
    disconnect() { wanted = false; clearTimeout(timer); try { offPoke?.(); } catch { /* 무시 */ } offPoke = null; globalThis.document?.removeEventListener?.('visibilitychange', onVisibility); },
  };
}
