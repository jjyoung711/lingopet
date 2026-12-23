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
  const feedManifest = () => (feedJson ||= fetch(new URL('maltese-feed6.json', base))      /* round-06: deeper head-down poses (mouth reaches the bowl) */.then(r => r.json()).catch(() => (feedJson = null)));
  if(!window.LPGPTArtTurn)feedManifest().then(m => {
    if (!m?.turn) return;
    const im = new Image(); im.src = new URL(m.turn.src, location.href).href;
    const fits = m.turn.fits || [];
    im.decode().then(() => warm(im.src)).then(() => { turnImg = { image: im, grid: m.turn.grid, padding: m.turn.padding, size: im.naturalHeight, frames: [0, 1, 2].map(i => ({ mouth: [0, 0], fit: fits[i] || undefined })) }; turnArt(); setInterval(turnArt, 400); }, () => {});      // round-05: dress the poses as soon as an outfit is worn, so the first turn is a real dressed turn
  });
  /* round-04: outfits follow the turn. The pose sheet is dressed once per worn theme (same renderer as the
     idle and feeding sheets); until that copy is decoded the turn is the original plain flip, so the
     outfit never pops off mid-turn. */
  // a decoded Image is not enough for a CSS background the first time — paint a 1%-opacity copy in the room, then use it
  const warm = (url) => new Promise(done => {
    const host = document.querySelector('.rm-dog .rm-flip') || document.body, w = document.createElement('div');
    w.className = 'lp-warm';
    Object.assign(w.style, { position: 'absolute', left: '0', top: '0', width: '120px', height: '120px', opacity: '0.01', pointerEvents: 'none',
      backgroundImage: `url("${url}")`, backgroundSize: '300% 100%', backgroundRepeat: 'no-repeat' });
    host.appendChild(w);
    requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => { w.remove(); done(); }, 300)));
  });
  const dressed = new Map();
  /* stage 8 (owner 13:46 ET): the same turn for other pets — one local-ComfyUI front pose per pet (young), sheet [idle, idle, front] */
  const TURN = Object.fromEntries(['yorkie','greyhound','shihtzu','pom','golden','korshort','british','siamese','ragdoll','minirex','lop','hamster'].map(p => [p, 'turn/' + p + '-y-orig.webp'])
    .concat(['british','djungarian','golden','hamster','korshort','lop','maltese','minirex','pom','ragdoll','shihtzu','siamese'].map(p => [p + '@b', 'turn/' + p + '-b-orig.webp'])))      /* stage 10: baby sheets = baby cell 0 + its own tilt cell 32 (greyhound/yorkie baby tilt looks smaller: plain flip) */      /* stage 10 (Dot 6a900a8): mid pose = the pet's own original clip cell (tilt), no generated fronts */, turnImgs = {};
  const loadTurn = (pid) => { if (!TURN[pid] || pid in turnImgs) return; turnImgs[pid] = null; const im = new Image(); im.src = new URL(TURN[pid], base).href;
    im.decode().then(() => warm(im.src)).then(() => { turnImgs[pid] = { image: im, grid: [3, 1], padding: .125, size: im.naturalHeight, frames: [0, 1, 2].map(() => ({ mouth: [0, 0] })) }; }, () => {}); };
  let stageNow = '';
  if(!window.LPGPTArtTurn)setInterval(() => { const b = window.__pet?.S?.dog?.breed || ''; loadTurn(b); loadTurn(b + '@b'); }, 1000);      /* both stages, so the first turn after load already has its sheet */
  const sheetFor = (pid) => pid === 'maltese' ? turnImg : turnImgs[pid];
  const worn = () => window.__pet?.S?.dog?.outfit || '';
  function turnArt(pid = 'maltese') {
    const theme = worn();
    if (pid !== 'maltese') return sheetFor(pid);      // other pets: no outfits on them (wear is off)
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
        return im.decode().then(() => warm(lease.url)).then(() => dressed.set(theme, { ...turnImg, image: im }));
      }).catch(() => {});
    return null;
  }
  function turnPoses(E, pid = 'maltese') {
    turnPose?.(); turnPose = null;
    const P = window.LingoPetFeedingFrames, turnImg = sheetFor(pid);
    if (!turnImg && E.spr && E.spr.style.visibility !== 'hidden') { window.__lpTurnFlip = (window.__lpTurnFlip || 0) + 1; (window.__lpTurnFlipAt ||= []).push([performance.now() | 0, 'sheet not ready']); }
    if (!turnImg || !P || !E.spr || E.spr.style.visibility === 'hidden' || E.dog.classList.contains('clip') || E.dog.querySelector('.lp-feed-actor')) return null;
    // round-04: a toy or room motion keeps its mouth point on the side pose (tug rope was tied to the chest mid-turn)
    if (E.dog.dataset.playingToy || E.dog.dataset.roomMotion) return null;
    const art = turnArt(pid);
    if (!art) { window.__lpTurnFlip = (window.__lpTurnFlip || 0) + 1; (window.__lpTurnFlipAt ||= []).push([performance.now() | 0, worn(), !!turnImg]); return null; }      // test counter: turns that had to use the plain flip
    // round-05: accessories stay on through the turn. Head offsets measured from the eyes of each pose
    // (pose cell u = 125 + .75 v of the room cell): diagonal +2.6% x; front -5.5% x, -1.3% y and level (+12.8°)
    const acc = E.dog.querySelector('.pa-l'), ACC_TF = ['', 'translate(2.6%,0)', 'translate(-5.5%,-1.3%) rotate(12.8deg)'];
    E.dog.dataset.turnPose = '1';
    if (acc) acc.style.transformOrigin = '65.7% 34.1%';
    const a = P.mount(E.spr, art), timers = [];
    const at = (ms, f) => timers.push(setTimeout(f, ms));
    const end = () => { timers.forEach(clearTimeout); a.remove(); delete E.dog.dataset.turnPose; if (acc) acc.style.transform = ''; if (turnPose === end) turnPose = null; };
    // round-03: single image swap (the sheet is pre-decoded, so the pose paints in the same frame; no idle under it)
    const pose = (i) => { a.show(i); if (acc) acc.style.transform = ACC_TF[i]; };
    pose(1); at(60 * K(), () => pose(2)); at((120 + 75) * K(), () => pose(1)); at((120 + 150) * K(), end);
    turnPose = end; return end;
  }
  function turn(pid, E, dir, old, stage) {
    if (window.LPGPTArtTurn) { turnAnim?.cancel(); turnPose?.(); turnPose=null; return LPGPTArtTurn.turn(pid,E,dir,old,stage); }
    stageNow = stage === 'baby' ? '@b' : '';
    if (stageNow) { if (!TURN[pid + stageNow] || reduced()) return false; pid += stageNow; }      /* the young maltese sheet never shows on a baby */
    if (!(on(pid) || (TURN[pid] && !reduced())) || !E || !E.flip || !E.flip.isConnected) return false;
    loadTurn(pid); turnAnim?.cancel();
    turnPoses(E, pid);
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
  function warmClip(clip) {
    const url = getComputedStyle(clip).backgroundImage;
    if (!url || url === 'none' || warmed.has(url) || !/maltese|british/.test(url)) return;      // drinking rev3 (Dot f593729): the cat's water poses evict its clip sheet too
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
    if (c) { warmClip(c); if (warmed.size) mo.disconnect(); }
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });

  /* round-05: a meal or turn pose sheet can push the big clip sheet out of the browser's decoded-image memory; the next
     blink then painted an empty clip (pet vanished ~0.3 s, accessories alone). After each pose layer ends, the clip sheet
     is painted once more (1% copy) and clips wait 0.7 s, so the pet is the still picture until the sheet is back. */
  let coldUntil = 0;
  function rewarm() {
    const c = document.querySelector('.rm-dog .pet-clip'), u = c && getComputedStyle(c).backgroundImage;
    if (!u || u === 'none' || !/maltese|british/.test(u)) return;
    coldUntil = performance.now() + 700; warm(u.slice(5, -2));
  }
  const clipCold = (pid) => (on(pid) || pid === 'british') && performance.now() < coldUntil;
  // round-06 (Dot): food chews with a moving lower jaw (player.js)
  // rollout round-02 drinking pilot (Dot 19:24 ET): other pets' young WATER poses from the same rig (tools/rig_drink6.py); the rest stays original
  const DRINK6 = { british: 'british-drink7.json', maltese: 'maltese-feed7.json' }, drinkJson = {};      // round-02 REVISE (3e2cbfb): y7 = rebuilt neck/shoulder on the body layer; maltese food stays on feed6
  const feedDef = async (breed, age, kind) => { if (age === 'young' && kind === 'water' && DRINK6[breed] && !reduced()) { const m = await (drinkJson[breed] ||= fetch(new URL(DRINK6[breed], base)).then(r => r.json()).catch(() => (drinkJson[breed] = null))); if (m?.actions?.water) return m.actions.water; } if (!PIDS.has(breed) || age !== 'young') return null; const d = (await feedManifest())?.actions?.[kind]; return d ? { ...d, jaw: kind === 'food' } : null; };
  const stopTurnPose = () => { window.LPGPTArtTurn?.stop("feed"); turnPose?.(); };       // a feeding pose takes over: never two pet images at once
  window.LPTrial = { on, exprFade, turn, feedDef, stopTurnPose, rewarm, clipCold, feedFade: () => 0 };   // round-02: rig poses change in small steps; no two-image blend (it showed two faces for a frame)
})();
