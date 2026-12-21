/* Trial (maltese only): smoother expression changes and body turns using the existing art.
   No new drawings: the old frame is laid over the new one and faded, so nothing flashes or
   turns paper-thin. Remove this file and its two call sites to go back to the original. */
(() => {
  'use strict';
  const PIDS = new Set(['maltese']);
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const on = (pid) => PIDS.has(pid) && !reduced();

  /* Expression: keep a copy of the current cell on top and fade it out over the new cell. */
  // round-03 (Dot): a fading copy of the old face over the new face = two faces for ~0.2 s after meals.
  // Expressions now switch in one frame (original behaviour); the fade code is kept but off.
  const EXPR_FADE = false;
  function exprFade(pid, spr) {
    if (!EXPR_FADE || !on(pid) || !spr || !spr.isConnected || spr.style.visibility === 'hidden') return;
    const ghost = spr.cloneNode(false);
    ghost.classList.add('lp-ghost');
    ghost.removeAttribute('data-sheet');           // not picked up by the full-sheet loader
    ghost.style.pointerEvents = 'none';
    spr.after(ghost);
    // The sprite breathes via an inline transform set every frame: the copy follows it, so sizes never differ.
    const D = 200, t0 = performance.now();
    const kill = setTimeout(() => ghost.remove(), D + 120);    // always gone, even if frames are throttled
    (function step(now) {
      if (!ghost.isConnected) return;
      const k = Math.min(1, (now - t0) / D);
      ghost.style.transform = spr.style.transform;
      ghost.style.opacity = String(1 - k * (2 - k));            // ease-out
      if (k < 1) requestAnimationFrame(step); else { clearTimeout(kill); ghost.remove(); }
    })(t0);
  }

  /* Body turn (round-02): side -> diagonal -> front poses (local ComfyUI, same maltese), the mirror swaps on the
     symmetric front pose, then front -> diagonal -> side. A small dip/lift marks the weight shift. Width never squashes.
     window.__lpSlow (tests only) slows the whole turn so each pose can be captured. */
  let turnAnim = null, turnPose = null;
  // in-between poses: 1 = diagonal, 2 = front (symmetric)
  const K = () => window.__lpSlow || 1;
  const base = new URL('.', document.currentScript.src);
  let feedJson = null, turnImg = null;
  const feedManifest = () => (feedJson ||= fetch(new URL('maltese-feed.json', base)).then(r => r.json()).catch(() => (feedJson = null)));
  feedManifest().then(m => {
    if (!m?.turn) return;
    const im = new Image(); im.src = new URL(m.turn.src, location.href).href;
    const fits = m.turn.fits || [];
    im.decode().then(() => { turnImg = { image: im, grid: m.turn.grid, padding: m.turn.padding, size: im.naturalHeight, frames: [0, 1, 2].map(i => ({ mouth: [0, 0], fit: fits[i] || undefined })) }; setTimeout(turnArt, 1500); }, () => {});
  });
  /* round-04: outfits follow the turn. The pose sheet is dressed once per worn theme (same renderer as the
     idle and feeding sheets); until that copy is decoded the turn is the original plain flip, so the
     outfit never pops off mid-turn. */
  const dressed = new Map();
  const worn = () => window.__pet?.S?.dog?.outfit || '';
  function turnArt() {
    const theme = worn();
    if (!theme) return turnImg;
    if (dressed.has(theme)) return dressed.get(theme);
    dressed.set(theme, null);
    const R = window.PetWardrobeRender;
    if (R?.acquireFeeding) R.acquireFeeding(turnImg.image.src, theme, { breed: 'maltese', stage: 'young', art: turnImg, size: turnImg.size, grid: turnImg.grid })
      .then(lease => {
        if (lease.url === turnImg.image.src) return;       // no dressed copy: keep the plain flip
        const im = new Image(); im.src = lease.url;
        // round-04: a decoded Image is not enough for a CSS background from a new blob — the first turn painted an
        // empty layer for ~0.1 s (pet vanished). Paint a 1%-opacity copy in the room first; use it only after that.
        return im.decode().then(() => new Promise(done => {
          const host = document.querySelector('.rm-dog .rm-flip') || document.body, w = document.createElement('div');
          w.className = 'lp-warm';
          Object.assign(w.style, { position: 'absolute', left: '0', top: '0', width: '120px', height: '120px', opacity: '0.01', pointerEvents: 'none',
            backgroundImage: `url("${lease.url}")`, backgroundSize: '300% 100%', backgroundRepeat: 'no-repeat' });
          host.appendChild(w);
          requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => { w.remove(); done(); }, 300)));
        })).then(() => dressed.set(theme, { ...turnImg, image: im }));
      }).catch(() => {});
    return null;
  }
  function turnPoses(E) {
    turnPose?.(); turnPose = null;
    const P = window.LingoPetFeedingFrames;
    if (!turnImg || !P || !E.spr || E.spr.style.visibility === 'hidden' || E.dog.classList.contains('clip') || E.dog.querySelector('.lp-feed-actor')) return null;
    // round-04: a toy or room motion keeps its mouth point on the side pose (tug rope was tied to the chest mid-turn)
    if (E.dog.dataset.playingToy || E.dog.dataset.roomMotion) return null;
    const art = turnArt();
    if (!art) return null;
    const a = P.mount(E.spr, art), timers = [];
    const at = (ms, f) => timers.push(setTimeout(f, ms));
    const end = () => { timers.forEach(clearTimeout); a.remove(); if (turnPose === end) turnPose = null; };
    // the live cel stays drawn underneath (same silhouette): if the pose layer is a frame late, the pet never vanishes
    // the live cel stays under the pose layer only for its first two painted frames, then one image is drawn
    // round-03: single image swap (the sheet is pre-decoded, so the pose paints in the same frame; no idle under it)
    const pose = (i) => a.show(i);
    pose(1); at(60 * K(), () => pose(2)); at((120 + 75) * K(), () => pose(1)); at((120 + 150) * K(), end);
    turnPose = end; return end;
  }
  function turn(pid, E, dir, old) {
    if (!on(pid) || !E || !E.flip || !E.flip.isConnected) return false;
    turnAnim?.cancel();
    turnPoses(E);
    E.flip.classList.remove('turning');
    E.flip.style.transition = 'none';
    const a = E.flip.animate([
      { transform: `scaleX(${old})`, translate: '0 0' },
      { transform: `scaleX(${old})`, translate: '0 0' },
    ], { duration: 120 * K(), easing: 'cubic-bezier(.2,.6,.4,1)' });
    turnAnim = a;
    const swap = () => E.dog.style.setProperty('--face', dir);
    a.finished.then(() => {
      swap();
      const b = E.flip.animate([
        { transform: `scaleX(${dir})`, translate: '0 0' },    /* round-03: no hop, feet stay on the floor */
        { transform: `scaleX(${dir})`, translate: '0 0' },
      ], { duration: 150 * K(), easing: 'cubic-bezier(.5,0,.8,.4)' });
      turnAnim = b;
      const done = () => { if (turnAnim === b) { E.flip.style.transition = ''; turnAnim = null; } };
      b.finished.then(done, done);
    }, () => { swap(); E.flip.style.transition = ''; });
    return true;
  }

  /* Warm the clip sheet: the first clip used to show an undecoded sheet for ~0.5 s (pet vanished).
     A 1%-opacity copy of the clip layer is painted once as soon as the room appears, so the sheet is
     decoded before any blink/smile needs it. The real clip layer is never touched. */
  const warmed = new Set();
  function warm(clip) {
    const url = getComputedStyle(clip).backgroundImage;
    if (!url || url === 'none' || warmed.has(url) || !/maltese/.test(url)) return;
    warmed.add(url);
    const w = clip.cloneNode(false);
    w.hidden = false; w.removeAttribute('data-f');
    Object.assign(w.style, { opacity: '0.01', pointerEvents: 'none', visibility: 'visible' });
    w.className = clip.className + ' lp-warm';
    clip.after(w);
    const src = url.slice(5, -2), img = new Image(); img.src = src;
    const end = () => setTimeout(() => w.remove(), 400);
    (img.decode ? img.decode() : Promise.resolve()).then(() => requestAnimationFrame(() => requestAnimationFrame(end)), end);
  }
  const mo = new MutationObserver(() => {
    const c = document.querySelector('.rm-dog .pet-clip');
    if (c) { warm(c); if (warmed.size) mo.disconnect(); }
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });

  const feedDef = async (breed, age, kind) => (PIDS.has(breed) && age === 'young' ? (await feedManifest())?.actions?.[kind] || null : null);
  const stopTurnPose = () => { turnPose?.(); };       // a feeding pose takes over: never two pet images at once
  window.LPTrial = { on, exprFade, turn, feedDef, stopTurnPose, feedFade: () => 0 };   // round-02: rig poses change in small steps; no two-image blend (it showed two faces for a frame)
})();
