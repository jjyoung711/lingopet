  /* ═════════ 156단계: 강아지 액세서리 그리기 (머리 1 + 목 1) ═════════
     · 그림·기준점: ACC_META(accessories.json) · 견종 기준점·칸마다 머리 움직임: ACC_ANCHOR (make_acc.py, 보통 표정 칸 512 좌표)
     · 한 층(pa-l)이 512 칸을 덮고, 안쪽(pa-h)을 머리 움직임(이동·회전·크기·좌우 반전)대로 옮김 → 갸웃·숙임·눕기를 따라감
     · 펫과 같은 상자(pet-body) 안에 있어서 좌우 뒤집기는 펫과 함께 한 번만. 왼쪽 전용 그림(잭 러셀·치와와)은 그 칸의 머리 기준(반전 값)
     · 목욕 칸·머리를 찾지 못한 칸은 잠깐 숨김. 걷기 칸은 모자 옆모습(오른쪽)을 씀 (정면과 같은 배율) */
  function canPlayToy(item, species) {
    if (species === 'hamster') return item.id === 'bone' || item.sp === 'hamster';      // 햄스터: Chew Stick · Maze Tunnel · Seed Puzzle만 (공·오리·줄다리기 등은 없음)
    return !item.sp || item.sp === species || item.id === 'toy-rubber-duck' || item.id === 'dog.rope';
  }
  function actionWear(playingId) {
    const current = Pet.accOf() || {};
    const borrowedDuck = playingId === 'toy-rubber-duck';
    return ['head', 'neck'].filter(slot => ACC_META[current[slot]] && !(borrowedDuck && current[slot] === 'toy-rubber-duck')).map(slot => ({slot, meta: ACC_META[current[slot]]}));
  }
  const PetAcc = (() => {
    const META = typeof ACC_META !== 'undefined' ? ACC_META : {}, ANC = Object.assign({}, typeof ACC_ANCHOR !== 'undefined' ? ACC_ANCHOR : {}, typeof OTHER_ANC !== 'undefined' ? OTHER_ANC : {}, typeof BABY_ANC !== 'undefined' ? BABY_ANC : {});      // 206단계: 아기 기준점 (키 b:<품종>, 아기 칸 512 좌표)      // 198단계: 기타 동물 3종 기준점
    const p5 = (n) => (n / 5.12).toFixed(3) + '%';
    const fit = window.LingoHeadFit || { handles: () => false, apply: () => false, walk: () => null, markup: '', gatIcon: META['kr-gat'].v.front.img };
    const HAT_SINK = 0.13, TOP_SINK = 0.05, BAND_W = 1.04, BAND_Y = 0.9;      // 모자는 푹 · 과일·장난감은 살짝 눌러 얹음 · 머리띠는 머리 윤곽 양 끝에                                             // 모자를 머리 너비의 13%만큼 아래로
    const has = (pid) => !!ANC[pid];
    /* 160단계: 머리띠는 선생님이 맞춘 자리 그대로 (LingoPet_Headband_Fits_18) — 머리 모양 7가지 그림(정면·옆모습) + 머리띠 양 끝 접점
       · 정면 = 보통 표정 칸(idle) · 옆모습 = 돌봄 첫 칸(eat-1) → 다른 칸은 머리 움직임(e·f)으로 따라감 (돌봄 칸은 칸마다 접점 그대로) */
    const BART = typeof ACC_BANDART !== 'undefined' ? ACC_BANDART : null;
    function bandFit(pid, id, side) {
      const bf = ANC[pid] && ANC[pid].bf; if (!BART || !bf || !BART.tc) return null;
      const art = BART[bf.row] && BART[bf.row][id], ln = side ? bf.sd : bf.fr; if (!art || !ln) return null;
      const v = art[side ? 'right' : 'front'] || art.front; if (!v) return null;
      const [TL, TR] = BART.tc, vx = ln[2] - ln[0], vy = ln[3] - ln[1], k = Math.hypot(vx, vy) / (TR[0] - TL[0]), [bx, by, bw, bh] = v.b;
      return { img: v.img, L: ln[0] - (TL[0] - bx) * k, T: ln[1] - (TL[1] - by) * k, w: bw * k, h: bh * k, ox: (TL[0] - bx) * k, oy: (TL[1] - by) * k, ang: Math.atan2(vy, vx) * 180 / Math.PI };
    }
    const SIDE = new Set(['walk', 'walkL', 'wk', 'wpee', 'wpoo', 'eat2', 'drink2', 'sleep', 'lie2', 'wake2']);      // 옆모습 칸 → 모자 옆모습
    const sideCache = {};
    function sideOf(pid) {                                             // 옆모습(걷기) 칸 번호
      if (sideCache[pid]) return sideCache[pid];
      const C = typeof PET_CLIPS !== 'undefined' && PET_CLIPS[pid], set = new Set();
      if (C) Object.keys(C.seq).forEach((k) => { if (SIDE.has(k)) C.seq[k].forEach((f) => set.add(f)); });
      return (sideCache[pid] = set);
    }
    function piece(pid, id, side) {
      const a0 = ANC[pid], it = META[id]; if (!a0 || !it) return '';
      if (it.cat === 'bands') { const g = bandFit(pid, id, side); if (g) return `<span class="pa-it" data-id="${id}" data-slot="${it.slot}"><img class="pa-pc" src="${g.img}" alt="" draggable="false" style="left:${p5(g.L)};top:${p5(g.T)};width:${p5(g.w)};height:${p5(g.h)};transform-origin:${(g.ox / g.w * 100).toFixed(2)}% ${(g.oy / g.h * 100).toFixed(2)}%;transform:rotate(${g.ang.toFixed(2)}deg)"></span>`; }
      const a = side && a0.sd ? Object.assign({}, a0, { c: a0.sd.c, s: a0.sd.s, n: a0.sd.n, b: a0.sd.b }) : a0;      // 157단계: 옆모습 칸은 옆모습 기준점
      const v0 = it.v.front, at = it.anchor === 'crown' ? a.c : it.anchor === 'sideFur' ? a.s : a.n, adj = (a.adj && a.adj[id]) || [0, 0];
      const k = it.k * a.w / v0.aw;                                    // 정면 그림 기준 배율 → 옆모습에도 같은 배율
      const sink = it.v.right ? a.w * HAT_SINK : (it.cat === 'fruit-toppers' || it.cat === 'toy-props') ? a.w * TOP_SINK : 0;                     // 158단계: 모자 5종(중절모·헌팅캡·베레모·실크해트·갓)은 머리에 푹 눌러 씀
      const tl = !side && a0.tilt ? a0.tilt : 0;      // 166단계: 머리 기울기만큼 (정면)
      const one = (v, cls) => { let w = v.aw * k, hh = v.ah * k, L = at[0] + adj[0] - v.px * w, T = at[1] + adj[1] + sink - v.py * hh;
        if (it.cat === 'bands' && a.b) { w = a.b[2] * BAND_W; hh = v.ah * w / v.aw; L = a.b[0] - w / 2; T = a.b[1] - hh * BAND_Y; }      // 158단계: 머리띠는 머리 윤곽 양 끝에 걸치게
        return `<img class="pa-pc ${cls}" src="${v.img}" alt="" draggable="false" style="left:${p5(L)};top:${p5(T)};width:${p5(w)};height:${p5(hh)}${tl ? `;transform:rotate(${tl}deg);transform-origin:${(v.px * 100).toFixed(1)}% ${(v.py * 100).toFixed(1)}%` : ''}">`; };
      return `<span class="pa-it" data-id="${id}" data-slot="${it.slot}">${one(v0, it.v.right ? 'af' : '')}${it.v.right ? one(it.v.right, 'ar') : ''}</span>`;
    }
    const inner = (pid, wear, side) => (wear && wear.neck ? piece(pid, wear.neck, side) : '') + (wear && wear.head && !fit.handles(pid, wear.head) ? piece(pid, wear.head, side) : '');
    const sideG = (pid, wear) => { const sd = ANC[pid] && ANC[pid].sd; return sd ? `<div class="pa-h pa-sd off" style="transform-origin:${p5(sd.o[0])} ${p5(sd.o[1])}">${inner(pid, wear, true)}</div>` : ''; };
    /* fr = 펫 그림 틀 [x, y, w, h] (512 좌표) — 펫 그림(pet-spr)과 같은 자리에 512 칸을 놓음 */
    function layer(pid, fr, wear) {
      if (!has(pid)) return '';
      const [fx0, fy0, fw, fh] = fr || [0, 0, 512, 512], o = ANC[pid].o;
      return `<div class="pa-l${wear && (wear.head || wear.neck) ? '' : ' none'}" data-v="f" data-fit-head="${wear && fit.handles(pid, wear.head) ? wear.head : ''}" aria-hidden="true" style="left:${(-fx0 / fw * 100).toFixed(3)}%;top:${(-fy0 / fh * 100).toFixed(3)}%;width:${(512 / fw * 100).toFixed(3)}%;height:${(512 / fh * 100).toFixed(3)}%"><div class="pa-h pa-fr" style="transform-origin:${p5(o[0])} ${p5(o[1])}">${inner(pid, wear)}</div>${sideG(pid, wear)}${fit.markup}</div>`;
    }
    function set(el, pid, wear) {
      if (!el) return;
      const front = el.querySelector('.pa-fr'), side = el.querySelector('.pa-sd');
      if (front) front.innerHTML = inner(pid, wear);
      if (side) side.innerHTML = inner(pid, wear, true);
      el.dataset.fitHead = wear && fit.handles(pid, wear.head) ? wear.head : '';
      el.classList.toggle('none', !(wear && (wear.head || wear.neck)));
      pose(el, pid, el.petAccPose || { e: 'normal' });
    }
    /* 머리 움직임 적용: {e: 표정} 또는 {f: 동작 칸 번호}. 값이 0이면 숨김 */
    function pose(el, pid, key) {
      const a = ANC[pid]; if (!el || !a) return;
      el.petAccPose = key;
      const clip = key.f != null, emotion = PET_MANIFEST.layout[key.e] ? key.e : 'normal';
      const [col, row] = PET_MANIFEST.layout[emotion];
      const visible = fit.apply(el, pid, el.dataset.fitHead, clip ? 'f' : 'e',
        clip ? Number(key.f) : row * PET_MANIFEST.sheet.cols + col, clip || !PET_MANIFEST.pets[pid] ? null : exprFit(pid, emotion));
      const t = clip ? a.f[key.f] : a.e[emotion] || a.e.normal;
      if (!t) {
        el.querySelectorAll('.pa-h').forEach(part => part.classList.add('off'));
        el.classList.toggle('off', !visible);
        return;
      }
      const side = !!t[5] && !!el.querySelector('.pa-sd'), hd = el.querySelector(side ? '.pa-sd' : '.pa-fr'), other = el.querySelector(side ? '.pa-fr' : '.pa-sd');
      hd.classList.remove('off'); if (other) other.classList.add('off');
      el.classList.remove('off');
      el.dataset.v = key.f != null && sideOf(pid).has(+key.f) ? 'r' : 'f';
      const [dx, dy, r, s, m] = t, tf = `translate(${p5(dx)},${p5(dy)}) rotate(${r}deg) scale(${m ? -s : s},${s})`;
      if (hd.style.transform !== tf) hd.style.transform = tf;
    }
    /* 배경 위치(%) → 칸 번호 */
    function frameAt(pos, cols, rows) {
      const m = /(-?[\d.]+)%\s+(-?[\d.]+)%/.exec(pos || ''); if (!m) return null;
      const c = Math.round(+m[1] / 100 * Math.max(1, cols - 1)), r = Math.round(+m[2] / 100 * Math.max(1, rows - 1));
      return r * cols + c;
    }
    /* 방: 펫 그림(정지 그림·동작 칸)이 바뀔 때마다 따라감 */
    function watch(E, pid, getWear) {
      const el = E.dog && E.dog.querySelector('.pa-l'); if (!el) return () => {};
      const G = ANC[pid] && ANC[pid].grid, OM = typeof OTHER_META !== 'undefined' && OTHER_META[pid + '@y'];      // 206단계: 아기·기타 동물 청년은 그 그림 시트의 칸 격자로 칸 번호를 셈
      const C = G ? { cols: G[0], rows: G[1] } : OM ? { cols: OM.cols, rows: OM.rows } : (typeof PET_CLIPS !== 'undefined' && PET_CLIPS[pid]);
      const upd = () => {
        if (!el.isConnected) return;
        if (E.clip && !E.clip.hidden && C) { const f = frameAt(E.clip.style.backgroundPosition, C.cols, C.rows); pose(el, pid, f == null ? { e: 'normal' } : { f }); return; }
        if (E.spr && E.spr.style.visibility === 'hidden' && !E.dog.dataset.roomMotion && !E.dog.dataset.turnPose) { el.classList.add('off'); return; }      // trial round-05: a turn pose keeps the accessories on (moved per pose by the trial motion)
        pose(el, pid, { e: (E.spr && E.spr.dataset.expr) || 'normal' });
      };
      const mo = new MutationObserver(upd);
      if (E.clip) mo.observe(E.clip, { attributes: true, attributeFilter: ['style', 'hidden'] });
      if (E.spr) mo.observe(E.spr, { attributes: true, attributeFilter: ['style', 'data-expr'] });
      const onAcc = () => { set(el, pid, getWear()); upd(); };
      window.addEventListener('pet:acc', onAcc);
      set(el, pid, getWear()); upd();
      return () => { mo.disconnect(); window.removeEventListener('pet:acc', onAcc); };
    }
    /* 산책(공원 그림, 캔버스): 칸마다 머리 움직임대로 그림. 옆모습이 있는 모자는 옆모습 (k = 공원 칸 → 방 그림 배율) */
    function walkKit(pid, wear) {
      const a = ANC[pid];
      if (!a || !wear || !(wear.head || wear.neck)) return null;
      const fitted = fit.walk(pid, wear.head, WALK2[pid] && WALK2[pid].cell);
      if (!a.wk && !fitted) return null;
      const parts = [wear.neck, wear.head].filter(id => id && META[id] && !fit.handles(pid, id)).map((id) => {
        const it = META[id], v0 = it.v.front, v = it.v.right || v0, at = it.anchor === 'crown' ? a.c : it.anchor === 'sideFur' ? a.s : a.n, adj = (a.adj && a.adj[id]) || [0, 0];
        if (it.cat === 'bands') { const g = bandFit(pid, id, false); if (g) { const im = new Image(); im.src = g.img; return { im, L: g.L, T: g.T, w: g.w, hh: g.h, ox: g.ox, oy: g.oy, ang: g.ang }; } }
        const k = it.k * a.w / v0.aw, w = v.aw * k, hh = v.ah * k, im = new Image(); im.src = v.img;
        const sink = it.v.right ? a.w * HAT_SINK : (it.cat === 'fruit-toppers' || it.cat === 'toy-props') ? a.w * TOP_SINK : 0;
        if (it.cat === 'bands' && a.b) { const bw = a.b[2] * BAND_W, bh = v.ah * bw / v.aw; return { im, L: a.b[0] - bw / 2, T: a.b[1] - bh * BAND_Y, w: bw, hh: bh }; }
        return { im, L: at[0] + adj[0] - v.px * w, T: at[1] + adj[1] + sink - v.py * hh, w, hh };
      });
      return {
        draw(g, k, ox, oy, sc) {                                        // sc = 화면 px / 공원 칸 px
          const t = a.wk && a.wk.f[k];
          if (t && parts.length) {
            const [dx, dy, r, s, m] = t, o = a.o, z = sc * ((WALK2[pid] && WALK2[pid].cell || 341) / 341) / a.wk.k;      // 칸이 341보다 크면(HD 512) 화면 배율도 그만큼 작아지므로 되돌림
            g.save(); g.translate(ox, oy); g.scale(z, z); g.translate(o[0] + dx, o[1] + dy); g.rotate(r * Math.PI / 180); g.scale(m ? -s : s, s); g.translate(-o[0], -o[1]);
            parts.forEach((p) => { if (!(p.im.complete && p.im.naturalWidth)) return;
              if (p.ang) { g.save(); g.translate(p.L + p.ox, p.T + p.oy); g.rotate(p.ang * Math.PI / 180); g.drawImage(p.im, -p.ox, -p.oy, p.w, p.hh); g.restore(); } else g.drawImage(p.im, p.L, p.T, p.w, p.hh); });
            g.restore();
          }
          if (fitted) fitted(g, k, ox, oy, sc);
        },
      };
    }
    const img = (id, cls = '') => META[id] ? `<img class="acc-ic ${cls}" src="${id === 'kr-gat' ? fit.gatIcon : META[id].v.front.img}" alt="" draggable="false">` : '';
    return { has, layer, set, pose, watch, frameAt, walkKit, img, META, ANC };
  })();
