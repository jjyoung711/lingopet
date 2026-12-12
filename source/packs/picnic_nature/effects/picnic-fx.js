/* LingoPet picnic stage effects. Load as a classic script. */
(function () {
  'use strict';
  const scriptURL = document.currentScript && document.currentScript.src;
  const defaultBase = scriptURL ? new URL('.', scriptURL).href : 'effects/';
  const tau = Math.PI * 2;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
  const blend = (a, b, t) => a + (b - a) * t;
  const smooth = t => t * t * (3 - 2 * t);
  const unitFrame = {x: 0, y: 0, width: 1, height: 1};
  const shore = [.3086,.3076,.3096,.3096,.3096,.3076,.3086,.3066,.3086,
    .3086,.3076,.3096,.3076,.3105,.3076,.3076,.3096];
  const css = (node, rules) => Object.assign(node.style, rules);
  const validFrame = f => f && Number.isFinite(f.x) && Number.isFinite(f.y) &&
    Number.isFinite(f.width) && Number.isFinite(f.height) && f.width > 0 && f.height > 0;

  function shoreAt(x) {
    const u = clamp(x, 0, 1) * 16;
    const i = Math.min(15, Math.floor(u));
    return blend(shore[i], shore[i + 1], u - i);
  }
  function tideAt(x, t) {
    const surge = .5 - .5 * Math.cos(t * tau / 7.8 + .45 * Math.sin(x*5.2) + .18 * Math.sin(t*.21));
    return shoreAt(x) + .006 + .050 * smooth(surge) + .0019*Math.sin(x*38 + t*1.01)
      + .0013*Math.sin(x*71 - t*.75) + .0008*Math.sin(x*129 + t*1.28);
  }

  function paintTide(ctx, w, h, frame, t) {
    const left = w*frame.x, top = h*frame.y, iw = w*frame.width, ih = h*frame.height;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(left, top);
    ctx.scale(iw, ih);
    const lo = clamp(-left/iw-.02, 0, 1), hi = clamp((w-left)/iw+.02, 0, 1);
    const n = Math.max(50, Math.round((hi-lo)*200));
    const edge = [];
    for (let i = 0; i <= n; i++) {
      const x = blend(lo, hi, i/n);
      edge.push([x, tideAt(x,t)]);
    }
    // Wet sand remains visible after the swash retreats.
    const wet = ctx.createLinearGradient(0,.304,0,.368);
    wet.addColorStop(0,'rgba(175,144,103,.1)'); wet.addColorStop(.65,'rgba(184,146,110,.19)');
    wet.addColorStop(1,'rgba(233,186,130,0)');
    ctx.fillStyle = wet;
    ctx.beginPath(); ctx.moveTo(lo,.294); ctx.lineTo(hi,.294);
    for (let i=n;i>=0;i--) { const x=edge[i][0];ctx.lineTo(x,.368+.0018*Math.sin(x*24));}
    ctx.closePath();ctx.fill();

    const water = ctx.createLinearGradient(0,.272,0,.368);
    water.addColorStop(0,'rgba(119,232,216,0)');water.addColorStop(.16,'rgba(136,233,214,.68)');
    water.addColorStop(.28,'#a0ebd6'); water.addColorStop(.49,'#b3ead4');water.addColorStop(.78,'#c1ebd7');
    water.addColorStop(1,'#d8ead5'); ctx.fillStyle=water;
    ctx.beginPath();ctx.moveTo(lo,.272);ctx.lineTo(hi,.272);
    for (let i=n;i>=0;i--) ctx.lineTo(edge[i][0], edge[i][1]);
    ctx.closePath();ctx.fill();

    // A continuous tapering lip with intermittent foam fronds and broken ripples.
    ctx.beginPath();
    for (let i=0;i<=n;i++) {const [x,y]=edge[i]; const lip=.0017+.0018*(.5+.5*Math.sin(x*39+t*1.2));
      if (i===0) ctx.moveTo(x,y-lip); else ctx.lineTo(x,y-lip);}
    for(let i=n;i>=0;i--)ctx.lineTo(edge[i][0],edge[i][1]+.0006);
    ctx.closePath();ctx.fillStyle='rgba(255,254,230,.93)';ctx.fill();
    ctx.lineCap='round';
    for(let j=0;j<28;j++){
      const x=(j*.384615+.079*Math.sin(j*6.8))%1;
      if(x<lo-.03 || x>hi+.03)continue;
      const drift=.002*Math.sin(t*.7+j);
      const spread=.010+.019*(.5+.5*Math.sin(j*9.2+t*.71));
      const y=tideAt(x,t)-.005-.010*(.5+.5*Math.cos(j*3.55+t*.94));
      ctx.beginPath();ctx.moveTo(x-spread,y+drift);
      ctx.quadraticCurveTo(x-.003,y-.003+drift,x+spread*.65,y+.0009+drift);
      ctx.strokeStyle='rgba(255,253,226,'+(.19+.28*(.5+.5*Math.cos(t*.9+j*2.1)))+')';
      ctx.lineWidth=.0013;ctx.stroke();
    }
    ctx.restore();
  }

  function createCanvas(label) {
    const node=document.createElement('canvas');
    node.setAttribute('aria-hidden','true');node.dataset.picnicFx=label;
    css(node,{position:'absolute',pointerEvents:'none',display:'block'});
    return node;
  }
  function canvasSize(canvas,cw,ch) {
    const dpr=Math.min(2,window.devicePixelRatio||1);
    const x=Math.max(1,Math.round(cw*dpr)), y=Math.max(1,Math.round(ch*dpr));
    if(canvas.width!==x || canvas.height!==y){canvas.width=x;canvas.height=y;}
    const ctx=canvas.getContext('2d');
    ctx.setTransform(x/Math.max(1,cw),0,0,y/Math.max(1,ch),0,0);
    return ctx;
  }

  function renderFire(canvas, image, stageSize, anchor, t, still) {
    if(!anchor || !image.complete || !image.naturalWidth){canvas.style.visibility='hidden';return;}
    canvas.style.visibility='visible';
    const body=anchor.width*stageSize.w;
    const w=body*1.94, h=body*1.86;
    const footX=w/2, footY=h*.92;
    css(canvas,{width:w+'px',height:h+'px',
      left:(anchor.x*stageSize.w-footX)+'px',top:(anchor.y*stageSize.h-footY)+'px',
      zIndex:String(Number.isFinite(anchor.zIndex)?anchor.zIndex:12)});
    const ctx=canvasSize(canvas,w,h);ctx.clearRect(0,0,w,h);
    const flicker=still?0:Math.sin(t*4)*.04+Math.sin(t*7.3)*.017;
    const glow=ctx.createRadialGradient(footX,footY-body*.27,body*.06,footX,footY-body*.24,body*.83);
    glow.addColorStop(0,'rgba(255,168,46,'+(.23+flicker)+')');glow.addColorStop(.53,'rgba(255,137,40,.09)');glow.addColorStop(1,'rgba(255,141,45,0)');
    ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    const frame=still?1:Math.floor(t*12)%16;
    // The high-res frame has transparent margins around the flame. Align the lowest glowing edge with the fuel.
    const fw=body*1.20, fh=fw*240/224;
    ctx.drawImage(image,(frame%4)*224,Math.floor(frame/4)*240,224,240,
      footX-fw*.50,footY-fh*.925,fw,fh);
    for(let i=0;i<7;i++){
      const p=((t*(.41+(i%3)*.095)+i*.277)%1+1)%1;
      const dx=body*(Math.sin(i*13.91)*.23+.16*p+.055*Math.sin(t*2.05+i*61)*p);
      const y=footY-body*(.51+p*(.67+.15*(i%4)));
      const fade=Math.min(p*6,1,(1-p)*5);
      ctx.fillStyle=i%3===0?'rgba(253,200,94,'+(.85*fade)+')':'rgba(255,143,69,'+(.83*fade)+')';
      ctx.beginPath();ctx.ellipse(footX+dx,y,Math.max(.6,body*(.009+(i%2)*.002)),Math.max(.8,body*.019),.52,0,tau);ctx.fill();
    }
  }

  const GOOSE_SVG='<svg viewBox="0 0 104 64" aria-hidden="true"><polygon points="30,34 10,29 13,41" fill="#cfc7b8"/><ellipse cx="50" cy="36" rx="25" ry="9.5" fill="#f4f0e7" stroke="#b9b1a2" stroke-width="1.4"/><path d="M68 32 C80 30 83 24 84 20" fill="none" stroke="#f4f0e7" stroke-width="8" stroke-linecap="round"/><circle cx="87" cy="19" r="6" fill="#f4f0e7" stroke="#b9b1a2" stroke-width="1.2"/><polygon points="92,17.5 103,21.5 92,24" fill="#f29a2e"/><circle cx="88.5" cy="17.5" r="1.4" fill="#33281d"/><polygon class="wu" points="36,31 54,30 66,3 42,9" fill="#e6dece" stroke="#b9b1a2" stroke-width="1.3" stroke-linejoin="round"/><polygon class="wd" points="36,38 56,38 70,60 42,55" fill="#e6dece" stroke="#b9b1a2" stroke-width="1.3" stroke-linejoin="round"/></svg>';
  const POOP_SVG='<svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="32" rx="16" ry="7" fill="#7b4c22"/><ellipse cx="20" cy="23" rx="12" ry="7" fill="#8e5a29"/><ellipse cx="20" cy="14.5" rx="8" ry="5.5" fill="#a06830"/><path d="M20 4 C24 7 22 9 20 9.5 C18 9 17 7 20 4Z" fill="#a06830"/><ellipse cx="16" cy="12.5" rx="2.4" ry="1.6" fill="#c08a4c" opacity=".7"/><circle cx="15.5" cy="23" r="2.3" fill="#fff"/><circle cx="24.5" cy="23" r="2.3" fill="#fff"/><circle cx="16" cy="23.4" r="1.1" fill="#2b1b0e"/><circle cx="25" cy="23.4" r="1.1" fill="#2b1b0e"/></svg>';
  function makeFlock(stage) {
    const box=document.createElement('div');box.className='pk-geese';box.setAttribute('aria-hidden','true');
    const geese=[0,1,2].map(i=>{const g=document.createElement('span');g.className='pk-gs';g.innerHTML=GOOSE_SVG;g.querySelector('.wd').style.animationDelay=(-.25-i*.07)+'s';g.querySelector('.wu').style.animationDelay=(-i*.07)+'s';box.appendChild(g);return g;});
    stage.appendChild(box);return {box,geese};
  }

  function makeEventButton(kind, base, stage) {
    const button=document.createElement('button');button.type='button';
    button.dataset.picnicEvent=kind;
    button.setAttribute('aria-label',({bottle:'Open the bottle letter',crab:'Crab, 10 coins',star:'Catch the shooting star',goose:'Pick up, 10 coins'})[kind]);
    css(button,{position:'absolute',zIndex:'4001',margin:'0',padding:'0',background:'transparent',
      border:'0',borderRadius:'50%',boxShadow:'none',cursor:'pointer',touchAction:'manipulation',
      overflow:'visible',lineHeight:'0',boxSizing:'border-box',transform:'translate(-50%,-50%)',
      WebkitTapHighlightColor:'transparent',display:'grid',placeItems:'center'});
    const contact=document.createElement('span');
    contact.setAttribute('aria-hidden','true');
    css(contact,{position:'absolute',pointerEvents:'none',borderRadius:'50%',height:'10%',
      bottom:'12%',width:'67%',background:'radial-gradient(ellipse,rgba(104,76,45,.22),rgba(133,93,50,.12) 38%,transparent 75%)'});
    if(kind!=='star')button.appendChild(contact);
    const art=document.createElement(kind==='crab'||kind==='goose'?'span':'img');art.setAttribute('aria-hidden','true');
    if(kind==='goose'){art.className='pk-poop';art.innerHTML=POOP_SVG;}
    if(kind!=='crab'&&kind!=='goose'){art.alt='';art.draggable=false;art.src=base+(kind==='bottle'?'letter-bottle.webp':'shooting-star.webp');}
    css(art,{position:'absolute',maxWidth:'none',maxHeight:'none',pointerEvents:'none',display:'block',border:'0',objectFit:'contain'});
    if(kind==='crab'){css(art,{backgroundImage:'url("'+base+'flower-crab-walk.webp")',backgroundSize:'400% 300%',backgroundRepeat:'no-repeat'});}
    button.appendChild(art);
    if(kind==='crab'){const bb=document.createElement('span');bb.className='pk-cbb in';bb.setAttribute('aria-hidden','true');bb.innerHTML='<b>10</b><i class="pk-cbc"></i>';button.appendChild(bb);}      // 꽃게 머리 위 10코인 말풍선
    stage.appendChild(button);return {button,art,contact};
  }

  function mount(options) {
    const {stage,place,onHit} = options;
    if(!stage || !['beach','camp'].includes(place)) throw Error('Choose a positioned beach or camp stage');
    const base=new URL((options.assetBase||defaultBase).replace(/\/?$/,'/'),document.baseURI).href;
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    let still=options.reducedMotion == null ? media.matches : !!options.reducedMotion;
    let frame=validFrame(options.sceneFrame)?{...options.sceneFrame}:{...unitFrame};
    let anchor=options.fireAnchor||null,dead=false,paused=false;
    let time=0,raf=0,last=null,lastDraw=-1,w=1,h=1,skyClearTop=0;
    const events=new Map();
    const terrain=stage.querySelector('.pk-layer');
    const water=place==='beach'?createCanvas('tide'):null;
    if(water){css(water,{inset:'0',width:'100%',height:'100%'});stage.insertBefore(water,terrain||null);}
    const fire=place==='camp'?createCanvas('fire'):null;
    const flame=new Image();
    function attachFire(){
      if(!fire)return;
      const host=anchor && anchor.layer || terrain || stage;
      if(fire.parentNode!==host)host.appendChild(fire);
    }
    if(fire){attachFire();flame.src=base+'campfire-blaze.webp';}
    function end(e,reason){
      if(events.get(e.kind)!==e)return;
      events.delete(e.kind);e.button.remove();if(e.fly)e.fly.box.remove();
      if(reason==='hit'){
        try{if(onHit)onHit(e.kind);}finally{if(e.onEnd)e.onEnd(reason);}
      }else if(e.onEnd)e.onEnd(reason);
    }
    function measureSkyClearance() {
      skyClearTop=0;
      if(place!=='camp')return;
      const stageBox=stage.getBoundingClientRect();
      if(!stageBox.height)return;
      const room=stage.closest('.pk-room');
      const controls=[stage.closest('.app')?.querySelector('.top'),room?.querySelector('.pk-time'),room?.querySelector('.pk-tools')];
      for(const el of controls){
        if(!el)continue;
        const box=el.getBoundingClientRect();
        if(!box.width||!box.height||box.bottom<=stageBox.top||box.top>=stageBox.top+stageBox.height*.5||
          box.right<=stageBox.left||box.left>=stageBox.right)continue;
        skyClearTop=Math.max(skyClearTop,(box.bottom-stageBox.top)*h/stageBox.height);
      }
    }
    function placeEvent(e) {
      const {kind,art,button,contact}=e;
      const age=Math.max(0,time-e.started);const p=clamp(age/e.duration,0,1);
      const within=(v,n,margin)=>clamp(v,Math.min(margin,n*.5),Math.max(n-margin,n*.5));
      let x,y,opacity=1,rotation=0;
      const shoreY=(frame.y+shoreAt(.58)*frame.height)*h;
      const scale=Math.min(w,h);
      if(kind==='bottle'){
        const travel=still?1:smooth(Math.min(1,age/4.5));
        x=w*blend(e.x-.10,e.x,travel)+Math.sin(age*2.0)*3*(1-travel);
        y=shoreY+h*frame.height*blend(-.050,.051,travel);
        y=within(y,h,29);
        const bob=(1-travel)*Math.sin(age*2.8);
        y+=bob*2;rotation=-22+travel*24+bob*6;
        const height=clamp(scale*.090,37,60);
        css(contact,{width:(height*.67)+'px',height:(height*.12)+'px',bottom:'8%',
          background:travel<.84?'radial-gradient(ellipse,transparent 38%,rgba(247,255,228,.73) 57%,transparent 72%)':'radial-gradient(ellipse,rgba(119,90,52,.26),transparent 73%)'});
        css(art,{width:'auto',height:height+'px',transform:'rotate('+rotation+'deg)'});
        opacity=still?1:clamp(age/.4,0,1);
        css(button,{width:Math.max(46,height*.90)+'px',height:Math.max(46,height)+'px'});
      }else if(kind==='crab'){
        const width=clamp(scale*.115,48,91), dir=e.direction;
        const route=still?.48:blend(-.105,1.105,p);
        x=w*(dir>0?route:1-route);
        if(still)x=e.x*w;
        y=within(Math.max(shoreY+frame.height*h*.118,h*.49)+h*(e.offset+.018*Math.sin(p*6.8)),h,34);
        if(!still)y+=Math.sin(age*10.2)*.75;
        const f=still?2:Math.floor(age*13)%12;
        css(contact,{height:Math.max(3,width*.09)+'px',width:(width*.72)+'px',bottom:'19%'});
        css(art,{width:width+'px',height:width*200/280+'px',backgroundPosition:(f%4*100/3)+'% '+(Math.floor(f/4)*50)+'%'});
        css(button,{width:Math.max(46,width*.94)+'px',height:Math.max(46,width*200/280)+'px'});
      }else if(kind==='goose'){
        const gw=clamp(scale*.11,40,76), pw=clamp(scale*.075,34,50), fly=4.2, drop=e.dropAt||1.9, fall=1.25;
        const skyY=(frame.y+frame.height*.15)*h, yg=e.yg==null?(e.yg=within(Math.max(shoreY+frame.height*h*.12,h*.52)+h*e.offset*.7,h,34)):e.yg;
        const xDrop=w*blend(-.12,1.12,drop/fly);
        if(still){x=e.x*w;y=yg;if(e.fly)e.fly.box.style.display='none';}
        else{
          const fp=clamp(age/fly,0,1);
          if(e.fly){
            const lx=w*blend(-.12,1.12,fp), ly=skyY+Math.sin(age*2.2)*4;
            e.fly.box.style.display=fp>=1?'none':'block';
            e.fly.box.style.setProperty('--w',gw+'px');
            e.fly.geese.forEach((g,i)=>{const off=[[0,0],[-gw*.78,-gw*.34],[-gw*.78,gw*.34]][i];g.style.left=(lx+off[0])+'px';g.style.top=(ly+off[1]+Math.sin(age*2.2+i)*2)+'px';});
          }
          const u=clamp((age-drop)/fall,0,1);
          x=xDrop;y=blend(skyY+gw*.25,yg,u*u);rotation=u<1?u*360:0;
        }
        css(contact,{height:Math.max(3,pw*.18)+'px',width:(pw*.9)+'px',bottom:'4%'});
        css(art,{width:pw+'px',height:pw+'px',transform:'rotate('+rotation+'deg)'});
        css(button,{width:Math.max(46,pw*1.1)+'px',height:Math.max(46,pw*1.1)+'px',display:(still||age>=drop)?'grid':'none'});
        opacity=clamp((1-p)*7,0,1);
      }else{
        const q=still?.57:smooth(p);
        x=within(w*blend(.10,.86,q),w,24);
        const first=Math.max((frame.y+frame.height*.067)*h,skyClearTop+26);
        const last=Math.max((frame.y+frame.height*.207)*h,first+Math.min(24,h*.025));
        y=within(blend(first,last,q),h,26);
        const length=clamp(w*.115,60,112);
        css(art,{width:length+'px',height:'auto',right:'36%',bottom:'30%'});
        css(button,{width:'48px',height:'48px'});
        opacity=clamp(Math.min(age*3.6,(1-p)*10),0,1);
      }
      css(button,{left:x+'px',top:y+'px',opacity:String(opacity)});
      if(p>=1 && kind!=='bottle')end(e,'expired');
    }
    function draw() {
      if(water){const ctx=canvasSize(water,w,h);paintTide(ctx,w,h,frame,still?3.6:time);}
      if(fire)renderFire(fire,flame,{w,h},anchor,still?2.25:time,still);
      for(const e of [...events.values()])placeEvent(e);
    }
    function tick(now){
      raf=0;if(dead||paused||document.hidden)return;
      if(last!=null) time+=Math.min(.15,Math.max(0,(now-last)/1000));
      last=now;
      if(now-lastDraw>=(still?100:1000/30)){draw();lastDraw=now;}
      if(!still||events.size)raf=requestAnimationFrame(tick);
    }
    function wake() {
      if(!raf && !dead&&!paused&&!document.hidden){last=null;raf=requestAnimationFrame(tick);}
    }
    function suspend(){
      if(raf)cancelAnimationFrame(raf);raf=0;last=null;
    }
    function visibility(){if(document.hidden)suspend();else wake();}
    function resize(){
      w=stage.clientWidth||1;h=stage.clientHeight||1;
      measureSkyClearance();
      if(!dead){draw();wake();}
    }
    function motion(change){if(options.reducedMotion!=null)return;still=change.matches;draw();wake();}
    const ro=window.ResizeObserver?new ResizeObserver(resize):null;
    if(ro)ro.observe(stage);else window.addEventListener('resize',resize);
    media.addEventListener ? media.addEventListener('change',motion) : media.addListener(motion);
    document.addEventListener('visibilitychange',visibility);
    flame.onload=()=>{if(!dead){draw();wake();}};
    resize();
    return {
      show(kind,config={}) {
        if(dead||events.has(kind)||!(place==='beach'?['crab','bottle','goose']:['star']).includes(kind))return false;
        if(kind==='star')measureSkyClearance();
        const parts=makeEventButton(kind,base,stage);
        const e={kind,...parts,started:time,duration:kind==='bottle'?5:kind==='crab'?10.5:kind==='goose'?(still?8:11.5):(still?8:4.2),dropAt:1.9,
          x:.31+Math.random()*.36,offset:Math.random()*.14,direction:Math.random()<.5?-1:1,onEnd:config.onEnd};
        if(kind==='goose'&&!still)e.fly=makeFlock(stage);
        events.set(kind,e);
        ['pointerdown','pointerup','touchstart','touchend','mousedown','mouseup'].forEach(type=>
          e.button.addEventListener(type,ev=>ev.stopPropagation(),{passive:true}));
        e.button.addEventListener('click',ev=>{ev.stopPropagation();if(!paused&&!document.hidden)end(e,'hit');});
        placeEvent(e);wake();return true;
      },
      setPaused(value){paused=!!value;if(paused)suspend();else wake();},
      setSceneFrame(value){if(!validFrame(value))return;frame={...value};draw();},
      setFireAnchor(value){anchor=value && Number.isFinite(value.x)&&Number.isFinite(value.y)&&value.width>0 ? value:null;attachFire();draw();},
      destroy(){
        if(dead)return;dead=true;suspend();
        if(ro)ro.disconnect();else window.removeEventListener('resize',resize);
        media.removeEventListener?media.removeEventListener('change',motion):media.removeListener(motion);
        document.removeEventListener('visibilitychange',visibility);
        for(const e of [...events.values()])end(e,'destroyed');
        if(fire)fire.remove();if(water)water.remove();flame.onload=null;
      }
    };
  }
  window.PicnicFX={mount};
})();
