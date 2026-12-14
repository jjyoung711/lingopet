import { createNetwork } from './game/net.mjs';

// Booted once by the existing Korean app. The game frame reuses its Google session.
export function attachHost(app) {
  let net = null;
  let account = null;
  let snapshot = null;
  let inviteCard = null;
  let overlay = null;
  let focusReturn = null;
  let openAccount = null;
  let soundInvitation = null;
  let connecting = false;
  let retryAt = 0;
  let walletJob = null;
  let walletAt = 0;
  const apiBase = app.apiBase;

  function button(label, onClick) {
    const el = document.createElement('button');
    el.type = 'button'; el.textContent = label; el.addEventListener('click', onClick);
    return el;
  }
  function toast(message) {
    let status = document.querySelector('.yut-host-status');
    if (!status) {
      status = document.createElement('div'); status.className = 'yut-host-status';
      status.setAttribute('role', 'status'); document.body.append(status);
    }
    status.textContent = message; clearTimeout(status._timer);
    status._timer = setTimeout(() => status.remove(), 3400);
  }
  async function syncCoins(force = false) {
    const id = account;
    if (!id || document.hidden || walletJob || !force && Date.now() - walletAt < 20000) return;
    walletAt = Date.now();
    walletJob = (async () => {
      try {
        const total = await app.rewardTotal();
        if (id === app.accountId()) app.applyWallet(id, total);
      } catch { /* Try again after reconnect; grants stay in the server ledger. */ }
    })();
    try { await walletJob; } finally { walletJob = null; }
  }
  function close(byUser) {
    if (!overlay) return;
    const restored = focusReturn;
    try { overlay.querySelector('iframe')?.contentWindow?.__yutDispose?.(); } catch { /* 무시 */ }      // 반응 방송 채널을 닫음
    const current = overlay; overlay = null; openAccount = null; focusReturn = null;
    current.close(); current.remove();
    if (restored?.isConnected) restored.focus();
    drawInvites(); syncCoins(true);
    if (byUser === true) try { app.onClosed?.(); } catch { /* 무시 */ }      // 링고펫 279: 게임 종료 → Play Games 목록
  }
  /* 휴대폰 뒤로: 게임 안의 '게임 종료' 단추를 보여 줌 (한 번 누름이 두 길로 와도 한 번만) */
  let lastBack = 0;
  function back() {
    const t = Date.now(); if (t - lastBack < 400) return; lastBack = t;
    try { const w = overlay?.querySelector('iframe')?.contentWindow; if (w && typeof w.__yutBack === 'function') { w.__yutBack(); return; } } catch { /* 무시 */ }
    close(true);
  }
  function open(online = false) {
    if (overlay) return;
    focusReturn = document.activeElement; openAccount = app.accountId();
    inviteCard?.remove(); inviteCard = null;
    overlay = document.createElement('dialog'); overlay.className = 'yut-host-game';
    overlay.setAttribute('aria-label', '윷놀이');
    const frame = document.createElement('iframe'); frame.title = '링고펫 윷놀이';
    frame.src = 'yut/game/index.html?host=1' + (online ? '&online=1' : '');
    overlay.addEventListener('cancel', e => { e.preventDefault(); back(); });
    overlay.append(frame); document.body.append(overlay); overlay.showModal(); frame.focus();
  }
  async function runInvite(action) {
    try { await action(); open(true); }
    catch (e) { toast(e.message || '초대 상태를 다시 확인해 주세요.'); }
  }
  function drawInvites() {
    const item = snapshot?.invites?.[0];
    if (overlay || !item || !snapshot.connected) { inviteCard?.remove(); inviteCard = null; return; }
    if (inviteCard?.dataset.id === item.id) return;
    inviteCard?.remove();
    const card = document.createElement('aside'); card.className = 'yut-host-invite'; card.dataset.id = item.id;
    card.setAttribute('aria-label','윷놀이 초대'); card.setAttribute('aria-live','polite');
    const text = document.createElement('strong'); text.textContent = `${item.fromName}님의 윷놀이 초대`;
    const yes = button('수락', () => runInvite(() => net.respond(item.id, true)));
    const no = button('거절', async () => {
      try { await net.respond(item.id, false); } catch { toast('초대를 다시 확인해 주세요.'); }
    });
    card.append(text, yes, no); document.body.append(card); inviteCard = card;
    if (soundInvitation !== item.id && app.soundOn()) {
      soundInvitation = item.id;
      const cue = new Audio('yut/game/assets/audio/invite.wav'); cue.volume = .5; cue.play().catch(() => {});
    }
  }
  function paintFriends() {
    const friends = new Map((snapshot?.friends || []).map(p => [p.id,p]));
    for (const unit of document.querySelectorAll('[data-yut-friend]')) {
      const friend = friends.get(unit.dataset.yutFriend);
      const online = Boolean(snapshot?.connected && friend?.online);
      const label = !snapshot?.connected ? '상태 확인 중' : online ? '온라인' : '오프라인';
      unit.dataset.online = String(online);
      const indicator = unit.querySelector('small'); if (indicator.textContent !== label) indicator.textContent = label;
      const invite = unit.querySelector('button'); invite.hidden = !online;
      if (invite.dataset.wired) continue;
      invite.dataset.wired = '1';
      invite.addEventListener('click', e => {
        e.stopPropagation(); if (!net || !account) return;
        runInvite(() => net.invite(unit.dataset.yutFriend));
      });
    }
  }
  let repaintQueued = false;
  new MutationObserver(records => {
    if (repaintQueued || !records.some(record => [...record.addedNodes].some(n => n.nodeType === 1 && (n.matches('[data-yut-friend]') || n.querySelector('[data-yut-friend]'))))) return;
    repaintQueued = true; queueMicrotask(() => { repaintQueued = false; paintFriends(); });
  }).observe(document.body, {subtree:true, childList:true});
  async function refresh() {
    const id = app.accountId();
    if (overlay && openAccount !== id) close();
    if (id !== account) {
      const previous = net; net = null; snapshot = null; account = id; walletAt = 0; retryAt = 0; connecting = false;
      if (previous) Promise.resolve(previous.disconnect()).catch(() => {});
      drawInvites(); paintFriends();
    }
    if (!id || document.hidden) return;
    if (!net && !connecting && Date.now() >= retryAt) {
      connecting = true;
      const candidate = createNetwork({ base:apiBase, getToken:app.getToken, pollMs:6000, fastMs:6000,      // 링고펫 275: 게임 밖에서는 6초마다 (실시간 알림이 오면 바로) (접속 표시·초대만)
        onChange: state => {
          if (id !== account || candidate !== net) return;
          snapshot = state; drawInvites(); paintFriends();
          if (state.room?.status === 'finished') syncCoins();
        }, onError: () => {} });
      net = candidate;
      try { await candidate.connect(app.getProfile()); }
      catch {
        if (candidate === net) { net = null; snapshot = null; retryAt = Date.now() + 10000; drawInvites(); paintFriends(); }
        await Promise.resolve(candidate.disconnect()).catch(() => {});
      } finally { if (id === account) connecting = false; }
    }
    syncCoins();
  }
  const bridge = { apiBase, getToken:app.getToken, getProfile:app.getProfile,
    authenticated:() => Boolean(app.accountId()), open, close: () => close(true), back, isOpen: () => Boolean(overlay), syncCoins, soundOn:app.soundOn,
    channel: app.channel, dropChannel: app.dropChannel,
    reward: (id, amount) => { try { return app.reward ? app.reward(id, amount) : 0; } catch { return 0; } } };      // AI전 이기면 코인 (앱이 하루 한도를 셈)
  window.LingoPetYut = bridge;
  if (!apiBase) return bridge;      // 링고펫 273단계: 게임 서버가 생기기 전에는 한 기기에서만 (요청 없음)
  app.onAccount(refresh);
  window.addEventListener('focus', refresh);
  document.addEventListener('visibilitychange', refresh);
  const timer = setInterval(refresh, 4000);
  window.addEventListener('pagehide', e => { if (e.persisted) return; clearInterval(timer); if (net) Promise.resolve(net.disconnect()).catch(() => {}); });
  refresh();
  return bridge;
}
