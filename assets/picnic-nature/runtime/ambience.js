/* Use the game's unlocked AudioContext across screen transitions. Raw files also play
   from disk in the offline preview without fetch(), service workers, or a server. */
(function (global) {
  'use strict';
  const scriptUrl = document.currentScript.src;
  const bufferCaches = new WeakMap();
  const tracks = {
    beach: [
      { file: 'beach/waves-loop.mp3', gain: .65, loop: true },
      { file: 'beach/geese.mp3', gain: .7, manual: true },      // 기러기 무리가 하늘을 지날 때만 (화면 속 기러기와 같이)
    ],
    camp: [
      { file: 'camp/fire-loop.mp3', gain: .62, loop: true, fire: true },
      { file: 'camp/insects-loop.mp3', gain: .37, loop: true },
      { file: 'camp/night-bird.mp3', gain: .34, first: [9, 22], repeat: [28, 56] },
    ],
  };
  function getBuffer(ctx, url) {
    if (!bufferCaches.has(ctx)) bufferCaches.set(ctx, new Map());
    const cache = bufferCaches.get(ctx);
    if (!cache.has(url)) {
      const promise = fetch(url).then(res => {
        if (!res.ok) throw Error('Could not load ' + url);
        return res.arrayBuffer();
      }).then(bytes => ctx.decodeAudioData(bytes)).catch(error => {
        cache.delete(url); throw error;
      });
      cache.set(url, promise);
    }
    return cache.get(url);
  }
  function mount({ place, base, fire = true, context }) {
    const dir = new URL(base || '../audio/', base ? document.baseURI : scriptUrl);
    let level = 0, paused = !!document.hidden, stopped = false, hasFire = fire;
    let ctx, master, ownsContext = false;
    const channels = tracks[place].map(spec => ({
      spec, url: new URL(spec.file, dir).href, player: null, timer: null, played: false,
      buffer: null, source: null, gain: null, offset: 0, startedAt: 0, fallback: false,
    }));
    const permitted = c => !stopped && !paused && level > 0 && (!c.spec.fire || hasFire);
    function playerFor(c) {
      if (!c.player) {
        c.player = new Audio(c.url); c.player.loop = !!c.spec.loop; c.player.preload = 'auto';
      }
      return c.player;
    }
    function stopChannel(c) {
      if (c.player) c.player.pause();
      if (c.source) {
        if (c.spec.loop && c.buffer) c.offset = (c.offset + Math.max(0, ctx.currentTime - c.startedAt)) % c.buffer.duration;
        const source = c.source; c.source = null; source.onended = null;
        try { source.stop(); } catch (_) { /* The one-shot may already have ended. */ }
        source.disconnect();
      }
    }
    function play(c) {
      if (!permitted(c)) return;
      if (ctx && !c.fallback) {
        if (!c.buffer || c.source || ctx.state !== 'running') return;
        const src = ctx.createBufferSource(); src.buffer = c.buffer; src.loop = !!c.spec.loop;
        src.connect(c.gain);
        src.onended = () => { if (c.source === src) c.source = null; src.disconnect(); };
        c.source = src; c.startedAt = ctx.currentTime; src.start(0, c.spec.loop ? c.offset : 0);
        return;
      }
      const player = playerFor(c);
      player.volume = level * c.spec.gain; player.muted = false;
      if (!player.paused || c.busy) return;
      c.busy = true;
      if (!c.spec.loop) player.currentTime = 0;
      Promise.resolve(player.play()).then(() => {
        if (!permitted(c) || (ctx && !c.fallback)) player.pause();
      }, () => {}).finally(() => { c.busy = false; });
    }
    function schedule(c) {
      if (c.timer !== null) return;
      const [lo, hi] = c.played ? c.spec.repeat : c.spec.first;
      c.timer = setTimeout(() => {
        c.timer = null;
        if (!permitted(c)) return;
        c.played = true; play(c); schedule(c);
      }, (lo + Math.random() * (hi - lo)) * 1000);
    }
    function update() {
      if (stopped) return;
      if (master) master.gain.value = level;
      channels.forEach(c => {
        if (c.player) { c.player.volume = level * c.spec.gain; c.player.muted = !permitted(c); }
        if (!permitted(c)) {
          stopChannel(c); clearTimeout(c.timer); c.timer = null;
        } else if (c.spec.loop) play(c);
        else if (!c.spec.manual) schedule(c);
      });
    }
    function ensureGraph(allowCreate) {
      if (ctx || location.protocol === 'file:') return;
      const Constructor = global.AudioContext || global.webkitAudioContext;
      try {
        ctx = typeof context === 'function' ? context() : null;
        if (ctx && ctx.state === 'closed') ctx = null;
        if (!ctx && allowCreate && Constructor) { ctx = new Constructor(); ownsContext = true; }
        if (!ctx) return;
        master = ctx.createGain(); master.gain.value = level; master.connect(ctx.destination);
        channels.forEach(c => {
          c.gain = ctx.createGain(); c.gain.gain.value = c.spec.gain; c.gain.connect(master);
          if (c.player) c.player.pause();
          getBuffer(ctx, c.url).then(buffer => {
            if (!stopped) { c.buffer = buffer; update(); }
          }).catch(() => { if (!stopped) { c.fallback = true; update(); } });
        });
        ctx.addEventListener('statechange', update);
      } catch (_) {
        if (ctx && ownsContext) ctx.close().catch(() => {});
        master = ctx = null; ownsContext = false;
      }
    }
    function unlock() {
      if (stopped || paused || !level) return;
      ensureGraph(true);
      if (ctx && ctx.state === 'suspended') ctx.resume().then(update, () => {});
      // For local previews prime one-shots on this user gesture on mobile browsers.
      channels.filter(c => (!ctx || c.fallback) && !c.spec.loop && !c.primed).forEach(c => {
        const player = playerFor(c); c.primed = true; player.muted = true;
        const p = player.play(); player.pause(); player.currentTime = 0;
        if (p) p.catch(() => {});
      });
      update();
    }
    document.addEventListener('pointerup', unlock, true);
    document.addEventListener('keydown', unlock, true);
    return {
      setPaused(v) { paused = !!v; update(); },
      setLevel(v) {
        const n = Number(v);
        level = Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0;
        if (level && !paused) ensureGraph(false);
        if (level && navigator.userActivation && navigator.userActivation.isActive) unlock();
        else update();
      },
      once(name) { const c = channels.find(x => x.spec.manual && x.spec.file.includes(name)); if (c && permitted(c)) { stopChannel(c); play(c); } },
      setFire(v) { if (hasFire !== !!v) { hasFire = !!v; update(); } },
      destroy() {
        stopped = true;
        document.removeEventListener('pointerup', unlock, true);
        document.removeEventListener('keydown', unlock, true);
        if (ctx) ctx.removeEventListener('statechange', update);
        channels.forEach(c => {
          clearTimeout(c.timer); stopChannel(c);
          if (c.player) { c.player.removeAttribute('src'); c.player.load(); }
          if (c.gain) c.gain.disconnect();
        });
        if (master) master.disconnect();
        if (ctx && ownsContext) ctx.close().catch(() => {});
      },
    };
  }
  global.PicnicAmbience = { mount };
})(window);
