  /* ═════════ 226단계: 구글 로그인 + 펫 기록을 서버(Supabase)에 저장 — 웹사이트판에서만 ═════════
     · 로그인: 메뉴 맨 위(또는 첫 화면) 'Sign in with Google' → 구글 → 다시 링고펫 (주소의 ?code=… 로 로그인 마침)
     · 기록: 이 기기 저장은 그대로 + 계정에 백업 (바뀌면 몇 초 뒤 · 앱을 내릴 때) → 다른 폰·컴퓨터에서 로그인하면 같은 펫
     · 처음 로그인: 계정에 펫이 없으면 지금 펫을 올림 · 이 기기에 펫이 없으면 계정 펫을 가져옴 · 서로 다른 펫이면 고르게 함
     · 서버 표 saves(user_id, data, rev, updated_at) — 자기 줄만 읽고 쓸 수 있음 (RLS) */
  const Cloud = (() => {
    const SB_URL = 'https://adswurfrdfyvkktdxgoo.supabase.co', SB_KEY = 'sb_publishable_IHh7-T02JcP-I2s1k5eP8w_FK9Oo_Zl';
    const on = () => !!window.__SITE && !window.__inClaude;
    const LS = {
      get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
      set: (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* 무시 */ } },
    };
    const G = '<svg class="g-ic" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.9 6.2C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 7l7.4 5.7c4.3-4 6.9-9.9 6.9-17.2z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C1 16.5 0 20.1 0 24s1 7.5 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.9l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg>';
    let started = false, sb = null, loading = null, user = null, timer = 0, pushing = null, again = false, lastPull = 0, watching = false, status = 'out', el = null;
    const subs = new Set();
    const tell = () => subs.forEach((f) => { try { f(status); } catch (e) { /* 무시 */ } });
    const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    function lib() {
      if (window.supabase && window.supabase.createClient) return Promise.resolve();
      if (!loading) loading = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'supabase.js'; s.async = true; s.onload = () => ok(); s.onerror = () => { loading = null; no(new Error('load')); }; document.head.appendChild(s); });
      return loading;
    }
    const timed = (u, o) => {      // 연결이 어중간하게 멈추면 20초(파일은 60초) 뒤 실패로 처리 — 저장·채팅이 끝없이 기다리지 않게
      if (o && o.signal) return fetch(u, o);
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), /\/storage\//.test(String(u && u.url || u)) ? 60000 : 20000);
      return fetch(u, Object.assign({}, o, { signal: ctl.signal })).finally(() => clearTimeout(t));
    };
    async function client() {
      await lib();
      if (!sb) sb = window.supabase.createClient(SB_URL, SB_KEY, { global: { fetch: timed }, auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce', storageKey: 'lp-auth' } });
      return sb;
    }
    const returning = () => /[?&]code=/.test(location.search) || /[?&#]error(_description)?=/.test(location.search + location.hash);
    const cleanUrl = () => { try { if (location.search) history.replaceState(history.state, '', location.pathname + location.hash); } catch (e) { /* 무시 */ } };
    const hasPet = (S) => !!(S && S.profile && S.dog);
    const stamp = (S) => (S && S.savedAt) || 0;
    /* 282단계: 이 기기가 마지막으로 계정과 맞춘 저장 시각(base). 앱은 켜기만 해도(1분마다·다시 열 때) 저장 시각이 새로 찍혀서
       '더 새로운 쪽'으로 고르면 오래된 폰 기록이 PC 기록을 덮어씀 → 계정이 base 이후에 바뀌었으면(다른 기기에서 저장) 계정 것을 가져오고,
       계정에 쓸 때도 base 이후에 다른 기기가 쓴 게 있으면 덮어쓰지 않음 */
    const baseKey = () => 'lp-cloud-base:' + (user ? user.id : '');
    const getBase = () => +(LS.get(baseKey()) || 0);
    const setBase = (t) => LS.set(baseKey(), t ? String(t) : null);
    /* 282단계(2): 두 기기가 동시에 켜져 있으면 '켜 두기만 한 기기'의 사소한 저장이 '실제로 공부한 기기'의 기록을 이기는 문제가 있었음
       → 계정이 base 이후에 바뀌었으면 '진행량'(모은 코인 + 쓴 코인 — 공부하거나 사야 늘고 켜 두기만 해서는 안 늚)이 많은 쪽을 남김
       decide: 'push' 계정이 그대로 → 이 기기 기록을 올림 · 'force' 이 기기 진행이 더 많음 → 계정을 덮어씀 · 'bring' 계정 기록을 가져옴 */
    const inGame = () => !!document.querySelector('dialog[open]');      // 282: 윷놀이 같은 게임 창이 열려 있으면 새로 고침(가져오기)을 미룸
    const prog = (S) => { const c = (S && S.coins) || {}; return (+c.earned || 0) + (+c.spent || 0); };
    function decide(R, L) {
      const b = getBase(), changed = b ? stamp(R) > b + 1000 : stamp(R) !== stamp(L);
      if (!changed) return 'push';
      if (prog(L) !== prog(R)) return prog(L) > prog(R) ? 'force' : 'bring';
      return b ? 'bring' : ((R.rev || 0) > (L.rev || 0) ? 'bring' : 'force');
    }
    async function start() {
      if (!on() || started) return;
      if (!(LS.get('lp-cloud') === '1' || returning())) return;
      started = true;
      try {
        const c = await client();
        const { data } = await c.auth.getSession();      // ?code= 가 있으면 여기서 로그인을 마침
        const back = returning(); cleanUrl();
        const ses = data && data.session;
        if (!ses) { LS.set('lp-cloud', null); status = 'out'; tell(); if (back) note('Could not sign in. Try again.'); return; }
        user = ses.user; LS.set('lp-cloud', '1'); status = 'in'; tell();
        c.auth.onAuthStateChange((ev, s) => { if (ev === 'SIGNED_OUT') { user = null; status = 'out'; LS.set('lp-cloud', null); tell(); } else if (s && s.user) user = s.user; });
        Pet.later(() => { first(back); });
      } catch (e) { console.warn('cloud', e); status = 'err'; tell(); }
    }
    async function pull() {
      const { data, error } = await sb.from('saves').select('data,rev,updated_at').eq('user_id', user.id).maybeSingle();
      if (error) throw error;
      return data;
    }
    async function push() {
      if (!user || !sb || Pet.gradTry) return false;      // 298단계: 연습(개발자) 모드의 복사본은 계정에 올리지 않음
      if (pushing) { again = true; return pushing; }
      pushing = (async () => {
        try {
          const d = Pet.snapshot(); if (!hasPet(d.S)) return false;
          const row = { user_id: user.id, data: d, rev: d.S.rev || 0, updated_at: new Date().toISOString() }, base = getBase();
          if (base) {      // base 이후에 다른 기기가 저장했으면 덮어쓰지 않음 (저장 시각은 모두 13자리 밀리초라 글자 비교 = 숫자 비교)
            const u = await sb.from('saves').update(row).eq('user_id', user.id).lte('data->S->>savedAt', String(base + 1000)).select('user_id');
            if (u.error) throw u.error;
            if (!u.data || !u.data.length) {      // base 이후에 다른 기기가 저장함
              const r = await pull(), R = r && r.data && r.data.S;
              if (hasPet(R)) {
                if (R.dog.id !== d.S.dog.id) return false;
                if (prog(d.S) <= prog(R)) { if (!document.hidden && !inGame()) bring(r.data); return false; }      // 다른 기기가 더 많이 함 → 가져오기
                const u2 = await sb.from('saves').update(row).eq('user_id', user.id).lte('data->S->>savedAt', String(stamp(R) + 1000)).select('user_id');      // 이 기기가 더 많이 함 → 덮어씀
                if (u2.error) throw u2.error;
                if (!u2.data || !u2.data.length) { again = true; return false; }      // 그사이 또 바뀜 → 잠시 뒤 다시
              } else { const { error } = await sb.from('saves').upsert(row); if (error) throw error; }
            }
          } else { const { error } = await sb.from('saves').upsert(row); if (error) throw error; }
          setBase(stamp(d.S));
          if (typeof Rank !== 'undefined') { const b = await sb.from('board').upsert(Object.assign({ user_id: user.id, updated_at: new Date().toISOString() }, Rank.mine())); if (b.error) console.warn('board', b.error); }      // 226단계: 명예의 전당
          LS.set('lp-cloud-at', String(Date.now())); status = 'in'; tell(); return true;
        } catch (e) { console.warn('cloud push', e); status = 'err'; tell(); return false; }
        finally { pushing = null; if (again) { again = false; schedule(2000); } }
      })();
      return pushing;
    }
    function schedule(ms) { clearTimeout(timer); timer = setTimeout(() => { push(); }, ms || 4000); }
    function watch() {
      if (watching) return; watching = true;
      Pet.on((type) => { if (user && type !== 'mode' && type !== 'coin-fx') schedule(); });
      document.addEventListener('visibilitychange', () => {
        if (!user) return;
        if (document.hidden) { clearTimeout(timer); push(); }
        else if (Date.now() - lastPull > 15000) recheck();
      });
      window.addEventListener('pagehide', () => { if (user) push(); });
    }
    async function bring(d) {      // 계정의 펫을 이 기기로
      try { if (d && d.S && Pet.S && Pet.S.dog && d.S.dog && d.S.dog.id === Pet.S.dog.id) Village.reconcile(Pet.S, d.S, Date.now()); } catch (e) { /* 무시 */ }      // 이 기기에서만 분양한 집은 가져온 저장본에 다시 더함
      setBase(stamp(d && d.S));
      const ok = await Pet.importData(d);
      if (ok) { window.__skipExitSave = true; location.reload(); }
      return ok;
    }
    async function first(back) {
      if (Pet.gradTry) return;      // 298단계: 연습 모드에서는 계정과 주고받지 않음
      let r; try { r = await pull(); lastPull = Date.now(); } catch (e) { console.warn('cloud pull', e); status = 'err'; tell(); return; }
      const L = Pet.S, R = r && r.data && r.data.S;
      if (!hasPet(R)) { if (hasPet(L)) await push(); watch(); if (back) note('Signed in. Your pet is saved.'); return; }
      if (!hasPet(L)) { await bring(r.data); return; }
      if (R.dog.id === L.dog.id) {
        const k = decide(R, L);
        if (k === 'bring') { await bring(r.data); return; }
        if (k === 'force') setBase(stamp(R));
        await push(); watch(); if (back) note('Signed in. Your pet is saved.'); return;
      }
      choose(r.data);      // 서로 다른 펫 → 고르기
    }
    async function recheck() {      // 다른 기기에서 저장했으면 가져옴 (같은 펫일 때만)
      if (Pet.gradTry) return;
      lastPull = Date.now();
      let r; try { r = await pull(); } catch (e) { return; }
      const L = Pet.S, R = r && r.data && r.data.S;
      if (!hasPet(R) || !hasPet(L) || R.dog.id !== L.dog.id) return;
      const k = decide(R, L);
      if (k === 'bring') { if (inGame()) { lastPull = 0; return; } await bring(r.data); }      // 게임 중이면 다음에 다시 확인
      else if (k === 'force') { setBase(stamp(R)); push(); }
    }
    /* 거래(분양·이사) 직전: 로그인했으면 다른 기기의 최신 저장을 먼저 가져옴 (가져오면 화면이 새로 고쳐짐) */
    async function fresh() { if (!user || !sb || Pet.gradTry) return false; await recheck(); return true; }
    /* ── 화면 ── */
    function close() { if (el) { el.remove(); el = null; } }
    function sheet(html) {
      close();
      el = document.createElement('div'); el.className = 'pm cl'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
      el.innerHTML = `<div class="pm-card"><button class="pm-x" type="button" aria-label="Close">×</button>${html}</div>`;
      el.addEventListener('click', (e) => { if (e.target === el) close(); });
      el.querySelector('.pm-x').addEventListener('click', () => { Sound.tap(); close(); });
      document.body.appendChild(el);
      return (s) => el.querySelector(s);
    }
    const when = (t) => { if (!t) return ''; const d = new Date(t), n = new Date(); return (d.toDateString() === n.toDateString() ? '' : (d.getMonth() + 1) + '/' + d.getDate() + ' ') + d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); };
    const petCard = (S, where, ic) => {
      const D = S.dog || {}, coins = (S.coins && S.coins.balance) || 0;
      return `<span class="cl-pic"><img src="icons/pets/${esc(D.breed)}-192.png" alt="" onerror="this.remove()"></span><b>${esc(D.name || 'Pet')}</b><span class="cl-coin">🪙 ${coins}</span><small>${ic} ${where}</small><small class="cl-when">${esc(when(S.savedAt))}</small>`;
    };
    const mobile = () => /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent || '');
    function choose(d) {
      const q = sheet(`<h3>Which pet?</h3><div class="cl-two">
        <button class="cl-pet" type="button" data-w="acc">${petCard(d.S, 'Account', '☁')}</button>
        <button class="cl-pet" type="button" data-w="dev">${petCard(Pet.S, mobile() ? 'This phone' : 'This computer', mobile() ? '📱' : '💻')}</button></div>`);
      el.querySelector('.pm-x').remove();      // 꼭 하나를 골라야 함
      q('[data-w="acc"]').addEventListener('click', async () => { Sound.tap(); q('.cl-two').classList.add('busy'); await bring(d); });
      q('[data-w="dev"]').addEventListener('click', async () => { Sound.tap(); q('.cl-two').classList.add('busy'); setBase(0); await push(); watch(); close(); note('Saved to your account.'); });
    }
    function note(t) {
      const n = document.createElement('div'); n.className = 'cl-note'; n.setAttribute('role', 'status'); n.innerHTML = `${G}<span>${esc(t)}</span>`;
      document.body.appendChild(n); setTimeout(() => n.classList.add('out'), 2600); setTimeout(() => n.remove(), 3100);
    }
    async function signIn() {
      try {
        const c = await client();
        const { error } = await c.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } } });
        if (error) throw error;
      } catch (e) { console.warn('cloud sign in', e); note('Could not open Google. Try again.'); }
    }
    async function signOut() {
      try { await push(); } catch (e) { /* 무시 */ }
      try { if (sb) await sb.auth.signOut(); } catch (e) { /* 무시 */ }
      user = null; status = 'out'; LS.set('lp-cloud', null); tell();
    }
    function ago() {
      const t = +(LS.get('lp-cloud-at') || 0); if (!t) return '';
      const m = Math.round((Date.now() - t) / 60000);
      return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' days ago';
    }
    function tap() {      // 메뉴의 계정 줄
      if (!user) { signIn(); return; }
      const mail = user.email || '', a = ago();
      const q = sheet(`<div class="cl-me">${G}<b>${esc(mail)}</b>${a ? `<small>☁ Saved · ${esc(a)}</small>` : ''}</div>
        <button class="pm-sec cl-out" type="button">Sign out</button>`);
      q('.cl-out').addEventListener('click', async () => { Sound.tap(); q('.cl-out').disabled = true; await signOut(); close(); note('Signed out. Your pet stays on this phone.'); });
    }
    async function top(n) {      // 명예의 전당: 누적 XP 순 (로그인 안 해도 볼 수 있음)
      const c = await client();
      const { data, error } = await c.from('board').select('user_id,nick,xp,pet,room,album,grads').order('xp', { ascending: false }).order('updated_at', { ascending: true }).limit(n || 50);
      if (error) throw error; return data || [];
    }
    async function rankOf(xp) {
      const c = await client();
      const { count, error } = await c.from('board').select('user_id', { count: 'exact', head: true }).gt('xp', xp);
      if (error) throw error; return (count || 0) + 1;
    }
    /* 226단계: 친구 · 외출 */
    const rpc = async (fn, args) => { const c = await client(); const { data, error } = await c.rpc(fn, args); if (error) throw error; return data; };
    async function friends() {
      if (!user) return [];
      const c = await client(); const { data, error } = await c.from('friends').select('a,b,status'); if (error) throw error;
      return (data || []).map((f) => ({ other: f.a === user.id ? f.b : f.a, status: f.status, dir: f.a === user.id ? 'out' : 'in' }));
    }
    async function boardOf(ids) {
      if (!ids || !ids.length) return [];
      const c = await client(); const { data, error } = await c.from('board').select('user_id,nick,xp,pet,room,album,grads').in('user_id', ids); if (error) throw error;
      return data || [];
    }
    async function guests() {      // 지금 내 방에 놀러 와 있는 친구 펫
      if (!user) return [];
      const c = await client(); const { data, error } = await c.from('outings').select('id,owner,owner_nick,pet,ends_at,pets').eq('host', user.id).eq('status', 'out').gt('ends_at', new Date().toISOString());
      if (error) throw error; return data || [];
    }
    async function myOuting() {      // 서버가 알고 있는 지금 내 펫의 외출 (보내기 대답만 끊겼을 때 이어 주기)
      const c = await client(); const { data, error } = await c.from('outings').select('id,host,ends_at').eq('owner', user.id).eq('status', 'out').gt('ends_at', new Date().toISOString()).maybeSingle();
      if (error) throw error; return data;
    }
    async function outingPets(id) {      // 295단계: 내 펫이 놀러 가 있는 동안 친구가 쓰다듬은 수
      if (!user || !id) return null;
      const c = await client(); const { data, error } = await c.from('outings').select('pets,status').eq('id', id).maybeSingle(); if (error) throw error;
      return data ? data.pets || 0 : null;
    }
    async function visits() {      // 259단계: 최근 2주 동안 내 방에 놀러 온(또는 와 있는) 친구 펫 구간 → 내 펫 애정도 20% 느리게
      if (!user) return [];
      const c = await client(); const since = new Date(Date.now() - 14 * 864e5).toISOString();
      const { data, error } = await c.from('outings').select('id,started_at,ends_at').eq('host', user.id).gt('ends_at', since).order('started_at', { ascending: true }).limit(60);
      if (error) throw error; return (data || []).map((o) => ({ id: o.id, from: Date.parse(o.started_at), to: Date.parse(o.ends_at) })).filter((o) => o.to > o.from);
    }
    /* 229단계: Reset all — 계정에 저장된 펫도 비움 (안 비우면 새로고침 때 계정의 옛 펫을 다시 가져옴). 로그인은 그대로 */
    async function wipe() {
      if (!user) return false;
      try {
        const c = await client(); clearTimeout(timer);
        const { error } = await c.from('saves').upsert({ user_id: user.id, data: { S: null, reset: Date.now() }, rev: 0, updated_at: new Date().toISOString() });
        if (error) throw error;
        try { if (typeof Rank !== 'undefined') await c.from('board').upsert(Object.assign({ user_id: user.id, updated_at: new Date().toISOString() }, Rank.mine())); } catch (e) { /* 무시 */ }
        return true;
      } catch (e) { console.warn('cloud wipe', e); return false; }
    }
    const label = () => (user ? (user.email || 'Google account') : 'Sign in with Google');
    let fakeTok = '';      // 검사 전용: fake(사용자, 임시 토큰)으로만 채워짐 (밭 서버 호출 확인용, 서버가 어차피 토큰을 검증함)
    window.__cloud = { get user() { return user; }, get status() { return status; }, push, pull: () => (user ? pull() : null), fake: (u, tok) => { user = u; fakeTok = u && tok ? String(tok) : ''; status = u ? 'in' : 'out'; tell(); } };      // 확인용 (fake = 늦게 온 로그인 확인 흉내)
    return { on, start, signIn, signOut, tap, label, G, push, wipe, top, rankOf, friends, boardOf, guests, visits, outingPets, myOuting, fresh,
      request: (id) => rpc('request_friend', { target: id }), answer: (id, ok) => rpc('answer_friend', { other: id, ok: !!ok }), unfriend: (id) => rpc('unfriend', { other: id }),
      sendPet: (host, pet, minutes, nick) => rpc('send_pet', { host_id: host, pet_info: pet, minutes, nick }),
      patPet: (host) => rpc('pat_pet', { host_id: host }), takePats: () => rpc('take_pats', {}),      // 298단계: 친구 펫 쓰다듬기 (+5 · 하루 4번) · 내 펫이 받은 쓰다듬기 가져오기
      petGuest: (id) => rpc('pet_guest', { outing_id: id }), guestCount: (host) => rpc('guest_count', { host_id: host }), roomGuests: (host) => rpc('room_guests', { host_id: host }),      // 262단계: 그 방에 놀러 와 있는 친구 펫 (누가 구경해도 보임)
           // 260단계: 그 방에 와 있는 친구 펫 수 (방 하나에 주인 펫 포함 3마리까지)
      endOuting: (id) => rpc('end_outing', { outing_id: id }), get user() { return user; },
      /* 305단계: 친구 1:1 채팅 (서버 함수가 친구 관계·대화방 참여를 확인) · 사진·음성은 비공개 저장소 'chat' */
      chat: {
        open: (friend) => rpc('chat_open', { p_friend: friend }), list: () => rpc('chat_list', {}), unread: () => rpc('chat_unread', {}),
        fetch: (room, before, limit) => rpc('chat_fetch', { p_room: room, p_before: before || null, p_limit: limit || 30 }),
        sync: (room, after, since) => rpc('chat_sync', { p_room: room, p_after: after || 0, p_since: since || null }),
        send: (room, cid, kind, body, meta, reply) => rpc('chat_send', { p_room: room, p_client: cid, p_kind: kind, p_body: body || '', p_meta: meta || null, p_reply: reply || null }),
        react: (msg, emoji) => rpc('chat_react', { p_msg: msg, p_emoji: emoji }), read: (room, upto) => rpc('chat_read', { p_room: room, p_upto: upto }), bell: (room, on) => rpc('chat_bell', { p_room: room, p_on: !!on }),
        pushLink: (endpoint, on) => rpc('chat_push_link', { p_endpoint: endpoint, p_on: on !== false }),
        /* 306단계: 단톡방(최대 6명) */ rooms: () => rpc('chat_rooms', {}), count: () => rpc('chat_count', {}), groupCreate: (members, name) => rpc('chat_group_create', { p_members: members, p_name: name || '' }),
        groupInvite: (room, members) => rpc('chat_group_invite', { p_room: room, p_members: members }), groupLeave: (room) => rpc('chat_group_leave', { p_room: room }),
        async upload(path, blob, type) { const c = await client(); const { error } = await c.storage.from('chat').upload(path, blob, { contentType: type || blob.type || 'application/octet-stream', upsert: false, cacheControl: '31536000' }); if (error && !/exist|duplicate/i.test(String(error.message || error.error || ''))) throw error; return path; },      // 다시 올리면 '이미 있음' → 그대로 씀
        async fileUrl(path) { const c = await client(); const { data, error } = await c.storage.from('chat').createSignedUrl(path, 3600); if (error || !data) throw error || new Error('url'); return data.signedUrl; },
        async channel(name, opts) { const c = await client(); return c.channel(name, opts); }, async dropChannel(ch) { try { const c = await client(); await c.removeChannel(ch); } catch (e) { /* 무시 */ } },
        me: () => (user ? user.id : ''),
      },
      /* 293단계: 한글 우박 실시간 (Realtime Broadcast · Presence) */ async channel(name, opts) { const c = await client(); return c.channel(name, opts); }, async dropChannel(ch) { try { const c = await client(); await c.removeChannel(ch); } catch (e) { /* 무시 */ } },
      /* 감자밭: 서버 함수 호출에 필요한 것 (로그인했을 때만 uid가 있음) — 서버가 계정·시각·시세·행동 번호를 확인함 */
      farm: {
        uid: () => (user && !Pet.gradTry ? user.id : ''),
        url: SB_URL + '/functions/v1/farm', key: SB_KEY,
        async token() { if (fakeTok) return fakeTok; try { const c = await client(); const { data } = await c.auth.getSession(); return data && data.session ? data.session.access_token : ''; } catch (e) { return ''; } },
        flush: () => push(),
      },
      onChange(f) { subs.add(f); return () => subs.delete(f); } };
  })();
