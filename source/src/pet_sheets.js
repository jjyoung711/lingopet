
  /* ───────── 펫 표정 시트 ─────────
     동물마다 PNG 한 장(1536×1024, 3열×2행, 한 칸 512×512):
       윗줄 normal / happy / dirty, 아랫줄 hungry / thirsty / lonely
     한 번에 한 칸만 보여 줌 (background-size 300% 200%). 그림은 다시 그리지 않고 원본 그대로.
     PET_MANIFEST.pets[품종]
       box  : normal 칸에서 캐릭터가 차지한 범위 x0,y0,x1,y1 (y1 = 발이 닿는 선)
       off  : 표정마다 몸이 normal 칸과 같은 자리에 오도록 옮길 px (표정이 바뀌어도 발·크기가 튀지 않게)
       ext  : 어느 표정이든 귀·꼬리·발이 닿는 가장 바깥 x0, 가장 위 y0, 가장 바깥 x1
       neck : 목걸이·리본 자리 x, y, 너비 (neckL = lonely 칸, 고개를 숙여서 따로)
       head : 얼굴 가운데 x, y, 반지름 (동그란 얼굴 사진용) */
  const PET_MANIFEST = {"sheet":{"w":1536,"h":1024,"cols":3,"rows":2,"cell":512},"layout":{"normal":[0,0],"happy":[1,0],"dirty":[2,0],"hungry":[0,1],"thirsty":[1,1],"lonely":[2,1]},"backgroundSize":"300% 200%","position":{"normal":"0% 0%","happy":"50% 0%","dirty":"100% 0%","hungry":"0% 100%","thirsty":"50% 100%","lonely":"100% 100%"},"pets":{"maltese":{"file":"pets/maltese.webp","src":"d_white","box":[33,25,487,476],"off":{"normal":[0,0],"happy":[0,0],"dirty":[0,0],"hungry":[0,-2],"thirsty":[2,-1],"lonely":[-2,-1]},"ext":[33,25,493],"neck":[304,296,120],"neckL":[342,338,120],"head":[328,190,160]},"pom":{"file":"pets/pom.webp","src":"d_pom","box":[34,32,488,464],"off":{"normal":[0,0],"happy":[7,0],"dirty":[14,1],"hungry":[-2,1],"thirsty":[13,0],"lonely":[18,0]},"ext":[32,32,494],"neck":[336,272,130],"neckL":[362,312,130],"head":[344,170,160]},"golden":{"file":"pets/golden.webp","src":"d_golden","box":[31,26,464,477],"off":{"normal":[0,0],"happy":[-1,1],"dirty":[-1,1],"hungry":[-1,3],"thirsty":[-1,2],"lonely":[-1,2]},"ext":[26,26,477],"neck":[344,264,110],"neckL":[343,298,110],"head":[344,155,160]},"shihtzu":{"file":"pets/shihtzu.webp","src":"d_shihtzu","box":[26,32,490,457],"off":{"normal":[0,0],"happy":[2,0],"dirty":[3,0],"hungry":[-9,1],"thirsty":[0,0],"lonely":[-3,0]},"ext":[17,32,490],"neck":[328,272,120],"neckL":[357,312,120],"head":[330,165,160]},"greyhound":{"file":"pets/greyhound.webp","src":"d_greyhound","box":[80,13,409,486],"off":{"normal":[0,0],"happy":[1,0],"dirty":[-1,0],"hungry":[-12,1],"thirsty":[0,0],"lonely":[0,0]},"ext":[63,13,437],"neck":[312,200,60],"neckL":[312,224,60],"head":[318,100,112]},"korshort":{"file":"pets/korshort.webp","src":"c_tabby","box":[68,14,438,477],"off":{"normal":[0,0],"happy":[2,0],"dirty":[12,0],"hungry":[-3,-11],"thirsty":[3,-12],"lonely":[15,-12]},"ext":[64,7,462],"neck":[320,280,100],"neckL":[319,308,100],"head":[330,160,155]},"ragdoll":{"file":"pets/ragdoll.webp","src":"c_ragdoll","box":[58,16,457,478],"off":{"normal":[0,0],"happy":[17,2],"dirty":[34,2],"hungry":[13,9],"thirsty":[30,15],"lonely":[53,20]},"ext":[54,9,488],"neck":[328,264,120],"neckL":[354,295,120],"head":[330,170,160],"v":2},"siamese":{"file":"pets/siamese.webp","src":"c_siamese","box":[81,13,420,486],"off":{"normal":[0,0],"happy":[12,0],"dirty":[23,5],"hungry":[-2,9],"thirsty":[36,11],"lonely":[52,11]},"ext":[74,0,496],"neck":[272,240,80],"neckL":[288,289,80],"head":[275,150,130],"v":2},"british":{"file":"pets/british.webp","src":"c_british","box":[87,22,425,482],"off":{"normal":[0,0],"happy":[41,0],"dirty":[71,1],"hungry":[8,3],"thirsty":[47,2],"lonely":[71,4]},"ext":[82,3,460],"neck":[296,240,110],"neckL":[291,279,110],"head":[285,150,145],"v":2},"hamster":{"file":"pets/hamster.webp","src":"h_golden","box":[86,12,448,482],"off":{"normal":[0,0],"happy":[25,2],"dirty":[34,2],"hungry":[-4,12],"thirsty":[42,13],"lonely":[70,12]},"ext":[80,6,484],"neck":[304,248,60],"neckL":[329,287,60],"head":[285,165,150],"v":2},"djungarian":{"file":"pets/djungarian.webp","src":"h_djung","box":[49,38,450,478],"off":{"normal":[0,0],"happy":[37,0],"dirty":[64,0],"hungry":[4,11],"thirsty":[38,14],"lonely":[62,19]},"ext":[49,11,467],"neck":[304,285,60],"neckL":[341,316,60],"head":[290,190,160],"v":2},"lop":{"file":"pets/lop.webp","src":"r_lop","box":[41,32,479,480],"off":{"normal":[0,0],"happy":[22,0],"dirty":[37,0],"hungry":[12,-9],"thirsty":[40,-1],"lonely":[35,2]},"ext":[35,3,498],"neck":[344,240,60],"neckL":[379,302,60],"head":[305,160,165],"v":2},"minirex":{"file":"pets/minirex.webp","src":"r_white","box":[92,11,410,491],"off":{"normal":[0,0],"happy":[36,0],"dirty":[71,0],"hungry":[9,-1],"thirsty":[43,1],"lonely":[80,3]},"ext":[91,4,456],"neck":[312,296,56],"neckL":[340,355,56],"head":[300,205,150],"v":2},"yorkie":{"file":"pets/yorkie.webp","box":[79,46,423,468],"off":{"normal":[0,0],"happy":[12,-1],"dirty":[13,-2],"hungry":[1,-17],"thirsty":[23,-13],"lonely":[43,-12]},"ext":[71,17,465],"neck":[285,243,112],"neckL":[285,277,112],"head":[293,150,160],"v":2},"jrt":{"file":"pets/jrt.webp","box":[79,37,422,473],"off":{"normal":[0,0],"happy":[16,0],"dirty":[27,-1],"hungry":[-24,-5],"thirsty":[28,0],"lonely":[49,0]},"ext":[74,21,464],"neck":[290,241,112],"neckL":[290,275,112],"head":[298,153,160],"v":2},"giraffe":{"file":"pets/giraffe.webp","box":[83,21,417,474],"off":{"normal":[0,0],"happy":[24,0],"dirty":[47,0],"hungry":[7,4],"thirsty":[38,2],"lonely":[52,2]},"ext":[79,19,444],"neck":[316,183,100],"neckL":[316,213,100],"head":[306,124,160],"v":2},"sloth":{"file":"pets/sloth.webp","box":[51,75,449,475],"off":{"normal":[0,0],"happy":[6,0],"dirty":[17,-3],"hungry":[9,-2],"thirsty":[12,-2],"lonely":[22,-2]},"ext":[50,69,458],"neck":[283,262,120],"neckL":[283,292,100],"head":[304,170,160],"v":2},"chihuahua":{"file":"pets/chihuahua.webp","box":[81,44,420,474],"off":{"normal":[0,0],"happy":[16,0],"dirty":[15,-3],"hungry":[17,-1],"thirsty":[37,-2],"lonely":[37,-1]},"ext":[81,27,473],"neck":[249,245,100],"neckL":[249,275,100],"head":[285,145,160],"v":2},"capybara":{"file":"pets/capybara.webp","box":[82,87,430,436],"off":{"normal":[0,0],"happy":[0,0],"dirty":[0,0],"hungry":[0,0],"thirsty":[0,0],"lonely":[0,0]},"ext":[78,80,437],"neck":[269,322,130],"neckL":[275,374,130],"head":[294,196,118],"v":2},"panda":{"file":"pets/panda.webp","box":[98,83,414,436],"off":{"normal":[0,0],"happy":[0,0],"dirty":[0,0],"hungry":[0,0],"thirsty":[0,0],"lonely":[0,0]},"ext":[88,68,425],"neck":[294,342,147],"neckL":[255,365,147],"head":[289,192,134],"v":2},"red_panda":{"file":"pets/red_panda.webp","box":[54,87,455,436],"off":{"normal":[0,0],"happy":[0,0],"dirty":[0,0],"hungry":[0,0],"thirsty":[0,0],"lonely":[0,0]},"ext":[49,54,464],"neck":[346,340,127],"neckL":[308,330,127],"head":[343,192,116],"v":2}}};

  /* ───────── pet-expressions.js: 지금 능력치로 표정 고르기 ───────── */
  const PET_EXPR = {
    ids: ['normal', 'happy', 'dirty', 'hungry', 'thirsty', 'lonely'],
    low: 50,                 // 이 값보다 낮으면 '부족' (정상 50~100)
    happyMs: 2000,           // 쓰다듬기·놀이를 마친 뒤 happy를 보여 주는 시간
    order: ['water', 'food', 'petClean', 'aff'],                                   // 값이 같을 때 먼저 고르는 순서
    face: { water: 'thirsty', food: 'hungry', petClean: 'dirty', aff: 'lonely' },  // 몸 청결도(petClean)만 dirty. 방 청결도는 표정에 안 씀
  };
  const PetExpr = {
    /* vw = Pet.view() (지금 시각까지 줄어든 실제 값). 저장된 표정 이름은 쓰지 않음 */
    pick(vw, happy) {
      if (!vw || vw.status !== 'home') return null;          // 사망·가출이 먼저: 펫을 보여 주지 않음
      if (happy) return 'happy';
      /* 300단계: 아기 펫은 네 게이지가 모두 부족하면 눈물 그림 (혀 내민 '목마름'이 웃는 것처럼 보여서) — 아기 시트에는 모두 sad 칸이 있음 */
      if (PET_EXPR.order.every((g) => Math.round(vw[g]) < PET_EXPR.low) && typeof Baby !== 'undefined' && Baby.stage && Baby.stage() === 'baby') return 'sad';
      let k = null;
      for (const g of PET_EXPR.order) {
        const n = Math.round(vw[g]);                          // 게이지에 보이는 숫자로 비교
        if (n < PET_EXPR.low && (k === null || n < Math.round(vw[k]))) k = g;
      }
      return k ? PET_EXPR.face[k] : 'normal';
    },
    pos(e) { return { normal: '0% 0%', happy: '50% 0%', dirty: '100% 0%', hungry: '0% 100%', thirsty: '50% 100%', lonely: '100% 100%' }[e] || '0% 0%'; },
  };

  /* 시트 그림: 작은 시트(768×512)는 페이지 안에 → 바로 보임. 방에서는 원본 크기 시트(pets/품종.webp)를 받아 바꿔 끼움 */
  const PetSheet = (() => {
    let css = false;
    const full = {}, asked = {};
    function ensureCSS() {
      if (css || typeof PET_SMALL === 'undefined') return; css = true;
      const put = () => {      // 209단계: 표정 시트 파일이 오면 그림 규칙을 넣음 (보통 앱을 열고 곧바로)
        const st = document.getElementById('pet-sheets') || document.createElement('style'); st.id = 'pet-sheets';
        st.textContent = Object.keys(PET_SMALL).map((id) => `.pet-spr[data-sheet="${id}"],.pet-head[data-sheet="${id}"]{background-image:url(data:image/webp;base64,${PET_SMALL[id]})}`).join('\n');
        if (!st.isConnected) document.head.appendChild(st);
      };
      if (Object.keys(PET_SMALL).length) put(); else if (typeof PET_SMALL_READY !== 'undefined') PET_SMALL_READY.then(put);
    }
    function loadFull(id, el) {
      const m = PET_MANIFEST.pets[id]; if (!m) return;
      if (full[id]) { el.style.backgroundImage = `url("${m.file}")`; return; }
      if (asked[id]) return; asked[id] = true;
      const img = new Image();
      const swap = () => { full[id] = true; document.querySelectorAll(`.pet-spr.big[data-sheet="${id}"],.wr-pet .pet-spr[data-sheet="${id}"]`).forEach((n) => { n.style.backgroundImage = `url("${m.file}")`; }); };
      img.onload = () => { (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => requestAnimationFrame(swap)); };      // 20단계: 디코드를 마친 뒤 한 프레임에 바꿈 (바꾸는 순간 비거나 깜빡이지 않게)
      img.onerror = () => { asked[id] = false; };          // 못 받으면 작은 시트 그대로
      img.src = m.file;
    }
    /* 표정 바꾸기: 같은 그림에서 칸 위치만 옮김 (+ 그 칸의 몸 맞춤 px) */
    function apply(el, id, e) {
      const t = exprFit(id, e);                                        // 위치 + 크기 맞춤 (표정이 바뀌어도 몸 크기가 그대로)
      el.style.backgroundPosition = PetExpr.pos(e); el.style.transformOrigin = '0 0'; el.style.transform = `translate(${(t.x / 5.12).toFixed(3)}%,${(t.y / 5.12).toFixed(3)}%)${t.s !== 1 ? ` scale(${t.s})` : ''}`; el.dataset.expr = e;
    }
    return { ensureCSS, loadFull, apply, hasFull: (id) => !!full[id] };
  })();
  /* 큰 펫 그림(.pet-spr.big, 옷 입어보기 .wr-pet)은 어느 화면이든 원본 크기 시트로 — 피크닉·친구 방처럼 방 밖에서 쓰는 곳도 (작은 시트를 늘려 그리면 뿌옇게 보임) */
  (() => {
    const up = (n) => {
      if (n.nodeType !== 1) return;
      const l = n.matches && n.matches('.pet-spr.big[data-sheet],.wr-pet .pet-spr[data-sheet]') ? [n] : (n.querySelectorAll ? n.querySelectorAll('.pet-spr.big[data-sheet],.wr-pet .pet-spr[data-sheet]') : []);
      for (const e of l) { const id = e.dataset.sheet; if (id && PET_MANIFEST.pets[id]) PetSheet.loadFull(id, e); }
    };
    try { new MutationObserver((ms) => { for (const m of ms) m.addedNodes.forEach(up); }).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) { /* 무시 */ }
  })();
  const petId = (id0) => (PET_MANIFEST.pets[breedOf(id0)] ? breedOf(id0) : 'maltese');
  const exprOf = (cls) => { const c = ' ' + (cls || '') + ' '; for (const e of PET_EXPR.ids) if (c.includes(' ' + e + ' ')) return e; return c.includes(' sad ') ? 'lonely' : 'normal'; };
  const pct = (n) => (+n).toFixed(3) + '%';
  /* 한 칸을 틀(fx0,fy0,fw,fh: normal 칸 좌표) 안에 놓는 스타일. 표정 칸마다 off만큼 옮김 */
  /* 표정 칸을 보통 그림에 맞추는 값: 이동(x, y)과 배율 s. 표정마다 그림 크기가 조금씩 달라서(1~6%) 표정이 바뀔 때 몸이 커졌다 작아졌다 하지 않게 함 */
  function exprFit(id, e) {
    const m = PET_MANIFEST.pets[id], [dx, dy] = m.off[e] || [0, 0], f = typeof PET_FIT !== 'undefined' && PET_FIT[id], s = (f && f.e && f.e[e]) || 1;
    if (s === 1) return { x: dx, y: dy, s: 1 };
    const px = (m.box[0] + m.box[2]) / 2, py = m.box[3];             // 발 가운데
    return { x: +(s * dx + (1 - s) * px).toFixed(2), y: +(s * dy + (1 - s) * py).toFixed(2), s };
  }
  function sprStyle(id, e, fr) {
    const [fx0, fy0, fw, fh] = fr, t = exprFit(id, e);
    return `left:${pct(-fx0 / fw * 100)};top:${pct(-fy0 / fh * 100)};width:${pct(512 / fw * 100)};height:${pct(512 / fh * 100)};background-position:${PetExpr.pos(e)};transform-origin:0 0;transform:translate(${pct(t.x / 5.12)},${pct(t.y / 5.12)})${t.s !== 1 ? ` scale(${t.s})` : ''}`;
  }
  const frameOf = (id, room) => { const m = PET_MANIFEST.pets[id], b = m.box; return room ? [b[0], b[1], b[2] - b[0], b[3] - b[1]] : [m.ext[0], m.ext[1], m.ext[2] - m.ext[0], b[3] - m.ext[1]]; };
  /* 그림 한 장 (입양 화면 등): dogSVG(품종, 'happy') → happy 칸.
     SVG 틀(viewBox = 어느 표정이든 다 들어가는 범위) 안에 작은 시트를 두고, 안쪽 svg가 한 칸(512×512)만 잘라 보여 줌 */
  function figCell(id, e) { const [c, r] = PET_MANIFEST.layout[e], t = exprFit(id, e); return { x: t.x, y: t.y, w: +(512 * t.s).toFixed(2), vb: `${c * 512} ${r * 512} 512 512` }; }
  function dogSVG(id0, cls = '', style = '', adult = false) {      // 226단계: adult = 남의 펫(명예의 전당)처럼 늘 청년 그림
    const id = petId(id0), e = exprOf(cls), fr = frameOf(id, false), k = figCell(id, e);
    if (!adult && typeof Baby !== 'undefined' && Baby.is(id)) return Baby.svg(id, e, cls, style);      // 197단계: 지금 아기인 펫
    return `<svg class="dog pet-fig ${cls}" data-breed="${id}" data-expr="${e}" viewBox="${fr.join(' ')}" preserveAspectRatio="xMidYMax meet"${style ? ` style="${style}"` : ''} aria-hidden="true"><svg class="pet-cell" x="${k.x}" y="${k.y}" width="${k.w}" height="${k.w}" viewBox="${k.vb}"><image href="${PET_SMALL[id] ? 'data:image/webp;base64,' + PET_SMALL[id] : 'pets/' + id + '.webp'}" width="1536" height="1024"/></svg></svg>`;
  }
  function figExpr(svg, id, e) { if (svg.dataset.baby) { Baby.svgExpr(svg, e); return; } const k = figCell(id, e), c = svg.querySelector('.pet-cell'); if (!c) return; c.setAttribute('x', k.x); c.setAttribute('y', k.y); c.setAttribute('width', k.w); c.setAttribute('height', k.w); c.setAttribute('viewBox', k.vb); svg.dataset.expr = e; }
  /* 작은 전신 그림 (가벼운 CSS 스프라이트): 높이를 정해 주면 너비는 비율대로 */
  function petMini(id0, e = 'normal') {
    PetSheet.ensureCSS();
    const id = petId(id0), fr = frameOf(id, false);
    if (typeof Baby !== 'undefined' && Baby.is(id)) return Baby.mini(id, e);
    return `<span class="pet-mini" style="aspect-ratio:${fr[2]}/${fr[3]}" aria-hidden="true"><span class="pet-spr" data-sheet="${id}" style="${sprStyle(id, e, fr)}"></span></span>`;
  }
  /* 동그란 얼굴 사진: 같은 칸에서 얼굴 둘레만 크게 */
  function dogHead(id0, cls = '') {
    PetSheet.ensureCSS();
    const id = petId(id0), e = exprOf(cls), m = PET_MANIFEST.pets[id], [c, r] = PET_MANIFEST.layout[e];
    if (typeof Baby !== 'undefined' && Baby.is(id)) return Baby.head(id, cls, e);
    let [hx, hy, hr] = m.head;
    if (e === 'lonely') { hx += m.neckL[0] - m.neck[0] - m.off.lonely[0]; hy += m.neckL[1] - m.neck[1] - m.off.lonely[1]; }   // 고개를 숙인 칸
    hr = Math.max(60, Math.min(hr, hx, hy, 512 - hx, 512 - hy));
    const sx = (c * 512 + hx - hr) / (1536 - 2 * hr) * 100, sy = (r * 512 + hy - hr) / (1024 - 2 * hr) * 100;
    return `<span class="pet-head ${cls}" data-sheet="${id}" data-expr="${e}" style="background-size:${pct(153600 / (2 * hr))} ${pct(102400 / (2 * hr))};background-position:${pct(sx)} ${pct(sy)}" aria-hidden="true"></span>`;
  }
  /* 목걸이(강아지·고양이) · 리본(햄스터·토끼): 그림 위에 따로 얹는 장식. normal 칸 좌표, lonely는 따로 */
  function petAccSVG(id, fr) {
    const m = PET_MANIFEST.pets[id], sp = BREEDS[id].sp || 'dog', [fx0, fy0, fw, fh] = fr;
    const one = (n, cls) => {
      const [x, y, w] = n;
      if (sp === 'dog' || sp === 'cat') {
        const t = Math.max(9, w * 0.12), ty = y + w * 0.17 + t * 0.6;
        return `<g class="${cls}"><path d="M${x - w / 2} ${y - w * 0.06} Q${x} ${y + w * 0.36} ${x + w / 2} ${y - w * 0.06}" fill="none" stroke="#2FC09A" stroke-width="${t}" stroke-linecap="round"/><path d="M${x - w / 2} ${y - w * 0.06} Q${x} ${y + w * 0.36} ${x + w / 2} ${y - w * 0.06}" fill="none" stroke="#7FE0C6" stroke-width="${t * 0.28}" stroke-linecap="round" opacity=".7" transform="translate(0 ${-t * 0.18})"/><circle cx="${x}" cy="${ty}" r="${t * 0.95}" fill="#FFC94D" stroke="#E8A72C" stroke-width="${t * 0.22}"/></g>`;
      }
      const k = w / 60;
      return `<g class="${cls}" transform="translate(${x} ${y}) scale(${k})"><path d="M-3 0 L-27 -16 Q-35 0 -27 16 Z" fill="#FF8FB1"/><path d="M3 0 L27 -16 Q35 0 27 16 Z" fill="#FF8FB1"/><path d="M-4 3 L-13 22 L-4 19 Z M4 3 L13 22 L4 19 Z" fill="#F56C97"/><circle r="7.5" fill="#F56C97"/><circle cx="-2" cy="-2" r="2.4" fill="#FFC2D4"/></g>`;
    };
    return `<svg class="pet-acc" viewBox="0 0 512 512" style="left:${pct(-fx0 / fw * 100)};top:${pct(-fy0 / fh * 100)};width:${pct(512 / fw * 100)};height:${pct(512 / fh * 100)}" aria-hidden="true">${one(m.neck, 'acc-n')}${one(m.neckL, 'acc-l')}</svg>`;
  }
