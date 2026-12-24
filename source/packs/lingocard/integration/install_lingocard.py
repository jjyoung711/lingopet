"""LingoPet 링고카드 — Play Games(YutGames) 목록의 오목 아래 '링고카드' 한 칸 + 게임 창(iframe) 열기·닫기·뒤로 + 앱 화면의 초대 카드.
make_site.py가 오목 연결(install_omok.html) 뒤에 html()을 부름. 게임 파일은 lingocard/game/ (packs/lingocard/game 복사)."""
import json

TILE_ANCHOR = "        oc.addEventListener('click', () => { Sound.tap(); OmokHost.open(OmokHost.live() ? { online: true } : undefined); }); wrap.appendChild(oc); }      // 오목 — 윷놀이·고스톱과 같은 목록·카드"
TILE = """
      { const lc = h('button', 'tile-card hub-card lingocard-card', `<span class="lingocard-art" aria-hidden="true"><img src="pc/series-01/maltese/adult/s2-05.webp" alt=""><img src="pc/series-01/ragdoll/adult/s2-02.webp" alt=""></span><span class="tx"><b>링고카드</b></span><span class="go">${ICON.go}</span>`); lc.type = 'button';
        lc.addEventListener('click', () => { Sound.tap(); LingoCardHost.open(LingoCardHost.live() ? { online: true } : undefined); }); wrap.appendChild(lc); }      // 링고카드 — 윷놀이·고스톱·오목과 같은 목록·카드"""
HOST_ANCHOR = "  let yutReady;\n  function setupYut() {"
HOST = """  /* 링고카드 게임 창 — 오목과 같은 전체 화면 dialog + iframe. 내 펫·이름은 getProfile(), 내 포토카드는 getCards() (AI 대전 덱 · 친구 대전은 서버가 클라우드 저장본으로) · 휴대폰 뒤로 = 게임 안의 뒤로 */
  const LingoCardHost = (() => {
    let boot = () => {}, live = () => false;      // 친구 대국 연결 코드가 있으면 아래에서 채움
    __LC_NET__
    let ov = null, back0 = 0;
    const profile = () => ({ name: (typeof Rank !== 'undefined' && Rank.mine().nick) || Pet.S.dog?.name || '내 펫', pet: Pet.S.dog?.breed || 'maltese' });
    /* 한 판이 끝나면 코인: 1위(공동 포함) 50 · 나머지 10 (게임이 금액을 넘김) — 오목처럼 하루 10판까지만 */
    const reward = (id, amount) => { try { const k = 'lingocard:day:' + new Date().toISOString().slice(0, 10), n = +(Pet.kv.get(k) || 0); if (n >= 10) return 0; const r = Pet.judge('lingocard:' + id, 'bonus', 'lingocard', 'LingoCard', amount); if (r && r.ok) { Pet.kv.set(k, n + 1); return amount; } } catch (e) { /* 무시 */ } return 0; };
    const cards = () => { try { const A = Pet.S.album; return A && Array.isArray(A.cards) ? A.cards.map((c) => ({ n: c.n, m: c.m, rarity: c.rarity, breed: c.breed, st: c.st })) : []; } catch (e) { return []; } };      // 내 소장 포토카드 (덱 슬롯 배정은 게임의 rules.ownedDeck)
    const bridge = { getProfile: profile, getCards: cards, soundOn: () => Sound.sfxOn !== false, close: () => close(true), back: () => back(), isOpen: () => !!ov, reward, openFriendLobby: () => friends()__LC_BRIDGE__ };
    window.LingoPetLingoCard = bridge;
    function close(byUser) { if (!ov) return; const d = ov; ov = null; try { d.close(); } catch (e) { /* 무시 */ } d.remove(); __LC_ONCLOSE__ if (byUser && app.dataset.screen !== 'ko-play-games') Shell.go(YutGames); }      // 304: 게임 첫 화면에서 뒤로 = 게임 목록
    function back() { const t = Date.now(); if (t - back0 < 400) return; back0 = t; try { const w = ov?.querySelector('iframe')?.contentWindow; if (w && typeof w.__lingocardBack === 'function') { w.__lingocardBack(); return; } } catch (e) { /* 무시 */ } close(true); }
    function open(opts) {
      if (ov) return;
      ov = document.createElement('dialog'); ov.className = 'yut-host-game lingocard-host'; ov.setAttribute('aria-label', '링고카드');
      const f = document.createElement('iframe'); f.title = '링고카드'; f.src = 'lingocard/game/play-lp01.html?host=1' + (opts && opts.online ? '&online=1' : '');
      ov.addEventListener('cancel', (e) => { e.preventDefault(); back(); });
      ov.append(f); document.body.append(ov); ov.showModal(); f.focus();
    }
    __LC_FRIENDS__
    return { open, close, back, boot: () => boot(), live: () => live(), get isOpen() { return !!ov; } };
  })();
"""
BACK_ANCHOR = "      try { const OM = window.LingoPetOmok; if (OM && OM.isOpen && OM.isOpen()) { OM.back(); return true; } } catch (e) { /* 무시 */ }      // 오목 중 뒤로 = 게임 안의 뒤로\n"
BACK = "      try { const LC = window.LingoPetLingoCard; if (LC && LC.isOpen && LC.isOpen()) { LC.back(); return true; } } catch (e) { /* 무시 */ }      // 링고카드 중 뒤로 = 게임 안의 뒤로\n"
CSS = """
.lingocard-art{position:relative;width:3.25em;height:3.25em;flex:none}
.lingocard-art img{position:absolute;top:2%;width:58%;aspect-ratio:504/704;object-fit:cover;border-radius:5px;box-shadow:0 1px 4px rgba(0,0,0,.2);border:2px solid #fff}
.lingocard-art img:first-child{left:4%;transform:rotate(-9deg)}
.lingocard-art img:last-child{right:4%;top:8%;transform:rotate(8deg)}
"""
FRIENDS_STUB = "async function friends() { throw new Error('친구 대전을 준비하고 있어요.'); }"

# ── 친구 대전 연결 (오목 OmokHost 와 같은 방식 · 링고카드 전용 함수 'lingocard' · 방·초대 표도 따로)
NET = r"""const API = __LC_API__;
    let net = null, acct = null, snap = null, card = null, joining = false, retryAt = 0, rang = null;
    const authed = () => !!(Cloud.user && Cloud.user.id);
    function toast(m) {
      let t = document.querySelector('.yut-host-status');
      if (!t) { t = document.createElement('div'); t.className = 'yut-host-status'; t.setAttribute('role', 'status'); document.body.append(t); }
      t.textContent = m; clearTimeout(t._timer); t._timer = setTimeout(() => t.remove(), 3400);
    }
    /* 친구와 하던 판(또는 기다리는 초대)이 있는지 → 링고카드 칸을 누르면 그 판으로 */
    live = () => {
      const r = snap && snap.connected && snap.room; if (!r) return false;
      if (Date.now() - Date.parse(r.updated) > 20 * 60000) return false;
      return r.status === 'playing' || (r.status === 'finished' && (r.members || []).length > 1) || (r.status === 'lobby' && ((r.waiting || []).length > 0 || (r.members || []).length > 1));      // 대기실에 둘 이상 앉아 있어도 이어서
    };
    /* 받은 초대 카드 (위쪽) · 수락하면 대국 창이 하던 판으로 열림 · 게임 창이 열려 있으면 창 안에서 받음 */
    function drawInvite() {
      const it = snap && snap.connected && snap.invites && snap.invites[0];
      if (ov || !it) { card?.remove(); card = null; return; }
      if (card && card.dataset.id === it.id) return;
      card?.remove();
      const c = document.createElement('aside'); c.className = 'yut-host-invite lingocard-invite'; c.dataset.id = it.id; c.setAttribute('aria-label', '링고카드 초대'); c.setAttribute('aria-live', 'polite');
      if (document.querySelector('.yut-host-invite:not(.lingocard-invite)')) c.style.top = 'calc(max(14px,env(safe-area-inset-top)) + 128px)';      // 다른 게임 초대 카드와 겹치지 않게
      const tx = document.createElement('strong'); tx.textContent = `${it.fromName}님의 링고카드 초대`;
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
        const { createNetwork } = await import('./lingocard/game/net.mjs?lc=7');
        if (acct !== id || net) return;
        const n = createNetwork({ base: API, getToken: () => Cloud.yutToken(), pollMs: 6000, fastMs: 6000, rules: 7, onChange: (x) => { if (n !== net) return; snap = x; drawInvite(); }, onError: () => {} });      // rules: 7 = 링고카드 20라운드 규칙을 아는 화면 (초대 수락이 새 판으로 이어짐)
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
NET_FRIENDS = "async function friends() { if (!authed()) { toast('로그인이 필요해요.'); return; } toast('친구 대전을 준비하고 있어요.'); }"      # 게임 창이 로그인·목록을 직접 처리 — 이 호출은 로그인 안내용
NET_BOOT = "    LingoCardHost.boot();      // 링고카드 초대 받기\n"


def html(text, api="https://adswurfrdfyvkktdxgoo.supabase.co", net=None):
    assert text.count(TILE_ANCHOR) == 1, 'lingocard: tile anchor'
    text = text.replace(TILE_ANCHOR, TILE_ANCHOR + TILE)
    assert text.count(HOST_ANCHOR) == 1, 'lingocard: host anchor'
    host = HOST
    n = net if net is not None else ({'net': NET.replace('__LC_API__', json.dumps(api)), 'bridge': NET_BRIDGE, 'onclose': NET_ONCLOSE, 'friends': NET_FRIENDS, 'boot': NET_BOOT} if api else {})
    host = host.replace('__LC_NET__', n.get('net', '')).replace('__LC_BRIDGE__', n.get('bridge', '')).replace('__LC_ONCLOSE__', n.get('onclose', '')).replace('__LC_FRIENDS__', n.get('friends', FRIENDS_STUB))
    text = text.replace(HOST_ANCHOR, host + HOST_ANCHOR)
    if n.get('boot'):
        boot_anchor = "    OmokHost.boot();      // 오목 초대 받기\n"
        assert text.count(boot_anchor) == 1, 'lingocard: boot anchor'
        text = text.replace(boot_anchor, boot_anchor + n['boot'])
    assert text.count('\n</head>') == 1, 'lingocard: css anchor'
    text = text.replace('\n</head>', '\n<style>' + CSS + '</style>\n</head>')
    assert text.count(BACK_ANCHOR) == 1, 'lingocard: back anchor'
    return text.replace(BACK_ANCHOR, BACK_ANCHOR + BACK)

