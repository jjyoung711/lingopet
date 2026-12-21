/* LingoPet wardrobe. The app continues to choose its original frame, crop and z-order. */
(() => {
  'use strict';
  const Art = window.PetWardrobeRender;
  /* 옷 기능 숨김: 어떤 펫도 옷을 입은 모습으로 그리지 않고, 옷 탭도 만들지 않음 (산 옷 기록은 지우지 않음) */
  const HIDE_OUTFITS = true;      // 2026-12-21 09:58 ET user: wearable outfits removed (shop + display off, saved outfits kept); accessories stay
  const assetRoot = new URL('.', document.currentScript.src);
  const candidates = '[style*="url("],[data-sheet],img[src],svg image';
  const styleText = '[data-outfit-layer="bg"]{background-image:var(--lp-outfit-art)!important}' +
    '[data-outfit-layer="rig"] .hp-p{background-image:var(--lp-outfit-art)!important}';
  const roots = new Map();
  const bindings = new Map();
  const canvasBindings = new Set();
  const retryDelays = [2000, 5000];
  const setupRetry = {count:0, timer:null, failed:false};
  const empty = {id:'', breed:'', stage:'young', theme:''};
  let current = empty;
  let session;
  let ready = false;
  let warming = false;
  let catalog;
  let catalogPending;
  const token = value => typeof value === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(value) ? value : '';
  const stageId = value => value === 'baby' ? 'baby' : 'young';
  const canRetry = () => navigator.onLine !== false && !document.hidden;
  function retryLater(attempt, retry) {
    const delay = retryDelays[attempt];
    if (delay === undefined || !canRetry()) return null;
    return setTimeout(() => { if (canRetry()) retry(); }, delay);
  }
  const urlIn = text => {
    const match = /^url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)$/.exec((text || '').trim());
    return match && (match[1] || match[2] || match[3]);
  };

  function getCatalog() {
    if (!catalogPending) {
      catalogPending = fetch(new URL('catalog.json', assetRoot)).then(response => {
        if (!response.ok) throw Error('Outfits are unavailable');
        return response.json();
      }).then(data => {
        catalog = data.themes;
        return catalog;
      }).catch(error => {
        catalogPending = null;
        throw error;
      });
    }
    return catalogPending;
  }
  function snapshotAttrs(record, stage) {
    return 'data-outfit-snapshot="' + (HIDE_OUTFITS ? '' : token(record && record.outfit)) + '" data-outfit-breed="' +
      token(record && record.breed) + '" data-outfit-stage="' + stageId(stage) + '"';
  }
  function contextFor(el) {
    if (el.closest('[data-outfit-off],.al-ghost,.hp-pet:not(.main),.j-breed,.j-hero:not(.welcome),.j-welcome')) return null;
    const scope = el.closest('[data-outfit-snapshot]');
    if (!scope) {
      if (!current.theme) return null;
      const claimed = el.closest('[data-breed],[data-sheet]'); 
      const breed = claimed && (claimed.dataset.breed || claimed.dataset.sheet);
      return breed && breed !== current.breed ? null : current;
    }
    const theme = token(scope.dataset.outfitSnapshot);
    return theme ? {theme, breed:token(scope.dataset.outfitBreed), stage:stageId(scope.dataset.outfitStage)} : null;
  }
  function sourceOf(el, old) {
    const tag = el.localName;
    if (tag === 'img' || tag === 'image') {
      const attr = tag === 'img' ? 'src' : 'href';
      const raw = el.getAttribute(attr);
      if (!raw) return null;
      if (old && raw === old.applied) return old.source;
      let url = raw;
      if (raw.startsWith('data:')) {
        const owner = el.closest('svg[data-breed]');
        if (!owner) return null;
        url = 'pets/' + token(owner.dataset.breed) + '.webp';
      }
      return {url, attr, original:raw};
    }
    if (!el.style) return null;
    if (el.classList.contains('hp-rig')) {
      const url = urlIn(el.style.getPropertyValue('--img'));
      if (url) return {url, mode:'rig'};
    }
    const background = urlIn(el.style.backgroundImage);
    const url = background || (el.dataset.sheet && 'pets/' + token(el.dataset.sheet) + '.webp');
    return url ? {url, mode:'bg'} : null;
  }
  function apply(el, state) {
    if (!state.applied) return;
    if (state.source.attr) {
      if (el.getAttribute(state.source.attr) !== state.applied) el.setAttribute(state.source.attr, state.applied);
    } else {
      const css = 'url("' + state.applied + '")';
      if (el.style.getPropertyValue('--lp-outfit-art') !== css) el.style.setProperty('--lp-outfit-art',css);
      if (el.dataset.outfitLayer !== state.source.mode) el.dataset.outfitLayer = state.source.mode;
    }
  }
  function clear(el) {
    const old = bindings.get(el);
    if (!old) return;
    bindings.delete(el);
    clearTimeout(old.retryTimer);
    const {attr,original} = old.source;
    if (attr) {
      if (old.applied && el.getAttribute(attr) === old.applied) el.setAttribute(attr,original);
    } else {
      delete el.dataset.outfitLayer;
      el.style.removeProperty('--lp-outfit-art');
    }
    if (old.load) old.load.abort();
    if (old.lease) old.lease.release();
  }
  function retrySprite(el, state, attempt) {
    if (bindings.get(el) !== state) return;
    clear(el);
    update(el, attempt);
  }
  function update(el, attempt = 0) {
    const old = bindings.get(el);
    const ctx = ready && el.isConnected && contextFor(el);
    const source = ctx && sourceOf(el,old);
    if (!source || !Art.has(source.url,ctx)) { clear(el); return; }
    const identity = [ctx.theme,ctx.breed,ctx.stage,source.url].join('|');
    if (old && old.identity === identity) { apply(el,old); return; }
    clear(el);
    const state = {identity,source,applied:null,lease:null,load:new AbortController(),failed:false,retryTimer:null};
    bindings.set(el,state);
    const failed = () => {
      if (bindings.get(el) !== state || !el.isConnected) return;
      state.failed = true;
      state.retryTimer = retryLater(attempt, () => retrySprite(el, state, attempt + 1));
    };
    Art.acquire(source.url,ctx.theme,{...ctx,signal:state.load.signal}).then(lease => {
      if (bindings.get(el) !== state || !el.isConnected) { lease.release(); return; }
      if (lease.url === source.url) {
        lease.release();
        if (lease.retryable) failed();
        return;
      }
      state.lease = lease;
      state.applied = lease.url;
      apply(el,state);
    }).catch(failed);
  }
  function scan(node) {
    if (!node.querySelectorAll) return;
    if (node.matches && node.matches(candidates)) update(node);
    node.querySelectorAll(candidates).forEach(el => update(el));
  }
  function observe(root) {
    if (!root || roots.has(root)) return;
    if (!root.querySelector('style[data-outfit-style]')) {
      const style = document.createElement('style'); style.dataset.outfitStyle = '';
      style.textContent = styleText;
      (root.head || root).appendChild(style);
    }
    const observer = new MutationObserver(records => {
      const changed = new Set();
      const added = new Set();
      let removed = false;
      for (const record of records) {
        if (record.type === 'attributes') {
          if (record.attributeName === 'data-outfit-snapshot') added.add(record.target);
          else if (bindings.has(record.target) || record.target.matches(candidates)) changed.add(record.target);
        } else {
          for (const n of record.addedNodes) if (n.nodeType === 1) added.add(n);
          if (record.removedNodes.length) removed = true;
        }
      }
      if (removed) {
        for (const el of bindings.keys()) if (!el.isConnected) clear(el);
        for (const [r,o] of roots) if (r.host && !r.host.isConnected) { o.disconnect(); roots.delete(r); }
        for (const entry of canvasBindings) if (!entry.el.isConnected) { entry.cancel(); canvasBindings.delete(entry); }
      }
      if (!ready) {
        if (current.theme || Array.from(added).some(n => n.matches('[data-outfit-snapshot]:not([data-outfit-snapshot=""])') || n.querySelector('[data-outfit-snapshot]:not([data-outfit-snapshot=""])'))) ensureReady();
        return;
      }
      for (const node of added) if(node.isConnected) scan(node);
      for (const el of changed) update(el);
    });
    observer.observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['src','href','style','data-sheet','data-outfit-snapshot']});
    roots.set(root,observer);
    if (ready) scan(root);
  }
  function refresh(force) {
    const raw = session && session.read();
    const next = raw ? (HIDE_OUTFITS ? {...raw, theme:''} : raw) : empty;
    if (!force && ['id','breed','stage','theme'].every(k => next[k] === current[k])) return;
    current = next;
    if (current.theme && !ready) ensureReady();
    if (ready) {
      for (const root of roots.keys()) scan(root);
      for (const entry of canvasBindings) entry.repaint();
    }
  }
  function ensureReady() {
    if (ready || warming || setupRetry.failed) return;
    warming = true;
    Art.ready().catch(() => false).then(ok => {
      warming = false;
      if (ok) { ready = true; refresh(true); }
      else {
        setupRetry.failed = true;
        setupRetry.timer = retryLater(setupRetry.count++, () => {
          setupRetry.failed = false;
          ensureReady();
        });
      }
    });
  }
  function resumeOutfits() {
    if (!canRetry()) return;
    if (setupRetry.failed) {
      clearTimeout(setupRetry.timer);
      setupRetry.count = 0;
      setupRetry.failed = false;
      ensureReady();
    }
    for (const [el, state] of bindings) {
      if (state.failed) retrySprite(el, state, 0);
    }
  }
  function connect(api) {
    session = api;
    observe(document);
    api.on(type => {
      if (['boot','mode','change','dog','wardrobe','grad','graduate','xp','xp-add','revive'].includes(type)) refresh(false);
    });
    queueMicrotask(() => refresh(true));
    window.addEventListener('online', resumeOutfits);
    document.addEventListener('visibilitychange', resumeOutfits);
  }
  // Enrichment hides the idle body as it starts. Prepare its dressed bitmap before that swap.
  async function playAction(player,host,data,key,options) {
    const original = data && data.image && data.image.src;
    const ctx = current;
    if (!ctx.theme || !original) return player.play(host,data,key,options);
    let lease;
    let dressed = data;
    try {
      lease = await Art.acquire(original,ctx.theme,{breed:data.breed || ctx.breed,stage:data.age || ctx.stage});
      if (lease.url !== original) {
        const image = new Image(); image.src = lease.url; await image.decode();
        dressed = {...data,image};
      }
    } catch { /* Native action can still play if artwork is unavailable. */ }
    try {
      if (!host.isConnected || options.alive?.() === false) return false;
      return await player.play(host,dressed,key,options);
    } finally { if (lease) lease.release(); }
  }
  // Canvas walking uses the game's already-recolored leash artwork as the base.
  function watchWalk(el, key, base, paint) {
    let sequence = 0;
    let temporary = null;
    let pendingBase;
    let disposed = false;
    function baseURL() {
      if (!base.toBlob) return Promise.resolve(base.currentSrc || base.src || key);
      if (!pendingBase) pendingBase = new Promise(resolve => base.toBlob(blob => {
        if (blob && !disposed) temporary = URL.createObjectURL(blob);
        resolve(temporary);
      },'image/png'));
      return pendingBase;
    }
    const entry = {
      el,
      async repaint() {
        const seq = ++sequence;
        const {theme,breed,stage} = current;
        paint(base);
        if (!theme || !ready || !Art.has(key,{key,breed,stage})) return;
        let lease;
        try {
          const url = await baseURL();
          if (!url || seq !== sequence || !el.isConnected) return;
          lease = await Art.acquire(url,theme,{key,breed,stage});
          const im = new Image();
          im.src = lease.url;
          await im.decode();
          if (seq === sequence && el.isConnected) paint(im);
        } catch { /* Keep the original sheet while offline. */ }
        finally { if (lease) lease.release(); }
      },
      cancel() { disposed = true; sequence++; if (temporary) URL.revokeObjectURL(temporary); }
    };
    canvasBindings.add(entry);
    entry.repaint();
  }
  function mount(section, accessories) {
    if (HIDE_OUTFITS) { section.append(accessories()); return; }
    const box = document.createElement('section');
    const bar = document.createElement('div'); bar.className = 'wardrobe-switch';
    const panel = document.createElement('div');
    box.append(bar,panel); section.append(box);
    const opts = [['accessories','Accessories'],['outfits','Outfits']];
    let selected = sessionStorageSafe() || 'accessories';
    let version = 0;
    function sessionStorageSafe() { try { return sessionStorage.getItem('lp-wear-pane'); } catch { return ''; } }
    function button(label, fn) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ghost slim'; b.textContent = label; b.addEventListener('click',fn); return b;
    }
    async function draw(still) {
      const n = ++version;
      /* 사거나 입을 때 다시 그려도 카드가 다시 올라오지 않고 보던 자리 그대로 (still) */
      if (still) panel.style.minHeight = panel.offsetHeight + 'px';
      const settle = () => { if (still) requestAnimationFrame(() => { if (version === n) panel.style.minHeight = ''; }); };
      bar.replaceChildren(); panel.replaceChildren();
      for (const [key,label] of opts) {
        const b = button(label,() => {
          selected = key;
          try { sessionStorage.setItem('lp-wear-pane',key); } catch {}
          draw();
        });
        b.setAttribute('aria-pressed',String(key === selected)); bar.append(b);
      }
      if (selected !== 'outfits') { panel.append(accessories()); return; }
      const cardList = document.createElement('div'); cardList.className = 'shop-grid wr-grid outfit-grid' + (still ? ' still' : '');
      const preview = document.createElement('div'); preview.className = 'wardrobe-preview';
      preview.innerHTML = session.preview();
      panel.append(preview,cardList);
      try {
        const themes = await getCatalog(); if (version !== n || !box.isConnected) return;
        const pet = session.read(); if (!pet || !pet.id) { panel.style.minHeight = ''; return; }
        const equip = theme => { if (!session.set(pet.id,theme)) return; refresh(true); draw(true); };
        const clearButton = button('Take off',() => equip('')); clearButton.disabled = !pet.theme; preview.append(clearButton);
        const price = session.price || 0;
        /* LingoPet 298: 안 산 옷도 그림을 누르면 위 펫이 입어 봄 (액세서리처럼) — 다시 누르면 벗음 · 사기 전엔 저장하지 않음 */
        let trying = '';
        const tryOn = (id) => {
          trying = trying === id ? '' : id;
          if (trying) { preview.dataset.outfitSnapshot = trying; preview.dataset.outfitBreed = pet.breed; preview.dataset.outfitStage = pet.stage; }
          else { delete preview.dataset.outfitSnapshot; delete preview.dataset.outfitBreed; delete preview.dataset.outfitStage; }
          cardList.querySelectorAll('.wardrobe-item.locked').forEach((c) => { const on = c.dataset.theme === trying; c.classList.toggle('trying', on); const tb = c.querySelector('.wr-try'); if (tb) tb.setAttribute('aria-pressed', String(on)); });
          session.fx('tap');
        };
        for (const t of themes) {
          const own = !price || !session.owns || session.owns(t.id);
          const pic = document.createElement('img'); pic.alt = ''; pic.loading = 'lazy'; pic.src = new URL(t.icon,assetRoot).href;
          const name = document.createElement('b'); name.textContent = t.outfitEn;
          if (own) {
            const b = button('',() => equip(t.id)); b.className = 'tile-card sh-item wardrobe-item';
            b.setAttribute('aria-pressed',String(pet.theme === t.id)); b.setAttribute('aria-label','Wear ' + t.outfitEn);
            const line = document.createElement('small'); line.textContent = t.nameEn;
            b.append(pic,name,line); cardList.append(b);
            continue;
          }
          /* LingoPet 274: 안 산 옷 — 코인 단추를 누르면 사서 바로 입음 */
          const c = document.createElement('div'); c.className = 'tile-card sh-item wardrobe-item locked'; c.dataset.theme = t.id;
          const tryB = document.createElement('button'); tryB.type = 'button'; tryB.className = 'wr-try'; tryB.setAttribute('aria-label','Try on ' + t.outfitEn); tryB.setAttribute('aria-pressed','false');
          tryB.addEventListener('click',() => tryOn(t.id));
          const buy = document.createElement('button'); buy.type = 'button';
          buy.className = 'buy' + (session.coins() < price ? ' short' : '');
          buy.setAttribute('aria-label','Buy ' + t.outfitEn + ' for ' + price + ' coins');
          buy.innerHTML = session.coinIcon() + '<span>' + price + '</span>';
          buy.addEventListener('click',() => {
            const r = session.buy(t.id,t.outfitEn);
            if (!r || !r.ok) { session.fx('error'); buy.classList.remove('nope'); void buy.offsetWidth; buy.classList.add('nope'); return; }
            session.fx('cash'); equip(t.id);
          });
          tryB.append(pic); c.append(tryB,name,buy); cardList.append(c);
        }
        settle();
      } catch {
        if (n !== version) return;
        panel.style.minHeight = '';
        panel.append(button('Reload outfits',() => draw()));
      }
    }
    draw();
  }
  function isTheme(id) { return id === '' || Boolean(catalog && catalog.some(t => t.id === id)); }
  window.PetWardrobe = {connect,observe,mount,watchWalk,playAction,snapshotAttrs,isTheme};
})();
