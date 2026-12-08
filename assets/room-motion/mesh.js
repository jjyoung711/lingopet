(() => {
'use strict';

const GRID = 24;
const PADDING = [.22, .22];
const imageCache = new Map();
const mounted = new WeakMap();
const mounting = new WeakMap();

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const mix = (start, end, weight) => start + (end - start) * weight;

const REST_POSE = Object.freeze({ angle: 0, lean: 0, reachX: 0, reachY: 0, shiftX: 0, shiftY: 0 });

function weightAt(y, neckY, feetY, deepBend) {
  const t = clamp((feetY - y) / (feetY - neckY), 0, 1);
  if (deepBend) {
    if (t < .1) return t * t / .18;
    if (t > .9) return 1 - (1 - t) * (1 - t) / .18;
    return (t - .05) / .9;
  }
  return t * t * (3 - 2 * t);
}

function transform(rig, pose) {
  const [neckX, neckY] = rig.neck;
  const cos = Math.cos(pose.angle);
  const sin = Math.sin(pose.angle);
  return (x, y) => {
    const weight = weightAt(y, neckY, rig.feetY, rig.deepBend);
    const dx = (x - neckX) * rig.aspect;
    const dy = y - neckY;
    const rotatedX = neckX + (dx * cos - dy * sin) / rig.aspect;
    const rotatedY = neckY + dx * sin + dy * cos;
    return [
      mix(x, rotatedX + pose.reachX, weight) + pose.shiftX,
      mix(y, rotatedY + pose.reachY, weight) + pose.shiftY,
    ];
  };
}

function meshPoint([x, y], rig, pose) {
  const move = transform(rig, pose);
  if (x < 0 || x > 1 || y < 0 || y > 1) return move(x, y);
  const left = Math.min(GRID - 1, Math.floor(x * GRID));
  const top = Math.min(GRID - 1, Math.floor(y * GRID));
  const u = x * GRID - left, v = y * GRID - top;
  const east = move((left + 1) / GRID, top / GRID);
  const south = move(left / GRID, (top + 1) / GRID);
  if (u + v <= 1) {
    const origin = move(left / GRID, top / GRID);
    return origin.map((coord, i) => coord + u * (east[i] - coord) + v * (south[i] - coord));
  }
  const corner = move((left + 1) / GRID, (top + 1) / GRID);
  return corner.map((coord, i) => coord + (1 - v) * (east[i] - coord) + (1 - u) * (south[i] - coord));
}

// Bound the bend before drawing so it cannot fold the silhouette into itself.
// The neck plane and the foot plane belong to one mesh and share vertices.
function safePose(rig, pose) {
  const safe = Object.fromEntries(Object.keys(REST_POSE).map(key =>
    [key, Number.isFinite(pose[key]) ? pose[key] : REST_POSE[key]]));
  const bendRange = rig.feetY - rig.neck[1];
  safe.angle = clamp(safe.angle, -.29, .29);
  safe.lean = clamp(safe.lean, -.65, .65);
  safe.reachX = clamp(safe.reachX, rig.deepBend ? -.20 : -.14, rig.deepBend ? .20 : .14);
  safe.reachY = clamp(safe.reachY, -bendRange * .33, bendRange * (rig.deepBend ? .64 : .46));
  safe.shiftX = clamp(safe.shiftX, -.16, .16);
  safe.shiftY = clamp(safe.shiftY, -.16, .16);
  if (safe.angle === 0 && safe.reachX === 0 && safe.reachY === 0) return safe;
  for (let pass = 0; pass < 6; pass += 1) {
    if (validMesh(rig, safe)) return safe;
    safe.angle *= .72;
    safe.reachX *= .72;
    safe.reachY *= .72;
  }
  return { ...REST_POSE, lean: safe.lean, shiftX: safe.shiftX, shiftY: safe.shiftY };
}

function determinant(a, b, c) {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

function validMesh(rig, pose) {
  const floor = .19 / (GRID * GRID);
  const firstY = Math.max(0, Math.floor(GRID * rig.neck[1]) - 1);
  const lastY = Math.min(GRID, Math.ceil(GRID * rig.feetY) + 1);
  const move = transform(rig, pose);
  function sampleRow(y) {
    return Array.from({ length: GRID + 1 }, (_, x) => move(x / GRID, y / GRID));
  }
  let upper = sampleRow(firstY);
  for (let y = firstY + 1; y <= lastY; y += 1) {
    const lower = sampleRow(y);
    for (let x = 0; x < GRID; x += 1) {
      if (determinant(upper[x], upper[x + 1], lower[x]) < floor ||
          determinant(lower[x + 1], lower[x], upper[x + 1]) < floor) return false;
    }
    upper = lower;
  }
  return true;
}

function aimPose(rig, locate, point, target, progress, motion = {}) {
  const p = clamp(progress, 0, 1);
  const pose = { ...REST_POSE, ...motion };
  const current = locate(point, rig, pose);
  const nextX = locate(point, rig, { ...pose, reachX: pose.reachX + 1 });
  const nextY = locate(point, rig, { ...pose, reachY: pose.reachY + 1 });
  const rx = nextX[0] - current[0], ry = nextX[1] - current[1];
  const ux = nextY[0] - current[0], uy = nextY[1] - current[1];
  const det = rx * uy - ry * ux;
  if (det > .0016) {
    const dx = (target[0] - current[0]) * p;
    const dy = (target[1] - current[1]) * p;
    pose.reachX += (dx * uy - dy * ux) / det;
    pose.reachY += (dy * rx - dx * ry) / det;
  }
  return pose;
}

function pivotPoint([x, y], rig, angle) {
  if (!angle) return [x, y];
  const [cx, cy] = rig.frontPaw;
  const dx = (x - cx) * rig.aspect, dy = y - cy;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  return [cx + (dx * cos - dy * sin) / rig.aspect, cy + dx * sin + dy * cos];
}

const VERTEX = `
attribute vec2 a_uv;
uniform vec3 u_rig;
uniform vec4 u_bend;
uniform vec2 u_shift;
uniform float u_aspect;
uniform bool u_deep_bend;
uniform vec2 u_pad;
varying vec2 v_uv;

void main() {
  vec2 offset = a_uv - u_rig.xy;
  offset.x *= u_aspect;
  vec2 rotated = vec2(offset.x * u_bend.x - offset.y * u_bend.y,
                      offset.x * u_bend.y + offset.y * u_bend.x);
  rotated.x /= u_aspect;
  float w = clamp((u_rig.z - a_uv.y) / (u_rig.z - u_rig.y), 0.0, 1.0);
  if (u_deep_bend) {
    if (w < 0.1) w = w * w / 0.18;
    else if (w > 0.9) w = 1.0 - (1.0 - w) * (1.0 - w) / 0.18;
    else w = (w - 0.05) / 0.9;
  } else {
    w = w * w * (3.0 - 2.0 * w);
  }
  vec2 position = mix(a_uv, u_rig.xy + rotated + u_bend.zw, w) + u_shift;
  position = (position + u_pad) / (1.0 + 2.0 * u_pad);
  gl_Position = vec4(position.x * 2.0 - 1.0, 1.0 - position.y * 2.0, 0.0, 1.0);
  v_uv = a_uv;
}
`;

const FRAGMENT = `
precision mediump float;
uniform sampler2D u_texture;
varying vec2 v_uv;
void main() { gl_FragColor = texture2D(u_texture, v_uv); }
`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(log);
  }
  return shader;
}

const quads = (() => {
  const data = [];
  for (let y = 0; y < GRID; y += 1) {
    for (let x = 0; x < GRID; x += 1) {
      const left = x / GRID;
      const right = (x + 1) / GRID;
      const top = y / GRID;
      const bottom = (y + 1) / GRID;
      data.push(left, top, right, top, left, bottom, right, top, right, bottom, left, bottom);
    }
  }
  return new Float32Array(data);
})();

// Image and canvas share the same image box. The caller can use equal padding
// around the original sprite when an action normally reaches past the box.
function createPetMesh(canvas, image, rig, { padding = [0, 0] } = {}) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return null;
  const program = gl.createProgram();
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(log);
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, quads, gl.STATIC_DRAW);
  const uv = gl.getAttribLocation(program, 'a_uv');
  gl.enableVertexAttribArray(uv);
  gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 0, 0);

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  try {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    const error = gl.getError();
    if (error !== gl.NO_ERROR) throw new Error('Pet motion texture could not be loaded');
  } catch (error) {
    gl.deleteTexture(texture);
    gl.deleteProgram(program);
    gl.deleteBuffer(buffer);
    throw error;
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(gl.getUniformLocation(program, 'u_texture'), 0);
  gl.uniform3f(gl.getUniformLocation(program, 'u_rig'), rig.neck[0], rig.neck[1], rig.feetY);
  gl.uniform1f(gl.getUniformLocation(program, 'u_aspect'), rig.aspect);
  gl.uniform1i(gl.getUniformLocation(program, 'u_deep_bend'), rig.deepBend ? 1 : 0);
  gl.uniform2f(gl.getUniformLocation(program, 'u_pad'), ...padding);
  const bend = gl.getUniformLocation(program, 'u_bend');
  const shift = gl.getUniformLocation(program, 'u_shift');
  const [maxWidth, maxHeight] = gl.getParameter(gl.MAX_VIEWPORT_DIMS);
  gl.clearColor(0, 0, 0, 0);

  return {
    resize(cssWidth, cssHeight, dpr = globalThis.devicePixelRatio || 1) {
      const scale = Math.min(dpr, maxWidth / cssWidth, maxHeight / cssHeight);
      const width = Math.max(1, Math.round(cssWidth * scale));
      const height = Math.max(1, Math.round(cssHeight * scale));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
    },
    draw(pose) {
      if (gl.isContextLost()) return false;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4f(bend, Math.cos(pose.angle), Math.sin(pose.angle), pose.reachX, pose.reachY);
      gl.uniform2f(shift, pose.shiftX, pose.shiftY);
      gl.drawArrays(gl.TRIANGLES, 0, quads.length / 2);
      return true;
    },
    dispose() {
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}

// Safari and low-memory devices can decline a WebGL context. Row strips share
// source and destination edges, keeping the original head and body continuous.
function createStripRenderer(canvas, image, rig, padding) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const strips = Math.min(GRID, image.height);
  const rows = Array.from({ length: strips + 1 }, (_, i) => Math.round(image.height * i / strips));
  function locate([x, y], ignoredRig, pose) {
    const move = transform(rig, pose);
    const sourceY = y * image.height;
    if (sourceY <= 0 || sourceY >= image.height) {
      const [mx, my] = move(.5, y);
      return [mx + x - .5, my];
    }
    let i = Math.min(strips - 1, Math.floor(y * strips));
    if (sourceY < rows[i]) i -= 1;
    if (sourceY > rows[i + 1]) i += 1;
    const t = (sourceY - rows[i]) / (rows[i + 1] - rows[i]);
    const start = move(.5, rows[i] / image.height);
    const end = move(.5, rows[i + 1] / image.height);
    return [x + mix(start[0], end[0], t) - .5, mix(start[1], end[1], t)];
  }
  return {
    locate,
    resize(width, height, dpr) {
      const scale = Math.min(dpr, 3072 / width, 3072 / height);
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
    },
    draw(pose) {
      const xScale = canvas.width / (1 + padding[0] * 2);
      const yScale = canvas.height / (1 + padding[1] * 2);
      const locateRow = transform(rig, pose);
      let start = locateRow(.5, 0);
      ctx.resetTransform();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingQuality = 'medium';
      for (let i = 0; i < strips; i += 1) {
        const end = locateRow(.5, rows[i + 1] / image.height);
        const height = rows[i + 1] - rows[i];
        // Overlap by one backing pixel. Copying from the same texture avoids a
        // visible clear seam between two fractional-pixel Canvas2D draws.
        const drawHeight = Math.min(height + 1, image.height - rows[i]);
        ctx.setTransform(xScale / image.width, 0, (end[0] - start[0]) * xScale / height,
          (end[1] - start[1]) * yScale / height, (padding[0] + start[0] - .5) * xScale,
          (padding[1] + start[1]) * yScale);
        ctx.drawImage(image, 0, rows[i], image.width, drawHeight, 0, 0, image.width, drawHeight);
        start = end;
      }
      return true;
    },
    dispose() {},
  };
}

function decode(src) {
  if (!imageCache.has(src)) {
    if (imageCache.size >= 4) imageCache.delete(imageCache.keys().next().value);
    const promise = new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = src;
    });
    imageCache.set(src, promise);
    promise.catch(() => {
      if (imageCache.get(src) === promise) imageCache.delete(src);
    });
  }
  return imageCache.get(src);
}

function isolateCell(image, cell, crop) {
  const width = image.naturalWidth || image.width;
  const height = image.naturalHeight || image.height;
  if (cell && !crop) {
    const { cols, rows, col, row } = cell;
    const left = Math.round(col * width / cols), top = Math.round(row * height / rows);
    crop = [left, top, Math.round((col + 1) * width / cols) - left, Math.round((row + 1) * height / rows) - top];
  }
  if (!crop) crop = [0, 0, width, height];
  const [x, y, w, h] = crop;
  if (![x, y, w, h].every(Number.isFinite) || w < 1 || h < 1 || x < 0 || y < 0 ||
      x + w > width || y + h > height) return null;
  // Copy at native size. Using only this cell as the texture prevents a
  // neighboring expression from leaking through the sampling filter.
  const source = document.createElement('canvas');
  source.width = w;
  source.height = h;
  const ctx = source.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(image, x, y, w, h, 0, 0, w, h);
  return source;
}

/**
 * Mount over a CSS background sprite. cell is {src,cols,rows,col,row},
 * or pass a decoded HTMLImage/Canvas with an optional pixel crop rectangle.
 * landmarks/anchors contain neck:[x,y], feetY, and optional frontPaw:[x,y] and
 * deepBend, all in normalized unflipped cell space. Set offsets in cell
 * fractions and angles in radians. lean rotates the unbroken sprite around the
 * front paw. point() returns the posed location in the same coordinate space.
 */
async function mount({ sprite, cell, image, crop, landmarks, anchors, padding = PADDING }) {
  if (!sprite?.isConnected || (!image && !cell?.src)) return null;
  const rig = { ...(landmarks || anchors) };
  if (!rig.neck?.every(Number.isFinite) || !Number.isFinite(rig.feetY) ||
      rig.neck[1] + .025 >= rig.feetY) return null;
  const token = {};
  mounting.set(sprite, token);
  let source;
  try {
    source = isolateCell(image || await decode(cell.src), cell, crop);
  } catch {
    if (mounting.get(sprite) === token) mounting.delete(sprite);
    return null;
  }
  if (mounting.get(sprite) !== token || !sprite.isConnected || !source) return null;
  mounting.delete(sprite);
  mounted.get(sprite)?.destroy();
  rig.aspect = source.width / source.height;
  if (!rig.frontPaw?.every(Number.isFinite) || rig.frontPaw.length !== 2) {
    rig.frontPaw = [rig.neck[0], rig.feetY];
  }

  const wrapper = document.createElement('span');
  const original = getComputedStyle(sprite);
  wrapper.className = 'lp-room-motion';
  wrapper.setAttribute('aria-hidden', 'true');
  Object.assign(wrapper.style, {
    position: 'absolute', display: 'block', pointerEvents: 'none', overflow: 'visible',
    visibility: 'hidden',
  });
  for (const prop of ['left', 'top', 'width', 'height', 'transform', 'transformOrigin', 'filter', 'zIndex']) {
    wrapper.style[prop] = sprite.style[prop] || original[prop];
  }
  sprite.after(wrapper);
  const pivot = document.createElement('span');
  Object.assign(pivot.style, {
    position: 'absolute', inset: '0', display: 'block', pointerEvents: 'none', overflow: 'visible',
    transformOrigin: rig.frontPaw.map(value => value * 100 + '%').join(' '),
  });
  wrapper.append(pivot);
  const originalVisibility = sprite.style.getPropertyValue('visibility');
  const originalPriority = sprite.style.getPropertyPriority('visibility');
  const motionPreference = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  let canvas;
  let renderer;
  let destroyed = false;
  let pose = REST_POSE;
  let displaced = false;
  let size = null;
  let lastDpr = 0;
  let locate = meshPoint;
  const movedPoint = (point, rig, pose) => pivotPoint(locate(point, rig, pose), rig, pose.lean);

  function newCanvas() {
    canvas?.removeEventListener('webglcontextlost', lost);
    canvas?.remove();
    canvas = document.createElement('canvas');
    Object.assign(canvas.style, {
      position: 'absolute', display: 'block', pointerEvents: 'none',
      left: -padding[0] * 100 + '%', top: -padding[1] * 100 + '%',
      width: (1 + padding[0] * 2) * 100 + '%', height: (1 + padding[1] * 2) * 100 + '%',
    });
    pivot.append(canvas);
  }
  function setupFallback() {
    renderer?.dispose();
    newCanvas();
    renderer = createStripRenderer(canvas, source, rig, padding);
    locate = renderer?.locate || meshPoint;
    lastDpr = 0;
  }
  function lost(event) {
    event.preventDefault();
    setupFallback();
    paint();
  }
  newCanvas();
  if (!motionPreference?.matches) {
    try { renderer = createPetMesh(canvas, source, rig, { padding }); } catch { renderer = null; }
    if (renderer) canvas.addEventListener('webglcontextlost', lost);
    else setupFallback();
  }

  function show(showMotion) {
    if (displaced === showMotion) return;
    displaced = showMotion;
    wrapper.style.visibility = showMotion ? 'visible' : 'hidden';
    if (showMotion) sprite.style.setProperty('visibility', 'hidden', 'important');
    else if (originalVisibility) sprite.style.setProperty('visibility', originalVisibility, originalPriority);
    else sprite.style.removeProperty('visibility');
  }
  function measure() {
    size = [parseFloat(getComputedStyle(canvas).width), parseFloat(getComputedStyle(canvas).height)];
    lastDpr = 0;
  }
  function paint() {
    if (!renderer || motionPreference?.matches || !Object.values(pose).some(Boolean)) {
      show(false);
      return;
    }
    if (size === null) measure();
    const dpr = globalThis.devicePixelRatio || 1;
    if (!(size[0] > 0 && size[1] > 0)) {
      show(false);
      return;
    }
    if (lastDpr !== dpr) {
      renderer.resize(size[0], size[1], dpr);
      lastDpr = dpr;
    }
    pivot.style.transform = pose.lean ? 'rotate(' + pose.lean + 'rad)' : '';
    show(renderer.draw(pose));
  }
  function onResize() {
    measure();
    paint();
  }
  const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(onResize) : null;
  resize?.observe(wrapper);
  const controller = {
    set(values = REST_POSE) {
      if (destroyed) return;
      pose = safePose(rig, values);
      paint();
    },
    aim(point, target, progress = 1, motion) {
      controller.set(aimPose(rig, movedPoint, point, target, progress, motion));
      return controller.point(point);
    },
    point(point) {
      return displaced ? movedPoint(point, rig, pose) : [...point];
    },
    transformPoint(point) { return controller.point(point); },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      resize?.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      renderer?.dispose();
      show(false);
      wrapper.remove();
      if (mounted.get(sprite) === controller) mounted.delete(sprite);
    },
  };
  mounted.set(sprite, controller);
  return controller;
}

globalThis.LingoPetRoomMesh = Object.freeze({ mount, rest: REST_POSE });
})();
