/* A placed jewel box displays the collection recorded by the game's lifetime rank. */
(() => {
  'use strict';

  const here = new URL('.', document.currentScript.src);
  const fallbackTray = [[8, 36], [92, 36], [89, 87], [11, 87]];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = null;
  let layoutsPromise;

  function layouts() {
    if (!layoutsPromise) {
      layoutsPromise = fetch(new URL('art/layout.json', here))
        .then(response => {
          if (!response.ok) throw Error('Box layout unavailable');
          return response.json();
        })
        .catch(() => {
          layoutsPromise = null;
          return {};
        });
    }
    return layoutsPromise;
  }

  function make(tag, name, text) {
    const el = document.createElement(tag);
    if (name) el.className = name;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function boxImage(className, path) {
    const el = make('img', className);
    el.alt = '';
    el.draggable = false;
    el.src = new URL(path, here).href;
    return el;
  }

  function imageReady(img) {
    if (img.complete) return Promise.resolve(img.naturalWidth > 0);
    return new Promise(resolve => {
      img.addEventListener('load', () => resolve(true), { once: true });
      img.addEventListener('error', () => resolve(false), { once: true });
    });
  }

  function normalizedLevel(value, total) {
    const level = Math.floor(Number(value));
    return Math.min(total, Math.max(1, Number.isFinite(level) ? level : 1));
  }

  function select(index, focus = false) {
    const box = current;
    if (!box || index < 0 || index >= box.slots.length) return;
    box.selected = index;
    box.slots.forEach((slot, i) => {
      const chosen = i === index;
      slot.tabIndex = chosen ? 0 : -1;
      slot.setAttribute('aria-pressed', String(chosen));
    });
    if (focus) box.slots[index].focus({ preventScroll: true });
    const earned = index < box.level;
    box.detailName.textContent = 'Lv. ' + (index + 1) + ' · ' + box.tiers[index];
    box.detailState.textContent = earned ? (window.Lang ? Lang.pick({ en: 'Collected', ko: '획득' }) : 'Collected') : 'Unlocks at level ' + (index + 1);
  }

  function paint(box, animateFrom) {
    box.count.value = box.level;
    box.count.textContent = box.level + ' / ' + box.tiers.length;
    box.count.setAttribute('aria-label', box.level + ' of ' + box.tiers.length + ' gems collected');
    box.slots.forEach((slot, i) => {
      const earned = i < box.level;
      slot.classList.toggle('is-earned', earned);
      slot.setAttribute('aria-label', 'Level ' + (i + 1) + ', ' + box.tiers[i] +
        (earned ? ', collected' : ', not collected yet'));
      if (animateFrom && i >= animateFrom && earned) slot.classList.add('is-new');
    });
    select(box.selected);
  }

  function positionSlots(box, corners) {
    const at = (x, y) => {
      const [lt, rt, rb, lb] = corners;
      const interpolate = (a, b, t) => a + (b - a) * t;
      const axis = j => interpolate(interpolate(lt[j], rt[j], x), interpolate(lb[j], rb[j], x), y);
      return [axis(0), axis(1)];
    };
    box.slots.forEach((slot, i) => {
      const col = i % 5, row = Math.floor(i / 5);
      const x = (col + .5) / 5, y = (row + .5) / 4;
      const center = at(x, y);
      const cellWidth = at((col + 1) / 5, y)[0] - at(col / 5, y)[0];
      const cellHeight = at(x, (row + 1) / 4)[1] - at(x, row / 4)[1];
      Object.assign(slot.style, {
        left: center[0] + '%', top: center[1] + '%',
        width: cellWidth + '%', height: cellHeight + '%',
      });
    });
  }

  function moveFocus(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }
    if (!current || !event.target.closest('.pjb-slot')) return;
    const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -5, ArrowDown: 5 };
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? current.slots.length - 1 :
      Object.hasOwn(delta, event.key) ? current.selected + delta[event.key] : null;
    if (next === null) return;
    event.preventDefault();
    select(Math.min(current.slots.length - 1, Math.max(0, next)), true);
  }

  function markViewed(box) {
    if (box.viewed >= box.level) return;
    box.viewed = box.level;
    box.onViewed?.(box.level);
  }

  function finishClose(box, restoreFocus = true) {
    if (current !== box) return;
    clearTimeout(box.dismiss);
    if (box.dialog.open) box.dialog.close();
    box.dialog.remove();
    current = null;
    window.dispatchEvent(new Event('pawbox:toggle'));
    if (restoreFocus && box.trigger?.isConnected) {
      try { box.trigger.focus({ preventScroll: true }); } catch {}
    }
  }

  function close(options = {}) {
    const box = current;
    if (!box) return;
    if (box.dialog.dataset.state === 'closing') {
      if (options.silent) finishClose(box, false);
      return;
    }
    clearTimeout(box.settle);
    clearTimeout(box.begin);
    box.dialog.dataset.state = 'closing';
    box.grid.inert = true;
    if (!options.silent) box.click?.(false);
    if (reduceMotion.matches || options.silent) finishClose(box, !options.silent);
    else box.dismiss = setTimeout(() => finishClose(box), 270);
  }

  async function reveal(box) {
    const themeLayout = box.layout || layouts().then(data => (data.themes || data)[box.theme]);
    const [entry, hasOpen, hasClosed] = await Promise.all([
      themeLayout, imageReady(box.bodyArt), imageReady(box.closedArt),
    ]);
    if (current !== box || box.dialog.dataset.state === 'closing') return;
    const tray = Array.isArray(entry) ? entry : entry?.tray;
    const validTray = Array.isArray(tray) && tray.length === 4 &&
      tray.every(point => Array.isArray(point) && point.length === 2 && point.every(Number.isFinite));
    const corners = hasOpen && validTray ? tray : fallbackTray;
    positionSlots(box, corners);
    if (hasOpen) {
      box.stage.style.setProperty('--pjb-ratio', box.bodyArt.naturalWidth / box.bodyArt.naturalHeight);
      // The split between opening lid and fixed tray is invisible once the lid is fully open.
      const hinge = Number.isFinite(entry?.hinge) ? entry.hinge : Math.max(9, (corners[0][1] + corners[1][1]) / 2 - 5);
      box.stage.style.setProperty('--pjb-hinge', hinge + '%');
    }
    box.stage.classList.toggle('pjb-art-fallback', !hasOpen);
    if (!hasClosed) box.closedArt.hidden = true;
    const start = () => {
      if (current !== box || box.dialog.dataset.state === 'closing') return;
      box.dialog.dataset.state = 'revealing';
      box.grid.inert = false;
      if (box.viewed) paint(box, box.viewed);
      const settled = () => {
        if (current !== box || box.dialog.dataset.state === 'closing') return;
        box.dialog.dataset.state = 'open';
        markViewed(box);
      };
      if (reduceMotion.matches) settled();
      else box.settle = setTimeout(settled, 440);
    };
    if (reduceMotion.matches) start();
    else box.begin = setTimeout(start, 90);
  }

  const THEME_RATIO = {"baroque":0.808,"basic":0.8645,"brick_pop":0.8,"cozy_cabin":0.8648,"dancheong":0.8682,"default":0.8773,"forest":0.8852,"gothic":0.8261,"jungle_haven":0.8795,"lavender":0.8834,"modern":0.8827,"moon":0.8511,"oak":0.8682,"princess":0.8534,"pure_white":0.8693,"ribbon":0.8716,"royal":0.8499,"space":0.8675};

  function open(options) {
    if (!options || !Array.isArray(options.tiers) || options.tiers.length !== 20) return;
    if (current) {
      if (current.dialog.dataset.state !== 'closing') return;
      finishClose(current, false);
    }
    const tiers = options.tiers;
    const theme = /^[a-z0-9_-]+$/i.test(options.theme || '') ? options.theme : 'basic';
    const level = normalizedLevel(options.level, tiers.length);
    const trigger = options.trigger || document.activeElement;
    const click = options.click;
    click?.(true);
    const dialog = make('dialog', 'pjb-dialog');
    dialog.dataset.state = 'opening';
    dialog.dataset.theme = theme;
    dialog.setAttribute('aria-labelledby', 'pjb-title');
    const panel = make('div', 'pjb-panel');
    const header = make('div', 'pjb-header');
    const name = make('h2', '', 'Jewel box'); name.id = 'pjb-title';
    const count = make('output', 'pjb-count');
    const closeButton = make('button', 'pjb-close', '×'); closeButton.type = 'button';
    closeButton.setAttribute('aria-label', 'Close jewel box');
    closeButton.addEventListener('click', () => close());
    header.append(name, count, closeButton);
    const stage = make('div', 'pjb-stage');
    // 12.77.12: 열린 그림 비율을 미리 알려 줘서, 그림이 불러와진 뒤 창이 갑자기 길어지며 화면이 튀지 않게
    const knownRatio = THEME_RATIO[theme]; if (knownRatio) stage.style.setProperty('--pjb-ratio', knownRatio);
    const imagePath = 'art/' + theme;
    const closedArt = boxImage('pjb-closed-art', imagePath + '-closed.webp');
    const bodyArt = boxImage('pjb-open-art pjb-body-art', imagePath + '-open.webp');
    const lidArt = boxImage('pjb-open-art pjb-lid-art', imagePath + '-open.webp');
    const grid = make('div', 'pjb-grid'); grid.inert = true;
    grid.setAttribute('role', 'group'); grid.setAttribute('aria-label', 'Paw gem collection');
    const slots = tiers.map((_, i) => {
      const slot = make('button', 'pjb-slot');
      slot.type = 'button';
      slot.dataset.level = i + 1;
      slot.style.setProperty('--pjb-col', i % 5);
      slot.style.setProperty('--pjb-row', Math.floor(i / 5));
      const well = make('i', 'pjb-well');
      const impression = make('i', 'pjb-impression');
      const gem = make('i', 'pjb-gem');
      for (const layer of [well, impression, gem]) layer.setAttribute('aria-hidden', 'true');
      slot.append(well, impression, gem);
      slot.addEventListener('click', () => select(i));
      gem.addEventListener('animationend', event => {
        if (event.animationName === 'pjb-place') slot.classList.remove('is-new');
      });
      grid.append(slot);
      return slot;
    });
    const detail = make('p', 'pjb-detail');
    detail.setAttribute('aria-live', 'polite'); detail.setAttribute('aria-atomic', 'true');
    const detailName = make('strong', 'pjb-detail-name');
    const detailState = make('span', 'pjb-detail-state');
    detail.append(detailName, detailState);
    stage.append(bodyArt, lidArt, grid, closedArt);
    panel.append(header, stage, detail); dialog.append(panel);
    document.body.append(dialog);
    const box = { dialog, trigger, theme, tiers, level, selected: level - 1, click, layout: options.layout,
      viewed: Number.isFinite(options.previousLevel) ? Math.max(0, Math.floor(options.previousLevel)) : 0,
      onViewed: options.onViewed,
      stage, bodyArt, closedArt, grid, slots, count, detailName, detailState };
    current = box;
    positionSlots(box, fallbackTray);
    paint(box);
    dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
    // The native modal handles focus and makes the rest of the app inert.
    dialog.addEventListener('keydown', moveFocus);
    dialog.addEventListener('click', event => { if (event.target === dialog) close(); });
    dialog.showModal();
    window.dispatchEvent(new Event('pawbox:toggle'));
    closeButton.focus({ preventScroll: true });
    reveal(box);
  }

  function update(level) {
    if (!current || current.dialog.dataset.state === 'closing') return;
    const oldLevel = current.level;
    const next = normalizedLevel(level, current.tiers.length);
    if (next <= oldLevel) return;
    current.level = next;
    current.selected = next - 1;
    const state = current.dialog.dataset.state;
    paint(current, state === 'opening' ? undefined : oldLevel);
    if (state === 'open') markViewed(current);
  }

  window.LingoPetPawBox = { open, close, update, isOpen: () => Boolean(current) };
})();
