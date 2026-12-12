/* LingoPet. Feet and hand anchors use the visible silhouette of each individual pose. */
(() => {
  'use strict';
  const script=typeof document!=='undefined'&&document.currentScript;
  const root=script&&script.src?new URL('.',script.src):null;
  const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
  const mix=(a,b,t)=>a+(b-a)*t;
  const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
  const between=(a,b,t)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t)});
  const copy=p=>({x:p.x,y:p.y});
  const cache=new Map();
  let manifestRequest,handRequest;

  function ageKey(age){
    if(age==='baby')return 'baby';
    if(age==='adult'||age==='young')return 'adult';
    throw new RangeError('Unknown LingoPet growth stage '+age);
  }
  function bind(data,breed,age,body,hand){
    const key=ageKey(age),pet=data.pets[breed],record=pet&&pet.stages[key];
    if(!record||!body||!hand)throw new RangeError('Missing pickup art for '+breed+'/'+key);
    const speed=(breed==='sloth' ? 1.14 : pet.group==='hamster' ? .94 : 1)*(key==='baby' ? 1.035 : 1);
    return {breed,age:key,pet,frames:record.frames,hands:data.hand.poses,body,hand,speed};
  }
  function img(url){
    return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);
      im.onerror=()=>reject(new Error('Could not load '+url));im.src=url;});
  }
  async function load(breed,age){
    if(!root)throw new Error('Load pickup.js as a script, or use bind with decoded local assets.');
    if(!manifestRequest)manifestRequest=fetch(new URL('manifest.json',root)).then(r=>{
      if(!r.ok)throw Error('Pickup manifest '+r.status);return r.json();
    }).catch(e=>{manifestRequest=null;throw e;});
    const data=await manifestRequest,key=ageKey(age),token=breed+'/'+key;
    const record=data.pets[breed]&&data.pets[breed].stages[key];
    if(!record)throw new RangeError('Unknown pickup pet '+token);
    if(cache.has(token)){const hit=cache.get(token);cache.delete(token);cache.set(token,hit);return hit;}
    if(!handRequest)handRequest=img(new URL(data.hand.image,root)).catch(e=>{handRequest=null;throw e;});
    const p=Promise.all([img(new URL(record.image,root)),handRequest]).then(([b,h])=>bind(data,breed,key,b,h));
    cache.set(token,p);if(cache.size>10)cache.delete(cache.keys().next().value);
    try{return await p;}catch(e){if(cache.get(token)===p)cache.delete(token);throw e;}
  }

  const rest=ground=>({phase:'idle',pose:'idle',ground:copy(ground),lift:0,carry:0,tilt:0,hand:'reach',handAlpha:0,withdraw:1});
  const span=(actor,reduced,goingUp)=>(reduced?(goingUp?220:230):(goingUp?475:455))*actor.speed;
  function rising(actor,ground,ms,reduced=false,sway=0){
    const t=clamp(ms/span(actor,reduced,true));
    const hold=smooth((t-.36)/.59);
    return {phase:t<.28?'approach':t<.47?'scoop':'lift',pose:t<.45?'brace':t<.91?'lift':'carryA',
      ground:copy(ground),lift:hold*(reduced?.14:.41),carry:hold,tilt:reduced?0:sway*hold,
      hand:t<.27?'reach':t<.58?'scoop':'cradle',handAlpha:smooth(t/.23),
      withdraw:1-smooth(t/.47)};
  }
  function holding(actor,ground,ms,reduced=false,sway=0){
    const cycle=(ms/actor.speed)%1940;
    return {phase:'carry',pose:!reduced&&cycle>=1150&&cycle<1450?'carryB':'carryA',ground:copy(ground),
      lift:reduced?.14:.41+.012*Math.sin(ms/actor.speed/385),carry:1,tilt:reduced?0:sway,
      hand:'cradle',handAlpha:1,withdraw:0};
  }
  function lowering(actor,start,dest,ms,reduced=false){
    const t=clamp(ms/span(actor,reduced,false)),fallen=smooth(t/.72);
    const landing=t>=.72,release=smooth((t-.71)/.29);
    return {phase:landing?'release':'lower',pose:t<.12?start.pose:landing?'land':'reach',
      ground:between(start.ground,dest,fallen),lift:start.lift*(1-fallen),carry:start.carry*(1-fallen),
      tilt:start.tilt*(1-fallen),hand:landing?'release':t<.28?start.hand:'scoop',
      handAlpha:start.handAlpha*(1-release),withdraw:mix(start.withdraw,0,fallen)+release};
  }

  function layout(actor,state,view){
    const f=actor.frames[state.pose],base=actor.frames.brace;
    const scale=Math.min(view.petHeight/base.rect[3],(view.maxWidth||view.petHeight*1.62)/base.rect[2]);
    const w=f.rect[2]*scale,h=f.rect[3]*scale,bw=base.rect[2]*scale,bh=base.rect[3]*scale;
    const bx=state.ground.x*view.width+mix((f.belly[0]-f.feet[0])*w,(base.belly[0]-base.feet[0])*bw,state.carry);
    const by=state.ground.y*view.height+mix((f.belly[1]-f.feet[1])*h,(base.belly[1]-base.feet[1])*bh,state.carry)-state.lift*view.petHeight;
    return {frame:f,x:bx,y:by,w,h,bw,bh,left:bx-f.belly[0]*w,top:by-f.belly[1]*h};
  }
  function draw(ctx,actor,state,view){
    const b=layout(actor,state,view),f=b.frame;
    if(view.shadow!==false){
      ctx.save();ctx.fillStyle='rgba(66,62,45,'+(.17-.15*state.lift)+')';ctx.beginPath();
      ctx.ellipse(state.ground.x*view.width,state.ground.y*view.height,b.bw*(.29-.13*state.lift),
        Math.max(2,view.petHeight*.046),0,0,Math.PI*2);ctx.fill();ctx.restore();
    }
    ctx.save();ctx.translate(b.x,b.y);ctx.rotate(state.tilt);
    const part=actor.hands[state.hand];
    const byGroup=actor.pet.group==='hamster'?1.68:actor.pet.group==='rabbit'?1.18:['greyhound','red_panda','giraffe'].includes(actor.breed)?1.04:1.13;
    const hw=Math.max(b.bw*byGroup,actor.breed==='giraffe'?b.bh*.92:b.bh*.80);
    const hh=hw*part.back[3]/part.back[2]*.79;
    const hx=-hw*part.palm[0]-hw*.56*state.withdraw;
    const hy=-hh*(part.palm[1]-.105)+hh*.28*state.withdraw;
    function palm(rect){
      if(state.handAlpha<=.001)return;
      ctx.save();ctx.globalAlpha*=state.handAlpha;ctx.drawImage(actor.hand,...rect,hx,hy,hw,hh);ctx.restore();
    }
    palm(part.back);
    ctx.drawImage(actor.body,...f.rect,-f.belly[0]*b.w,-f.belly[1]*b.h,b.w,b.h);
    palm(part.front);ctx.restore();
    return b;
  }

  /* Positions represent feet in fractions of the stage. Only a completed release calls onPlace. */
  function attach(o){
    const {stage,handle,actor}=o;
    const doc=stage.ownerDocument,win=doc.defaultView||window;
    const reduced=()=>o.reduced?!!o.reduced():!!win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let home=copy(o.position),point=copy(home),source=copy(home),phase='idle',pointer=null,down=null,last=null;
    let start=0,heldAt=0,dest=null,first=null,timer=0,raf=0,tilt=0,lastMove=0,keyboard=false,dead=false,claimed=false;
    let captured=false,serial=0,quietClickUntil=0,releaseQueued=false;
    const listeners=[];
    const now=()=>win.performance.now();
    const on=(target,event,fn,opt)=>{target.addEventListener(event,fn,opt);listeners.push(()=>target.removeEventListener(event,fn,opt));};
    const constrain=p=>o.constrain?o.constrain(copy(p)):{x:clamp(p.x,.1,.9),y:clamp(p.y,.55,.96)};
    const signal=label=>{handle.setAttribute('aria-pressed',String(phase!=='idle'&&phase!=='pending'));if(o.onState)o.onState(label);};
    function emit(s){last=s;o.onFrame(s);}
    function clearClock(){win.clearTimeout(timer);timer=0;if(raf)win.cancelAnimationFrame(raf);raf=0;}
    function uncapture(){
      const id=pointer;pointer=null;
      if(id!==null&&captured){try{if(handle.hasPointerCapture(id))handle.releasePointerCapture(id);}catch{}}
      captured=false;
    }
    function cancel(reason='cancel'){
      if(dead||phase==='idle')return;
      const active=phase!=='pending';clearClock();phase='idle';uncapture();keyboard=false;down=null;releaseQueued=false;serial++;
      if(active){home=copy(source);quietClickUntil=now()+450;emit(rest(home));signal(reason);if(o.onEnd)o.onEnd(false,copy(home));}
    }
    function complete(){
      clearClock();phase='idle';home=copy(dest);keyboard=false;down=null;
      quietClickUntil=now()+450;const ticket=++serial,old=copy(source);
      try{
        const saved=o.onPlace?o.onPlace(copy(home),old):null;
        if(saved&&typeof saved.then==='function')saved.catch(err=>{
          if(!dead&&ticket===serial&&phase==='idle'){home=old;emit(rest(home));signal('error');}
          if(o.onError)o.onError(err);
        });
      }catch(e){home=old;emit(rest(home));signal('error');if(o.onError)o.onError(e);if(o.onEnd)o.onEnd(false,copy(home));return;}
      emit(rest(home));signal('placed');if(o.onEnd)o.onEnd(true,copy(home));
    }
    function tick(t){
      raf=0;if(dead||phase==='idle'||phase==='pending')return;
      if(now()-lastMove>60)tilt*=.89;
      if(phase==='up'&&releaseQueued&&t-start>=span(actor,reduced(),true)*.70){
        first=rising(actor,point,t-start,reduced(),tilt);phase='down';start=t;releaseQueued=false;signal('lower');
      }
      if(phase==='up'&&t-start>=span(actor,reduced(),true)){phase='held';heldAt=t;signal('carry');}
      if(phase==='up')emit(rising(actor,point,t-start,reduced(),tilt));
      else if(phase==='held')emit(holding(actor,point,t-heldAt,reduced(),tilt));
      else if(phase==='down'){
        if(t-start>=span(actor,reduced(),false)){complete();return;}
        emit(lowering(actor,first,dest,t-start,reduced()));
      }
      if(!raf&&!dead&&phase!=='idle')raf=win.requestAnimationFrame(tick);
    }
    function begin(){
      if(dead||phase!=='pending')return;
      if(o.canStart&&!o.canStart()){cancel();return;}
      win.clearTimeout(timer);timer=0;claimed=true;quietClickUntil=now()+450;
      phase='up';start=now();tilt=0;lastMove=start;
      if(pointer!==null){try{handle.setPointerCapture(pointer);captured=true;}catch{}}
      if(o.onStart)o.onStart();
      if(o.getPosition){home=copy(o.getPosition());source=copy(home);point=copy(home);}
      signal('lift');tick(start);
    }
    function press(e){
      if(dead||phase!=='idle'||e.isPrimary===false||(e.button!==undefined&&e.button!==0)||(o.canStart&&!o.canStart()))return;
      serial++;claimed=false;if(o.getPosition)home=copy(o.getPosition());source=copy(home);point=copy(home);keyboard=false;
      pointer=e.pointerId;down={x:e.clientX,y:e.clientY};phase='pending';timer=win.setTimeout(begin,o.holdMs??285);
    }
    function target(e){
      const r=stage.getBoundingClientRect();
      const p={x:clamp(source.x+(e.clientX-down.x)/Math.max(r.width,1),.025,.975),
               y:clamp(source.y+(e.clientY-down.y)/Math.max(r.height,1),.17,1)};
      return o.constrainCarry?o.constrainCarry(p):p;
    }
    function move(e){
      if(dead||pointer!==e.pointerId||!down)return;
      const d=Math.hypot(e.clientX-down.x,e.clientY-down.y);
      if(phase==='pending'&&d>(o.slop??11)){if(e.pointerType==='mouse'&&o.mouseDrag!==false)begin();else{cancel();return;}}
      if(phase!=='up'&&phase!=='held')return;
      const p=target(e),t=now();tilt=clamp((p.x-point.x)*180/Math.max(15,t-lastMove),-.095,.095);
      lastMove=t;point=p;e.preventDefault();e.stopPropagation();
    }
    function release(){
      if(releaseQueued)return;
      dest=constrain(point);uncapture();
      if(phase==='up'&&now()-start<span(actor,reduced(),true)*.70){releaseQueued=true;return;}
      first=last&&last.phase!=='idle'?{...last,ground:copy(point)}:holding(actor,point,0,reduced());
      phase='down';start=now();signal('lower');
      if(raf)win.cancelAnimationFrame(raf);raf=0;tick(start);
    }
    function up(e){
      if(dead||pointer!==e.pointerId)return;
      if(phase==='pending'){cancel();return;}
      if(phase==='up'||phase==='held'){point=target(e);e.preventDefault();e.stopPropagation();release();}
    }
    function key(e){
      if(dead)return;
      if(e.key==='Escape'&&phase!=='idle'){e.preventDefault();cancel();return;}
      if(e.target!==handle||e.repeat&&[' ','Enter'].includes(e.key))return;
      if(e.key===' '||e.key==='Enter'){
        e.preventDefault();
        if(phase==='idle'&&(!o.canStart||o.canStart())){serial++;claimed=false;source=copy(home);point=copy(home);keyboard=true;phase='pending';begin();}
        else if(keyboard&&(phase==='up'||phase==='held'))release();
        return;
      }
      if(!keyboard||!['up','held'].includes(phase))return;
      const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
      const v=directions[e.key];if(!v||releaseQueued)return;e.preventDefault();const d=e.shiftKey ? .025 : .07;
      point=constrain({x:point.x+v[0]*d,y:point.y+v[1]*d});
    }
    on(handle,'pointerdown',press,{capture:true,passive:false});
    on(doc,'pointermove',move,{capture:true,passive:false});on(doc,'pointerup',up,{capture:true,passive:false});
    on(doc,'pointercancel',e=>{if(e.pointerId===pointer)cancel();},true);
    on(handle,'lostpointercapture',e=>{if(e.pointerId===pointer&&captured)cancel();});
    on(handle,'click',e=>{if(claimed&&(phase!=='idle'||now()<quietClickUntil)){e.preventDefault();e.stopImmediatePropagation();}},true);
    on(handle,'contextmenu',e=>{if(phase!=='idle'){e.preventDefault();}},true);
    on(doc,'keydown',key,true);on(doc,'visibilitychange',()=>{if(doc.hidden)cancel();});
    on(win,'blur',()=>cancel());on(win,'pagehide',()=>cancel());on(win,'resize',()=>{if(phase!=='idle')cancel();});
    emit(rest(home));
    return {cancel,refresh(p){if(!dead&&phase==='idle'){home=copy(p);emit(rest(home));}},
      get busy(){return phase!=='idle'&&phase!=='pending';},get position(){return copy(home);},
      destroy(){if(dead)return;cancel();dead=true;clearClock();uncapture();for(const off of listeners)off();}};
  }
  /* Mount over an existing game pet. Keep the original hit target and its short-tap handlers. */
  function mountOverlay(o){
    const {stage,handle,visual,actor}=o;
    if(!visual||visual===handle)throw new TypeError('Pass the inner pet artwork as visual.');
    const layer=stage.ownerDocument.createElement('canvas');
    layer.setAttribute('aria-hidden','true');
    layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none;';
    stage.append(layer);
    const ctx=layer.getContext('2d');
    const originalTouch=handle.style.touchAction,oldPressed=handle.getAttribute('aria-pressed');
    const oldTab=handle.getAttribute('tabindex');
    const addTab=oldTab===null&&handle.tabIndex<0;
    handle.style.touchAction='none';if(addTab)handle.tabIndex=0;
    let playing=false,previousVisibility='';
    function restore(){
      if(!playing)return;playing=false;layer.style.display='none';visual.style.visibility=previousVisibility;
    }
    const controller=attach({stage,handle,actor,position:o.getPosition(),getPosition:o.getPosition,
      canStart:o.canStart,constrain:o.constrain,constrainCarry:o.constrainCarry,mouseDrag:o.mouseDrag??false,
      holdMs:o.holdMs,onState:o.onState,reduced:o.reduced,onPlace:o.onPlace,onError:o.onError,
      onStart(){
        if(o.freeze)o.freeze();previousVisibility=visual.style.visibility;playing=true;
        visual.style.visibility='hidden';layer.style.display='block';
      },
      onFrame(state){
        if(!playing||state.phase==='idle')return;
        const box=stage.getBoundingClientRect(),dpr=Math.min(3,stage.ownerDocument.defaultView.devicePixelRatio||1);
        const w=Math.max(1,Math.round(box.width*dpr)),h=Math.max(1,Math.round(box.height*dpr));
        if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h;}
        ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,box.width,box.height);
        const height=o.getPetHeight();layer.style.zIndex=String(o.depth?o.depth(state.ground):getComputedStyle(handle).zIndex);
        draw(ctx,actor,state,{width:box.width,height:box.height,petHeight:height});
      },
      onEnd(placed,position){restore();if(o.resume)o.resume(placed,position);}
    });
    return {cancel:controller.cancel,refresh:controller.refresh,get busy(){return controller.busy;},
      destroy(){controller.destroy();restore();layer.remove();handle.style.touchAction=originalTouch;
        if(addTab)handle.removeAttribute('tabindex');
        if(oldPressed===null)handle.removeAttribute('aria-pressed');else handle.setAttribute('aria-pressed',oldPressed);
      }};
  }
  const api={ageKey,bind,load,rest,rising,holding,lowering,span,layout,draw,attach,mountOverlay};
  if(typeof window!=='undefined')window.LingoPetPickup=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();
