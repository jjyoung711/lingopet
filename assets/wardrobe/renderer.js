/* LingoPet — draw a pet's equipped outfit on its existing animation sheet. */
(function () {
  'use strict';

  const script = document.currentScript;
  const folder = script && script.src ? new URL('./', script.src) : new URL('assets/wardrobe/', document.baseURI);
  const appRoot = new URL('../../', folder);
  const entries = new Map();
  const outfits = new Map();
  const idleLimit = 12;
  const memoryBudget = 48 * 1024 * 1024;
  let index;
  let themes;
  let loading;
  let retryAt = 0;
  let queue = Promise.resolve();

  async function json(name) {
    const response = await fetch(new URL(name, folder));
    if (!response.ok) throw new Error('Outfit asset unavailable: ' + name);
    return response.json();
  }

  function ready() {
    if (index && themes) return Promise.resolve(true);
    if (loading) return loading;
    if (Date.now() < retryAt) return Promise.resolve(false);
    loading = Promise.all([json('fit.json'), json('catalog.json')]).then(([fit, catalog]) => {
      if (!fit.sheets || !Array.isArray(catalog.themes)) throw new Error('Invalid wardrobe files');
      index = fit.sheets;
      themes = new Map(catalog.themes.map(theme => [theme.id, theme]));
      return true;
    }).catch(() => {
      // A temporary fetch failure may clear after the app reconnects.
      retryAt = Date.now() + 1500;
      return false;
    }).finally(() => { loading = null; });
    return loading;
  }

  function keyOf(source, options) {
    const value = options && options.key || source;
    if (typeof value !== 'string' || !value || value.startsWith('data:') || value.startsWith('blob:')) return '';
    if (index && Object.hasOwn(index, value)) return value;
    try {
      const file = new URL(value, document.baseURI);
      if (file.origin !== appRoot.origin || !file.pathname.startsWith(appRoot.pathname)) return '';
      return decodeURIComponent(file.pathname.slice(appRoot.pathname.length));
    } catch {
      return '';
    }
  }

  function has(source, options) {
    const key = keyOf(source, options);
    return Boolean(index && key && Object.hasOwn(index, key));
  }

  function openImage(url) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Outfit image failed to load'));
      image.src = url;
    });
  }

  // Ignore transparent packing margins when the calibrated landmarks stretch a vest.
  async function loadOutfit(path) {
    const image = await openImage(new URL(path, folder).href);
    const canvas = document.createElement('canvas');
    const w = canvas.width = image.naturalWidth, h = canvas.height = image.naturalHeight;
    const ctx = canvas.getContext('2d', {willReadFrequently: true});
    ctx.drawImage(image, 0, 0);
    const rgba = ctx.getImageData(0, 0, w, h).data;
    let left = w, top = h, right = -1, bottom = -1;
    for (let y = 0; y < h; y++) {
      for (let x = 0, a = y * w * 4 + 3; x < w; x++, a += 4) {
        if (rgba[a] < 16) continue;
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
    }
    canvas.width = canvas.height = 1;
    if (right < left) throw new Error('Empty outfit artwork');
    left = Math.max(0, left - 1); top = Math.max(0, top - 1);
    right = Math.min(w - 1, right + 1); bottom = Math.min(h - 1, bottom + 1);
    return {image, crop: [left, top, right - left + 1, bottom - top + 1]};
  }

  function outfit(path) {
    if (outfits.has(path)) return outfits.get(path);
    const item = loadOutfit(path).catch(err => {
      outfits.delete(path);
      throw err;
    });
    outfits.set(path, item);
    // Each completed composite has its own immutable pixels. It does not retain these textures.
    if (outfits.size > 10) outfits.delete(outfits.keys().next().value);
    return item;
  }

  function trace(ctx, poly, w, h) {
    if (!Array.isArray(poly) || poly.length < 6) return false;
    ctx.moveTo(poly[0] * w, poly[1] * h);
    for (let i = 2; i + 1 < poly.length; i += 2) ctx.lineTo(poly[i] * w, poly[i + 1] * h);
    ctx.closePath();
    return true;
  }

  function dressFrame(ctx, rect, fit, art, scaleX, scaleY) {
    const [cx, cy, width, height, degrees, outline, , holes] = fit;
    if (!outline || width <= 0 || height <= 0 || !rect || rect[2] <= 0 || rect[3] <= 0) return;
    const fw = rect[2] * scaleX, fh = rect[3] * scaleY;
    const ux = fw / 1000, uy = fh / 1000;
    ctx.save();
    ctx.translate(rect[0] * scaleX, rect[1] * scaleY);
    ctx.beginPath();
    ctx.rect(0, 0, fw, fh);
    ctx.clip();
    ctx.beginPath();
    if (!trace(ctx, outline, ux, uy)) { ctx.restore(); return; }
    ctx.clip();
    if (holes && holes.length) {
      // Subtract each contour separately so overlapping props/paws stay excluded.
      for (const hole of holes) {
        ctx.beginPath();
        ctx.rect(0, 0, fw, fh);
        if (trace(ctx, hole, ux, uy)) ctx.clip('evenodd');
      }
    }
    ctx.translate(cx * ux, cy * uy);
    ctx.rotate(degrees * Math.PI / 180);
    const dw = width * ux, dh = height * uy;
    ctx.drawImage(art.image, ...art.crop, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  }

  async function composite(source, sheet, theme) {
    const used = new Set(sheet.frames.filter(Boolean).map(frame => frame[6] || 'front'));
    const textures = new Map(await Promise.all(Array.from(used, async view => {
      // Side and dorsal poses use the actual fitted torso contour as the fabric edge.
      const path = view === 'back' && theme.backWrap ? theme.backWrap : (theme[view] || theme.front);
      return [view, await outfit(path)];
    })));
    const base = await openImage(source);
    const w = base.naturalWidth, h = base.naturalHeight;
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    try {
      const ctx = canvas.getContext('2d');
      ctx.drawImage(base, 0, 0);
      // Source-atop keeps the source sprite's alpha, including its antialiased edges.
      ctx.globalCompositeOperation = 'source-atop';
      const sx = w / sheet.size[0], sy = h / sheet.size[1];
      const bowl = sheet.bowl && bowlLayer(base, sheet.bowl);
      try {
        for (let i = 0; i < sheet.frames.length; i++) {
          const fit = sheet.frames[i];
          if (!fit) continue;
          const texture = textures.get(fit[6] || 'front');
          if (i && bowl) {
            bowl.draw(ctx, sheet.rects[i], fit, texture, sheet.bowl.frames[i].headMatrix);
          } else {
            dressFrame(ctx, sheet.rects[i], fit, texture, sx, sy);
          }
        }
      } finally {
        bowl?.release();
      }
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('Outfit composite unavailable');
      return {url: URL.createObjectURL(blob), weight: w * h * 4 + blob.size};
    } finally {
      canvas.width = canvas.height = 1;
    }
  }

  function unpin(entry) {
    entry.refs = Math.max(0, entry.refs - 1);
    entry.lastUse = performance.now();
    trim(false);
  }

  function trim(force) {
    const idle = [];
    let total = 0;
    for (const [key, entry] of entries) {
      total += entry.weight;
      if (!entry.refs && entry.url) idle.push([key, entry]);
    }
    idle.sort((a, b) => a[1].lastUse - b[1].lastUse);
    for (let i = 0; i < idle.length; i++) {
      if (!force && total <= memoryBudget && idle.length - i <= idleLimit) break;
      const [key, entry] = idle[i];
      URL.revokeObjectURL(entry.url);
      entries.delete(key);
      total -= entry.weight;
    }
  }

  const noop = () => {};

  /**
   * Acquire a source-geometry preserving sheet. Call release() once the URL leaves the DOM/canvas.
   * opts.key maps an inline data URI or blob to its logical relative asset path.
   * opts.signal can cancel queued work for an abandoned/changed visual.
   */
  async function acquire(source, themeId, opts = {}) {
    const original = {url: source, release: noop};
    if (!source || !themeId || opts.signal?.aborted || !await ready()) return original;
    const path = keyOf(source, opts);
    const theme = themes.get(themeId);
    const sheet = has(path) ? index[path] : null;
    if (!theme || !sheet?.frames?.some(Boolean) || opts.signal?.aborted) return original;
    // Embedded low-resolution versions can share the full-size atlas key.
    return acquireSheet(source, themeId + '\n' + path + '\n' + source, sheet, theme, opts, original);
  }

  async function acquireSheet(source, key, sheet, theme, opts, original) {
    let entry = entries.get(key);
    if (!entry) {
      entry = {refs: 0, url: '', weight: 0, lastUse: performance.now()};
      entries.set(key, entry);
      // One large canvas at a time keeps peak memory bounded on phones. Coalesce duplicate requests.
      entry.promise = queue.then(async () => {
        if (!entry.refs) { entries.delete(key); return; }
        const result = await composite(source, sheet, theme);
        Object.assign(entry, result);
      }).catch(() => { entries.delete(key); }).finally(() => trim(false));
      queue = entry.promise;
    }
    entry.refs++;
    let released = false;
    const signal = opts.signal;
    function release() {
      if (released) return;
      released = true;
      signal?.removeEventListener('abort', release);
      unpin(entry);
    }
    signal?.addEventListener('abort', release, {once: true});
    await entry.promise;
    if (released) return original;
    if (!entry.url) {
      release();
      return {...original, retryable:true};
    }
    return {url: entry.url, release};
  }

  const feedArtBreeds = new Set(['capybara', 'panda', 'red_panda', 'white_poodle']);

  function feedingBoundary(x, rig) {
    const boundary = rig.boundary;
    let i = 0;
    while (i + 1 < boundary.length && x >= boundary[i + 1][0]) i++;
    const [left, lower] = boundary[i];
    const [right, upper] = boundary[i + 1] || boundary[i];
    const t = left === right ? 0 : Math.max(0, Math.min(1, (x - left) / (right - left)));
    return lower + t * (upper - lower);
  }

  // Match the continuous shoulder blend of the nozzle artwork.
  function feedingPoint(x, y, rig, matrix, padding) {
    const core = 1 - 2 * padding;
    if (!rig?.boundary?.length || !matrix) return [padding + x * core, padding + y * core];
    const bottom = rig.feetY - rig.pinMargin;
    const end = Math.min(feedingBoundary(x, rig), bottom - .045);
    const stop = Math.min(end + rig.feather, bottom);
    const u = Math.max(0, Math.min(1, (y - end) / (stop - end)));
    const weight = 1 - (u < .12 ? u * u / .2112 : u > .88 ? 1 - (1 - u) ** 2 / .2112 : (u - .06) / .88);
    const [a, b, c, d, e, f] = matrix;
    return [
      padding + (x + weight * (a * x + c * y + e - x)) * core,
      padding + (y + weight * (b * x + d * y + f - y)) * core
    ];
  }

  function feedingFit(fit, rig, frame, padding) {
    function uv(x, y) {
      const [u, v] = feedingPoint(x / 1000, y / 1000, rig, frame?.headMatrix, padding);
      return [u * 1000, v * 1000];
    }
    function polygon(points) {
      const mapped = [];
      for (let i = 0; i < points.length; i += 2) mapped.push(...uv(points[i], points[i + 1]));
      return mapped;
    }
    const [cx, cy, width, height, angle, outline, view, holes] = fit;
    const axis = angle * Math.PI / 180;
    const origin = uv(cx, cy);
    const right = uv(cx + Math.cos(axis) * width * .25, cy + Math.sin(axis) * width * .25);
    const dx = right[0] - origin[0], dy = right[1] - origin[1];
    const degrees = Math.hypot(dx, dy) > 1 ? Math.atan2(dy, dx) * 180 / Math.PI : angle;
    const core = 1 - 2 * padding;
    return [...origin, width * core, height * core, degrees, polygon(outline), view, holes?.map(polygon)];
  }

  // In bowl poses the body and garment stay fixed. The transformed head
  // mask prevents fabric from being drawn over the lowered face.
  function bowlLayer(base, {size, padding, rig}) {
    const core = 1 - 2 * padding;
    const face = document.createElement('canvas');
    const garment = document.createElement('canvas');
    face.width = face.height = garment.width = garment.height = size;
    const matte = face.getContext('2d', {willReadFrequently:true});
    const clothing = garment.getContext('2d');
    matte.drawImage(base, 0, 0, size, size, 0, 0, size, size);
    const original = matte.getImageData(0, 0, size, size);
    const bottom = rig.feetY - rig.pinMargin;
    const neckline = Array.from({length:size}, (_, x) =>
      Math.min(bottom, feedingBoundary((x / size - padding) / core, rig)));
    for (let y = 0; y < size; y++) {
      const v = (y / size - padding) / core;
      for (let x = 0, a = y * size * 4 + 3; x < size; x++, a += 4) {
        if (!original.data[a]) continue;
        const fraction = (neckline[x] + .016 - v) / .022;
        original.data[a] *= Math.max(0, Math.min(1, fraction));
      }
    }
    matte.putImageData(original, 0, 0);
    return {
      draw(ctx, rect, fit, texture, matrix) {
        clothing.clearRect(0, 0, size, size);
        dressFrame(clothing, [0, 0, size, size], fit, texture, 1, 1);
        if (matrix) {
          const [a, b, c, d, e, f] = matrix;
          clothing.save();
          clothing.globalCompositeOperation = 'destination-out';
          clothing.setTransform(a, b, c, d,
            size * (padding * (1 - a - c) + core * e),
            size * (padding * (1 - b - d) + core * f));
          clothing.drawImage(face, 0, 0);
          clothing.restore();
        }
        ctx.drawImage(garment, rect[0], rect[1]);
      },
      release() { face.width = face.height = garment.width = garment.height = 1; }
    };
  }

  async function acquireFeeding(source, themeId, opts = {}) {
    const original = {url: source, release: noop};
    const {breed, stage, art, size, grid, signal} = opts;
    if (!source || !themeId || !art?.frames?.length || !grid || !size || signal?.aborted || !await ready()) return original;
    const age = stage === 'baby' ? 'baby' : 'young';
    const baseKey = feedArtBreeds.has(breed)
      ? 'art/' + breed + (age === 'baby' ? '-b.webp' : '-y.webp')
      : (age === 'baby' ? 'baby/' : 'pets/') + breed + '.webp';
    const fit = index[baseKey]?.frames?.[0];
    const theme = themes.get(themeId);
    if (!theme || !fit || signal?.aborted) return original;

    const [cols, rows] = grid;
    const padding = art.padding ?? opts.padding ?? 0;
    const bowl = !art.nozzle && art.rig?.boundary?.length
      ? {size, padding, rig:art.rig, frames:art.frames} : null;
    const sheet = {
      size: [size * cols, size * rows],
      rects: art.frames.map((_, i) => [size * (i % cols), size * Math.floor(i / cols), size, size]),
      frames: art.frames.map(frame => feedingFit(fit, art.rig, bowl ? null : frame, padding)),
      bowl
    };
    return acquireSheet(source, 'feeding\n' + themeId + '\n' + source, sheet, theme, opts, original);
  }

  const api = {ready, has, acquire, acquireFeeding};
  window.PetWardrobeRender = window.LingoOutfitArt = Object.freeze(api);
  window.addEventListener('pagehide', () => trim(true));
}());
