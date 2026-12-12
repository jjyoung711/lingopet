
  /* ───────── 두더지 가게(판매 창) ─────────
     · 두더지 그림은 인사 → (개수 고르는 동안) 감정 → (판매 확정 뒤) 지급, 같은 자리에서 바뀜
     · 개수·오늘 단가·받을 코인·판매 단추는 그림 밖의 진짜 글자·단추
     · 시세 판매: 오늘 단가(모든 계정 같음), 72시간 안에 최대 10개 / 상시 납품: 개당 4코인, 한도 없음 (서로 따로)
     · 한도보다 많이 고르면 한도로 줄이고, 남는 것은 자동으로 납품하지 않음 */
  const FarmTrade = (() => {
    const F = globalThis.PotatoFarm, C = FarmCore, A = 'assets/farm/';
    const e2 = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const coin = (cls) => (typeof coinIc === 'function' ? coinIc(cls || '') : '<span class="coin"></span>');
    const IC = {
      x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
      minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>',
      plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>',
      clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    };
    const MSG = { quote: 'Price changed. Check and tap again.', quota: 'Market limit reached.', stale: 'Updated from another device.', net: 'No connection. Will confirm when online.', pending: 'Waiting to confirm.', login: 'Sign in to save.', bad_sell_qty: 'Pick how many.', bad_channel: 'Try again.', busy: '', again: 'Saved. Check and tap again.', sync: 'Try again.' };
    const img = (n) => `${A}shop/${n}.png`;
    function dur(ms) {
      ms = Math.max(0, Math.ceil(ms / 1000));
      const d = Math.floor(ms / 86400), hh = Math.floor(ms % 86400 / 3600), m = Math.floor(ms % 3600 / 60), s = ms % 60, p2 = (n) => String(n).padStart(2, '0');
      return d ? `${d}d ${hh}h` : hh ? `${hh}h ${p2(m)}m` : `${m}m ${p2(s)}s`;
    }
    const clock = (t) => { try { return new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } };
    const mmdd = (key) => key.slice(5).replace('-', '/');

    function open(opt) {
      opt = opt || {};
      let alive = true, ch = 'market', qty = 1, touched = false, receipt = null, busy = false, note = '', tickT = 0, hold = 0, holdT = 0, refreshing = false;
      const from = opt.from || document.activeElement;
      const bg = h('div', 'fm-bg');
      bg.innerHTML = `<div class="fm-sheet fm-trade" role="dialog" aria-modal="true" aria-label="Potato market">
        <button class="fm-x" type="button" aria-label="Close">${IC.x}</button>
        <div class="fm-mole"><img alt="" draggable="false"></div>
        <div class="fm-tb"></div></div>`;
      document.body.appendChild(bg);
      const sheet = bg.firstElementChild, moleEl = sheet.querySelector('.fm-mole img'), body = sheet.querySelector('.fm-tb');
      const closeBtn = sheet.querySelector('.fm-x');
      const preload = ['mole_greet', 'mole_appraise', 'mole_pay'].map((n) => { const i = new Image(); i.src = img(n); return i; });      // 그림 바꿀 때 깜빡이지 않게
      void preload;

      const snap = () => C.snap();
      const limits = (s) => {
        const q = C.quotaInfo(s), pot = s.st.potatoes | 0;
        const max = ch === 'market' ? Math.min(pot, q.left) : pot;
        return { q, pot, max };
      };
      const unit = (s) => (ch === 'market' ? (s.quote ? s.quote.price : 0) : F.COOP_PRICE);
      function setMole() { const n = receipt ? 'mole_pay' : touched ? 'mole_appraise' : 'mole_greet'; const u = img(n); if (moleEl.getAttribute('src') !== u) moleEl.src = u; }
      function clamp(s) {
        const L = limits(s);
        if (L.max < 1) { qty = 1; return L; }
        if (qty > L.max) { qty = L.max; if (L.pot > L.max) note = `Limit ${L.max}`; }
        if (qty < 1) qty = 1;
        return L;
      }
      function renderTabs() { }

      /* ── 개수 고르는 화면 ── */
      function renderChoose() {
        const s = snap(); setMole(); renderTabs();
        if (!s) { body.innerHTML = '<p class="fm-load"><span class="spin"></span></p>'; return; }
        const L = clamp(s), p = unit(s), live = s.live;
        const stale = ch === 'market' && !C.quoteFresh(s);
        const hist = (s.hist || []).slice(-6);
        const hi = Math.max(15, ...hist.map((x) => x.price), s.quote ? s.quote.price : 0);
        const bars = hist.concat(s.quote ? [{ dayKey: s.quote.dayKey, price: s.quote.price, today: 1 }] : []).map((x) => `<li${x.today ? ' class="now"' : ''}><i style="height:${Math.round(x.price / hi * 100)}%"></i><b>${x.price}</b><small>${e2(mmdd(x.dayKey))}</small></li>`).join('');
        body.innerHTML = `
          <div class="fm-q ${ch}"><img src="${img('potato')}" alt="" draggable="false"><b class="fm-p" aria-label="Price per potato">${p}</b>${coin()}${ch === 'market' ? `<span class="fm-cd" aria-live="off">${IC.clock}<em></em></span>` : ''}</div>
          ${ch === 'market' ? `<ol class="fm-hist" aria-label="Recent prices">${bars}</ol>` : ''}
          <div class="fm-qty"><button type="button" class="fm-st m" aria-label="Fewer">${IC.minus}</button><input class="fm-in" type="number" inputmode="numeric" min="1" max="${Math.max(1, L.max)}" step="1" value="${qty}" aria-label="How many potatoes"><button type="button" class="fm-st p" aria-label="More">${IC.plus}</button><button type="button" class="fm-max" aria-label="All">Max</button></div>
          <button type="button" class="fm-sell"${L.max < 1 || busy || s.pend ? ' disabled' : ''}><span class="fm-sum"></span></button>
          <p class="fm-note" role="status" aria-live="polite"></p>
          ${stale ? '<p class="fm-warn">Price updates at midnight UTC.</p>' : ''}${s.pend ? `<p class="fm-warn">${IC.clock}<span>Waiting to confirm</span></p>` : ''}`;
        wireChoose(); upd();
      }
      function upd() {      // 개수·합계·카운트다운만 다시 씀 (입력 중 칸이 튀지 않게)
        const s = snap(); if (!s || receipt) return;
        const L = clamp(s), p = unit(s);
        const sum = body.querySelector('.fm-sum'), inp = body.querySelector('.fm-in'), nt = body.querySelector('.fm-note');
        if (inp && document.activeElement !== inp) inp.value = String(qty);
        if (inp) inp.max = String(Math.max(1, L.max));
        if (sum) sum.innerHTML = L.max < 1 ? (L.pot < 1 ? 'No potatoes' : 'Limit reached') : `<span>${qty} × ${p} =</span> <b>${qty * p}</b>${coin()}`;
        if (nt) nt.textContent = note;
        const cd = body.querySelector('.fm-cd em');
        if (cd && s.quote) cd.textContent = `${clock(s.quote.nextAt)} · ${dur(s.quote.nextAt - s.now)}`;
        const bk = body.querySelector('.fm-back em');
        if (bk) { const q = C.quotaInfo(s); bk.textContent = q.back ? `+${q.back.qty} · ${dur(q.back.at - s.now)}` : ''; }
        const mn = body.querySelector('.fm-st.m'), pl = body.querySelector('.fm-st.p');
        if (mn) mn.disabled = qty <= 1; if (pl) pl.disabled = qty >= L.max;
        const sb = body.querySelector('.fm-sell'); if (sb) sb.disabled = L.max < 1 || busy || !!s.pend;
      }
      function step(d) { const s = snap(); if (!s) return; const L = limits(s); touched = true; note = ''; const n = Math.min(Math.max(1, L.max), Math.max(1, qty + d)); if (qty + d > L.max && L.pot > L.max && d > 0) note = `Limit ${L.max}`; qty = n; setMole(); upd(); }
      function wireChoose() {
        const inp = body.querySelector('.fm-in'), sell = body.querySelector('.fm-sell');
        inp.addEventListener('input', () => { touched = true; note = ''; const v = parseInt(inp.value, 10); const s = snap(); const L = s ? limits(s) : { max: 1, pot: 0 }; if (Number.isFinite(v)) { qty = Math.max(1, v); if (L.max >= 1 && qty > L.max) { qty = L.max; if (L.pot > L.max) note = `Limit ${L.max}`; inp.value = String(qty); } } setMole(); upd(); });
        inp.addEventListener('blur', () => { inp.value = String(qty); });
        inp.addEventListener('keydown', (e) => { if (e.key === 'ArrowUp') { e.preventDefault(); step(1); inp.value = String(qty); } else if (e.key === 'ArrowDown') { e.preventDefault(); step(-1); inp.value = String(qty); } else if (e.key === 'Enter') { e.preventDefault(); sell.click(); } });
        body.querySelector('.fm-max').addEventListener('click', () => { Sound.tap(); const s = snap(); if (!s) return; const L = limits(s); touched = true; note = ''; qty = Math.max(1, L.max); if (L.pot > L.max) note = `Limit ${L.max}`; setMole(); upd(); });
        for (const b of body.querySelectorAll('.fm-st')) {
          const d = b.classList.contains('p') ? 1 : -1;
          const stop = () => { clearTimeout(holdT); clearInterval(hold); holdT = 0; hold = 0; };
          b.addEventListener('pointerdown', (e) => { if (b.disabled) return; e.preventDefault(); Sound.tap(); step(d); stop(); holdT = setTimeout(() => { hold = setInterval(() => step(d), 85); }, 380); });
          for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, stop);
          b.addEventListener('click', (e) => { if (e.detail === 0) { step(d); } });      // 키보드(Enter·Space)로 누른 경우
        }
        sell.addEventListener('click', sellNow);
      }

      async function refreshQuote() {
        if (refreshing) return; refreshing = true;
        try { if (C.live()) await C.load(); } catch (e) { /* 무시 */ }
        refreshing = false;
        if (alive && !receipt) renderChoose();
      }
      async function sellNow() {
        if (busy || receipt) return;
        const s = snap(); if (!s) return;
        const L = limits(s);
        if (L.max < 1) return;
        qty = Math.min(qty, L.max);
        if (ch === 'market' && !C.quoteFresh(s)) { note = 'Price updated. Check and tap again.'; await refreshQuote(); if (alive) { const n = body.querySelector('.fm-note'); if (n) n.textContent = note; } return; }
        busy = true; note = ''; upd();
        const want = qty, price = unit(s);
        const r = await C.run({ type: 'sell', channel: ch, qty: want }, { quote: s.quote });
        busy = false;
        if (!alive) return;
        if (r.ok) {
          const s2 = snap(), q2 = s2 ? C.quotaInfo(s2) : null, got = r.delta > 0 ? r.delta : want * price;
          receipt = { qty: want, got, pot: r.after.potatoes | 0, coins: s2 ? s2.coins : 0, quota: q2, market: ch === 'market' };
          try { Sound.cash(); } catch (e) { /* 무시 */ }
          renderReceipt(); return;
        }
        if (r.err === 'quote' || r.err === 'stale' || r.err === 'again' || r.err === 'quota') { note = MSG[r.err] || ''; renderChoose(); return; }
        note = MSG[r.err] != null ? MSG[r.err] : 'Try again.';
        try { Sound.error(); } catch (e) { /* 무시 */ }
        renderChoose();
      }
      /* ── 판매가 끝난 뒤: 두더지 지급 그림 + 보관·지갑·남은 한도 ── */
      function renderReceipt() {
        setMole(); renderTabs();
        const R = receipt, q = R.quota;
        body.innerHTML = `<div class="fm-rc"><div class="fm-got" aria-label="Received">+<b>${R.got}</b>${coin('big')}</div>
          <button type="button" class="fm-sell ok">OK</button></div>`;
        const bk = body.querySelector('.fm-back em'); if (bk && q && q.back) { const s = snap(); bk.textContent = `+${q.back.qty} · ${dur(q.back.at - (s ? s.now : Date.now()))}`; }
        const ok = body.querySelector('.fm-sell'); ok.addEventListener('click', () => { Sound.tap(); receipt = null; touched = false; renderChoose(); }); ok.focus();
      }

      /* ── 열고 닫기 ── */
      function close() {
        if (!alive) return; alive = false;
        clearInterval(tickT); clearInterval(hold); clearTimeout(holdT); document.removeEventListener('keydown', onKey, true); offSub();
        bg.classList.add('out'); setTimeout(() => bg.remove(), 160);
        try { if (from && from.focus && from.isConnected) from.focus(); } catch (e) { /* 무시 */ }
        if (opt.onClose) opt.onClose();
      }
      function onKey(e) {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
        if (e.key === 'Tab') {      // 창 안에서만 돌게
          const f = [...sheet.querySelectorAll('button:not([disabled]),input')].filter((x) => x.offsetParent !== null); if (!f.length) return;
          const i = f.indexOf(document.activeElement);
          if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (i === f.length - 1 || i < 0)) { e.preventDefault(); f[0].focus(); }
        }
      }
      document.addEventListener('keydown', onKey, true);
      bg.addEventListener('pointerdown', (e) => { if (e.target === bg) { e.preventDefault(); close(); } });
      closeBtn.addEventListener('click', () => { Sound.tap(); close(); });
      const offSub = C.on(() => { if (alive && !receipt && !busy) { const a = document.activeElement; if (!(a && a.classList && a.classList.contains('fm-in'))) renderChoose(); else upd(); } });
      tickT = setInterval(() => { if (!alive) return; const s = snap(); if (!s) return; if (!receipt) { upd(); if (ch === 'market' && !C.quoteFresh(s) && !busy) refreshQuote(); } else { const bk = body.querySelector('.fm-back em'); const q = receipt.quota; if (bk && q && q.back) bk.textContent = `+${q.back.qty} · ${dur(q.back.at - s.now)}`; } }, 1000);
      renderChoose();
      closeBtn.focus();
      if (C.live()) C.load().catch(() => { /* 연결이 없으면 마지막으로 본 값 */ });
      return { close };
    }
    return { open, dur, clock };
  })();
