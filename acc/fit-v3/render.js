/* LingoPet wearable art, measured in untrimmed pet cells. */
(() => {
  'use strict';
  const data = window.LingoHeadFitData;
  if (!data) return;
  const root = new URL('./', document.currentScript.src);
  const itemIndex = new Map(data.items.map((name, i) => [name, i]));
  let currentWalk = null;
  const pct = n => n + '%';

  function sheetFor(pet, item, kind) {
    return data.pets[pet]?.[kind]?.[itemIndex.get(item)] || null;
  }

  function loadPage(name) {
    const bitmap = new Image();
    bitmap.src = new URL(name, root).href;
    return bitmap;
  }

  function handles(pet, item) {
    return !!sheetFor(pet, item, 'e');
  }

  function apply(layer, pet, item, kind, frame, transform) {
    const box = layer.querySelector('.hf-frame');
    if (!box) return false;
    const sheet = sheetFor(pet, item, kind);
    const row = sheet && sheet.f[frame];
    if (!row) {
      box.hidden = true;
      delete box.dataset.frame;
      return false;
    }
    box.hidden = false;
    const key = [pet, item, kind, frame].join('/');
    if (box.dataset.frame === key) return true;
    box.dataset.frame = key;
    box.style.transform = transform ? 'translate(' + pct(transform.x / 5.12) + ',' +
      pct(transform.y / 5.12) + ') scale(' + transform.s + ')' : '';
    const [page, sx, sy, width, height, left, top, nativeWidth = width, nativeHeight = height] = row;
    const [name, pageWidth, pageHeight] = sheet.p[page];
    const tile = box.firstElementChild;
    tile.style.left = pct(left / data.unit * 100);
    tile.style.top = pct(top / data.unit * 100);
    tile.style.width = pct(nativeWidth / data.unit * 100);
    tile.style.height = pct(nativeHeight / data.unit * 100);
    tile.style.backgroundImage = 'url("' + new URL(name, root).href + '")';
    tile.style.backgroundSize = pct(pageWidth / width * 100) + ' ' + pct(pageHeight / height * 100);
    tile.style.backgroundPosition = pct(pageWidth === width ? 0 : 100 * sx / (pageWidth - width)) +
      ' ' + pct(pageHeight === height ? 0 : 100 * sy / (pageHeight - height));
    return true;
  }

  function walk(pet, item, cellSize) {
    const sheet = sheetFor(pet, item, 'w');
    if (!sheet || !cellSize) return null;
    if (!currentWalk || currentWalk.sheet !== sheet || currentWalk.pages.some(im => im.complete && !im.naturalWidth)) {
      currentWalk = { sheet, pages: sheet.p.map(([name]) => loadPage(name)) };
    }
    const pages = currentWalk.pages;
    return function draw(context, frame, left, top, screenScale) {
      const row = sheet.f[frame];
      if (!row) return;
      const [page, sx, sy, width, height, dx, dy, nativeWidth = width, nativeHeight = height] = row;
      const bitmap = pages[page];
      if (!bitmap.complete || !bitmap.naturalWidth) return;
      const scale = cellSize * screenScale / data.unit;
      context.drawImage(bitmap, sx, sy, width, height,
        left + dx * scale, top + dy * scale, nativeWidth * scale, nativeHeight * scale);
    };
  }

  window.LingoHeadFit = {
    handles, apply, walk,
    markup: '<div class="hf-frame" hidden><span></span></div>',
    gatIcon: new URL('gat-icon.webp', root).href
  };
})();
