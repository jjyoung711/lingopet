/* Adapter for the owner's index.html Picnic.Scene closure.
   Load picnic-fx.js, ambience.js and picnic-session.js first. */
(function (global) {
  'use strict';
  const base = new URL('../', document.currentScript.src);
  function notify(stage, { title, amount, message }) {
    stage.querySelector('.lp-picnic-note')?.remove();
    const note = document.createElement('aside');
    note.className = 'lp-picnic-note';
    note.setAttribute('role', 'status');
    note.setAttribute('aria-live', 'polite');
    const heading = document.createElement('strong');
    heading.textContent = title;
    note.append(heading);
    if (message) {
      const body = document.createElement('p');
      body.textContent = message;
      note.append(body);
    }
    if (amount > 0) {
      const coin = document.createElement('span');
      coin.className = 'lp-picnic-coin';
      coin.textContent = '+' + amount + ' 코인';
      note.append(coin);
    }
    const close = document.createElement('button');
    close.type = 'button';
    close.setAttribute('aria-label', '닫기');
    close.textContent = '×';
    close.onclick = () => note.remove();
    note.append(close);
    ['pointerdown', 'pointerup', 'click'].forEach(type => note.addEventListener(type, e => e.stopPropagation()));
    stage.append(note);
    return note;
  }

  function geometry(st) {
    const { W, H, g } = st;
    if (!W || !H || !g) return {};
    const sceneFrame = { x: g.ox / W, y: g.oy / H, width: g.dw / W, height: g.dh / H };
    const fireBox = st.dest === 'camp' && Object.values(st.boxes).find(box => box.v.fam === 'campfire' || box.v.id === 'camp.default.campfire');
    if (!fireBox) return { sceneFrame, fireAnchor: null };
    const { L, T, sz, z, v } = fireBox;
    const local = v.flameAnchor || [0.49, 0.635, 0.64];
    return { sceneFrame, fireAnchor: { x: (L + local[0] * sz) / W, y: (T + local[1] * sz) / H,
      width: local[2] * sz / W, zIndex: z + 1, layer: st.layer } };
  }

  function mount({ st, Pet, AudioHub, Sound }) {
    if (!['beach', 'camp'].includes(st.dest)) return null;
    const volume = () => {
      const { sfxOn, master, sfxVol } = AudioHub.cfg;
      return sfxOn ? master * sfxVol : 0;
    };
    const scene = global.PicnicSession.mount({
      stage: st.stage, visit: st.v, currentVisit: () => Pet.picnicNow(), now: () => Pet.now(),
      hasReceipt: id => !!(Pet.S.seen && Object.prototype.hasOwnProperty.call(Pet.S.seen, id)),
      award(event) {
        const active = Pet.picnicNow();
        if (!active || active.id !== st.v.id) return { granted: false };
        const r = Pet.judge(event.id, 'bonus', 'picnic', event.title, event.amount);
        return { granted: !!(r && r.ok && !r.queued && r.delta === event.amount), dup: !!(r && r.dup) };
      },
      notice: event => notify(st.stage, event),
      onError: () => notify(st.stage, { title: '코인을 확인하지 못했어요', message: '잠시 후 다시 확인해 주세요.' }),
      effectsBase: new URL('effects/', base).href,
      audioBase: new URL('audio/', base).href,
      soundLevel: volume(),
      audioContext: Sound && (() => Sound.context()),
      ...geometry(st),
    });
    const unsubscribe = AudioHub.on(() => scene.setSoundLevel(volume()));
    function sync() {
      const g = geometry(st);
      if (g.sceneFrame) scene.setSceneFrame(g.sceneFrame);
      scene.setFireAnchor(g.fireAnchor || null);
    }
    sync();
    return {
      sync,
      setPaused: scene.setPaused,
      destroy() { if (typeof unsubscribe === 'function') unsubscribe(); scene.destroy(); st.stage.querySelector('.lp-picnic-note')?.remove(); },
    };
  }
  global.LingoPetPicnicNature = { mount, notify };
})(window);
