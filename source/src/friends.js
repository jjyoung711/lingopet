  /* ═════════ 226단계: 친구 + 펫 외출 (진짜 외출) ═════════
     · 친구: 방문한 방에서 ＋ Friend → 상대가 명예의 전당 Friends 탭에서 ✓ 수락
     · 외출: 친구 방에서 Send → 30분·1시간·3시간. 그동안 내 방은 비고 게이지가 멈춤 (Pet.outs = 멈춤 구간) — 보내기는 하루에 한 번 (259단계)
     · 친구 펫이 내 방에 와 있는 동안 내 펫의 애정도는 20% 느리게 줄어듦 (다른 게이지는 그대로 · 259단계 Pet.buddy)
     · 방 하나에는 주인 펫 포함 3마리까지 — 이미 2마리가 와 있으면 Send 때 'Full' (260단계 · 서버 send_pet도 막음)
     · 친구 방에는 손님 펫으로 나옴 — 쓰다듬으면 ♥ (295단계: 주인 펫 애정 +5씩, 100까지 · 외출 중에도 몇 초 안에 바로 반영) · 쓰다듬은 친구도 처음 3번은 +1코인
     · 서버: friends · outings 표 + 함수(request_friend · answer_friend · send_pet · pet_guest · end_outing) */
  const Friends = (() => {
    const REL = new Map();      // 상대 id → 'friend' | 'in'(나에게 신청) | 'out'(내가 신청)
    let loaded = 0;
    const fEsc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const IC = {
      add: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="13" cy="11" r="5.5" fill="#FFB27A" stroke="#C9733A" stroke-width="1.6"/><path d="M3.5 27c.8-5.4 4.6-8.5 9.5-8.5s8.7 3.1 9.5 8.5z" fill="#7FB8F0" stroke="#3E7FC2" stroke-width="1.6" stroke-linejoin="round"/><circle cx="24.5" cy="10.5" r="6" fill="#2FC09A"/><path d="M24.5 7.3v6.4M21.3 10.5h6.4" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>',
      wait: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9 4h14M9 28h14M10.5 4c0 7 11 7 11 12s-11 5-11 12M21.5 4c0 7-11 7-11 12s11 5 11 12" fill="none" stroke="#8A96A3" stroke-width="2.2" stroke-linecap="round"/><path d="M12.5 25c1-2.5 6-2.5 7 0z" fill="#F2C14E"/></svg>',
      ok: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12" fill="#2FC09A"/><path d="m10 16.5 4 4 8-9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      send: '<svg viewBox="0 0 32 32" aria-hidden="true" style="overflow:visible"><image x="0.4" y="-0.45" href="data:image/webp;base64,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" width="32" height="32"/></svg>',      // 300단계: 보내기 = 발바닥 종이비행기 (사용자 그림)
      friends: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8.5" cy="8.5" r="3.6" fill="#FFB27A"/><circle cx="16" cy="9.5" r="3.1" fill="#FFCFA6"/><path d="M2.5 20c.6-3.8 3-6 6-6s5.4 2.2 6 6z" fill="#7FB8F0"/><path d="M12.5 20c.4-3 2.2-4.8 4.5-4.8s4.1 1.8 4.5 4.8z" fill="#A6D4F7"/></svg>',
      heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3.6 12.9A5 5 0 0 1 12 6.1a5 5 0 0 1 8.4 6.8z" fill="#FF6F91"/></svg>',
    };
    const signed = () => typeof Cloud !== 'undefined' && Cloud.on() && !!Cloud.user;
    async function load(force) {
      if (!signed()) { REL.clear(); return []; }
      if (!force && Date.now() - loaded < 15000) return [...REL.entries()].map(([other, rel]) => ({ other, rel }));
      const list = await Cloud.friends(); REL.clear();
      list.forEach((f) => REL.set(f.other, f.status === 'accepted' ? 'friend' : f.dir));
      loaded = Date.now(); return list.map((f) => ({ other: f.other, rel: REL.get(f.other) }));
    }
    const rel = (id) => REL.get(id) || null;
    function toast(html, ms) {
      const t = h('div', 'fr-toast', html); t.setAttribute('role', 'status'); document.body.appendChild(t);
      setTimeout(() => t.classList.add('out'), ms || 2800); setTimeout(() => t.remove(), (ms || 2800) + 450);
    }
    const myPet = () => { const D = Pet.S && Pet.S.dog; if (!D) return null; let k = ''; try { k = typeof Baby !== 'undefined' ? Baby.key(D.breed) : ''; } catch (e) { k = ''; } return { breed: D.breed, name: D.name, k: k || '' }; };
    const MAX_GUESTS = 2;      // 260단계: 방 하나에 펫은 3마리까지 (주인 펫 + 놀러 온 펫 2)
    const full = () => { try { Sound.error ? Sound.error() : Sound.pop(); } catch (e) { /* 무시 */ } toast(`🏠<b>Full · 3 / 3</b>`, 2800); };
    const canSend = () => !!(Pet.ready && Pet.S && Pet.S.dog && Pet.S.dog.status === 'home' && !Pet.outNow() && (() => { const v = Pet.view(); return v && v.status === 'home'; })());
    /* ── 방문한 방의 오른쪽 둥근 단추 (Album · Collection 아래) ── */
    function sideHTML(r) {      // 298단계: 친구 방 단추는 아이콘만 (글씨 없음)
      if (!signed() || !r || !r.user_id || r.me) return '';
      const st = rel(r.user_id);
      if (st === 'friend' && canSend() && Pet.sentToday()) return `<button class="study-cta vs-btn dim" type="button" data-k="later" aria-label="Send: once a day"><span class="sc-ic">${IC.send}</span></button>`;      // 259단계: 하루에 한 번
      if (st === 'friend') return canSend() ? `<button class="study-cta vs-btn" type="button" data-k="send" aria-label="Send"><span class="sc-ic">${IC.send}</span></button>`
        : (Pet.outNow() && Pet.outNow().host === r.user_id ? '' : `<button class="study-cta vs-btn dim" type="button" data-k="send" disabled aria-label="Send"><span class="sc-ic">${IC.send}</span></button>`);
      if (st === 'in') return `<button class="study-cta vs-btn" type="button" data-k="accept" aria-label="Accept friend"><span class="sc-ic">${IC.ok}</span></button>`;
      if (st === 'out') return `<button class="study-cta vs-btn dim" type="button" data-k="wait" disabled aria-label="Request sent"><span class="sc-ic">${IC.wait}</span></button>`;
      return `<button class="study-cta vs-btn" type="button" data-k="add" aria-label="Add friend"><span class="sc-ic">${IC.add}</span></button>`;
    }
    function wireSide(sec, r, redraw) {
      const q = (k) => sec.querySelector(`.vs-btn[data-k="${k}"]`);
      if (q('add')) q('add').addEventListener('click', async () => {
        Sound.tap(); const b = q('add'); b.disabled = true;
        try { const s = await Cloud.request(r.user_id); REL.set(r.user_id, s === 'accepted' ? 'friend' : 'out'); toast(`${IC.add}<b>${s === 'accepted' ? '🤝' : '⏳'}</b>`); } catch (e) { b.disabled = false; toast('↻'); return; }
        redraw();
      });
      if (q('accept')) q('accept').addEventListener('click', async () => {
        Sound.tap(); try { await Cloud.answer(r.user_id, true); REL.set(r.user_id, 'friend'); try { Sound.success(); } catch (e) { /* 무시 */ } toast(`${IC.ok}<b>🤝 ${fEsc(r.nick || '')}</b>`); } catch (e) { toast('↻'); return; }
        redraw();
      });
      if (q('send') && !q('send').disabled) q('send').addEventListener('click', async () => {
        Sound.tap(); if (Pet.sentToday()) { redraw(); return; }
        const b = q('send'); b.disabled = true;
        let n = 0; try { n = Cloud.guestCount ? await Cloud.guestCount(r.user_id) : 0; } catch (e) { n = 0; }      // 260단계: 방 하나에 3마리까지 (주인 펫 + 손님 2)
        b.disabled = false;
        if (n >= MAX_GUESTS) { full(); return; }
        sendSheet(r);
      });
      if (q('later')) q('later').addEventListener('click', () => { Sound.tap(); toast(`${IC.send}<b>1 / day · 🌙 Tomorrow</b>`); });
    }
    /* ── 보내기 창: 내 펫 → 친구 방 · 시간 고르기 ── */
    function sendSheet(r) {
      const p = myPet(); if (!p) return;
      const el = h('div', 'pm fr-send'); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Send my pet');
      let min = 60;
      el.innerHTML = `<div class="pm-card"><button class="pm-x" type="button" aria-label="Close">×</button>
        <div class="fs-trip"><span class="fs-pet">${Rank.petFig(p, 'fs-fig')}<b>${fEsc(p.name)}</b></span><span class="fs-arrow" aria-hidden="true">→</span><span class="fs-home">${Rank.paw(Rank.lvOf(r.xp), 'md')}<b>${fEsc(r.nick || '')}</b></span></div>
        <div class="fs-time" role="radiogroup" aria-label="How long">${[[30, '30m'], [60, '1h'], [180, '3h']].map(([m, t]) => `<button type="button" class="fs-chip${m === min ? ' on' : ''}" data-m="${m}" role="radio" aria-checked="${m === min}">⏱ ${t}</button>`).join('')}</div>
        <button class="cta fs-go" type="button">${IC.send}<span>Send</span></button></div>`;
      const bye = () => el.remove();
      el.addEventListener('click', (e) => { if (e.target === el) bye(); });
      el.querySelector('.pm-x').addEventListener('click', () => { Sound.tap(); bye(); });
      el.querySelectorAll('.fs-chip').forEach((c) => c.addEventListener('click', () => { Sound.tap(); min = +c.dataset.m; el.querySelectorAll('.fs-chip').forEach((x) => { const on = x === c; x.classList.toggle('on', on); x.setAttribute('aria-checked', String(on)); }); }));
      el.querySelector('.fs-go').addEventListener('click', async () => {
        const go = el.querySelector('.fs-go'); if (go.disabled) return; if (Pet.sentToday()) { bye(); toast(`${IC.send}<b>1 / day · 🌙 Tomorrow</b>`); return; } go.disabled = true; Sound.tap();
        try {
          const nick = (Pet.S.profile && Pet.S.profile.nick) || 'Player';
          let to = Pet.now() + min * 60000;
          const id = await Cloud.sendPet(r.user_id, p, min, nick).catch(async (e) => {      // 지난번에 보내진 것이면 그 외출을 이어 감
            const o = /already out/.test((e && e.message) || '') && await Cloud.myOuting(); if (!o || o.host !== r.user_id) throw e;
            to = Date.parse(o.ends_at); return o.id;
          });
          if (!id || !Pet.goOut({ id, host: r.user_id, hostNick: r.nick || '', to })) throw new Error('out');
          try { Cloud.push(); } catch (e) { /* 무시 */ }
          bye(); try { Sound.fanfare ? Sound.fanfare() : Sound.success(); } catch (e) { /* 무시 */ }
          toast(`${Rank.petFig(p, 'fr-tfig')}<b>${fEsc(p.name)} → ${fEsc(r.nick || '')}</b>`, 3200);
          Shell.go(Room, {});
        } catch (e) { if (/room full/.test((e && e.message) || '')) { bye(); full(); return; } console.warn('send pet', e); go.disabled = false; toast('↻'); }
      });
      document.body.appendChild(el);
    }
    /* ── 외출이 끝남: 서버에서 ♥ 수를 받아 애정에 더함 ── */
    let finishing = false;
    async function finish(early) {
      const o = Pet.S && Pet.S.out; if (!o || finishing) return; finishing = true;
      let n = 0; try { if (signed()) { const x = await Cloud.endOuting(o.id); n = x > 0 ? x : 0; } } catch (e) { if (early) { finishing = false; toast('↻'); return; } n = 0; }      // 부르기가 서버에 안 닿으면 그대로 둠 (양쪽 방에 같이 있지 않게)
      const r = Pet.comeBack(n); finishing = false; if (!r) return;
      const D = Pet.S.dog; try { Sound.success(); } catch (e) { /* 무시 */ }
      toast(`${IC.heart}<b>${fEsc(D ? D.name : '')} 🏠${r.bonus ? ` ♥ +${r.bonus}` : ''}</b>`, 3400);
      try { Cloud.push(); } catch (e) { /* 무시 */ }
      if (typeof Room !== 'undefined' && document.getElementById('app').dataset.screen === 'room') Shell.go(Room, {});
    }
    const hms = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)), hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60; return (hh ? hh + ':' + String(mm).padStart(2, '0') : String(mm)) + ':' + String(ss).padStart(2, '0'); };
    /* ── 내 방 (Room이 부름): 외출 중이면 빈 방 + 남은 시간 · 친구 펫 손님 ── */
    let lastRoom = null, hooked = false;
    function guestsIn(E, sec) {
      if (!signed() || !sec.isConnected || sec.dataset.guests) return;
      sec.dataset.guests = '1';
      load(true).then(async (l) => {      // 받은 친구 신청 = 트로피 단추에 빨간 점 (Hall of Fame 목록에 실제로 보이는 사람만 셈 — 프로필이 없는 사람의 신청은 받을 수 없으니 점도 없음)
        const ids = l.filter((f) => f.rel === 'in').map((f) => f.other), rows = ids.length ? await Cloud.boardOf(ids) : [], b = sec.querySelector('.pr-rank');
        if (b) b.classList.toggle('dot', rows.length > 0);
      }).catch(() => {});
      Cloud.guests().then((list) => { if (!sec.isConnected || !list.length) return; list.slice(0, 2).forEach((g, i) => addGuest(E, sec, g, i)); }).catch(() => { delete sec.dataset.guests; });
      if (Cloud.visits) Cloud.visits().then((v) => { if (v.length || (Pet.S && Pet.S.dog && Pet.S.dog.buddy && Pet.S.dog.buddy.length)) Pet.buddy(v); }).catch(() => {});      // 259단계: 친구 펫이 와 있던 동안 내 펫 애정도는 20% 느리게
    }
    /* 298단계: 친구들이 내 펫을 쓰다듬은 만큼 애정도 +5씩 (방을 열 때 · 1분에 한 번만 물어봄) → 하트 알림 */
    let patAsk = 0;
    async function takePats() {
      if (!signed() || !Cloud.takePats || Date.now() - patAsk < 60000) return; patAsk = Date.now();
      try {
        const list = await Cloud.takePats(); if (!Array.isArray(list) || !list.length) return;
        const n = list.reduce((a, x) => a + (+x.n || 0), 0); if (!(n > 0)) return;
        const r = Pet.friendPat(n, 'pat:' + Date.now()); if (!r || !r.ok) return;
        toast(`${IC.heart}<b>+${5 * n}</b> <small>${list.slice(0, 3).map((x) => fEsc(x.nick || '')).join(' · ')}</small>`, 3600);
      } catch (e) { /* 무시 */ }
    }
    function room(E, sec) {
      if (!E || !sec) return;
      lastRoom = { E, sec }; takePats();
      if (!hooked && typeof Cloud !== 'undefined') { hooked = true; Cloud.onChange((st) => { if (st === 'in' && lastRoom && lastRoom.sec.isConnected) { guestsIn(lastRoom.E, lastRoom.sec); takePats(); } }); }      // 로그인이 늦게 끝나도 손님 펫이 보이고 쓰다듬은 애정이 들어오게
      if (Pet.outStale()) { finish(false); return; }
      const o = Pet.outNow();
      if (o) {
        E.stage.classList.add('out'); sec.classList.add('pet-out');
        const D = Pet.S.dog, p = myPet();
        const card = h('div', 'fo-card', `<span class="fo-pic">${Rank.petFig(p, 'fo-fig')}</span><span class="fo-tx"><b>${fEsc(D.name)}</b><small>🏠 ${fEsc(o.hostNick || '')}</small></span><span class="fo-time">⏱ <b>${hms(o.to - Pet.now())}</b></span><span class="fo-acts"><button class="fo-visit" type="button" aria-label="Visit"><svg viewBox="0 0 28 28" aria-hidden="true"><path d="M4.5 13 14 5l9.5 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.5 11.5V23h13V11.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M12 23v-6h4v6" fill="currentColor"/></svg><span>Visit</span></button><button class="fo-back" type="button" aria-label="Call back"><svg viewBox="0 0 28 28" aria-hidden="true"><path d="M10.5 6.5 4.5 12l6 5.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.5 12h11a6 6 0 0 1 0 12H12" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Back</span></button></span>`);      // 261단계: 작은 단추 · 굵은 유턴 화살표 + Back
        (E.room || sec).appendChild(card);
        const tb = card.querySelector('.fo-time b');
        const tick = setInterval(() => { if (!card.isConnected) { clearInterval(tick); return; } const left = o.to - Pet.now(); tb.textContent = hms(left); if (left <= 0) { clearInterval(tick); finish(false); } }, 1000);
        /* 295단계: 친구가 쓰다듬으면 내 펫 애정도가 바로 참 (8초마다 확인 · 화면이 보일 때만) */
        const love = async () => {
          if (!card.isConnected) return;
          if (!document.hidden && signed()) { try { const n = await Cloud.outingPets(o.id); const add = n != null ? Pet.outLove(n) : 0; if (add > 0 && card.isConnected) { const fx = h('span', 'fo-love', `${IC.heart}+${add}`); card.appendChild(fx); setTimeout(() => fx.remove(), 1600); try { Sound.pop ? Sound.pop() : Sound.tap(); } catch (e) { /* 무시 */ } } } catch (e) { /* 무시 */ } }
          setTimeout(love, 8000);
        };
        love();
        card.querySelector('.fo-back').addEventListener('click', () => { Sound.tap(); finish(true); });
        card.querySelector('.fo-visit').addEventListener('click', async (ev) => {      // 262단계: 내 펫이 놀러 간 친구 방 구경 (Back과 떨어져 있어 잘못 누르기 어려움)
          const b = ev.currentTarget; if (b.disabled) return; b.disabled = true; Sound.tap();
          try { const rows = await Cloud.boardOf([o.host]); const r = rows && rows[0]; if (r) { Shell.go(Rank.Visit, Object.assign({ home: true }, r)); return; } } catch (e) { /* 무시 */ }
          b.disabled = false; toast('🏠 ' + (o.hostNick || ''));
        });
      }
      guestsIn(E, sec);
    }
    function addGuest(E, sec, g, i) {
      const p = g.pet || {}; let feet = 0.87; try { feet = roomOf(p.breed).feet || 0.87; } catch (e) { /* 무시 */ }
      const box = document.createElement('div'); box.innerHTML = Rank.roomPet(p, feet); const el = box.firstElementChild; if (!el) return;
      el.classList.add('fg-pet'); el.style.left = (i ? 78 : 24) + '%'; el.dataset.id = g.id;
      const tag = h('span', 'fg-tag', `<b>${fEsc(p.name || '')}</b><i>${IC.heart}<em>${g.pets || 0}</em></i>`); el.appendChild(tag);
      E.stage.appendChild(el);
      const size = () => { if (E.dog && E.dog.style.height) el.style.height = E.dog.style.height; };
      size(); setTimeout(size, 400); setTimeout(size, 1200);
      const ends = Date.parse(g.ends_at) || 0, gone = setInterval(() => { if (!el.isConnected) { clearInterval(gone); return; } if (Date.now() > ends) { clearInterval(gone); el.remove(); } }, 15000);
      let mine = 0, busy = false;
      el.addEventListener('click', async (e) => {
        e.stopPropagation(); if (busy) return; busy = true;
        el.classList.remove('bop'); void el.offsetWidth; el.classList.add('bop');
        const hb = h('i', 'fg-heart', IC.heart); el.appendChild(hb); setTimeout(() => hb.remove(), 900);
        try { if (typeof Voice !== 'undefined') { Sound.unlock && Sound.unlock(); Voice.bark(p.breed); } } catch (err) { /* 무시 */ }
        try {
          const n = await Cloud.petGuest(g.id);
          if (n >= 0) { tag.querySelector('em').textContent = n; if (mine < 3) { mine++; try { Pet.judge('fg:' + g.id + ':' + mine, 'bonus', 'friend', 'Petted ' + (p.name || 'a friend\'s pet'), 1); } catch (err) { /* 무시 */ } } }
        } catch (err) { /* 무시 */ }
        setTimeout(() => { busy = false; }, 450);
      });
    }
    window.__friends = { REL, load, finish };      // 확인용
    return { IC, load, rel, sideHTML, wireSide, sendSheet, room, finish, toast, signed };
  })();
