  /* ═════════ 298단계: 친구 대전 (2~4명) — Jamo Game · Picture Game · Check the Meaning (한국어 3개 · 일본어·중국어는 Picture·Meaning) ═════════
     · 게임 카드 오른쪽 위 친구 단추(윷놀이와 같은 그림) → 대기실: 내 자리 + 친구 3자리 · ＋ = 앱을 켜 둔 친구 목록에서 초대
     · 초대는 앱 어디에 있든 받음 (Supabase Realtime 'lp-hub' Presence · Broadcast — 데이터베이스를 거치지 않음)
     · 방장이 시작 → 모두 같은 문제 같은 순서(Study.session에 tp.duel.deck) → 3·2·1 → 각자 풀기 · 위에 서로의 펫이 진행만큼 차오름
     · 방장이 참가자 전원의 완료/퇴장 기록을 모아 결과를 확정 · 1등 +30코인 (15초 이상 · 둘 이상 · 하루 10번까지) */
  const Duel = (() => {
    const GAMES3 = ['merge', 'syllable', 'build'], MAXP = 4, ROUND = 10, PRIZE = 30, DAY_CAP = 10, MIN_MS = 15000;
    const SYNC_MS = 1200, SETTLE_MS = 120000, RELAY_MS = 30000;
    const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
    const X = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const IC = {
      team: '<svg viewBox="0 0 28 28" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="11" r="3.4"/><path d="M3 22.5c.7-3.6 3.2-5.5 6.5-5.5s5.8 1.9 6.5 5.5"/><circle cx="17.5" cy="12" r="2.8"/><path d="M17.2 17.3c2.8.2 4.6 1.9 5.3 4.9"/></g><circle cx="21.5" cy="6.5" r="5" fill="#E0785C"/><path d="M21.5 4v5M19 6.5h5" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
      x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
      ok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
      play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
      wait: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="18" cy="12" r="2" fill="currentColor"/></svg>',
      crown: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" fill="#FFC93C" stroke="#E0A21B" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    };
    const meId = () => { try { return (Cloud.user && Cloud.user.id) || window.__duelMe || null; } catch (e) { return window.__duelMe || null; } };
    const myNick = () => { try { return (Rank.mine().nick || Pet.S.dog.name || '').slice(0, 20); } catch (e) { return ''; } };
    const myPet = () => { try { const D = Pet.S.dog; if (!D) return null; let k = ''; try { k = typeof Baby !== 'undefined' ? Baby.key(D.breed) : ''; } catch (e) { k = ''; } return { breed: D.breed, k }; } catch (e) { return null; } };
    const petFig = (p, cls) => { try { return Rank.petFig(p, cls || ''); } catch (e) { return ''; } };
    const gameName = (g, tp) => { try { return gameTitle(g, tp); } catch (e) { return { merge: 'Jamo Game', syllable: 'Picture Game', build: 'Check the Meaning' }[g] || g; } };
    const langOf = (tp) => (tp && tp.jv ? 'ja' : tp && (tp.zv || /^zv-/.test(String(tp.id || ''))) ? 'zh' : 'ko');
    const SCREEN = () => ({ merge: MergeGame, syllable: SylDrag, build: BuildWord });
    const backTo = (tp) => { try { const l = langOf(tp); if (l === 'ja') return Shell.go(JV.Modes, tp); if (l === 'zh') return Shell.go(ZV.Modes, tp); return Shell.go(Modes, tp); } catch (e) { Shell.go(Hub); } };

    /* ── 연결: 진짜(Supabase Realtime) · 시험(BroadcastChannel, window.__duelFake) — 한글 우박과 같은 방식 ── */
    async function chan(name, key) {
      const ls = {}, pres = [];
      const fire = (ev, p) => (ls[ev] || []).forEach((f) => { try { f(p); } catch (e) { console.warn('duel', e); } });
      if (window.__duelFake) {
        const bc = new BroadcastChannel('duel:' + name), here = {}; let meta = null, iv = 0, closed = false;
        const sync = () => { const now = Date.now(); for (const k in here) if (now - here[k].at > 4000) delete here[k]; pres.forEach((f) => f(Object.values(here).map((x) => x.meta))); };
        bc.onmessage = (e) => { const m = e.data; if (m.kind === 'here') { here[m.key] = { meta: m.meta, at: Date.now() }; sync(); } else if (m.kind === 'gone') { delete here[m.key]; sync(); } else fire(m.ev, m.p); };
        return { on(ev, f) { (ls[ev] ||= []).push(f); return this; }, onPresence(f) { pres.push(f); },
          send(ev, p) { setTimeout(() => { if (!closed) bc.postMessage({ ev, p }); }, window.__duelLag || 0); },
          track(m) { meta = Object.assign({ key }, m); const beat = () => bc.postMessage({ kind: 'here', key, meta }); beat(); clearInterval(iv); iv = setInterval(() => { beat(); sync(); }, 1200); },
          close() { closed = true; clearInterval(iv); bc.postMessage({ kind: 'gone', key }); bc.close(); } };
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
      await new Promise(ok => {
        const t = setTimeout(ok, 6000);
        ch.subscribe(s => {
          joined = s === 'SUBSCRIBED';
          if (!joined) return;
          clearTimeout(t);
          if (meta) ch.track(meta).catch(() => {});
          ok();
        });
      });
      return api;
    }

    /* ── 앱 전체 접속 표 (친구가 어디에 있든 초대를 받음) ── */
    let hub = null, hubBusy = false;
    /* 실시간 알림(poke) — 윷놀이·오목·고스톱·링고카드가 "초대 · 수락 · 시작 · 내 수"를 상대에게 바로 알리는 길. 대결 접속 채널에 같이 실음.
       받으면 상대 게임이 서버 상태를 바로 확인함 (내용은 싣지 않음 → 알림이 위조돼도 서버 확인 한 번뿐). 연결이 없거나 끊겨도 게임의 주기 확인이 그대로 일함 */
    const pokeLs = new Set();
    window.LPPoke = {
      on(f) { pokeLs.add(f); return () => pokeLs.delete(f); },
      send(to, g) { try { if (hub && hub.ch && Array.isArray(to) && to.length) hub.ch.send('poke', { to: to.slice(0, 8), g: String(g || '').slice(0, 16) }); } catch (e) { /* 무시 */ } },
    };
    async function hubOn() {
      const uid = meId(); if (!uid || hub || hubBusy) return; hubBusy = true;
      try {
        const ch = await chan('lp-duel-hub-v2', uid); hub = { ch, online: new Map(), uid };
        ch.onPresence((list) => { if (!hub) return; hub.online = new Map(list.filter((m) => m && m.key && m.key !== uid).map((m) => [m.key, m])); if (room) room.drawFriends(); });
        ch.on('invite', (p) => { if (p && p.to === meId() && !(room && room.match === p.match)) ask(p); });
        ch.on('answer', (p) => { if (p && p.to === meId() && room && room.match === p.match) room.answered(p); });
        ch.on('poke', (p) => { const me = meId(); if (!p || !me || !Array.isArray(p.to) || !p.to.includes(me)) return; pokeLs.forEach((f) => { try { f(p); } catch (e) { /* 무시 */ } }); });
        hubTrack();
      } catch (e) { console.warn('duel hub', e); } finally { hubBusy = false; }
    }
    const hubTrack = () => { if (hub) hub.ch.track({ nick: myNick(), pet: myPet(), busy: !!(room && room.phase !== 'lobby') }); };
    function boot() { if (meId()) hubOn(); try { Cloud.onChange((st) => { if (st === 'in') hubOn(); }); } catch (e) { /* 무시 */ } }

    /* ── 초대 받음: 펫 · 이름 · 게임 그림 ✓ ✕ (20초) ── */
    function ask(p) {
      document.querySelectorAll('.du-ask').forEach((x) => x.remove());
      const kind = { merge: p.lang === 'ja' ? 'jjamo' : 'jamo', syllable: p.lang === 'ja' ? 'jsyl' : p.lang === 'zh' ? 'zsyl' : 'syllable', build: p.lang === 'ja' ? 'jbuild' : p.lang === 'zh' ? 'zbuild' : 'build' }[p.game];
      let art = ''; try { const g = GameArt.of(kind) || GameArt.of(p.game === 'merge' ? 'jamo' : p.game); art = g ? g.art : ''; } catch (e) { art = ''; }
      const a = mk('div', 'du-ask', `<div class="du-card"><div class="du-who"><span class="du-fig">${petFig(p.pet, 'du-pf')}</span><span class="du-game">${art}</span></div><b>${X(p.nick)}</b><div class="du-row"><button class="du-no" type="button" aria-label="No">${IC.x}</button><button class="du-yes" type="button" aria-label="Yes">${IC.ok}</button></div></div>`);
      document.body.appendChild(a); try { Sound.tick ? Sound.tick() : Sound.tap(); } catch (e) { /* 무시 */ }
      const reply = (ok) => { a.remove(); if (hub) hub.ch.send('answer', { from: meId(), to: p.from, ok, match: p.match, nick: myNick(), pet: myPet() }); if (ok) join(p); };
      a.querySelector('.du-yes').addEventListener('click', () => { Sound.tap(); reply(true); });
      a.querySelector('.du-no').addEventListener('click', () => { Sound.tap(); reply(false); });
      setTimeout(() => { if (a.isConnected) a.remove(); }, 20000);
    }
    async function topicOf(lang, unit) {
      if (lang === 'ja') return JV.topic(unit);
      if (lang === 'zh') return ZV.open(unit);
      const all = []; try { TEXTBOOKS.forEach((b) => all.push(...b.topics())); } catch (e) { /* 무시 */ }
      return all.find((t) => t.id === unit) || TOPICS.find((t) => t.id === unit) || null;
    }
    async function join(p) {
      try { const tp = await topicOf(p.lang, p.unit); if (!tp) return; if (p.lang === 'ja') JV.use(tp); if (p.lang === 'zh') ZV.use(tp); Shell.go(Room, { game: p.game, tp, match: p.match, host: false, hostId: p.from }); } catch (e) { console.warn('duel join', e); }
    }

    /* ── 대기실 + 경기 ── */
    let room = null;      // { match, host, game, tp, ch, members: Map, phase: lobby|count|play|end, deck, t0, res: Map(uid → ms), prog: Map(uid → [done, total]) }
    const unitOf = (tp) => (langOf(tp) === 'ja' ? tp.deck : langOf(tp) === 'zh' ? (tp.deck || String(tp.id).replace(/^zv-/, '')) : tp.id);
    const Room = {
      id: 'duel',
      mount(v, o) {
        const uid = meId(); if (!uid || !o || !o.tp) { setTimeout(() => (o && o.tp ? backTo(o.tp) : Shell.go(Hub)), 0); return; }
        const tp = o.tp, host = o.host !== false, match = o.match || Math.random().toString(36).slice(2, 10);
        Shell.title(gameName(o.game, tp)); Shell.back(() => { leave(); backTo(tp); }); Sound.song('calm'); v.classList.remove('scroll');
        const sec = mk('section', 'du-room', `<div class="du-seats"></div><button class="du-go" type="button" aria-label="Start"${host ? '' : ' hidden'} disabled>${IC.play}</button><div class="du-frs" role="list"></div>`);
        v.appendChild(sec);
        room = { match, uid, host, hostId: host ? uid : o.hostId, game: o.game, tp, sec, ch: null, members: new Map(), asked: new Map(), phase: 'lobby', res: new Map(), prog: new Map(), left: new Set(),
          drawFriends, answered(p) { room.asked.set(p.from, p.ok ? 'in' : 'no'); drawFriends(); if (!p.ok) { try { Sound.error(); } catch (e) { /* 무시 */ } } } };
        const R = room; window.__duel = R;      // 확인용
        sec.querySelector('.du-go').addEventListener('click', () => { if (R.members.size < 2) return; Sound.tap(); start(R); });
        drawSeats(); drawFriends(); hubOn(); hubTrack();
        (async () => {
          try {
            const ch = R.ch = await chan('duel-v2:' + match, uid);
            if (room !== R) { closeMatch(R); return; }
            ch.onPresence(list => {
              const present = new Map(list.filter(m => m?.key).map(m => [m.key, m]));
              if (R.players) {
                for (const id of R.players) if (present.has(id)) R.members.set(id, present.get(id));
                bar(R);
              } else if (room === R && R.phase === 'lobby') {
                present.set(uid, { key:uid, nick:myNick(), pet:myPet(), host:host ? 1 : 0, at:0 });
                R.members = new Map([...present].slice(0, MAXP));
                for (const id of R.members.keys()) if (id !== uid && R.asked.has(id)) R.asked.set(id, 'in');
                drawSeats();
                drawFriends();
              }
            });
            ch.on('sync', p => {
              if (!R.host || !R.players || !p?.uid) return;
              announceStart(R);
              if (R.verdict) ch.send('result', R.verdict);
            });
            ch.on('start', p => {
              if (room !== R || R.host || R.phase !== 'lobby' || p?.host !== R.hostId ||
                  !Number.isSafeInteger(p.seed) || !Array.isArray(p.ids)) return;
              const ids = new Set(p.ids);
              if (ids.size !== p.ids.length || ids.size < 2 || ids.size > MAXP || !ids.has(R.hostId)) return;
              if (ids.has(uid)) go(R, p.seed, ids);
              else {
                R.phase = 'excluded';
                R.sec.querySelector('.du-seats').replaceWith(mk('p', 'du-status', 'This round already started.'));
                closeMatch(R);
              }
            });
            ch.on('prog', p => {
              if (room === R && !R.final && p?.seed === R.seed && R.players?.has(p.uid)) {
                R.prog.set(p.uid, [p.done, p.total]);
                bar(R);
              }
            });
            ch.on('done', p => recordFinish(R, p));
            ch.on('result', p => {
              if (!R.host && p?.host === R.hostId && p.seed === R.seed) commitResult(R, p);
            });
            ch.track({ nick: myNick(), pet: myPet(), host: host ? 1 : 0, at: Date.now() });
            R.syncTimer = setInterval(() => syncMatch(R), SYNC_MS);
            syncMatch(R);
          } catch (e) { console.warn('duel room', e); }
        })();
      },
      unmount() { if (room && !room.players) leave(); },      // 경기로 넘어갈 때는 참가 목록이 이미 확정됨
    };
    function drawSeats() {
      const R = room; if (!R) return; const box = R.sec && R.sec.querySelector('.du-seats'); if (!box || !box.isConnected) return;
      const list = [...R.members.values()].sort((a, b) => (b.host || 0) - (a.host || 0) || (a.at || 0) - (b.at || 0)), uid = meId();
      if (!list.some((m) => m.key === uid)) list.unshift({ key: uid, nick: myNick(), pet: myPet(), host: R.host ? 1 : 0 });
      let html = '';
      for (let i = 0; i < MAXP; i++) {
        const m = list[i];
        html += m ? `<div class="du-seat on${m.key === uid ? ' me' : ''}"><span class="du-fig">${petFig(m.pet, 'du-pf')}${m.host ? `<i class="du-host">${IC.crown}</i>` : ''}</span><b>${X(m.nick || '')}</b></div>`
          : `<button class="du-seat empty" type="button" aria-label="Invite"${R.host ? '' : ' disabled'}>${R.host ? IC.plus : ''}</button>`;
      }
      box.innerHTML = html;
      box.querySelectorAll('.du-seat.empty').forEach((b) => b.addEventListener('click', () => { Sound.tap(); const f = R.sec.querySelector('.du-frs'); f.classList.remove('pulse'); void f.offsetWidth; f.classList.add('pulse'); }));
      const go = R.sec.querySelector('.du-go'); if (go) go.disabled = R.members.size < 2;
    }
    /* 친구 목록: 앱을 켜 둔 친구만 ＋ (다른 게임 중이면 흐리게) · 이미 들어온 친구는 ✓ · 초대 중은 ··· */
    async function drawFriends() {
      const R = room; if (!R || !R.host || R.phase !== 'lobby') { if (R && R.sec) { const b = R.sec.querySelector('.du-frs'); if (b && !R.host) b.innerHTML = ''; } return; }
      const box = R.sec.querySelector('.du-frs'); if (!box || !box.isConnected) return;
      if (!R.rel) { R.rel = new Map(); try { if (window.__duelRel) R.rel = new Map(Object.entries(window.__duelRel)); else { const l = await Friends.load(); R.rel = new Map(l.map((f) => [f.other, f.rel])); } } catch (e) { /* 무시 */ } if (room !== R) return; }
      const on = hub ? hub.online : new Map(), ids = [...new Set([...R.rel].filter(([, r]) => r === 'friend').map(([id]) => id))];
      const rows = ids.map((id) => { const m = on.get(id) || {}; return { id, nick: m.nick || (R.board && R.board.get(id) && R.board.get(id).nick) || '', pet: m.pet || (R.board && R.board.get(id) && R.board.get(id).pet) || null, on: on.has(id), busy: !!m.busy }; })
        .sort((a, b) => Number(b.on && !b.busy) - Number(a.on && !a.busy) || Number(b.on) - Number(a.on));
      if (!R.board && ids.length && !window.__duelRel) { R.board = new Map(); try { (await Cloud.boardOf(ids)).forEach((r) => R.board.set(r.user_id, { nick: r.nick, pet: r.pet })); } catch (e) { /* 무시 */ } if (room === R) drawFriends(); return; }
      const full = R.members.size + [...R.asked.values()].filter((s) => s === 'wait').length >= MAXP;
      box.innerHTML = rows.length ? '' : `<div class="du-none">${IC.team}</div>`;
      rows.forEach((f) => {
        const st = R.members.has(f.id) ? 'in' : R.asked.get(f.id) || '', can = f.on && !f.busy && !st && !full;
        const row = mk('div', 'du-fr' + (st ? ' ' + st : ''), `<span class="du-fig">${petFig(f.pet, 'du-pf')}</span><b>${X(f.nick)}</b><i class="du-dot${f.on ? ' on' : ''}${f.busy ? ' busy' : ''}"></i><button type="button" class="du-plus" aria-label="Invite"${can || st === 'wait' ? '' : ' disabled'}>${st === 'in' ? IC.ok : st === 'wait' ? IC.wait : IC.plus}</button>`);
        row.setAttribute('role', 'listitem');
        row.querySelector('.du-plus').addEventListener('click', () => {
          if (!can || !hub) return; Sound.tap(); R.asked.set(f.id, 'wait'); drawFriends();
          hub.ch.send('invite', { from: meId(), to: f.id, match: R.match, game: R.game, lang: langOf(R.tp), unit: unitOf(R.tp), nick: myNick(), pet: myPet() });
          setTimeout(() => { if (room === R && R.asked.get(f.id) === 'wait') { R.asked.delete(f.id); drawFriends(); } }, 20000);
        });
        box.appendChild(row);
      });
    }
    /* 시작: 방장이 문제 순서를 정해 모두에게 (같은 단원 · 같은 순서) */
    function start(R) {
      if (R.phase !== 'lobby' || !R.host || !R.ch) return;
      const players = new Set([R.uid, ...R.members.keys()]);
      if (players.size < 2 || players.size > MAXP) return;
      const seed = (Math.random() * 2 ** 31) | 0 || 7;
      go(R, seed, players);
      announceStart(R);
    }
    function announceStart(R) {
      R.ch.send('start', { host:R.hostId, seed:R.seed, ids:[...R.players] });
    }
    function go(R, seed, players) {
      R.phase = 'count'; R.seed = seed; R.players = players; hubTrack();
      const tp = Object.assign({}, R.tp, { duel: { seed, cap: 8, max: ROUND, tick: (done, total, fin) => tick(R, done, total, fin) }, exit: () => { leave(); backTo(R.tp); } });
      Shell.go(SCREEN()[R.game], tp);
      count(R);
    }
    function count(R) {      // 3·2·1 (그동안 문제는 가려 둠)
      const c = mk('div', 'du-count'); document.body.appendChild(c); R.cover = c;
      let n = 3; const step = () => {
        if (room !== R || R.final) { c.remove(); return; }
        if (n === 0) { c.remove(); R.cover = null; R.phase = 'play'; R.t0 = performance.now(); bar(R); return; }
        c.innerHTML = `<b>${n}</b>`; try { Sound.tick ? Sound.tick() : Sound.tap(); } catch (e) { /* 무시 */ } n--; setTimeout(step, 800);
      };
      step();
    }
    function tick(R, done, total, fin) {
      if (room !== R || R.phase !== 'play' || R.localFinish) return;
      R.prog.set(R.uid, [done, total]);
      R.ch.send('prog', { seed:R.seed, uid:R.uid, done, total });
      if (fin) publishFinish(R, Math.max(0, Math.round(performance.now() - R.t0)));
      bar(R);
    }
    const validTime = ms => ms === null || (Number.isSafeInteger(ms) && ms >= 0);
    function publishFinish(R, ms) {
      const packet = { seed:R.seed, uid:R.uid, ms };
      R.localFinish = packet;
      if (!R.host) R.deadline = Date.now() + SETTLE_MS + RELAY_MS;
      R.ch.send('done', packet);
      recordFinish(R, packet);
    }
    function recordFinish(R, p) {
      if (R.final || !p || p.seed !== R.seed || !R.players?.has(p.uid) || !validTime(p.ms) ||
          R.res.has(p.uid) || R.left.has(p.uid)) return;
      if (p.ms === null) R.left.add(p.uid);
      else { R.res.set(p.uid, p.ms); R.prog.set(p.uid, [1, 1]); }
      if (R.host) {
        R.deadline ||= Date.now() + SETTLE_MS;
        if (R.res.size + R.left.size === R.players.size) return hostResult(R, R.res.size === 0);
      }
      bar(R);
      results(R);
    }
    const standings = R => [...R.players].map(id => [id, R.res.get(id) ?? null]);
    function hostResult(R, cancelled) {
      const verdict = { host:R.uid, seed:R.seed, cancelled, times:standings(R) };
      R.verdict = verdict;
      R.ch.send('result', verdict);
      commitResult(R, verdict);
    }
    function syncMatch(R) {
      const now = Date.now();
      if (R.final) {
        if (R.verdict && now < R.relayUntil) R.ch.send('result', R.verdict);
        else closeMatch(R);
      } else if (!R.players) {
        if (!R.host) R.ch.send('sync', { uid:R.uid });
      } else if (R.deadline && now >= R.deadline) {
        if (R.host) hostResult(R, true);
        else commitResult(R, { cancelled:true, times:standings(R) });
      } else if (R.localFinish) {
        R.ch.send('done', R.localFinish);
      }
    }
    function closeMatch(R) {
      clearInterval(R.syncTimer);
      if (R.ch) { R.ch.close(); R.ch = null; }
    }
    /* 로컬 완료·지연·접속 끊김으로 승자를 추정하지 않는다. 방장 결과 한 건으로 순위와 코인을 확정한다. */
    function commitResult(R, verdict) {
      if (R.final || !R.players || !Array.isArray(verdict.times) || verdict.times.length !== R.players.size) return;
      const times = new Map(verdict.times.filter(pair => Array.isArray(pair) && pair.length === 2));
      if (times.size !== R.players.size || [...R.players].some(id => !times.has(id) || !validTime(times.get(id)))) return;
      R.res = new Map([...times].filter(([, ms]) => ms !== null));
      R.left = new Set([...times].filter(([, ms]) => ms === null).map(([id]) => id));
      const ranked = [...R.res].sort(([a, ams], [b, bms]) => ams - bms || (a < b ? -1 : 1));
      R.final = { winner:verdict.cancelled ? null : ranked[0]?.[0] ?? null, ranked };
      R.phase = 'end';
      R.cover?.remove();
      R.relayUntil = Date.now() + RELAY_MS;
      award(R);
      bar(R);
      results(R);
      if (room === R) banner(R);
      if (!R.host) closeMatch(R);
    }
    /* 위: 경주 게이지 (300단계) */
    function bar(R) {
      if (room !== R || !R.players) return;
      /* 300단계: 화면 위 경주 게이지 하나 — 한 문제 끝낼 때마다 내 펫이 한 걸음 · 상대는 아래 가장자리의 소라색 표식 (진행 숫자 자리에) */
      let el = document.querySelector('.du-race');
      if (!el) {
        el = Race.make('du-race'); const sb = document.getElementById('subbar');
        if (sb && sb.parentNode && sb.getClientRects().length) sb.after(el); else { el.classList.add('du-fix'); document.body.appendChild(el); }
        document.body.classList.add('du-on');
      }
      const me = meId(), f = (id) => (R.res.has(id) ? 1 : ((p) => Math.max(0, Math.min(1, p[0] / Math.max(1, p[1]))))(R.prog.get(id) || [0, 1]));
      Race.set(el, f(me), [...R.players].filter((id) => id !== me && !R.left.has(id)).map(f), petFig(myPet(), 'rg-pf'));
    }
    const winner = R => R.final?.winner || null;
    function banner(R) {      // 누가 먼저 끝냈는지 위에 잠깐 (왕관)
      const w = winner(R); if (!w || R.bannerFor === w) return; R.bannerFor = w;
      const m = R.members.get(w) || (w === meId() ? { pet: myPet() } : {}), b = mk('div', 'du-first', `<span class="du-fig">${petFig(m.pet, 'du-pf')}</span><i>${IC.crown}</i>`);
      document.body.appendChild(b); setTimeout(() => b.remove(), 2600);
    }
    /* 완료 뒤에는 기다리는 상태를 보여 주고, 확정 결과에만 순위·승패를 표시한다. */
    function results(R) {
      if (room !== R || (!R.res.has(R.uid) && !R.final)) return;
      const uid = R.uid, w = winner(R), win = w === uid;
      const ranked = R.final?.ranked.map(([id]) => id) || [];
      const sorted = w ? [...ranked, ...R.left] : [...R.players];
      let el = document.querySelector('.du-end');
      if (!el) {
        el = mk('div', 'du-end', `<div class="du-endc"><p class="du-status" role="status"></p><img class="du-res" alt="" hidden><ol class="du-rank"></ol><p class="du-coin" hidden><i></i>+${PRIZE}</p><div class="du-row"><button class="du-exit" type="button" aria-label="Exit">${IC.x}</button></div></div>`);
        document.body.appendChild(el);
        el.querySelector('.du-exit').addEventListener('click', () => { Sound.tap(); const tp = R.tp; leave(); backTo(tp); });
      }
      const status = el.querySelector('.du-status'), img = el.querySelector('.du-res');
      status.hidden = !!w;
      status.textContent = w ? '' : R.final ? 'Round ended without a result.' : 'Waiting for results…';
      img.hidden = !w;
      if (w) { img.src = `yut/game/assets/${win ? 'victory' : 'defeat'}.webp`; img.alt = win ? '승리' : '패배'; }
      el.classList.toggle('win', win);
      el.querySelector('.du-coin').hidden = !R.coins;
      el.querySelector('.du-rank').innerHTML = sorted.map((id, i) => { const m = R.members.get(id) || (id === uid ? { nick: myNick(), pet: myPet() } : {}), ms = R.res.get(id);
        return `<li class="${id === uid ? 'me' : ''}"><b>${w && ms != null ? i + 1 : ''}</b><span class="du-fig">${petFig(m.pet, 'du-pf')}</span><span class="du-nm">${X(m.nick || '')}</span><em>${ms != null ? (ms / 1000).toFixed(1) + 's' : R.left.has(id) ? '' : IC.wait}</em></li>`; }).join('');
    }
    function award(R) {
      const uid = R.uid, ms = R.res.get(uid);
      if (uid !== meId() || winner(R) !== uid || ms == null || ms < MIN_MS) return;
      try {
        const day = new Date().toISOString().slice(0, 10), k = 'duel:wins:' + day, n = +(Pet.kv.get(k) || 0);
        if (n >= DAY_CAP) return;
        const r = Pet.judge('duel:' + R.match + ':' + uid, 'bonus', 'duel', 'Friend Battle', PRIZE);
        if (r?.ok && r.delta === PRIZE) {
          R.coins = PRIZE;
          Pet.kv.set(k, n + 1);
          if (room === R) Sound.fanfare();
        }
      } catch (e) { /* 무시 */ }
      window.__duelPaid = true;      // 확인용
    }
    function leave() {
      const R = room; if (!R) return; room = null;
      if (!R.players) closeMatch(R);
      else if (!R.final && !R.localFinish) publishFinish(R, null);
      document.querySelectorAll('.du-bar,.du-race,.du-end,.du-count,.du-first').forEach((x) => x.remove()); document.body.classList.remove('du-on');
      hubTrack();
    }
    /* 게임 카드 오른쪽 위의 친구 단추 (로그인했을 때만) */
    function decorate(grid, tp) {
      if (!meId()) return;
      grid.querySelectorAll('.gcard[data-game]').forEach((c) => {
        if (!GAMES3.includes(c.dataset.game) || c.querySelector('.du-vs')) return;
        const b = mk('span', 'du-vs', IC.team); b.setAttribute('role', 'button'); b.tabIndex = 0; b.setAttribute('aria-label', 'Friend battle');
        const open = (e) => { e.stopPropagation(); e.preventDefault(); Sound.tap(); if (langOf(tp) === 'ja') JV.use(tp); if (langOf(tp) === 'zh') ZV.use(tp); Shell.go(Room, { game: c.dataset.game, tp, host: true }); };
        b.addEventListener('click', open); b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') open(e); });
        c.appendChild(b);
      });
    }
    /* 경기 중 머리줄 아이콘 등으로 게임 밖 화면에 가면 정리 */
    setInterval(() => { if (room && room.phase !== 'lobby') { const id = (document.getElementById('app') || {}).dataset ? document.getElementById('app').dataset.screen : ''; if (id && !['syllable', 'build', 'merge', 'duel'].includes(id)) leave(); } }, 1000);
    window.__duelT = { get room() { return room; }, hubOn, ask, leave, winner: () => room && winner(room), modes: async (lang, unit) => backTo(await topicOf(lang, unit)), tick: (d, t, f) => room && tick(room, d, t, f), get hub() { return hub; } };      // 확인용
    return { boot, decorate, Room, leave, get room() { return room; } };
  })();
  try { Duel.boot(); } catch (e) { /* 무시 */ }
