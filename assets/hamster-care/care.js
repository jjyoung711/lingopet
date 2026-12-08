/* LingoPet. A hamster has one dry dish and one in-room water bottle. */
(() => {
  'use strict';
  const art = window.LingoPetHamsterGeometry;
  const path = 'assets/hamster-care/';
  const clamp = (value, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, value));
  const ease = t => t * t * (3 - 2 * t);
  const images = new Map();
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
      if (f.sp !== 'hamster' || !(f.dish || f.id === 'ham.bowl')) continue;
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
  function bottle(g, rect, source, rig, level, opened) {
    g.save(); g.translate(rect.x,rect.y); g.scale(rect.w,rect.h);
    if (rig.cap && opened > 0) {
      g.save(); g.beginPath(); g.rect(-1,-1,3,3);
      const cap = rig.cap; g.moveTo(...cap[0]); cap.slice(1).forEach(p => g.lineTo(...p)); g.closePath();
      g.clip('evenodd'); g.drawImage(source,0,0,1,1); g.restore();
      oval(g,rig.inlet[0],rig.inlet[1]+.018,.125,.024,'#bbc4c4');
      oval(g,rig.inlet[0],rig.inlet[1]+.019,.099,.013,'#edf4f3');
      g.save(); g.translate(-.22*opened,-.13*opened); polygon(g,rig.cap); g.clip();
      g.drawImage(source,0,0,1,1); g.restore();
    } else g.drawImage(source,0,0,1,1);
    if (level>0) {
      const ys=rig.tank.map(p=>p[1]), lo=Math.max(...ys), top=lo-(lo-Math.min(...ys))*level;
      g.save(); polygon(g,rig.tank); g.clip();
      g.fillStyle='rgba(88,182,223,.69)'; g.fillRect(0,top,1,1-top);
      g.fillStyle='rgba(193,239,255,.95)'; g.fillRect(0,top,1,.009); g.restore();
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
    const {stage,target,pet,breed,age,kind,style,bottleKey,approach,alive,sound,onPhase} = options;
    const water=kind==='water', key=[breed,age,kind].join('-'), poses=art.poses[key];
    const rig=water ? art.bottles[bottleKey] : art.bowls[style] || art.bowls.basic;
    if (!rig || !poses || !target) return false;
    const original=target.querySelector('img');
    if (water && !original) return false;
    const [sheet,jug,base]=await Promise.all([
      loadImage(path+'poses/'+key+'.webp'),water?loadImage(path+'pitcher.webp'):null,
      water?loadImage(original.currentSrc||original.src):null
    ]);
    if (!alive() || !target.isConnected) return false;
    const canvas=document.createElement('canvas');canvas.className='hamster-care-animation';
    canvas.setAttribute('aria-hidden','true');
    canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:45;pointer-events:none';
    stage.appendChild(canvas);
    const g=canvas.getContext('2d');
    const oldPet=pet.style.visibility, oldBase=original && original.style.visibility;
    let raf=0,active=true, animationError;
    let interrupt; const interrupted=new Promise(resolve=>{interrupt=resolve;});
    const onAbort=()=>interrupt(false);
    if(options.signal)options.signal.addEventListener("abort",onAbort,{once:true});
    const st={level:0,cap:0,pour:0,actor:false,f:0,retract:0,dir:1,dpr:1};
    const ok=()=>active && !animationError && alive() && stage.isConnected && target.isConnected;
    function coords() {
      const b=stage.getBoundingClientRect(),r=target.getBoundingClientRect();
      const rect={x:r.left-b.left,y:r.top-b.top,w:r.width,h:r.height},at=p=>[rect.x+p[0]*r.width,rect.y+p[1]*r.height];
      const pt=water ? at(rig.tip) : at(rig.opening);
      return {b,rect,pt,inlet:water?at(rig.inlet):pt};
    }
    const scale=()=>options.petHeight()/poses.height;
    function center(c,frame,direction) {
      const m=poses.mouth[frame],s=scale(),pull=water?st.retract:0;
      return {x:c.pt[0]-direction*((m[0]-256)*s+pull),
        feet:c.pt[1]+(poses.floor-m[1])*s+pull*.25};
    }
    function draw() {
      const c=coords(), {b,rect,pt}=c;
      st.dpr=Math.min(2,window.devicePixelRatio||1);
      const w=Math.max(1,Math.round(b.width*st.dpr)),h=Math.max(1,Math.round(b.height*st.dpr));
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
      g.setTransform(w/(b.width||1),0,0,h/(b.height||1),0,0);g.clearRect(0,0,b.width,b.height);
      if(water)bottle(g,rect,base,rig,st.level,st.cap);
      else if(st.level>0)dish(g,rect,rig.opening,st.level);
      pour(g,st,rect,c.inlet,jug,b.height,water);
      if(st.actor) {
        const s=scale(), f=st.f, anchor=poses.mouth[f],pull=st.retract;
        g.save();g.translate(pt[0]-st.dir*pull,pt[1]+pull*.25);g.scale(st.dir*s,s);
        g.drawImage(sheet,f*512,0,512,512,-anchor[0],-anchor[1],512,512);g.restore();
      }
    }
    function paint() {
      if(!ok())return;
      try { draw(); raf=requestAnimationFrame(paint); } catch(e) { animationError=e; }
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
      const c=coords(), s=scale(), reach=water?2:1;
      const fitError=d=>{
        const x=center(c,reach,d).x;
        return Math.max(0, -x+s*210, x+s*210-c.b.width);
      };
      st.dir=fitError(-1)+1<fitError(1)?-1:1;
      const aim=center(c,reach,st.dir);
      await Promise.race([approach(aim.x,aim.feet,st.dir),interrupted]);
      if(!ok())return false;
      phase(water?'drink':'eat');
      pet.style.visibility='hidden'; st.f=1;st.actor=true;st.retract=water?3:0;
      if(!await animate(170,t=>{st.retract=(1-t)*3;}))return false;
      sound(water?'drink':'eat');
      for(let i=0;i<4;i++) {
        st.f=water?2:1;st.retract=0;
        if(!await animate(205,t=>{st.level=1-(i+ease(t))/4;}))return false;
        st.f=water?3:2;
        if(!await animate(185,t=>{st.retract=Math.sin(t*Math.PI)*(water?2:1);} ))return false;
      }
      st.level=0;
      if(!await animate(140,t=>{st.retract=t*3;}))return false;
      phase('done');return true;
    } finally {
      active=false;cancelAnimationFrame(raf);canvas.remove();
      if(options.signal)options.signal.removeEventListener("abort",onAbort);
      if(original)original.style.visibility=oldBase;
      pet.style.visibility=oldPet;
    }
  }
  window.LingoPetHamsterCare={register, itemFor, starter, play};
})();
