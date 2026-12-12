  /* ═════════ 295단계: 진열장(Display Cabinet) — 그림 · 전시품 자리 맞춤 · 선반 편집창 ═════════
     · 그림 하나(512×640)에 칸 여섯 (manifest.json → CAB_META). 칸 좌표는 그림 비율(왼쪽 위 0,0 · 오른쪽 아래 1,1)
     · 전시품: 보이는 부분(ink)을 칸의 safeRect 안에 원래 비율 그대로 줄이고, 밑변 가운데를 anchor(선반 바닥)에 맞춤
     · 방·친구 방·편집창이 같은 그림(inner)을 씀. 방에서는 칸 단추가 없음 (편집창 안에서만 칸을 누름) */
  const Cabinet = (() => {
    const R = CAB_META.size[1] / CAB_META.size[0];                                     // 세로/가로 (640/512)
    const themeOf = (f) => (f && CAB_META.themes.find((t) => t.id === f.cabTheme)) || CAB_META.themes[0];
    /* 칸 안 전시품의 자리 (진열장 상자의 %) */
    function fit(slot, itemId) {
      const f = FURN[itemId], k = CAB_META.ink[f && f.img] || [0, 0, 1, 1, (f && f.vb && f.vb[0]) || 1, (f && f.vb && f.vb[1]) || 1];
      const [l, , w, h, ax, ay] = slot, W = k[4], H = k[5], iw = (k[2] - k[0]) * W, ih = (k[3] - k[1]) * H;
      const s = Math.min(w / iw, (h * R) / ih);                                          // 진열장 가로 1 = 1 단위
      const left = ax - (k[0] * W + iw / 2) * s, top = ay * R - k[3] * H * s;
      return `left:${(left * 100).toFixed(3)}%;top:${(top / R * 100).toFixed(3)}%;width:${(W * s * 100).toFixed(3)}%;height:${(H * s / R * 100).toFixed(3)}%`;
    }
    function inner(f, shelf) {
      const T = themeOf(f);
      return `<img class="cab-pic" src="${T.img}" alt="" draggable="false" decoding="async"><span class="cab-ex" aria-hidden="true">${(shelf || []).map((x, i) => (x && FURN[x] && T.slots[i]
        ? `<img class="cab-it" data-i="${i}" src="${FURN[x].img}" style="${fit(T.slots[i], x)}" alt="" draggable="false" decoding="async">` : '')).join('')}</span>`;
    }
    return { themeOf, fit, inner, R };
  })();

  /* 편집창: 같은 2열 × 3행을 크게. 빈칸 → 가진 전시품 고르기 · 채운 칸 → 다른 칸으로 옮기기(채운 칸이면 서로 바꿈) · 보관 (298단계: 바꾸기 단추는 뺌) */
  const CabEdit = (() => {
    let el = null, cab = '', sel = -1, moving = false, pick = -1, onChange = null;
    const IC = {
      swap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h11l-3-3M17 17H6l3 3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      repl: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.3-4.9M4 13a8 8 0 0 0 14.3 4.9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M5 3v4h4M19 21v-4h-4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      store: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" fill="#F7C873"/><path d="M3 5.5A1.5 1.5 0 0 1 4.5 4h15A1.5 1.5 0 0 1 21 5.5V8H3z" fill="#E59A3C"/><path d="M9.5 12h5" stroke="#8A5A1C" stroke-width="2" stroke-linecap="round"/></svg>',
      plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
    };
    const S = () => Pet.S;
    const tap = () => { try { Sound.tap(); } catch (e) { /* 무시 */ } };
    const changed = () => { try { if (onChange) onChange(); } catch (e) { /* 무시 */ } };
    function close() { if (!el) return; el.remove(); el = null; cab = ''; sel = -1; moving = false; pick = -1; const f = onChange; onChange = null; try { if (f) f(); } catch (e) { /* 무시 */ } window.__cabEdit = null; }
    function open(id, cb) {
      close();
      const f = FURN[id]; if (!f || !HomeCore.isCab(f) || !HomeCore.owned(S(), id)) return;
      cab = id; onChange = cb || null; sel = -1; moving = false; pick = -1;
      el = h('div', 'sheet-bg cab-bg');
      el.innerHTML = `<div class="sheet cab-sheet" role="dialog" aria-modal="true" aria-label="${esc(f.name)}"><div class="sh-head"><b>${esc(f.cabLabel || f.name)}</b><button class="icon-btn x cab-x" type="button" aria-label="Close">✕</button></div><div class="cab-body"></div></div>`;
      document.body.appendChild(el);
      el.addEventListener('click', (e) => { if (e.target === el) close(); });
      el.querySelector('.cab-x').addEventListener('click', close);
      paint();
    }
    function paint() {
      if (!el) return;
      const f = FURN[cab], T = Cabinet.themeOf(f), sh = HomeCore.shelf(S(), cab), body = el.querySelector('.cab-body');
      const cells = T.slots.map((s, i) => `<button type="button" class="cab-cell${sh[i] ? ' full' : ''}${sel === i ? ' sel' : ''}${moving && sel !== i ? ' target' : ''}" data-i="${i}" style="left:${(s[0] * 100).toFixed(2)}%;top:${(s[1] * 100).toFixed(2)}%;width:${(s[2] * 100).toFixed(2)}%;height:${(s[3] * 100).toFixed(2)}%" aria-label="${sh[i] ? esc(FURN[sh[i]].name) : 'Empty shelf'} ${CAB_META.slotIds[i]}">${sh[i] ? '' : `<i class="cab-plus">${IC.plus}</i>`}</button>`).join('');
      let tools = '';
      if (sel >= 0 && sh[sel] && !moving && pick < 0) tools = `<div class="cab-tools"><button type="button" class="cab-t" data-a="move">${IC.swap}<b>Move</b></button><button type="button" class="cab-t" data-a="store">${IC.store}<b>Store</b></button></div>`;
      let list = '';
      if (pick >= 0) {
        const own = HomeCore.displayables(S(), f.sp).filter((x) => x !== sh[pick]);
        list = own.length ? `<div class="cab-pick">${own.map((x) => { const at = HomeCore.shelfAt(S(), x), here = at && at[0] === cab; return `<button type="button" class="cab-opt${here ? ' here' : ''}" data-id="${esc(x)}"><span class="cab-oart">${furnSVG(FURN[x])}</span><b>${esc(FURN[x].name)}</b></button>`; }).join('')}</div>`
          : '<p class="cab-none" role="status">No trophies or statues yet.</p>';
      }
      body.innerHTML = `<div class="cab-view"><div class="cab-box">${Cabinet.inner(f, sh)}<div class="cab-cells">${cells}</div></div></div>${tools}${list}`;
      body.querySelectorAll('.cab-cell').forEach((b) => b.addEventListener('click', () => cell(+b.dataset.i)));
      body.querySelectorAll('.cab-t').forEach((b) => b.addEventListener('click', () => act(b.dataset.a)));
      body.querySelectorAll('.cab-opt').forEach((b) => b.addEventListener('click', () => choose(b.dataset.id)));
      window.__cabEdit = { cab, sel, moving, pick, shelf: sh.slice() };      // 확인용
    }
    function cell(i) {
      const sh = HomeCore.shelf(S(), cab);
      if (moving && sel >= 0) {                                                    // 옮길 칸을 고름 (채운 칸이면 서로 바꿈)
        if (i !== sel) { const r = Pet.shelveFurn(cab, i, sh[sel]); if (r.ok) { try { Sound.pop(); } catch (e) { /* 무시 */ } changed(); } }
        sel = -1; moving = false; pick = -1; paint(); return;
      }
      tap();
      if (sh[i]) { sel = sel === i ? -1 : i; pick = -1; } else { sel = -1; pick = pick === i ? -1 : i; }
      paint();
    }
    function act(a) {
      tap();
      if (a === 'move') { moving = true; }
      else if (a === 'store') { const r = Pet.unshelveFurn(cab, sel); if (r.ok) { try { Sound.swish ? Sound.swish() : Sound.tap(); } catch (e) { /* 무시 */ } changed(); } sel = -1; }
      paint();
    }
    function choose(id) {
      if (pick < 0) return;
      const r = Pet.shelveFurn(cab, pick, id);
      if (r.ok) { try { Sound.pop(); } catch (e) { /* 무시 */ } changed(); }
      pick = -1; sel = -1; paint();
    }
    return { open, close, isOpen: () => !!el, get cab() { return cab; } };
  })();
  window.__cabT = () => ({ Cabinet, CabEdit, HomeCore, FURN, FURN_LIST, CAB_META, HOME_SLOTS, Pet });      // 확인용 (시뮬레이션)

/* 300단계: 방 그림(진열장·전시품·가구)이 한 번 못 열리면 잠시 뒤 다시, 인터넷이 돌아오거나 앱으로 돌아오면 다시 */
(() => {
  const failed = new Set();
  const again = (img) => {
    failed.delete(img); if (!img.isConnected) return;
    const n = +(img.dataset.retry || 0); if (n >= 8) return; img.dataset.retry = String(n + 1);
    const u = (img.getAttribute('src') || '').replace(/([?&])r=\d+$/, '').replace(/[?&]$/, ''); if (!u || u.startsWith('data:')) return;
    img.src = u + (u.includes('?') ? '&' : '?') + 'r=' + (n + 1);
  };
  document.addEventListener('error', (e) => {
    const t = e.target; if (!(t instanceof HTMLImageElement) || !t.closest('.pr-stage, .pr-room, .cab-sheet, .vs-room')) return;
    failed.add(t); const n = +(t.dataset.retry || 0); setTimeout(() => { if (failed.has(t) && navigator.onLine !== false) again(t); }, Math.min(30000, 1500 * (n + 1)));
  }, true);
  document.addEventListener('load', (e) => { if (e.target instanceof HTMLImageElement) failed.delete(e.target); }, true);
  const all = () => [...failed].forEach(again);
  window.addEventListener('online', all); document.addEventListener('visibilitychange', () => { if (!document.hidden) all(); });
})();
