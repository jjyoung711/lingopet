"""LingoPet 오목 — Play Games(YutGames) 목록의 윷놀이·고스톱 옆에 '오목' 한 칸 + 게임 창(iframe) 열기·닫기·뒤로.
make_site.py가 고스톱 연결(install_gostop.html) 뒤에 html()을 부름. 게임 파일은 omok/game/ (packs/omok/game 복사)."""
import json

TILE_ANCHOR = "// 300단계: 고스톱 (맞고) — 윷놀이와 같은 목록·카드"
TILE = """
      { const oc = h('button', 'tile-card hub-card omok-card', `<span class="omok-art" aria-hidden="true"><img src="omok/game/assets/ui/omok-menu.webp" alt=""></span><span class="tx"><b>오목</b></span><span class="go">${ICON.go}</span>`); oc.type = 'button';
        oc.addEventListener('click', () => { Sound.tap(); OmokHost.open(OmokHost.live() ? { online: true } : undefined); }); wrap.appendChild(oc); }      // 오목 — 윷놀이·고스톱과 같은 목록·카드"""
HOST_ANCHOR = "  let yutReady;\n  function setupYut() {"
HOST = """  /* 오목 게임 창 — 윷놀이·고스톱과 같은 전체 화면 dialog + iframe. 내 펫(종 ID·이름)은 getProfile()로 그 판에 고정 · 휴대폰 뒤로 = 게임 안의 뒤로 */
  const OmokHost = (() => {
    let boot = () => {}, live = () => false;      // 친구 대국 연결 코드가 있으면 아래에서 채움
    __OMOK_NET__
    let ov = null, back0 = 0;
    const profile = () => ({ name: (typeof Rank !== 'undefined' && Rank.mine().nick) || Pet.S.dog?.name || '내 펫', pet: Pet.S.dog?.breed || 'maltese' });
    /* 한 판이 끝나면 코인: 이기면 50 · 지면 10 (게임이 금액을 넘김) — 윷놀이·고스톱처럼 하루 10판까지만 */
    const reward = (id, amount) => { try { const k = 'omok:day:' + new Date().toISOString().slice(0, 10), n = +(Pet.kv.get(k) || 0); if (n >= 10) return 0; const r = Pet.judge('omok:' + id, 'bonus', 'omok', 'Omok', amount); if (r && r.ok) { Pet.kv.set(k, n + 1); return amount; } } catch (e) { /* 무시 */ } return 0; };
    const bridge = { getProfile: profile, soundOn: () => Sound.sfxOn !== false, close: () => close(true), back: () => back(), isOpen: () => !!ov, reward, openFriendLobby: () => friends()__OMOK_BRIDGE__ };
    window.LingoPetOmok = bridge;
    function close(byUser) { if (!ov) return; const d = ov; ov = null; try { d.close(); } catch (e) { /* 무시 */ } d.remove(); __OMOK_ONCLOSE__ if (byUser && app.dataset.screen !== 'ko-play-games') Shell.go(YutGames); }      // 304: 게임 첫 화면에서 뒤로 = 게임 목록
    function back() { const t = Date.now(); if (t - back0 < 400) return; back0 = t; try { const w = ov?.querySelector('iframe')?.contentWindow; if (w && typeof w.__omokBack === 'function') { w.__omokBack(); return; } } catch (e) { /* 무시 */ } close(true); }
    function open(opts) {
      if (ov) return;
      ov = document.createElement('dialog'); ov.className = 'yut-host-game omok-host'; ov.setAttribute('aria-label', '오목');
      const f = document.createElement('iframe'); f.title = '링고펫 오목'; f.src = 'omok/game/index.html?host=1' + (opts && opts.online ? '&online=1' : '');
      ov.addEventListener('cancel', (e) => { e.preventDefault(); back(); });
      ov.append(f); document.body.append(ov); ov.showModal(); f.focus();
    }
    __OMOK_FRIENDS__
    return { open, close, back, boot: () => boot(), live: () => live(), get isOpen() { return !!ov; } };
  })();
"""
BACK_ANCHOR = "      try { const GS = window.LingoPetGoStop; if (GS && GS.isOpen && GS.isOpen()) { GS.back(); return true; } } catch (e) { /* 무시 */ }      // 300단계: 고스톱 중 뒤로 = 게임 안의 뒤로\n"
BACK = "      try { const OM = window.LingoPetOmok; if (OM && OM.isOpen && OM.isOpen()) { OM.back(); return true; } } catch (e) { /* 무시 */ }      // 오목 중 뒤로 = 게임 안의 뒤로\n"
CSS = """
.omok-art{width:3.25em;height:3.25em;flex:none;display:grid;place-items:center}
.omok-art img{width:100%;height:100%;object-fit:contain}
"""
FRIENDS_STUB = "async function friends() { throw new Error('친구 대국을 준비하고 있어요.'); }"

# ── 친구 대국 연결 (고스톱 GoStopHost 와 같은 방식 · 오목 전용 함수 'omok' · 방·초대 표도 따로)
NET = r"""const API = __OM_API__;
    let net = null, acct = null, snap = null, card = null, joining = false, retryAt = 0, rang = null;
    const authed = () => !!(Cloud.user && Cloud.user.id);
    function toast(m) {
      let t = document.querySelector('.yut-host-status');
      if (!t) { t = document.createElement('div'); t.className = 'yut-host-status'; t.setAttribute('role', 'status'); document.body.append(t); }
      t.textContent = m; clearTimeout(t._timer); t._timer = setTimeout(() => t.remove(), 3400);
    }
    /* 친구와 하던 판(또는 기다리는 초대)이 있는지 → 오목 카드를 누르면 그 판으로 */
    live = () => {
      const r = snap && snap.connected && snap.room; if (!r) return false;
      if (Date.now() - Date.parse(r.updated) > 20 * 60000) return false;
      return r.status === 'playing' || (r.status === 'lobby' && ((r.waiting || []).length > 0 || (r.members || []).length > 1));      // 대기실에 둘이 앉아 있어도 이어서
    };
    /* 받은 초대 카드 (위쪽) · 수락하면 대국 창이 하던 판으로 열림 · 게임 창이 열려 있으면 창 안에서 받음 */
    function drawInvite() {
      const it = snap && snap.connected && snap.invites && snap.invites[0];
      if (ov || !it) { card?.remove(); card = null; return; }
      if (card && card.dataset.id === it.id) return;
      card?.remove();
      const c = document.createElement('aside'); c.className = 'yut-host-invite omok-invite'; c.dataset.id = it.id; c.setAttribute('aria-label', '오목 초대'); c.setAttribute('aria-live', 'polite');
      if (document.querySelector('.yut-host-invite:not(.omok-invite)')) c.style.top = 'calc(max(14px,env(safe-area-inset-top)) + 64px)';      // 고스톱 초대 카드와 겹치지 않게
      const tx = document.createElement('strong'); tx.textContent = `${it.fromName}님의 오목 초대`;
      const yes = document.createElement('button'); yes.type = 'button'; yes.textContent = '수락';
      const no = document.createElement('button'); no.type = 'button'; no.textContent = '거절';
      yes.addEventListener('click', async () => { if (joining) return; joining = true; try { await net.respond(it.id, true); open({ online: true }); } catch (e) { toast(e.message || '초대를 다시 확인해 주세요.'); net.refresh().catch(() => {}); } finally { joining = false; } });
      no.addEventListener('click', async () => { try { await net.respond(it.id, false); } catch (e) { net.refresh().catch(() => {}); } });      // 이미 끝난 초대면 카드만 사라짐
      c.append(tx, yes, no); document.body.append(c); card = c;
      if (rang !== it.id && Sound.sfxOn !== false) { rang = it.id; const a = new Audio('yut/game/assets/audio/invite.wav'); a.volume = .5; a.play().catch(() => {}); }
    }
    async function refresh() {
      const id = (Cloud.user && Cloud.user.id) || null;
      if (id !== acct) { const old = net; net = null; snap = null; acct = id; retryAt = 0; old?.disconnect(); drawInvite(); }
      if (!id || document.hidden || net || Date.now() < retryAt) return;
      try {
        const { createNetwork } = await import('./omok/game/net.mjs');
        if (acct !== id || net) return;
        const n = createNetwork({ base: API, getToken: () => Cloud.yutToken(), pollMs: 12000, fastMs: 12000, onChange: (x) => { if (n !== net) return; snap = x; drawInvite(); }, onError: () => {} });
        net = n; await n.connect(profile());
      } catch (e) { net?.disconnect(); net = null; snap = null; retryAt = Date.now() + 10000; }
    }
    boot = () => {
      if (!API) return;
      Cloud.onChange(refresh); window.addEventListener('focus', refresh); document.addEventListener('visibilitychange', refresh);
      setInterval(refresh, 4000); refresh();
    };"""
NET_BRIDGE = ", apiBase: API, getToken: () => Cloud.yutToken(), authenticated: authed"
NET_ONCLOSE = "drawInvite(); if (net) net.refresh().catch(() => {});"
NET_FRIENDS = "async function friends() { if (!authed()) { toast('로그인이 필요해요.'); return; } toast('친구 대국을 준비하고 있어요.'); }"      # 게임 창이 로그인·목록을 직접 처리 — 이 호출은 로그인 안내용
NET_BOOT = "    OmokHost.boot();      // 오목 초대 받기\n"


def html(text, api="https://adswurfrdfyvkktdxgoo.supabase.co", net=None):
    assert text.count(TILE_ANCHOR) == 1, 'omok: tile anchor'
    text = text.replace(TILE_ANCHOR, TILE_ANCHOR + TILE)
    assert text.count(HOST_ANCHOR) == 1, 'omok: host anchor'
    host = HOST
    n = net if net is not None else ({'net': NET.replace('__OM_API__', json.dumps(api)), 'bridge': NET_BRIDGE, 'onclose': NET_ONCLOSE, 'friends': NET_FRIENDS, 'boot': NET_BOOT} if api else {})
    host = host.replace('__OMOK_NET__', n.get('net', '')).replace('__OMOK_BRIDGE__', n.get('bridge', '')).replace('__OMOK_ONCLOSE__', n.get('onclose', '')).replace('__OMOK_FRIENDS__', n.get('friends', FRIENDS_STUB))
    text = text.replace(HOST_ANCHOR, host + HOST_ANCHOR)
    if n.get('boot'):
        boot_anchor = "    GoStopHost.boot();      // 300단계: 고스톱 초대 받기\n"
        assert text.count(boot_anchor) == 1, 'omok: boot anchor'
        text = text.replace(boot_anchor, boot_anchor + n['boot'])
    assert text.count('\n</head>') == 1, 'omok: css anchor'
    text = text.replace('\n</head>', '\n<style>' + CSS + '</style>\n</head>')
    assert text.count(BACK_ANCHOR) == 1, 'omok: back anchor'
    return text.replace(BACK_ANCHOR, BACK_ANCHOR + BACK)
