/* LingoPet picnic encounters. Classic script, so the included preview also works from disk. */
(function (global) {
  'use strict';

  const rewards = Object.freeze({ bottle: 20, crab: 10, star: 20, goose: 10 });
  const labels = { bottle: '병 속의 편지', crab: 'Crab', star: '별똥별을 잡았어요', goose: 'Goose gift' };
  const silent = new Set(['crab', 'goose']);      // 말풍선·주운 것으로 충분: 안내 창 없이 코인만
  const letters = [
    '오늘 하루, 네가 좋아하는 순간을 하나 만나길 바라.',
    '조금 늦게 피는 꽃도 자기 계절을 만나요. 오늘은 네 속도로 가요.',
    '오늘 처음 해 본 일이 있다면, 벌써 작은 모험을 한 거예요.',
    '너와 함께 걸어서 오늘의 바닷가가 더 예뻐.',
    '오늘 웃을 일이 하나 더 생기라고, 파도에 이 편지를 띄웠어.',
    '힘들 땐 잠깐 앉아서 파도 소리를 들어도 괜찮아.',
    '오늘의 작은 한 걸음도 어제보다 멀리 온 거예요.',
    '따뜻한 햇살처럼 반가운 일이 네게도 찾아가길!',
    '오늘 마음에 든 것을 하나 간직해 봐. 조개껍데기처럼 작은 거라도 좋아.',
    '잘 안 풀리는 날에도 네 편은 여기 있어.',
    '여기까지 와 줘서 고마워. 오늘 네가 걷는 길을 응원해!',
    '파도가 다시 돌아오듯, 좋은 순간도 다시 찾아올 거야.',
    '오늘의 너에게, 바다만큼 넓은 응원을 보낼게.',
    '잠깐 숨을 고르고, 네가 하고 싶은 일 하나부터 시작해 봐.',
    '네가 배운 단어 하나가 언젠가 누군가에게 다정한 인사가 될 거야.',
    '오늘은 스스로에게도 다정한 말을 건네 줘.',
  ];

  // The app creates an unpredictable visit.id once in PicnicCore.start. Stable hashing
  // makes the roll and every individual event portable across reloads and devices.
  function fraction(seed) {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
    h ^= h >>> 16;
    h = Math.imul(h, 0x85ebca6b);
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function plan(visit, kind, now) {
    const age = now - visit.from;
    if (age < 0 || now >= visit.to) return null;
    const key = 'picnic:discovery:v1:' + visit.id + ':' + kind;
    if (kind === 'bottle') {
      if (visit.dest !== 'beach' || fraction(key) >= 0.10 || age < 1200) return null;
      return { id: key, kind, message: letters[Math.floor(fraction(key + ':letter') * letters.length)] };
    }
    if (kind === 'goose') {
      // 바닷가: 기러기 무리가 지나가며 똥을 떨어뜨림 — 95초마다 한 번, 같은 창에서는 받은 걸로 기록
      if (visit.dest !== 'beach') return null;
      const gw = 95000, gn = Math.floor(age / gw), gid = key + ':' + gn;
      const goff = gn === 0 ? 14000 + fraction(gid) * 16000 : 6000 + fraction(gid) * (gw - 26000);
      if (age % gw < goff || age % gw > goff + 2600) return null;
      return { id: gid, kind };
    }
    if (kind !== (visit.dest === 'beach' ? 'crab' : 'star')) return null;
    // One passage in each fixed-length window. A missed visit to the screen never
    // accumulates catch-up spawns, and reopening the same window keeps the receipt id.
    const windowMs = kind === 'crab' ? 68000 : 53000;
    const windowNo = Math.floor(age / windowMs);
    const id = key + ':' + windowNo;
    const offset = windowNo === 0
      ? 9000 + fraction(id) * 13000
      : 5000 + fraction(id) * (windowMs - 20000);
    if (age % windowMs < offset || age % windowMs > offset + 2600) return null;
    return { id, kind };
  }

  function mount(options) {
    const { stage, visit, currentVisit, hasReceipt, award, notice, sceneFrame, fireAnchor, effectsBase, audioBase } = options;
    if (!stage || !visit || !['beach', 'camp'].includes(visit.dest)) throw Error('A beach or camp visit and stage are required');
    if (typeof currentVisit !== 'function' || typeof hasReceipt !== 'function' || typeof award !== 'function') {
      throw Error('Missing picnic host wallet/visit adapter');
    }
    const now = options.now || Date.now;
    const active = new Map();
    const offered = new Map();
    const redeemed = new Set();
    const pending = new Set();
    let stopped = false;
    let suspended = false;

    function isCurrent() {
      const v = currentVisit();
      return !stopped && v && v.id === visit.id && v.dest === visit.dest && now() < visit.to;
    }

    async function collect(kind) {
      const event = active.get(kind);
      if (!event || suspended || document.hidden || !isCurrent() || pending.has(event.id) || redeemed.has(event.id)) return;
      active.delete(kind);
      if (hasReceipt(event.id)) {
        redeemed.add(event.id);
        return;
      }
      pending.add(event.id);
      const payload = { id: event.id, kind, amount: rewards[kind], title: labels[kind], message: event.message || '' };
      try {
        const result = await award(payload);
        if (result && (result.dup || result.granted)) {
          redeemed.add(event.id);
          if (result.granted && isCurrent() && notice && !silent.has(kind)) notice(payload);
        } else {
          throw Error('Wallet did not accept the reward');
        }
      } catch (error) {
        // Keep the exact same receipt after a recoverable wallet failure.
        offered.delete(kind);
        if (isCurrent() && options.onError) options.onError(error, payload);
      } finally {
        pending.delete(event.id);
      }
    }

    const fx = global.PicnicFX.mount({
      stage, place: visit.dest, sceneFrame, fireAnchor, assetBase: effectsBase,
      reducedMotion: options.reducedMotion, onHit: collect,
    });
    const sound = global.PicnicAmbience.mount({ place: visit.dest, base: audioBase, fire: !!fireAnchor, context: options.audioContext });
    function offer(event) {
      if (!event || active.has(event.kind) || offered.get(event.kind) === event.id ||
          redeemed.has(event.id) || pending.has(event.id) || hasReceipt(event.id)) return;
      active.set(event.kind, event);
      const ok = fx.show(event.kind, { onEnd() { if (active.get(event.kind) === event) active.delete(event.kind); } });
      if (ok === false) {
        active.delete(event.kind);
      } else {
        offered.set(event.kind, event.id);
        if (event.kind === 'goose' && sound.once) sound.once('geese');      // 기러기 울음은 기러기가 보일 때
      }
    }
    function poll() {
      if (stopped || suspended || document.hidden) return;
      if (!isCurrent()) { destroy(); return; }
      const t = now();
      if (visit.dest === 'beach') { offer(plan(visit, 'bottle', t)); offer(plan(visit, 'goose', t)); }
      const wanderingKind = visit.dest === 'beach' ? 'crab' : 'star';
      offer(plan(visit, wanderingKind, t));
    }
    function updateVisibility() {
      const paused = suspended || document.hidden;
      fx.setPaused(paused);
      sound.setPaused(paused);
      if (!paused) poll();
    }
    function destroy() {
      if (stopped) return;
      stopped = true;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', updateVisibility);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('pageshow', onPageShow);
      fx.destroy();
      sound.destroy();
      active.clear();
    }
    function onPageHide(e) { if (e.persisted) { suspended = true; updateVisibility(); } else destroy(); }
    function onPageShow(e) { if (e.persisted && !stopped) { suspended = false; updateVisibility(); } }
    const timer = setInterval(poll, 350);
    document.addEventListener('visibilitychange', updateVisibility);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('pageshow', onPageShow);
    sound.setLevel(options.soundLevel == null ? 1 : options.soundLevel);
    updateVisibility();
    return {
      destroy,
      setPaused(value) { suspended = !!value; updateVisibility(); },
      setSoundLevel: sound.setLevel,
      setSceneFrame: fx.setSceneFrame,
      setFireAnchor(point) { fx.setFireAnchor(point); sound.setFire(!!point); },
    };
  }
  global.PicnicSession = { mount };
})(window);
