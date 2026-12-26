
  /* ═════════ 197·198단계: 그림 칸 펫 (유아기 0~69 XP · 기타 동물 3종은 두 단계 모두) ═════════
     · 18종 아기: baby/<품종>.webp (7×6칸, 칸 288, 바닥 272, 오른쪽을 봄) — BABY_META
     · 카피바라·판다·레서판다: art/<품종>-b|y.webp (8×15칸, 칸 256, 바닥 218) — OTHER_META (키 '품종' 유아 · '품종@y' 청년)
     · 어느 펫이 그림 칸으로 그려지나: Baby.key(품종) — 지금 펫이 그 품종 · 집에 있음 · (아기이거나 기타 동물 3종)
     · 입양 미리보기: Baby.svg(품종, 표정, …, '유아 키')
     · 방: 표정은 E.spr 한 칸, 동작(깜빡·인사·밥·물·잠·목욕·걷기)은 Baby.clip(품종) — 방의 동작 틀(CLIP)과 같은 모양 */
  const Baby = (() => {
    const B = BABY_META, O = typeof OTHER_META !== 'undefined' ? OTHER_META : {};
    const OTHER = new Set(Object.keys(O).filter((k) => !k.includes('@')));
    const BEXPR = { normal: 0, happy: 1, lonely: 2, sad: 3, hungry: 4, thirsty: 5, dirty: 3, tired: 6, love: 7 };
    const Pc = (n) => (+n).toFixed(3) + '%';
    const metaOf = (key) => {
      if (!key) return null;
      if (O[key]) return O[key];
      const p = B.pets[key]; if (!p) return null;
      return p._full || (p._full = Object.assign({ src: `baby/${key}.webp`, cols: B.cols, rows: B.rows, cell: B.cell, floor: B.floor, K: 0.7, expr: BEXPR,
        seq: { sit: [0], blink: [0, 33, 0], smile: [0, 1, 1], wave: [1, 7, 1, 7, 1], tilt: [0, 32, 32, 32, 0], sleep: [13, 14], lie: [13], wake: [15, 0], walk: [16, 17],
               eat: [0, 8, 9, 8, 9, 1], drink: [0, 10, 11, 10, 11, 1], wet: [25], foam: [24], scrub: [24], rinse: [25], dry: [26], towel: [26] },
        ms: { blink: 150, smile: 300, wave: 300, tilt: 300, sleep: 810, walk: 220, walkL: 220, wake: 450 },
        cheer: { muscle: 36, win: 28, pom: 37, jump: 35, cheer: 29 }, dj: [38, 39], ride: null, eatF: 8, drinkF: 10, hide: [8, 9, 10, 11, 13, 14, 15, 24, 25, 26] }, p));
    };
    const has = (id) => !!(B.pets[id] || OTHER.has(id));
    const isOther = (id) => OTHER.has(id);
    function stage() { try { if (typeof GRAD_ON === 'undefined' || !GRAD_ON || !Pet.ready) return 'adult'; const x = Pet.xp(); return x && x.stage === 'baby' ? 'baby' : 'adult'; } catch (e) { return 'adult'; } }
    /* 지금 펫의 그림 키 ('' = 원래 청년기 그림) */
    function key(id0) {
      try {
        const D = Pet.S && Pet.S.dog; if (!D) return '';
        const id = breedOf(id0); if (!has(id) || breedOf(D.breed) !== id) return '';
        const v = Pet.view(); if (!v || v.status !== 'home') return '';
        const st = stage();
        if (OTHER.has(id)) return st === 'baby' || !O[id + '@y'] ? id : id + '@y';
        return st === 'baby' && B.pets[id] ? id : '';
      } catch (e) { return ''; }
    }
    const is = (id) => !!key(id);
    const K = (id, k) => k || key(id) || (B.pets[breedOf(id)] || OTHER.has(breedOf(id)) ? breedOf(id) : '');      // 키를 직접 주면 그 키 (입양 미리보기 = 유아)
    const src = (id, k) => metaOf(K(id, k)).src;
    function frameOf(e, id, k) { const m = metaOf(K(id, k)); const x = m && m.expr ? m.expr[e] : BEXPR[e]; return x != null ? x : (m && m.expr ? m.expr.normal : 0); }
    function pos(f, id, k) { const m = metaOf(K(id, k)) || { cols: B.cols, rows: B.rows }; return `${Pc((f % m.cols) / (m.cols - 1) * 100)} ${Pc(Math.floor(f / m.cols) / (m.rows - 1) * 100)}`; }
    const size = (m) => `${m.cols * 100}% ${m.rows * 100}%`;
    /* 그림 한 장 (SVG): 틀 = 표정 칸이 다 들어가는 범위, 발은 바닥선 */
    function svg(id, e = 'normal', cls = '', style = '', k) {
      const kk = K(id, k), m = metaOf(kk), r = m.ref, f = frameOf(e, id, kk), S = m.cell;
      return `<svg class="dog pet-fig baby ${cls}" data-breed="${breedOf(id)}" data-key="${kk}" data-expr="${e}" data-baby="1" viewBox="${r[0]} ${r[1]} ${r[2] - r[0]} ${r[3] - r[1]}" preserveAspectRatio="xMidYMax meet"${style ? ` style="${style}"` : ''} aria-hidden="true"><svg class="pet-cell" x="0" y="0" width="${S}" height="${S}" viewBox="${(f % m.cols) * S} ${Math.floor(f / m.cols) * S} ${S} ${S}"><image href="${m.src}" width="${m.cols * S}" height="${m.rows * S}"/></svg></svg>`;
    }
    function svgExpr(el, e) { const kk = el.dataset.key, m = metaOf(kk), f = frameOf(e, el.dataset.breed, kk), S = m.cell, c = el.querySelector('.pet-cell'); if (c) c.setAttribute('viewBox', `${(f % m.cols) * S} ${Math.floor(f / m.cols) * S} ${S} ${S}`); el.dataset.expr = e; }
    /* 작은 전신 (CSS) */
    function mini(id, e = 'normal') {
      const kk = K(id), m = metaOf(kk), r = m.ref, w = r[2] - r[0], hh = r[3] - r[1], S = m.cell;
      return `<span class="pet-mini baby" style="aspect-ratio:${w}/${hh}" aria-hidden="true"><span class="pet-spr baby" style="left:${Pc(-r[0] / w * 100)};top:${Pc(-r[1] / hh * 100)};width:${Pc(S / w * 100)};height:${Pc(S / hh * 100)};background-image:url(${m.src});background-size:${size(m)};background-position:${pos(frameOf(e, id, kk), id, kk)}"></span></span>`;
    }
    /* 머리 자리 (칸 좌표): 자리표에 있으면 그것, 없으면 평소 칸의 위쪽 */
    function headPt(m) {
      if (m.head) return m.head;
      const ink = m.ink[0], ih = m.floor - ink[1];
      return [(ink[0] + ink[2]) / 2 - (ink[2] - ink[0]) * 0.04, ink[1] + ih * 0.34, ih * 0.33];
    }
    /* 동그란 얼굴 */
    function head(id, cls = '', e = 'normal') {
      const kk = K(id), m = metaOf(kk), S = m.cell, W = m.cols * S, H = m.rows * S, [cx, cy, hr0] = headPt(m), hr = Math.min(hr0 * 1.1, S * 0.42), f = frameOf(e, id, kk);
      const gx = (f % m.cols) * S + cx - hr, gy = Math.floor(f / m.cols) * S + cy - hr;
      return `<span class="pet-head baby ${cls}" data-expr="${e}" style="background-image:url(${m.src});background-size:${Pc(W / (2 * hr) * 100)} ${Pc(H / (2 * hr) * 100)};background-position:${Pc(gx / (W - 2 * hr) * 100)} ${Pc(gy / (H - 2 * hr) * 100)}" aria-hidden="true"></span>`;
    }
    // The house doorway shows the exact currently active age's portrait,
    // in the door's own clip. Do not substitute the adult room sprite.
    function peek(id,e,dw,dh){
      const kk=K(id),m=metaOf(kk),S=m.cell,[cx,cy,hr]=headPt(m),k=dw*.9/Math.max(1,hr*2);
      return {placement:`left:${Pc((dw/2-cx*k)/dw*100)};top:${Pc((dh*.985-(cy+hr*.86)*k)/dh*100)};width:${Pc(S*k/dw*100)};height:${Pc(S*k/dh*100)}`,sprite:`left:0;top:0;width:100%;height:100%;transform:none;background-image:url(${m.src});background-size:${size(m)};background-position:${pos(frameOf(e,id,kk),id,kk)}`};
    }
    /* 방: 청년기 틀(FR, 512 기준) 안에 한 칸을 놓는 자리 — 키는 틀의 K배, 발은 바닥선, 가운데 맞춤 */
    function place(id, FR) {
      const m = metaOf(K(id)), S = m.cell, ink = m.ink[m.expr ? m.expr.normal : 0], ih = m.floor - ink[1], cx = (ink[0] + ink[2]) / 2;
      const s = (m.K || 0.7) * FR[3] * S / ih, left = FR[0] + FR[2] / 2 - cx / S * s, top = FR[1] + FR[3] - m.floor / S * s;
      return { s, left, top, m };
    }
    function roomStyle(id, FR, f = 0) {
      const p = place(id, FR);
      return `left:${Pc((p.left - FR[0]) / FR[2] * 100)};top:${Pc((p.top - FR[1]) / FR[3] * 100)};width:${Pc(p.s / FR[2] * 100)};height:${Pc(p.s / FR[3] * 100)};background-image:url(${p.m.src});background-size:${size(p.m)};background-position:${pos(f, id)};transform:none`;
    }
    /* 206단계: 장식(핀·모자·머리띠·목걸이) — 아기마다 따로 맞춘 기준점(BABY_ANC 'b:품종', 아기 칸을 512로 키운 좌표)을 그대로 씀.
       이 상자는 아기 칸 512 좌표를 방 틀(FR) 위의 아기 그림 자리로 옮김 (예전: 청년 머리 점을 아기 머리 점으로 옮겨서 핀·목걸이가 어긋났음) */
    function accKey(id) { const kk = K(id); return !kk ? breedOf(id) : kk.endsWith('@y') ? kk.slice(0, -2) : 'b:' + kk; }      // 기타 동물 청년은 OTHER_ANC(청년 칸 512)
    function accStyle(id, FR) {
      const p = place(id, FR), k = p.s / 512, tx = p.left, ty = p.top;
      const ox = (FR[0] * k + tx - FR[0]) / FR[2] * 100, oy = (FR[1] * k + ty - FR[1]) / FR[3] * 100;
      return `transform-origin:0 0;transform:translate(${Pc(ox)},${Pc(oy)}) scale(${k.toFixed(4)})`;
    }
    /* 이 칸들에서는 장식을 잠깐 숨김 (눕기·숙이기·씻기 — 자리표의 showHead/showNeck) */
    function hideCss(id) {
      const m = metaOf(K(id)); if (!m || !m.hide || !m.hide.length) return '';
      return m.hide.map((f) => `.rm-dog.baby .pet-clip:not([hidden])[data-f="${f}"]~.bb-acc`).join(',') + '{visibility:hidden}';
    }
    /* 방의 동작 틀 (PET_CLIPS와 같은 모양) */
    function clip(id) {
      const kk = K(id), m = metaOf(kk), S = m.cell;
      const bowl = (f) => { const ink = m.ink[f]; return [Math.min(S - 8, ink[2] + 6) / S * 512, m.floor / S * 512]; };
      return { baby: true, key: kk, img: m.src, cols: m.cols, rows: m.rows, noZ: true, seq: m.seq, ms: m.ms, bowlIn: { eat: false, drink: false }, bowlAt: { eat: bowl(m.eatF), drink: bowl(m.drinkF) } };
    }
    /* 입 자리 (평소 칸 좌표: 아기는 공갈젖꼭지 가운데) → 방 틀(FR, 512) 좌표. 장난감을 무는 곳 */
    const MOUTH = { maltese: [109, 160], greyhound: [110, 164], shihtzu: [97, 161], pom: [97, 157], golden: [110, 158], yorkie: [110, 176], jrt: [105, 174], chihuahua: [114, 178], korshort: [81, 168], british: [101, 166], siamese: [101, 174], ragdoll: [101, 168], minirex: [112, 181], lop: [103, 156], hamster: [110, 160], djungarian: [112, 163], giraffe: [107, 170], sloth: [105, 170],
      capybara: [153, 153], 'capybara@y': [170, 133], panda: [138, 151], 'panda@y': [145, 118], red_panda: [161, 159], 'red_panda@y': [175, 126] };
    function mouthPt(id, FR) {
      const kk = K(id), p = place(id, FR); if (!p.m) return null;
      const S = p.m.cell, h = headPt(p.m), mo = MOUTH[kk] || [h[0] + h[2] * 0.3, h[1] + h[2] * 0.45];
      return [p.left + mo[0] / S * p.s, p.top + mo[1] / S * p.s];
    }
    /* 방 그릇 앞에 설 때 입 위치 (틀 너비 대비) */
    function mouthX(id, FR, food) {
      const p = place(id, FR), S = p.m.cell, f = food ? p.m.eatF : p.m.drinkF, mo = p.m.mouth && p.m.mouth[food ? 'eat' : 'drink'];
      const x = mo ? mo[0] : p.m.ink[f][2];
      return ((p.left + x / S * p.s) - FR[0]) / FR[2] - 0.02;
    }
    const water = (id) => { const m = metaOf(K(id)); return (m && m.water) || 'bowl'; };
    /* 산책: 산책 화면의 6×6 시트 모양 그대로 — 리드줄은 목(하네스) 고리에서 */
    function walk(id, k) { const kk = K(id, k), m = metaOf(kk); return Object.assign({ baby: true }, m.walk, { img: m.walk.img || `baby/${kk}-w.webp` }); }
    /* 응원: 한 장(_pack)에서 포즈 칸 */
    /* 선명한 응원 그림(닷): 한 줄에 다섯 칸(512px) — 원래 256px 칸과 같은 자리·크기에 2배 밀도로 그림. 그림 관문에서 지금 그림보다 나빠지지 않은 것만 연결 */
    const CHEER_HD = { 'panda@y': 'cheer/panda-y.webp', 'red_panda@y': 'cheer/red_panda-y.webp', red_panda: 'cheer/red_panda-b.webp', 'white_poodle@y': 'cheer/white_poodle-y.webp', white_poodle: 'cheer/white_poodle-b.webp' };
    function cheer(id) {
      const kk = K(id), m = metaOf(kk), S = m.cell, cell = (f) => [S, S, (f % m.cols) * S, Math.floor(f / m.cols) * S], out = { _pack: m.src, _size: [m.cols * S, m.rows * S] };
      if (CHEER_HD[kk]) { const hd = { _pack: CHEER_HD[kk], _size: [5 * S, S] }; ['muscle', 'win', 'pom', 'jump', 'cheer'].forEach((k, i) => { hd[k] = [S, S, i * S, 0]; }); return hd; }
      Object.entries(m.cheer).forEach(([k, f]) => { out[k] = cell(f); }); return out;
    }
    /* DJ: 반 박마다 한 칸 */
    const djPos = (id, k) => { const m = metaOf(K(id)), L = m.dj || [38, 39]; return pos(L[k % L.length], id); };
    const djSize = (id) => size(metaOf(K(id)));
    /* 한글 기차: 앉아서 타기·손 흔들기, 몸 아래쪽은 객차 안 */
    function ride(id) {
      const m = metaOf(K(id)), S = m.cell;
      if (m.ride) return { src: m.src, size: size(m), p0: pos(m.ride.p0, id), p1: pos(m.ride.p1, id), cut: m.ride.cut, cx: m.ride.cx };
      const ink = m.ink[30], y0 = ink[1]; return { src: m.src, size: size(m), p0: pos(30, id), p1: pos(31, id), cut: (y0 + 0.58 * (m.floor - y0)) / S, cx: (ink[0] + ink[2]) / 2 / S };
    }
    /* 208단계: 포토카드 — 이 그림 시트에서 한 장면의 칸 (k = 그림 키, 없으면 지금 그림). 장면: hello·dream·bubble·snack·towel·smile·curious·win·muscle·jump·love·walk */
    function cardCell(id, k, mo) {
      const kk = K(id, k), m = metaOf(kk); if (!m) return null;
      const sq = m.seq || {}, ex = m.expr || BEXPR, ch = m.cheer || {}, pick = (a, i) => (a && a.length ? a[Math.min(i, a.length - 1)] : null);
      const f = { hello: pick(sq.wave, 1), dream: pick(sq.sleep, 0), bubble: pick(sq.foam, 0), snack: pick(sq.eat, 1), towel: pick(sq.towel, 0), smile: ex.happy, curious: pick(sq.tilt, 1),
        win: ch.win, muscle: ch.muscle, jump: ch.jump, love: ex.love, walk: pick(sq.walk, 0) }[mo];
      const fr = f != null ? f : (ex.happy != null ? ex.happy : 0), S = m.cell, ink = m.ink && m.ink[fr];
      return { img: m.src, sw: m.cols * S, sh: m.rows * S, x: (fr % m.cols) * S, y: Math.floor(fr / m.cols) * S, w: S, h: S, ink: ink ? [ink[0], ink[1], ink[2], ink[3]] : null };
    }
    return { key, is, has, isOther, svg, svgExpr, mini, head, peek, roomStyle, accStyle, accKey, hideCss, cardCell, clip, mouthX, mouthPt, pos, frameOf, src, stage, walk, cheer, djPos, djSize, ride, water, cols: B.cols, rows: B.rows };
  })();
  window.__baby = Baby;
