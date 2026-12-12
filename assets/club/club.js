/* LingoPet Club. Ground positions use 0–1 scene coordinates, sprite anchors use the visible frame. */
(() => {
  'use strict';
  const W=900,H0=660,FL0=.459;let H=H0,FL=FL0,K=1;
  const CLUB_V=.79,CLUB_YOUNG=1.4;      // 323: 피크닉 펫 틀 안에서 몸이 차지하는 비율(아기 햄스터로 맞춤) · 청년은 아기보다 1.4배 (캠핑장에서 잰 비율)
  const fy=v=>v<=FL0?v*FL/FL0:FL+(v-FL0)*(1-FL)/(1-FL0);      // 원래(660) 무대의 높이 비율 → 지금 무대 (벽·바닥 경계 FL 기준)
  function setHeight(h){H=Math.round(Math.max(H0,Math.min(2400,Number(h)||H0)));const hb=Math.max(H0,H*.72);FL=FL0*hb/H;K=1+.32*Math.min(1,(H-H0)/440);return H;}
  const families=['mirrorball','stage','machine','pole','roulette'];
  const defaults={
    roulette:{x:.13,y:.62,w:.175,h:.31},
    mirrorball:{x:.49,y:.004,w:.165,h:.252},
    stage:{x:.28,y:.805,w:.44,h:.282},
    machine:{x:.851,y:.738,w:.192,h:.356},
    pole:{x:.626,y:.885,w:.156,h:.435}
  };
  const durations={mirrorball:2.75,stage:6.0,machine:3.8,pole:5.25};
  const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n));
  const unit=n=>n-Math.floor(n);
  const ease=n=>{n=clamp(n);return n*n*(3-2*n);};
  const mix=(a,b,q)=>a+(b-a)*q;
  const lerp=(a,b,q)=>({x:mix(a.x,b.x,q),y:mix(a.y,b.y,q)});
  const copy=p=>({x:p.x,y:p.y});
  const ageKey=k=>k==='young'||k==='adult'?'adult':k==='baby'?'baby':null;
  const pair=(pt,fallback)=>Array.isArray(pt)&&pt.length>=2?pt:fallback;
  const validPos=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);

  function placed(furniture,theme,placements){
    const entries=new Map(furniture.items.map(i=>[i.id,i]));
    const list=placements??families.map(fam=>({id:'club.'+theme+'.'+fam}));
    return list.map(p=>{
      const d=entries.get(p.id);
      if(!d)throw new RangeError('Unknown club item '+p.id);
      const def=defaults[d.fam],[l,t,r,b]=d.bounds;
      const wanted=Number.isFinite(p.width)?p.width:null;
      const side=wanted===null?K*Math.min(W*def.w/Math.max(.01,r-l),H0*def.h/Math.max(.01,b-t)):W*wanted/Math.max(.01,r-l);
      const gx=(Number.isFinite(p.x)?p.x:def.x)*W;
      const gy=(Number.isFinite(p.y)?p.y:(d.fam==='mirrorball'?def.y:fy(def.y)))*H;
      const anchor=d.fam==='mirrorball'?[(l+r)/2,t]:d.ground;
      const x=gx-anchor[0]*side,y=gy-anchor[1]*side;
      const point=uv=>({x:(x+uv[0]*side)/W,y:(y+uv[1]*side)/H});
      return {item:d,id:p.instanceId||d.id,fam:d.fam,side,x,y,point,anchor:{x:gx/W,y:gy/H},
        z:d.fam==='mirrorball'?-5:gy/H,bounds:[x+l*side,y+t*side,x+r*side,y+b*side]};
    });
  }

  function bind(o){
    const breed=o.pets.pets[o.breed],age=ageKey(o.age);
    if(!breed||!breed.stages[age])throw new RangeError('Unknown club pet '+o.breed+'/'+o.age);
    const items=placed(o.furniture,o.theme,o.placements);
    const frames=breed.stages[age].frames;
    const scale=petScale(o.breed,breed,age,frames);
    const room={items,breed:o.breed,age,theme:o.theme,pet:breed,frames,scale,background:o.background,art:o.art,
      petImage:o.petImage,rest:validPos(o.rest)?copy(o.rest):{x:.47,y:fy(.93)}};
    return room;
  }

  function petScale(name,breed,age,frames){
    /* 323: 바닷가·캠핑장과 같은 크기 — 피크닉과 같은 식(무대 높이 × 0.3 · 기준 폭 × 0.15, 모든 동물 같음)에 보이는 몸 비율을 곱함
       (예전: 햄스터 81·토끼 108·고양이 113·강아지 122 × 폭 기준 → 햄스터가 바닷가보다 훨씬 작았음) */
    const frame=Math.min(.3*H,.15*Math.max(W,.8*H));
    const h=frame*CLUB_V*(age==='baby'?1:CLUB_YOUNG),idle=frames.idle.rect;
    return Math.min(h/idle[3],h*1.62/idle[2]);
  }
  function floorColor(bg){
    if(bg.__fc)return bg.__fc;let c='#7666B9';
    try{const cv=document.createElement('canvas');cv.width=cv.height=1;const g=cv.getContext('2d');g.drawImage(bg,(bg.naturalWidth||bg.width)/2,(bg.naturalHeight||bg.height)-8,1,1,0,0,1,1);const d=g.getImageData(0,0,1,1).data;c='rgb('+d[0]+','+d[1]+','+d[2]+')';}catch(e){}
    try{bg.__fc=c;}catch(e){}return c;
  }
  function drawBg(ctx,bg){
    if(H<=H0+1){ctx.drawImage(bg,0,0,W,H);return;}
    const hb=FL*H/FL0,wb=hb*W/H0;ctx.fillStyle=floorColor(bg);ctx.fillRect(0,hb-4,W,H-hb+4);ctx.drawImage(bg,(W-wb)/2,0,wb,hb);
  }
  function findItem(room,key){return room.items.find(i=>i.id===key)||room.items.find(i=>i.fam===key);}
  function gripFeet(room,pose,point,sx=1){
    const f=room.frames[pose],w=f.rect[2]*room.scale,h=f.rect[3]*room.scale;
    return {x:point.x+(f.feet[0]-f.grip[0])*w*sx/W,y:point.y+(f.feet[1]-f.grip[1])*h/H};
  }
  function state(room,pose,foot,extra={}){
    return {pose,foot:copy(foot),angle:0,sx:1,layer:foot.y,phase:'idle',...extra};
  }
  function walk(room,from,to,q,reduce){
    const pos=lerp(from,to,ease(q)),direction=to.x-from.x;
    const pose=reduce?'walk':Math.floor(q*7)%2?'step':'walk';
    const facing=room.frames[pose].facing,sign=direction<-.009?-1:1;
    const asym=room.breed==='jrt';
    return state(room,pose,pos,{phase:'approach',flip:!asym&&facing!=='front'&&facing!=='back'&&(facing==='left'?-1:1)!==sign});
  }
  function jumpTo(room,a,b,q,reduced,lift=36){
    const p=lerp(a,b,ease(q));p.y-=Math.sin(Math.PI*clamp(q))*(reduced?0:lift)/H;
    return state(room,'danceHop',p,{phase:'hop',layer:Math.max(a.y,b.y)+.001});
  }

  function dancing(room,i,t,opt){
    const rig=i.item.rig,top=i.point(rig.dance),ground=i.anchor;
    const start={x:clamp(top.x+.07,.10,.91),y:clamp(ground.y+.032,.40,.96)};
    const end={x:start.x+.04,y:start.y+.012};
    if(t<.81)return walk(room,opt.origin,start,t/.81,opt.reduced);
    if(t<1.27)return jumpTo(room,start,top,(t-.81)/.46,opt.reduced,Math.max(36,Math.abs(start.y-top.y)*H*.5+20));      /* 300: 무대 앞판을 타고 오르지 않게 높이 뛰어올라 위에서 내려앉음 */
    if(t<5.35){
      const beat=Number.isFinite(opt.beatTime)?opt.beatTime*2:(t-1.27)*2;
      const index=Math.floor(beat),u=unit(beat),seq=['danceLeft','danceRight','danceHop','danceRight'];
      const step=seq[((index%4)+4)%4],phase=beat*Math.PI;
      const amplitude=opt.reduced?0:1;
      const p={x:top.x+Math.sin(phase)*.017*amplitude,y:top.y-(step==='danceHop'?Math.sin(u*Math.PI)*.042:Math.abs(Math.sin(phase))*.008)*amplitude};
      return state(room,step,p,{phase:'dance',layer:i.z+.001,angle:Math.sin(phase)*.048*amplitude});
    }
    return jumpTo(room,top,end,clamp((t-5.35)/.65),opt.reduced,Math.max(30,Math.abs(end.y-top.y)*H*.5+20));
  }
  function spinning(room,i,t,opt){
    const rig=i.item.rig,top=i.point(rig.top),bottom=i.point(rig.bottom);
    const start={x:clamp(bottom.x-.085,.08,.9),y:clamp(i.anchor.y+.015,.4,.96)};
    const end={x:clamp(bottom.x+.083,.09,.92),y:start.y};
    if(t<.79)return walk(room,opt.origin,start,t/.79,opt.reduced);
    const firstPoint=lerp(bottom,top,.26),initialFoot=gripFeet(room,'grip',firstPoint);
    if(t<1.13)return jumpTo(room,start,initialFoot,(t-.79)/.34,opt.reduced,21);
    let q,pose,phase,depth=1,angle=0,sx=1;
    if(t<1.96){
      q=mix(.26,.72,ease((t-1.13)/.83));pose='grip';phase='climb';
    }else if(t<4.14){
      const u=(t-1.96)/2.18;
      const a=Math.PI*2*u*(opt.reduced?1:2.0)-Math.PI/2;
      depth=Math.cos(a);pose=depth>=0?'spinFront':'spinBack';
      q=.72-.25*u+(opt.reduced?0:.034*Math.sin(2*a));
      // Foreshorten around the attached paws as the rider passes the shaft edge-on.
      sx=opt.reduced?1:.16+.84*Math.pow(Math.abs(depth),.72);
      angle=opt.reduced?0:.13*Math.sin(a);phase='spin';
    }else if(t<4.75){
      q=mix(.47,.24,ease((t-4.14)/.61));pose='grip';phase='descend';
    }else{
      return jumpTo(room,gripFeet(room,'grip',lerp(bottom,top,.24)),end,clamp((t-4.75)/.50),opt.reduced,13);
    }
    const grip=lerp(bottom,top,q);
    const gripSide=room.frames[pose].gripSide;
    grip.x+=(gripSide==='left'?1:-1)*Math.max(.001,(rig.shaftWidth||.02)*i.side/W*.32);
    return state(room,pose,gripFeet(room,pose,grip,sx),{phase,grip,angle,sx,layer:i.z+(depth>=0?.002:-.002),behind:depth<0});
  }
  function machinePlay(room,i,t,opt){
    const d=i.item,rig=d.rig,screen=rig.reels;
    const button=i.point(pair(rig.button,[screen[0]+screen[2]*.67,Math.min(d.bounds[3]-.065,screen[1]+screen[3]+(d.bounds[3]-d.bounds[1])*.14)]));
    const touched=gripFeet(room,'press',button);
    const floor={x:clamp(touched.x,.1,.92),y:clamp(i.anchor.y+.027,.4,.98)};
    if(t<.76)return walk(room,opt.origin,floor,t/.76,opt.reduced);
    if(t<1.02)return jumpTo(room,floor,touched,(t-.76)/.26,opt.reduced,13);
    if(t<1.42)return state(room,'press',touched,{phase:'press',grip:button,layer:i.z+.002});
    if(t<1.73)return jumpTo(room,touched,floor,(t-1.42)/.31,opt.reduced,6);
    const pose=t>2.86&&t<3.67?'cheer':'idle';
    return state(room,pose,floor,{phase:pose==='cheer'?'celebrate':'watch',layer:i.z+.002});
  }
  function mirrorPlay(room,i,t,opt){
    const target={x:clamp(i.anchor.x-.055,.15,.87),y:clamp(opt.origin.y,.70,.93)};
    if(t<.69)return walk(room,opt.origin,target,t/.69,opt.reduced);
    return state(room,t<1.2?'press':t<2.36?'cheer':'idle',target,{phase:t<1.2?'switch':'look'});
  }
  const motions={mirrorball:mirrorPlay,stage:dancing,machine:machinePlay,pole:spinning};
  function sample(room,action,seconds,options={}){
    const t=Math.max(0,Number(seconds)||0),origin=validPos(options.origin)?options.origin:room.rest;
    const selected=findItem(room,action),reduced=!!options.reduced;
    const opt={...options,origin,reduced};
    const s=selected?motions[selected.fam](room,selected,Math.min(t,durations[selected.fam]),opt):state(room,'idle',origin);
    if(selected&&t>=durations[selected.fam]){s.pose='idle';s.phase='idle';s.angle=0;s.sx=1;delete s.grip;s.layer=s.foot.y;}
    s.action=selected?.fam||null;s.itemId=selected?.id||null;
    s.time=t;s.clock=Number.isFinite(options.clock)?options.clock:t;
    s.mirrors=options.mirrors||{};s.mirrorOn=!!options.mirrorOn;s.reduced=reduced;
    s.reelSeed=Number.isFinite(options.reelSeed)?options.reelSeed:2;
    s.stoppedReels=options.stoppedReels||{};
    return s;
  }

  function pet(ctx,room,s){
    const f=room.frames[s.pose],grip=s.grip,ref=grip||s.foot,a=grip?f.grip:f.feet;
    const w=f.rect[2]*room.scale,h=f.rect[3]*room.scale;
    ctx.save();ctx.translate(ref.x*W,ref.y*H);ctx.rotate(s.angle);ctx.scale((s.flip?-1:1)*s.sx,1);
    ctx.drawImage(room.petImage,...f.rect,-a[0]*w,-a[1]*h,w,h);ctx.restore();
  }
  const colors=['#a8eed8','#e4c6fb','#f8d99b','#aacefb'];
  function light(ctx,i,s,front){
    const c=i.point(i.item.rig.center),x=c.x*W,y=c.y*H,r=i.item.rig.radius*i.side;
    const t=s.reduced?0:s.clock;
    ctx.save();
    if(!front){
      const glow=ctx.createRadialGradient(x,y,1,x,y,Math.max(35,r*2.95));
      glow.addColorStop(0,'rgba(232,230,255,.43)');glow.addColorStop(.6,'rgba(173,219,244,.15)');glow.addColorStop(1,'rgba(145,212,253,0)');
      ctx.fillStyle=glow;ctx.fillRect(x-r*3,y-r*3,r*6,r*6);
      for(let k=0;k<4;k++){
        const fx=(.13+.22*k+.063*Math.sin(t*.55+k*1.61))*W,fy=H*(.84+.04*Math.cos(k+t*.4));
        const g=ctx.createLinearGradient(x,y,fx,fy);g.addColorStop(0,colors[k]+'39');g.addColorStop(1,colors[k]+'07');
        ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x-r*.22,y);ctx.lineTo(fx-48,fy);ctx.lineTo(fx+48,fy);ctx.lineTo(x+r*.22,y);ctx.fill();
      }
      for(let k=0;k<30;k++){
        const x0=(k*137.7+Math.sin(t*.43+k)*41+W)%W,y0=H*(.43+((k*17)%50)*.0106);
        ctx.globalAlpha=.18+.15*(.5+.5*Math.sin(t*.7+k));ctx.fillStyle=colors[k%4];ctx.beginPath();ctx.ellipse(x0,y0,3+k%3,1.4+k%3*.6,0,0,Math.PI*2);ctx.fill();
      }
    }else{
      ctx.beginPath();ctx.arc(x,y,r*.96,0,2*Math.PI);ctx.clip();
      const band=x+Math.sin(t*.76)*r*.56;
      const g=ctx.createLinearGradient(band-r*.65,y,band+r*.65,y);
      g.addColorStop(0,'rgba(155,228,221,.12)');g.addColorStop(.5,'rgba(255,250,216,.58)');g.addColorStop(1,'rgba(183,193,255,.13)');
      ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
    }
    ctx.restore();
  }
  function icon(ctx,n,x,y,r){
    ctx.save();ctx.translate(x,y);ctx.fillStyle=['#ffc76c','#bcebcf','#ddadf2','#a4d8f4'][n];
    ctx.beginPath();
    if(n===0){for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,sz=k%2?r*.47:r;const tx=Math.cos(a)*sz,ty=Math.sin(a)*sz;if(k)ctx.lineTo(tx,ty);else ctx.moveTo(tx,ty);}}
    else if(n===1){ctx.moveTo(0,r);ctx.bezierCurveTo(-r*1.75,-r*.12,-r*.69,-r*1.46,0,-r*.40);ctx.bezierCurveTo(r*.78,-r*1.46,r*1.7,-r*.06,0,r);}
    else if(n===2){ctx.moveTo(0,-r);ctx.lineTo(r*.8,0);ctx.lineTo(0,r);ctx.lineTo(-r*.8,0);}
    else{ctx.arc(0,0,r*.77,0,Math.PI*2);}
    ctx.fill();ctx.restore();
  }
  function reelPanel(ctx,i,s){
    const rolling=s.action==='machine'&&s.itemId===i.id&&s.time>=1.02;
    const seed=rolling?s.reelSeed:s.stoppedReels[i.id];
    if(!Number.isFinite(seed))return;
    const [x,y,w,h]=i.item.rig.reels.map((n,j)=>n*i.side+(j===0?i.x:j===1?i.y:0));
    const t=rolling?s.time-1.02:durations.machine;
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.fillStyle='#263044';ctx.fillRect(x,y,w,h);
    for(let k=0;k<3;k++){
      const end=1.12+.37*k,pt=clamp(t/end),jp=seed>=1000;      // 1000 이상 = 잭팟 (세 칸 모두 같은 그림으로 멈춤)
      let scroll=12*(1-Math.pow(1-pt,2.35))+((seed+(jp?0:k*3))%4);
      if(s.reduced)scroll=Math.floor(scroll);
      const base=Math.floor(scroll),f=scroll-base,left=x+k*w/3;
      ctx.fillStyle=k===1?'#364255':'#30394f';ctx.fillRect(left+1,y+1,w/3-2,h-2);
      ctx.save();ctx.beginPath();ctx.rect(left+1,y+1,w/3-2,h-2);ctx.clip();
      for(let j=-1;j<=1;j++)icon(ctx,((base+j)%4+4)%4,left+w/6,y+h*(.5+j-f),Math.min(w/3,h)*.34);
      ctx.restore();
    }
    ctx.restore();ctx.save();ctx.lineWidth=Math.max(1,i.side*.005);
    ctx.strokeStyle='rgba(255,222,138,'+(s.reduced?.42:.45+.34*Math.sin(t*4))+')';ctx.strokeRect(x,y,w,h);ctx.restore();
  }
  function artOf(room,i){return room.art[i.id]||room.art[i.item.art.base]||room.art[i.fam];}
  function draw(ctx,room,s){
    ctx.clearRect(0,0,W,H);drawBg(ctx,room.background);
    const isLit=i=>Object.prototype.hasOwnProperty.call(s.mirrors,i.id)?!!s.mirrors[i.id]:s.mirrorOn;
    const lit=room.items.filter(i=>i.fam==='mirrorball'&&isLit(i));
    lit.forEach(i=>light(ctx,i,s,false));
    const sorted=room.items.map(i=>({z:i.z,i}));
    if(!s.hidePet)sorted.push({z:s.layer,pet:true});
    sorted.sort((a,b)=>a.z-b.z);
    for(const obj of sorted){
      if(obj.pet){pet(ctx,room,s);continue;}
      const i=obj.i;
      if(i.id===s.itemId&&s.action==='machine'&&!s.reduced&&s.time<2.65){
        const b=i.bounds,cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2,rad=Math.max(b[2]-b[0],b[3]-b[1])*.68;
        const glow=ctx.createRadialGradient(cx,cy,5,cx,cy,rad);
        glow.addColorStop(0,'rgba(255,201,166,'+(.19+.10*Math.sin(s.time*4))+')');glow.addColorStop(1,'rgba(255,201,166,0)');
        ctx.fillStyle=glow;ctx.fillRect(cx-rad,cy-rad,rad*2,rad*2);
      }
      const art=artOf(room,i);if(art)ctx.drawImage(art,i.x,i.y,i.side,i.side);
      if(i.fam==='mirrorball'&&isLit(i))light(ctx,i,s,true);
      if(i.fam==='machine')reelPanel(ctx,i,s);
      if(i.fam==='roulette'){
        const p=i.point(i.item.rig.center);
        window.LingoPetRoulette.drawDial(ctx,p.x*W,p.y*H,i.item.rig.radius*i.side,s.reduced?0:-s.clock*.85,[],{hub:true});
      }
    }
  }

  function create(canvas,options){
    const ctx=canvas.getContext('2d');
    canvas.width=W;canvas.height=H;
    let active=null,revision=0,destroyed=false,room=null,ready=false,raf=0;
    let pos=null,mirrors={},mirrorCache={},stoppedReels={},balance=null,reward=null,rewardPending=false,rewardError=false;
    let latest=null,actionCount=0,selected=null,noticeSeq=0,lastNotice='',claimSeq=0,petHidden=false;
    const clock=()=>performance.now()/1000;
    const wantsReduced=()=>typeof options.reduced==='function'?options.reduced():typeof options.reduced==='boolean'?options.reduced:!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const onError=e=>options.onError?.(e);
    function snapshot(){
      let petBounds=null;
      if(room&&latest){
        const f=room.frames[latest.pose],pivot=latest.grip?f.grip:f.feet,pos=latest.grip||latest.foot;
        const w=f.rect[2]*room.scale*latest.sx/W,h=f.rect[3]*room.scale/H;
        const left=pos.x-w*(latest.flip?1-pivot[0]:pivot[0]),top=pos.y-h*pivot[1];
        petBounds=[left,top,left+w,top+h];
      }
      return {ready,theme:room?.theme,breed:room?.breed,age:room?.age,action:active?.item.fam||null,
        petBounds,petHidden,
        itemId:active?.item.id||null,lastItem:selected,phase:latest?.phase||'idle',pose:latest?.pose||'idle',
        foot:latest?.foot?copy(latest.foot):null,behind:!!latest?.behind,mirrorOn:Object.values(mirrors).some(Boolean),
        mirrors:{...mirrors},balance,reward:reward?{...reward}:null,rewardPending,rewardError,noticeSeq};
    }
    function notify(){
      const s=snapshot();const key=[s.ready,s.theme,s.breed,s.age,s.itemId,s.lastItem,s.phase,s.mirrorOn,s.balance,s.rewardPending,s.noticeSeq].join('|');
      if(key!==lastNotice){lastNotice=key;options.onChange?.(s);}
    }
    function frame(ms){
      raf=0;if(!ready||destroyed)return;
      const t=ms/1000,elapsed=active?t-active.start:0;
      const seedNow=actionCount+(active?.win?1000:0);
      if(active?.item.fam==='machine'&&elapsed>=1.02)stoppedReels[active.item.id]=seedNow;
      const opts={origin:active?active.origin:pos,clock:t,reduced:wantsReduced(),beatTime:options.beatTime?.(),mirrors,stoppedReels,reelSeed:seedNow};
      latest=sample(room,active?.item.id,elapsed,opts);
      if(active&&elapsed>=durations[active.item.fam]){pos=copy(latest.foot);active=null;latest=sample(room,null,0,{...opts,origin:pos});}
      latest.hidePet=petHidden;draw(ctx,room,latest);notify();
      if(active||(!opts.reduced&&(Object.values(mirrors).some(Boolean)||room.items.some(i=>i.fam==='roulette'))))raf=requestAnimationFrame(frame);
    }
    function redraw(){if(raf)cancelAnimationFrame(raf);raf=0;if(ready&&!destroyed)frame(clock()*1000);}
    function stop(){if(raf)cancelAnimationFrame(raf);raf=0;active=null;}
    function readSetting(id){
      if(Object.prototype.hasOwnProperty.call(mirrorCache,id))return mirrorCache[id];
      try{return !!options.settings?.getMirror?.(id);}catch(e){onError(e);return false;}
    }
    async function select(o){
      if(destroyed)return false;
      const ticket=++revision;ready=false;stop();if(canvas.height!==H)canvas.height=H;selected=null;latest=null;reward=null;rewardPending=false;rewardError=false;petHidden=false;notify();
      const age=ageKey(o.age),record=options.pets.pets[o.breed]?.stages[age];
      if(!record)throw new RangeError('Missing club pet '+o.breed+'/'+o.age);
      const list=placed(options.furniture,o.theme,o.placements);
      try{
        const paths=[...new Set(list.map(i=>i.item.art.base))];
        const imgs=await Promise.all([options.image('background.webp'),options.image(record.image),...paths.map(path=>options.image(path))]);
        if(destroyed||revision!==ticket)return false;
        room=bind({...o,pets:options.pets,furniture:options.furniture,background:imgs[0],petImage:imgs[1],art:Object.fromEntries(paths.map((p,i)=>[p,imgs[i+2]]))});
        pos=copy(room.rest);mirrors=Object.fromEntries(room.items.filter(i=>i.fam==='mirrorball').map(i=>[i.id,readSetting(i.id)]));
        ready=true;redraw();
        if(options.wallet?.read){
          const version=claimSeq;
          Promise.resolve().then(()=>options.wallet.read()).then(r=>{if(!destroyed&&revision===ticket&&version===claimSeq&&r&&Number.isFinite(r.balance)){balance=r.balance;notify();}}).catch(onError);
        }
        return true;
      }catch(e){if(revision===ticket){ready=false;onError(e);notify();}throw e;}
    }
    /* 323: 잭팟 머신 릴이 돌 때 '디로로로록' (그림 속 릴 칸이 넘어가는 순간마다 째깍, 릴이 하나씩 설 때 '록') · 미러볼 켜고 끌 때 딸깍(+켤 때 반짝) */
    let reelT=[];
    function stopReelSound(){reelT.forEach(clearTimeout);reelT=[];}
    const SND=()=>options.sound||(typeof Sound!=='undefined'?Sound:null);      // 앱의 소리 (picnic-club.js가 넘겨줌)
    function sfx(fn){try{const S=SND();if(S)fn(S);}catch(e){}}
    function reelSound(){
      stopReelSound();const S0=SND();if(!S0||!S0.roll)return;
      const ticks=[];
      for(let k=0;k<3;k++){const end=1.12+.37*k;for(let n=1;n<=12;n++)ticks.push({t:1.02+end*(1-Math.pow(1-n/12,1/2.35)),stop:n===12});}      // reelPanel과 같은 곡선: 12칸이 점점 느리게
      ticks.sort((a,b)=>a.t-b.t);
      let last=-1,n=0;
      for(const x of ticks){if(!x.stop&&x.t-last<.035)continue;last=x.t;const i=n++;
        reelT.push(setTimeout(()=>{if(destroyed)return;sfx(S=>{if(x.stop){if(S.ratchet)S.ratchet();}else S.roll(4+(i%9)*2);});},Math.round(x.t*1000)));}
    }
    function activate(key){
      if(!ready||destroyed)return false;
      const item=findItem(room,key);if(!item)return false;
      stopReelSound();
      if(item.fam==='roulette'){cancel();options.onRoulette?.(item,room);return true;}
      let origin=latest?.foot||pos;
      if(active)origin={x:clamp(origin.x,.075,.935),y:clamp(origin.y,fy(.49),.966)};
      active={item,origin:copy(origin),start:clock()};selected=item.id;reward=null;rewardPending=false;rewardError=false;actionCount++;noticeSeq++;
      if(item.fam==='mirrorball'){
        const on=!mirrors[item.id];mirrors[item.id]=on;mirrorCache[item.id]=on;
        sfx(S=>{if(S.click)S.click(on);if(on&&S.twinkle)setTimeout(()=>sfx(T=>T.twinkle()),90);});
        try{options.settings?.setMirror?.(on,item.id);}catch(e){onError(e);}
      }
      if(item.fam==='machine')reelSound();
      if(item.fam==='machine'){let jp=null;try{jp=options.wallet?.spin?!!options.wallet.spin():null;}catch(e){jp=false;}active.win=jp===true;      // 잭팟 30%: 이길 때만 코인 (지갑이 정함)
        if(jp===false){claimSeq++;reward={awarded:false,amount:0,day:'',balance};rewardPending=false;noticeSeq++;}}
      flushClaim();      // 앞의 잭팟이 아직 지급 전이면 지금 바로 지급 (코인을 잃지 않게)
      if(item.fam==='machine'&&options.wallet?.claim&&(!options.wallet.spin||active.win)){
        const tap=++claimSeq,rev=revision;rewardPending=true;
        const pay=()=>Promise.resolve().then(()=>options.wallet.claim()).then(result=>{
          if(destroyed||rev!==revision||tap!==claimSeq)return;
          if(Number.isFinite(result?.balance))balance=result.balance;
          if(selected===item.id){reward=result;rewardPending=false;}
          noticeSeq++;notify();
        }).catch(err=>{if(destroyed||tap!==claimSeq||rev!==revision)return;if(selected===item.id){rewardPending=false;rewardError=true;}onError(err);noticeSeq++;notify();});
        /* 코인은 머신 동작(릴이 돌고 멈추고 기뻐하는 것)이 다 끝난 뒤에 올림 — 누르는 순간 올라가던 것을 늦춤. 나가거나 다시 누르면 바로 지급 */
        pendingClaim={run:pay,timer:setTimeout(flushClaim,Math.round(durations.machine*1000)+80)};
      }
      redraw();return true;
    }
    let pendingClaim=null;
    function flushClaim(){if(!pendingClaim)return;const c=pendingClaim;pendingClaim=null;clearTimeout(c.timer);c.run();}
    function hit(cx,cy){
      if(!ready)return null;
      const b=canvas.getBoundingClientRect(),x=(cx-b.left)*W/Math.max(1,b.width),y=(cy-b.top)*H/Math.max(1,b.height);
      const sorted=room.items.slice().sort((a,b)=>b.z-a.z);
      for(const i of sorted){const [l,t,r,bottom]=i.bounds;
        if(x>=l-7&&x<=r+7&&y>=t-7&&y<=bottom+7)return i.id;}
      return null;
    }
    function cancel(){
      stopReelSound();
      if(!ready||!active)return;
      pos={x:clamp(latest.foot.x,.07,.94),y:clamp(latest.foot.y,fy(.52),.96)};
      stop();redraw();
    }
    function platformAt(p){
      if(!ready||!validPos(p))return null;
      const stages=room.items.filter(i=>i.fam==='stage').sort((a,b)=>b.z-a.z);
      const item=stages.find(i=>{
        const center=i.point(i.item.rig.dance),[l,t,r,b]=i.bounds;
        const dx=(p.x-center.x)*W/Math.max(8,(r-l)*.44);
        const dy=(p.y-center.y)*H/Math.max(7,(b-t)*.20);
        return dx*dx+dy*dy<=1;
      });
      return item?.id||null;
    }
    function landAt(p){
      if(!ready||destroyed||!validPos(p))return null;
      stop();petHidden=false;pos={x:clamp(p.x,.04,.96),y:clamp(p.y,fy(.38),.975)};
      const platform=findItem(room,platformAt(pos));
      selected=platform?.id||null;reward=null;rewardError=false;rewardPending=false;noticeSeq++;
      if(platform)active={item:platform,origin:copy(pos),start:clock()-1.27};
      redraw();return platform?.id||null;
    }
    function setPositions(updates){
      if(!ready||!updates)return;
      cancel();
      const layout=room.items.map(i=>{
        const p=updates[i.id],x=Number.isFinite(p?.x)?p.x:i.anchor.x,y=Number.isFinite(p?.y)?p.y:i.anchor.y;
        return {id:i.item.id,instanceId:i.id,x,y,width:i.side*(i.item.bounds[2]-i.item.bounds[0])/W};
      });
      room.items=placed(options.furniture,room.theme,layout);redraw();
    }
    function setPetHidden(value){petHidden=!!value;redraw();}
    return {select,activate,hit,snapshot,redraw,cancel,landAt,platformAt,setPetHidden,setPositions,get room(){return room;},destroy(){flushClaim();stopReelSound();destroyed=true;ready=false;revision++;stop();}};
  }
  const api={width:W,get height(){return H;},get floor(){return FL;},fy,setHeight,durations,ageKey,bind,sample,draw,create};
  if(typeof window!=='undefined')window.LingoPetClub=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();
