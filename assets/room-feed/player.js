/* Play the drawn food and drink cells in the existing room sprite's coordinate system. */
(() => {
  'use strict';
  const assetRoot = new URL('.', document.currentScript.src);
  const atlases = new Map();
  let manifestRequest;

  function manifest() {
    if (!manifestRequest) {
      manifestRequest = fetch(new URL('frames.json', assetRoot)).then(response => {
        if (!response.ok) throw new Error('Feeding poses could not be loaded');
        return response.json();
      }).catch(error => { manifestRequest = null; throw error; });
    }
    return manifestRequest;
  }

  function atlas(path) {
    if (atlases.has(path)) return atlases.get(path);
    const image = new Image();
    image.src = new URL(path, location.href).href;
    const load = image.decode().then(() => image).catch(error => {
      atlases.delete(path);
      throw error;
    });
    // Limit decoded bitmap retention, especially for the iPad's standalone PWA.
    if (atlases.size >= 2) atlases.delete(atlases.keys().next().value);
    atlases.set(path, load);
    return load;
  }

  let nativeRequest;
  function nativeManifest() {
    return nativeRequest ||= fetch(new URL('../trial/gpt-art/feed-native.json', assetRoot))
      .then(r => r.ok ? r.json() : {}).catch(() => ({}));
  }
  async function prepare(breed, age, kind) {
    const data = await manifest();
    // Trial (maltese): poses built from one body + one head + one tongue (assets/trial/maltese-feed.json)
    const trial = window.LPTrial?.feedDef ? await window.LPTrial.feedDef(breed, age, kind) : null;
    const definition = trial || data.actions?.[`${breed}@${age}`]?.[kind];
    if (!definition || definition.frames.length < 6) throw new Error('Feeding frame sequence is incomplete');
    const native = (await nativeManifest())?.[`${breed}@${age}`]?.[kind];
    if (native?.frames?.length >= 6) for (let tries = 0; tries < 2; tries++) {      // 그림을 못 받으면 한 번 더 (옛 예비 그림은 용량 때문에 뺌)
      try {
        const paths = [...new Set(native.frames.map(f => f.native?.src).filter(Boolean))];
        const images = new Map(await Promise.all(paths.map(async path => {
          const img = new Image(); img.src = new URL(path, location.href).href; await img.decode();
          if (!img.naturalWidth || !img.naturalHeight) throw new Error('Missing full cel');
          return [path,img];
        })));
        return {...definition,...native, hold:native.hold || null, jaw:null, gptNative:true, images,
          image:images.values().next().value, size:images.values().next().value.naturalWidth, grid:[1,1], padding:0, breed,age,kind};
      } catch (e) { console.warn('Full feeding cel unavailable',breed,age,kind); }
    }
    const {size, sequence} = data, grid = definition.grid || data.grid;
    const padding = definition.padding ?? data.padding ?? 0;
    const image = await atlas(definition.src);
    if (image.naturalWidth !== grid[0] * size || image.naturalHeight !== grid[1] * size) {
      throw new Error('Feeding atlas dimensions do not match the frame grid');
    }
    return {...definition, sequence: definition.sequence ?? sequence, size, grid, padding, image, breed, age, kind};
  }

  function mountNative(sprite, art) {
    window.LPTrial?.stopTurnPose?.();
    const appearance = getComputedStyle(sprite), layer = document.createElement('span');
    layer.className = 'lp-feed-actor lp-gpt-feed';
    layer.setAttribute('aria-hidden','true');
    layer.setAttribute('data-outfit-off','');
    for (const k of ['width','height','left','top','transform','transformOrigin','filter']) layer.style[k] = sprite.style[k] || appearance[k];
    const before = sprite.style.visibility, known = new Map();
    for (const frame of art.frames) {
      const n = frame.native;
      if (!n || known.has(n.src)) continue;
      const img = art.images.get(n.src).cloneNode();
      img.alt = ''; img.draggable = false;
      Object.assign(img.style,{position:'absolute',left:(n.x*100)+'%',top:(n.y*100)+'%',width:(n.size*100)+'%',height:(n.size*100)+'%',transform:n.mirror?'scaleX(-1)':'none',pointerEvents:'none',visibility:'hidden'});
      layer.append(img); known.set(n.src,img);
    }
    sprite.after(layer);
    let live = true, wanted = 0, painted = false;
    layer.style.opacity = '0.004';
    for (const img of known.values()) img.style.visibility = 'visible';
    function paint() {
      if (!live || !painted) return;
      const src = art.frames[wanted]?.native?.src;
      for (const [path,img] of known) img.style.visibility = path === src ? 'visible' : 'hidden';
      sprite.style.visibility = src ? 'hidden' : before;
      layer.dataset.frame = String(wanted);
    }
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!live) return;
      painted = true; layer.style.opacity = ''; paint();
    }));
    return {layer,show(index) {
      if (!art.frames[index]) throw new Error('Invalid native food/drink pose');
      wanted=index; paint(); return art.frames[index];
    }, remove() {
      live=false; layer.remove(); sprite.style.visibility=before; window.LPTrial?.rewarm?.();
    }};
  }
  function mount(sprite, art) {
    if (art.gptNative) return mountNative(sprite,art);
    if (art.kind) window.LPTrial?.stopTurnPose?.();       // trial: end a running turn pose before the meal poses start
    const layer = document.createElement('span');
    layer.className = 'lp-feed-actor';
    layer.setAttribute('aria-hidden', 'true');
    layer.setAttribute('data-outfit-off', '');
    const appearance = getComputedStyle(sprite);
    for (const key of ['transform', 'transformOrigin']) {
      layer.style[key] = sprite.style[key] || appearance[key];
    }
    const fill = 1 - 2 * art.padding;
    const width = parseFloat(appearance.width) / fill, height = parseFloat(appearance.height) / fill;
    layer.style.width = width + 'px';
    layer.style.height = height + 'px';
    layer.style.left = parseFloat(appearance.left) - art.padding * width + 'px';
    layer.style.top = parseFloat(appearance.top) - art.padding * height + 'px';
    if (appearance.filter !== 'none') layer.style.filter = appearance.filter;
    const [columns, rows] = art.grid;
    layer.style.backgroundImage = `url("${art.image.src}")`;
    layer.style.backgroundSize = `${columns * 100}% ${rows * 100}%`;
    layer.hidden = true;
    sprite.after(layer);
    const previous = sprite.style.visibility;
    // trial round-05: a new layer can take a few frames before its background is painted. Hiding the live cel
    // at once made the pet vanish (only the accessories showed). Paint the layer once nearly invisible first;
    // until then the live cel stays and the pose waits (<= 2 frames).
    let painted = !(window.LPTrial && (!art.kind || window.LPTrial.on?.(art.breed) || /\/trial\//.test(art.src || ''))), want = 0;      // rollout: any trial pose sheet is pre-painted
    if (!painted) {
      layer.hidden = false; layer.style.opacity = '0.004';
      requestAnimationFrame(() => requestAnimationFrame(() => {
        painted = true; layer.style.opacity = '';
        if (!layer.isConnected) return;
        layer.hidden = want === 0; sprite.style.visibility = want === 0 ? previous : 'hidden';
      }));
    }
    // one-row / one-column sheets (trial turn sheet is 3x1): avoid 0/0 = NaN, which made the browser ignore the position
    const pos = (index) => `${columns > 1 ? (index % columns) * 100 / (columns - 1) : 0}% ${rows > 1 ? Math.floor(index / columns) * 100 / (rows - 1) : 0}%`;
    // Trial (maltese): blend each pose into the next instead of a hard cut.
    const fade = window.LPTrial ? window.LPTrial.feedFade(art.breed) : 0;
    const back = fade ? layer.cloneNode(false) : null;     // second layer: the pose we are leaving
    if (back) { back.style.pointerEvents = 'none'; layer.before(back); }
    let shown = 0, fadeAnim = null;
    // trial round-06 (Dot): chewing moves the lower jaw on its own. A copy of the pose, cut to the muzzle below the
    // nose, slides down while chewing (chew_down / tongue_out) and back up (chew_up), so bite and chew read apart.
    const jaw = art.jaw ? layer.cloneNode(false) : null;
    if (jaw) { jaw.className = 'lp-feed-actor lp-feed-jaw'; jaw.style.pointerEvents = 'none'; jaw.hidden = true; layer.after(jaw); }
    const JAW = { chew_down: 2.2, tongue_out: 1.4, chew_up: 0 };
    function jawShow(index, frame) {
      if (!jaw) return;
      const d = JAW[frame.name];
      if (d === undefined || layer.hidden) { jaw.hidden = true; return; }
      const p = art.padding, fx = p + frame.mouth[0] * (1 - 2 * p), fy = p + frame.mouth[1] * (1 - 2 * p);
      jaw.style.backgroundPosition = pos(index);
      jaw.style.clipPath = `ellipse(5.5% 3.6% at ${(fx * 100).toFixed(2)}% ${(fy * 100 + 1.6).toFixed(2)}%)`;
      jaw.style.translate = `0 ${d}%`; jaw.hidden = false;
    }

    function show(index) {
      const frame = art.frames[index];
      if (!frame) throw new Error('Invalid food or drink pose');
      layer.dataset.frame = String(index);
      // Blend only when the head barely moves (mouth shift < 3% of the cell); a big head move would show
      // two translucent faces for a moment, so those keep the original hard cut.
      const ma = art.frames[shown] && art.frames[shown].mouth, mb = frame.mouth;
      const small = ma && mb && Math.hypot(ma[0] - mb[0], ma[1] - mb[1]) < 0.03;
      if (fade && !small) { fadeAnim?.finish(); if (back) back.hidden = true; shown = index; }
      if (fade && small) {
        fadeAnim?.finish();
        const from = shown; shown = index;
        if (index === 0) {                                  // back to the live idle cel: it sits under, the last pose fades off
          sprite.style.visibility = previous;
          back.style.backgroundPosition = pos(from); back.hidden = from === 0; layer.hidden = true;
          fadeAnim = back.animate([{opacity: 1}, {opacity: 0}], {duration: fade});
          fadeAnim.finished.then(() => { back.hidden = true; }, () => {});
          return frame;
        }
        // new pose on top fades in over the old one (old stays opaque underneath: no see-through fur)
        if (from === 0) { back.hidden = true; } else { back.style.backgroundPosition = pos(from); back.hidden = false; }
        layer.style.backgroundPosition = pos(index); layer.hidden = false;
        fadeAnim = layer.animate([{opacity: 0}, {opacity: 1}], {duration: fade});
        fadeAnim.finished.then(() => { if (shown === index) { back.hidden = true; sprite.style.visibility = 'hidden'; } }, () => {});
        return frame;
      }
      // Using the live idle cel at both ends preserves even wardrobe and wet-fur filters.
      want = index;
      if (!painted) { layer.style.backgroundPosition = pos(index); return frame; }      // trial: the swap happens once the layer has painted
      layer.hidden = index === 0;
      sprite.style.visibility = index === 0 ? previous : 'hidden';
      layer.style.backgroundPosition = pos(index);
      jawShow(index, frame);
      return frame;
    }

    function remove() {
      fadeAnim?.cancel();
      sprite.style.visibility = previous;
      layer.remove();
      back?.remove();
      jaw?.remove();
      if (window.LPTrial && (!art.kind || window.LPTrial.on?.(art.breed) || /\/trial\//.test(art.src || ''))) window.LPTrial.rewarm?.();      // trial round-05: the clip sheet back in memory before the next blink
    }

    return {show, remove, layer};
  }

  window.LingoPetFeedingFrames = {prepare, mount};
})();
