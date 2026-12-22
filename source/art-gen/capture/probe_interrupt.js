// stage 10 (Dot 875959e): while the young panda's bowl is lifted, tear the action down with a real view change
// (tap the bathroom door, then come back to the room), then feed the other kind (food) and check:
// both bowl halves restored, no lifted copy left, gauge/coin rewards not duplicated.
(() => {
  const P = window.__PROBE = { log: [] };
  const lab = (p) => document.querySelector(`[aria-label^="${p}"]`)?.getAttribute('aria-label');
  const coins = () => JSON.stringify(window.__pet?.S?.coins ?? null);
  const btns = () => [...document.querySelectorAll('button,[role=button],a')].filter(b => b.offsetParent).map(b => b.className + '|' + (b.getAttribute('aria-label') || '') + '|' + (b.textContent || '').trim().slice(0, 12)).slice(0, 40);
  const st = (tag) => { const d = [...document.querySelectorAll('.f-dish')]; P.log.push({ tag, t: performance.now() | 0, dishes: d.length,
    inFx: d.filter(e => e.closest('.rm-fx')).length, clips: d.map(e => e.style.clipPath || ''), translate: d.map(e => e.style.translate || ''),
    water: lab('물 '), food: lab('먹이 '), coins: coins(), actor: !!document.querySelector('.lp-feed-actor') }); };
  const click = (re) => { const b = [...document.querySelectorAll('button,[role=button],a')].find(x => x.offsetParent && re.test(x.getAttribute('aria-label') || '')); b?.click(); return b ? b.className + '|' + b.getAttribute('aria-label') : null; };
  let done = false;
  const iv = setInterval(() => {
    const lifted = [...document.querySelectorAll('.rm-fx .f-dish')].find(e => e.style.translate);
    if (!lifted || done) return; done = true; clearInterval(iv); st('lifted');
    P.toBath = click(/^욕실/);
    setTimeout(() => { st('in_bath'); P.bathBtns = btns(); P.toRoom = click(/방으로|나가기|뒤로|back|닫기/i); }, 1500);
    setTimeout(() => st('back_in_room'), 3500);
    setTimeout(() => { P.foodBtn = click(/^밥 주기/); }, 4500);
    setTimeout(() => st('food_mid'), 6500);
    setTimeout(() => st('after_food'), 14500);
  }, 30);
  return 'probe armed';
})();
