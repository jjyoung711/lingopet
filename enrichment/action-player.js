/* Single pet sprite for LingoPet yard and toy action clips. */
(() => {
  'use strict';
  const root = new URL('.', document.currentScript.src);
  const sessions = new WeakMap(), decoded = new Map();
  let catalog;
  function manifest() {
    if (!catalog) catalog = fetch(new URL('manifest.json', root)).then(response => {
      if (!response.ok) throw Error('Action manifest unavailable');
      return response.json();
    }).catch(error => { catalog = null; throw error; });
    return catalog;
  }
  function bitmap(url) {
    if (!decoded.has(url)) {
      const image = new Image();
      image.src = url;
      decoded.set(url, image.decode().then(() => image).catch(error => { decoded.delete(url); throw error; }));
    }
    return decoded.get(url);
  }
  async function readArt(breed, age) {
    try {
      const data = (await manifest()).pets[breed]?.[age];
      if (!data || !data.cols || !data.rows) return null;
      const url = new URL(data.sheet, root);
      if (url.origin !== root.origin) return null;
      const image = await bitmap(url.href);
      return {...data, breed, age, image};
    } catch { return null; }
  }
  async function prepare(breed, age) {
    let timer;
    const timeout = new Promise(done => { timer = setTimeout(() => done(null), 3500); });
    try { return await Promise.race([readArt(breed, age), timeout]); } finally { clearTimeout(timer); }
  }
  function stop(host) { sessions.get(host)?.(); }
  const point = a => Array.isArray(a) && a.length === 2 && a.every(Number.isFinite);
  function play(host, data, key, opts = {}) {
    const clip = data?.clips?.[key];
    if (!clip?.indices?.length || !host?.isConnected || !data.image ||
        !clip.indices.every(i => Number.isInteger(i) && data.frames[i] && i < data.cols * data.rows)) return Promise.resolve(false);
    stop(host);
    const times = [0], phases = [], ranges = [];
    clip.indices.forEach((_, i) => {
      times.push(times[i] + Math.max(16, Number(clip.ms?.[i]) || 170));
      phases.push(clip.phases?.[i] || 'play');
    });
    for (let first = 0; first < phases.length;) {
      let after = first + 1;
      while (after < phases.length && phases[after] === phases[first]) after++;
      for (let i = first; i < after; i++) ranges[i] = [times[first], times[after]];
      first = after;
    }
    const sprite = document.createElement('span'), marker = document.createElement('i');
    sprite.className = 'lp-action'; sprite.dataset.action = key;
    sprite.setAttribute('aria-hidden','true');
    sprite.style.backgroundImage = 'url("' + data.image.src + '")';
    sprite.style.backgroundSize = data.cols * 100 + '% ' + data.rows * 100 + '%';
    marker.className = 'lp-contact'; sprite.append(marker);
    const wear = (opts.wear || []).map(piece => {
      const img = new Image(); img.className = 'lp-wear'; img.alt = ''; img.draggable = false; sprite.append(img);
      return {...piece, img};
    });
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = times.at(-1);
    let last = -1, raf = 0;
    return new Promise(resolve => {
      let finished = false;
      function finish(ok) {
        if (finished) return;
        finished = true; cancelAnimationFrame(raf);
        sprite.remove(); host.classList.remove('lp-action-active');
        sessions.delete(host); document.removeEventListener('visibilitychange', visibility);
        resolve(ok);
      }
      const cancel = () => finish(false);
      function visibility() { if (document.hidden) cancel(); }
      sessions.set(host, cancel);
      host.append(sprite); host.classList.add('lp-action-active');
      document.addEventListener('visibilitychange', visibility);
      const start = performance.now();
      function tick(now) {
        try {
          if (!host.isConnected || document.hidden || opts.alive && !opts.alive()) { cancel(); return; }
          const t = Math.max(0, Math.min(duration, now - start));
          let i = Math.max(last, 0);
          while (i + 1 < phases.length && times[i+1] <= t) i++;
          const idx = clip.indices[i], frame = data.frames[idx], raw = frame.facing === 'left' ? -1 : 1;
          const nativeFlip = parseFloat(getComputedStyle(host).getPropertyValue('--face')) < 0 ? -1 : 1;
          const desired = opts.fixedFace ? raw : typeof opts.dir === 'function' ? (opts.dir() < 0 ? -1 : 1) : raw;
          const flip = desired * raw * nativeFlip, feet = point(frame.feet) ? frame.feet : [.5,.94];
          const info = {i, frame, phase:phases[i], phaseProgress:(t-ranges[i][0])/(ranges[i][1]-ranges[i][0]),
            progress:t/duration, reduced, dir:desired, sprite,
            anchor:() => { const r = marker.getBoundingClientRect(); return {x:r.left, y:r.top}; }};
          opts.move?.(info);
          const H = (host.clientHeight || 1) * (opts.scale || 1.12), W = H * data.image.naturalWidth / data.cols / (data.image.naturalHeight / data.rows);
          sprite.style.width = W + 'px'; sprite.style.height = H + 'px';
          sprite.style.left = 'calc(50% - ' + W * (flip < 0 ? 1-feet[0] : feet[0]) + 'px)';
          sprite.style.top = 'calc(100% - ' + H * feet[1] + 'px)'; sprite.style.transform = 'scaleX('+flip+')';
          if (i !== last) {
            sprite.style.backgroundPosition = idx % data.cols * 100 / Math.max(1,data.cols-1) + '% ' + Math.floor(idx / data.cols) * 100 / Math.max(1,data.rows-1) + '%';
            sprite.dataset.frame = String(idx); sprite.dataset.phase = phases[i]; sprite.dataset.embedded = String(!!frame.propEmbedded);
            const contact = point(frame.contact) ? frame.contact : feet;
            marker.style.left = contact[0]*100+'%'; marker.style.top = contact[1]*100+'%';
            for (const {meta, slot, img} of wear) {
              const p = frame.wear?.[slot], v = slot === 'head' && meta.v.right ? meta.v.right : meta.v.front;
              img.hidden = !point(p) || !v;
              if (img.hidden) continue;
              const head = frame.wear.head, neck = frame.wear.neck;
              const headWidth = frame.wear.headWidth || (point(head) && point(neck) ? Math.max(.17, Math.min(.70, Math.hypot(head[0]-neck[0],head[1]-neck[1])*1.03)) : .35);
              const w = headWidth * meta.k, h = w * v.ah / v.aw, mirror = raw < 0 && !!meta.v.right;
              const ax = mirror ? 1-v.px : v.px;
              img.src = new URL(v.img,document.baseURI).href;
              img.style.width = w*100+'%'; img.style.height = h*100+'%';
              const sideClip = meta.anchor === 'sideFur';
              const x = p[0] + (sideClip ? raw*headWidth*.18 : 0);
              const y = p[1] + (sideClip ? headWidth*.16 : 0);
              img.style.left = (x-ax*w)*100+'%'; img.style.top = (y-v.py*h)*100+'%';
              img.style.transform = mirror ? 'scaleX(-1)' : '';
            }
          }
          opts.onTick?.(info);
          if (i !== last && clip.cues?.[i]) opts.onCue?.(clip.cues[i], info);
          last = i;
          if (t >= duration) finish(true); else raf = requestAnimationFrame(tick);
        } catch (error) { console.error('LingoPet action', key, error); finish(false); }
      }
      tick(start);
    });
  }
  const css = document.createElement('style');
  css.textContent = '.lp-action-active > .pet-body,.lp-action-active > .pet-play{visibility:hidden!important}.lp-action{position:absolute;display:block;pointer-events:none;background-repeat:no-repeat}.lp-action>.lp-contact,.lp-action>.lp-wear{position:absolute;pointer-events:none}.lp-contact{width:0;height:0}.lp-wear[hidden]{display:none}';
  document.head.append(css);
  window.LingoPetActions = {prepare,play,stop};
})();
