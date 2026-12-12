"""helpers for the Say It on the Beat tests: a stand-in for claude.ai's dictation (text only, with delay) and a scripted learner."""
DICT = """(() => {
  window.__beatEv = []; window.__beatLog = [];
  const subs = { partial: new Set(), final: new Set(), state: new Set() };
  let state = 'idle';
  const emit = (k, e) => subs[k].forEach((f) => { try { f(e); } catch (x) { console.error(x); } });
  const setState = (s, reason) => { state = s; D.states.push([s, reason || '', Math.round(performance.now())]); emit('state', reason ? { state: s, reason } : { state: s }); };
  const D = window.__dict = {
    cfg: { enabled: true, fail: null, startMs: 250, stopMs: 300, lag: 600, settle: 700, merge: false }, calls: [], states: [], phrase: '', n: 0, ft: 0, heard: [], pend: [],
    api: {
      start(o) {
        D.calls.push(['start', o && o.language, Math.round(performance.now()), !!(navigator.userActivation && navigator.userActivation.isActive)]);
        if (D.cfg.fail) return Promise.reject({ code: D.cfg.fail, message: 'test' });
        if (state === 'listening') return Promise.resolve();
        setState('starting');
        return new Promise((res) => setTimeout(() => { setState('listening'); res(); }, D.cfg.startMs));
      },
      stop() {
        D.calls.push(['stop', '', Math.round(performance.now())]);
        if (state === 'idle') return Promise.resolve();
        setState('finishing');
        /* what was already said is still delivered while finishing */
        return new Promise((res) => setTimeout(() => { D.pend.splice(0).forEach((p) => { clearTimeout(p.id); p.run(); }); D.flush(); setState('idle', 'stopped'); res(); }, D.cfg.stopMs));
      },
      active() { return state !== 'idle'; },
      onPartial(f) { subs.partial.add(f); return () => subs.partial.delete(f); },
      onFinal(f) { subs.final.add(f); return () => subs.final.delete(f); },
      onState(f) { subs.state.add(f); if (state !== 'idle') setTimeout(() => f({ state }), 0); return () => subs.state.delete(f); },
    },
    /* the learner just said `word`: the recognizer shows it `lag` ms later and settles the phrase after a short silence */
    hear(word) {
      if (state !== 'listening') return;
      D.heard.push([word, Math.round(performance.now())]);
      const p = { id: 0, run: null }; D.pend.push(p);
      p.run = () => {
        const k = D.pend.indexOf(p); if (k >= 0) D.pend.splice(k, 1);
        if (state === 'idle') return;
        const parts = D.phrase ? D.phrase.split(' ') : [];
        if (D.cfg.merge && parts[parts.length - 1] === word) return;            // a recognizer that folds a repeated word into one
        parts.push(word); D.phrase = parts.join(D.cfg.nospace ? '' : ' ');
        if (D.cfg.nospace) D.phrase = parts.join('');
        D.parts = parts; emit('partial', { text: D.phrase });
        clearTimeout(D.ft); D.ft = setTimeout(() => D.flush(), D.cfg.settle);
      };
      p.id = setTimeout(p.run, D.cfg.lag);
    },
    flush() { clearTimeout(D.ft); if (!D.phrase) return; const t = D.phrase; D.phrase = ''; emit('final', { text: (D.n++ ? ' ' : '') + t }); emit('partial', { text: '' }); },
    drop(reason) { D.pend.splice(0).forEach((p) => clearTimeout(p.id)); D.flush(); setState('idle', reason); },                       // the platform stopped listening by itself
    get state() { return state; },
  };
  window.claude = { use: (name) => Promise.resolve(name === 'dictation' && D.cfg.enabled ? D.api : null) };
  /* the scripted learner: says the card's word `at` seconds relative to the card's beat (default 0), unless __learn.say returns something else */
  window.__learn = { on: true, at: 0, say: null, said: 0, teach: false };
  setInterval(() => {
    const B = window.__beat, G = B && B.G; if (!G || G.phase !== 'play' || !window.__learn.on) return;
    const t = B.now();
    G.cards.forEach((c) => {
      if (c.spoken || t < c.t + window.__learn.at) return;
      c.spoken = true;
      const w = window.__learn.say ? window.__learn.say(c, G) : G.words[c.w].ko;
      if (w) { window.__learn.said++; D.hear(w); }
    });
  }, 8);
  /* what the screen shows, sampled every frame */
  window.__hl = []; window.__teach = []; let last = '', lastT = '';
  const tick = () => {
    const root = document.querySelector('.bt'), on = document.querySelector('.bt-card.on'), r = document.querySelector('.bt-round'), tc = document.querySelector('.bt-tc:not(.out)');
    if (root && r) {
      /* the word intro: one entry per card that comes in; a learner who chants along says it */
      const tk = tc && root.dataset.seg === 'teach' ? tc.dataset.k : '';
      if (tk !== lastT) { lastT = tk; if (tk !== '') { const G = window.__beat && __beat.G; window.__teach.push({ t: Math.round(performance.now()), k: +tk, w: +tc.dataset.w, ko: (tc.querySelector('b') || {}).textContent, en: (tc.querySelector('i') || {}).textContent, pic: !!tc.querySelector('.pic svg, .pic img'), a: G ? +__beat.now().toFixed(4) : 0, t0: G && G.run ? G.run.t0 : 0, lat: G && G.run ? G.run.lat : 0, B: G ? G.B : 0 }); if (window.__learn.teach && G) D.hear(G.words[+tc.dataset.w].ko); } }
      const key = (r.textContent || '') + '|' + (on ? on.dataset.i : '-') + '|' + (root.dataset.seg || '') + '|' + (root.dataset.phase || '');
      if (key !== last) { last = key; window.__hl.push({ t: Math.round(performance.now()), round: r.textContent, i: on ? +on.dataset.i : -1, w: on ? +on.dataset.w : -1, seg: root.dataset.seg || '', phase: root.dataset.phase || '', dots: [...document.querySelectorAll('.bt-dots i')].map((d) => (d.classList.contains('on') ? 1 : 0)).join(''), a: window.__beat && __beat.G ? +__beat.now().toFixed(4) : 0, lat: window.__beat && __beat.G && __beat.G.run ? __beat.G.run.lat : 0 }); }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();"""
async def open_vocab(pg, topic=0):
    """Home → Vocabulary → book → topic → the Say It on the Beat card"""
    await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
    await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(300)
    await pg.click(f'.toc-card >> nth={topic}'); await pg.wait_for_timeout(500)
    await pg.click('.gcard[data-game="beat"]'); await pg.wait_for_timeout(500)
async def wait_phase(pg, phase, ms=90000):
    for _ in range(ms // 100):
        if await pg.evaluate("(p) => { const G = window.__beat && __beat.G; return !!G && G.phase === p; }", phase): return True
        await pg.wait_for_timeout(100)
    return False
async def wait_results(pg, ms=20000):
    for _ in range(ms // 100):
        if await pg.evaluate("() => !!(window.__beat && __beat.G && __beat.G.res)"): return True
        await pg.wait_for_timeout(100)
    return False
