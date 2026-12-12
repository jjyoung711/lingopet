  /* 300단계(패치 I): 쓰다듬기·톡 누르기 = 지금 보이는 그림의 몸 윤곽(떨어진 장식·빈 공간 제외) — 모든 동물·아기/청년·좌우 반전·표정 칸 */
  // Use a decoded full-resolution room pose only while the matching pet is undressed.
  // The wardrobe reads the original inline atlas URL, and still owns all dressed frames.
  const ROOM_HD_IDLE = {
    capybara: 'capybara-b', 'capybara@y': 'capybara-y',
    panda: 'panda-b', 'panda@y': 'panda-y',
    red_panda: 'red_panda-b', 'red_panda@y': 'red_panda-y',
    white_poodle: 'white_poodle-b', 'white_poodle@y': 'white_poodle-y',
  };
  function mountRoomIdleHD(sprite, key, isPlain) {
    if (!key) return () => {};
    const id = ROOM_HD_IDLE[key];
    const path = 'assets/room-idle-hd/' + (id ? id + '.png' : key + '-b.webp');
    let active = true, ready = false, pending = false;
    function update() {
      if (!active || !sprite.isConnected) return;
      const plain = isPlain();
      sprite.toggleAttribute('data-room-hd', plain && ready);
      if (!plain || ready || pending) return;
      pending = true;
      const picture = new Image();
      const failed = () => { pending = false; };
      const loaded = () => {
        pending = false;
        if (!active || !sprite.isConnected || picture.naturalWidth !== 512 || picture.naturalHeight !== 512) return;
        ready = true;
        sprite.style.setProperty('--lp-room-idle-image', 'url("' + path + '")');
        update();
      };
      if (picture.decode) {
        picture.src = path;
        picture.decode().then(loaded, failed);
      } else {
        picture.onload = loaded; picture.onerror = failed;
        picture.src = path;
      }
    }
    const off = Pet.on(update);
    update();
    return () => {
      active = false;
      off();
      sprite.removeAttribute('data-room-hd');
      sprite.style.removeProperty('--lp-room-idle-image');
    };
  }
  function petSpriteCell(sp, cs = getComputedStyle(sp)) {
    const m = /url\(["']?(.*?)["']?\)\s*$/.exec(cs.backgroundImage);
    if (!m) return null;
    const bs = cs.backgroundSize.split(' ').map(parseFloat), bp = cs.backgroundPosition.split(' ').map(parseFloat);
    const cols = Math.max(1, Math.round((bs[0] || 100) / 100)), rows = Math.max(1, Math.round((bs[1] || bs[0] || 100) / 100));
    const col = Math.round((bp[0] || 0) / 100 * (cols - 1)), row = Math.round((bp[1] || 0) / 100 * (rows - 1));
    const src = m[1];
    return { src, cols, rows, col, row, key: src.length + ':' + src.slice(-120) + '|' + cols + 'x' + rows + '@' + col + ',' + row };
  }

  /* Hit-test the displayed art for all breeds and ages, including poses and mirrored sprites. */
  const PetTouch = (() => {
    const sources = new WeakMap(), markers = new WeakMap();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    function silhouette(rgba, width, height) {
      const length = width * height, groups = new Uint32Array(length), queue = new Uint32Array(length);
      let largest = 0, body = 0;
      // Keep the connected animal, without detached marks such as sleep letters or sparkles.
      for (let i = 0; i < length; i++) {
        if (groups[i] || rgba[i * 4 + 3] < 64) continue;
        const group = i + 1;
        let read = 0, size = 0;
        const add = pixel => {
          if (groups[pixel] || rgba[pixel * 4 + 3] < 64) return;
          groups[pixel] = group;
          queue[size++] = pixel;
        };
        add(i);
        while (read < size) {
          const pixel = queue[read++], x = pixel % width;
          if (x > 0) add(pixel - 1);
          if (x < width - 1) add(pixel + 1);
          if (pixel >= width) add(pixel - width);
          if (pixel < length - width) add(pixel + width);
        }
        if (size > largest) { largest = size; body = group; }
      }
      const mask = new Uint8Array(length);
      if (body) for (let i = 0; i < length; i++) mask[i] = Number(groups[i] === body);
      return mask;
    }

    function frame(el, src, x, y, w, h) {
      let saved = sources.get(el);
      if (!saved || saved.src !== src) {
        const image = new Image();
        image.src = src;
        saved = { src, image, masks: new Map() };
        sources.set(el, saved);
      }
      const { image, masks } = saved;
      if (!image.complete || !image.naturalWidth || !ctx) return null;
      const left = Math.round(x * image.naturalWidth), top = Math.round(y * image.naturalHeight);
      const width = Math.round((x + w) * image.naturalWidth) - left, height = Math.round((y + h) * image.naturalHeight) - top;
      if (width < 1 || height < 1) return null;
      const key = [left, top, width, height].join(',');
      if (!masks.has(key)) {
        if (masks.size >= 24) masks.delete(masks.keys().next().value);
        try {
          canvas.width = width;
          canvas.height = height;
          ctx.drawImage(image, left, top, width, height, 0, 0, width, height);
          masks.set(key, silhouette(ctx.getImageData(0, 0, width, height).data, width, height));
        } catch (err) { masks.set(key, null); }
      }
      const mask = masks.get(key);
      if (!mask) return null;
      return (u, v) => u >= 0 && v >= 0 && u < 1 && v < 1 && mask[Math.floor(v * height) * width + Math.floor(u * width)] === 1;
    }

    function cssHit(sp, cs) {
      const c = petSpriteCell(sp, cs);
      if (!c) return null;
      const solid = frame(sp, c.src, c.col / c.cols, c.row / c.rows, 1 / c.cols, 1 / c.rows);
      if (!solid) return null;
      if (!markers.has(sp)) {
        // These three corners follow the same transforms as the painted sprite.
        const corners = [[0, 0], [100, 0], [0, 100]].map(([x, y]) => {
          const node = document.createElement('span');
          Object.assign(node.style, { position: 'absolute', left: x + '%', top: y + '%', width: '0', height: '0', pointerEvents: 'none' });
          node.setAttribute('aria-hidden', 'true');
          return node;
        });
        sp.append(...corners);
        markers.set(sp, corners);
      }
      const [origin, right, bottom] = markers.get(sp).map(el => el.getBoundingClientRect());
      const ax = right.x - origin.x, ay = right.y - origin.y, bx = bottom.x - origin.x, by = bottom.y - origin.y;
      const determinant = ax * by - ay * bx;
      if (Math.abs(determinant) < 1e-4) return null;
      return (x, y) => {
        const dx = x - origin.x, dy = y - origin.y;
        return solid((dx * by - dy * bx) / determinant, (ax * dy - ay * dx) / determinant);
      };
    }

    function svgHit(svg) {
      const cell = svg.querySelector('.pet-cell'), img = cell?.querySelector('image');
      const src = img?.href.baseVal;
      if (!src) return null;
      const rect = cell.viewBox.baseVal, w = img.width.baseVal.value, h = img.height.baseVal.value;
      if (!(rect.width && rect.height && w && h)) return null;
      const solid = frame(svg, src, rect.x / w, rect.y / h, rect.width / w, rect.height / h);
      const matrix = cell.getScreenCTM();
      if (!solid || !matrix) return null;
      const inv = matrix.inverse(), bounds = svg.getBoundingClientRect();
      return (x, y) => x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom &&
        solid((inv.a * x + inv.c * y + inv.e - rect.x) / rect.width, (inv.b * x + inv.d * y + inv.f - rect.y) / rect.height);
    }

    function hit(visual) {
      if (!visual?.isConnected) return null;
      const cs = getComputedStyle(visual);
      if (cs.display === 'none' || cs.visibility !== 'visible' || Number(cs.opacity) === 0) return null;
      return visual instanceof SVGSVGElement ? svgHit(visual) : cssHit(visual, cs);
    }
    function path(hit, x0, y0, x1, y1) {
      const dx = x1 - x0, dy = y1 - y0, steps = Math.ceil(Math.hypot(dx, dy) / 2);
      for (let i = 0; i < steps; i++) if (!hit(x0 + dx * i / steps, y0 + dy * i / steps)) return false;
      return true;
    }
    const visualOf = root => root.querySelector('.pet-spr, svg.pet-fig');
    return { hit, path, visualOf };
  })();
  window.__petTouch = PetTouch;      // 확인용

  /* ═════════ 299단계: 펫 들어 올려 옮기기 (집·마당) — assets/pet-pickup/pickup.js(window.LingoPetPickup)를 지금 화면의 펫에 붙임 ═════════
     · 펫을 0.29초 제자리에서 꾹 → 손이 몸 아래로 들어가 들어 올림 → 끌어서 놓으면 그 자리 (아기 = 쪽쪽이·기저귀 시트, 청년 = 성인 시트)
     · 들기 전에 손가락이 움직이면 들기는 취소되고 원래 동작(쓰다듬기·톡 누르기·깨우기)이 그대로 이어짐
     · 손에 든 동안에는 원래 펫의 안쪽 그림(.rm-flip)만 숨김 → 놓으면 원래 펫(액세서리·터치 자리 포함)이 새 자리에서 다시 보임
     · 위치 맞춤: 지금 보이는 표정 칸을 작은 캔버스에 그려 실제 그림 외곽을 잼 → 손에 든 그림의 크기·발 자리를 원래 펫과 맞춤
     · 장면은 자기 좌표(펫 상자 가운데 x · 상자 바닥 y, 무대 px)로만 말함: clampNative(바닥 범위) · place(놓기 + 저장) · depth(앞뒤 순서) */
  const PetPickup = (() => {
    const BBOX = new Map(), IMGS = new Map(), LAST = new WeakMap();
    const imOf = (src) => { if (!IMGS.has(src)) { const im = new Image(); im.src = src; IMGS.set(src, im.decode().then(() => im).catch((e) => { IMGS.delete(src); throw e; })); } return IMGS.get(src); };
    async function boxOf(c) {      // 그 칸의 알파 외곽 [x, y, w, h] (칸 비율)
      if (BBOX.has(c.key)) return BBOX.get(c.key);
      const im = await imOf(c.src), cw = im.naturalWidth / c.cols, ch = im.naturalHeight / c.rows, N = 160, cv = document.createElement('canvas'); cv.width = cv.height = N;
      const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, c.col * cw, c.row * ch, cw, ch, 0, 0, N, N);
      const d = g.getImageData(0, 0, N, N).data; let x0 = N, y0 = N, x1 = -1, y1 = -1;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const bb = x1 < 0 ? null : [x0 / N, y0 / N, (x1 - x0 + 1) / N, (y1 - y0 + 1) / N]; BBOX.set(c.key, bb); return bb;
    }
    function bbNow(handle) {      // 지금 칸의 외곽 (아직 안 쟀으면 재기 시작하고 바로 전에 잰 값)
      const sp = handle.querySelector('.pet-spr'), c = sp && petSpriteCell(sp);
      if (c) { const bb = BBOX.get(c.key); if (bb) { LAST.set(handle, bb); return bb; } if (!BBOX.has(c.key)) boxOf(c).catch(() => BBOX.set(c.key, null)); }
      return LAST.get(handle) || [0.12, 0.1, 0.76, 0.86];
    }
    /* 원래 펫 → 들기 그림 좌표: 발 자리(무대 비율) · 상자와 발 사이 (dx, dy px — 놓은 뒤 오른쪽을 보는 상자) · 들기 그림 키 */
    function geom(stage, handle, actor) {
      const s = stage.getBoundingClientRect(), r = handle.getBoundingClientRect(), sp = handle.querySelector('.pet-spr'), c = sp ? sp.getBoundingClientRect() : r, bb = bbNow(handle);
      const flip = parseFloat(getComputedStyle(handle).getPropertyValue('--face')) < 0, elC = r.left + r.width / 2;
      const k = c.left + c.width / 2 - elC, offU = (flip ? -k : k) + (bb[0] + bb[2] / 2 - 0.5) * c.width;      // 그림 가운데 (오른쪽을 볼 때, 상자 가운데 기준)
      const fr = actor.frames, w = bb[2] * c.width, hh = Math.max(8, bb[3] * c.height), fi = fr.idle.feet[0];
      const gx = elC + (flip ? -offU : offU) + (fi - 0.5) * w, gy = c.top + c.height * (bb[1] + bb[3]);
      const hIdle = Math.sqrt(Math.max(64, w * hh) * fr.idle.rect[3] / fr.idle.rect[2]);      // 크기: 방 그림(앉은 자세가 많음)과 같은 넓이 — 키로 맞추면 선 자세가 너무 커 보임
      return { x: (gx - s.left) / (s.width || 1), y: (gy - s.top) / (s.height || 1), dx: -(offU + (fi - 0.5) * w), dy: r.bottom - gy, h: hIdle * fr.brace.rect[3] / fr.idle.rect[3], W: s.width || 1, H: s.height || 1 };
    }
    function age() { try { return typeof Baby !== 'undefined' && Baby.stage && Baby.stage() === 'baby' ? 'baby' : 'young'; } catch (e) { return 'young'; } }
    function mount(o) {
      const API = window.LingoPetPickup; let ctl = null, dead = false, G = null, actor = null;
      const ok = () => !dead && (!o.alive || o.alive());
      const ret = { destroy() { dead = true; if (ctl) { try { ctl.destroy(); } catch (e) { /* 무시 */ } ctl = null; } }, cancel() { if (ctl) ctl.cancel(); }, get busy() { return !!(ctl && ctl.busy); }, get ready() { return !!ctl; } };
      if (!API || !o.stage || !o.handle || !o.visual) return ret;
      bbNow(o.handle);      // 표정 칸 외곽을 미리 재 둠
      const toNative = (p) => ({ x: p.x * G.W + G.dx, y: p.y * G.H + G.dy });
      API.load(o.breed, age()).then((a) => {
        if (!ok()) return; actor = a;
        ctl = API.mountOverlay({
          stage: o.stage, handle: o.handle, visual: o.visual, actor,
          getPosition: () => { const g = G || geom(o.stage, o.handle, actor); return { x: g.x, y: g.y }; },
          getPetHeight: () => (G || geom(o.stage, o.handle, actor)).h,
          canStart: () => ok() && !!o.canStart(),
          freeze: () => { try { o.freeze(); } catch (e) { console.warn('pickup freeze', e); } G = geom(o.stage, o.handle, actor); },
          constrain: (p) => { if (!G) G = geom(o.stage, o.handle, actor); const c = o.clampNative(toNative(p), G); return { x: (c.x - G.dx) / G.W, y: (c.y - G.dy) / G.H }; },
          depth: (g) => (G && o.depth ? o.depth(g.y * G.H + G.dy) : 4),
          onPlace: (p) => { if (!G) return; o.place(toNative(p)); },
          resume: (placed) => { G = null; if (o.resume) o.resume(placed); },
          onState: (s) => {
            try {
              if (s === 'lift') { if (navigator.vibrate) navigator.vibrate(12); if (Sound.lift) Sound.lift(); else Sound.tap(); }
              else if (s === 'placed') { if (Sound.bounce) Sound.bounce(0.45); else Sound.tap(); }
            } catch (e) { /* 무시 */ }
          },
        });
        if (o.after) o.after(o.stage.lastElementChild);      // 손·펫을 그리는 캔버스 (장면이 놓을 층을 정함)
      }).catch((e) => console.warn('pickup', e));
      return ret;
    }
    const api = { mount, geom, bbNow, age }; window.__pick = api;      // 확인용
    return api;
  })();
