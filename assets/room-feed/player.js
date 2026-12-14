/* Play the drawn food and drink cells in the existing room sprite's coordinate system. */
(() => {
  'use strict';
  const assetRoot = new URL('.', document.currentScript.src);
  const atlases = new Map();
  let manifestRequest;

  function manifest() {
    if (!manifestRequest) {
      manifestRequest = fetch(new URL('frames.json', assetRoot)).then(response => {
        if (!response.ok) throw new Error('Feeding poses could not be loaded');
        return response.json();
      }).catch(error => { manifestRequest = null; throw error; });
    }
    return manifestRequest;
  }

  function atlas(path) {
    if (atlases.has(path)) return atlases.get(path);
    const image = new Image();
    image.src = new URL(path, location.href).href;
    const load = image.decode().then(() => image).catch(error => {
      atlases.delete(path);
      throw error;
    });
    // Limit decoded bitmap retention, especially for the iPad's standalone PWA.
    if (atlases.size >= 2) atlases.delete(atlases.keys().next().value);
    atlases.set(path, load);
    return load;
  }

  async function prepare(breed, age, kind) {
    const data = await manifest();
    const definition = data.actions?.[`${breed}@${age}`]?.[kind];
    if (!definition || definition.frames.length < 6) throw new Error('Feeding frame sequence is incomplete');
    const {size, grid, sequence} = data;
    const padding = definition.padding ?? data.padding ?? 0;
    const image = await atlas(definition.src);
    if (image.naturalWidth !== grid[0] * size || image.naturalHeight !== grid[1] * size) {
      throw new Error('Feeding atlas dimensions do not match the frame grid');
    }
    return {...definition, sequence: definition.sequence ?? sequence, size, grid, padding, image, breed, age, kind};
  }

  function mount(sprite, art) {
    const layer = document.createElement('span');
    layer.className = 'lp-feed-actor';
    layer.setAttribute('aria-hidden', 'true');
    layer.setAttribute('data-outfit-off', '');
    const appearance = getComputedStyle(sprite);
    for (const key of ['transform', 'transformOrigin']) {
      layer.style[key] = sprite.style[key] || appearance[key];
    }
    const fill = 1 - 2 * art.padding;
    const width = parseFloat(appearance.width) / fill, height = parseFloat(appearance.height) / fill;
    layer.style.width = width + 'px';
    layer.style.height = height + 'px';
    layer.style.left = parseFloat(appearance.left) - art.padding * width + 'px';
    layer.style.top = parseFloat(appearance.top) - art.padding * height + 'px';
    if (appearance.filter !== 'none') layer.style.filter = appearance.filter;
    const [columns, rows] = art.grid;
    layer.style.backgroundImage = `url("${art.image.src}")`;
    layer.style.backgroundSize = `${columns * 100}% ${rows * 100}%`;
    layer.hidden = true;
    sprite.after(layer);
    const previous = sprite.style.visibility;

    function show(index) {
      const frame = art.frames[index];
      if (!frame) throw new Error('Invalid food or drink pose');
      layer.dataset.frame = String(index);
      // Using the live idle cel at both ends preserves even wardrobe and wet-fur filters.
      layer.hidden = index === 0;
      sprite.style.visibility = index === 0 ? previous : 'hidden';
      layer.style.backgroundPosition = `${(index % columns) * 100 / (columns - 1)}% ${Math.floor(index / columns) * 100 / (rows - 1)}%`;
      return frame;
    }

    function remove() {
      sprite.style.visibility = previous;
      layer.remove();
    }

    return {show, remove, layer};
  }

  window.LingoPetFeedingFrames = {prepare, mount};
})();
