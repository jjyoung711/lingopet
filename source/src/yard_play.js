  /* 298단계: 마당 놀이기구 동작 (LingoPet_Yard_Playground · assets/yard-play/playground.js 그대로) */
/* LingoPet yard play equipment. Coordinates use the 512 × 512 furniture tile. */
(() => {
  'use strict';
  const size = 512;
  const times = {trampoline: 4.52, swing: 5.65, slide: 4.18};
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const mix = (a, b, u) => a + (b-a)*u;
  const smooth = u => { u=clamp(u); return u*u*(3-2*u); };
  const point = (a,b,u) => [mix(a[0],b[0],u),mix(a[1],b[1],u)];
  const hop = (a,b,u,lift) => {const p=point(a,b,smooth(u));p[1]-=4*u*(1-u)*lift;return p;};
  const prefs = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bits = (p, pose, phase, more={}) => ({x:p[0],y:p[1],pose,phase,angle:0,sx:1,sy:1,sag:0,theta:0,...more});
  const stride = u => Math.floor(u*4)%2===0?'walk':'step';

  function seatAt(rig,theta=0) {
    const pivotY=(rig.pivots[0][1]+rig.pivots[1][1])/2;
    const amplitude=rig.seatY-pivotY;
    return [.5+Math.sin(theta)*amplitude,pivotY+Math.cos(theta)*amplitude];
  }
  function follow(points,u) {
    u=clamp(u);
    const s=u*(points.length-1),k=Math.min(points.length-2,Math.floor(s)),f=s-k;
    const p0=points[Math.max(0,k-1)],p1=points[k],p2=points[k+1],p3=points[Math.min(points.length-1,k+2)];
    return [0,1].map(i=>.5*((2*p1[i])+(-p0[i]+p2[i])*f+
      (2*p0[i]-5*p1[i]+4*p2[i]-p3[i])*f*f+(-p0[i]+3*p1[i]-3*p2[i]+p3[i])*f*f*f));
  }
  function bounce(rig,t) {
    const [cx,cy]=rig.mat, base=[cx,cy], ground=rig.bounds[3]-.009;
    if(t<.39){const u=t/.39;return bits(point([.092,ground],[.23,ground],u),stride(u),'approach');}
    if(t<.85){const u=(t-.39)/.46;return bits(hop([.23,ground],base,u,.142),'jump','mount');}
    if(t<3.91){
      const phase=(t-.85)/1.02, num=Math.min(2,Math.floor(phase)), u=phase-num;
      const height=[.20,.275,.238][num]; let sag=0,up=0,pose='prepare';
      if(u<.19){sag=.030*Math.sin(Math.PI*u/.37);}
      else if(u<.30){sag=.030*(1-smooth((u-.19)/.11));}
      else if(u<.90){const v=(u-.30)/.60;up=4*v*(1-v)*height;pose='jump';}
      else{sag=.024*Math.sin(Math.PI*(u-.90)/.10);pose='land';}
      return bits([cx,cy+sag-up],pose,up>0?'air':'contact',{sag,sx:1+sag*1.4,sy:1-sag*2.8,angle:up*.19});
    }
    const u=clamp((t-3.91)/.61);
    return bits(hop(base,[.87,ground],u,.12),u<.8?'jump':'land','dismount');
  }
  function rocking(rig,t) {
    const rest=seatAt(rig), ground=rig.bounds[3]-.006, beside=[.21,ground];
    if(t<.42){const u=t/.42;return bits(point([.084,ground],beside,u),stride(u),'approach');}
    if(t<.94){const u=(t-.42)/.52;return bits(hop(beside,rest,u,.09),u<.70?'jump':'sit','mount');}
    if(t<5.01){const u=(t-.94)/4.07;
      const envelope=smooth(u/.14)*smooth((1-u)/.18);
      const theta=rig.maxAngle*envelope*Math.sin(u*Math.PI*5.5);
      return bits(seatAt(rig,theta),'sit','ride',{theta,angle:-theta*.21,sy:1-.013*Math.abs(Math.sin(u*Math.PI*5.5))});
    }
    const u=clamp((t-5.01)/.64);
    return bits(hop(rest,[.82,ground],u,.092),u<.79?'jump':'land','dismount');
  }
  function sliding(rig,t) {
    const steps=rig.steps, path=rig.chute, ground=rig.bounds[3]-.006, beside=[Math.max(.065,steps[0][0]-.075),ground];
    if(t<.45){const u=t/.45;return bits(point([.07,ground],beside,u),stride(u),'approach');}
    if(t<1.98){
      const climb=[beside,...steps,path[0]],u=clamp((t-.45)/1.53)*(climb.length-1);
      const i=Math.min(climb.length-2,Math.floor(u)),f=u-i;
      return bits(hop(climb[i],climb[i+1],f,.018),f<.64?'climb':'step','climb',{angle:-.09*Math.sin(f*Math.PI)});
    }
    if(t<2.37)return bits(path[0],'sit','summit');
    if(t<3.58){
      const u=clamp((t-2.37)/1.21), s=u*u*(2-u), p=follow(path,s);
      const a=follow(path,Math.max(0,s-.018)),b=follow(path,Math.min(1,s+.018));
      const angle=clamp(Math.atan2(b[1]-a[1],b[0]-a[0])*.23,-.06,.22)*Math.sin(Math.PI*u);
      return bits(p,'slide','glide',{angle});
    }
    const u=clamp((t-3.58)/.60),last=path[path.length-1];
    return bits(hop(last,[Math.min(.934,last[0]+.09),ground],u,.062),u<.7?'jump':'land','dismount');
  }
  const samplers={trampoline:bounce,swing:rocking,slide:sliding};
  function duration(item,reduced=false){return reduced ? .88 : times[item.fam];}
  function sample(item,seconds,reduced=false){
    const fn=samplers[item.fam];if(!fn)throw new Error('Unknown yard play equipment');
    if(!reduced)return fn(item.rig,clamp(seconds,0,times[item.fam]));
    // Reduced motion uses three stable poses, with the equipment at rest.
    const ground=item.rig.bounds[3]-.008;
    if(seconds<.18)return bits([.14,ground],'walk','approach');
    if(seconds<.67){
      if(item.fam==='swing')return bits(seatAt(item.rig),'sit','ride');
      if(item.fam==='slide')return bits(item.rig.chute[0],'sit','summit');
      return bits(item.rig.mat,'prepare','contact');
    }
    return bits([.87,ground],'land','dismount');
  }
  function drawMat(ctx,image,rig,sag) {
    if(sag<=.0003)return;
    const [x,y,rx,ry]=rig.mat.map(v=>v*size), d=sag*size;
    ctx.save();ctx.beginPath();ctx.ellipse(x,y,rx*.985,ry*.98,0,0,Math.PI*2);ctx.clip();
    // Re-sample the illustrated membrane, fixing the rim at both extremities.
    const strips=16;
    for(let row=0;row<strips;row++){
      const a=row/strips,b=(row+1)/strips,sy=y-ry+2*ry*a,h=2*ry*(b-a);
      const y1=sy+d*Math.sin(a*Math.PI), y2=sy+h+d*Math.sin(b*Math.PI);
      ctx.drawImage(image,x-rx,sy,2*rx,h,x-rx,y1,2*rx,y2-y1+.5);
    }
    ctx.translate(x,y+d*.48);ctx.scale(rx,ry);
    const shade=ctx.createRadialGradient(0,0,0,0,0,1);
    shade.addColorStop(0,'rgba(29,53,64,'+Math.min(.23,sag*6.5)+')');shade.addColorStop(1,'rgba(29,53,64,0)');
    ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  function paintBack(ctx,item,art,state={}) {
    const rig=item.rig;
    if(item.fam!=='swing'){
      ctx.drawImage(art.base,0,0,size,size);
      if(item.fam==='trampoline')drawMat(ctx,art.base,rig,state.sag||0);
      return;
    }
    ctx.drawImage(art.frame,0,0,size,size);
    const [x,y]=seatAt(rig,state.theta||0),w=rig.seatW,h=rig.seatH;
    ctx.save();ctx.strokeStyle=rig.rope;ctx.lineWidth=4.6;ctx.lineCap='round';
    for(let i=0;i<2;i++){
      const pivot=rig.pivots[i],wireX=x+(i===0?-1:1)*w*.375;
      ctx.beginPath();ctx.moveTo(pivot[0]*size,pivot[1]*size);
      ctx.lineTo(wireX*size,(y+.007)*size);ctx.stroke();
    }
    ctx.drawImage(art.seat,(x-w/2)*size,(y-h*.38)*size,w*size,h*size);
    ctx.restore();
  }
  function paintFront(ctx,item,art,state) {
    if(item.fam!=='slide'||!state||!['summit','glide'].includes(state.phase))return;
    // The near lip sits in front of the rider's contact point.
    const fy=state.y*size,fx=state.x*size;
    ctx.save();ctx.beginPath();ctx.rect(fx-35,fy+.5,70,12);ctx.clip();ctx.drawImage(art.base,0,0,size,size);ctx.restore();
  }
  function play(item,{onFrame,reduced=prefs(),signal}={}){
    if(typeof onFrame!=='function')throw new TypeError('onFrame must be a function');
    let raf=0,closed=false;const start=performance.now(),length=duration(item,reduced);
    let resolve,reject;const finished=new Promise((yes,no)=>{resolve=yes;reject=no;});
    const clean=()=>{cancelAnimationFrame(raf);signal?.removeEventListener('abort',cancel);};
    function cancel(){if(closed)return;closed=true;clean();resolve(false);}
    function tick(now){if(closed)return;try{const t=Math.max(0,(now-start)/1000);
      onFrame(sample(item,t,reduced));if(closed)return;
      if(t>=length){closed=true;clean();resolve(true);}else{raf=requestAnimationFrame(tick);}
    }catch(err){closed=true;clean();reject(err);}}
    if(signal?.aborted)cancel();else{signal?.addEventListener('abort',cancel,{once:true});tick(start);}
    return {cancel,finished};
  }
  const api={size,duration,sample,seatAt,paintBack,paintFront,play};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(typeof window!=='undefined')window.LingoPetYardPlay=api;
})();
