/* Production Picnic host. All furniture writes and coin claims use the active LingoPet session. */
(() => {
  'use strict';
  const currentScript=document.currentScript;
  const base=new URL('.',currentScript?.src||new URL('assets/club/picnic-club.js',document.baseURI));
  const mediaIcon='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l11-3v12M9 9l11-3"/><ellipse cx="6" cy="18.5" rx="3" ry="2.5"/><ellipse cx="17" cy="15.5" rx="3" ry="2.5"/></svg>';
  function element(tag,cls,text){
    const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;return e;
  }
  function button(label,cls,svg='',showLabel=false){
    const b=element('button',cls);b.type='button';b.setAttribute('aria-label',label);b.title=label;
    if(svg)b.innerHTML=svg;
    if(showLabel||!svg)b.append(element('span','',label));
    return b;
  }
  const bounded=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  function mount({view,visit,Pet,C,Shell,Room,Baby,Sound,AudioHub,breedOf,icons={},openShop,makeWallet}){
    let dead=false,revision=0,buildSeq=0,ctrl=null,edit=false,drag=null,selected=null,loading=false,box=null;
    let roulette=null,rouletteLoad=0,rouletteManifest=null,geoLater=false;
    let noticeTimer=0,timer=0,ro=null,musicOff=null,seenReward=null,previewSuppression=null;
    let lastProfile='',lastPlacements='',pickup=null,pickupActive=false,quietDropUntil=0,lastPointerKind='',petPointer=null;
    const assets=new Map(),hitButtons=new Map(),listeners=[];
    const on=(target,name,fn,opt)=>{target.addEventListener(name,fn,opt);listeners.push(()=>target.removeEventListener(name,fn,opt));};
    const idOf=url=>new URL(url,base).href;
    const api=window.LingoPetClub;
    const json=async(path)=>{const r=await fetch(idOf(path));if(!r.ok)throw Error('Cannot load '+path);return r.json();};
    function picture(path){
      if(assets.has(path))return assets.get(path);
      const p=new Promise((ok,no)=>{const im=new Image();im.decoding='async';im.onload=()=>ok(im);
        im.onerror=()=>no(Error('Cannot load '+path));im.src=idOf(path);});
      assets.set(path,p);p.catch(()=>{if(assets.get(path)===p)assets.delete(path);});return p;
    }
    const sec=element('section','room pr full pk-scene pk-club');
    const room=element('div','pr-room pk-room'),back=element('div','club-backdrop');
    const safe=element('div','club-safe'),field=element('div','club-field'),canvas=element('canvas','');
    canvas.setAttribute('aria-hidden','true');const hits=element('div','club-hits'),controls=element('div','club-controls');
    const petHandle=button('Pick up pet','club-pet');petHandle.replaceChildren();petHandle.hidden=true;
    petHandle.title='Hold and drag to move your pet';petHandle.setAttribute('aria-keyshortcuts','Space Enter ArrowUp ArrowDown ArrowLeft ArrowRight Escape');
    const liftCanvas=element('canvas','club-lift');liftCanvas.setAttribute('aria-hidden','true');liftCanvas.hidden=true;
    const message=element('div','club-stage-status');message.setAttribute('role','status');
    const center=element('div','club-center');center.hidden=true;
    field.append(canvas,hits,petHandle,liftCanvas,controls,message,center);safe.append(field);
    const hud=element('div','pk-hud'),clock=element('span','pk-time');clock.setAttribute('role','timer');
    clock.setAttribute('aria-label','Time left');const tools=element('span','pk-tools');
    const storage=button('Storage','pk-tool pk-box',icons.box),editBtn=button('Move furniture','pk-tool pk-edit',icons.move);
    const music=button('Club music','pk-tool club-play',mediaIcon);
    const home=button('Bring Home','fo-back pk-home',icons.back,true);
    const shopBtn=button('Shop','pk-tool pk-shop',icons.shop);shopBtn.addEventListener('click',()=>{try{Sound.tap();}catch(e){}openShop();});
    editBtn.setAttribute('aria-pressed','false');tools.append(music,shopBtn);hud.append(clock,tools,home);
    room.append(back,safe,hud);sec.append(room);view.classList.remove('scroll');view.append(sec);
    Shell.title('Club');Shell.back(()=>Shell.go(Room,{}));
    const live=()=>{const v=Pet.picnicNow();return !!v&&v.id===visit.id&&v.dest==='club'&&v.pet===Pet.S.dog?.id;};
    const scene=()=>C.ensure(Pet.S).scene.club;
    const profile=()=>({breed:breedOf(Pet.S.dog.breed),age:Baby.stage()});
    function entries(){
      const items=scene().items;
      return Object.entries(items).filter(([id,p])=>C.ITEM[id]?.dest==='club'&&C.owns(Pet.S,id)&&p&&Number.isFinite(p.x)&&Number.isFinite(p.y))
        .map(([id,p])=>({id,x:p.x,y:p.y}));
    }
    function notify(text,duration=3500){clearTimeout(noticeTimer);message.textContent=text;if(text&&duration)noticeTimer=setTimeout(()=>{message.textContent='';},duration);}
    function alertState(text,label,fn){
      center.replaceChildren(element('span','',text));center.hidden=false;
      if(label){const b=button(label,'club-action');b.onclick=fn;center.append(b);}
    }
    const name=id=>{const v=C.ITEM[id];return v?C.itemName(v):'';};
    function closeSheet(){if(box){box.remove();box=null;storage.focus({preventScroll:true});}}
    function editControls(){
      controls.replaceChildren();
      controls.classList.remove('club-at');controls.style.left=controls.style.top='';
      if(!selected||!scene().items[selected])return;
      const id=selected,b=button('Store '+name(id),'club-action',icons.box);b.title='Store '+name(id);
      const rec=records().find(v=>v.id===id);if(rec&&!edit){const [l,t,r]=rec.bounds;controls.classList.add('club-at');controls.style.left=Math.min(88,Math.max(12,50*(l+r)/api.width))+'%';controls.style.top=Math.max(9,100*t/api.height-1)+'%';}      /* 300단계: 꾹 누른 가구 위에 Store */
      b.innerHTML=(icons.box||'')+'<span>Store</span>';b.setAttribute('aria-label','Store '+name(id));
      b.onclick=()=>{if(!live())return;cancelDrag();const result=Pet.picnicStore(id);
        if(!result?.ok){notify('Could not store this item.');return;}
        selected=null;refresh().catch(showAssetError);};controls.append(b);
    }
    function showAssetError(err){
      if(dead)return;console.warn('LingoPet Club',err);
      alertState('The club could not be opened.','Retry',()=>{boot();});
    }
    function status(s){
      if(dead)return;
      locatePet(s);
      if(s.reward&&s.reward!==null){
        const token=[s.noticeSeq,s.reward.day,s.reward.amount].join('/');
        if(token!==seenReward){seenReward=token;if(s.reward.awarded)notify('+10 coins');}
      }
      for(const [id,b] of hitButtons){if(C.ITEM[id]?.fam==='mirrorball')b.setAttribute('aria-pressed',String(!!s.mirrors[id]));}
    }
    const audio=new Audio();audio.loop=true;audio.preload='metadata';
    const ogg=!!audio.canPlayType('audio/ogg; codecs="vorbis"');
    let usingFallback=!ogg,musicBlocked=false,musicTrying=false,musicError=false,musicRequested=false;
    audio.src=idOf(ogg?'club-loop.ogg':'club-loop.mp3');
    const wasSolo=!!AudioHub?.soloing;const wasHeld=!!window.__bgmHeld;
    if(AudioHub?.solo)AudioHub.solo(true);else Sound.hold(true);
    function musicUI(){
      const sounding=!audio.paused&&!audio.ended;
      music.setAttribute('aria-pressed',String(sounding));const action=sounding?'Mute club music':'Play club music';
      music.setAttribute('aria-label',action);music.title=action;
    }
    function syncMusic(gesture=false){
      if(dead)return;
      audio.volume=.5*bounded(AudioHub?.musicLevel?.()??1,0,1);
      if(!Sound.musicOn||document.hidden){audio.pause();musicUI();return;}
      if(!audio.paused||musicTrying||musicError||(!gesture&&musicBlocked)){musicUI();return;}
      musicTrying=true;
      const promise=audio.play();
      Promise.resolve(promise).then(()=>{musicTrying=false;musicBlocked=false;if(dead||document.hidden||!Sound.musicOn)audio.pause();musicUI();})
        .catch(e=>{musicTrying=false;if(e.name==='NotAllowedError')musicBlocked=true;musicUI();});
    }
    on(audio,'play',musicUI);on(audio,'pause',musicUI);
    on(audio,'error',()=>{
      if(dead)return;
      if(!usingFallback){usingFallback=true;audio.src=idOf('club-loop.mp3');musicTrying=false;syncMusic(true);}
      else{musicError=true;musicUI();if(musicRequested)notify('Club music could not be loaded.');}
    });
    if(AudioHub?.on)musicOff=AudioHub.on(()=>syncMusic());
    on(music,'click',()=>{
      musicRequested=true;
      if(!audio.paused){Sound.setMusic(false);audio.pause();}
      else{if(!Sound.musicOn)Sound.setMusic(true);if(musicError){musicError=false;audio.load();}syncMusic(true);}
      musicUI();
    });
    on(sec,'pointerdown',e=>{if(!music.contains(e.target))syncMusic(true);},true);
    on(sec,'keydown',e=>{if(!music.contains(e.target))syncMusic(true);},true);
    syncMusic();
    async function openRoulette(item){
      const ticket=++rouletteLoad,p=profile();
      try{
        const manifest=rouletteManifest||(rouletteManifest=await json('roulette/manifest.json'));
        if(dead||ticket!==rouletteLoad||!live()||edit||!scene().items[item.id])return;
        roulette?.close();
        roulette=window.LingoPetRoulette.open({theme:item.item.theme,breed:p.breed,age:p.age,
          manifest,host:sec,resolve:path=>idOf('roulette/'+path),sound:()=>Sound.sfxOn!==false && Sound.on!==false,
          onClose:()=>{roulette=null;if(geoLater&&!dead){geoLater=false;geometry();}}});      // 300: 룰렛을 쓰는 동안(키보드가 올라와도) 방을 다시 그리지 않음
        await roulette.ready;
      }catch(err){if(!dead)showAssetError(err);}
    }
    function boxes(){
      if(!ctrl?.room)return;
      const items=ctrl.room.items,current=new Set(items.map(i=>i.id));const {width:W,height:H}=api;
      for(const [id,b] of hitButtons){if(!current.has(id)){b.remove();hitButtons.delete(id);}}
      for(const i of items){
        const [l,t,r,bottom]=i.bounds;let b=hitButtons.get(i.id);
        if(!b){b=button(name(i.id),'club-hit');b.replaceChildren();b.dataset.id=i.id;hitButtons.set(i.id,b);hits.append(b);}
        b.style.left=100*l/W+'%';b.style.top=100*t/H+'%';b.style.width=100*(r-l)/W+'%';b.style.height=100*(bottom-t)/H+'%';
        b.style.zIndex=String(10+Math.round((i.z+6)*100));
        b.setAttribute('aria-label',(edit?'Move or store ':'')+name(i.id));
        if(i.fam==='mirrorball'&&!edit)b.setAttribute('aria-pressed',String(!!ctrl.snapshot().mirrors[i.id]));else b.removeAttribute('aria-pressed');
      }
    }
    function locatePet(state){
      const bounds=state.petBounds;
      if(!pickup||edit||!state.ready||state.phase!=='idle'||!bounds){
        if(!pickupActive)petHandle.hidden=true;return;
      }
      const [l,t,r,b]=bounds;
      petHandle.style.left=100*l+'%';petHandle.style.top=100*t+'%';
      petHandle.style.width=100*(r-l)+'%';petHandle.style.height=100*(b-t)+'%';petHandle.hidden=false;
    }
    function clearPickup(){
      pickup?.destroy();pickup=null;pickupActive=false;petPointer=null;petHandle.hidden=true;liftCanvas.hidden=true;
    }
    function wirePickup(actor){
      const lift=window.LingoPetPickup,ctx=liftCanvas.getContext('2d');
      liftCanvas.width=api.width;liftCanvas.height=api.height;
      const reduced=()=>!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const landing=p=>petPointer&&ctrl.platformAt(petPointer)?petPointer:p;
      pickup=lift.attach({stage:field,handle:petHandle,actor,position:ctrl.snapshot().foot,
        getPosition:()=>ctrl.snapshot().foot,
        canStart:()=>!dead&&!loading&&!edit&&!box&&live()&&ctrl.snapshot().phase==='idle',
        constrain:p=>{const q=landing(p);return {x:bounded(q.x,.045,.955),y:bounded(q.y,(api.fy?api.fy(.38):.38),.975)};},
        mouseDrag:true,get holdMs(){return lastPointerKind==='mouse'?285:0;},reduced,
        onStart(){pickupActive=true;ctrl.cancel();ctrl.setPetHidden(true);liftCanvas.hidden=false;
          sec.classList.add('club-carrying');},
        onFrame(state){
          if(!pickupActive||state.phase==='idle'||!ctrl?.room)return;
          ctx.clearRect(0,0,api.width,api.height);
          const onStage=ctrl.platformAt(landing(state.ground));
          if(onStage){
            const platform=ctrl.room.items.find(i=>i.id===onStage),at=platform.point(platform.item.rig.dance);
            const [left,top,right,bottom]=platform.bounds;
            ctx.save();ctx.fillStyle='rgba(189,255,217,.34)';ctx.beginPath();
            ctx.ellipse(at.x*api.width,at.y*api.height,(right-left)*.42,(bottom-top)*.17,0,0,Math.PI*2);
            ctx.fill();ctx.restore();
          }
          const petHeight=ctrl.room.frames.idle.rect[3]*ctrl.room.scale;
          lift.draw(ctx,actor,state,{width:api.width,height:api.height,petHeight});
        },
        onPlace(p){if(!dead&&live()&&!edit)ctrl.landAt(p);},
        onEnd(){pickupActive=false;petPointer=null;liftCanvas.hidden=true;sec.classList.remove('club-carrying');
          quietDropUntil=performance.now()+450;ctrl?.setPetHidden(false);if(ctrl)locatePet(ctrl.snapshot());},
        onError:()=>notify('Could not move your pet.')
      });
      locatePet(ctrl.snapshot());
    }
    // Some touch browsers deliver a synthetic click to furniture below the drop.
    function rememberPointer(e){
      if(!petPointer||e.pointerId!==petPointer.id)return;
      const r=field.getBoundingClientRect();
      petPointer.x=(e.clientX-r.left)/Math.max(1,r.width);petPointer.y=(e.clientY-r.top)/Math.max(1,r.height);
    }
    on(field,'pointerdown',e=>{if(e.isPrimary===false||e.button!==0)return;
      quietDropUntil=0;lastPointerKind=e.pointerType;
      if(e.target===petHandle){petPointer={id:e.pointerId};rememberPointer(e);}
    },true);
    on(document,'pointermove',rememberPointer,true);on(document,'pointerup',rememberPointer,true);
    on(document,'keydown',e=>{if(e.target===petHandle)petPointer=null;},true);
    on(field,'click',e=>{
      if((pickupActive||performance.now()<quietDropUntil)&&e.detail>0){e.preventDefault();e.stopImmediatePropagation();}
    },true);
    function cancelDrag(){
      if(!drag)return;
      const d=drag;drag=null;clearTimeout(d.timer);d.el.classList.remove('club-held');try{d.el.releasePointerCapture(d.pid);}catch{}
      if(d.moved&&ctrl?.room){ctrl.setPositions({[d.id]:d.start});boxes();}
    }
    async function refresh(){
      if(dead||!ctrl||!live())return;
      ++rouletteLoad;roulette?.close();
      const token=++revision,list=entries(),p=profile();
      cancelDrag();clearPickup();loading=true;selected=null;controls.replaceChildren();hits.style.pointerEvents='none';hits.inert=true;
      const oldFoot=ctrl.snapshot().foot;
      lastPlacements=JSON.stringify(list);lastProfile=p.breed+'/'+p.age;
      try{
        const [ready,actor]=await Promise.all([
          ctrl.select({...p,theme:'basic',placements:list,rest:oldFoot?{x:bounded(oldFoot.x,.045,.955),y:bounded(oldFoot.y,(api.fy?api.fy(.38):.38),.975)}:undefined}),
          window.LingoPetPickup.load(p.breed,p.age)
        ]);
        if(dead||revision!==token||!ready)return;
        wirePickup(actor);boxes();if(list.length)center.hidden=true;
        else center.hidden=true;
      }finally{
        if(!dead&&revision===token){loading=false;hits.inert=false;hits.style.pointerEvents='';}
      }
    }
    function makeStoreSheet(){
      if(!live())return;closeSheet();cancelDrag();pickup?.cancel();ctrl?.cancel();const sheet=element('div','pk-sheet');box=sheet;
      const inside=element('div','pk-sh-in'),head=element('div','pk-sh-top');
      inside.setAttribute('role','dialog');inside.setAttribute('aria-modal','true');inside.setAttribute('aria-label','Club storage');
      const shop=button('Shop','pk-sh-shop',icons.shop),x=button('Close','pk-x',icons.x);
      head.append(element('b','','Club'),shop,x);inside.append(head);
      const grid=element('div','pk-sh-grid club-sh-grid'),items=scene().items;
      for(const item of Object.values(C.ITEM)){
        if(item.dest!=='club'||!C.owns(Pet.S,item.id)||items[item.id])continue;
        const b=button('Place '+name(item.id),'pk-sh-it');b.replaceChildren();const image=element('img','');
        image.src=item.shop||item.img;image.alt='';image.draggable=false;b.append(image);b.onclick=()=>{
          if(!live())return;
          if(Pet.picnicPlace(item.id)?.ok){closeSheet();refresh().catch(showAssetError);}
          else notify('Could not place this item.');
        };grid.append(b);
      }
      if(!grid.childElementCount){const p=element('p','pk-sh-none');p.innerHTML=icons.box||'';inside.append(p);}
      else inside.append(grid);
      x.onclick=closeSheet;shop.onclick=()=>{closeSheet();openShop();};sheet.onclick=e=>{if(e.target===sheet)closeSheet();};
      sheet.addEventListener('keydown',e=>{
        if(e.key==='Escape'){e.preventDefault();closeSheet();}
        if(e.key==='Tab'){const btns=inside.querySelectorAll('button');if(!btns.length)return;const first=btns[0],last=btns[btns.length-1];
          if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
          else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
        }
      });
      sheet.append(inside);sec.append(sheet);x.focus();
    }
    function clamped(i,x,y){
      const [l,t,r,b]=i.bounds,ax=i.anchor.x,ay=i.anchor.y,W=api.width,H=api.height;
      const minX=ax-l/W+.004,maxX=ax+1-r/W-.004;
      if(i.fam==='mirrorball')return {x:bounded(x,minX,maxX),y:.004};
      return {x:bounded(x,minX,maxX),y:bounded(y,Math.max(api.fy?api.fy(.54):.54,ay-t/H+.004),Math.min(.98,ay+1-b/H-.004))};
    }
    function records(){return ctrl?.room?.items||[];}
    /* 300단계: 홈처럼 가구를 0.6초 꾹 → 들어서 끌어 놓기 · 그대로 떼면 위에 Store · 짧게 톡 → 원래 동작 (이동 단추 없음) */
    const HOLD=600;let noClickUntil=0;
    function holdOn(d){
      if(drag!==d||d.cancel||d.on||!live())return;
      d.on=true;ctrl.cancel();pickup?.cancel();selected=null;editControls();d.el.classList.add('club-held');
      try{navigator.vibrate&&navigator.vibrate(14);}catch{}try{Sound.lift?Sound.lift():Sound.tap();}catch{}
      window.__clubLift=d.id;
    }
    function press(e){
      if(loading||drag||e.isPrimary===false||(e.pointerType==='mouse'&&e.button!==0)||!live())return;
      const el=e.target.closest('button[data-id]');if(!el)return;const i=records().find(v=>v.id===el.dataset.id);if(!i)return;
      if(selected&&selected!==i.id){selected=null;editControls();}
      drag={id:i.id,el,pid:e.pointerId,x:e.clientX,y:e.clientY,start:{...i.anchor},item:i,moved:false,p:{...i.anchor},on:edit,slop:e.pointerType==='touch'?14:8};
      if(edit){ctrl.cancel();selected=i.id;editControls();}else{const d=drag;d.timer=setTimeout(()=>holdOn(d),HOLD);}
      try{el.setPointerCapture(e.pointerId);}catch{}
      e.preventDefault();
    }
    function move(e){
      if(!drag||e.pointerId!==drag.pid)return;const d=drag,dx=e.clientX-d.x,dy=e.clientY-d.y;
      if(!d.on){if(!d.cancel&&Math.hypot(dx,dy)>d.slop){d.cancel=true;clearTimeout(d.timer);}return;}
      if(!d.moved&&Math.hypot(dx,dy)<5)return;
      const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;
      d.moved=true;d.p=clamped(d.item,d.start.x+dx/r.width,d.start.y+dy/r.height);
      ctrl.setPositions({[d.id]:d.p});boxes();e.preventDefault();
    }
    function lift(e){
      if(!drag||drag.pid!==e.pointerId)return;clearTimeout(drag.timer);
      if(!drag.on){const d=drag;drag=null;try{d.el.releasePointerCapture(d.pid);}catch{}return;}      // 짧게 톡 → click에서 원래 동작
      move(e);const d=drag;drag=null;d.el.classList.remove('club-held');
      try{d.el.releasePointerCapture(d.pid);}catch{}
      previewSuppression=d.id;noClickUntil=performance.now()+450;
      if(!edit&&!d.moved){selected=d.id;editControls();}
      if(d.moved){if(!live()||!Pet.picnicMove(d.id,d.p.x,d.p.y)?.ok){ctrl.setPositions({[d.id]:d.start});notify('Could not move this item.');}
        lastPlacements=JSON.stringify(entries());boxes();}
    }
    on(hits,'pointerdown',press);on(document,'pointermove',move,{passive:false});on(document,'pointerup',lift);
    on(document,'pointercancel',e=>{if(drag?.pid===e.pointerId)cancelDrag();});
    on(hits,'lostpointercapture',e=>{if(drag?.pid===e.pointerId)cancelDrag();});
    on(hits,'click',e=>{
      const b=e.target.closest('button[data-id]');if(!b||loading||!ctrl||!live())return;
      const id=b.dataset.id;
      if(edit){if(previewSuppression===id){previewSuppression=null;return;}selected=id;editControls();return;}
      if(performance.now()<noClickUntil)return;
      if(selected){selected=null;editControls();}
      /* 12.77.5: 클럽 가구도 누르면 애정도 +1 (마당·바닷가·캠핑장과 같은 규칙: 장소마다 하루 3번) */
      try{const r=Pet.picnicAff('club');if(r&&r.ok&&r.gain>0)affPop();}catch(_){}
      ctrl.activate(id);
    });
    function affPop(){
      try{
        const e=document.createElement('i');e.className='pk-aff';
        e.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3.6 12.9A5 5 0 0 1 12 6.1a5 5 0 0 1 8.4 6.8z" fill="#FF6F91"/></svg><b>+1</b>';
        const fr=field.getBoundingClientRect(),pr=petHandle.hidden?null:petHandle.getBoundingClientRect();
        e.style.left=(pr?pr.left+pr.width/2-fr.left:fr.width/2)+'px';e.style.top=Math.max(4,(pr?pr.top-fr.top:fr.height*.5)-6)+'px';
        field.appendChild(e);setTimeout(()=>e.remove(),1500);
        try{Sound.pop();}catch(_){}
      }catch(_){}
    }
    on(hits,'keydown',e=>{
      if(!edit||loading||!live())return;const b=e.target.closest('button[data-id]');if(!b)return;
      const i=records().find(v=>v.id===b.dataset.id);if(!i)return;
      const steps={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
      if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();selected=i.id;editControls();controls.querySelector('button')?.focus();return;}
      if(!steps[e.key])return;e.preventDefault();selected=i.id;const d=e.shiftKey ? .065 : .018;
      const p=clamped(i,i.anchor.x+steps[e.key][0]*d,i.anchor.y+steps[e.key][1]*d);
      if(Pet.picnicMove(i.id,p.x,p.y)?.ok){ctrl.setPositions({[i.id]:p});lastPlacements=JSON.stringify(entries());boxes();editControls();}
    });
    on(editBtn,'click',()=>{
      if(!ctrl||loading)return;cancelDrag();pickup?.cancel();ctrl.cancel();previewSuppression=null;edit=!edit;selected=null;sec.classList.toggle('pk-editing',edit);
      editBtn.setAttribute('aria-pressed',String(edit));editBtn.setAttribute('aria-label',edit?'Finish moving furniture':'Move furniture');
      if(icons.move)editBtn.innerHTML=edit?icons.done:icons.move;locatePet(ctrl.snapshot());boxes();editControls();
    });
    on(hits,'contextmenu',e=>{if(e.target.closest('button[data-id]'))e.preventDefault();});
    on(field,'pointerdown',e=>{if(selected&&!edit&&!e.target.closest('.club-controls, button[data-id]')){selected=null;editControls();}},true);
    on(storage,'click',makeStoreSheet);on(home,'click',()=>{if(live())Pet.picnicEnd(visit.id);Shell.go(Room,{});});
    function geometry(){
      if(dead)return;if(roulette){geoLater=true;return;}const rect=room.getBoundingClientRect(),header=document.querySelector('.app .top');
      const hudHeight=(header?Math.max(0,header.getBoundingClientRect().bottom-rect.top):54)+6;
      room.style.setProperty('--hud',hudHeight+'px');
      const playableHeight=Math.max(80,rect.height-hudHeight-72),sr=safe.getBoundingClientRect(),tall=!!api.setHeight&&sr.width>0&&sr.height/sr.width>660/900+.02;
      sec.classList.toggle('club-tall',tall);field.style.maxWidth=tall?'':(playableHeight*900/660)+'px';
      const was=api.height;if(api.setHeight)api.setHeight(tall?900*sr.height/sr.width:660);
      cancelDrag();pickup?.cancel();ctrl?.cancel();
      if(api.height!==was&&ctrl)refresh();else boxes();
    }
    function check(){
      if(dead)return;
      if(!live()){Pet.picnicTick();Shell.go(Room,{});return;}
      const seconds=Math.max(0,Math.ceil((visit.to-Pet.now())/1000));
      clock.textContent='⏱ '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
      if(ctrl&&!loading&&!drag&&!pickupActive){
        const p=profile(),key=p.breed+'/'+p.age;
        if(key!==lastProfile||JSON.stringify(entries())!==lastPlacements)refresh().catch(showAssetError);
      }
      if(!AudioHub?.on)syncMusic();
    }
    on(window,'resize',geometry);
    if(typeof ResizeObserver!=='undefined'){ro=new ResizeObserver(geometry);ro.observe(room);}
    on(document,'visibilitychange',()=>{
      if(document.hidden){cancelDrag();ctrl?.cancel();audio.pause();}
      else{check();if(!dead)syncMusic();}musicUI();
    });
    async function boot(){
      const local=++buildSeq;++revision;cancelDrag();clearPickup();ctrl?.destroy();ctrl=null;loading=true;hits.replaceChildren();hitButtons.clear();
      center.hidden=true;try{
        const [furniture,pets]=await Promise.all([json('furniture.json'),json('pets.json')]);
        if(dead||buildSeq!==local||!live())return;
        const wallet=makeWallet();
        if(!wallet||typeof wallet.claim!=='function'||typeof wallet.read!=='function')throw Error('A club wallet is required');
        ctrl=api.create(canvas,{furniture,pets,image:picture,wallet,sound:Sound,onRoulette:openRoulette,settings:{getMirror:id=>!!scene().mirrors?.[id],
          setMirror:(value,id)=>{const r=Pet.clubMirror(id,value);if(r?.ok===false)throw Error('Mirror setting not saved');}},
          beatTime:()=>!audio.paused?audio.currentTime:null,onChange:status,
          onError:()=>{if(!dead)notify('Could not sync the club. Try again when connected.');}});
        await refresh();
      }catch(e){if(!dead&&buildSeq===local){loading=false;showAssetError(e);}}
    }
    geometry();timer=setInterval(check,1000);Promise.resolve().then(()=>{if(!dead){check();if(!dead)boot();}});
    return {destroy(){
      if(dead)return;dead=true;++rouletteLoad;roulette?.close();++revision;++buildSeq;clearInterval(timer);clearTimeout(noticeTimer);cancelDrag();clearPickup();ro?.disconnect();
      for(const off of listeners)off();musicOff?.();ctrl?.destroy();audio.pause();audio.removeAttribute('src');audio.load();
      if(AudioHub?.solo){AudioHub.solo(wasSolo);}else Sound.hold(wasHeld);
      assets.clear();sec.remove();
    }};
  }
  window.LingoPetClubHost={mount};
})();
