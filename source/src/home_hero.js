  /* ═════════ Home 환영 장면: 강아지·고양이·토끼·햄스터가 반겨 줌 ═════════
     · 그림은 원본 캐릭터(표정 시트) 그대로. 새 그림을 그리지 않고, 원본 한 장을 부위별(머리·귀·꼬리·주둥이·앞발)로 나눠 따로 움직임
       (부위가 움직이면 그 밑은 비워 두므로 겹쳐 보이지 않음). 웃는 얼굴·눈 깜빡임은 표정 시트의 happy 칸으로 바꿔서 보여 줌
     · 보기만 하는 장면: 코인·진도·펫 게이지·쓰다듬기 시간은 건드리지 않음. 누르면 그 펫의 소리만 (81단계)
     · 등장하는 동물은 방문(세션)마다 한 번 정해서 그대로 둠. 첫 인사는 세션에서 한 번만, 그 뒤로는 편안한 대기 동작 */
  /* 부위 좌표 (512×512 한 칸 기준): head [cx, cy, rx, ry] · neck [x, y] = 고개 중심 · tail/ears [cx, cy, rx, ry, 축x, 축y] · muz 주둥이 · paw 앞발 */
  const HERO_RIG = {
    maltese:    { head: [325, 165, 165, 140], neck: [304, 296], tail: [90, 270, 72, 78, 150, 320], ears: [] },
    pom:        { head: [344, 170, 140, 135], neck: [336, 272], tail: [120, 205, 85, 100, 192, 288], ears: [[268, 80, 32, 36, 268, 112], [404, 72, 32, 36, 404, 106]] },
    golden:     { head: [330, 145, 145, 125], neck: [344, 264], tail: [72, 200, 46, 70, 104, 256], ears: [[208, 176, 36, 66, 224, 120], [424, 144, 42, 66, 410, 88]] },
    shihtzu:    { head: [328, 165, 165, 145], neck: [328, 272], tail: [88, 220, 66, 78, 144, 288], ears: [[200, 208, 45, 96, 215, 115], [448, 184, 44, 90, 440, 100]] },
    greyhound:  { head: [300, 105, 115, 95], neck: [312, 200], tail: [112, 205, 42, 60, 152, 244], ears: [[208, 84, 36, 38, 236, 100], [368, 52, 42, 38, 350, 85]] },
    korshort:   { head: [292, 140, 150, 135], neck: [320, 280], tail: [128, 316, 58, 54, 120, 376], ears: [[192, 80, 44, 58, 205, 130], [368, 64, 50, 58, 360, 118]] },
    ragdoll:    { head: [310, 150, 160, 135], neck: [328, 264], tail: [104, 384, 50, 50, 150, 440], ears: [[208, 88, 44, 58, 222, 138], [408, 68, 38, 54, 398, 116]] },
    siamese:    { head: [275, 135, 135, 130], neck: [272, 240], tail: [136, 432, 44, 48, 176, 456], ears: [[184, 100, 38, 62, 200, 150], [348, 68, 52, 62, 335, 122]] },
    british:    { head: [285, 150, 160, 130], neck: [296, 240], tail: null, ears: [[172, 88, 40, 50, 188, 130], [376, 68, 36, 46, 368, 110]] },
    hamster:    { head: [285, 150, 165, 135], neck: [304, 248], tail: null, ears: [[168, 68, 42, 46, 180, 108], [368, 56, 42, 42, 362, 96]], muz: [340, 195, 60, 42], paw: [300, 335, 44, 30] },
    djungarian: { head: [290, 170, 180, 140], neck: [304, 285], tail: null, ears: [[160, 96, 44, 50, 175, 138], [364, 84, 40, 40, 358, 118]], muz: [340, 240, 60, 40], paw: [304, 352, 68, 34] },
    lop:        { head: [290, 150, 130, 125], neck: [300, 270], tail: [60, 356, 32, 46, 88, 360], ears: [[140, 232, 48, 138, 176, 110], [428, 228, 54, 134, 400, 105]] },
    minirex:    { head: [298, 210, 118, 95], neck: [312, 296], tail: [118, 352, 36, 42, 150, 356], ears: [[212, 96, 54, 84, 232, 172], [344, 88, 50, 84, 330, 168]] },
  };
  const HomeHero = (() => {
    const ORDER = ['dog', 'cat', 'rabbit', 'hamster'], SIZE = { dog: 0.7, cat: 0.68, rabbit: 0.7, hamster: 0.54, other: 0.74 };
    const SLOTS = [{ x: 40, k: 1.05, y: 3, f: 1 }, { x: 12, k: 1, y: 3, f: 1 }, { x: 65.5, k: 1, y: 3, f: -1 }, { x: 88.5, k: 1, y: 3, f: -1 }];      // 캐릭터 소개처럼 한 줄로 나란히 (테두리·배경 없음). 주인공은 조금 크게, 오른쪽 둘은 안쪽을 보게 뒤집음
    const SOLO = { x: 50, k: 1.32, y: 3, f: 1 };      // 혼자일 때: 가운데, 조금 크게
    let seq = 0, cur = null;
    const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
    const ss = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* 무시 */ } } };
    const kinds = (sp) => Object.keys(PET_MANIFEST.pets).filter((id) => BREEDS[id] && (BREEDS[id].sp || 'dog') === sp);
    /* 이번 방문에 나올 네 마리: 보유 펫이 주인공, 나머지 종은 원본 가운데 하나씩. 한 번 정하면 이 세션에서는 그대로 */
    function cast(own) {
      const hero = own ? petId(own.breed) : null, key = hero || '-';
      try { const c = JSON.parse(ss.get('hero-cast') || 'null'); if (c && c.key === key && c.ids.length === 4 && c.ids.every((id) => PET_MANIFEST.pets[id])) return c.ids; } catch (e) { /* 새로 고름 */ }
      const heroSp = hero ? BREEDS[hero].sp || 'dog' : 'dog', first = hero || kinds('dog')[Math.floor(Math.random() * kinds('dog').length)];
      const rest = ORDER.filter((sp) => sp !== heroSp).slice(0, 3).map((sp) => { const l = kinds(sp); return l[Math.floor(Math.random() * l.length)]; });
      const ids = [first, ...rest]; ss.set('hero-cast', JSON.stringify({ key, ids })); return ids;
    }
    /* 20단계: 부위 그림은 make_hero.py가 미리 잘라 둔 것 (hero/<id>.webp). 몸 그림은 움직이는 부위 밑을 털 색으로 채워 두었으므로
       머리·귀·꼬리·앞발이 움직여도 빈틈이나 두 번째 윤곽(잔상)이 보이지 않음. SVG 마스크 대신 HTML 층 + transform → 매 프레임 다시 그리지 않음 */
    const pc = (v) => +v.toFixed(3) + '%';
    function fig(id) {
      const r = HERO_RIG[id] || { head: [256, 160, 150, 130], neck: [256, 280], ears: [] }, hm = HERO_META[id];
      const BBy = typeof Baby !== 'undefined' && Baby.is(id), CL = BBy ? Baby.clip(id) : typeof PET_CLIPS !== 'undefined' && PET_CLIPS[id];
      if (BBy) return `<span class="hp-rig hp-fr hp-baby"><span class="hp-frm" style="${Baby.roomStyle(id, frameOf(id, false), 0)}"></span></span>`;      // 197단계: 아기 그림 칸
      if (!hm && CL && CL.hub) {        // 29단계: 부위 그림 대신 시트의 동작 그림을 통째로 바꿔 보여 줌 (요키·잭 러셀) — 한 장 안의 칸만 옮기므로 잔상·깜빡임 없음
        const fr = frameOf(id, false);
        return `<span class="hp-rig hp-fr"><span class="hp-frm" style="${sprStyle(id, 'normal', fr)};background-image:url(${CL.img});background-size:${CL.cols * 100}% ${CL.rows * 100}%;background-position:0% 0%"></span></span>`;
      }
      if (!hm) return `<span class="hp-rig">${petMini(id, 'normal')}</span>`;
      const P = hm.p, [fx, fy, fw, fh] = P.body, A = hm.a;
      const part = (k, cls, org) => {
        const [x, y, w, h, ax, ay0, ay1, tw, th] = P[k];
        const pos = (ay) => `${A[0] > tw ? pc(ax / (A[0] - tw) * 100) : '0%'} ${pc(ay / (A[1] - th) * 100)}`;
        return `<i class="hp-p ${cls}" style="left:${pc((x - fx) / fw * 100)};top:${pc((y - fy) / fh * 100)};width:${pc(w / fw * 100)};height:${pc(h / fh * 100)};background-size:${pc(A[0] / tw * 100)} ${pc(A[1] / th * 100)};--pn:${pos(ay0)};--ph:${pos(ay1)};--k:${pc(100 / h)}${org ? `;transform-origin:${pc((org[0] - x) / w * 100)} ${pc((org[1] - y) / h * 100)}` : ''}"></i>`;
      };
      const ears = (r.ears || []).map((e, i) => (P['ear' + i] ? part('ear' + i, 'hp-ear e' + i, [e[4], e[5]]) : '')).join('');
      return `<span class="hp-rig" style="--img:url(hero/${id}.webp)">${part('body', 'hp-body')}${P.tail ? part('tail', 'hp-tail', [r.tail[4], r.tail[5]]) : ''}${P.paw ? part('paw', 'hp-paw', [r.paw[0], r.paw[1]]) : ''}`
        + `<span class="hp-head" style="transform-origin:${pc((r.neck[0] - fx) / fw * 100)} ${pc((r.neck[1] - fy) / fh * 100)};--k:${pc(100 / fh)}">${part('head', 'hp-hd')}${ears}${P.muz ? part('muz', 'hp-muz', [r.muz[0], r.muz[1]]) : ''}</span></span>`;
    }
    /* 부위 그림을 미리 받아 디코드 → 다 준비되면 한 번에 바꿔 끼움 (그 전에는 같은 자리에 정지 그림) */
    const READY = new Set(), LOAD = new Map();
    function preload(id) {
      if (READY.has(id)) return Promise.resolve();
      if (!LOAD.has(id)) {
        const CL = typeof PET_CLIPS !== 'undefined' && PET_CLIPS[id], im = new Image(); im.src = typeof Baby !== 'undefined' && Baby.is(id) ? Baby.src(id) : !HERO_META[id] && CL && CL.hub ? CL.img : `hero/${id}.webp`;
        LOAD.set(id, (im.decode ? im.decode() : new Promise((ok, no) => { im.onload = ok; im.onerror = no; })).then(() => { READY.add(id); }, () => { LOAD.delete(id); throw new Error('hero ' + id); }));
      }
      return LOAD.get(id);
    }
    function mount(box, own) {
      stop();
      const ids = cast(own).slice(0, 1), still = reduced(), st = { box, pets: [], timers: new Set(), io: null, off: [], run: false };      // 26단계: 공부 목차 위에는 내가 키우는 펫 한 마리만
      cur = st;
      box.classList.add('hub-hero'); box.setAttribute('role', 'img'); box.setAttribute('aria-label', 'Your pets are happy to see you.');
      box.insertAdjacentHTML('beforeend', ids.map((id, i) => {
        const sp = BREEDS[id].sp || 'dog', s = ids.length === 1 ? SOLO : SLOTS[i], fr = frameOf(id, false), hgt = SIZE[sp] * s.k * Math.max(0.9, Math.min(1.05, BREEDS[id].size || 1)) * 100, u = ++seq;
        return `<span class="hp-pet${i === 0 ? ' main' : ''}" data-sp="${sp}" data-id="${id}" data-u="${u}" style="left:${s.x}%;bottom:${s.y}%;height:${hgt.toFixed(1)}%;aspect-ratio:${fr[2]}/${fr[3]};--d:${[0, 260, 520, 380][i]}ms;--t:${[3.6, 4.4, 3.9, 4.9][i]}s;z-index:${i === 0 ? 3 : 2}"><span class="hp-flip" style="transform:scaleX(${s.f})"><span class="hp-hop">${fig(id)}<span class="hp-ph">${petMini(id, 'normal')}</span></span></span></span>`; }).join(''));
      st.pets = [...box.querySelectorAll('.hp-pet')].map((el) => ({ el, id: el.dataset.id, sp: el.dataset.sp, expr: 'normal', bt: 0 }));
      box.classList.add('loading'); st.ready = false;
      Promise.all(ids.map(preload)).then(() => { if (cur !== st) return; requestAnimationFrame(() => { if (cur !== st) return; st.ready = true; box.classList.remove('loading'); }); }, () => { if (cur === st) { st.ready = true; box.classList.add('nofig'); box.classList.remove('loading'); } });
      /* 나란히 세우기: 동물마다 너비가 달라도 간격이 고르게, 양 끝이 화면 밖으로 나가지 않게 (좁으면 조금씩 겹침) */
      const lay = () => {
        const W = box.clientWidth, H = box.clientHeight; if (!W || !H) return;
        const row = st.pets.length === 1 ? st.pets.slice() : [1, 0, 2, 3].map((i) => st.pets[i]), ws = row.map((p) => { const fr = frameOf(p.id, false); return parseFloat(p.el.style.height) / 100 * H * fr[2] / fr[3]; });
        const sum = ws.reduce((a, c) => a + c, 0), gap = Math.min((W - sum) / (row.length - 1), W * 0.07); let px = Math.max(0, (W - sum - gap * (row.length - 1)) / 2);
        row.forEach((p, i) => { p.el.style.left = (px + ws[i] / 2).toFixed(1) + 'px'; px += ws[i] + gap; });
      };
      lay(); if (window.ResizeObserver) { st.ro = new ResizeObserver(lay); st.ro.observe(box); }
      const later = (fn, ms) => { const t = setTimeout(() => { st.timers.delete(t); if (cur === st) fn(); }, ms); st.timers.add(t); return t; };
      const face = (p, e) => { if (p.expr === e) return; p.expr = e; p.el.dataset.expr = e; if (p.frm) p.show(e === 'happy' ? 'smile' : 'normal'); };
      /* 29단계: 동작 그림 방식 펫 — 표정은 칸 바꾸기, 가끔 눈 깜빡·갸웃·손 흔들기 (모두 같은 크기·같은 바닥선) */
      st.pets.forEach((p) => {
        const CL = typeof Baby !== 'undefined' && Baby.is(p.id) ? Baby.clip(p.id) : typeof PET_CLIPS !== 'undefined' && PET_CLIPS[p.id]; p.frm = p.el.querySelector('.hp-frm'); if (!p.frm || !CL) return;
        const at = (f) => { p.frm.style.backgroundPosition = `${(f % CL.cols) / Math.max(1, CL.cols - 1) * 100}% ${Math.floor(f / CL.cols) / Math.max(1, CL.rows - 1) * 100}%`; p.frm.dataset.f = f; };
        p.show = (name) => { clearTimeout(p.gt); if (name === 'normal') { at(0); return; } const q = CL.seq[name]; if (!q) { at(0); return; } at(name === 'smile' ? q[1] : q[q.length > 1 ? 1 : 0]); };
        p.gesture = () => {
          clearTimeout(p.gt); if (!st.run || p.expr !== 'normal') { p.gt = later(p.gesture, 3000); return; }
          const name = ['blink', 'blink', 'tilt', 'wave', 'smile', 'sit'][Math.floor(Math.random() * 6)], q = CL.seq[name] || [0], ms = (CL.ms && CL.ms[name]) || 120; let i = 0;
          const step = () => { if (cur !== st || p.expr !== 'normal') return; at(q[i]); i++; if (i < q.length) p.gt = later(step, name === 'blink' ? ms : ms * 3.2); else { at(0); p.gt = later(p.gesture, 2600 + Math.random() * 3200); } };
          step();
        };
        p.gt = later(p.gesture, 1800);
      });      // 웃는 얼굴·눈 감기: 같은 그림 안의 다른 줄 (새로 받거나 디코드하지 않음)
      const blink = (p) => { clearTimeout(p.bt); p.bt = later(() => { if (st.run && !p.el.classList.contains('tap') && p.expr === 'normal') { face(p, 'happy'); later(() => { if (!p.el.classList.contains('tap')) face(p, 'normal'); }, 150); } blink(p); }, 2600 + Math.random() * 3200); };      // 눈 깜빡임: 눈 감은 칸을 아주 잠깐
      const idle = () => { box.classList.remove('greet'); box.classList.add('idle'); st.pets.forEach((p) => { face(p, 'normal'); blink(p); }); };
      if (still) { box.classList.add('still'); st.pets.forEach((p) => face(p, 'happy')); }      // 움직임 줄이기: 웃는 얼굴의 정적 장면
      else if (ss.get('hero-greeted') === '1') { st.run = true; idle(); }
      else {
        const go = () => {                                             // 세션 첫 진입: 2~3초 동안 조금씩 다른 박자로 인사
          if (!st.ready) { later(go, 120); return; }
          ss.set('hero-greeted', '1'); st.run = true; box.classList.add('greet'); window.__heroGreet = Date.now();
          st.pets.forEach((p, i) => { const d = [0, 260, 520, 380][i]; later(() => face(p, 'happy'), d + (p.sp === 'rabbit' ? 900 : p.sp === 'cat' ? 1300 : 350)); });
          later(idle, 3300);
        };
        go();
      }
      /* 가볍게 누르면 짧게 인사 + 81단계: 그 펫의 소리(멍멍·야옹·찍찍·깡총)와 말풍선 (상태는 아무것도 바뀌지 않음) */
      st.pets.forEach((p) => p.el.addEventListener('click', () => {
        if (typeof petCry === 'function') petCry(p.el, p.id);
        if (still) return;
        p.el.classList.remove('tap'); void p.el.offsetWidth; p.el.classList.add('tap'); face(p, 'happy'); window.__heroTap = (window.__heroTap || 0) + 1;
        clearTimeout(p.tt); p.tt = later(() => { p.el.classList.remove('tap'); face(p, 'normal'); }, 950);
      }));
      /* 화면 밖·백그라운드에서는 멈춤 */
      const pause = () => { const on = !document.hidden && st.vis !== false; box.classList.toggle('paused', !on); if (!still) st.run = on && (box.classList.contains('idle') || box.classList.contains('greet')); };
      const vis = () => pause(); document.addEventListener('visibilitychange', vis); st.off.push(() => document.removeEventListener('visibilitychange', vis));
      if (window.IntersectionObserver) { st.io = new IntersectionObserver((en) => { st.vis = en[0].isIntersecting; pause(); }); st.io.observe(box); }
    }
    function stop() {
      const st = cur; if (!st) return; cur = null;
      st.timers.forEach((t) => clearTimeout(t)); st.timers.clear(); st.pets.forEach((p) => { clearTimeout(p.bt); clearTimeout(p.tt); clearTimeout(p.gt); });
      if (st.io) st.io.disconnect(); if (st.ro) st.ro.disconnect(); st.off.forEach((f) => f());
    }
    return { mount, stop, cast, preload };
  })();
