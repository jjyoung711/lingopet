  /* ───────── 펫의 집 (동물 종류마다 하나): S.home[종류] = { created, items: { 물품ID: { sp, slot, at } } } ─────────
     · 집은 그 종류를 처음 키울 때 한 번만 빈 집으로 만듦 (새로고침·재로그인에도 다시 비우거나 기본 가구를 주지 않음)
     · 같은 종류의 다른 품종은 같은 집, 다른 종류로 바꿔도 이전 집은 그대로 보존
     · 가구는 영구 소유: 한 번만 결제, 능력치·코인을 주지 않음. 보관해도 소유는 그대로 (환불 없음) */
  const HomeCore = (() => {
    const HM = (S) => Village.homes(S);      // 지금 보고 있는 집의 가구 자료 { 종류: { created, items } } — 첫 집은 예전 S.home 그대로
    const push = (arr, x, max) => { arr.unshift(x); if (arr.length > max) arr.length = max; };
    /* 예전 그림 가구를 가진 경우: 같은 종류의 새 가구로 바꿔 줌 (한 번만, 코인 변화 없음). 놓여 있던 자리는 되도록 그대로 */
    function upgrade(h) {
      const olds = Object.keys(h.items).filter((id) => FURN_RETIRED[id]); if (!olds.length) return false;
      const moves = olds.map((id) => { const r = h.items[id]; delete h.items[id]; return [FURN_RETIRED[id], r, id]; });
      moves.forEach(([nid, r, old]) => {
        const f = FURN[nid]; if (!f || h.items[nid]) return;
        const rec = { sp: f.sp, slot: null, at: r.at, from: old }; h.items[nid] = rec;
        if (r.slot) rec.slot = f.slots.includes(r.slot) && HOME_SLOTS[f.sp][r.slot] && !conflicts(h, f, r.slot).length ? r.slot : freeSlot(h, f);
      });
      return true;
    }
    /* 공용 물건: 진열장·유료 보석함은 한 동물 방에서 사면 다른 동물 방에도 같은 테마로 놓임 (무료 · 코인 변화 없음)
       · 진열장은 빈 칸으로 (전시품은 동물마다 달라서 옮기지 않음) · 보석함은 아직 고른 적 없는 방(처음 받은 기본 것뿐)에만 — 다른 방에서 가장 나중에 얻은 것이 놓이고 나머지는 보관함에 */
    const isBox = (id) => !!(FURN[id] && FURN[id].line === 'jewelbox');
    function shareItems(S, h, sp) {
      if (typeof FURN_PRE === 'undefined' || !FURN_PRE[sp]) return false;
      const M = HM(S), pre = FURN_PRE[sp], bare = !Object.keys(h.items).some((x) => isBox(x) && (!FURN[x].free || h.items[x].u)); let ch = false, last = null;
      for (const o in M) {
        if (o === sp || !M[o] || !M[o].items) continue;
        const src = M[o].items;
        for (const id in src) {
          const f = FURN[id], r = src[id]; if (!f || !r || (f.free && !(isBox(id) && r.u))) continue;
          if (f.line === 'displaycabinet') {
            const nid = `${pre}.displaycabinet.${f.cabTheme}`, nf = FURN[nid]; if (!nf || nf.retired || h.items[nid]) continue;
            h.items[nid] = { sp, slot: r.slot ? freeSlot(h, nf) : null, at: r.at || Date.now(), u: 1, shared: 1, shelf: Array(6).fill(null) }; ch = true;
          } else if (f.line === 'jewelbox') {
            const nf = twin(f, sp); if (!bare || !nf) continue;
            if (!h.items[nf.id]) { h.items[nf.id] = { sp, slot: null, at: r.at || Date.now(), u: 1, shared: 1 }; ch = true; }
            if (r.slot && (!last || (r.at || 0) > last[1])) last = [nf, r.at || 0];
          }
        }
      }
      if (last && !h.items[last[0].id].slot) { takeOver(S, h, last[0]); ch = true; }
      return ch;
    }
    /* 공용 물건의 같은 테마 짝 (강아지 방의 정글 헤이븐 보석함 ↔ 고양이 방의 정글 헤이븐 보석함) */
    const twin = (f, sp) => { const g = FURN[`${FURN_PRE[sp]}.${f.line}.${f.cabTheme || f.jewelTheme}`]; return g && !g.retired ? g : null; };
    /* 새로 얻은 것이 같은 종류의 있던 것 자리·위치에 놓이고, 있던 것은 보관함으로 (소유는 그대로). 있던 것이 없으면 빈자리에 */
    function takeOver(S, h, f) {
      const sames = Object.keys(h.items).filter((o) => o !== f.id && f.line && FURN[o] && FURN[o].line === f.line && h.items[o].slot);
      const s0 = sames.length ? h.items[sames[0]].slot : null, r = s0 && f.slots.includes(s0) && HOME_SLOTS[f.sp][s0] ? place(S, f.id, s0) : { ok: false };
      sames.forEach((o) => { if (h.items[o].slot && !(r.ok && h.items[f.id].slot === h.items[o].slot)) { if (canShow(FURN[o])) unshelfAll(h, o); h.items[o].slot = null; delete h.items[o].pos; } });
      if (!h.items[f.id].slot) h.items[f.id].slot = freeSlot(h, f);      // 같은 자리가 안 맞으면 비어 있는 자리에
      return r.ok ? { ok: true, slot: s0, moved: sames } : null;
    }
    /* 공용 물건(보석함·진열장)을 상점에서 새로 얻으면 유료든 무료든 다른 동물 방도 그것으로 바뀜 (있던 것은 그 방 보관함으로) · 보석함은 보관함에서 꺼낼 때도 같음(pick) */
    function spread(S, f, now) {
      if (!isBox(f.id) && !isCab(f)) return;
      const M = HM(S);
      for (const o in M) {
        const h = M[o], g = o !== f.sp && h && h.items && FURN_PRE[o] ? twin(f, o) : null; if (!g) continue;
        if (!h.items[g.id]) h.items[g.id] = Object.assign({ sp: o, slot: null, at: now, u: 1, shared: 1 }, isCab(g) ? { shelf: Array(CAB_N).fill(null) } : {});
        takeOver(S, h, g);
      }
    }
    /* 선물 가구: S.gifts[이름] = 받은 때 → 이 동물의 집에 없으면 넣어 줌 (무료 · 비어 있는 앞쪽 자리, 없으면 보관함) */
    function syncGifts(S, h, sp) {
      let ch = sp === 'hamster' && !!window.LingoPetHamsterCare && window.LingoPetHamsterCare.starter(h, FURN, Date.now());      // 햄스터 돌봄: 급수기·사료그릇이 하나도 없으면 무료 기본 것을 한 번만 마련 (home.hamsterCareSetup = 1)
      ch = shareItems(S, h, sp) || ch;      // 공용 물건(진열장·유료 보석함)은 다른 동물 방에도 같이
      if (!Village.isFirst(S)) return ch;      // 선물 가구는 첫 집에만 (새 집마다 되풀이해 받지 않음) · 햄스터 기본 급수·급식은 새 집에도
      const G = S.gifts; if (!G || typeof FURN_PRE === 'undefined') return ch;
      for (const k in G) { const id = `${FURN_PRE[sp]}.gift.${k}`, f = FURN[id]; if (!f || h.items[id]) continue; h.items[id] = { sp, slot: freeSlot(h, f), at: G[k], gift: 1, auto: 1 }; ch = true; }
      return ch;
    }
    function gift(S, k, now) {
      if (typeof FURN_GIFTS === 'undefined' || !FURN_GIFTS[k]) return { ok: false, why: 'unknown' };
      if (S.gifts && S.gifts[k]) return { ok: false, why: 'have' };
      S.gifts = Object.assign({}, S.gifts, { [k]: now });
      return { ok: true };
    }
    function home(S, sp, now) {
      const M = HM(S);
      if (M[sp]) { const up = upgrade(M[sp]), gv = syncGifts(S, M[sp], sp); return { h: M[sp], created: false, upgraded: up || gv }; }      // 선물 가구는 첫 집에만 (새 집마다 되풀이해 받지 않음)
      M[sp] = { created: now, items: {} }; syncGifts(S, M[sp], sp);
      return { h: M[sp], created: true };
    }
    const occupant = (h, slot) => { for (const id in h.items) if (h.items[id].slot === slot) return id; return null; };
    /* 그 자리에 놓으면 겹치는 물건들: 같은 자리 + 키 큰 가구가 가리는 위쪽 벽 자리 */
    function conflicts(h, f, slot) {
      const out = new Set(), o = occupant(h, slot); if (o) out.add(o);
      const up = f.blocks && f.blocks[slot]; if (up) { const o2 = occupant(h, up); if (o2) out.add(o2); }
      for (const id in h.items) { const r = h.items[id], g = FURN[id]; if (r.slot && g && g.blocks && g.blocks[r.slot] === slot) out.add(id); }
      out.delete(f.id); return [...out];
    }
    const freeSlot = (h, f) => f.slots.find((s) => HOME_SLOTS[f.sp][s] && !conflicts(h, f, s).length) || null;
    const owned = (S, id) => { const f = FURN[id]; return !!(f && HM(S)[f.sp] && HM(S)[f.sp].items[id]); };
    /* 예전 'Pet Bed' 구입 기록 → 이 동물 종류의 침대로 한 번만 옮김 (코인은 다시 받지 않음) */
    function migrate(S, sp, now) {
      if (!Village.isFirst(S)) return false;      // 예전 침대 구입 기록은 첫 집에서만 한 번
      if (S.homeMig) return false;
      S.homeMig = 1;
      if (!(S.owned && S.owned.bed)) return true;
      const id = OLD_BED[sp], f = FURN[id], { h } = home(S, sp, now);
      if (f && !h.items[id]) h.items[id] = { sp, slot: freeSlot(h, f), at: now, from: 'Pet Bed' };
      return true;
    }
    /* 295단계: 진열장 — 진열장 기록(rec.shelf) = 여섯 칸 [r1c1, r1c2, r2c1, r2c2, r3c1, r3c2]의 물건 ID (빈칸 null)
       · 전시품 = 이 집에 있는 display 보상. 선반에 올리면 바닥 자리는 비움(slot null) — 한 물건은 바닥이나 한 칸에만
       · 진열장을 보관해도 칸은 그대로(숨김) · 같은 벽 자리에 다른 진열장을 놓으면 전시품이 같은 칸으로 옮겨 감 · 예전 저장본은 빈칸 여섯 */
    const CAB_N = 6;
    const isCab = (f) => !!(f && f.line === 'displaycabinet');
    const canShow = (f) => !!(f && f.display);
    const homeOf = (S, id) => { const f = FURN[id]; return f && HM(S)[f.sp] ? HM(S)[f.sp] : null; };
    function shelfIn(h, cabId) {
      const r = h && h.items[cabId], a = r && Array.isArray(r.shelf) ? r.shelf.slice(0, CAB_N) : [];
      while (a.length < CAB_N) a.push(null);
      const seen = new Set();
      return a.map((x) => { if (!x || seen.has(x) || !h.items[x] || !canShow(FURN[x])) return null; seen.add(x); return x; });
    }
    function shelfWhere(h, itemId) {
      for (const id in h.items) { if (!isCab(FURN[id])) continue; const i = shelfIn(h, id).indexOf(itemId); if (i >= 0) return [id, i]; }
      return null;
    }
    function unshelfAll(h, itemId) {
      let ch = false;
      for (const id in h.items) { const r = h.items[id]; if (!isCab(FURN[id]) || !Array.isArray(r.shelf)) continue; r.shelf = r.shelf.map((x) => { if (x === itemId) { ch = true; return null; } return x; }); }
      return ch;
    }
    const shelf = (S, cabId) => { const h = homeOf(S, cabId); return h && isCab(FURN[cabId]) && h.items[cabId] ? shelfIn(h, cabId) : Array(CAB_N).fill(null); };
    const shelfAt = (S, itemId) => { const h = homeOf(S, itemId); return h ? shelfWhere(h, itemId) : null; };
    const displayables = (S, sp) => { const h = HM(S)[sp]; return h ? Object.keys(h.items).filter((id) => canShow(FURN[id])).sort((a, b) => (h.items[a].at || 0) - (h.items[b].at || 0)) : []; };
    /* 칸에 올리기: 바닥에 있던 것은 바닥에서, 다른 칸에 있던 것은 그 칸에서 옮김. 채워진 칸끼리는 자리를 바꿈 (밖에서 온 물건이면 원래 물건은 보관함으로) */
    function shelve(S, cabId, idx, itemId) {
      const h = homeOf(S, cabId), fc = FURN[cabId], fi = FURN[itemId];
      if (!h || !isCab(fc) || !h.items[cabId]) return { ok: false, why: 'notowned' };
      if (!(idx >= 0 && idx < CAB_N) || idx !== Math.floor(idx)) return { ok: false, why: 'slot' };
      if (!canShow(fi) || fi.sp !== fc.sp || !h.items[itemId]) return { ok: false, why: 'item' };
      const from = shelfWhere(h, itemId), old = shelfIn(h, cabId)[idx];
      if (old === itemId) return { ok: true, swap: null, out: null };
      unshelfAll(h, itemId);
      const a = shelfIn(h, cabId); a[idx] = itemId;
      let swap = null, out = null;
      if (old && from) { if (from[0] === cabId) a[from[1]] = old; else { const b = shelfIn(h, from[0]); b[from[1]] = old; h.items[from[0]].shelf = b; } swap = old; }
      else if (old) out = old;
      h.items[cabId].shelf = a;
      h.items[itemId].slot = null; delete h.items[itemId].pos;
      return { ok: true, swap, out };
    }
    function unshelve(S, cabId, idx) {
      const h = homeOf(S, cabId); if (!h || !isCab(FURN[cabId]) || !h.items[cabId]) return { ok: false, why: 'notowned' };
      const a = shelfIn(h, cabId); if (!(idx >= 0 && idx < CAB_N) || !a[idx]) return { ok: false, why: 'empty' };
      const item = a[idx]; a[idx] = null; h.items[cabId].shelf = a;
      return { ok: true, item };
    }
    function buy(S, id, now, op) {
      const f = FURN[id]; if (!f) return { ok: false, why: 'unknown' };
      const { h } = home(S, f.sp, now);
      if (h.items[id]) return { ok: false, why: 'owned' };
      if (S.coins.balance < f.price) return { ok: false, why: 'coins', zero: S.coins.balance <= 0, need: f.price - S.coins.balance };
      if (op) { if (S.seen[op]) return { ok: false, why: 'dup' }; S.seen[op] = now; }
      S.coins.balance -= f.price; S.coins.spent += f.price;
      const slot = freeSlot(h, f);                       // 비어 있는 추천 자리에 바로 놓음 (없으면 보관함)
      h.items[id] = { sp: f.sp, slot, at: now, u: 1 };      // u = 직접 고른 가구 (외관 투표에 셈)
      if (isCab(f)) h.items[id].shelf = Array(CAB_N).fill(null);
      push(S.purchases, { t: now, id, price: f.price }, 100);
      push(S.ledger, { t: now, d: -f.price, w: 'Bought ' + f.name }, 200);
      const one = f.slots.filter((sl) => HOME_SLOTS[f.sp][sl]);
      /* 302단계: 다른 테마의 같은 가구를 새로 얻으면(유료·무료 모두) 방에 있던 것은 자동으로 보관함(Storage)으로 — 새 것이 그 자리·위치에 놓임 (소유는 그대로) · 보석함·진열장은 다른 동물 방도 같이 */
      const r0 = takeOver(S, h, f); spread(S, f, now); if (r0) return r0;
      if (!slot && one.length === 1) { const r = place(S, id, one[0]); if (r.ok) return { ok: true, slot: one[0], moved: r.moved }; }      // 247단계: 자리가 하나뿐인 물건(밥그릇)은 산 즉시 그 자리로 — 있던 것은 My Items로, 위치는 그대로
      return { ok: true, slot };
    }
    function place(S, id, slot) {
      const f = FURN[id], h = f && HM(S)[f.sp];
      if (!h || !h.items[id]) return { ok: false, why: 'notowned' };
      if (f.solo) { const o = Object.keys(h.items).find((x) => x !== id && FURN[x] && FURN[x].line === f.line && h.items[x].slot); if (o) slot = h.items[o].slot; }      // 방에 하나만 두는 물건(보석함): 보관함에서 꺼내면 있던 것과 자리를 바꿈
      if (!f.slots.includes(slot) || !HOME_SLOTS[f.sp][slot]) return { ok: false, why: 'slot' };
      if (h.items[id].slot === slot) { delete h.items[id].pos; h.items[id].u = 1; delete h.items[id].auto; return { ok: true, slot, moved: [] }; }      // 160단계: 자리를 다시 고르면 그 자리의 기본 위치로
      const moved = conflicts(h, f, slot);
      const was = moved.map((o) => h.items[o]).find((x) => x.slot === slot && x.pos), keep = was ? was.pos.slice() : null;
      if (canShow(f)) unshelfAll(h, id);      // 295단계: 선반의 조각상을 바닥에 놓으면 선반 칸은 비움
      if (isCab(f)) moved.filter((o) => isCab(FURN[o])).forEach((o) => {      // 295단계: 같은 자리에서 진열장을 바꾸면 전시품은 새 진열장의 같은 칸으로
        const A = shelfIn(h, o), B = shelfIn(h, id);
        A.forEach((x, i) => { if (x) B[i] = x; });
        h.items[id].shelf = B; h.items[o].shelf = Array(CAB_N).fill(null);
      });      // 247단계: 같은 자리의 물건과 바꾸면 그 물건이 옮겨 둔 위치 그대로 (밥그릇 바꿔도 같은 곳)
      moved.forEach((o) => { h.items[o].slot = null; delete h.items[o].pos; });   // 겹치는 물건은 보관함으로 (소유는 그대로)
      h.items[id].slot = slot; h.items[id].u = 1; delete h.items[id].auto; if (keep) h.items[id].pos = keep; else delete h.items[id].pos;
      return { ok: true, slot, moved };
    }
    /* 화면에서 놓기: 보관함에 있던 보석함을 꺼내면 다른 동물 방도 그것으로 (자리만 옮길 때는 그 방만) */
    function pick(S, id, slot) {
      const h = homeOf(S, id), kept = !!(h && h.items[id] && !h.items[id].slot), r = place(S, id, slot);
      if (r.ok && kept && FURN[id].solo) spread(S, FURN[id], Date.now());
      return r;
    }
    function store(S, id) {
      const f = FURN[id], h = f && HM(S)[f.sp];
      if (!h || !h.items[id]) return { ok: false, why: 'notowned' };
      if (canShow(f)) unshelfAll(h, id);      // 295단계: 선반에서 내려 보관 (진열장 자체를 보관하면 칸은 그대로 두고 숨김)
      h.items[id].slot = null; delete h.items[id].pos;
      return { ok: true };
    }
    /* 새 펫은 빈 방에서 시작 (12.77.46): 처음 입양했을 때의 방과 같게 — 놓인 가구를 모두 보관함으로 (소유는 그대로) · 보석함은 그대로 두고, 처음 받는 무료 물건(햄스터 급수기·사료그릇)만 제자리에.
       강아지·고양이·토끼 방에는 처음처럼 그릇이 없음 → 밥 단추를 누르면 'Get free bowls' 안내가 뜸 */
    function fresh(S, sp) {
      const h = HM(S)[sp]; if (!h) return false;
      for (const id in h.items) if (h.items[id].slot && FURN[id] && FURN[id].line !== 'jewelbox') store(S, id);
      for (const id in h.items) { const f = FURN[id]; if (f && f.free && !f.retired && !isBox(id)) { const s = freeSlot(h, f); if (s) h.items[id].slot = s; } }
      return true;
    }
    /* 160단계: 방에서 꾹 눌러 들어 옮긴 자리 (무대 비율: x = 가운데, y = 바닥에 닿는 아래쪽 · 벽 물건은 가운데) */
    function move(S, id, x, y) {
      const f = FURN[id], h = f && HM(S)[f.sp], r = h && h.items[id];
      if (!r || !r.slot || !isFinite(x) || !isFinite(y)) return { ok: false, why: 'notplaced' };
      r.pos = [Math.round(Math.max(0, Math.min(1, x)) * 1000) / 1000, Math.round(Math.max(0, Math.min(1.2, y)) * 1000) / 1000]; r.u = 1; delete r.auto;
      return { ok: true, pos: r.pos };
    }
    /* 160단계: 램프 켜기·끄기 (켠 상태는 저장) */
    function lamp(S, id, on) {
      const f = FURN[id], h = f && HM(S)[f.sp], r = h && h.items[id];
      if (!r) return { ok: false };
      r.on = on == null ? !r.on : !!on; if (!r.on) delete r.on;
      return { ok: true, on: !!r.on };
    }
    const posOf = (S, id) => { const f = FURN[id], h = f && HM(S)[f.sp], r = h && h.items[id]; return r && r.pos ? r.pos : null; };
    const isOn = (S, id) => { const f = FURN[id], h = f && HM(S)[f.sp], r = h && h.items[id]; return !!(r && r.on); };
    const placed = (S, sp) => { const h = HM(S)[sp]; if (h) { upgrade(h); syncGifts(S, h, sp); } return h ? Object.keys(h.items).filter((id) => h.items[id].slot && FURN[id]).map((id) => [id, h.items[id].slot]) : []; };
    return { home, migrate, owned, occupant, conflicts, freeSlot, buy, place: pick, store, fresh, placed, move, lamp, posOf, isOn, gift, isCab, canShow, shelf, shelfAt, shelve, unshelve, displayables, CAB_N };
  })();
