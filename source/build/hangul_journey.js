  /* ═════════ 132단계: 한글 학습 진도 지도 — 기차 여행 ═════════
     · 꼬불꼬불 세로 기찻길(SVG로 그림 · 화면 폭이 바뀌어도 기차·정차역·길이 한 몸) 위에 정차역 1~8 + 종착역 Last Day
     · 기차 = 실제 진도: 앞에서부터 이어서 끝낸 챕터 수만큼의 정차역에 섬 (건너뛴 챕터는 완료로 치지 않음, 뒤로는 안 감).
       지도에 돌아왔을 때 진도가 늘었으면 그 역까지 기찻길을 따라 달려감 (천천히 출발 → 달림 → 천천히 멈춤)
     · 기관차·객차·바퀴·연결봉·증기·탑승 펫이 모두 따로 움직임. 펫 = My Pet에서 고른 펫
     · 소리: 출발 뿌우~ · 달리는 동안 칙칙폭폭(바퀴 도는 빠르기에 맞춤) · 멈출 때 치익 · 누르면 짧은 기적 · 종착역 팡파르 (효과음 설정을 따름) */
  const Units = (() => {
    const T = JR_T, SW = T.box[2] - T.box[0];
    const KEY = 'lrh-jr-at';
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);      // 천천히 출발 · 천천히 멈춤
    const RIDE = T.ride;
    const FIT = { hamster: [0.74, 0.1], djungarian: [0.7, 0.1], minirex: [1.02, 0.12], lop: [0.95, 0.12], giraffe: [1.5, 0.3], sloth: [0.98, 0.12], maltese: [0.94, 0.12], pom: [0.92, 0.12], shihtzu: [0.94, 0.12], greyhound: [1.02, 0.12], korshort: [0.92, 0.12], british: [0.92, 0.12], siamese: [0.92, 0.12], ragdoll: [0.94, 0.12] };
    const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
    const STAR_D = 'M50 8.0L65.3 32.0L92.8 39.1L74.7 61.0L76.5 89.4L50 79.0L23.5 89.4L25.3 61.0L7.2 39.1L34.7 32.0Z';      // 226단계: 마지막 역 별 버튼
    const STAR = `<svg class="jr-star" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="jrStarG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE680"/><stop offset=".55" stop-color="#FFC93A"/><stop offset="1" stop-color="#F5A51E"/></linearGradient></defs>`
      + `<path class="sh" d="${STAR_D}" transform="translate(0 5)" fill="#D9861A" stroke="#D9861A" stroke-width="9" stroke-linejoin="round"/>`
      + `<path d="${STAR_D}" fill="url(#jrStarG)" stroke="#fff" stroke-width="6" stroke-linejoin="round" paint-order="stroke"/>`
      + `<path d="M38 37.5 49.8 17 54 28" fill="none" stroke="#FFF7D6" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/></svg>`;
    let L = null, V = null, S = null;

    function stops() {
      return [{ t: 'Introduction to Hangul', html: 'Introduction to Hangul', go: () => Shell.go(Intro.Home), st: () => Intro.status() }]
        .concat(UNITS.map((u) => ({ t: u.title, html: JR_BR[u.title] || jrEsc(u.title), go: () => Shell.go(Activities, u), st: () => Progress.unit(u.id) })))
        .concat([{ t: 'Basic Pronunciation Rules', html: 'Basic Pronunciation<br>Rules', go: () => Shell.go(Pron.Home), st: () => Pron.status() },
          { t: 'Learn to Type in Korean', html: 'Learn to Type<br>in Korean', go: () => Shell.go(Typing.Home), st: () => Typing.status() }]);
    }

    /* ── 기찻길 모양: 줄(가로 곧은 길) + 양 끝 굽이(¼원 · 세로 곧은 길 · ¼원) ── */
    function geo(M, n) {
      const pad = 10, dot0 = clamp(Math.round(M * 0.15), 44, 58), dot = clamp(Math.round(M * 0.19), 52, 74), big = Math.round(dot * 1.6), R = clamp(Math.round(M * 0.115), 30, 50);      // 226단계: 번호 버튼을 키움 · 마지막(8번)은 더 큰 별
      const xL = pad + R, xR = M - pad - R, rowLen = xR - xL;
      const trW = Math.round(clamp(Math.min(M * 0.5, rowLen - dot0 - 14), 120, 205)), k = trW / SW, trH = (T.box[3] - T.box[1]) * k;
      const above = Math.round(trH * 1.32), gap = Math.max(150, above + 76), top = above + 12;
      const rows = Array.from({ length: n }, (_, r) => top + r * gap);      // 137단계: 8번 역 줄이 마지막 (8번 = Last Day)
      const segs = []; let len = 0;
      const line = (x0, y0, x1, y1, extra) => { const l = Math.hypot(x1 - x0, y1 - y0); segs.push(Object.assign({ t: 'L', x0, y0, x1, y1, s0: len, len: l }, extra)); len += l; };
      const arc = (cx, cy, r, a0, a1, extra) => { const l = Math.abs(a1 - a0) * r; segs.push(Object.assign({ t: 'A', cx, cy, r, a0, a1, s0: len, len: l }, extra)); len += l; };
      const P = Math.PI / 2;
      line(pad - 2, rows[0], xR, rows[0], { row: 0, dir: 1 });
      for (let r = 0; r < n - 1; r++) {
        const y0 = rows[r], y1 = rows[r + 1], d0 = r % 2 ? -1 : 1, tn = { turn: r, from: d0 };
        if (d0 > 0) { arc(xR, y0 + R, R, -P, 0, Object.assign({ tu: [0, 0.25] }, tn)); line(xR + R, y0 + R, xR + R, y1 - R, Object.assign({ tu: [0.25, 0.75] }, tn)); arc(xR, y1 - R, R, 0, P, Object.assign({ tu: [0.75, 1] }, tn)); }
        else { arc(xL, y0 + R, R, -P, -2 * P, Object.assign({ tu: [0, 0.25] }, tn)); line(xL - R, y0 + R, xL - R, y1 - R, Object.assign({ tu: [0.25, 0.75] }, tn)); arc(xL, y1 - R, R, 2 * P, P, Object.assign({ tu: [0.75, 1] }, tn)); }
        const d1 = -d0, last = r + 1 === n - 1, xe = last ? (d1 > 0 ? M - pad - big / 2 - 2 : pad + big / 2 + 2) : d1 > 0 ? xR : xL;      // 226단계: 마지막 줄은 별 버튼 가운데에서 끝 (끝이 별에 가려 안 보임)
        line(d1 > 0 ? xL : xR, y1, xe, y1, { row: r + 1, dir: d1 });
      }
      return { M, pad, dot, big, R, xL, xR, rowLen, trW, k, trH, above, gap, top, rows, segs, len, n };
    }
    function at(G, s) {                                              // 길이 s 지점: 위치 · 방향 · 바라보는 쪽(f: 1 오른쪽, -1 왼쪽)
      const segs = G.segs; let sg = segs[0];
      if (s <= 0) sg = segs[0]; else if (s >= G.len) sg = segs[segs.length - 1]; else { for (const x of segs) { if (s <= x.s0 + x.len) { sg = x; break; } } }
      const u = (s - sg.s0) / sg.len;
      let x, y, tx, ty;
      if (sg.t === 'L') { x = sg.x0 + (sg.x1 - sg.x0) * u; y = sg.y0 + (sg.y1 - sg.y0) * u; tx = (sg.x1 - sg.x0) / sg.len; ty = (sg.y1 - sg.y0) / sg.len; }
      else { const a = sg.a0 + (sg.a1 - sg.a0) * u, sd = Math.sign(sg.a1 - sg.a0); x = sg.cx + sg.r * Math.cos(a); y = sg.cy + sg.r * Math.sin(a); tx = -Math.sin(a) * sd; ty = Math.cos(a) * sd; }
      let f;
      if (sg.tu) { const tu = sg.tu[0] + (sg.tu[1] - sg.tu[0]) * clamp(u, 0, 1), c = Math.cos(Math.PI * clamp((tu - 0.3) / 0.4, 0, 1)); f = sg.from * (Math.abs(c) < 0.14 ? Math.sign(c || 1) * 0.14 : c); }      // 굽이 가운데에서 돌아섬
      else f = sg.dir;
      return { x, y, tx, ty, f };
    }
    const sOnRow = (G, r, x) => { const sg = G.segs.find((q) => q.row === r); return sg.s0 + Math.abs(x - sg.x0); };
    function railD(G, off) {                                         // 가운데 선에서 off만큼 떨어진 레일
      let d = '';
      G.segs.forEach((sg, i) => {
        const p0 = at(G, sg.s0 + 0.01), p1 = at(G, sg.s0 + sg.len - 0.01);
        const o0 = [p0.x - p0.ty * off, p0.y + p0.tx * off], o1 = [p1.x - p1.ty * off, p1.y + p1.tx * off];
        if (!i) d += `M${o0[0].toFixed(1)} ${o0[1].toFixed(1)}`;
        if (sg.t === 'L') d += `L${o1[0].toFixed(1)} ${o1[1].toFixed(1)}`;
        else { const r = Math.hypot(o0[0] - sg.cx, o0[1] - sg.cy); d += `A${r.toFixed(1)} ${r.toFixed(1)} 0 0 ${sg.a1 > sg.a0 ? 1 : 0} ${o1[0].toFixed(1)} ${o1[1].toFixed(1)}`; }
      });
      return d;
    }
    function trackSVG(G, H) {
      const tw = clamp(G.trW * 0.15, 20, 28), tt = clamp(tw * 0.27, 5.5, 8), gapT = tt * 2.6, rh = tw * 0.27;
      let ties = '';
      for (let s = gapT * 0.5; s < G.len; s += gapT) { const p = at(G, s), deg = Math.atan2(p.ty, p.tx) * 180 / Math.PI; ties += `<rect x="${(-tt / 2).toFixed(1)}" y="${(-tw / 2).toFixed(1)}" width="${tt.toFixed(1)}" height="${tw.toFixed(1)}" rx="${(tt * 0.32).toFixed(1)}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${deg.toFixed(1)})"/>`; }
      const end = at(G, G.len), st = at(G, 0);
      return `<svg class="jt-track" width="${G.M}" height="${H}" viewBox="0 0 ${G.M} ${H}" aria-hidden="true"><defs><linearGradient id="jtTie" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F7C474"/><stop offset=".55" stop-color="#EFA64B"/><stop offset="1" stop-color="#E39439"/></linearGradient></defs>
        <g fill="url(#jtTie)" stroke="#D88A35" stroke-width=".6">${ties}</g>
        <g fill="none" stroke-linecap="round"><path d="${railD(G, -rh)}" stroke="#8E4A22" stroke-width="5.2" opacity=".35" transform="translate(0 1.4)"/><path d="${railD(G, rh)}" stroke="#8E4A22" stroke-width="5.2" opacity=".35" transform="translate(0 1.4)"/>
        <path d="${railD(G, -rh)}" stroke="#B8642F" stroke-width="4.2"/><path d="${railD(G, rh)}" stroke="#B8642F" stroke-width="4.2"/><path d="${railD(G, -rh)}" stroke="#D98A52" stroke-width="1.3" opacity=".7" transform="translate(0 -.9)"/><path d="${railD(G, rh)}" stroke="#D98A52" stroke-width="1.3" opacity=".7" transform="translate(0 -.9)"/></g>
        <rect x="${(st.x - 6).toFixed(1)}" y="${(st.y - tw * 0.62).toFixed(1)}" width="8" height="${(tw * 1.24).toFixed(1)}" rx="3" fill="#C9583D"/>
        </svg>`;      // 226단계: 끝 멈춤대 없음 (별 버튼이 기찻길 끝을 덮음)
    }

    /* ── 기차 ── */
    function trainHTML(G) {
      const k = G.k, W = T.wagon, Lo = T.loco, H = (T.box[3] - T.box[1]) * k, S2 = T.scale;
      const wh = (w, img, cls) => `<img class="jt-wh${cls || ''}" src="journey/train/${img}" alt="" draggable="false" style="left:${((w[0] - w[2]) * k).toFixed(1)}px;top:${((w[1] - w[2]) * k).toFixed(1)}px;width:${(w[2] * 2 * k).toFixed(1)}px;height:${(w[2] * 2 * k).toFixed(1)}px">`;
      const id = HUB.petBreed ? HUB.petBreed() : null, rd = id && RIDE[id], fit = (id && FIT[id]) || [1.5, 0.44];
      const petH = H * 0.92 * fit[0] * (id === 'white_poodle' ? (window.__baby && window.__baby.stage && window.__baby.stage() === 'baby' ? 1.37 : 1.77) : 1) /* 흰 푸들만 기차에서 다른 품종의 절반쯤으로 나와서 키움 [유아기, 청년기] */, seatH = petH * 1.25, rim = W.rim * k, seatC = (W.seat[0] + W.seat[1]) / 2 * k;
      let pet = '';
      const bb = id && window.__baby && window.__baby.is(id) ? window.__baby.ride(id) : null;      // 197단계: 아기는 아기 기차 칸(앉기·손 흔들기)
      if (bb) {
        const sz = petH * 0.95, left = seatC - bb.cx * sz, st = `background-image:url(${bb.src});background-size:${bb.size}`;
        pet = `<div class="jt-pet baby" style="left:${left.toFixed(1)}px;bottom:${(-(1 - bb.cut) * sz).toFixed(1)}px;width:${sz.toFixed(1)}px;height:${sz.toFixed(1)}px"><i class="f0" style="${st};background-position:${bb.p0}"></i><i class="f1" style="${st};background-position:${bb.p1}"></i></div>`;
      } else if (id) {
        if (rd) {
          const pw = petH * rd.w / rd.h, left = seatC - rd.cx * pw;
          pet = `<div class="jt-pet" style="left:${left.toFixed(1)}px;bottom:${(-fit[1] * petH).toFixed(1)}px;width:${pw.toFixed(1)}px;height:${petH.toFixed(1)}px"><i class="f0" style="background-image:url(journey/ride2/${id}.webp)"></i><i class="f1" style="background-image:url(journey/ride2/${id}.webp)"></i></div>`;
        } else if (HUB.petFig) {                                      // 탑승 그림이 아직 없는 펫: 펫 시트의 그림(가만히 · 기쁨)
          const pw = petH * 0.9, left = seatC - pw / 2;
          pet = `<div class="jt-pet fig" style="left:${left.toFixed(1)}px;bottom:${(-fit[1] * petH).toFixed(1)}px;width:${pw.toFixed(1)}px;height:${petH.toFixed(1)}px"><span class="f0">${HUB.petFig(id, '')}</span><span class="f1">${HUB.petFig(id, 'happy')}</span></div>`;
        }
      }
      const rodY = Lo.wheels[0][1] * k, rodL = Lo.wheels[0][0] * k, rodW = (Lo.wheels[1][0] - Lo.wheels[0][0]) * k;
      return `<div class="jt-car jt-wagon" style="width:${(W.w / S2 * k).toFixed(1)}px;height:${H.toFixed(1)}px"><div class="jt-in"><img class="jt-body" src="journey/train/wagon.webp" alt="" draggable="false">
          <div class="jt-seat" style="top:${(rim - seatH).toFixed(1)}px;height:${seatH.toFixed(1)}px">${pet}</div>${W.wheels.map((w) => wh(w, 'wheel_s.webp')).join('')}</div></div>
        <div class="jt-car jt-loco" style="width:${(Lo.w / S2 * k).toFixed(1)}px;height:${H.toFixed(1)}px"><div class="jt-in"><img class="jt-body" src="journey/train/loco.webp" alt="" draggable="false">${Lo.wheels.map((w) => wh(w, 'wheel_l.webp', ' l')).join('')}
          <i class="jt-rod" style="left:${rodL.toFixed(1)}px;top:${rodY.toFixed(1)}px;width:${rodW.toFixed(1)}px;height:${Math.max(4, 16 * k * 2.2).toFixed(1)}px"></i></div></div>`;
    }

    function mount(v) {
      Shell.title('Hangul'); Shell.back(() => HUB.exit()); Sound.song('calm');
      v.classList.add('scroll', 'jr-view'); V = v; L = Life();      // 136단계: 지도 배경이 화면 전체 (테두리·둥근 틀 없음)
      full(true);      // 137단계: 바깥 틀(앱 여백·overflow)이 양옆·아래를 잘라서, 지도가 있는 동안 바깥 틀을 화면 끝까지 넓힘
      const list = stops();
      const wrap = h('section', 'jr', '<div class="jr-bg"><div class="jr-map jt-map"></div></div>');
      v.appendChild(wrap);
      const map = wrap.querySelector('.jr-map');
      const sts = list.map((s) => { try { return s.st(); } catch (e) { return 0; } });
      let p = sts.findIndex((x) => x !== 2); if (p < 0) p = list.length;       // 앞에서부터 이어서 끝낸 챕터까지
      if (typeof window.__jrForce === 'number') p = window.__jrForce;      // 확인용 (시험에서만)
      const savedRaw = store.get(KEY), saved = savedRaw == null || savedRaw === '' ? null : clamp(+savedRaw, 0, list.length);
      const from = saved == null || saved > p ? p : saved;             // 진도가 줄었으면(새 기록) 지금 진도로 · 늘었으면 그 전 역에서 출발
      S = { list, sts, p, from, map, G: null, s: 0, moving: false, follow: true, busy: false, idleT: 0, steamT: 0, raf: 0, travel: 0, chuff: 0, puffAt: 0, pos: from };
      draw();
      place(sPark(S.pos));
      scrollTo(true);
      L.on(map, 'click', (e) => { const b = e.target.closest('[data-i]'); if (b) { Sound.tap(); list[+b.dataset.i].go(); return; } if (e.target.closest('.jt-car')) tapTrain(); if (e.target.closest('.jt-last')) lastTap(); });
      const stopFollow = () => { if (S.moving) S.follow = false; };
      ['touchstart', 'wheel', 'pointerdown'].forEach((ev) => L.on(v, ev, stopFollow, { passive: true }));
      let lastW = map.clientWidth;
      if ('ResizeObserver' in window) { S.ro = new ResizeObserver(() => { const w = map.clientWidth; if (w && Math.abs(w - lastW) > 2) { lastW = w; if (S.moving) finishTravel(true); draw(); place(sPark(S.pos)); } }); S.ro.observe(map); }
      idleLoop();
      if (S.from < S.p) L.later(() => travel(S.from, S.p), 700);
      else store.set(KEY, String(S.p));
    }
    let OUTER = null;
    function full(on) {
      try {
        if (on) {
          const host = V.getRootNode && V.getRootNode().host, outer = host && host.closest ? host.closest('.view') : null, app = outer && outer.parentElement;
          if (!outer || !app) return;
          const cs = getComputedStyle(app); OUTER = outer;
          outer.style.margin = `0 -${cs.paddingRight} -${cs.paddingBottom} -${cs.paddingLeft}`; outer.classList.add('jr-full');
          V.style.marginLeft = V.style.marginRight = '0';
        } else if (OUTER) { OUTER.style.margin = ''; OUTER.classList.remove('jr-full'); OUTER = null; if (V) V.style.marginLeft = V.style.marginRight = ''; }
      } catch (err) { /* 무시 */ }
    }
    function unmount() { if (S) { cancelAnimationFrame(S.raf); if (S.ro) S.ro.disconnect(); } full(false); if (V) V.classList.remove('jr-view'); if (L) L.end(); L = null; S = null; }

    function draw() {
      const map = S.map, M = Math.min(map.clientWidth || 360, 460), n = S.list.length;
      const G = S.G = geo(M, n), H = Math.ceil(G.rows[n - 1] + G.big / 2 + 84);
      let st = '';
      S.list.forEach((s, i) => {
        const r = i, y = G.rows[r], dir = r % 2 ? -1 : 1, star = i === n - 1, D = star ? G.big : G.dot;      // 226단계: 마지막 역 = 기찻길 끝을 덮는 큰 별
        const xs = star ? at(G, G.len).x : dir > 0 ? G.xR - G.dot / 2 - 2 : G.xL + G.dot / 2 + 2, [c1, c2] = JR_COL[i % JR_COL.length];
                const done = S.sts[i] === 2, cur = i === S.p;
        const side = dir > 0 ? `right:${(G.M - (xs + D / 2)).toFixed(1)}px` : `left:${(xs - D / 2).toFixed(1)}px`;      // 135단계: 글자 길이만큼만 (빈칸 없이) · 동그라미 쪽 끝에 붙임
        st += `<button class="jr-t jt-lab ${dir > 0 ? 'ar' : 'al'}" type="button" data-i="${i}" aria-label="${i + 1}. ${jrEsc(s.t)}${done ? ', completed' : ''}" style="${side};top:${(y + (star ? D * 0.47 + 2 : D * 0.5 + 6)).toFixed(1)}px"><span>${s.html}</span></button>`
          + `<button class="jr-n${star ? ' star' : ''}${cur ? ' next' : ''}${done ? ' done' : ''}" type="button" data-i="${i}" tabindex="-1" aria-hidden="true" style="left:${xs.toFixed(1)}px;top:${y.toFixed(1)}px;width:${D}px;height:${D}px;--dot:${D}px;--c1:${c1};--c2:${c2};--c3:${dark(c2, 0.78)}">${star ? STAR : i + 1}${done ? `<span class="jr-ok">${CHECK}</span>` : ''}</button>`;
        s.xs = xs; s.y = y; s.dir = dir; s.D = D;
      });
      const end = at(G, G.len), allDone = S.p >= n;
      { const l8 = S.list[n - 1];      // 176단계: 깃발 없이 8번 역 동그라미 바로 위에 'Last Day' 글자만
        st += `<button class="jt-last${allDone ? ' done' : ''}" type="button" aria-label="Last Day${allDone ? ', you arrived!' : ''}" style="left:${l8.xs.toFixed(1)}px;top:${(l8.y - l8.D * 0.42 - 4).toFixed(1)}px"><span>Last Day</span></button>`; }
      S.map.style.height = H + 'px'; S.map.style.setProperty('--fs', (M < 330 ? 13.5 : 14.5) + 'px');
      S.map.innerHTML = trackSVG(G, H) + st + `<div class="jt" aria-label="Your train. Tap to say hello!" role="img">${trainHTML(G)}</div><div class="jt-fx"></div>`;
      S.wagon = S.map.querySelector('.jt-wagon'); S.loco = S.map.querySelector('.jt-loco'); S.pet = S.map.querySelector('.jt-pet');
      S.wheels = [...S.map.querySelectorAll('.jt-wh')]; S.rod = S.map.querySelector('.jt-rod'); S.fx = S.map.querySelector('.jt-fx');
    }
    const dark = (hex, f) => '#' + [1, 3, 5].map((j) => Math.round(parseInt(hex.slice(j, j + 2), 16) * f).toString(16).padStart(2, '0')).join('');
    /* 정차 자리: 기관차 앞머리가 정차역 동그라미 바로 앞 (역 단추를 가리지 않음) */
    function sPark(i) {
      const G = S.G, k = G.k, front = (T.box[2] - 4 - (T.box[0] + T.loco.x0 + T.loco.w / T.scale / 2)) * k;
      if (i >= S.list.length) i = S.list.length - 1;      // 다 끝냄 = 8번(Last Day) 역에 섬
      if (i <= 0) {      // 177단계: 처음(아직 1단원 전)에는 기찻길 맨 앞(왼쪽 끝 멈춤대 바로 앞)에서 출발 — 객차 뒤끝이 선로 시작점
        const wagonAx = (T.wagon.w / T.scale / 2) * k, sep = ((T.box[0] + T.loco.x0 + T.loco.w / T.scale / 2) - (T.box[0] + T.wagon.w / T.scale / 2)) * k;
        return Math.min(sep + wagonAx + 6, sOnRow(G, 0, S.list[0].xs) - S.list[0].D / 2 - 8 - front);
      }
      const s = S.list[i]; return sOnRow(G, i, s.xs) - s.D * (i === S.list.length - 1 ? 0.44 : 0.5) - 8 - front;
    }
    /* 기차를 길이 s 지점에 (기관차 = s, 객차 = 뒤따라옴) */
    function place(s) {
      const G = S.G, k = G.k, H = (T.box[3] - T.box[1]) * k;
      S.s = s;
      const locoAx = T.loco.w / T.scale / 2 * k, wagonAx = (T.wagon.w / T.scale / 2) * k;
      const sep = ((T.box[0] + T.loco.x0 + T.loco.w / T.scale / 2) - (T.box[0] + T.wagon.w / T.scale / 2)) * k;
      const bob = S.moving ? Math.sin(s * 0.35) * 1.1 : 0;
      const put = (el, ss, ax, b) => {
        const q = at(G, ss); let ang = Math.atan2(q.ty, q.tx); if (q.f < 0) ang = ang > 0 ? ang - Math.PI : ang + Math.PI;
        const tilt = 0.33 * Math.tanh(ang / 0.33);
        el.style.transformOrigin = `${ax.toFixed(1)}px ${H.toFixed(1)}px`;
        el.style.transform = `translate(${(q.x - ax).toFixed(1)}px,${(q.y - H + 2 + b).toFixed(1)}px) rotate(${tilt.toFixed(3)}rad) scaleX(${q.f.toFixed(3)})`;
        return q;
      };
      const ql = put(S.loco, s, locoAx, bob), qw = put(S.wagon, s - sep, wagonAx, -bob * 0.8);
      const rot = s / (T.loco.wheels[0][2] * k), rotS = s / (T.wagon.wheels[0][2] * k);
      S.wheels.forEach((w) => { w.style.transform = `rotate(${(w.classList.contains('l') ? rot : rotS).toFixed(3)}rad)`; });
      const pr = T.loco.wheels[0][2] * k * 0.5; S.rod.style.transform = `translate(${(Math.cos(rot) * pr).toFixed(1)}px,${(Math.sin(rot) * pr - 2).toFixed(1)}px)`;
      S.ql = ql; S.qw = qw;
    }
    function chimney() {                                             // 굴뚝 위치 (지도 좌표)
      const G = S.G, k = G.k, H = (T.box[3] - T.box[1]) * k, q = S.ql, ax = T.loco.w / T.scale / 2 * k;
      const cx = T.loco.chimney[0] * k - ax, cy = T.loco.chimney[1] * k - H;
      let ang = Math.atan2(q.ty, q.tx); if (q.f < 0) ang = ang > 0 ? ang - Math.PI : ang + Math.PI; const t = 0.33 * Math.tanh(ang / 0.33);
      const x = cx * q.f, c = Math.cos(t), sn = Math.sin(t);
      return { x: q.x + x * c - cy * sn, y: q.y + 2 + x * sn + cy * c, f: q.f };
    }
    function puff(big, dx) {
      if (!S || !S.fx) return;
      const c = chimney(), G = S.G, n = big ? 3 : 1 + Math.floor(Math.random() * 2), sz = G.trW * (big ? 0.42 : 0.3);
      const im = h('img', 'jt-puff'); im.src = `journey/train/steam${n}.webp`; im.alt = ''; im.draggable = false;
      im.style.left = (c.x - sz / 2) + 'px'; im.style.top = (c.y - sz * 0.75) + 'px'; im.style.width = sz + 'px';
      S.fx.appendChild(im);
      const drift = (dx != null ? dx : -c.f * G.trW * 0.22) * (0.7 + Math.random() * 0.6), up = G.trW * (big ? 0.5 : 0.36);
      const a = im.animate([{ transform: 'translate(0,0) scale(.35)', opacity: 0 }, { transform: `translate(${drift * 0.25}px,${-up * 0.3}px) scale(.75)`, opacity: 0.95, offset: 0.18 },
        { transform: `translate(${drift}px,${-up}px) scale(${big ? 1.7 : 1.35})`, opacity: 0 }], { duration: big ? 1800 : 1300 + Math.random() * 300, easing: 'cubic-bezier(.2,.6,.4,1)' });
      a.onfinish = () => im.remove();
    }
    function sparkle(x, y, n, kinds) {
      for (let i = 0; i < n; i++) {
        const e = h('i', 'jt-spk ' + (kinds ? kinds[i % kinds.length] : 'star')); e.style.left = x + 'px'; e.style.top = y + 'px'; S.fx.appendChild(e);
        const a = Math.random() * Math.PI * 2, d = 26 + Math.random() * 34;
        e.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d * 0.5}px),calc(-50% + ${Math.sin(a) * d * 0.5 - 10}px)) scale(1)`, opacity: 1, offset: 0.35 },
          { transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d - 26}px)) scale(.6)`, opacity: 0 }], { duration: 900 + Math.random() * 500, delay: i * 40, easing: 'ease-out' }).onfinish = () => e.remove();
      }
    }
    /* ── 펫의 표정·동작 (탑승 그림 두 장: 가만히 / 손 흔들며 웃기) ── */
    function petDo(kind, ms) {
      const p = S && S.pet; if (!p) return;
      const A = (fr, o) => p.animate(fr, Object.assign({ easing: 'ease-in-out' }, o));
      const smile = (t) => { p.classList.add('alt'); clearTimeout(p._t); p._t = setTimeout(() => p.classList.remove('alt'), t); };
      if (kind === 'wave') { smile(ms || 1400); A([{ transform: 'rotate(0)' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(0)' }], { duration: ms || 1400 }); }
      else if (kind === 'smile') smile(ms || 1000);
      else if (kind === 'tilt') A([{ transform: 'rotate(0)' }, { transform: 'rotate(11deg)', offset: 0.3 }, { transform: 'rotate(11deg)', offset: 0.7 }, { transform: 'rotate(0)' }], { duration: 1500 });
      else if (kind === 'look') A([{ transform: 'translateX(0)' }, { transform: 'translateX(-5%) rotate(-4deg)', offset: 0.3 }, { transform: 'translateX(5%) rotate(4deg)', offset: 0.7 }, { transform: 'translateX(0)' }], { duration: 1800 });
      else if (kind === 'bounce') A([{ transform: 'translateY(0)' }, { transform: 'translateY(-12%)', offset: 0.25 }, { transform: 'translateY(0)', offset: 0.5 }, { transform: 'translateY(-9%)', offset: 0.75 }, { transform: 'translateY(0)' }], { duration: 900 });
      else if (kind === 'peek') A([{ transform: 'translateY(0)' }, { transform: 'translateY(-20%) scale(1.04)', offset: 0.25 }, { transform: 'translateY(-20%) scale(1.04)', offset: 0.75 }, { transform: 'translateY(0)' }], { duration: 1700 });
      else if (kind === 'cheer') { smile(2600); A([{ transform: 'translateY(0)' }, { transform: 'translateY(-22%) rotate(-6deg)', offset: 0.2 }, { transform: 'translateY(0)', offset: 0.4 }, { transform: 'translateY(-22%) rotate(6deg)', offset: 0.6 }, { transform: 'translateY(0)', offset: 0.8 }, { transform: 'translateY(-10%)', offset: 0.9 }, { transform: 'translateY(0)' }], { duration: 2400 }); }
    }
    function idleLoop() {                                            // 서 있는 동안: 펫이 가끔 움직이고 굴뚝에서 김이 조금씩
      if (!L || !L.alive) return;
      const tick = () => {
        if (!S || S.moving || S.busy || document.hidden) return;
        const r = Math.random(); petDo(r < 0.24 ? 'wave' : r < 0.38 ? 'smile' : r < 0.52 ? 'tilt' : r < 0.68 ? 'look' : r < 0.84 ? 'bounce' : 'peek');
      };
      L.every(() => { if (Math.random() < 0.6) tick(); }, 3200);
      L.every(() => { if (S && !S.moving && !document.hidden) puff(false, 6); }, 2900);
    }
    function tapTrain() {                                            // 서 있는 기차를 누르면: 김 · 짧은 기적 · 펫이 웃으며 인사 · 들썩 · 하트와 별 (진도는 그대로)
      if (!S || S.moving || S.busy) return;
      S.busy = true; L.later(() => { if (S) S.busy = false; }, 1500);
      Sound.trainWhistle && Sound.trainWhistle(false);
      puff(true); L.later(() => puff(false), 160); L.later(() => puff(false), 330);
      petDo('wave', 1500);
      [S.loco, S.wagon].forEach((c, i) => c.firstElementChild.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-7px)', offset: 0.35 }, { transform: 'translateY(0)', offset: 0.7 }, { transform: 'translateY(-2px)', offset: 0.85 }, { transform: 'translateY(0)' }], { duration: 520, delay: i * 70 }));
      const q = S.qw, G = S.G; sparkle(q.x, q.y - G.trH * 1.1, 6, ['heart', 'star']);
    }
    function lastTap() { if (!S) return; Sound.tap(); const e = S.map.querySelector('.jt-last'); if (S.p >= S.list.length) { finale(false); return; } e.classList.remove('nudge'); void e.offsetWidth; e.classList.add('nudge'); }
    /* ── 달리기: from 역 → to 역 (중간 역은 지나감) ── */
    function travel(from, to) {
      if (!S || S.moving) return;
      const s0 = sPark(from), s1 = sPark(to), dist = s1 - s0;
      if (dist <= 1) { S.pos = to; store.set(KEY, String(to)); if (to >= S.list.length) L.later(() => finale(true), 300); return; }
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      S.moving = true; S.follow = true; S.pos = to; S.tFrom = from; S.tTo = to;
      const D = reduce ? 600 : clamp(1300 + dist * 2.1, 2600, 9000), t0 = performance.now() + 450;
      Sound.trainWhistle && Sound.trainWhistle(true); petDo('wave', 1600); puff(true);
      const circ = 2 * Math.PI * T.loco.wheels[0][2] * S.G.k, PAT = ['chi', 'chi', 'pok', 'pok'];
      let lastS = s0, nextChuff = s0 + circ / 4, nextPuff = s0 + circ * 0.5, k = 0;
      const step = (now) => {
        if (!S || !L || !L.alive) return;
        const u = clamp((now - t0) / D, 0, 1), s = s0 + dist * ease(u);
        place(s);
        const spd = (s - lastS); lastS = s;
        while (s >= nextChuff) { Sound.trainChuff && Sound.trainChuff(PAT[k++ % 4], clamp(spd / 3, 0.3, 1)); nextChuff += circ / 4; }      // 바퀴 ¼바퀴마다 한 번: 칙 칙 폭 폭
        if (s >= nextPuff) { puff(false); nextPuff += circ * 0.62; }
        if (S.follow) scrollTo(false);
        if (u >= 1) { finishTravel(false); return; }
        S.raf = requestAnimationFrame(step);
      };
      S.raf = requestAnimationFrame(step);
    }
    function finishTravel(cut) {
      cancelAnimationFrame(S.raf); S.moving = false;
      place(sPark(S.pos)); store.set(KEY, String(S.pos));
      if (cut) return;
      Sound.trainHiss && Sound.trainHiss(); puff(true, 20); puff(true, -20);
      const n = S.list.length, G = S.G;
      if (S.pos >= n) { L.later(() => finale(true), 500); return; }
      const st = S.list[S.pos]; sparkle(st.xs, st.y, 10); Sound.success && Sound.success(); petDo('cheer');
      S.map.querySelectorAll('.jr-n.next').forEach((b) => b.classList.remove('next'));
      const nb = S.map.querySelector(`.jr-n[data-i="${S.pos}"]`); if (nb) { nb.classList.add('next', 'arrive'); L.later(() => nb.classList.remove('arrive'), 1600); }
      const prev = S.map.querySelector(`.jr-n[data-i="${S.pos - 1}"]`); if (prev) sparkle(S.list[S.pos - 1].xs, S.list[S.pos - 1].y, 6);
      void G;
    }
    function finale(first) {                                         // 종착역: 색종이 · 별 · 만세 · 기적 · 많은 김 · 축하 글
      if (!S) return;
      Sound.trainWhistle && Sound.trainWhistle(true); L.later(() => { if (Sound.fanfare) Sound.fanfare(); else if (Sound.success) Sound.success(); }, 700);
      for (let i = 0; i < 6; i++) L.later(() => puff(true, (i % 2 ? 1 : -1) * 30), i * 220);
      petDo('cheer'); L.later(() => petDo('cheer'), 2500);
      const end = at(S.G, S.G.len); sparkle(end.x, end.y - 30, 16, ['star', 'heart', 'star']);
      const ov = h('div', 'jt-fin', `<div class="jt-fin-c"><p class="jt-fin-t">Congratulations!</p><p class="jt-fin-s">You completed your Hangul journey!</p><button class="cta" type="button">Yay!</button></div>`);
      S.map.closest('.jr').appendChild(ov);
      try { confetti(ov.querySelector('.jt-fin-c')); L.later(() => confetti(ov.querySelector('.jt-fin-c')), 600); L.later(() => confetti(ov.querySelector('.jt-fin-c')), 1200); } catch (e) { /* 무시 */ }
      ov.querySelector('button').addEventListener('click', () => { Sound.tap(); ov.remove(); });
      void first;
    }
    function scrollTo(instant) {                                     // 기차가 화면 가운데쯤 오게 (직접 스크롤하면 따라가지 않음)
      const v = V; if (!v || !S || !S.ql) return;
      const vr = v.getBoundingClientRect(), mr = S.map.getBoundingClientRect(), y = mr.top - vr.top + v.scrollTop + S.ql.y - S.G.trH * 0.6;
      const want = clamp(y - v.clientHeight * 0.45, 0, v.scrollHeight - v.clientHeight);
      if (instant) v.scrollTop = want; else v.scrollTop += (want - v.scrollTop) * 0.12;
    }
    return { id: 'units', mount, unmount, get state() { return S ? { p: S.p, pos: S.pos, s: Math.round(S.s), moving: S.moving } : null; } };
  })();
  window.__jr = () => Units.state;      // 확인용
