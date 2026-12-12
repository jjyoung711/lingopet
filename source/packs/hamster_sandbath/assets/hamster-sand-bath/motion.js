(() => {
  'use strict';

  const assetRoot = new URL('./', document.currentScript.src);
  const cell = 384;
  const anchor = [192, 348];
  const poses = {
    'hamster-baby': { width: 325, height: 271, facing: -1 },
    'hamster-young': { width: 321, height: 258, facing: 1 },
    'djungarian-baby': { width: 302, height: 258, facing: -1 },
    'djungarian-young': { width: 299, height: 264, facing: 1 }
  };
  // Image-relative sand level and visible inner edge of the existing tray art.
  const tubs = {
    1: { sandY: .64, width: .84, edge: [[0,.42],[.08,.48],[.18,.56],[.30,.625],[.50,.658],[.70,.625],[.82,.56],[.92,.48],[1,.42]] },
    2: { sandY: .77, width: .64, height: .49, edge: [[.185,.69],[.193,.56],[.222,.47],[.269,.404],[.336,.352],[.413,.319],[.5,.306],[.588,.319],[.665,.355],[.728,.414],[.774,.49],[.801,.58],[.814,.686],[.791,.733],[.704,.771],[.601,.788],[.5,.797],[.364,.79],[.257,.773],[.206,.74]] },
    3: { sandY: .64, width: .81, edge: [[0,.43],[.12,.51],[.19,.57],[.245,.62],[.282,.58],[.333,.558],[.39,.568],[.5,.638],[.61,.57],[.667,.558],[.716,.583],[.755,.62],[.81,.57],[.88,.51],[1,.43]] },
    4: { sandY: .805, width: .63, height: .49, edge: [[.184,.719],[.197,.611],[.226,.51],[.284,.439],[.343,.396],[.418,.368],[.498,.358],[.584,.37],[.656,.4],[.718,.449],[.772,.519],[.804,.617],[.816,.729],[.792,.767],[.71,.804],[.595,.822],[.5,.827],[.374,.819],[.26,.8],[.205,.77]] }
  };
  const normal = [[1,205],[2,120],[3,120],[2,120],[3,125],[4,185],[5,180],[6,170],[5,150],[6,205],[7,190],[8,165],[9,260]];
  const quiet = [[1,155],[2,135],[3,140],[4,165],[5,205],[6,200],[7,150],[8,145],[9,230]];
  const images = new Map();
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  const lerp = (a, b, amount) => a + (b - a) * amount;

  function load(key) {
    if (!images.has(key)) {
      const image = new Image();
      const ready = new Promise((resolve, reject) => {
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = new URL(key + '.png', assetRoot);
      }).catch(() => { images.delete(key); return null; });
      images.set(key, ready);
    }
    return images.get(key);
  }

  function layout(stage, target, tub, side) {
    const parent = stage.getBoundingClientRect(), bath = target.getBoundingClientRect();
    if (!bath.width || !bath.height || !parent.width || !parent.height) return null;
    const x = bath.left - parent.left, y = bath.top - parent.top;
    const center = x + bath.width / 2;
    const sandY = y + bath.height * tub.sandY;
    const entryX = tub.height ? center : center - side * bath.width * .76;
    return {
      bath, x, y, center, sandY, width: parent.width, height: parent.height,
      entry: { x: clamp(entryX, 2, parent.width - 2), y: Math.min(parent.height * .98, y + bath.height * 1.07), side }
    };
  }

  function clipAtRim(ctx, tub, view) {
    ctx.beginPath();
    if (!tub.height) {
      ctx.moveTo(0, 0);
      ctx.lineTo(view.width, 0);
      ctx.lineTo(view.width, view.y + view.bath.height * tub.edge.at(-1)[1]);
    }
    const edge = tub.height ? tub.edge : [...tub.edge].reverse();
    edge.forEach(([x, y], n) => {
      const px = view.x + view.bath.width * x, py = view.y + view.bath.height * y;
      if (tub.height && n === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    if (!tub.height) ctx.lineTo(0, view.y + view.bath.height * tub.edge[0][1]);
    ctx.closePath();
    ctx.clip();
  }

  function grains(ctx, frame, progress, x, y, size, facing) {
    const dig = frame === 2 || frame === 3;
    const rub = frame === 5 || frame === 6;
    if (!dig && !rub) return;
    const direction = dig ? -facing : frame === 5 ? -1 : 1;
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const t = clamp(progress * 1.32 - i * .054, 0, 1);
      if (t === 0 || t === 1) continue;
      const source = x + size * (dig ? facing * .23 : direction * .21);
      const px = source + direction * size * (.025 + i * .009 + t * .14);
      const py = y - size * (.11 + Math.sin(Math.PI * t) * (.06 + i * .017));
      ctx.globalAlpha = Math.sin(Math.PI * t) * .86;
      ctx.fillStyle = i % 2 ? '#d2a65f' : '#efd39c';
      ctx.beginPath();
      ctx.arc(px, py, Math.max(.65, size * (.009 + i % 3 * .002)), 0, 2 * Math.PI);
      ctx.fill();
    }
    ctx.restore();
  }

  async function play({ stage, target, pet, tier, breed, age, petHeight, approach, signal }) {
    const key = breed + '-' + age, art = poses[key];
    if (!art || signal.aborted) return false;
    const sheet = await load(key);
    if (!sheet || signal.aborted || !target.isConnected) return false;
    const tub = tubs[tier] || tubs[1];
    const middle = target.getBoundingClientRect(), parent = stage.getBoundingClientRect(), petBox = pet.getBoundingClientRect();
    const center = middle.left + middle.width * .5;
    const fitsLeft = center - middle.width * .76 - parent.left > petBox.width * .30;
    const fitsRight = parent.right - center - middle.width * .76 > petBox.width * .30;
    const side = fitsLeft && (!fitsRight || petBox.left + petBox.width / 2 < center) ? 1 : -1;
    const initial = layout(stage, target, tub, side);
    if (!initial || !await approach(initial.entry) || signal.aborted || !target.isConnected) return false;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;
    canvas.dataset.sandBath = key;
    canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas.style, {position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: 4});

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sequence = reduced ? quiet : normal;
    const inBath = sequence.reduce((ms, [, duration]) => ms + duration, 0);
    const hop = reduced ? 120 : 280;
    const total = inBath + hop * 2;
    const sourceFacing = art.facing;
    const visibleBefore = pet.style.visibility;
    stage.append(canvas);
    pet.style.visibility = 'hidden';
    let raf = 0, started = null;
    try {
      return await new Promise(resolve => {
        const abort = () => finish(false);
        const finish = result => {
          cancelAnimationFrame(raf);
          signal.removeEventListener('abort', abort);
          resolve(result);
        };
        const draw = now => {
          const view = layout(stage, target, tub, side);
          if (signal.aborted || !target.isConnected || !view) return finish(false);
          started ??= now;
          const elapsed = now - started;
          if (elapsed >= total) return finish(true);
          const dpr = Math.min(2, window.devicePixelRatio || 1);
          const width = Math.round(view.width * dpr), height = Math.round(view.height * dpr);
          if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, view.width, view.height);

          const body = Math.max(12, petHeight());
          const outside = body * cell / art.height;
          const inside = Math.min(outside, view.bath.width * tub.width * cell / art.width,
            tub.height ? view.bath.height * tub.height * cell / art.height : Infinity);
          const entering = elapsed < hop, leaving = elapsed >= hop + inBath;
          let frame = entering ? 1 : 9, progress = 0, depth = 1;
          if (entering || leaving) {
            depth = entering ? elapsed / hop : 1 - (elapsed - hop - inBath) / hop;
          } else {
            let time = elapsed - hop;
            for (const [pose, duration] of sequence) {
              if (time < duration) { frame = pose; progress = time / duration; break; }
              time -= duration;
            }
          }

          const size = lerp(outside, inside, depth);
          const wiggle = frame === 5 ? -size * .017 : frame === 6 ? size * .017 : 0;
          const x = lerp(view.entry.x, view.center, depth) + wiggle;
          const jumpY = reduced ? 0 : Math.sin(Math.PI * depth) * Math.min(20, body * .27);
          const y = lerp(view.entry.y, view.sandY, depth) - jumpY;
          const facing = leaving ? -side : side;
          const column = (frame - 1) % 3, row = Math.floor((frame - 1) / 3);
          canvas.dataset.frame = String(frame);

          ctx.save();
          if (depth >= (tub.height ? .54 : .72)) clipAtRim(ctx, tub, view);
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(facing * sourceFacing, 1);
          ctx.drawImage(sheet, column * cell, row * cell, cell, cell,
            -anchor[0] * size / cell, -anchor[1] * size / cell, size, size);
          ctx.restore();
          if (!reduced && !entering && !leaving) grains(ctx, frame, progress, x, y, size, facing);
          ctx.restore();
          raf = requestAnimationFrame(draw);
        };
        signal.addEventListener('abort', abort, {once: true});
        raf = requestAnimationFrame(draw);
      });
    } finally {
      canvas.remove();
      pet.style.visibility = visibleBefore;
    }
  }

  window.LingoPetSandBath = {play};
})();
