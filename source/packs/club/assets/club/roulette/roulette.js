/* LingoPet Club roulette. All angles are clockwise screen angles, in radians. */
(() => {
  'use strict';
  const TAU=2*Math.PI, top=-Math.PI/2;
  const colors=['#f5b1b9','#ffe092','#bfdbb6','#d7c2ed'];
  const cx=425, cy=253, scale=1.48, radius=89*scale, tile=176;
  const bound=n=>Math.max(0,Math.min(1,n));
  const mod=(a,n)=>((a%n)+n)%n;
  const eased=x=>{x=bound(x);return x*x*(3-2*x)};
  const paw='<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><ellipse cx="7" cy="12" rx="3" ry="4" transform="rotate(-22 7 12)"/><ellipse cx="13" cy="7" rx="3" ry="4"/><ellipse cx="21" cy="8" rx="3" ry="4" transform="rotate(13 21 8)"/><ellipse cx="26" cy="14" rx="3" ry="4" transform="rotate(23 26 14)"/><path d="M7 23c0-4 4-6 6-9 2-3 5-3 7 1 2 3 6 5 6 9 0 5-5 5-9 3-5 2-10 1-10-4z"/></svg>';
  const xIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
  function button(name,cls,icon){
    const b=document.createElement('button');b.type='button';b.className=cls;b.setAttribute('aria-label',name);b.innerHTML=icon;return b;
  }
  function random(){const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]/4294967296}
  // Rejection sampling keeps every populated slot equally likely.
  function uniformIndex(n){
    const bytes=new Uint32Array(1),limit=Math.floor(4294967296/n)*n;
    do{crypto.getRandomValues(bytes)}while(bytes[0]>=limit);
    return bytes[0]%n;
  }
  function winnerAt(angle,count){return Math.floor(mod(-angle,TAU)/(TAU/count))%count}
  function landing(start,n,index,laps,jitter){
    const step=TAU/n,inside=(index+.5+jitter)*step;
    return start-laps*TAU-mod(start+inside,TAU);
  }
  // Accelerate while the paw is in contact, then coast with a long deceleration.
  function travel(u,distance,seconds){
    u=bound(u);
    const grip=.155/seconds,sweep=Math.PI*.32;
    if(u<=grip)return sweep/distance*(u/grip)**2;
    const power=2*sweep*(1-grip)/(grip*(distance-sweep));
    const coast=(u-grip)/(1-grip);
    return (sweep+(distance-sweep)*(1-(1-coast)**power))/distance;
  }
  function circle(ctx,x,y,r,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()}
  const graphemes=globalThis.Intl?.Segmenter?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
  function compact(text,ctx,max){
    if(ctx.measureText(text).width<=max)return text;
    const chars=graphemes?Array.from(graphemes.segment(text),p=>p.segment):Array.from(text);
    let result='';for(const ch of chars){if(ctx.measureText(result+ch+'…').width>max)break;result+=ch}return result+'…';
  }
  function drawDial(g,x,y,r,angle,entries,{tick=0,hub=false}={}){
    const entriesToDraw=entries.length?entries:colors.map((_,index)=>({text:'',index}));
    const gap=TAU/entriesToDraw.length;
    g.save();g.translate(x,y);
    g.save();g.rotate(angle);
    entriesToDraw.forEach((ent,j)=>{
      const a=top+j*gap;g.fillStyle=colors[ent.index];g.beginPath();g.moveTo(0,0);g.arc(0,0,r,a,a+gap+.0009);g.fill();
      if(entriesToDraw.length>1){g.strokeStyle='#fff8e5aa';g.lineWidth=r*.012;g.beginPath();g.moveTo(0,0);g.lineTo(r*Math.cos(a),r*Math.sin(a));g.stroke()}
      if(!ent.text)return;
      const mid=a+gap/2;
      g.save();g.translate(Math.cos(mid)*r*.61,Math.sin(mid)*r*.61);g.rotate(mid+Math.PI/2);
      const facing=mod(mid+Math.PI/2+angle+Math.PI,TAU)-Math.PI;
      if(Math.abs(facing)>Math.PI/2)g.rotate(Math.PI);
      g.font='650 '+(r*.147)+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#3c3345';
      g.fillText(compact(ent.text,g,r*(entriesToDraw.length<3?1.16:.83)),0,0);g.restore();
    });
    g.restore();
    g.save();g.translate(0,-r*1.025);g.rotate(tick);g.fillStyle='#ad742a';g.beginPath();g.moveTo(-r*.18,-2);g.lineTo(r*.18,-2);g.lineTo(r*.023,r*.30);g.quadraticCurveTo(0,r*.34,-r*.025,r*.30);g.closePath();g.fill();
    g.fillStyle='#ffd97c';g.beginPath();g.moveTo(-r*.15,-2);g.lineTo(r*.15,-2);g.lineTo(0,r*.24);g.closePath();g.fill();g.restore();
    if(hub){circle(g,0,0,r*.166,'#ad7c37');circle(g,0,-r*.015,r*.151,'#ffd578')}
    g.restore();
  }
  const imgCache=new Map();
  function loadImage(src){
    if(!imgCache.has(src)){const im=new Image();imgCache.set(src,new Promise((res,rej)=>{im.onload=()=>res(im);im.onerror=()=>{imgCache.delete(src);rej(Error('Could not load roulette art'))};im.src=src}))}
    return imgCache.get(src);
  }
  function chime(audio,hz,t,duration=.08,gain=.035){
    if(!audio||audio.state!=='running')return;
    const source=audio.createOscillator(),level=audio.createGain();source.type='sine';source.frequency.setValueAtTime(hz,t);
    level.gain.setValueAtTime(.0001,t);level.gain.exponentialRampToValueAtTime(gain,t+.005);level.gain.exponentialRampToValueAtTime(.0001,t+duration);
    source.connect(level);level.connect(audio.destination);source.start(t);source.stop(t+duration+.01);
  }
  function open({theme='basic',breed='maltese',age='baby',manifest,resolve,host=document.body,sound=()=>true,onClose=()=>{}}){
    age=age==='young'?'adult':age;
    const skin=manifest.themes[theme],actor=manifest.pets[breed]?.stages[age];
    if(!skin||!actor)throw Error('Unknown roulette theme or pet');
    const prev=document.activeElement,dialog=document.createElement('dialog');dialog.className='lp-wheel-dialog';dialog.setAttribute('aria-label','클럽 룰렛');
    const shell=document.createElement('div');shell.className='lp-wheel-shell';const stage=document.createElement('div');stage.className='lp-wheel-stage';
    const canvas=document.createElement('canvas');canvas.width=990;canvas.height=819;canvas.setAttribute('aria-hidden','true');
    const g=canvas.getContext('2d'),result=document.createElement('output');result.className='lp-wheel-result';result.setAttribute('aria-live','polite');
    const spin=button('룰렛 돌리기','lp-wheel-go',paw),close=button('닫기','lp-wheel-close',xIcon);
    const form=document.createElement('div');form.className='lp-wheel-fields';
    const fields=colors.map((color,j)=>{const lab=document.createElement('label');lab.className='lp-wheel-field';lab.style.setProperty('--chip',color);
      const dot=document.createElement('i');dot.setAttribute('aria-hidden','true');const input=document.createElement('input');input.type='text';input.placeholder=' ';input.autocomplete='off';input.setAttribute('aria-label','후보 '+(j+1));input.enterKeyHint=j<3?'next':'done';
      input.addEventListener('input',edit);input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();if(j<3)fields[j+1].focus();else spin.focus()}});
      lab.append(dot,input);form.append(lab);return input});
    stage.append(canvas,spin,result,close);shell.append(stage,form);dialog.append(shell);host.append(dialog);
    let angle=0,run=null,anim=0,dead=false,loaded=false,images,buffer=[],audio=null,lastTick=-1,tickTime=-10000,popped=0;
    const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
    function edit(){if(run)return;buffer=fields.flatMap((f,index)=>f.value.trim()?[{index,text:f.value.trim()}]:[]);
      popped=0;result.textContent='';result.classList.remove('pop');spin.disabled=!loaded||buffer.length<1;draw(performance.now())}
    function cleanup(){if(dead)return;dead=true;cancelAnimationFrame(anim);audio?.close().catch(()=>{});dialog.remove();if(prev?.isConnected)prev.focus({preventScroll:true});onClose()}
    close.onclick=()=>dialog.close();dialog.addEventListener('close',cleanup,{once:true});
    dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}});
    function kickoff(){
      if(run||buffer.length<1||!loaded)return;
      if(sound()&&!audio){const Context=window.AudioContext||window.webkitAudioContext;try{if(Context)audio=new Context()}catch{}}
      audio?.resume().catch(()=>{});const now=performance.now(),winner=uniformIndex(buffer.length),small=reduce();
      run={start:now,initial:angle,end:landing(angle,buffer.length,winner,small?0:4+uniformIndex(3),(random()-.5)*.46),entries:buffer.map(e=>({...e})),lead:small?120:400,roll:small?360:4350+random()*850,small};
      fields.forEach(f=>f.readOnly=true);spin.disabled=true;popped=0;result.textContent='';result.classList.remove('pop');lastTick=-1;tickTime=-10000;
      dialog.scrollTop=0;cancelAnimationFrame(anim);draw(now);
    }
    spin.onclick=kickoff;
    function draw(ms){
      if(dead||!loaded)return;
      let frame=0,amount=0,phase=0;
      if(run){
        const elapsed=Math.max(0,ms-run.start);phase=elapsed;
        const u=bound((elapsed-run.lead)/run.roll);angle=run.initial+(run.end-run.initial)*(run.small?eased(u):travel(u,run.initial-run.end,run.roll/1000));
        frame=run.small?(u<.6?12:24):elapsed<400?Math.min(11,Math.floor(elapsed/400*12)):elapsed<555?12+Math.min(7,Math.floor((elapsed-400)/155*8)):elapsed<810?20+Math.min(3,Math.floor((elapsed-555)/255*4)):24+Math.floor(elapsed/580)%2;
        const clickSlot=Math.floor((angle-top)/(TAU/Math.max(12,buffer.length*4)));
        if(u>0&&clickSlot!==lastTick){if(!run.small&&ms-tickTime>50){tickTime=ms;if(audio&&sound())chime(audio,900+(1-u)*500,audio.currentTime,.028,.021)}lastTick=clickSlot}
        if(u>=1){angle=mod(run.end,TAU);const winner=run.entries[winnerAt(angle,run.entries.length)];
          run=null;fields.forEach(f=>f.readOnly=false);spin.disabled=false;result.textContent=winner.text;result.classList.add('pop');popped=ms;
          if(audio&&sound()){chime(audio,660,audio.currentTime,.13);chime(audio,880,audio.currentTime+.085,.19)}
        }
      }
      if(popped){amount=bound((ms-popped)/690);frame=26+Math.min(5,Math.floor(amount*6))}
      const [art,sheet]=images;
      g.setTransform(1.5,0,0,1.5,0,0);g.clearRect(0,0,660,546);
      // Low stage lighting, a pool of light and two contact shadows ground the furniture.
      const glow=g.createRadialGradient(390,449,24,390,449,293);glow.addColorStop(0,'#b799c548');glow.addColorStop(1,'#a895cf00');
      g.fillStyle=glow;g.fillRect(0,0,660,546);
      g.fillStyle='#221c3d55';g.beginPath();g.ellipse(cx,493,156,16,0,0,TAU);g.fill();
      g.drawImage(art,cx-skin.cx*scale,cy-skin.cy*scale,336*scale,336*scale);
      const flick=run&&!run.small?Math.exp(-Math.max(0,ms-tickTime)/65)*.11:0;
      drawDial(g,cx,cy,radius,angle,buffer,{tick:flick});
      const s=age==='baby'?1.26:1.43,feetX=235,feetY=466;
      let x=feetX-88*s,y=feetY-157*s;
      if(run&&!run.small&&phase<810){
        const a=207*Math.PI/180-Math.min(Math.PI*.32,run.initial-angle);
        const pt=actor.tips[frame];const targetX=cx+radius*1.045*Math.cos(a)-pt[0]*s,targetY=cy+radius*1.045*Math.sin(a)-pt[1]*s;
        const reach=phase<400?eased((phase-85)/315):1-eased((phase-555)/255);
        x+=(targetX-x)*reach;y+=(targetY-y)*reach;
      }
      if(popped&&!reduce())y-=Math.sin(amount*Math.PI)*24;
      g.fillStyle='#221c3d55';g.beginPath();g.ellipse(feetX,feetY+2,67,9,0,0,TAU);g.fill();
      g.drawImage(sheet,frame%8*tile,Math.floor(frame/8)*tile,tile,tile,x,y,tile*s,tile*s);
      if(popped&&amount<1&&!reduce()){for(let i=0;i<12;i++){const a=TAU*i/12;g.save();g.translate(cx+Math.cos(a)*(75+amount*156),cy+Math.sin(a)*(65+amount*134));g.rotate(a+amount*1.8);g.globalAlpha=1-amount;g.fillStyle=colors[i%4];g.fillRect(-3,-7,6,14);g.restore()}}
      if(run||(popped&&amount<1))anim=requestAnimationFrame(draw);
    }
    spin.disabled=true;dialog.showModal();close.focus({preventScroll:true});
    const ready=Promise.all([loadImage(resolve('art/'+theme+'.webp')),loadImage(resolve('motion/'+breed+'/'+age+'.webp'))]).then(list=>{if(!dead){images=list;loaded=true;edit()}}).catch(e=>{if(!dead)dialog.close();throw e});
    return {ready,close:()=>{if(dialog.open)dialog.close();cleanup()}};
  }
  window.LingoPetRoulette={open,drawDial,paw,winnerAt,landing,travel};
})();
