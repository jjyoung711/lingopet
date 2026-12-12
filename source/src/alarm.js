  /* ═════════ 273단계: 펫 돌봄 알림 (웹 푸시 · 무료) — 모든 동물 같음 ═════════
     · 설정의 Pet Alarm을 켜면 알림 허락 → 이 기기를 서버(Supabase 함수 'push')에 등록
     · 앱을 떠날 때: ① 밥·물·청결 가운데 하나라도 60% 아래가 되는 시각 ② 애정도가 50 이하가 되는 시각을 계산해 서버에 맡김
       (아침 9시~밤 9시 안으로 맞춤 · 이미 아래로 떠나면 1시간 뒤). 서버는 10분마다 확인해서 그 시각에 보냄 (①을 보낸 뒤 ②를 이어서)
     · 다시 들어오면 맡긴 시각을 지움 → 한 번 떠날 때 알림은 최대 두 번 (둘이 30분 안이면 애정도 하나만)
     · 처음 몇 번은 펫 방에서 '🔔 Pet Alarm ✓ ✕' 카드로 켜기를 물어봄 (3일 간격 · 3번까지)
     · 아이폰·아이패드: 홈 화면에 추가한 앱에서만 됨 → 아니면 켤 때 설치 안내를 띄움 */
  const PetAlarm = (() => {
    const URL_ = 'https://adswurfrdfyvkktdxgoo.supabase.co/functions/v1/push', KEY = 'sb_publishable_IHh7-T02JcP-I2s1k5eP8w_FK9Oo_Zl';
    const VAPID = 'BFx_p1AEz2aybPQnpjumArxIcpyHOQukSBkFKVZk-75Hwx_QdjKnxR-1K6FK-zCAcOkuvayUcJuDNwKFPj9V_c4';      // 공개키 (비밀키는 서버에만)
    const TH = 60, AFF = 51, FROM = 9, TO = 21, LATER = 60 * 60000, GAP = 30 * 60000;      // 밥·물·청결은 60% 아래(59 이하) · 애정도는 50 이하
    const ICONS = ['british', 'chihuahua', 'djungarian', 'giraffe', 'golden', 'greyhound', 'hamster', 'jrt', 'korshort', 'lop', 'maltese', 'minirex', 'pom', 'ragdoll', 'shihtzu', 'siamese', 'sloth', 'yorkie', ['white', 'poodle'].join('_')];      // 흰 푸들 이름은 팩 등록기가 따로 찾으므로 글자 그대로 쓰지 않음
    const MSG = { food: 'is hungry.', water: 'is thirsty.', clean: 'needs a bath.', aff: 'misses you.' };
    const LS = { on: 'lp-alarm', sub: 'lp-alarm-sub', at: 'lp-alarm-at' };
    const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
    const set = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* 무시 */ } };
    const ua = navigator.userAgent || '';
    const ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
    const standalone = () => { try { return !!(window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; } catch (e) { return false; } };
    const can = () => !!window.__SITE && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
    const needInstall = () => !!window.__SITE && ios && !standalone();
    const shown = () => can() || needInstall();
    const isOn = () => get(LS.on) === '1' && can() && Notification.permission === 'granted' && !!get(LS.sub);
    const b64 = (s) => { const r = atob((s + '='.repeat((4 - s.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, (c) => c.charCodeAt(0)); };
    const wait = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
    /* 아침 9시~밤 9시 밖이면 다음 아침 9시로 (기기 현지 시각) */
    function fit(ms) {
      const d = new Date(ms), h = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
      if (h >= FROM && h <= TO) return ms;
      const n = new Date(ms); if (h > TO) n.setDate(n.getDate() + 1); n.setHours(FROM, 0, 0, 0); return n.getTime();
    }
    function send(o, keep) {
      const sub = get(LS.sub); if (!sub) return Promise.resolve(null);
      if (keep) { try { const body = JSON.stringify(Object.assign({ k: KEY, sub: JSON.parse(sub) }, o)); if (navigator.sendBeacon && navigator.sendBeacon(URL_, new Blob([body], { type: 'text/plain' }))) return Promise.resolve({ ok: true, beacon: true }); } catch (e) { /* 아래 fetch로 */ } }      // 앱을 떠나는 순간엔 비콘이 더 확실함 (아이폰 홈 화면 앱)
      try { return fetch(URL_, { method: 'POST', keepalive: !!keep, headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(Object.assign({ k: KEY, sub: JSON.parse(sub) }, o)) }).then((r) => r.json()).catch(() => null); } catch (e) { return Promise.resolve(null); }
    }
    function one(th, keys) {
      let p = null; try { p = Pet.alarmPlan(th, keys); } catch (e) { p = null; }
      if (!p) return null;
      const name = p.name || 'Your pet';
      return { at: Math.round(fit(p.now ? Date.now() + LATER : p.at) / 60000) * 60000, k: p.k, title: 'LingoPet', body: `${name} ${MSG[p.k] || MSG.aff}`, icon: ICONS.includes(p.breed) ? `icons/pets/${p.breed}-192.png` : 'icons/icon-192.png' };
    }
    function plans() {      // 보낼 알림들 (시각 순 · 최대 2개): 밥·물·청결 60% 아래 + 애정도 50 이하
      const care = one(TH, ['food', 'water', 'clean']), aff = one(AFF, ['aff']);
      let list = [care, aff].filter(Boolean).sort((a, b) => a.at - b.at);
      if (list.length === 2 && list[1].at - list[0].at < GAP) list = [aff];      // 거의 같은 때 → 애정도 알림 하나만
      return list;
    }
    const plan = () => plans()[0] || null;
    function leave() {      // 앱을 떠날 때 (화면이 가려짐·닫힘)
      if (!isOn()) return;
      const L = plans(), p = L[0];
      if (!p) { if (get(LS.at)) { set(LS.at, null); send({ at: null }, true); } return; }
      const key = L.map((x) => x.at + x.k).join('|');
      if (get(LS.at) === key) return;
      set(LS.at, key);
      send({ at: p.at, title: p.title, body: p.body, icon: p.icon, next: L.slice(1).map((x) => ({ at: x.at, title: x.title, body: x.body, icon: x.icon })) }, true);
    }
    function back() {      // 다시 들어옴 → 맡긴 알림 지움
      if (!isOn() || !get(LS.at)) return;
      set(LS.at, null); send({ at: null });
    }
    async function subscribe() {
      const reg = await wait(navigator.serviceWorker.ready, 8000);
      let s = await reg.pushManager.getSubscription();
      if (!s) s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(VAPID) });
      const j = JSON.stringify(s.toJSON()); if (j !== get(LS.sub)) set(LS.sub, j);
      return s;
    }
    async function enable() {
      if (needInstall()) return 'install';
      if (!can()) return 'no';
      let perm = Notification.permission;
      if (perm === 'default') { try { perm = await Notification.requestPermission(); } catch (e) { perm = 'denied'; } }
      if (perm !== 'granted') return 'denied';
      try { await subscribe(); } catch (e) { return 'fail'; }
      set(LS.on, '1'); set(LS.at, null);
      const r = await send({ at: null });
      if (!r || !r.ok) { set(LS.on, '0'); return 'fail'; }
      set(ASK.k, '9');      // 켰으면 다시 묻지 않음
      return 'on';
    }
    /* 305단계: 친구 채팅 알림 — 같은 기기 구독을 씀 (채팅 벨이 켜져 있으면 펫 알림을 꺼도 구독은 남김) */
    const CH = 'lp-chat-push';
    const chatOn = () => get(CH) === '1' && can() && Notification.permission === 'granted' && !!get(LS.sub);
    const endpointOf = () => { try { return JSON.parse(get(LS.sub) || '{}').endpoint || ''; } catch (e) { return ''; } };
    async function chatLink() {      // 이 기기 구독을 서버에 올리고 내 계정에 이음
      const ep = endpointOf(); if (!ep || typeof Cloud === 'undefined' || !Cloud.user) return false;
      let r = null; try { r = await Cloud.chat.pushLink(ep, true); } catch (e) { r = null; }
      if (r && r.code === 'nosub') { const s0 = await send(get(LS.at) ? { at: Number(get(LS.at)) } : { at: null }); if (s0 && s0.ok) { try { r = await Cloud.chat.pushLink(ep, true); } catch (e) { r = null; } } }
      return !!(r && r.ok);
    }
    async function chatEnable() {
      if (needInstall()) return 'install';
      if (!can()) return 'no';
      let perm = Notification.permission;
      if (perm === 'default') { try { perm = await Notification.requestPermission(); } catch (e) { perm = 'denied'; } }
      if (perm !== 'granted') return 'denied';
      try { await subscribe(); } catch (e) { return 'fail'; }
      if (get(LS.on) !== '1') { const r = await send({ at: null }); if (!r || !r.ok) return 'fail'; }
      if (!(await chatLink())) return 'fail';
      set(CH, '1'); return 'on';
    }
    async function chatEnsure() {      // 켜 둔 기기: 앱을 열 때 구독·연결 확인
      if (get(CH) !== '1' || !can() || Notification.permission !== 'granted') return;
      try { await subscribe(); } catch (e) { return; }
      chatLink();
    }
    async function disable() {
      if (chatOn()) { set(LS.on, '0'); set(LS.at, null); await send({ at: null }); return; }      // 305단계: 채팅 벨이 이 구독을 쓰는 중 → 펫 알림만 끔
      if (get(LS.sub)) await send({ off: true });
      set(LS.on, '0'); set(LS.at, null);
      try { const reg = await wait(navigator.serviceWorker.ready, 4000); const s = await reg.pushManager.getSubscription(); if (s) await s.unsubscribe(); } catch (e) { /* 무시 */ }
      set(LS.sub, null);
    }
    async function ensure() {      // 켜 둔 기기: 구독이 바뀌었으면 새로 등록
      if (get(LS.on) !== '1' || !can() || Notification.permission !== 'granted') return;
      const old = get(LS.sub);
      try { await subscribe(); } catch (e) { return; }
      if (get(LS.sub) !== old) { set(LS.at, null); send({ at: null }); }
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); else back(); });
    window.addEventListener('pagehide', leave);
    setTimeout(() => { try { Pet.later(() => { ensure().then(() => { if (!document.hidden) back(); }); }); } catch (e) { /* 무시 */ } }, 0);
    /* 켜기 묻기: 펫 방에서만 · 다른 창(출석·포토카드·튜토리얼·메뉴)이 없을 때 · 3일 간격 3번까지 · 알림이 막힌 기기는 묻지 않음 */
    const ASK = { k: 'lp-alarm-ask', t: 'lp-alarm-ask-t', gap: 3 * 86400000, max: 3 };
    const BELL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.6 2H4.4z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/></svg>';
    const OKI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    const NOI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    let askT = 0, askTries = 0, askEl = null;
    function askWanted() {
      if (askEl || isOn() || !shown()) return false;
      if (can() && Notification.permission === 'denied') return false;
      const n = +(get(ASK.k) || 0), t = +(get(ASK.t) || 0);
      if (n >= ASK.max || Date.now() - t < ASK.gap) return false;
      try { const S = Pet.S; if (!Pet.ready || !S || !S.dog || S.dog.status !== 'home' || !S.tutorialDone) return false; } catch (e) { return false; }
      return true;
    }
    function askBlocked() {
      const a = document.getElementById('app'); if (!a || a.dataset.screen !== 'room' || document.hidden) return true;
      if (document.querySelector('.sk-fx, .skh, #cheerLayer, .pc-zoom, .tour.on, .ig.on, .ms-wrap, dialog[open], .yut-host-invite')) return true;
      const tut = document.querySelector('.pr-tut'); if (tut && tut.offsetParent !== null) return true;
      try { if ((typeof MainMenu !== 'undefined' && MainMenu.isOpen()) || (typeof Settings !== 'undefined' && Settings.isOpen())) return true; } catch (e) { /* 무시 */ }
      return false;
    }
    function askLater(ms) {
      clearTimeout(askT);
      askT = setTimeout(() => {
        if (!askWanted()) return;
        if (askBlocked()) { if (++askTries < 600) askLater(2000); return; }
        askShow();
      }, ms || 2500);
    }
    function askShow() {
      set(ASK.k, String(+(get(ASK.k) || 0) + 1)); set(ASK.t, String(Date.now()));
      let breed = ''; try { breed = Pet.S.dog.breed || ''; } catch (e) { breed = ''; }
      const face = ICONS.includes(breed) ? `icons/pets/${breed}-192.png` : 'icons/icon-192.png';
      const el = document.createElement('div'); el.className = 'al-ask'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Pet Alarm');
      el.innerHTML = `<div class="al-box"><span class="al-pic"><img src="${face}" alt=""><i>${BELL}</i></span><b>Pet Alarm</b><span class="al-btns"><button type="button" class="al-no" aria-label="Not now">${NOI}</button><button type="button" class="al-yes" aria-label="Turn on">${OKI}</button></span></div>`;
      const close = () => { if (askEl !== el) return; askEl = null; el.classList.add('out'); setTimeout(() => el.remove(), 220); };
      el.querySelector('.al-no').addEventListener('click', () => { try { Sound.tap(); } catch (e) { /* 무시 */ } close(); });
      el.addEventListener('click', (e) => { if (e.target === el) close(); });
      el.querySelector('.al-yes').addEventListener('click', async (e) => {
        const b = e.currentTarget; b.disabled = true; try { Sound.tap(); } catch (er) { /* 무시 */ }
        const r = await enable();
        close();
        if (r === 'install') { try { InstallGuide.open(); } catch (er) { /* 무시 */ } return; }
        if (r === 'on') { try { Sound.chime(); } catch (er) { /* 무시 */ } }
        else if (r === 'denied') set(ASK.k, '9');      // 휴대폰에서 막음 → 다시 묻지 않음
      });
      document.body.appendChild(el); askEl = el;
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) askLater(3000); });
    setTimeout(() => { try { Pet.later(() => askLater(4000)); } catch (e) { /* 무시 */ } }, 0);
    window.__alarm = { plan, plans, fit, leave, back, isOn, askLater, askShow };      // 확인용
    return { shown, isOn, enable, disable, needInstall, chatOn, chatEnable, chatEnsure, askLater };
  })();
