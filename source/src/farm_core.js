
  /* ───────── 감자밭 연결: 서버(로그인) · 연습(로그인 전)을 같은 모양으로 ─────────
     · 로그인: 서버 함수 farm이 계정·시각·시세·행동 번호를 확인하고 결과를 돌려줌 (코인 지급은 Pet.farmSettle 한 곳)
     · 연습(게스트·졸업 연습 모드): 이 기기 안의 연습 밭 + 연습 코인. 진짜 계정 코인에는 아무 영향 없음
     · 같은 행동 번호로 다시 보내면 서버가 처음 결과를 그대로 돌려줌 → 응답이 끊겨도 한 번만 반영
     · 서버 시각 = Date.now() + 마지막 응답과의 차이 (Pet.now·개발용 시간 이동은 쓰지 않음) */
  const FarmCore = (() => {
    const F = globalThis.PotatoFarm, DAY = F.DAY;
    const LS = {
      get(k) { try { const t = localStorage.getItem(k); return t ? JSON.parse(t) : null; } catch (e) { return null; } },
      set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 무시 */ } },
      del(k) { try { localStorage.removeItem(k); } catch (e) { /* 무시 */ } },
    };
    const PRACTICE_COINS = 150, PKEY = 'lp-farm-practice';
    const subs = new Set();
    let uid = '', view = null, offset = 0, pend = null, busy = false, loadedAt = 0, practice = null, retryT = 0, cached = false, nonce = 0;
    const opt = [], failSubs = new Set(), OPT_TYPES = new Set(['till', 'water', 'plantBed', 'harvestBed']);      // 서버 확인을 기다리는 밭일 줄 (화면엔 이미 반영됨)
    let draining = false, drainP = null, stuck = false;      // stuck = 연결이 끊겨 확정 못 하는 중 ('확인 중' 표시)
    const emit = () => { subs.forEach((f) => { try { f(); } catch (e) { /* 무시 */ } }); };
    const VK = () => 'lp-farm-view:' + uid, OK = () => 'lp-farm-pend:' + uid, QK = () => 'lp-farm-queue:' + uid;
    const saveQ = () => { if (!uid) return; if (opt.length) LS.set(QK(), opt.map((o) => ({ cmd: o.cmd, op: o.op || null }))); else LS.del(QK()); };
    const opUid = () => { try { return 'f-' + crypto.randomUUID(); } catch (e) { return 'f-' + Date.now().toString(36) + (++nonce).toString(36) + Math.random().toString(36).slice(2, 10); } };
    const dayKey = (t) => new Date(t).toISOString().slice(0, 10);
    const tz = () => { const m = -new Date().getTimezoneOffset(); return Number.isInteger(m) && m >= -840 && m <= 840 ? m : 0; };      // 내 시간대 (UTC보다 몇 분 빠른지): 물주기는 내 자정부터 하루
    const code = (e) => { const m = String(e && e.message || ''); return /^[a-z_]{3,24}$/.test(m) ? m : 'bad_cmd'; };

    /* ── 연습용 시세: 서버 달력과 무관한 이 기기만의 값 (같은 날 같은 값 · 이틀 연속 같은 값 없음) ── */
    const slotMemo = { day: -1, slot: 7 };
    function slotOf(d) {
      if (d < slotMemo.day) { slotMemo.day = 0; slotMemo.slot = 7; }
      while (slotMemo.day < d) { slotMemo.slot = F.advanceSlot(slotMemo.slot, 10 + ((Math.imul(slotMemo.day + 1, 2654435761) >>> 16) % 21)); slotMemo.day++; }
      return slotMemo.slot;
    }
    const devOff = (() => { let v = -1; return () => { if (v >= 0) return v; try { const raw = localStorage.getItem('lp-farm-off'); v = raw == null ? -1 : +raw; if (!(Number.isInteger(v) && v >= 0 && v < 40)) { v = Math.floor(Math.random() * 40); localStorage.setItem('lp-farm-off', String(v)); } } catch (e) { v = 0; } return v; }; })();      // 323: 기기마다 다른 시세 (연습 밭)
    const practiceQuote = (t) => { const d = Math.floor(t / DAY); return { dayKey: dayKey(t), price: F.priceForSlot((slotOf(d) + devOff()) % 40), nextAt: (d + 1) * DAY }; };
    const practiceHist = (t) => { const out = []; for (let i = 6; i >= 1; i--) { const q = practiceQuote(t - i * DAY); out.push({ dayKey: q.dayKey, price: q.price }); } return out; };

    function sync() {      // 계정이 바뀌었으면 메모리·기록을 그 계정 것으로
      const u = (typeof Cloud !== 'undefined' && Cloud.farm && Cloud.farm.uid()) || '';
      if (u === uid && (u || practice)) return;
      uid = u; view = null; pend = null; offset = 0; loadedAt = 0; cached = false; stuck = false; opt.length = 0; clearTimeout(retryT); retryT = 0;
      if (uid) {
        const v = LS.get(VK()); if (v && v.state && Array.isArray(v.state.cells) && v.state.cells.length === 50) { view = v; cached = true; offset = Number(v.offset) || 0; }
        const p = LS.get(OK()); if (p && p.id && p.cmd) { pend = p; arm(); }
        const q = LS.get(QK()); if (Array.isArray(q)) q.forEach((o) => { if (o && o.cmd && OPT_TYPES.has(o.cmd.type)) opt.push({ cmd: o.cmd, op: o.op && o.op.id ? o.op : null, tries: 0 }); });      // 닫기 전에 못 보낸 밭일도 이어서 보냄
        if (opt.length) setTimeout(() => drain(), 0);
      } else {
        const p = LS.get(PKEY);
        practice = p && p.state && p.state.version === 1 && p.state.cells && p.state.cells.length === 50 ? p : { state: F.create({ coins: PRACTICE_COINS }) };
        if (!p) LS.set(PKEY, practice);
      }
      emit();
    }
    const live = () => { sync(); return !!uid; };
    const nowMs = () => (uid ? Date.now() + offset : Date.now());

    async function call(body) {
      const C = Cloud.farm; let tok = ''; try { tok = await Promise.race([C.token(), new Promise((r) => setTimeout(() => r(null), 8000))]); } catch (e) { tok = ''; }
      if (tok === null) { const n = new Error('net'); n.code = 'net'; throw n; }      // 로그인 확인이 멈추면 '연결 없음'으로
      if (!tok) { const e = new Error('login'); e.code = 'login'; throw e; }
      const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 12000);
      let r, j = null;
      try {
        r = await fetch(C.url, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tok, apikey: C.key, 'x-region': 'us-east-1' }, body: JSON.stringify(body), signal: ctl.signal });
        try { j = await r.json(); } catch (e) { j = null; }
      } catch (e) { const n = new Error('net'); n.code = 'net'; throw n; } finally { clearTimeout(to); }
      if (r.ok && j && j.ok) return j;
      const e = new Error((j && j.error) || 'net'); e.code = r.status === 401 ? 'login' : r.status >= 500 || r.status === 429 || !j ? 'net' : String((j && j.error) || 'bad_cmd'); e.view = j && j.view; throw e;
    }
    function accept(v) {      // 서버가 알려 준 밭 · 시세 · 합계를 받아 둠 (코인은 여기서 한 번만 지갑에 반영)
      if (!v || !v.state || !uid) return;
      if (view && Number.isFinite(+v.version) && Number.isFinite(+view.version) && +v.version < +view.version) return;      // 늦게 도착한 옛 응답(느린 '상태 확인')이 방금 산 것·방금 한 일을 되돌리지 않게
      view = v; offset = (Number(v.now) || Date.now()) - Date.now(); cached = false; loadedAt = Date.now();
      LS.set(VK(), Object.assign({}, v, { offset }));
      try { Pet.farmSettle(v.net, uid); } catch (e) { /* 무시 */ }
      emit();
    }
    async function load() {
      if (!live()) return null;
      const my = uid;
      const v = await call({ action: 'state' });
      if (my !== uid) return null;
      accept(v); return v;
    }
    function arm() {      // 확정 못 한 요청이 있으면 15초마다 같은 번호로 다시 보냄
      clearTimeout(retryT); retryT = 0;
      if (!pend) return;
      retryT = setTimeout(async () => { retryT = 0; if (pend && !busy) await settle(); if (pend) arm(); }, 15000);
    }
    async function settle() {
      if (!pend || !uid) return null;
      busy = true;
      let r; try { r = await send(pend, null); } finally { busy = false; }
      if (!pend && opt.length) drain();
      return r;
    }
    /* 밭일(갈기·심기·물주기·캐기)은 누르는 즉시 화면에 반영하고, 서버 확인은 줄을 세워 하나씩 뒤에서 보냄 (서버가 느려도 기다리지 않음) */
    function overlay(st, t) {
      if (!opt.length) return st;
      let cur = Object.assign({}, st, { version: 1 });
      for (const o of opt) { try { cur = F.apply(cur, o.cmd, { now: Math.max(t, cur.lastActionAt || 0), tz: o.cmd.tz }); } catch (e) { /* 안 맞는 일은 건너뜀 */ } }
      return Object.assign(cur, { coins: st.coins });
    }
    function drain() {
      if (draining) return drainP;
      draining = true;
      drainP = (async () => {
        try {
          while (opt.length && uid) {
            if (busy) { await new Promise((r) => setTimeout(r, 100)); continue; }
            const head = opt[0];
            if (pend && !(head.op && head.op.id === pend.id)) { busy = true; try { await send(pend, null); } finally { busy = false; } if (pend) break; continue; }      // 먼저 확정 못 한 이전 요청부터
            if (!view || cached) { busy = true; try { await load(); } catch (e) { /* 마지막으로 본 밭 기준으로 보내 봄 */ } finally { busy = false; } if (!view) { arm(); break; } }
            if (!head.op) { head.op = { id: opUid(), cmd: head.cmd, ver: view.version, t: Date.now() }; pend = head.op; LS.set(OK(), head.op); saveQ(); }
            busy = true; let r; try { r = await send(head.op, view.state); } finally { busy = false; }
            if (!r.ok && r.pending) break;      // 연결이 없음: 줄은 그대로 두고 15초마다·다시 켜질 때 이어서 보냄
          }
        } finally { draining = false; emit(); }
      })();
      return drainP;
    }
    function runOpt(cmd) {
      if (opt.length >= 30) return { ok: false, err: 'busy' };
      cmd = Object.assign({}, cmd, { tz: tz() });
      const s = snap(); if (!s) return { ok: false, err: 'net' };
      let next; try { next = F.apply(Object.assign({}, s.st, { coins: s.coins, version: 1 }), cmd, { now: Math.max(s.now, s.st.lastActionAt || 0), tz: cmd.tz }); } catch (e) { return { ok: false, err: code(e) }; }
      opt.push({ cmd, op: null, tries: 0 }); saveQ(); emit(); drain();
      return { ok: true, before: s.st, after: next, cmd, optimistic: true };
    }
    async function send(op, before) {
      try {
        const res = await call({ action: 'cmd', opId: op.id, ver: op.ver, cmd: op.cmd, quote: op.quote });
        const prev = before || (view && view.state) || null;
        pend = null; LS.del(OK()); clearTimeout(retryT); retryT = 0; stuck = false;
        if (opt.length && opt[0].op && opt[0].op.id === op.id) { opt.shift(); saveQ(); }      // 확인된 밭일은 줄에서 빼고, 서버가 준 밭으로 바꿈 (같은 일을 두 번 겹쳐 그리지 않게 한 번에)
        accept(res);
        return { ok: true, before: prev, after: res.state, delta: res.delta | 0, cmd: res.cmd || op.cmd, replay: !!res.replay };
      } catch (e) {
        const c = e.code || 'net';
        if (c === 'net' || c === 'login') { stuck = true; arm(); emit(); return { ok: false, err: c, pending: true }; }      // 결과를 아직 모름 → 같은 번호 유지
        pend = null; LS.del(OK()); clearTimeout(retryT); retryT = 0; stuck = false;
        if (opt.length && opt[0].op && opt[0].op.id === op.id) {      // 줄 맨 앞 밭일이 거절됨: 다른 기기에서 밭이 바뀐 거면(stale) 새 밭 기준으로 두 번까지 다시, 아니면 버리고 알림
          const h = opt[0];
          if (c === 'stale' && (h.tries | 0) < 2) { h.tries = (h.tries | 0) + 1; h.op = null; } else { opt.shift(); failSubs.forEach((f) => { try { f(c, h.cmd); } catch (x) { /* 무시 */ } }); }
          saveQ();
        }
        if (e.view) accept(e.view); else emit();
        return { ok: false, err: c };
      }
    }
    async function runLive(cmd, opt) {
      if (pend) { const r = await send(pend, null); if (pend) return { ok: false, err: 'pending', pending: true }; return { ok: false, err: 'again', last: r }; }
      if (!view) { try { await load(); } catch (e) { return { ok: false, err: e.code === 'login' ? 'login' : 'net' }; } if (!view) return { ok: false, err: 'net' }; }
      else if (cached) { try { await load(); } catch (e) { /* 연결이 없으면 마지막으로 본 밭 기준으로 보내 보고, 확정 못 하면 '확인 중'으로 남음 */ } }
      const op = { id: opUid(), cmd, ver: view.version, t: Date.now() };
      if (cmd.type === 'sell' && cmd.channel === 'market') op.quote = { dayKey: opt && opt.quote && opt.quote.dayKey, price: opt && opt.quote && opt.quote.price };
      if (cmd.type === 'buy') { try { await Promise.race([Cloud.farm.flush(), new Promise((r) => setTimeout(r, 6000))]); } catch (e) { /* 무시: 서버가 저장된 지갑과 대조 */ } }      // 저장이 너무 늦어도 6초 뒤엔 그대로 진행
      pend = op; LS.set(OK(), op);
      return send(op, view.state);
    }
    function runPractice(cmd, opt) {
      const t = Date.now(), q = practiceQuote(t), before = practice.state;
      if (cmd.type === 'sell' && cmd.channel === 'market' && opt && opt.quote && (opt.quote.dayKey !== q.dayKey || opt.quote.price !== q.price)) return { ok: false, err: 'quote' };
      let next; try { next = F.apply(before, cmd, { now: t, dayKey: q.dayKey, price: q.price, tz: tz() }); } catch (e) { return { ok: false, err: code(e) }; }
      practice = { state: next }; LS.set(PKEY, practice); emit();
      return { ok: true, before, after: next, delta: next.coins - before.coins, cmd };
    }
    async function run(cmd, opts) {
      if (live() && OPT_TYPES.has(cmd.type)) return runOpt(cmd);
      if (live() && (opt.length || draining)) { try { await drain(); } catch (e) { /* 무시 */ } }      // 사고팔기는 앞선 밭일이 서버에 다 확인된 뒤에
      if (busy) { const until = Date.now() + 15000; while (busy && Date.now() < until) await new Promise((r) => setTimeout(r, 120)); }      // 뒤에서 확인 중인 일이 끝나길 기다림 (바로 포기하지 않음)
      if (busy) return { ok: false, err: 'busy' };
      cmd = Object.assign({}, cmd, { tz: tz() });
      busy = true;
      try { return live() ? await runLive(cmd, opts) : runPractice(cmd, opts); } finally { busy = false; }
    }

    /* 화면이 그릴 모양: 로그인·연습이 같은 모양 */
    function snap() {
      live();
      const t = nowMs();
      if (uid) {
        if (!view) return null;
        const st = overlay(view.state, t), q = view.quote || null;
        return { live: true, st, quote: q, hist: view.history || [], coins: Pet.S && Pet.S.coins ? Pet.S.coins.balance | 0 : 0, now: t, totals: view.totals || { sales: 0, spent: 0 }, stale: cached, pend: pend && (stuck || !opt.length) ? pend.cmd : null };
      }
      const q = practiceQuote(t);
      return { live: false, st: practice.state, quote: q, hist: practiceHist(t), coins: practice.state.coins, now: t, totals: null, stale: false, pend: null };
    }
    /* 시세 한도: 남은 개수 + 가장 먼저 돌아오는 칸 (그 시각 · 개수) */
    function quotaInfo(s) {
      const sales = (s.st.marketSales || []).filter((x) => x.at > s.now - F.WINDOW).sort((a, b) => a.at - b.at);
      return { left: F.quota({ marketSales: sales }, s.now), back: sales.length ? { at: sales[0].at + F.WINDOW, qty: sales[0].qty } : null };
    }
    const quoteFresh = (s) => !!(s && s.quote && s.quote.dayKey === dayKey(s.now));
    let touchT = 0;
    function touch() {      // 방에 들어올 때 조용히 한 번: 다른 기기에서 바뀐 코인 반영 (60초에 한 번)
      if (!live() || busy || Date.now() - touchT < 60000) return; touchT = Date.now();
      if (pend) { settle(); return; }
      load().catch(() => { /* 연결이 없으면 다음에 */ });
    }
    window.addEventListener('online', () => { if (uid && pend && !busy) settle(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && uid && pend && !busy) settle(); });
    return {
      live, sync, snap, load, run, settle, touch, quotaInfo, quoteFresh, nowMs, dayKey, practiceQuote, tz,
      pend: () => pend, busy: () => busy, queued: () => opt.length, onFail(f) { failSubs.add(f); return () => failSubs.delete(f); }, stale: () => cached || !view,
      on(f) { subs.add(f); return () => subs.delete(f); },
      resetPractice() { if (uid) return false; practice = { state: F.create({ coins: PRACTICE_COINS }) }; LS.set(PKEY, practice); emit(); return true; },
      PRACTICE_COINS,
    };
  })();
