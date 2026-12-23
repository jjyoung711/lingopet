/*
 * Feeding is staged around the bowl already in the room. All world values
 * are CSS pixels from the room stage; animation landmarks are source-cell UVs.
 */
(function (root) {
  'use strict';

  const ROWS = 112;
  const TAU = Math.PI * 2;
  const RIM_ANGLES = [0, .14, -.14, .29, -.29, .44, -.44, .61, -.61, .79, -.79,
    .96, -.96, 1.14, -1.14, 1.31, -1.31, 1.5, -1.5, 1.68, -1.68, 1.9, -1.9, 2.1, -2.1, 2.35, -2.35];
  const cache = new WeakMap();
  const clamp = (value, lower, upper) => Math.min(upper, Math.max(lower, value));

  function normalizedRows(image, crop = null) {
    const canvas = document.createElement('canvas');
    canvas.width = 176;
    canvas.height = ROWS;
    const context = canvas.getContext('2d', {willReadFrequently:true});
    if (!context) return null;
    if (crop) context.drawImage(image, ...crop, 0, 0, canvas.width, canvas.height);
    else context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const {data} = context.getImageData(0, 0, canvas.width, canvas.height);
    return Array.from({length:canvas.height}, (_, y) => {
      const row = [(y + .5) / canvas.height];
      let start = -1;
      for (let x = 0; x <= canvas.width; x++) {
        const opaque = x < canvas.width && data[(y * canvas.width + x) * 4 + 3] >= 120;
        if (opaque && start < 0) start = x;
        if (!opaque && start >= 0) {
          if (x - start > 1) row.push(start / canvas.width, x / canvas.width);
          start = -1;
        }
      }
      return row;
    });
  }

  async function imageRows(art, atlas, source) {
    if (art.matches('img')) {
      if (!art.complete || !art.naturalWidth) await art.decode();
      return art.naturalWidth ? normalizedRows(art) : null;
    }
    const image = new Image();
    if (atlas) {
      const view = atlas.ownerSVGElement?.viewBox.baseVal;
      if (!view?.width || !view.height) return null;
      image.src = source;
      await image.decode();
      const width = atlas.width.baseVal.value || image.naturalWidth;
      const height = atlas.height.baseVal.value || image.naturalHeight;
      const sx = image.naturalWidth / width, sy = image.naturalHeight / height;
      return normalizedRows(image, [view.x * sx, view.y * sy, view.width * sx, view.height * sy]);
    }
    const clone = art.cloneNode(true);
    const view = clone.viewBox.baseVal;
    if (!view.width || !view.height) return null;
    clone.setAttribute('width', view.width);
    clone.setAttribute('height', view.height);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], {type:'image/svg+xml'}));
    try {
      image.src = url;
      await image.decode();
      return normalizedRows(image);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function fixtureRows(element, stageRect) {
    const art = element?.matches('img,svg') ? element : element?.querySelector('img,svg');
    if (!art) return null;
    const atlas = art.querySelector('image');
    const src = art.currentSrc || art.src || atlas?.href.baseVal || 'inline';
    let entry = cache.get(art);
    if (!entry || entry.src !== src) {
      const data = imageRows(art, atlas, src).catch(() => null);
      entry = {src, data};
      cache.set(art, entry);
    }
    const data = await entry.data;
    if (!data || !art.isConnected) return null;
    const rect = art.getBoundingClientRect(), left = rect.left - stageRect.left, top = rect.top - stageRect.top;
    if (!(rect.width > 0) || !(rect.height > 0)) return null;
    return {
      step:rect.height / ROWS,
      rows:data.map(([y, ...runs]) => [top + y * rect.height, ...runs.map(value => left + value * rect.width)]),
    };
  }

  // Keep empty scanlines in sampled fixtures so a lookup by vertical
  // coordinate cannot accidentally make an empty gap look solid.
  function fixtureFor(spot) {
    const rows = spot.silhouette?.rows?.length ? spot.silhouette.rows : null;
    if (rows) {
      const stride = spot.silhouette.step || (rows[rows.length - 1][0] - rows[0][0]) / (rows.length - 1);
      if (stride > 0) {
        const top = rows[0][0] - stride / 2;
        const runs = rows.map(row => row.slice(1)), empty = [];
        return (y) => runs[Math.floor((y - top) / stride)] || empty;
      }
    }
    const bounds = spot.bounds;
    if (!bounds) return () => [];
    const boxes = spot.solidRects?.length ? spot.solidRects : [bounds];
    return (y) => boxes.filter(rect => y >= rect.top && y <= rect.bottom).flatMap(rect => [rect.left, rect.right]);
  }

  function withoutNozzleShaft(fixtureAt, rectangles) {
    if (!rectangles?.length) return null;
    return (y) => {
      let runs = fixtureAt(y);
      for (const cut of rectangles) {
        if (y < cut.top || y > cut.bottom) continue;
        const pieces = [];
        for (let i = 0; i < runs.length; i += 2) {
          const left = runs[i], right = runs[i + 1];
          if (cut.right <= left || cut.left >= right) pieces.push(left, right);
          else {
            if (cut.left > left) pieces.push(left,cut.left);
            if (cut.right < right) pieces.push(cut.right,right);
          }
        }
        runs = pieces;
      }
      return runs;
    };
  }

  function spacing(rows, fallback) {
    let step = Infinity;
    for (let i = 1; i < rows.length; i++) {
      const delta = rows[i][0] - rows[i - 1][0];
      if (delta > 0) step = Math.min(step, delta);
    }
    return Number.isFinite(step) ? step : fallback;
  }

  function frameData(frame, halfActorHeight, bodyside) {
    const rows = Array.isArray(frame.rows) ? frame.rows : [];
    const body = Array.isArray(frame.bodyRows) ? frame.bodyRows : [];
    const stripe = spacing(rows, .018);
    const bodyStripe = spacing(body, stripe);
    if (rows.length && body.length) return {rows, body, stripe, bodyStripe, mouth:frame.mouth};
    // Fallback for a different revision: protect the fixed trunk and paws
    // even when the source has only one alpha span per scanline.
    const solid = rows.length ? rows.filter(row => row[0] > halfActorHeight) : [];
    if (rows.length) return {rows, body:solid, stripe, bodyStripe, mouth:frame.mouth};
    const leading = frame.mouth?.[0] ?? .5;
    const bodyLeft = bodyside < 0 ? leading + .012 : Math.max(.16, leading - .45);
    const bodyRight = bodyside < 0 ? Math.min(.84, leading + .45) : leading - .012;
    const implicit = Array.from({length:18}, (_, i) => [.61 + i * .019, bodyLeft, bodyRight]);
    return {rows:implicit, body:implicit, stripe:.019, bodyStripe:.019, mouth:frame.mouth};
  }

  function rimDistance(poly, x, y) {
    if (!Array.isArray(poly) || poly.length < 3) return 1;
    let crossing = Infinity;
    for (let i = 0; i < poly.length; i++) {
      const [a, b] = poly[i].map(value => value / 50 - 1);
      const [c, d] = poly[(i + 1) % poly.length].map(value => value / 50 - 1);
      const dx = c - a, dy = d - b, determinant = x * dy - y * dx;
      if (Math.abs(determinant) < 1e-6) continue;
      const t = (a * dy - b * dx) / determinant;
      const u = (a * y - b * x) / determinant;
      if (t > 0 && u >= 0 && u <= 1) crossing = Math.min(crossing, t);
    }
    return Number.isFinite(crossing) ? crossing : 1;
  }

  function contactCandidates(spot, facing, width, seed = null) {
    const candidates = [];
    if (spot.type === 'nozzle') {
      const contact = spot.tip || spot.center;
      const side = spot.side === -1 || spot.side === 1 ? spot.side : -facing;
      const lx = -facing === side ? side : -facing;
      const offsets = [[0,0],[.017,0],[.028,.011],[.041,.014],[.031,.029],[.018,.040],[0,.042]];
      return offsets.map(([dx,dy]) => {
        const mouth = [contact[0] + lx * width * dx, contact[1] + width * dy];
        return {contact, mouth, turn:lx === side ? 0 : .22, gap:Math.hypot(dx,dy) * width};
      });
    }
    const [cx, cy] = spot.center;
    const rx = Math.max(1, spot.rx || 1), ry = Math.max(1, spot.ry || 1);
    const baseAngle = facing >= 0 ? Math.PI : 0;
    if (seed) {
      const dx = seed.mouthContact[0] - seed.contact[0];
      const dy = seed.mouthContact[1] - seed.contact[1];
      for (const shift of [-.18,-.105,-.06,-.025,0,.025,.06,.105,.18]) {
        const arc = seed.arc + shift;
        const angle = (baseAngle + arc + TAU) % TAU, vx = Math.cos(angle), vy = Math.sin(angle);
        const rim = rimDistance(spot.poly, vx, vy);
        const contact = [cx + vx * rx * rim, cy + vy * ry * rim];
        for (const offsetX of [-1.25,-.60,0,.60,1.25]) {
          for (const offsetY of [-1.25,-.60,0,.60,1.25]) {
            const x = dx + offsetX, y = dy + offsetY, gap = Math.hypot(x, y);
            if (gap > width * .118) continue;
            candidates.push({contact, mouth:[contact[0] + x, contact[1] + y], gap, turn:Math.abs(arc), arc});
          }
        }
      }
      return candidates;
    }
    const distances = [0, .015, .028, .042, .057, .075, .094, .115];
    for (const arc of RIM_ANGLES) {
      const angle = (baseAngle + arc + TAU) % TAU;
      const vx = Math.cos(angle), vy = Math.sin(angle);
      const distanceToRim = rimDistance(spot.poly, vx, vy);
      const contact = [cx + vx * rx * distanceToRim, cy + vy * ry * distanceToRim];
      for (const distance of distances) {
        const gap = distance * width;
        // The projection of a horizontal rim is shallow. Moving the mouth
        // outward diagonally follows its edge without raising the bowl.
        const mouth = [contact[0] + vx * gap, contact[1] + vy * gap * .50];
        const turn = Math.abs(arc);
        candidates.push({contact, mouth, turn, gap, arc});
      }
      // A front-facing muzzle often lowers diagonally toward a rim rather
      // than directly along the opening ellipse's outward normal.
      for (const [dx,dy] of [[0,.025],[.025,.037],[.043,.043],[.061,.045],[.045,.068],[.025,.084],[0,.09],[.081,.051],[.06,.078],[.025,.106]]) {
        const gap = Math.hypot(dx,dy) * width;
        const mouth = [contact[0] - facing * width * dx, contact[1] - width * dy];
        candidates.push({contact, mouth, turn:Math.abs(arc) + .06, gap, arc});
      }
    }
    return candidates;
  }

  function runOverlap(row, obstacles, left, width, dir, mouth, radius, minX = -Infinity, maxX = Infinity) {
    let overlap = 0;
    for (let i = 1; i < row.length; i += 2) {
      const x1 = left + dir * row[i] * width, x2 = left + dir * row[i + 1] * width;
      const lo = Math.min(x1, x2), hi = Math.max(x1, x2);
      for (let j = 0; j < obstacles.length; j += 2) {
        const from = Math.max(lo, obstacles[j], minX), to = Math.min(hi, obstacles[j + 1], maxX);
        if (to <= from) continue;
        const allowed = radius > 0 ? Math.max(0, Math.min(to, mouth + radius) - Math.max(from, mouth - radius)) : 0;
        overlap += to - from - allowed;
      }
    }
    return overlap;
  }

  function measure(rows, stride, origin, scale, dir, fixtureAt, contact, allowance, startY = -Infinity) {
    const [left, top] = origin, [width, height] = scale;
    let area = 0;
    for (const row of rows) {
      const y = top + row[0] * height;
      if (y < startY) continue;
      const obstacles = fixtureAt(y);
      if (!obstacles.length) continue;
      const gap = y - contact[1];
      const radius = Math.abs(gap) < allowance ? Math.sqrt(allowance * allowance - gap * gap) : 0;
      area += runOverlap(row, obstacles, left, width, dir, contact[0], radius) * stride * height;
    }
    return area;
  }

  function projectionAreas(frame, origin, scale, dir, fixtureAt, contact, allowance, startY) {
    const [left, top] = origin, [width, height] = scale;
    const mouth = frame.mouth || [.5,.5];
    const mx = left + dir * mouth[0] * width;
    const my = top + mouth[1] * height;
    const cheek = clamp(width * .088, 5, 18);
    const cheekBottom = my + height * .109;
    let projection = 0, outside = 0, shell = 0, faceCore = 0;
    for (const row of frame.rows) {
      const y = top + row[0] * height, obstacles = fixtureAt(y);
      if (!obstacles.length) continue;
      const total = runOverlap(row, obstacles, left, width, dir, contact[0], 0);
      if (!total) continue;
      const dy = y - contact[1];
      const radius = Math.abs(dy) < allowance ? Math.sqrt(allowance * allowance - dy * dy) : 0;
      const hard = radius > 0 ? runOverlap(row, obstacles, left, width, dir, contact[0], radius) : total;
      projection += total;
      outside += hard;
      if (y >= startY) {
        shell += hard;
        if (y <= cheekBottom && hard > 0) faceCore += runOverlap(row, obstacles, left, width, dir,
          contact[0], radius, mx - cheek, mx + cheek);
      }
    }
    const rowHeight = frame.stripe * height;
    return [projection * rowHeight, outside * rowHeight, shell * rowHeight, faceCore * rowHeight];
  }

  function approachRoute({stance, stage, actor, sprite, spot, footprint, fixtureAt, directions, currentDir, front, offsets}) {
    const start = [actor.centerX, actor.feet], finish = [stance.cx, stance.feet];
    const [width, height] = [sprite.width, sprite.height];
    const [left, top] = offsets, bounds = spot.bounds;
    const rows = footprint.body.length ? footprint.body : footprint.rows;
    if (!bounds || !rows.length) return [{cx:finish[0], feet:finish[1]}];
    const scale = [width, height];
    const back = Math.min(...rows.map(row => row[0])), frontRow = Math.max(...rows.map(row => row[0]));
    const low = Math.max(bounds.bottom - top - back * height + 5, Math.max(start[1], finish[1]));
    const high = Math.min(bounds.top - top - frontRow * height - 5, Math.min(start[1], finish[1]));
    const sameDepth = [[finish[0], start[1]], finish];
    const sameColumn = [[start[0], finish[1]], finish];
    const ways = [sameDepth, sameColumn];
    if (high > stage.height * .45) ways.push([[start[0], high], [finish[0], high], finish]);
    if (low < (stage.bottomLimit ?? stage.height * .993)) ways.push([[start[0], low], [finish[0], low], finish]);

    function score(way) {
      let previous = start, dir = currentDir || stance.dir, total = 0, worst = 0;
      for (const point of way) {
        const xSpeed = point[0] - previous[0], ySpeed = point[1] - previous[1];
        const length = Math.abs(xSpeed) + Math.abs(ySpeed);
        const samples = Math.max(1, Math.ceil(length / 5));
        const heading = Math.sign(xSpeed) * front;
        if (heading && directions.includes(heading)) dir = heading;
        for (let i = 1; i <= samples; i++) {
          const f = i / samples;
          const x = previous[0] + xSpeed * f, y = previous[1] + ySpeed * f;
          const penetration = measure(rows, footprint.bodyStripe, [x + dir * left, y + top], scale, dir, fixtureAt, [0, 0], 0);
          worst = Math.max(worst, penetration);
          total += penetration * 9 + length / samples;
        }
        previous = point;
      }
      return total + worst * 70;
    }

    const best = ways.map(way => ({way, score:score(way)})).sort((a, b) => a.score - b.score)[0].way;
    return best.filter((point, i) => {
      const last = i ? best[i - 1] : start;
      return Math.abs(last[0] - point[0]) + Math.abs(last[1] - point[1]) > .25;
    }).map(([cx, feet]) => ({cx, feet}));
  }

  function plan({stage, actor, sprite, frames, spot, directions, currentDir, mouthSide, peak, maxGap = Infinity, seed = null, occlude = 0, canStand = null}) {      // occlude: share of the bowl a drinking muzzle may cover beyond the usual (pet.js retry, mouth short of the water)
    if (!(stage?.width > 0) || !(stage?.height > 0) || !(sprite?.width > 0) || !(sprite?.height > 0) ||
      !actor || !spot?.center || !frames?.length || !directions?.length) return null;
    const foot = actor.footUV?.[1] ?? actor.footUV ?? .944;
    const {width, height} = sprite, scale = [width, height];
    const index = Number.isInteger(peak) ? peak : Math.min(4, frames.length - 1);
    const preferredFrame = frames[index];
    const l = sprite.left - actor.centerX, t = sprite.top - actor.feet;
    if (!preferredFrame?.mouth || !Number.isFinite(l) || !Number.isFinite(t)) return null;
    const front = mouthSide === -1 ? -1 : 1;
    const nozzle = spot.type === 'nozzle';
    const target = preferredFrame.touch || (nozzle ? preferredFrame.tip : null) || preferredFrame.mouth;
    const offset = [l + target[0] * width, t + target[1] * height];
    const frameMetrics = frames.map(frame => frameData(frame, .65 * foot, front));
    const absoluteFloor = spot.floor ?? spot.bounds?.bottom ?? spot.center[1] + 10;
    const fixtureAt = fixtureFor(spot);
    const headFixtureAt = nozzle ? withoutNozzleShaft(fixtureAt, spot.tubeRects) : null;
    const artBounds = spot.bounds || {left:0,top:0,right:0,bottom:0};
    let propArea = 0;
    for (let sy = artBounds.top + .5; sy < artBounds.bottom; sy += 1) {
      const runs = fixtureAt(sy);
      for (let i = 0; i < runs.length; i += 2) propArea += runs[i + 1] - runs[i];
    }
    const margin = Math.min(stage.width / 2, Math.max(3, actor.width * .49));
    const topLimit = Math.max(spot.bounds?.top ?? 0, stage.height * .48);
    const bottomLimit = stage.bottomLimit ?? stage.height * 1.035;
    const maxDepth = nozzle ? height * .66 : height * .57;
    let best = null;

    for (const dir of directions) {
      const facing = dir * front;
      const candidates = contactCandidates(spot, facing, width, seed);
      for (const candidate of candidates) {
        if (candidate.gap > maxGap) continue;
        const [mx, my] = candidate.mouth;
        const cx = mx - dir * offset[0], feet = my - offset[1];
        if (cx < margin || cx > stage.width - margin || feet < topLimit || feet > bottomLimit ||
          Math.abs(feet - absoluteFloor) > maxDepth || (canStand && !canStand(cx,feet,dir))) continue;
        const origin = [cx + dir * l, feet + t];
        const mouthRadius = clamp(Math.min(width, height) * .034, 2.1, 7.5);
        const forwardRim = nozzle ? -Infinity : Math.max(candidate.contact[1], spot.center[1]) + Math.max(spot.ry * .14, .75);
        let overlap = 0, bodyOverlap = 0, bodyWallOverlap = 0, solidOverlap = 0, faceCoreOverlap = 0, propOcclusion = 0;
        for (let i = 0; i < frames.length; i++) {
          const frame = frameMetrics[i];
          const body = measure(frame.body, frame.bodyStripe, origin, scale, dir, fixtureAt, candidate.contact, 0);
          const bodyWall = nozzle ? body : measure(frame.body, frame.bodyStripe, origin, scale, dir, fixtureAt,
            candidate.contact, 0, forwardRim);
          bodyOverlap = Math.max(bodyOverlap, body);
          bodyWallOverlap = Math.max(bodyWallOverlap, bodyWall);
          // A cheek above the rim can occlude the back of a bowl. The
          // mouth's actual contact plane may not cross its front shell.
          const [projection, outsideMuzzle, shell, core] = projectionAreas(frame, origin, scale, dir, fixtureAt,
            candidate.contact, mouthRadius, forwardRim);
          const protectedOverlap = headFixtureAt ? measure(frame.rows, frame.stripe, origin, scale, dir,
            headFixtureAt, candidate.contact, mouthRadius) : shell;
          propOcclusion = Math.max(propOcclusion, projection);
          overlap = Math.max(overlap, outsideMuzzle);
          solidOverlap = Math.max(solidOverlap, protectedOverlap);
          faceCoreOverlap = Math.max(faceCoreOverlap, nozzle ? protectedOverlap : core);
        }
        const travel = Math.abs(cx - actor.centerX);
        const depth = Math.abs(feet - absoluteFloor);
        const visiblePropFraction = propArea > 0 ? clamp(1 - propOcclusion / propArea, 0, 1) : 1;
        // Small uncovered samples handle antialiasing and sampling at a curved edge.
        const bodyClear = bodyWallOverlap < 3;
        const headClear = nozzle ? solidOverlap < 130 :      // 짧은 급수기 꼭지: 얼굴이 받침 앞에 살짝 겹쳐도 됨 (펫이 앞에 그려짐)
          (solidOverlap < 8 && visiblePropFraction > .64 - occlude) ||
          (faceCoreOverlap < 7 && visiblePropFraction > .70 - occlude) ||
          (faceCoreOverlap < 1.25 && visiblePropFraction > .66 - occlude);
        const penalty = bodyClear && headClear
          ? Math.max(0, .76 - occlude - visiblePropFraction) * 115 + bodyOverlap * .018 + overlap * .011 + (nozzle ? solidOverlap * .25 : 0)
          : 1e5 + Math.max(0, bodyWallOverlap - .8) * 90 + Math.max(0, faceCoreOverlap - 2) * 34 +
            Math.max(0, solidOverlap - 8) * (nozzle ? 12 : .38) +
            Math.max(0, .74 - visiblePropFraction) * 230 + bodyOverlap * .13 + overlap * .065;
        const score = penalty + depth * .20 + candidate.turn * 6 + candidate.gap * 21 + travel * .025 +
          (currentDir && currentDir !== dir ? 1.8 : 0);
        if (!best || score < best.score) best = {
          cx, feet, margin, dir, facing, contact:candidate.contact, mouthContact:candidate.mouth,
          overlap, bodyOverlap, bodyWallOverlap, solidOverlap, faceCoreOverlap, visiblePropFraction,
          contactIndex:index, gap:candidate.gap, stageOffset:origin, score, arc:candidate.arc, clear:bodyClear && headClear,
        };
      }
    }
    if (best && !best.clear && !nozzle && !seed && Number.isFinite(best.arc)) {
      const refined = plan({stage, actor, sprite, frames, spot, directions:[best.dir], currentDir,
        mouthSide, peak, maxGap, seed:best, occlude,canStand});
      if (refined && refined.score < best.score) return refined;
    }
    if (best) best.route = approachRoute({stance:best, stage, actor, sprite, spot, footprint:frameMetrics[0],
      fixtureAt, directions, currentDir, front, offsets:[l, t]});
    return best;
  }

  root.LingoPetFeedingPlacement = Object.freeze({fixtureRows, plan});
})(typeof window === 'undefined' ? globalThis : window);
