;function placeHTML(sp, ids) {
  const SL = HOME_SLOTS[sp], used = {}; let out = '';
  ids.forEach((id) => { const f = FURN[id]; const slot = f.slots.find((s) => !used[s] && SL[s]); if (slot) used[slot] = id; });
  if (!used.dish) used.dish = '__basic';
  const order = Object.keys(used).sort((a, b) => (SL[a].k === 'wall' || SL[a].k === 'sill' ? -1 : SL[a].y) - (SL[b].k === 'wall' || SL[b].k === 'sill' ? -1 : SL[b].y));
  for (const s of order) {
    const g = SL[s], it = used[s] === '__basic' ? Object.assign({ w: sp === 'hamster' ? 0.12 : 0.15 }, BASIC_DISH) : FURN[used[s]];
    const tr = g.k === 'wall' ? 'translate(-50%,-50%)' : 'translate(-50%,-100%)';
    out += `<div style="position:absolute;left:${g.x * 100}%;top:${g.y * 100}%;width:${it.w * (g.s || 1) * 100}%;transform:${tr}">${furnSVG(it)}</div>`;
  }
  return out;
}
window.ROOMS_HTML = ['dog', 'cat', 'hamster', 'rabbit'].map((sp) => `<div class=b>${ROOM_SVG[sp]}${placeHTML(sp, FURN_LIST.filter((f) => f.sp === sp).map((f) => f.id))}</div>`).join('');
window.THUMBS = FURN_LIST.map((f) => `<div class=t>${furnSVG(f)}<b>${f.name}</b><span>${f.price} coins</span></div>`).join('') + ['dog','cat','hamster','rabbit'].map((sp) => ['food','water','shampoo'].map((k) => `<div class=t style="height:100px">${CARE_IC[sp][k]}<b>${sp} ${k}</b></div>`).join('')).join('');
