/* Register synchronously, before PicnicCore builds its item lookup. */
(function (global) {
  'use strict';

  const root = new URL('../', document.currentScript.src);
  const url = p => new URL(p, root).href;
  const applies = place => place === 'beach' || place === 'camp';
  const previousColors = ['blue', 'green', 'black'];

  function install(data, manifest) {
    const themes = manifest.themes.filter(t => t.id !== 'red');
    const keyOf = v => v.theme || v.color;
    const selections = { beach: 'all', camp: 'all' };
    const byTheme = new Map(themes.map(t => [t.id, t]));
    const tiers = new Map(data.dest.yard.items.map(v => [v.theme, v.tier]));
    const redName = data.colors.red;
    const redGroup = {id:'red', ko:'기존 빨강', en:'Original Red'};
    const korean = () => /^ko/i.test(document.documentElement?.lang || '') || /^ko/i.test(global.navigator?.language || '');
    data.dest.beach.name = {ko:'바닷가', en:'Beach'};
    data.dest.camp.name = {ko:'산속 캠핑장', en:'Campsite'};      // 위쪽 제목줄에 잘리지 않게 짧게
    const legacyIds = (v) => previousColors.map(color => [v.dest, color, v.fam].join('.'));

    for (const place of ['beach', 'camp']) {
      const scene = data.dest[place];
      scene.bg = url('backgrounds/' + place + '.webp');
      const originals = scene.items.slice();
      const red = new Map(originals.filter(v => v.color === 'red').map(v => [v.fam, v]));
      function art(t, f) {
        const path = name => url('furniture/' + place + '/' + t + '/' + name + '.png');
        const out = {img: path(f), shop: path(f)};
        if (place === 'beach' && f === 'mat') {
          out.ball = path('volleyball');
          out.shop = path('mat-set');
        }
        if (place === 'camp' && ['chair', 'tent'].includes(f)) out.front = path(f + '-front');
        return out;
      }
      const reds = Array.from(red.values(), v =>
        Object.assign({}, v, art('red', v.fam), {theme: 'red', themeName: redName}));
      const additions = manifest.items.filter(v => v.destination === place && v.theme !== 'red').map(row => {
        const t = byTheme.get(row.theme);
        const base = red.get(row.family);
        if (!t || !base || !tiers.has(t.id)) throw Error('Unknown picnic item ' + row.theme + '/' + row.family);
        const v = Object.assign({}, base, art(t.id, row.family), {
          id: [place, t.id, row.family].join('.'), theme: t.id,
          themeName: {en: t.en, ko: t.ko}, tier: tiers.get(t.id)
        });
        delete v.color;
        for (const field of ['ground', 'bounds', 'ballBounds']) if (row[field]) v[field] = row[field];
        if (row.act) v.themeAct = row.act;
        return v;
      });
      /* Retain each old ID in ITEM for saved scenes, placements, visits and ledgers.
         Display the original red sprite under these IDs. Only new purchases are retired. */
      const aliases = originals.filter(v => previousColors.includes(v.color)).map(v =>
        Object.assign({}, red.get(v.fam), art('red', v.fam), {
          id: v.id, color: v.color, theme: 'red', themeName: redName, legacyColor: true
        }));
      scene.items = [...reds, ...additions, ...aliases];
    }

    function family(data, v) {
      if (v.prop) return null;
      const f = data.dest[v.dest].fam[v.fam];
      if (!v.themeAct) return f;
      const act = Object.assign({}, f.act, v.themeAct);
      if (v.themeAct.ball) act.ball = Object.assign({}, f.act.ball, v.themeAct.ball);
      return Object.assign({}, f, {act});
    }
    function projectedOwnership(P, v) {
      if (P.own[v.id]) return true;
      return applies(v.dest) && !v.legacyColor && v.theme === 'red' &&
        legacyIds(v).some(id => !!P.own[id] || !!P.scene[v.dest].items[id]);
    }
    function placed(P, v) {
      const items = P.scene[v.dest].items;
      if (items[v.id]) return items[v.id];
      if (applies(v.dest) && !v.legacyColor && v.theme === 'red') {
        for (const id of legacyIds(v)) if (items[id]) return items[id];
      }
      return null;
    }
    function matches(v, selected) {
      return !v.legacyColor && (selected === 'all' || keyOf(v) === selected);
    }
    function themeLabel(t) {
      return korean() ? t.ko : t.en;
    }
    function groups(selected) {
      return [redGroup, ...themes].filter(t => selected === 'all' || t.id === selected);
    }
    function hearth(placements, lookup) {
      const placedItems = Object.keys(placements || {}).map(id => lookup[id]).filter(Boolean);
      for (const family of ['tent','chair','rack']) {
        const item = placedItems.find(v => v.fam === family && !v.prop);
        if (item) return byTheme.has(item.theme) ? url('furniture/camp/' + item.theme + '/hearth.png') : url('effects/campfire-base.webp');
      }
      return url('effects/campfire-base.webp');
    }
    function arrivalX(st, petHeight, footY) {
      const center = st.W / 2;
      const box = st.dest === 'camp' && st.boxes['camp.default.campfire'];
      if (!box) return center;
      const half = Math.min(st.W / 2, petHeight * st.pet.ar / 2);
      const padding = Math.max(4, box.sz * .06);
      const left = box.L - half - padding, right = box.L + box.sz + half + padding;
      if (center <= left || center >= right || footY < box.T - box.sz * .16 ||
          footY - petHeight > box.T + box.sz) return center;
      const options = [left, right].filter(x => x >= half && x <= st.W - half);
      if (options.length) return options.sort((a,b) => Math.abs(a-center) - Math.abs(b-center))[0];
      return box.L + box.sz / 2 >= center ? half : st.W - half;
    }
    function filterBar(dest, render, sound) {
      const labels = [{id:'all',en:'All',ko:'전체'}, redGroup, ...themes];
      const ko = korean();
      const group = document.createElement('div');
      group.className = 'sty-bar';
      group.setAttribute('role','group');
      group.setAttribute('aria-label',ko ? '가구 테마' : 'Furniture theme');
      for (const t of labels) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'sty-chip' + (t.id === selections[dest] ? ' on' : '');
        b.dataset.k = t.id;
        b.textContent = themeLabel(t);
        b.setAttribute('aria-pressed',String(t.id === selections[dest]));
        b.onclick = () => {
          if (t.id === selections[dest]) return;
          selections[dest] = t.id;
          if (sound) sound();
          const left = group.scrollLeft, parent = group.parentElement;
          render();
          const next = parent && parent.querySelector('.sty-bar');
          if (next) {
            next.scrollLeft = left;
            next.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
          }
        };
        group.appendChild(b);
      }
      return group;
    }
    return {applies, family, projectedOwnership, placed, matches, filterBar, groups, themeLabel, hearth, arrivalX,
      selected: dest => selections[dest], placeName: dest => themeLabel(data.dest[dest].name)};
  }
  global.LingoPetPicnicCollections = {install};
})(window);
