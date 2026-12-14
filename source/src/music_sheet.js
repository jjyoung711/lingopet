  /* ───────── Settings: 설정은 이 화면 하나 (홈 오른쪽 위 메뉴의 Settings · 홈 아래 톱니 모두 여기로) ─────────
     음량 네 줄(Master Volume · Background Music · Sound Effects · Word Audio) + 배경음악 고르기(미리 듣기) + 저장 위치 안내 (+ 선생님: 돌봄 시간 멈춤).
     저장·재생은 모두 AudioHub가 함. 마이크(받아쓰기)는 이 음량들과 무관 */
  const MusicSheet = (() => {
    let el = null, off = null, pvT = 0;
    const S = (d) => `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
    const ART = {
      original: S('<rect x="6" y="5" width="16" height="18" rx="4"/><path d="M10 9v8M14 9v11M18 9v6"/><circle cx="14" cy="20.5" r=".6" fill="currentColor"/>'),                      // 칼림바
      citypop: S('<path d="M4 23V13l5-2v12M9 23V7l6-2v18M15 23V11l5 2v10M3 23h22"/><path d="M11.5 10v0M11.5 14v0M11.5 18v0M17.5 16v0M17.5 20v0"/><circle cx="22" cy="6" r="2"/>'),   // 도시 야경
      lofi: S('<path d="M6 12h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z"/><path d="M19 13h1.5a2.5 2.5 0 0 1 0 5H19"/><path d="M10 8c0-1.5 1.5-1.5 1.5-3M14.5 8c0-1.5 1.5-1.5 1.5-3"/>'),   // 따뜻한 커피
      adventure: S('<path d="M5 9l18-2v3L5 12zM5 15l18-1v3L5 18.5z"/><path d="M8 22l3-3.6M20 22l-3-4"/><circle cx="7.5" cy="22.5" r="1.2"/><circle cx="20.5" cy="22.5" r="1.2"/>'),   // 마림바
      jazz: S('<path d="M9 21V7l12-2.5v13"/><circle cx="6.5" cy="21" r="2.5"/><circle cx="18.5" cy="17.5" r="2.5"/><path d="M9 11l12-2.5"/>'),   // 228단계: 재즈 (음표)
      kpop: S('<rect x="10" y="3" width="8" height="12" rx="4"/><path d="M6.5 12a7.5 7.5 0 0 0 15 0M14 19.5V24M10 24h8"/><path d="M3 5l1 1.5M25 5l-1 1.5M3.5 11h1.5M23 11h1.5"/>'),   // 228단계: K-팝 (마이크)
      kfolk: S('<path d="M5 9c4 2 4 8 0 10M23 9c-4 2-4 8 0 10"/><path d="M5 9h18M5 19h18"/><ellipse cx="5" cy="14" rx="2" ry="5"/><ellipse cx="23" cy="14" rx="2" ry="5"/>'),   // 228단계: K-포크 (장구)
    };
    const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>', STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor"/></svg>';
    const PENCIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>', XIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    const eh = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const cleanNick = (t) => String(t || '').replace(/[<>&"'`\\/]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14);
    const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    function endPreview() { clearTimeout(pvT); pvT = 0; AudioHub.previewEnd(); }
    function close() {
      if (!el) return;
      endPreview(); if (off) off(); off = null;
      const e = el; el = null; e.classList.remove('open'); setTimeout(() => e.remove(), 220);
    }
    /* 음량 네 줄: 이름 · 조절 바 · 지금 값(0–100). 켬/끔 스위치는 없음(0 = 꺼짐). 개별 효과음·기술 옵션은 화면에 두지 않음 */
    const VOL = [['master', 'Master Volume'], ['bgmVol', 'Background Music'], ['sfxVol', 'Sound Effects'], ['voiceVol', 'Word Audio']];
    function paint() {
      if (!el) return;
      const c = AudioHub.cfg, pv = AudioHub.previewing;
      el.querySelectorAll('.ms-tr').forEach((b) => { const on = b.dataset.id === c.track; b.setAttribute('aria-checked', String(on)); b.classList.toggle('on', on); b.classList.toggle('bad', !AudioHub.trackOk(b.dataset.id)); });
      el.querySelectorAll('.ms-pv').forEach((b) => { const on = b.dataset.id === pv; b.classList.toggle('on', on); b.innerHTML = on ? STOP : PLAY; b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', (on ? 'Stop preview: ' : 'Preview: ') + b.dataset.n); });
      { const mx = el.querySelector('.sw.mx'); if (mx) mx.checked = !!c.mix; }
      el.querySelectorAll('input[type=range][data-k]').forEach((i) => {
        const v = Math.round(c[i.dataset.k] * 100);
        if (document.activeElement !== i) i.value = v;
        const o = el.querySelector(`output[data-o="${i.dataset.k}"]`); if (o) o.textContent = String(document.activeElement === i ? Math.round(+i.value) : v);
      });
    }
    function open() {
      if (el) return;
      let acc = '', teacher = false, paused = false, nk = null;
      try { const pf = Pet.S && Pet.S.profile; if (pf && pf.nick) nk = { nick: pf.nick, locked: !!pf.nickChanged }; } catch (e) { nk = null; }
      try { acc = ''; /* 247단계: 'Saved on this device.' 안내 줄은 뺌 */ teacher = !!Pet.teacher; paused = teacher && !!Pet.paused(); } catch (e) { acc = ''; }
      el = h('div', 'ms-wrap', `<div class="ms" role="dialog" aria-modal="true" aria-label="Settings"><button type="button" class="ms-grip" aria-label="Close"></button>
        <div class="ms-head"><h3>Settings</h3><button type="button" class="ms-x" aria-label="Close">✕</button></div>
        ${nk ? `<div class="ms-set nk"><div class="ms-row nk-row"><span>Nickname</span><b class="nk-v">${eh(nk.nick)}</b>${nk.locked ? '' : `<button type="button" class="nk-edit" aria-label="Change nickname">${PENCIL}</button>`}</div>
          <form class="nk-form" hidden autocomplete="off"><input type="text" class="nk-in" maxlength="14" aria-label="Nickname" autocapitalize="off" autocorrect="off" spellcheck="false"><button type="submit" class="nk-ok" aria-label="Save">${CHECK}</button><button type="button" class="nk-no" aria-label="Cancel">${XIC}</button></form>
          <div class="nk-ask" hidden><b></b><small>Only once</small><button type="button" class="nk-yes" aria-label="Confirm">${CHECK}</button><button type="button" class="nk-back" aria-label="Back">${XIC}</button></div></div>` : ''}
        <div class="ms-set lg"><div class="ms-row"><span>Language</span><div class="lg-seg nt" translate="no" role="radiogroup" aria-label="Language"><button type="button" role="radio" data-l="en" aria-checked="${Lang.is('en')}">English</button><button type="button" role="radio" data-l="ko" aria-checked="${Lang.is('ko')}">한국어</button></div></div></div>
        <div class="ms-set vol" role="group" aria-label="Volume">${VOL.map(([k, n]) => `<label class="ms-row"><span>${n}</span><input type="range" min="0" max="100" step="1" data-k="${k}" aria-label="${n}"><output data-o="${k}" aria-hidden="true"></output></label>`).join('')}</div>
        ${AudioHub.mixable ? `<div class="ms-set mx"><label class="ms-row"><span>Mix with Other Apps</span><input type="checkbox" class="sw mx" aria-label="Mix with other apps"${AudioHub.cfg.mix ? ' checked' : ''}></label></div>` : ''}
        ${PetAlarm.shown() ? `<div class="ms-set al"><label class="ms-row"><span>Pet Alarm</span><input type="checkbox" class="sw al" aria-label="Pet Alarm"${PetAlarm.isOn() ? ' checked' : ''}></label><p class="ms-am" role="status" aria-live="polite"></p></div>` : ''}
        <h4 class="ms-h">Music</h4>
        <ul class="ms-list" role="radiogroup" aria-label="Music">${AudioHub.TRACKS.filter((t) => !t.game).map((t) => `<li><button type="button" class="ms-tr" role="radio" data-id="${t.id}"><span class="ic">${ART[t.id]}</span><b>${t.name}</b><span class="ck">${CHECK}</span></button><button type="button" class="ms-pv" data-id="${t.id}" data-n="${t.name}">${PLAY}</button></li>`).join('')}</ul>
        <h4 class="ms-h">Reward Code</h4>
        <form class="ms-code" autocomplete="off"><input type="text" class="ms-ci" placeholder="Enter a code" aria-label="Reward code" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="32"><button type="submit" class="ms-cb">Redeem</button></form>
        <p class="ms-cm" role="status" aria-live="polite"></p>
        <p class="ms-thx"><span>Special Thanks to</span><b class="ms-mh" data-g="friends">Choi Mee Hee</b> · <b class="ms-mh" data-g="puppies">Ji You Whang</b> · Liam Hinsley</p>
        ${acc ? `<p class="ms-acc">${acc}</p>` : ''}
        <div class="ms-reset"><button type="button" class="ms-rs">Reset all</button>
          <div class="ms-rs-ask" hidden><p>Delete your pet, coins and all progress?</p><div class="ms-rs-btns"><button type="button" class="ms-rs-no">Cancel</button><button type="button" class="ms-rs-yes">Reset</button></div></div></div></div>`);
      /* 닉네임 한 번만 바꾸기: ✎ → 입력 → ✓ → 한 번 더 확인(Only once) → 바뀜 (그 뒤로 ✎는 사라짐) */
      { const box = el.querySelector('.ms-set.nk');
        if (box) {
          const row = box.querySelector('.nk-row'), form = box.querySelector('.nk-form'), inp = box.querySelector('.nk-in'), ask = box.querySelector('.nk-ask'), val = box.querySelector('.nk-v'), edit = box.querySelector('.nk-edit');
          let want = '';
          const show = (w) => { row.hidden = w !== 'row'; form.hidden = w !== 'form'; ask.hidden = w !== 'ask'; };
          if (edit) edit.addEventListener('click', () => { Sound.tap(); inp.value = val.textContent; show('form'); inp.focus(); inp.select(); });
          box.querySelector('.nk-no').addEventListener('click', () => { Sound.tap(); show('row'); });
          form.addEventListener('submit', (e) => {
            e.preventDefault(); const n = cleanNick(inp.value);
            if (!n) { Sound.error && Sound.error(); inp.classList.remove('bad'); void inp.offsetWidth; inp.classList.add('bad'); return; }
            if (n === val.textContent) { show('row'); return; }
            want = n; ask.querySelector('b').textContent = n; inp.blur(); Sound.tap(); show('ask');
          });
          box.querySelector('.nk-back').addEventListener('click', () => { Sound.tap(); show('form'); inp.focus(); });
          box.querySelector('.nk-yes').addEventListener('click', () => {
            let r; try { r = Pet.renameNick(want); } catch (err) { r = { ok: false }; }
            if (r.ok) { try { Sound.cash ? Sound.cash() : Sound.chime(); } catch (err) { /* 무시 */ } val.textContent = r.nick; if (edit) edit.remove(); }
            else { try { Sound.error && Sound.error(); } catch (err) { /* 무시 */ } if (r.why === 'used' && edit) edit.remove(); }
            show('row');
          });
        } }
      /* 159단계: 보상 코드 (선생님이 수업에서 알려 줌) → 코인. 한 계정에서 같은 코드는 한 번만 */
      { const f = el.querySelector('.ms-code'), inp = el.querySelector('.ms-ci'), msg = el.querySelector('.ms-cm'); let busy = false;
        f.addEventListener('submit', (e) => {
          e.preventDefault(); if (busy) return; busy = true; setTimeout(() => { busy = false; }, 600);
          let r; try { r = Pet.redeem(inp.value); } catch (err) { r = { ok: false, why: 'err' }; }
          msg.className = 'ms-cm ' + (r.ok ? 'ok' : 'warn');
          if (r.ok) { Sound.cash && Sound.cash(); msg.textContent = `+${r.gain} coins! You have ${r.balance} coins now.`; inp.value = ''; inp.blur(); }
          else { Sound.error && Sound.error(); msg.textContent = r.why === 'used' ? 'You already used this code.' : r.why === 'empty' ? 'Type a code first.' : r.why === 'bad' ? 'That code does not work.' : 'Please try again.'; }
        }); }
      /* 269단계: 선물 알림 — 화면 가운데 선물 상자가 통통 튀며 나오고 한 줄 (누르거나 2.6초 뒤 사라짐) */
      const GIFT_POP_SVG = '<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="95" rx="34" ry="4.5" fill="rgba(70,45,20,.2)"/><g class="gb-body"><rect x="17" y="46" width="66" height="47" rx="7" fill="#FF8DA6"/><rect x="17" y="46" width="66" height="9" fill="#E86F8C" opacity=".45"/><rect x="44" y="46" width="12" height="47" fill="#FFD95E"/><path d="M24 58v26" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/></g><g class="gb-lid"><rect x="12" y="33" width="76" height="16" rx="6" fill="#FFA0B6"/><rect x="43" y="33" width="14" height="16" fill="#FFE07A"/><path d="M50 34C40 16 22 18 27 29c3 6 14 6 23 5z" fill="#FFD24D" stroke="#F2B630" stroke-width="2" stroke-linejoin="round"/><path d="M50 34c10-18 28-16 23-5-3 6-14 6-23 5z" fill="#FFD24D" stroke="#F2B630" stroke-width="2" stroke-linejoin="round"/><circle cx="50" cy="32" r="5.5" fill="#F7B92B"/></g></svg>';
      function giftPop(text) {
        document.querySelectorAll('.gift-pop').forEach((x) => x.remove());
        const o = document.createElement('div'); o.className = 'gift-pop'; o.setAttribute('role', 'status'); o.setAttribute('aria-live', 'polite');
        o.innerHTML = `<div class="gp-card"><span class="gp-box">${GIFT_POP_SVG}</span><b>${text}</b></div>`;
        const close = () => { if (!o.isConnected) return; o.classList.add('out'); setTimeout(() => o.remove(), 260); };
        o.addEventListener('click', close); document.body.appendChild(o); setTimeout(close, 2600);
      }
      /* 선물: Special Thanks의 이름을 빠르게 6번 누르면 그 사람의 조각상(방 장식)을 선물로 받음 — 계정에 한 번만, 모든 동물의 집에
         Choi Mee Hee → Friends Statue · Ji You Whang → Puppy Pals Statue */
      el.querySelectorAll('.ms-mh').forEach((n) => { const msg = el.querySelector('.ms-cm'), g = n.dataset.g, G = (typeof FURN_GIFTS !== 'undefined' && FURN_GIFTS[g]) || { name: 'gift', from: n.textContent }; let k = 0, t0 = 0;
        n.addEventListener('click', () => {
          const t = Date.now(); k = t - t0 < 1500 ? k + 1 : 1; t0 = t; if (k < 6) return; k = 0;
          let r; try { r = Pet.giftFurn(g); } catch (err) { r = { ok: false }; }
          msg.className = 'ms-cm ' + (r.ok ? 'ok' : 'warn');
          if (r.ok) { try { Sound.cash ? Sound.cash() : Sound.chime(); } catch (err) { /* 무시 */ } msg.textContent = ''; giftPop('A gift has arrived!'); }      // 269단계: 가운데 선물 상자 + 한 줄
          else if (r.why === 'have') { msg.textContent = ''; giftPop('Already in your room'); }
        }); });
      /* 28단계: 초기화 — 빨간 Reset all → 한 번 더 묻고(Cancel / Reset) → 모두 지운 뒤 처음 화면부터 다시 */
      const rs = el.querySelector('.ms-rs'), ask = el.querySelector('.ms-rs-ask');
      rs.addEventListener('click', () => { Sound.tap(); rs.hidden = true; ask.hidden = false; });
      el.querySelector('.ms-rs-no').addEventListener('click', () => { Sound.tap(); ask.hidden = true; rs.hidden = false; });
      el.querySelector('.ms-rs-yes').addEventListener('click', async (e) => {
        e.currentTarget.disabled = true; e.currentTarget.textContent = '…';
        try { if (AudioHub.stopAll) AudioHub.stopAll(); } catch (err) { /* 무시 */ }
        try { await Pet.resetAll(); } catch (err) { /* 무시 */ }
        window.__resetDone = (window.__resetDone || 0) + 1;
        setTimeout(() => location.reload(), 150);
      });
      el.addEventListener('click', (e) => { if (e.target === el) close(); });
      el.querySelector('.ms-grip').addEventListener('click', close);
      el.querySelector('.ms-x').addEventListener('click', () => { Sound.tap(); close(); });
      el.querySelectorAll('.lg-seg button').forEach((x) => x.addEventListener('click', () => { if (x.dataset.l === Lang.get()) return; Sound.tap(); Lang.set(x.dataset.l); }));      // 12.77.6: 언어 — 바꾸면 화면을 다시 불러 새 언어로
      el.querySelectorAll('.ms-tr').forEach((b) => b.addEventListener('click', () => {           // 곡 고르기 = 확정 (미리 듣기 중이던 곡이면 끊지 않고 그대로 이어감)
        clearTimeout(pvT); pvT = 0;
        if (AudioHub.previewing && AudioHub.previewing !== b.dataset.id) AudioHub.previewEnd();
        AudioHub.set({ track: b.dataset.id }); if (AudioHub.previewing) AudioHub.previewEnd();
        Sound.tap();
      }));
      el.querySelectorAll('.ms-pv').forEach((b) => b.addEventListener('click', () => {           // 미리 듣기: 같은 재생기로 잠깐 들려주고, 끝나면 원래 곡·위치·켜짐 상태로
        Sound.unlock();
        if (AudioHub.previewing === b.dataset.id) { endPreview(); return; }
        clearTimeout(pvT); AudioHub.preview(b.dataset.id);
        pvT = setTimeout(endPreview, 20000);
      }));
      el.querySelectorAll('input[type=range][data-k]').forEach((i) => {
        const k = i.dataset.k;
        i.addEventListener('input', () => { Sound.unlock(); AudioHub.set({ [k]: i.value / 100 }, { save: false }); });       // 움직이는 즉시 적용
        i.addEventListener('change', () => {                                                                                // 손을 떼면 저장 + 짧게 들려줌
          AudioHub.set({ [k]: i.value / 100 }); i.blur(); paint();
          if (k === 'sfxVol' || k === 'master') Sound.chime();
          if (k === 'voiceVol') AudioHub.say({ text: '안녕하세요', lang: 'ko', key: 'ms-voice' });
        });
      });
      /* 다른 앱 소리(유튜브·음악)와 함께 — 아이폰·아이패드에서만 보임 */
      { const mx = el.querySelector('.sw.mx'); if (mx) mx.addEventListener('change', () => { AudioHub.set({ mix: mx.checked }); try { Sound.tap(); } catch (e) { /* 무시 */ } }); }
      /* 273단계: 펫 돌봄 알림 켜기·끄기 (아이폰을 브라우저로 열었으면 홈 화면 설치 안내) */
      { const al = el.querySelector('.sw.al'), am = el.querySelector('.ms-am');
        if (al) al.addEventListener('change', async () => {
          Sound.tap(); am.textContent = ''; const want = al.checked; al.disabled = true;
          const r = want ? await PetAlarm.enable() : (await PetAlarm.disable(), 'off');
          if (!el) return;
          al.disabled = false; al.checked = PetAlarm.isOn();
          if (r === 'install') { close(); try { InstallGuide.open(); } catch (e) { /* 무시 */ } return; }
          if (r === 'on') { try { Sound.chime(); } catch (e) { /* 무시 */ } }
          else if (r === 'denied') am.textContent = 'Notifications are blocked in your phone settings.';
          else if (r === 'fail' || r === 'no') am.textContent = 'Please try again.';
        }); }
      const pause = el.querySelector('.pause');
      if (pause) pause.addEventListener('change', async (e) => { const ok = await Pet.setPause(e.target.checked); if (!ok) e.target.checked = !e.target.checked; });
      off = AudioHub.on(paint);
      document.body.appendChild(el); paint();
      requestAnimationFrame(() => el && el.classList.add('open'));
    }
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    return { open, close, isOpen: () => !!el };
  })();
