"""LingoPet 300: 고스톱 — Play Games(YutGames) 목록의 윷놀이 아래에 '고스톱' 한 칸 + 게임 창(iframe) 열기·닫기·뒤로.
make_site.py가 윷놀이 연결(apply_to_lingopet.patch_index) 뒤에 html()을 부름. 게임 파일은 gostop/game/ (packs/gostop/game 복사)."""

TILE_ANCHOR = "wrap.querySelector('.yut-card').addEventListener('click', async () => { Sound.tap(); (await setupYut()).open(); });"
TILE = """
      { const gc = h('button', 'tile-card hub-card gostop-card', `<span class="gostop-art" aria-hidden="true"><img src="gostop/game/cards/08-1.webp" alt=""><img src="gostop/game/cards/03-1.webp" alt=""></span><span class="tx"><b>고스톱</b></span><span class="go">${ICON.go}</span>`); gc.type = 'button';
        gc.addEventListener('click', () => { Sound.tap(); GoStopHost.open(GoStopHost.live()); }); wrap.appendChild(gc); }      // 친구와 하던 판이 있으면 그 판으로      // 300단계: 고스톱 (맞고) — 윷놀이와 같은 목록·카드"""
HOST_ANCHOR = "  let yutReady;\n  function setupYut() {"
HOST = """  /* 300단계: 고스톱 게임 창 — 윷놀이와 같은 전체 화면 dialog + iframe. 휴대폰 뒤로 = 게임 안의 뒤로 · 끝나면 펫 방
     친구 대전: 친구 목록의 '고스톱' 단추로 초대 · 받은 초대는 위쪽 카드(수락·거절) · 확인은 12초마다 무료 PostgREST 함수 gostop_state */
  const GoStopHost = (() => {
    const API = __GS_API__;
    let ov = null, back0 = 0, net = null, acct = null, snap = null, card = null, joining = false, retryAt = 0, rang = null;
    const profile = () => ({ name: (typeof Rank !== 'undefined' && Rank.mine().nick) || Pet.S.dog?.name || '친구', pet: Pet.S.dog?.breed || 'maltese' });
    const bridge = { apiBase: API, getToken: () => Cloud.yutToken(), authenticated: () => !!(Cloud.user && Cloud.user.id), getProfile: profile,
      soundOn: () => Sound.sfxOn !== false, close: () => close(true), back: () => back(), isOpen: () => !!ov,
      friends: () => (snap && snap.connected && snap.friends) || [], invite: (fid) => inviteFromGame(fid), lobby: () => { close(false); open(true); }, entry: () => { close(false); open(false); },
      reward: (id, amount) => { try { const k = 'gostop:ai:' + new Date().toISOString().slice(0, 10), n = +(Pet.kv.get(k) || 0); if (n >= 10) return 0; const r = Pet.judge('gostop-ai:' + id, 'bonus', 'gostop', 'GoStop', amount); if (r && r.ok) { Pet.kv.set(k, n + 1); return amount; } } catch (e) { /* 무시 */ } return 0; } };      // AI전 이기면 20코인 (우박과 같이 하루 10번까지)
    window.LingoPetGoStop = bridge;
    function toast(m) {
      let t = document.querySelector('.yut-host-status');
      if (!t) { t = document.createElement('div'); t.className = 'yut-host-status'; t.setAttribute('role', 'status'); document.body.append(t); }
      t.textContent = m; clearTimeout(t._timer); t._timer = setTimeout(() => t.remove(), 3400);
    }
    function close(byUser) { if (!ov) return; const d = ov; ov = null; try { d.close(); } catch (e) { /* 무시 */ } d.remove(); drawInvite(); if (net) net.refresh().catch(() => {}); if (byUser && app.dataset.screen !== 'ko-play-games') Shell.go(YutGames); }      // 304: 게임 첫 화면에서 뒤로 = 게임 목록
    function back() { const t = Date.now(); if (t - back0 < 400) return; back0 = t; try { const w = ov?.querySelector('iframe')?.contentWindow; if (w && typeof w.__gsBack === 'function') { w.__gsBack(); return; } } catch (e) { /* 무시 */ } close(true); }
    function open(online, friend) {
      if (ov) return;
      card?.remove(); card = null;
      ov = document.createElement('dialog'); ov.className = 'yut-host-game gostop-host'; ov.setAttribute('aria-label', '고스톱');
      const f = document.createElement('iframe'); f.title = '링고펫 고스톱'; f.src = 'gostop/game/index.html?host=1' + (online ? '&online=1' : '') + (friend ? '&friend=' + encodeURIComponent(friend) : '');
      ov.addEventListener('cancel', (e) => { e.preventDefault(); back(); });
      ov.append(f); document.body.append(ov); ov.showModal(); f.focus();
    }
    /* 친구와 하던 판(또는 기다리는 초대)이 있는지 */
    function live() {
      const r = snap && snap.connected && snap.room; if (!r) return false;
      if (Date.now() - Date.parse(r.updated) > 20 * 60000) return false;
      return r.status === 'playing' || (r.status === 'lobby' && ((r.waiting || []).length > 0 || (r.members || []).length > 1));      // 대기실에 둘이 앉아 있어도 이어서
    }
    async function invite(fid) {
      if (!net || joining) return; joining = true;
      try { await net.invite(fid); open(true, fid); } catch (e) { toast(e.message || '잠시 뒤에 다시 해 주세요.'); } finally { joining = false; }
    }
    /* 게임 안의 '친구와 하기': 초대를 보낸 뒤 연습 창을 닫고 친구 대전 창을 엶 */
    async function inviteFromGame(fid) {
      if (!net || joining) throw new Error('잠시 뒤에 다시 해 주세요.');
      joining = true;
      try { await net.invite(fid); } finally { joining = false; }
      close(false); open(true, fid);
    }
    function drawInvite() {
      const it = snap && snap.connected && snap.invites && snap.invites[0];
      if (ov || !it) { card?.remove(); card = null; return; }
      if (card && card.dataset.id === it.id) return;
      card?.remove();
      const c = document.createElement('aside'); c.className = 'yut-host-invite'; c.dataset.id = it.id; c.setAttribute('aria-label', '고스톱 초대'); c.setAttribute('aria-live', 'polite');
      const tx = document.createElement('strong'); tx.textContent = `${it.fromName}님의 고스톱 초대`;
      const yes = document.createElement('button'); yes.type = 'button'; yes.textContent = '수락';
      const no = document.createElement('button'); no.type = 'button'; no.textContent = '거절';
      yes.addEventListener('click', async () => { if (joining) return; joining = true; try { await net.respond(it.id, true); open(true, it.fromId); } catch (e) { toast(e.message || '초대를 다시 확인해 주세요.'); net.refresh().catch(() => {}); } finally { joining = false; } });
      no.addEventListener('click', async () => { try { await net.respond(it.id, false); } catch (e) { net.refresh().catch(() => {}); } });      // 이미 끝난 초대면 카드만 사라짐
      c.append(tx, yes, no); document.body.append(c); card = c;
      if (rang !== it.id && Sound.sfxOn !== false) { rang = it.id; const a = new Audio('yut/game/assets/audio/invite.wav'); a.volume = .5; a.play().catch(() => {}); }
    }
    function paintFriends() {
      const fs = new Map(((snap && snap.friends) || []).map((x) => [x.id, x]));
      for (const b of document.querySelectorAll('[data-gs-friend]')) {
        const f = fs.get(b.dataset.gsFriend); b.hidden = !(snap && snap.connected && f && f.online);
        if (b.dataset.wired) continue; b.dataset.wired = '1';
        b.addEventListener('click', (e) => { e.stopPropagation(); Sound.tap(); invite(b.dataset.gsFriend); });
      }
    }
    let queued = false;
    new MutationObserver((rs) => {
      if (queued || !rs.some((r) => [...r.addedNodes].some((n) => n.nodeType === 1 && (n.matches('[data-gs-friend]') || n.querySelector('[data-gs-friend]'))))) return;
      queued = true; queueMicrotask(() => { queued = false; paintFriends(); });
    }).observe(document.body, { subtree: true, childList: true });
    async function refresh() {
      const id = (Cloud.user && Cloud.user.id) || null;
      if (id !== acct) { const old = net; net = null; snap = null; acct = id; retryAt = 0; old?.disconnect(); drawInvite(); paintFriends(); }
      if (!id || document.hidden || net || Date.now() < retryAt) return;
      try {
        const { createNetwork } = await import('./gostop/game/net.mjs');
        if (acct !== id || net) return;
        const n = createNetwork({ base: API, getToken: () => Cloud.yutToken(), pollMs: 12000, fastMs: 12000, onChange: (x) => { if (n !== net) return; snap = x; drawInvite(); paintFriends(); }, onError: () => {} });
        net = n; await n.connect(profile());
      } catch (e) { net?.disconnect(); net = null; snap = null; retryAt = Date.now() + 10000; paintFriends(); }
    }
    function boot() {
      if (!API) return;
      Cloud.onChange(refresh); window.addEventListener('focus', refresh); document.addEventListener('visibilitychange', refresh);
      setInterval(refresh, 4000); refresh();
    }
    return { open, close, back, live, boot, get isOpen() { return !!ov; } };
  })();
"""
BACK_ANCHOR = "      try { const Y = window.LingoPetYut; if (Y && Y.isOpen && Y.isOpen()) { Y.back(); return true; } } catch (e) { /* 무시 */ }      // 279단계: 윷놀이 중 뒤로 = 게임 종료 단추\n"
BACK = "      try { const GS = window.LingoPetGoStop; if (GS && GS.isOpen && GS.isOpen()) { GS.back(); return true; } } catch (e) { /* 무시 */ }      // 300단계: 고스톱 중 뒤로 = 게임 안의 뒤로\n"
FRIEND_ANCHOR = '<button type="button" hidden>윷놀이</button></span>'
FRIEND = '<button type="button" hidden>윷놀이</button><button type="button" class="gs-inv" data-gs-friend="${rEsc(r.user_id)}" hidden>고스톱</button></span>'      # 친구 줄: 윷놀이 옆에 고스톱 초대
BOOT_ANCHOR = "    setupYut().catch(e => console.warn('윷놀이 연결', e));\n"
BOOT = "    GoStopHost.boot();      // 300단계: 고스톱 초대 받기\n"
CSS = """
.gostop-art{width:3.25em;height:3.25em;flex:none;position:relative}
.gostop-art img{position:absolute;top:6%;width:52%;height:auto;border-radius:4px;box-shadow:0 1px 3px #3d322040}
.gostop-art img:first-child{left:4%;transform:rotate(-9deg)}
.gostop-art img:last-child{right:4%;transform:rotate(8deg)}
"""

import json


def html(text, api="https://adswurfrdfyvkktdxgoo.supabase.co"):
    assert text.count(TILE_ANCHOR) == 1, 'gostop: YutGames tile anchor'
    text = text.replace(TILE_ANCHOR, TILE_ANCHOR + TILE)
    assert text.count(HOST_ANCHOR) == 1, 'gostop: host anchor'
    text = text.replace(HOST_ANCHOR, HOST.replace('__GS_API__', json.dumps(api)) + HOST_ANCHOR)
    if api:
        assert text.count(FRIEND_ANCHOR) == 1, 'gostop: friend row anchor'
        text = text.replace(FRIEND_ANCHOR, FRIEND)
        assert text.count(BOOT_ANCHOR) == 1, 'gostop: boot anchor'
        text = text.replace(BOOT_ANCHOR, BOOT_ANCHOR + BOOT)
    assert text.count('\n</head>') == 1, 'gostop: css anchor'
    text = text.replace('\n</head>', '\n<style>' + CSS + '</style>\n</head>')
    assert text.count(BACK_ANCHOR) == 1, 'gostop: back anchor'
    text = text.replace(BACK_ANCHOR, BACK_ANCHOR + BACK)
    return text
