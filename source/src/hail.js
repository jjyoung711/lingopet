  /* ───────── 293단계: 한글 우박 (둘이 하는 타자 게임) ─────────
     · 글자 없는 화면: 하늘에서 단어 돌이 떨어지고, 치면 '빡' 깨져서 상대 칸으로 '슝' → '팍' 박힘. 땅에 닿으면 '쿵' 하트 하나
     · 하트 4개 · 먼저 다 잃으면 짐 · 친구와 이기면 +30코인 (30초 넘게 한 판, 하루 10번까지)
     · 연결: Supabase Realtime (Broadcast·Presence) — 데이터베이스를 거치지 않고 중계만 해서 빠름
     · 로봇 연습(코인 없음) · 규칙 계산은 HailEngine (test/hail_sim.mjs로 500판 시험) */
  const Hail = (() => {
    const WORDS = [...new Set(HAIL_WORDS)].filter((w) => w.length >= 2 && w.length <= 5);
    const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
    const X = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const IC = {
      team: '<svg viewBox="0 0 28 28" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="11" r="3.4"/><path d="M3 22.5c.7-3.6 3.2-5.5 6.5-5.5s5.8 1.9 6.5 5.5"/><circle cx="17.5" cy="12" r="2.8"/><path d="M17.2 17.3c2.8.2 4.6 1.9 5.3 4.9"/></g><circle cx="21.5" cy="6.5" r="5" fill="#E0785C"/><path d="M21.5 4v5M19 6.5h5" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',      // 298: 윷놀이 친구 초대 단추와 같은 그림
      ai: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 9V5" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle class="hl-ant" cx="24" cy="4.4" r="2.8" fill="#7CF2D6"/><rect x="8" y="10" width="32" height="25" rx="10" fill="#fff"/><rect x="12.5" y="15" width="23" height="14" rx="7" fill="#26304A"/><g class="hl-eyes"><rect x="16.2" y="19" width="4.6" height="6" rx="2.3" fill="#7CF2D6"/><rect x="27.2" y="19" width="4.6" height="6" rx="2.3" fill="#7CF2D6"/></g><rect x="4" y="17.5" width="4" height="9" rx="2" fill="#fff" opacity=".85"/><rect x="40" y="17.5" width="4" height="9" rx="2" fill="#fff" opacity=".85"/><path d="M17 40.5h14" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/></svg>',      // 298: AI 상대 (눈이 깜박이고 안테나가 반짝)
      speed: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 13l6-6 6 6M6 19l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
      heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 2.9 4.5 6.6 4.5c2.2 0 3.6 1.2 5.4 3.2 1.8-2 3.2-3.2 5.4-3.2 3.7 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"/></svg>',
      bot: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="7.5" width="15" height="11" rx="4" fill="currentColor"/><circle cx="9.5" cy="13" r="1.7" fill="#fff"/><circle cx="14.5" cy="13" r="1.7" fill="#fff"/><path d="M12 7.5V4.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="3.6" r="1.6" fill="currentColor"/></svg>',
      again: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M4 4v4.5h4.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      ok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      crown: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" fill="#FFC93C" stroke="#E39B16" stroke-width="1.4" stroke-linejoin="round"/></svg>',
      plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>',
      wait: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="18" cy="12" r="2" fill="currentColor"/></svg>',
      broken: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 2.9 4.5 6.6 4.5c2.2 0 3.6 1.2 5.4 3.2l-1.4 3.4 2.6 2-1.6 3.6 2.2-3.8-2.4-2 1.6-3.2c1.7-1.8 3.1-3.2 5.2-3.2 3.7 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z" fill="#C9C2BA"/></svg>',
    };
    const PRIZE = 30, MIN_SEC = 30, DAY_CAP = 10, SILENT = 20000, FLY = 460;
    const meId = () => { try { return (Cloud.user && Cloud.user.id) || window.__hailMe || null; } catch (e) { return window.__hailMe || null; } };      // __hailMe: 시험용
    const myPet = () => { try { const D = Pet.S.dog; if (!D) return null; let k = ''; try { k = typeof Baby !== 'undefined' ? Baby.key(D.breed) : ''; } catch (e) { k = ''; } return { breed: D.breed, k }; } catch (e) { return null; } };
    const myNick = () => { try { return (Rank.mine().nick || Pet.S.dog.name || '').slice(0, 20); } catch (e) { return ''; } };
    const petFig = (p, cls) => { try { return Rank.petFig(p, cls || ''); } catch (e) { return ''; } };
    const sfxOn = () => { try { return Sound.sfxOn !== false; } catch (e) { return true; } };

    /* ── 소리: 빡(깨짐) · 슝(날아감) · 팍(박힘) · 쿵(땅) — 웹오디오로 짧게 ── */
    function ac() { try { return Sound.ensureCtx ? Sound.ensureCtx() : null; } catch (e) { return null; } }
    function noise(c, dur) { const b = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * dur)), c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; return s; }
    function env(c, node, peak, a, d) { const g = c.createGain(), t = c.currentTime; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); node.connect(g); g.connect(c.destination); return g; }
    const SFX = {
      crack() { const c = ac(); if (!c || !sfxOn()) return; const n = noise(c, 0.12), f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 0.9; n.connect(f); env(c, f, 0.9, 0.004, 0.11); n.start();
        const o = c.createOscillator(); o.type = 'square'; o.frequency.setValueAtTime(900, c.currentTime); o.frequency.exponentialRampToValueAtTime(240, c.currentTime + 0.07); env(c, o, 0.18, 0.003, 0.07); o.start(); o.stop(c.currentTime + 0.1); },
      whoosh() { const c = ac(); if (!c || !sfxOn()) return; const n = noise(c, 0.42), f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(500, c.currentTime); f.frequency.exponentialRampToValueAtTime(3400, c.currentTime + 0.36); n.connect(f); env(c, f, 0.45, 0.09, 0.32); n.start(); },
      smack() { const c = ac(); if (!c || !sfxOn()) return; const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(220, c.currentTime); o.frequency.exponentialRampToValueAtTime(70, c.currentTime + 0.14); env(c, o, 0.8, 0.004, 0.16); o.start(); o.stop(c.currentTime + 0.2);
        const n = noise(c, 0.08), f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1500; n.connect(f); env(c, f, 0.5, 0.002, 0.07); n.start(); },
      boom() { const c = ac(); if (!c || !sfxOn()) return; const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(130, c.currentTime); o.frequency.exponentialRampToValueAtTime(38, c.currentTime + 0.42); env(c, o, 1, 0.006, 0.5); o.start(); o.stop(c.currentTime + 0.55);
        const n = noise(c, 0.3), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520; n.connect(f); env(c, f, 0.7, 0.005, 0.28); n.start(); },
      /* 297단계: 와장창 — 돌이 부서지는 소리 (짧은 쿵 + 금 가는 소리 + 조각이 흩어지는 작은 딸깍들) */
      shatter() { const c = ac(); if (!c || !sfxOn()) return; const t = c.currentTime;
        const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.12); env(c, o, 0.55, 0.003, 0.13); o.start(); o.stop(t + 0.16);
        const n = noise(c, 0.32), f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1800; n.connect(f); env(c, f, 0.75, 0.002, 0.3); n.start();
        const n2 = noise(c, 0.2), f2 = c.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 900; f2.Q.value = 0.7; n2.connect(f2); env(c, f2, 0.6, 0.002, 0.18); n2.start();
        for (let i = 0; i < 6; i++) { const d = 0.05 + i * 0.035 + Math.random() * 0.03, k = c.createOscillator(), g = c.createGain(); k.type = 'square'; k.frequency.value = 1800 + Math.random() * 2600; g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.09, t + d + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.03); k.connect(g); g.connect(c.destination); k.start(t + d); k.stop(t + d + 0.04); } },
      /* 297단계: 쾅 — 보낸 돌이 상대 칸에 꽂힘 */
      slam() { const c = ac(); if (!c || !sfxOn()) return; const t = c.currentTime, o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.3); env(c, o, 0.95, 0.003, 0.34); o.start(); o.stop(t + 0.38);
        const n = noise(c, 0.22), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400; n.connect(f); env(c, f, 0.7, 0.002, 0.2); n.start(); },
      miss() { const c = ac(); if (!c || !sfxOn()) return; const o = c.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(260, c.currentTime); o.frequency.exponentialRampToValueAtTime(150, c.currentTime + 0.12); env(c, o, 0.25, 0.004, 0.12); o.start(); o.stop(c.currentTime + 0.15); },
      tick() { try { Sound.tick ? Sound.tick() : Sound.tap(); } catch (e) { /* 무시 */ } },
      up() { const c = ac(); if (!c || !sfxOn()) return; const t = c.currentTime; [523, 659, 784].forEach((f, i) => { const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t + i * 0.07); g.gain.exponentialRampToValueAtTime(0.22, t + i * 0.07 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.07 + 0.16); o.connect(g); g.connect(c.destination); o.start(t + i * 0.07); o.stop(t + i * 0.07 + 0.2); }); },      // 298: 단계가 오를 때
      win() { try { Sound.fanfare(); } catch (e) { /* 무시 */ } },
      lose() { try { Sound.fail ? Sound.fail() : Sound.error(); } catch (e) { /* 무시 */ } },
    };

    /* ── 연결: 진짜(Supabase Realtime) · 시험(BroadcastChannel, window.__hailFake) ── */
    async function chan(name, key) {
      const ls = {}, pres = [];
      const fire = (ev, p) => (ls[ev] || []).forEach((f) => { try { f(p); } catch (e) { console.warn('hail', e); } });
      if (window.__hailFake) {      // 같은 브라우저의 두 탭끼리 (Playwright 시험)
        const bc = new BroadcastChannel('hail:' + name), here = {}; let meta = null, iv = 0;
        const sync = () => { const now = Date.now(); for (const k in here) if (now - here[k].at > 4000) delete here[k]; pres.forEach((f) => f(Object.values(here).map((x) => x.meta))); };
        bc.onmessage = (e) => { const m = e.data; if (m.kind === 'here') { here[m.key] = { meta: m.meta, at: Date.now() }; sync(); } else if (m.kind === 'gone') { delete here[m.key]; sync(); } else fire(m.ev, m.p); };
        return { on(ev, f) { (ls[ev] ||= []).push(f); return this; }, onPresence(f) { pres.push(f); },
          send(ev, p) { setTimeout(() => bc.postMessage({ ev, p }), window.__hailLag || 0); },
          track(m) { meta = Object.assign({ key }, m); const beat = () => bc.postMessage({ kind: 'here', key, meta }); beat(); clearInterval(iv); iv = setInterval(() => { beat(); sync(); }, 1500); },
          close() { clearInterval(iv); try { bc.postMessage({ kind: 'gone', key }); bc.close(); } catch (e) { /* 무시 */ } } };
      }
      const ch = await Cloud.channel(name, { config: { broadcast: { self: false }, presence: { key } } });
      let meta = null, joined = false;
      const api = {
        on(ev, f) { (ls[ev] ||= []).push(f); return api; }, onPresence(f) { pres.push(f); },
        send(ev, p) { if (joined) ch.send({ type: 'broadcast', event: 'm', payload: { ev, p } }).catch(() => {}); },
        track(m) { meta = Object.assign({ key }, m); if (joined) ch.track(meta).catch(() => {}); },
        close() { Cloud.dropChannel(ch); },
      };
      ch.on('broadcast', { event: 'm' }, ({ payload }) => { if (payload && payload.ev) fire(payload.ev, payload.p); });
      ch.on('presence', { event: 'sync' }, () => { const st = ch.presenceState(), list = []; for (const k in st) if (st[k] && st[k][0]) list.push(st[k][0]); pres.forEach((f) => f(list)); });
      await new Promise((ok) => { let done = false; const t = setTimeout(() => { if (!done) { done = true; ok(); } }, 6000); ch.subscribe((s) => { if (s === 'SUBSCRIBED' && !done) { done = true; joined = true; clearTimeout(t); if (meta) ch.track(meta).catch(() => {}); ok(); } }); });
      return api;
    }

    /* ───────── 앱 전체 접속 표 — 친구가 앱 어디에 있든(토익 푸는 중이어도) 접속으로 뜨고 초대를 받음 (듀얼과 같음) ───────── */
    let hub = null, hubP = null;      // hub = { ch, online: [{key,nick,pet,busy,at}], uid } · hubP = 연결 중인 약속 (대기실이 같이 기다림)
    function hubOn() { if (hub || !meId()) return Promise.resolve(); return hubP || (hubP = hubConnect().finally(() => { hubP = null; })); }
    async function hubConnect() {
      const uid = meId();
      try {
        const ch = await chan('lp-hail-hub', uid), H = hub = { ch, online: [], uid };
        ch.onPresence((list) => {
          if (hub !== H) return; H.online = list.filter((m) => m && m.key && m.key !== uid);
          if (lobby) { lobby.online = H.online; H.online.forEach((m) => lobby.people.set(m.key, { nick: m.nick || '', pet: m.pet || null, busy: !!m.busy })); drawFriends(); drawInv(); }
        });
        ch.on('friend', (p) => { if (p && p.to === uid && lobby) loadRel().then(drawFriends); });      // 친구 신청·수락이 오면 바로 다시 그림
        ch.on('invite', (p) => { if (p && p.to === uid && !Game.on()) askInvite(p); });      // 앱 어디서든 초대 카드
        ch.on('answer', (p) => { if (!p || p.to !== uid || !lobby || lobby.inviteTo !== p.from) return; lobby.inviteTo = null; drawFriends(); drawInv(); if (p.ok) { closeInv(); } if (p.ok) Game.start({ match: p.match, host: true, op: p.from, opNick: p.nick, opPet: p.pet }); else SFX.miss(); });
        hubTrack(false);
      } catch (e) { console.warn('hail hub', e); hub = null; }
    }
    function hubTrack(busy) { if (hub) hub.ch.track({ nick: myNick(), pet: myPet(), busy: !!busy, at: lobby ? 'hail' : '' }); }      // at: 'hail' = 우박 대기실에 있음
    function hubOff() { if (hub) { const h = hub; hub = null; try { h.ch.close(); } catch (e) { /* 무시 */ } } }
    function boot() { if (meId()) hubOn(); try { Cloud.onChange(() => { if (meId()) hubOn(); else hubOff(); }); } catch (e) { /* 무시 */ } }

    /* ───────── 대기실: 친구 펫을 누르면 초대 · 로봇 = 연습 ───────── */
    const toGames = () => { if (typeof YutGames !== 'undefined') Shell.go(YutGames); else Shell.go(Room, {}); };      // 게임 목록(Play Games)으로
    let lobby = null;      // { ch, friends: Map(id → {nick, pet}), online: Set, inviteTo, inviteT, el }
    const Lobby = {
      id: 'hail',
      async mount(v) {
        Shell.title(''); Shell.back(() => toGames()); try { Sound.song('calm'); } catch (e) { /* 무시 */ }      // 304: 뒤로 = 게임 목록 (옛 296: 펫 방)
        v.classList.remove('scroll');
        const sec = mk('section', 'hl-lobby', `<div class="hl-sky">${[0, 1, 2, 3, 4].map((k) => `<i class="hl-hail h${k}"></i>`).join('')}</div>
          <div class="hl-friends" role="list"></div>
          <div class="hl-floor"><div class="hl-me"></div></div>
          <div class="hl-intro"><h1 class="ask-title" aria-label="한글 우박 한 판?"><span class="l1">한글 우박</span><span class="l2">한 판?</span></h1><div class="ask-row">${meId() ? `<button class="hl-inv" type="button" aria-label="Invite">${IC.team}</button>` : ''}<button class="hl-bot" type="button" aria-label="AI"><span class="hl-ai">${IC.ai}</span><b>AI</b></button></div></div>`);      // 시작 화면: 윷놀이·고스톱·오목과 같은 제목 + 친구(왼쪽) · AI(오른쪽)
        v.appendChild(sec);
        const me = sec.querySelector('.hl-me'), fig = Cheer.poseEl((Cheer.posesOf()[0]) || 'pom', 120); if (fig) me.appendChild(fig);
        sec.querySelector('.hl-bot').addEventListener('click', () => { Sound.tap(); Game.start({ bot: true }); });
        { const iv = sec.querySelector('.hl-inv'); if (iv) iv.addEventListener('click', () => { Sound.tap(); openInv(); }); }      // 298: 윷놀이와 같은 친구 초대 단추
        lobby = { el: sec, people: new Map(), rel: new Map(), online: [], ch: null, inviteTo: null, asked: new Set() };
        const uid = meId(); if (!uid) return;
        try {
          await loadRel();
          if (!lobby || lobby.el !== sec) return;
          await hubOn();
          if (!lobby || lobby.el !== sec || !hub) return;
          lobby.ch = hub.ch; lobby.online = hub.online; hub.online.forEach((m) => lobby.people.set(m.key, { nick: m.nick || '', pet: m.pet || null, busy: !!m.busy }));
          hubTrack(false); drawFriends(); drawInv();
        } catch (e) { console.warn('hail lobby', e); }
      },
      unmount() { if (lobby) clearTimeout(lobby.inviteT); lobby = null; hubTrack(Game.on()); document.querySelectorAll('.hl-ask,.hl-sheet').forEach((x) => x.remove()); },
    };
    async function loadRel() {      // 친구 관계: friend · in(나에게 신청) · out(내가 신청)
      if (!lobby) return; if (window.__hailRel) { lobby.rel = new Map(Object.entries(window.__hailRel)); return; }      // 시험용
      try { const l = await Friends.load(true); lobby.rel = new Map(l.map((f) => [f.other, f.rel])); } catch (e) { /* 무시 */ }
    }
    /* 296단계: 대기실에 들어온 사람 모두 — 친구는 누르면 초대 · 친구가 아니면 ＋(신청) · 나에게 신청했으면 ✓(수락) · 신청 중이면 ··· */
    function drawFriends() {
      if (!lobby) return; const box = lobby.el.querySelector('.hl-friends'); box.innerHTML = '';
      const rank = (id) => ({ friend: 0, in: 1, out: 2 }[lobby.rel.get(id)] ?? 3);
      for (const m of lobby.online.filter((x) => lobby.rel.get(x.key) === 'friend' || x.at === 'hail').sort((a, b) => rank(a.key) - rank(b.key))) {
        const id = m.key, r = lobby.rel.get(id) || null, f = lobby.people.get(id) || {};
        const badge = r === 'friend' ? '' : r === 'in' ? `<i class="hl-badge2 ok">${IC.ok}</i>` : r === 'out' || lobby.asked.has(id) ? `<i class="hl-badge2 wait">${IC.wait}</i>` : `<i class="hl-badge2 add">${IC.plus}</i>`;
        const b = mk('button', 'hl-fr' + (lobby.inviteTo === id ? ' wait' : '') + (r === 'friend' ? ' fr' : ' stranger') + (f.busy ? ' busy' : ''), `<span class="hl-fig">${petFig(f.pet, 'hl-pf')}${badge}</span><b>${X(f.nick)}</b>`); b.type = 'button'; b.setAttribute('role', 'listitem');
        b.addEventListener('click', async () => {
          if (r === 'friend') { invite(id); return; }
          if (r === 'out' || lobby.asked.has(id)) return;
          Sound.tap();
          try {
            if (r === 'in') await Cloud.answer(id, true); else { await Cloud.request(id); lobby.asked.add(id); }
            lobby.ch.send('friend', { from: meId(), to: id });
            await loadRel(); drawFriends(); try { Sound.success(); } catch (e) { /* 무시 */ }
          } catch (e) { SFX.miss(); }
        });
        box.appendChild(b);
      }
    }
    function invite(id) {
      if (!lobby || !lobby.ch || lobby.inviteTo) return; const f = lobby.people.get(id) || {};
      if (f.busy || !lobby.online.some((m) => m.key === id)) return;
      Sound.tap(); lobby.inviteTo = id; drawFriends(); drawInv();
      lobby.ch.send('invite', { from: meId(), to: id, match: Math.random().toString(36).slice(2, 10), nick: myNick(), pet: myPet() });
      clearTimeout(lobby.inviteT); lobby.inviteT = setTimeout(() => { if (lobby && lobby.inviteTo === id) { lobby.inviteTo = null; drawFriends(); drawInv(); } }, 20000);
    }
    /* 298단계: 친구 초대 단추 → 친구 목록 (윷놀이와 같은 줄: 펫 · 이름 · 접속 점 · ＋) — 한글 우박에 들어와 있는 친구만 초대할 수 있음 */
    async function openInv() {
      if (!lobby) return; document.querySelectorAll('.hl-sheet').forEach((x) => x.remove());
      const sh = mk('div', 'hl-sheet', `<div class="hl-sheetc"><i class="hl-grip"></i><div class="hl-frs"></div></div>`);
      document.body.appendChild(sh); lobby.sheet = sh;
      sh.addEventListener('click', (e) => { if (e.target === sh) closeInv(); });
      let gy = null; const grip = sh.querySelector('.hl-sheetc');
      grip.addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) gy = e.clientY; }); grip.addEventListener('pointermove', (e) => { if (gy != null && e.clientY - gy > 40) { gy = null; closeInv(); } }); grip.addEventListener('pointerup', () => { gy = null; });
      drawInv();
      try {
        if (window.__hailBoard) lobby.board = new Map(Object.entries(window.__hailBoard));      // 시험용
        else { await loadRel(); const ids = [...lobby.rel].filter(([, r]) => r === 'friend').map(([id]) => id); const rows = ids.length ? await Cloud.boardOf(ids) : []; lobby.board = new Map(rows.map((r) => [r.user_id, { nick: r.nick || '', pet: r.pet || null }])); }
      } catch (e) { lobby.board = lobby.board || new Map(); }
      drawInv();
    }
    function closeInv() { if (lobby && lobby.sheet) { const sh = lobby.sheet; lobby.sheet = null; sh.classList.add('out'); setTimeout(() => sh.remove(), 220); } }
    function drawInv() {
      if (!lobby || !lobby.sheet) return; const box = lobby.sheet.querySelector('.hl-frs');
      const on = new Set(lobby.online.map((m) => m.key)), ids = new Set([...(lobby.board || new Map()).keys(), ...[...lobby.rel].filter(([, r]) => r === 'friend').map(([id]) => id)]);
      const list = [...ids].filter((id) => lobby.rel.get(id) === 'friend').map((id) => { const b = (lobby.board && lobby.board.get(id)) || {}, p = lobby.people.get(id) || {}; return { id, nick: p.nick || b.nick || '', pet: p.pet || b.pet || null, on: on.has(id), busy: !!p.busy }; })
        .sort((a, b) => Number(b.on && !b.busy) - Number(a.on && !a.busy) || Number(b.on) - Number(a.on) || a.nick.localeCompare(b.nick));
      box.innerHTML = list.length ? '' : `<div class="hl-frs0">${IC.team}</div>`;
      for (const f of list) {
        const asked = lobby.inviteTo === f.id, can = f.on && !f.busy && !lobby.inviteTo;
        const row = mk('div', 'hl-frow' + (asked ? ' wait' : ''), `<span class="hl-fig">${petFig(f.pet, 'hl-pf')}</span><b>${X(f.nick)}</b><i class="hl-dot${f.on ? ' on' : ''}${f.busy ? ' busy' : ''}"></i><button type="button" class="hl-plus" aria-label="Invite"${can || asked ? '' : ' disabled'}>${asked ? IC.wait : IC.plus}</button>`);
        row.querySelector('.hl-plus').addEventListener('click', () => invite(f.id));
        box.appendChild(row);
      }
    }
    function askInvite(p) {
      document.querySelectorAll('.hl-ask').forEach((x) => x.remove());
      const a = mk('div', 'hl-ask', `<div class="hl-card"><span class="hl-fig">${petFig(p.pet, 'hl-pf')}</span><b>${X(p.nick)}</b><div class="hl-row"><button class="hl-no" type="button" aria-label="No">${IC.x}</button><button class="hl-yes" type="button" aria-label="Yes">${IC.ok}</button></div></div>`);
      document.body.appendChild(a); SFX.tick();
      const answer = (ok) => { a.remove(); if (!hub) return; hub.ch.send('answer', { from: meId(), to: p.from, ok, match: p.match, nick: myNick(), pet: myPet() }); if (ok) Game.start({ match: p.match, host: false, op: p.from, opNick: p.nick, opPet: p.pet }); };
      a.querySelector('.hl-yes').addEventListener('click', () => { Sound.tap(); answer(true); });
      a.querySelector('.hl-no').addEventListener('click', () => { Sound.tap(); answer(false); });
      setTimeout(() => { if (a.isConnected) a.remove(); }, 20000);
    }

    /* ───────── 게임 화면 (전체 화면 위에 덮음) ───────── */
    const Game = (() => {
      let G = null;
      const on = () => !!G;
      function layout() {      // 자판이 올라오면 보이는 높이에 맞춤
        if (!G) return; const vv = window.visualViewport, H = vv ? vv.height : innerHeight, T = vv ? vv.offsetTop : 0;
        G.el.style.height = H + 'px'; G.el.style.top = T + 'px';
        G.el.classList.toggle('kb', H < 560); G.el.classList.toggle('kb2', H < 430);      // 자판이 올라오면: 바닥 = 자판 바로 위 · 위·아래 줄을 얇게
      }
      function start(o) {
        if (G) stop(true);
        document.querySelectorAll('.hl-sheet,.hl-ask').forEach((x) => x.remove());
        if (o.bot && !o.match) o = Object.assign({}, o, { match: 'bot-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) });      // 298: AI를 이겨도 30코인 (한 판에 한 번)
        /* 297단계: 하얀 바탕 · 두 칸 같은 크기 · 오른쪽 아래에 두 펫이 마주 보고 응원 */
        /* 300단계: 위 = 경주 게이지(내 펫 · 상대 소라색 표식 · 결승선) · 내 칸 연한 핑크 / 상대 칸 소라색 · 하트는 각 칸 위 · 응원 펫은 각자 자기 칸에서 */
        const el = mk('div', 'hl-game', `<div class="hl-top"><button class="hl-x" type="button" aria-label="Exit">${IC.x}</button><div class="hl-lv" aria-label="Level">${IC.speed}<b>1</b></div></div>
          <div class="hl-fields"><div class="hl-f me"><div class="hl-hearts me"></div><div class="hl-pet me"><div class="hl-hop"></div></div><div class="hl-stones"></div><div class="hl-ground"></div></div><div class="hl-f op"><div class="hl-hearts op"></div><div class="hl-pet op"><div class="hl-hop op"></div></div><div class="hl-stones"></div><div class="hl-ground"></div></div></div>
          <div class="hl-bar"><label class="hl-type"><input class="hl-in" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" lang="ko" aria-label="Type"></label></div>
          <div class="hl-count" aria-hidden="true"></div>`);
        document.body.appendChild(el);
        const me = HailEngine.create({ words: WORDS, prefix: 'm' });
        G = { o, el, me, op: { stones: new Map(), hearts: HailEngine.HEARTS }, raf: 0, last: 0, phase: 'wait', result: null, lastHeard: Date.now(), hb: 0, opDeadAt: null, startAt: 0, mine: new Map(), bot: null, ch: null, poseI: 0, poseT: 0, pend: null };
        G.inp = el.querySelector('.hl-in');
        G.rMe = 0; G.rOp = 0;      // 달리기 경주 게이지는 없앰 (race()는 G.race가 없으면 그냥 지나감)
        hearts(); petPose('pom'); opFig();
        el.querySelector('.hl-x').addEventListener('click', () => { Sound.tap(); quitAsk(); });
        el.addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) setTimeout(() => G && G.inp.focus({ preventScroll: true }), 0); });
        G.inp.addEventListener('input', onType); G.inp.addEventListener('compositionend', onType);
        G.inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (G.inp.value.trim() && !tryWord(G.inp.value)) { wrong(); } } });
        if (window.visualViewport) { G.vv = () => layout(); visualViewport.addEventListener('resize', G.vv); visualViewport.addEventListener('scroll', G.vv); }
        layout(); G.inp.focus({ preventScroll: true });
        hubTrack(true);
        if (o.bot) { setupBot(); countdown(); }
        else connect();
        window.__hail = G;      // 확인용
      }
      /* ── 상대: 로봇 ── */
      function setupBot() {
        const be = HailEngine.create({ words: WORDS, prefix: 'b' }), think = HailEngine.bot(be, { tpm: 360 });      // 로봇 = 조금 느린 사람 (분당 360타)
        G.bot = { be, think };
        G.send = (ev, p) => setTimeout(() => G && G.bot && fromBot(ev, p), 0);      // 내가 보낸 것 → 로봇
        G.op.fig = { breed: 'robot' };
      }
      function fromBot(ev, p) {
        if (ev === 'atk') G.bot.be.receive(p.w);
        if (ev === 'dead' && !G.bot.be.S.over) { G.bot.be.stop(); }
      }
      /* ── 상대: 친구 (실시간) ── */
      async function connect() {
        const me0 = G;
        try {
          const ch = await chan('hail:' + G.o.match, meId());
          if (G !== me0) { ch.close(); return; }
          G.ch = ch; G.send = (ev, p) => ch.send(ev, p);
          ch.on('hi', () => { G.lastHeard = Date.now(); if (G.o.host && G.phase === 'wait') { G.send('go', {}); countdown(); } });
          ch.on('go', () => { G.lastHeard = Date.now(); if (G.phase === 'wait') countdown(); });
          ['hb', 'sp', 'rm', 'atk', 'dead', 'over', 'bye'].forEach((ev) => ch.on(ev, (p) => { if (G === me0) onNet(ev, p || {}); }));
          const hello = () => { if (G === me0 && G.phase === 'wait') { G.send('hi', {}); setTimeout(hello, 900); } };
          hello();
          setTimeout(() => { if (G === me0 && G.phase === 'wait') stop(); }, 25000);      // 상대가 안 들어옴
        } catch (e) { console.warn('hail connect', e); stop(); }
      }
      function onNet(ev, p) {
        G.lastHeard = Date.now();
        if (ev === 'sp') { G.op.stones.set(p.id, { id: p.id, w: p.w, x: p.x, y0: p.y, v: p.v, kind: p.kind, t0: performance.now(), el: null }); }
        else if (ev === 'hb' && Array.isArray(p.st)) { const now = performance.now(); for (const [id, y, v] of p.st) { const s = G.op.stones.get(id); if (s && typeof y === 'number') { s.y0 = y; s.t0 = now; if (typeof v === 'number' && v > 0) s.v = v; } } }      // 298: 속도도 같이 (단계가 오르면 빨라짐)
        else if (ev === 'rm') { const s = G.op.stones.get(p.id); if (s) { burst(s, p.hit ? 'ground' : 'crack', 'op'); G.op.stones.delete(p.id); if (!p.hit) opCheer(); } if (!p.hit) { G.rOp++; race(); } if (p.hearts != null) { G.op.hearts = p.hearts; hearts(); } }
        else if (ev === 'atk') { incoming(p.w); }
        else if (ev === 'dead') { G.opDeadAt = p.at; decide({ t: 'dead', at: p.at }); }
        else if (ev === 'over') { decide({ t: 'over' }); }
        else if (ev === 'bye') { if (G.phase === 'play') decide({ t: 'left' }); else if (G.phase === 'wait') stop(); }
      }
      /* ── 시작: 3·2·1 ── */
      function countdown() {
        if (!G || G.phase !== 'wait') return; G.phase = 'count';
        const c = G.el.querySelector('.hl-count'); let n = 3;
        const tick = () => {
          if (!G) return;
          if (n === 0) { c.textContent = ''; c.classList.remove('on'); G.phase = 'play'; G.startAt = Date.now(); G.lastHeard = Date.now(); G.last = performance.now(); loop(); return; }
          c.textContent = n; c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); SFX.tick(); n--; setTimeout(tick, 800);
        };
        tick();
      }
      /* ── 한 장면 ── */
      function loop() {
        if (!G || G.phase !== 'play') return;
        const now = performance.now(), dt = Math.min(0.25, (now - G.last) / 1000); G.last = now;
        G.me.step(dt);
        if (G.bot) { if (!G.bot.be.S.over) { G.bot.be.step(dt); G.bot.think(dt); } botEvents(); }
        else if ((G.hb -= dt) <= 0) { G.hb = 1.5; G.send('hb', { st: G.me.S.stones.map((x) => [x.id, +x.y.toFixed(3), +x.v.toFixed(4)]) }); }      // 297: 내 돌 자리도 같이 (상대 화면이 실시간으로 맞게)
        myEvents();
        if (!G) return;
        if (!G.bot && G.phase === 'play' && Date.now() - G.lastHeard > SILENT) decide({ t: 'left' });
        if (!G) return;
        draw(now);
        petTick(dt);
        G.raf = requestAnimationFrame(loop);
      }
      function myEvents() {
        for (const e of G.me.drain()) {
          if (e.type === 'spawn') { G.send('sp', { id: e.stone.id, w: e.stone.w, x: e.stone.x, y: e.stone.y, v: e.stone.v, kind: e.stone.kind }); }
          else if (e.type === 'clear') {      // 297: 와장창 부서짐 · 상대가 보낸 돌은 그냥 없어짐 (되돌려 보내지 않음)
            const s = e.stone; burst(s, 'crack', 'me'); G.send('rm', { id: s.id }); petCheer(); G.rMe++; race();
            if (s.kind !== 'sent') { fly(s, 'me'); setTimeout(() => G && G.phase === 'play' && G.send('atk', { w: s.w }), FLY - 60); }
          }
          else if (e.type === 'hit') { burst(e.stone, 'ground', 'me'); G.send('rm', { id: e.stone.id, hit: 1, hearts: e.hearts }); hearts(true); SFX.boom(); shake(G.el.querySelector('.hl-f.me'), 'big'); petOuch(); }
          else if (e.type === 'dead') { G.send('dead', { at: e.t }); decide({ t: 'self-dead' }); }
          else if (e.type === 'level') { G.hb = 0; levelUp(e.lv); }      // 298: 15초마다 한 단계 빨라짐 → 바로 상대에게 새 속도
        }
      }
      function botEvents() {      // 로봇 칸도 내 칸과 같은 모양으로 그리고, 로봇이 깬 돌은 내게 옴
        const B = G.bot.be;
        for (const e of B.drain()) {
          if (e.type === 'spawn') G.op.stones.set(e.stone.id, { id: e.stone.id, w: e.stone.w, x: e.stone.x, kind: e.stone.kind, ref: e.stone, el: null });      // 297: 로봇 돌의 자리를 실시간으로 (예전: 처음 자리에 멈춰 보였음)
          else if (e.type === 'clear') { const s = G.op.stones.get(e.stone.id); if (s) { burst(s, 'crack', 'op'); G.op.stones.delete(e.stone.id); } opCheer(); G.rOp++; race(); if (e.stone.kind !== 'sent') opFly(e.stone); }
          else if (e.type === 'hit') { const s = G.op.stones.get(e.stone.id); if (s) { burst(s, 'ground', 'op'); G.op.stones.delete(e.stone.id); } G.op.hearts = e.hearts; hearts(); }
          else if (e.type === 'dead') { G.opDeadAt = e.t; decide({ t: 'dead', at: e.t }); }
        }
      }
      /* ── 치기 ── */
      const norm = (x) => String(x || '').normalize('NFC').replace(/\s+/g, '');
      function tryWord(v) { if (!G || G.phase !== 'play') return false; return !!G.me.type(v); }
      function onType(e) {
        if (!G) return; const v = norm(G.inp.value);
        if (!v || G.phase !== 'play') return;
        if (G.me.S.stones.some((s) => s.w === v) && tryWord(v)) {
          G.inp.value = ''; G.clearAfter = v;
          requestAnimationFrame(() => { if (G && norm(G.inp.value) === G.clearAfter) G.inp.value = ''; });      // 자판이 마지막 글자를 다시 넣는 경우
          setTimeout(() => { if (G) G.clearAfter = null; }, 300);
          return;
        }
        if (e && e.type === 'compositionend' && G.clearAfter && norm(G.inp.value) === G.clearAfter) G.inp.value = '';
        const pre = G.me.S.stones.some((s) => s.w.startsWith(v.slice(0, -1)) || s.w.startsWith(v));
        G.el.querySelector('.hl-type').classList.toggle('off', !pre && v.length > 0);
      }
      function wrong() { SFX.miss(); const t = G.el.querySelector('.hl-type'); shake(t, 'small'); G.inp.value = ''; t.classList.remove('off'); }
      /* ── 297단계: 공격 — 깬 돌이 불붙은 돌로 큰 포물선을 그리며 날아가(꼬리) 상대 칸 꼭대기에 '쾅' 꽂힘 (번쩍 · 흔들림) ── */
      function launch(from, to, x0, y0, side, done) {
        const fr = from.getBoundingClientRect(), tr = to.getBoundingClientRect();
        const x1 = tr.left + tr.width * (0.3 + Math.random() * 0.4), y1 = tr.top + 24, peak = Math.min(y0, y1) - 70 - Math.random() * 30, mx = (x0 + x1) / 2;
        const path = [{ transform: `translate(${x0}px,${y0}px) scale(1.15) rotate(0deg)` }, { transform: `translate(${mx}px,${peak}px) scale(1.35) rotate(-200deg)`, offset: 0.45 }, { transform: `translate(${x1}px,${y1}px) scale(.95) rotate(-420deg)` }];
        const opt = { duration: FLY, easing: 'cubic-bezier(.45,.05,.55,1)', fill: 'forwards' };
        const r = mk('div', 'hl-proj' + (side === 'in' ? ' in' : ''), ''); G.el.appendChild(r); r.animate(path, opt);
        const tails = [1, 2, 3, 4].map((k) => { const t = mk('div', 'hl-tail' + (side === 'in' ? ' in' : ''), ''); t.style.opacity = String(0.55 - k * 0.11); G.el.appendChild(t); t.animate(path, Object.assign({}, opt, { delay: k * 26 })); return t; });
        setTimeout(() => {
          r.remove(); tails.forEach((t) => t.remove()); if (!G) return;
          const hit = mk('div', 'hl-impact' + (side === 'in' ? ' in' : ''), '<i></i><i></i><i></i><i></i><i></i><i></i>'); hit.style.left = (x1 - tr.left) + 'px'; hit.style.top = (y1 - tr.top) + 'px'; to.appendChild(hit); setTimeout(() => hit.remove(), 700);
          to.classList.remove('hl-hit'); void to.offsetWidth; to.classList.add('hl-hit'); shake(to, 'big');
          done && done();
        }, FLY);
      }
      /* 상대가 보낸 돌: 상대 칸에서 내 칸으로 날아와 꼭대기에 박힘 */
      function incoming(w) {
        if (!G || G.phase !== 'play') return;
        const fo = G.el.querySelector('.hl-f.op'), fm = G.el.querySelector('.hl-f.me'), r = fo.getBoundingClientRect();
        SFX.whoosh();
        launch(fo, fm, r.left + r.width * 0.5, r.top + 40, 'in', () => { if (!G || G.phase !== 'play') return; G.me.receive(w); SFX.slam(); petOuch(); });
      }
      /* 내가 깬 돌: 내 칸에서 상대 칸으로 */
      function fly(s) {
        const fo = G.el.querySelector('.hl-f.op'), fm = G.el.querySelector('.hl-f.me'), r = fm.getBoundingClientRect();
        setTimeout(() => SFX.whoosh(), 60);
        launch(fm, fo, r.left + r.width * s.x, r.top + r.height * Math.max(0.05, s.y) - 20, 'out', () => { SFX.slam(); opOuch(); });
      }
      /* 로봇이 깬 돌: 로봇 칸에서 내 칸으로 (사람 상대는 'atk'로 옴) */
      function opFly(s) { setTimeout(() => G && G.phase === 'play' && incoming(s.w), 90); }
      /* ── 깨짐: 와장창 (조각 여덟 개가 튀고 떨어짐 · 번쩍 · 먼지) · 쿵: 땅 ── */
      function burst(s, how, side) {
        if (!G) return; const f = G.el.querySelector('.hl-f.' + side), r = f.getBoundingClientRect();
        const y0 = side === 'op' ? opY(s, performance.now()) : s.y, x = r.width * s.x, y = how === 'ground' ? r.height - 10 : r.height * Math.max(0.03, y0) - 18;
        const el0 = s.el || (side === 'me' ? G.mine.get(s.id) : null);
        if (how === 'crack') {
          const b = mk('div', 'hl-burst crack' + (s.kind === 'sent' ? ' sent' : ''), '<b class="hl-flash"></b><b class="hl-dust"></b>'); b.style.left = x + 'px'; b.style.top = y + 'px'; f.appendChild(b);
          for (let k = 0; k < 8; k++) {
            const sh = mk('i', 'hl-shard', ''), a = (k / 8) * Math.PI * 2 + Math.random() * 0.6, d = 34 + Math.random() * 40, dx = Math.cos(a) * d, dy = Math.sin(a) * d * 0.8 - 16, w = 9 + Math.random() * 11;
            sh.style.width = w + 'px'; sh.style.height = (w * (0.6 + Math.random() * 0.5)) + 'px'; b.appendChild(sh);
            sh.animate([{ transform: 'translate(-50%,-50%) rotate(0deg)', opacity: 1 }, { transform: `translate(calc(-50% + ${dx * 0.75}px),calc(-50% + ${dy * 0.75 - 10}px)) rotate(${(Math.random() * 360 - 180).toFixed(0)}deg)`, opacity: 1, offset: 0.45 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy + 46}px)) rotate(${(Math.random() * 540 - 270).toFixed(0)}deg) scale(.6)`, opacity: 0 }], { duration: 620 + Math.random() * 160, easing: 'cubic-bezier(.2,.6,.5,1)', fill: 'forwards' });
          }
          if (side === 'me') SFX.shatter();
          setTimeout(() => b.remove(), 900);
        } else {
          const b = mk('div', 'hl-burst ground', '<i></i><i></i><i></i><i></i><i></i>'); b.style.left = x + 'px'; b.style.top = y + 'px'; f.appendChild(b); setTimeout(() => b.remove(), 700);
        }
        if (s.el) { s.el.remove(); s.el = null; }
        if (side === 'me') { const el = G.mine.get(s.id); if (el) { el.remove(); G.mine.delete(s.id); } }
        else if (el0) el0.remove();
      }
      const opY = (s, now) => (s.ref ? s.ref.y : s.y0 != null ? Math.min(1, s.y0 + s.v * (now - s.t0) / 1000) : s.y);
      function stoneEl(s, small) { const e = mk('div', 'hl-st' + (s.kind === 'sent' ? ' sent' : '') + (small ? ' sm' : ''), `<span lang="ko">${X(s.w)}</span>`); e.style.setProperty('--r', ((s.id.length * 37 + s.w.charCodeAt(0)) % 9 - 4) + 'deg'); return e; }
      function draw(now) {
        const fm = G.el.querySelector('.hl-f.me'), fo = G.el.querySelector('.hl-f.op'), Hm = fm.clientHeight - 6, Ho = fo.clientHeight - 6;
        const live = new Set();
        for (const s of G.me.S.stones) {
          live.add(s.id); let e = G.mine.get(s.id);
          if (!e) { e = stoneEl(s, false); fm.querySelector('.hl-stones').appendChild(e); G.mine.set(s.id, e); }
          e.style.transform = `translate(-50%,-100%) translate(${(s.x * fm.clientWidth).toFixed(1)}px,${(Math.max(0, s.y) * Hm).toFixed(1)}px) rotate(var(--r))`;
          e.classList.toggle('low', s.y > 0.78);
        }
        for (const [id, e] of G.mine) if (!live.has(id)) { e.remove(); G.mine.delete(id); }
        for (const s of G.op.stones.values()) {
          if (!s.el) { s.el = stoneEl(s, false); fo.querySelector('.hl-stones').appendChild(s.el); }
          const y = opY(s, now);
          s.el.style.transform = `translate(-50%,-100%) translate(${(s.x * fo.clientWidth).toFixed(1)}px,${(Math.max(0, y) * Ho).toFixed(1)}px) rotate(var(--r))`;
          s.el.classList.toggle('low', y > 0.78);
        }
      }
      /* 300단계: 경주 — 단어 하나 깰 때마다 한 걸음 (결승선 바로 앞까지) · 하트 규칙으로 이긴 쪽만 끝에 결승선에 닿음 */
      const STEPS = 24;
      function race(win) {
        if (!G || !G.race) return;
        const f = (n) => Math.min(0.92, n / STEPS);
        Race.set(G.race, win === 'win' ? 1 : f(G.rMe), [win === 'lose' ? 1 : f(G.rOp)], petFig(myPet(), 'rg-pf'));
      }
      function hearts(hit) {
        if (!G) return;
        const paint = (box, n, flash) => { const k = box.children.length; if (k !== HailEngine.HEARTS) { box.innerHTML = Array.from({ length: HailEngine.HEARTS }, () => `<i class="hl-h">${IC.heart}</i>`).join(''); }
          [...box.children].forEach((h, i) => { const on = i < n; if (!on && !h.classList.contains('gone')) { h.classList.add('gone'); if (flash) { h.classList.add('pop'); setTimeout(() => h.classList.remove('pop'), 600); } } else if (on) h.classList.remove('gone'); }); };
        paint(G.el.querySelector('.hl-hearts.me'), G.me.S.hearts, hit);
        paint(G.el.querySelector('.hl-hearts.op'), G.op.hearts, true);
      }
      function opFig() { const box = G.el.querySelector('.hl-hop.op'); box.innerHTML = G.o.bot ? `<span class="hl-robo">${IC.ai}</span>` : petFig(G.o.opPet, 'hl-pf'); }      // 297: 상대 펫(로봇)도 내 펫 옆에서 마주 보고 응원
      /* ── 내 펫: 바닥에서 응원 (포즈를 번갈아) ── */
      function petPose(pose) {
        if (!G) return; const hop = G.el.querySelector('.hl-hop'); const e = Cheer.poseEl(pose, 70); hop.innerHTML = ''; if (e) hop.appendChild(e); G.pose = pose;
      }
      function petTick(dt) {
        if ((G.poseT -= dt) > 0) return; G.poseT = 1.3;
        const ps = Cheer.posesOf(); if (!ps.length) return; G.poseI = (G.poseI + 1) % ps.length; petPose(ps[G.poseI]);
        const hop = G.el.querySelector('.hl-hop'); hop.classList.remove('hop'); void hop.offsetWidth; hop.classList.add('hop');
        const h2 = G.el.querySelector('.hl-hop.op'); setTimeout(() => { if (G && h2 && !h2.classList.contains('big') && !h2.classList.contains('ouch')) { h2.classList.remove('hop'); void h2.offsetWidth; h2.classList.add('hop'); } }, 650);      // 번갈아 폴짝 (서로 응원)
      }
      function petCheer() { const hop = G.el.querySelector('.hl-hop'); const ps = Cheer.posesOf(); if (ps.includes('jump')) petPose('jump'); G.poseT = 0.9; hop.classList.remove('big', 'ouch'); void hop.offsetWidth; hop.classList.add('big'); }
      function petOuch() { const hop = G.el.querySelector('.hl-hop'); hop.classList.remove('big', 'ouch'); void hop.offsetWidth; hop.classList.add('ouch'); }
      function opCheer() { if (!G) return; const hop = G.el.querySelector('.hl-hop.op'); hop.classList.remove('big', 'ouch', 'hop'); void hop.offsetWidth; hop.classList.add('big'); }
      function opOuch() { if (!G) return; const hop = G.el.querySelector('.hl-hop.op'); hop.classList.remove('big', 'ouch', 'hop'); void hop.offsetWidth; hop.classList.add('ouch'); }
      /* 298단계: 15초마다 한 단계 빨라짐 — 위 가운데 숫자가 톡 튀고, 두 칸 바닥이 한 번 번쩍 · 올라가는 소리 */
      function levelUp(lv) {
        if (!G) return; const c = G.el.querySelector('.hl-lv'); if (!c) return;
        c.querySelector('b').textContent = lv + 1; c.classList.remove('up'); void c.offsetWidth; c.classList.add('up');
        G.el.querySelectorAll('.hl-f').forEach((f) => { f.classList.remove('lvup'); void f.offsetWidth; f.classList.add('lvup'); });
        SFX.up();
      }
      function shake(el, k) { if (!el) return; el.classList.remove('shk', 'shk-big'); void el.offsetWidth; el.classList.add(k === 'big' ? 'shk-big' : 'shk'); }
      /* ── 끝: 살아 있는데 상대 'dead' → 이김 + 'over' · 내가 죽으면 기다렸다가 둘의 시각으로 · 20초 조용 → 상대가 나감 ── */
      function decide(m) {
        if (!G || G.result) return;
        let res = null;
        if (m.t === 'dead') {
          if (!G.me.S.over) { res = 'win'; G.me.stop(); if (!G.bot) G.send('over', {}); }
          else res = HailEngine.winnerOf({ id: meId() || 'me', deadAt: G.me.S.deadAt }, { id: G.o.op || 'bot', deadAt: m.at }) === (meId() || 'me') ? 'win' : 'lose';
        } else if (m.t === 'over') { res = 'lose'; G.me.stop(); }
        else if (m.t === 'left') { res = 'win'; G.me.stop(); }
        else if (m.t === 'self-dead') { if (G.bot) { res = 'lose'; } else { G.deadWait = setTimeout(() => { if (G && !G.result) finish('lose'); }, SILENT); return; } }
        if (res) finish(res);
      }
      function finish(res) {
        if (!G || G.result) return; G.result = res; G.phase = 'end'; cancelAnimationFrame(G.raf); clearTimeout(G.deadWait); race(res);      // 300: 이긴 쪽이 결승선에 닿음
        G.inp.blur();
        let coins = 0;
        if (res === 'win' && G.me.S.t >= MIN_SEC) {      // 298: AI를 이겨도 +30 (친구전과 같이 하루 10번까지)
          try {
            const day = new Date().toISOString().slice(0, 10), k = 'hail:wins:' + day, n = +(Pet.kv.get(k) || 0);
            if (n < DAY_CAP) { const r = Pet.judge('hail:' + G.o.match + ':' + (meId() || ''), 'bonus', 'hail', 'Hangul Hail', PRIZE); if (r && r.ok) { coins = PRIZE; Pet.kv.set(k, n + 1); } }
          } catch (e) { /* 무시 */ }
        }
        const end = mk('div', 'hl-end ' + res, `<div class="hl-endc"><img class="hl-res" src="yut/game/assets/${res === 'win' ? 'victory' : 'defeat'}.webp" alt="${res === 'win' ? '승리' : '패배'}"><div class="hl-endpet"></div>${coins ? `<p class="hl-coin"><i></i>+${coins}</p>` : ''}
          <div class="hl-row"><button class="hl-exit" type="button" aria-label="Exit">${IC.x}</button><button class="hl-again" type="button" aria-label="Again">${IC.again}</button></div></div>`);
        const pe = Cheer.poseEl(res === 'win' ? (Cheer.posesOf().includes('win') ? 'win' : 'jump') : 'pom', 130); if (pe) end.querySelector('.hl-endpet').appendChild(pe);
        const g0 = G; setTimeout(() => { if (G !== g0) return; G.el.appendChild(end); (res === 'win' ? SFX.win : SFX.lose)(); }, 950);      // 298: 마지막 돌이 깨지는 걸 보고 나서 '승리/패배'
        end.querySelector('.hl-exit').addEventListener('click', () => { Sound.tap(); leave(); });
        end.querySelector('.hl-again').addEventListener('click', () => { Sound.tap(); const bot = G.o.bot; stop(); if (bot) start({ bot: true }); });
        window.__hailResult = { res, coins, t: G.me.S.t };      // 확인용
      }
      /* 296단계: 윷놀이와 같게 — 뒤로(또는 ✕) = '게임 종료' 확인 → 펫 방 */
      function quitAsk() {
        if (!G || G.el.querySelector('.hl-quit')) return;
        if (G.phase === 'end') { leave(); return; }
        const q = mk('div', 'hl-quit', `<div><button class="hl-quit-go" type="button">게임 종료</button><button class="hl-quit-no" type="button" aria-label="Continue">${IC.x}</button></div>`);
        G.el.appendChild(q);
        q.querySelector('.hl-quit-go').addEventListener('click', () => { Sound.tap(); leave(); });
        q.querySelector('.hl-quit-no').addEventListener('click', () => { Sound.tap(); q.remove(); if (G) G.inp.focus({ preventScroll: true }); });
        q.addEventListener('click', (e) => { if (e.target === q) { q.remove(); if (G) G.inp.focus({ preventScroll: true }); } });
      }
      function leave() { stop(); try { toGames(); } catch (e) { /* 무시 */ } }      // 304: 나가기 = 게임 목록
      function stop(silent) {
        if (!G) return; const g = G; G = null;
        cancelAnimationFrame(g.raf); clearTimeout(g.deadWait);
        if (g.ch) { try { g.ch.send('bye', {}); } catch (e) { /* 무시 */ } setTimeout(() => g.ch.close(), 300); }
        if (g.vv && window.visualViewport) { visualViewport.removeEventListener('resize', g.vv); visualViewport.removeEventListener('scroll', g.vv); }
        g.el.remove();
        hubTrack(false);
      }
      return { start, stop, on, quitAsk, get G() { return G; } };
    })();
    window.__hailGame = Game;      // 확인용
    return { Lobby, Game, WORDS, boot };
  })();
  try { Hail.boot(); } catch (e) { /* 무시 */ }      // 앱 어디서든 접속 표시 · 초대 받기
