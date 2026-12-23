/* LingoPet. A hamster has one dry dish and one in-room water bottle. */
(() => {
  'use strict';
  const art = window.LingoPetHamsterGeometry;
  const path = 'assets/hamster-care/';
  const clamp = (value, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, value));
  const ease = t => t * t * (3 - 2 * t);
  const images = new Map();
  const silhouettes = new WeakMap();
  function loadImage(url) {
    if (!images.has(url)) {
      const im = new Image();
      const promise = new Promise((resolve, reject) => {
        const timer = setTimeout(() => done(false), 8500);
        function done(ok) {
          clearTimeout(timer);
          im.onload = im.onerror = null;
          if (ok) resolve(im);
          else { images.delete(url); reject(new Error('Could not load care artwork')); }
        }
        im.onload = () => done(true);
        im.onerror = () => done(false);
        im.src = url;
      });
      images.set(url, promise);
    }
    return images.get(url);
  }
  function register(list, shapes) {
    for (const f of list) {
      if (f.sp !== 'hamster') continue;
      if (f.bottle) {
        const rig = art.bottles[f.bowl2];
        if (rig?.size) {
          // Keep the tank at its existing room scale and center. The extra
          // transparent space is only for the longer sipper reach.
          f.img = path + 'bottles/' + f.bowl2 + '.webp';
          f.vb = rig.size.slice();
          f.w /= rig.scale;
        }
        continue;
      }
      if (!(f.dish || f.id === 'ham.bowl')) continue;
      const theme = art.bowls[f.style] ? f.style : 'basic';
      const entry = art.bowls[theme], key = 'hamster-dry-' + theme;
      const [cx, cy, rx, ry] = entry.opening;
      const outline = Array.from({length: 32}, (_, i) => {
        const angle = (i / 32) * 2 * Math.PI;
        return [cx + rx * Math.cos(angle), cy + ry * Math.sin(angle)];
      });
      f.img = path + 'bowls/' + theme + '.png';
      f.vb = entry.size.slice();
      f.bowl2 = key;
      if (f.free) f.name = 'Plain Food Bowl';
      if (f.id === 'ham.bowl') f.desc = 'A single dish for dry hamster food.';
      shapes[key] = {img:f.img, vb:f.vb, f:{p:outline,b:[cx-rx,cy-ry,cx+rx,cy+ry]}};
    }
    const base = list.find(f => f.id === 'ham.bottle.1');
    if (base) list.push({...base, id:'ham.bottle.free', name:'Plain Water Bottle', free:true, price:0});
  }
  // Placed furniture always wins. If all items are stored, take the last purchased upgrade.
  function itemFor(home, catalog, slot) {
    const ids = Object.keys(home.items).filter(id => {
      const f = catalog[id];
      return f && !f.retired && (slot === 'bottle' ? f.bottle : f.dish);
    });
    return ids.find(id => home.items[id].slot === slot) ||
      ids.sort((a,b) => Number(!!catalog[a].free) - Number(!!catalog[b].free) ||
        (home.items[b].at || 0) - (home.items[a].at || 0))[0];
  }
  function starter(home, catalog, now) {
    if (home.hamsterCareSetup === 1) return false;
    for (const [slot, free] of [['dish','ham.bowls.free'],['bottle','ham.bottle.free']]) {
      if (!itemFor(home, catalog, slot) && catalog[free]) {
        home.items[free] = {sp:'hamster',slot,at:now};
      }
    }
    home.hamsterCareSetup = 1;
    return true;
  }
  function polygon(g, points) {
    g.beginPath();
    points.forEach(([x,y], i) => { if (i) g.lineTo(x,y); else g.moveTo(x,y); });
    g.closePath();
  }
  function oval(g,x,y,rx,ry,color) {
    g.fillStyle = color; g.beginPath(); g.ellipse(x,y,rx,ry,0,0,Math.PI*2); g.fill();
  }
  function bottle(g, rect, source, rig, level, opened, bub) {      // bub: 0..1 progress of the last lick's bubbles (rollout drinking pilot), else null
    g.save(); g.translate(rect.x,rect.y); g.scale(rect.w,rect.h);
    if (rig.cap && opened > 0) {
      g.save(); g.beginPath(); g.rect(-1,-1,3,3);
      const cap = rig.cap; g.moveTo(...cap[0]); cap.slice(1).forEach(p => g.lineTo(...p)); g.closePath();
      g.clip('evenodd'); g.drawImage(source,0,0,1,1); g.restore();
      oval(g,rig.inlet[0],rig.inlet[1]+.018,.125*(rig.scale||1),.024,'#bbc4c4');
      oval(g,rig.inlet[0],rig.inlet[1]+.019,.099*(rig.scale||1),.013,'#edf4f3');
      g.save(); g.translate(-.22*opened*(rig.scale||1),-.13*opened); polygon(g,rig.cap); g.clip();
      g.drawImage(source,0,0,1,1); g.restore();
    } else g.drawImage(source,0,0,1,1);
    if (level>0) {
      const ys=rig.tank.map(p=>p[1]), lo=Math.max(...ys), top=lo-(lo-Math.min(...ys))*level;
      g.save(); polygon(g,rig.tank); g.clip();
      g.fillStyle='rgba(88,182,223,.69)'; g.fillRect(0,top,1,1-top);
      g.fillStyle='rgba(193,239,255,.95)'; g.fillRect(0,top,1,.009);
      if (bub != null && bub < 1) {      // each lick lets air in: two bubbles rise from the nozzle end of the tank to the surface
        const xs=rig.tank.map(p=>p[0]), cx=(Math.min(...xs)+Math.max(...xs))/2, k=rect.w/rect.h;
        [[-.035,.024,0],[.03,.017,.18]].forEach(([dx,r,d]) => { const q=Math.min(1,Math.max(0,(bub-d)/(1-d))); if (q<=0||q>=1) return;
          const y=lo-.025-(lo-top-.05)*q; g.globalAlpha=1-q*.6; oval(g,cx+dx+Math.sin(q*6)*.01,y,r,r*k,'rgba(236,250,255,.95)'); oval(g,cx+dx-.006,y-r*k*.3,r*.35,r*k*.35,'#ffffff'); g.globalAlpha=1; });
      }
      g.restore();
    }
    g.restore();
  }
  const kernels = Array.from({length:31},(_,i) => {
    const t=(i+.5)/31, a=i*2.399963;
    return [Math.sqrt(t)*Math.cos(a),Math.sqrt(t)*Math.sin(a),a];
  });
  function grain(g,x,y,w,angle,i) {
    g.save(); g.translate(x,y); g.rotate(angle);
    oval(g,0,0,w,w*.54,['#b88646','#ebc377','#725548','#d49c55'][i%4]);
    if (i%4===2) { g.fillStyle='#c9ac7e'; g.fillRect(-w*.63,-w*.09,w*1.27,w*.18); }
    g.restore();
  }
  function dish(g,r,opening,level) {
    const [cx,cy,rx,ry]=opening, w=r.w*rx, h=r.h*ry;
    const x=r.x+r.w*cx, y=r.y+r.h*cy;
    g.save(); g.beginPath(); g.ellipse(x,y,w,h,0,0,2*Math.PI); g.clip();
    for(let i=0;i<Math.ceil(kernels.length*level);i++) {
      const [u,v,a]=kernels[i];grain(g,x+w*.87*u,y+h*.84*v,w*.18,a,i);
    }
    g.restore();
  }
  function bottleSilhouette(source, tip) {
    if (silhouettes.has(source)) return silhouettes.get(source);
    // Read the real fixture's opacity. The tank, upright, and base can be
    // separated by transparent gaps where a hamster can put its nose.
    const w = 30, h = Math.max(1, Math.round(w * source.naturalHeight / source.naturalWidth));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const context = canvas.getContext('2d', {willReadFrequently:true});
    if (!context) return [];
    context.drawImage(source, 0, 0, w, h);
    const alpha = context.getImageData(0, 0, w, h).data;
    const rectangles = [];
    let previous = new Map();
    for (let y = 0; y < h; y++) {
      const next = new Map();
      function solid(x) {
        if (x >= w || alpha[(y * w + x) * 4 + 3] < 112) return false;
        // The first few pixels at the very end of the nozzle are a valid
        // tongue contact, while the rest of the tube remains solid.
        const dx = ((x + .5) / w - tip[0]) / .055;
        const dy = ((y + .5) / h - tip[1]) / .031;
        return dx * dx + dy * dy >= 1;
      }
      for (let x = 0; x < w;) {
        if (!solid(x)) { x++; continue; }
        const left = x++;
        while (solid(x)) x++;
        const key = left + ':' + x;
        const merged = previous.get(key);
        if (merged) merged.bottom = (y + 1) / h;
        const rect = merged || {left:left / w, top:y / h, right:x / w, bottom:(y + 1) / h};
        if (!merged) rectangles.push(rect);
        next.set(key, rect);
      }
      previous = next;
    }
    silhouettes.set(source, rectangles);
    return rectangles;
  }
  function canvasContext(canvas, width, height, ratio) {
    const w = Math.max(1, Math.round(width * ratio)), h = Math.max(1, Math.round(height * ratio));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const g = canvas.getContext('2d');
    g.setTransform(w / (width || 1), 0, 0, h / (height || 1), 0, 0);
    g.clearRect(0, 0, width, height);
    return g;
  }
  function pour(g,state,r,target,source,cheight,water) {
    const t=state.pour;
    if (t<=.05 || t>=.97) return;
    const [px,py]=target;
    const rise=clamp((t-.07)/.19), fall=clamp((.96-t)/.19);
    const k=Math.min(ease(rise),ease(fall));
    const fromY=py-Math.max(7,Math.min(cheight*.105,py*.63));
    if (water) {
      const W=Math.max(17,Math.min(r.w*.75,cheight*.14)),H=W*source.height/source.width;
      const [sx,sy]=art.pitcher.spout;
      // The spout is the pivot, so its stream ends at the same inlet while the jug tilts.
      const flip=px+W>g.canvas.width/(state.dpr||1)-3 ? -1 : 1;
      g.save(); g.globalAlpha=k; g.translate(px,fromY-4*(1-k)); g.scale(flip,1);
      g.rotate(-.72*k);g.drawImage(source,-sx*W,-sy*H,W,H);g.restore();
      const flow=clamp((t-.235)/.075)*clamp((.815-t)/.075);
      if (flow) {
        g.save();g.globalAlpha=flow;g.strokeStyle='#78c7ee';g.lineWidth=Math.max(1.9,r.w*.044);
        g.lineCap='round';g.beginPath();g.moveTo(px,fromY);g.quadraticCurveTo(px+1,(py+fromY)/2,px,fromY+(py-fromY)*clamp((t-.235)/.065));g.stroke();
        g.strokeStyle='#dbf6ff';g.lineWidth=Math.max(.65,r.w*.014);g.stroke();g.restore();
      }
    } else {
      for(let i=0;i<11;i++){
        const f=(t-.12-i*.057)/.22;
        if(f<0||f>1) continue;
        grain(g,px+Math.sin(i*4.7)*r.w*.15,fromY+(py-fromY)*f*f,r.w*.032,i+f,i);
      }
    }
  }
  async function play(options) {
    const {stage,target,kind,style,bottleKey,contact,alive,sound,onPhase} = options;
    const water = kind === 'water';
    const rig=water ? art.bottles[bottleKey] : art.bowls[style] || art.bowls.basic;
    if (!rig || !target || typeof contact !== 'function') return false;
    const original=target.querySelector('img');
    if (water && !original) return false;
    const [jug, base] = water ? await Promise.all([
      loadImage(path + 'pitcher.webp'), loadImage(original.currentSrc || original.src)
    ]) : [null, null];
    if (!alive() || !target.isConnected) return false;
    const tip = water && rig.tip;
    const solids = water ? bottleSilhouette(base, tip) : [];
    const canvas = document.createElement('canvas');
    const prop = document.createElement('canvas');
    canvas.className = 'hamster-care-animation';
    prop.className = 'hamster-care-contents';
    canvas.setAttribute('aria-hidden', 'true');
    prop.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:6;pointer-events:none';
    // Keep the liquid/food on the existing furniture layer. Only the jug and
    // small effects use the transparent stage overlay.
    const bleedX = water ? .27 : 0, bleedY = water ? .17 : 0;
    prop.style.cssText = `position:absolute;left:${-bleedX * 100}%;top:${-bleedY * 100}%;width:${(1 + bleedX) * 100}%;height:${(1 + bleedY) * 100}%;pointer-events:none`;
    if (water) prop.style.filter = getComputedStyle(original).filter;
    stage.appendChild(canvas);
    target.appendChild(prop);
    const oldBase = original && original.style.visibility;
    let raf=0,active=true, animationError;
    let interrupt; const interrupted=new Promise(resolve=>{interrupt=resolve;});
    const onAbort=()=>interrupt(false);
    if(options.signal)options.signal.addEventListener("abort",onAbort,{once:true});
    const st={level:0,cap:0,pour:0,dpr:1,pulse:null};
    const ok=()=>active && !animationError && alive() && stage.isConnected && target.isConnected;
    function coords() {
      const b=stage.getBoundingClientRect(),r=target.getBoundingClientRect();
      const rect={x:r.left-b.left,y:r.top-b.top,w:r.width,h:r.height},at=p=>[rect.x+p[0]*r.width,rect.y+p[1]*r.height];
      const pt=water ? at(tip) : at(rig.opening);
      return {b,rect,pt,inlet:water?at(rig.inlet):pt};
    }
    function getSpot() {
      const {rect,pt} = coords();
      const {x,y,w,h} = rect;
      const bounds = {left:x,top:y,right:x+w,bottom:y+h};
      if (water) {
        const place = ([left,top,right,bottom]) => ({
          left:x+left*w, top:y+top*h, right:x+right*w, bottom:y+bottom*h
        });
        return {type:'nozzle', center:pt, tip:pt, bounds, floor:y+h, side:-1, el:target,
          solidRects:solids.map(({left,top,right,bottom}) => place([left,top,right,bottom])),
          tubeRects:rig.tubeRects?.map(place) || [],
          tubeBounds:rig.tubeBounds && place(rig.tubeBounds)};
      }
      return {type:'bowl', center:pt, bounds, floor:y+h, rx:w*rig.opening[2], ry:h*rig.opening[3], el:target};
    }
    function pulse(p) {
      if (!ok()) return;
      const [x,y] = coords().pt;
      st.level = Number.isFinite(p.level) ? clamp(p.level) : Math.max(0, st.level - .25);
      if (canvas.dataset.phase === 'approach') phase(water ? 'drink' : 'eat');
      st.pulse = {x:Number.isFinite(p.x) ? p.x : x, y:Number.isFinite(p.y) ? p.y : y,
        index:Number.isFinite(p.index) ? p.index : 0, started:performance.now()};
    }
    function pulseEffects(g, p, width) {
      const t = (performance.now() - p.started) / 300;
      if (t >= 1) return;
      g.save();
      g.globalAlpha = (1-t) * .85;
      for (let i = 0; i < 3; i++) {
        const sign = i % 2 ? -1 : 1, speed = width * (.10 + i * .044);
        const x = p.x + sign * speed * t, y = p.y + speed * ((water ? 1.5 : 2) * t*t - .73*t);
        const dot = clamp(width * (.021 + i * .007), .65, 2.6);
        if (water) oval(g,x,y,dot*.76,dot,'#a2dff8');
        else grain(g,x,y,dot,sign*t*(i+1),p.index+i);
      }
      g.restore();
    }
    function draw() {
      const c=coords(), {b,rect}=c;
      st.dpr = Math.min(3, window.devicePixelRatio || 1);
      const g = canvasContext(canvas,b.width,b.height,st.dpr);
      const local = canvasContext(prop,rect.w*(1+bleedX),rect.h*(1+bleedY),st.dpr);
      const fixture = {x:rect.w*bleedX,y:rect.h*bleedY,w:rect.w,h:rect.h};
      if(water)bottle(local,fixture,base,rig,st.level,st.cap,st.pulse ? (performance.now()-st.pulse.started)/650 : null);
      else if(st.level>0)dish(local,fixture,rig.opening,st.level);
      const visualWidth = rect.w * (rig.scale || 1);
      pour(g,st,{...rect,w:visualWidth},c.inlet,jug,b.height,water);
      if(st.pulse)pulseEffects(g,st.pulse,visualWidth);
    }
    let drawFails=0;
    function paint() {
      if(!ok())return;
      // One bad frame (a browser hiccup while drawing) must not cancel the whole care; only a long run of failures does.
      try { draw(); drawFails=0; } catch(e) { window.LingoPetHamsterCare.lastError=e; if(++drawFails>45){animationError=e;return;} }
      raf=requestAnimationFrame(paint);
    }
    function animate(ms,fn) {
      return new Promise(resolve=>{
        const start=performance.now();
        const tick=now=>{
          if(!ok()){resolve(false);return;}
          const t=clamp((now-start)/ms);fn(t); if(t<1)requestAnimationFrame(tick);else resolve(true);
        };
        tick(start);
      });
    }
    function phase(name) { canvas.dataset.phase=name; if(onPhase)onPhase(name); }
    try {
      if(water)original.style.visibility='hidden';
      paint();phase('pour');sound(water?'pour_water':'kibble');
      if(!await animate(1480,t=>{
        st.pour=t;st.cap=Math.min(ease(clamp(t/.18)),ease(clamp((1-t)/.18)));
        st.level=ease(clamp((t-.26)/.5));
      }))return false;
      st.pour=st.cap=0;st.level=1;
      phase('approach');
      const completed = await Promise.race([contact(getSpot, pulse), interrupted]);
      if (!completed || !ok()) return false;
      st.level = 0;
      phase('done');return true;
    } finally {
      active=false;cancelAnimationFrame(raf);canvas.remove();prop.remove();
      if(options.signal)options.signal.removeEventListener("abort",onAbort);
      if(original)original.style.visibility=oldBase;
    }
  }
  window.LingoPetHamsterCare={register, itemFor, starter, play};
})();
