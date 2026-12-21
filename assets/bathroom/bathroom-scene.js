/* Bathroom renderer for Canvas2D. Loads the selected pet and equipped items only.
   Scene coordinates, pointer hit tests, and animation all use the same viewBox. */
(function(global) {
  'use strict';
  const W=800,H=560;
  const PET_K=1.45;      // LingoPet 323: 화장실 펫 1.45배 (너무 작았음)
  const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
  class BathroomScene {
    constructor(canvas, data, baseURL, flow) {
      this.canvas=canvas; this.ctx=canvas.getContext('2d'); this.data=data;
      this.base=baseURL; this.flow=flow; this.cache=new Map(); this.config={}; this.revision=0;
      this.ready=false; this.time=0; this.touches=[]; this.pointer=null; this.reducedMotion=false;
      this.top=0; this.foot=0; this.view=null; this.fit();
    }
    /* LingoPet: 화면 전체 — 가로는 화면 너비에 맞추고(양 끝 조금 잘림), 벽지는 위로(무늬 120px 반복)·바닥은 아래로 늘려 빈 곳 없이.
       top = 위 머리줄 높이 · foot = 아래 단추 자리 (CSS px). 장면 좌표(800×560)·눌러 맞히기는 그대로 */
    fit(){
      const cv=this.canvas, cw=Math.max(1,cv.clientWidth||W), ch=Math.max(1,cv.clientHeight||H), k=Math.min(2,global.devicePixelRatio||1);
      const v=this.view; if(v&&v.cw===cw&&v.ch===ch&&v.k===k&&v.top===this.top&&v.foot===this.foot) return v;
      const bw=Math.round(cw*k), bh=Math.round(ch*k); if(cv.width!==bw) cv.width=bw; if(cv.height!==bh) cv.height=bh;
      const top=this.top||0, foot=this.foot||0, room=Math.max(120,ch-top-foot), s=Math.min(cw/740,room/H);
      const ox=(cw-W*s)/2, oy=top+Math.max(0,room-H*s)*.62;
      return (this.view={cw,ch,k,s,ox,oy,top:this.top,foot:this.foot});
    }
    load(path) {
      const url=this.base+path;
      if(!this.cache.has(url)) this.cache.set(url,new Promise((resolve,reject)=>{
        const img=new Image();
        img.onload=()=>resolve(img);
        img.onerror=()=>{this.cache.delete(url);reject(new Error('Cannot load '+path));};
        img.src=url;
      }));
      return this.cache.get(url);
    }
    async equip(equipment, breed, stage) {
      const revision=++this.revision;
      this.ready=false; this.drop();
      const {catalog,actors,rig}=this.data;
      const chosen=Object.fromEntries(Object.keys(catalog.slots).map(key=>[key,catalog.items.find(v=>v.slot===key&&v.theme===equipment[key])]));
      if(Object.values(chosen).some(i=>!i)) throw new Error('Unknown bathroom item');
      const pet=actors.pets[breed], variant=pet?.stages[stage];
      if(!variant) throw new Error('Unknown pet or stage');
      const paths=Object.fromEntries(Object.entries(chosen).map(([key,v])=>[key,v.image]));
      Object.assign(paths,{water:chosen.tub.water,front:chosen.tub.front,pet:variant.image,mat:'art/shared/mat.png',hand:'art/shared/scrub-hand.png',dryer:'art/shared/dryer.png'});
      const images=Object.fromEntries(await Promise.all(Object.entries(paths).map(async([k,path])=>[k,await this.load(path)])));
      if(revision!==this.revision) return false;
      this.config={images,variant,actor:pet,stage,breed,tub:rig[equipment.tub],head:rig[equipment.head]};
      this.ready=true; this.draw();return true;
    }
    stop(){this.revision++;this.ready=false;this.drop();}
    drop(){this.pointer=null;this.touches=[];}
    pos(clientX,clientY){const r=this.canvas.getBoundingClientRect(),v=this.fit();return {x:(clientX-r.left-v.ox)/v.s,y:(clientY-r.top-v.oy)/v.s};}
    down(p){if(!this.ready||!['soap','rinse','dry'].includes(this.flow.phase))return false;this.pointer={...p,distance:0,phase:this.flow.phase};return true;}
    move(p){const q=this.pointer;if(!q)return;q.distance+=Math.hypot(q.x-p.x,q.y-p.y)/W;q.x=p.x;q.y=p.y;}
    up(){this.pointer=null;}
    bounds(){const b=this.petBounds;return b?{...b}:null;}
    hit(p){const b=this.petBounds;if(!b)return false;const m=38/(this.fit().s||1);      // LingoPet: 펫에서 1cm(약 38px) 안쪽이면 다 문지르는 걸로 (조준 쉽게)
      return ((p.x-b.cx)/(b.w*.57+5+m))**2+((p.y-b.cy)/(b.h*.55+5+m))**2<=1;}
    tick(dt){
      if(!this.ready)return;
      this.time+=dt;this.flow.tick(dt);
      if(this.pointer && this.pointer.phase!==this.flow.phase)this.up();
      const p=this.pointer;
      if(p) {
        const hit=this.hit(p);
        if(hit&&this.flow.phase==='soap'&&p.distance>.001){
          this.touches.push({x:p.x,y:p.y,t:this.time});if(this.touches.length>10)this.touches.shift();
        }
        this.flow.interact(p.phase,{hit,distance:p.distance,elapsed:dt});p.distance=0;
      }
      this.draw();
    }
    draw(){
      if(!this.ready)return;
      const c=this.ctx,{images:i,tub,head,variant,actor,stage}=this.config;
      const ph=this.flow.phase,f=this.flow.pose(),t=this.time;
      const image=(img,x,y,w,h)=>c.drawImage(img,x,y,w,h);
      const prop=(img,x,y,w)=>{const h=w*img.height/img.width;image(img,x-w/2,y-h,w,h);};
      const ellipse=(x,y,rx,ry,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*Math.PI);c.fill();};
      const curve=(x,y,rx,ry,color,width,start,end)=>{c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.ellipse(x,y,rx,ry,0,start,end);c.stroke();};
      const v=this.fit();
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,this.canvas.width,this.canvas.height);
      c.setTransform(v.k*v.s,0,0,v.k*v.s,v.k*v.ox,v.k*v.oy);
      const y0=-v.oy/v.s, y1=(v.ch-v.oy)/v.s, x0=-v.ox/v.s, P=120*322/450, fb=Math.max(H,y1+1);
      const back=(dx)=>{      // 벽지(위로 무늬 반복) + 바닥(아래까지 늘림) 한 벌
        for(let y=0;y>y0;y-=P) c.drawImage(i.wall,0,0,i.wall.width,120*i.wall.height/450,dx,y-P,W,P+.6);
        image(i.wall,dx,0,W,322);image(i.floor,dx,322,W,fb-322);
      };
      back(0);
      if(x0<0) for(let dx=-W;dx>x0-W;dx-=W){c.save();c.translate(2*dx+W,0);c.scale(-1,1);back(dx);c.restore();}      // 넓은 화면: 좌우는 거울로 이어 붙임
      if(x0<0) for(let dx=W;dx<W-x0;dx+=W){c.save();c.translate(2*dx+W,0);c.scale(-1,1);back(dx);c.restore();}
      // The furnishings stand on the floor. The wash mat is in front of the tub.
      ellipse(110,374,55,7,'#65523a1c');prop(i.toilet,110,374,112);
      ellipse(687,370,69,7,'#65523a1c');prop(i.sink,687,371,150);
      const tubW=335,tubH=tubW*i.tub.height/i.tub.width,tx=221,ty=420-tubH;
      const waterX=tx+tub.waterCenter[0]*tubW,waterY=ty+tub.waterCenter[1]*tubH;
      const rugX=493,rugY=528;      // LingoPet 323: 펫이 커져서 매트도 앞으로·크게 (앞 빈 바닥을 씀)
      // LingoPet 323: 벽에 걸린 샤워기 헤드는 그리지 않음 (헹굴 때 손가락을 따라오는 샤워기만)
      ellipse(tx+tubW/2,417,tubW*.43,10,'#67523a20');
      image(i.tub,tx,ty,tubW,tubH);image(i.water,tx,ty,tubW,tubH);
      const cell=this.data.actors.cell, crop=variant.frames[(this.config.breed==='red_panda'&&stage==='young'&&f.frame==='scrub')?'foam':(this.config.breed==='hamster'&&stage==='young'&&(f.frame==='splashA'||f.frame==='splashB'))?(f.frame==='splashA'?'idle':'land') /* 12.77.17: 골든햄스터(어른) 물장구 그림 2장은 눈·머리가 커서 번갈아 보이면 눈알이 커졌다 작아졌다 함 → 평소 얼굴 그림으로 */:f.frame] /* 12.77.13: 레서판다(어린이)는 문지르기 그림의 거품 덩이가 팔 5개처럼 보여서 팔 내린 거품 그림을 씀 */, box=crop.ink;
      const typical=(stage==='baby'?145:183)*actor.scale*PET_K;
      const swimScale=variant.poolStyle==='edge'?.86:1;
      /* 12.77.12: 욕조에서 나온 뒤(나오는 점프 · 착지 · 비누 · 헹굼 · 말림 · 끝)에는 펫이 화면 정중앙에 크게 — 나오는 동안 천천히 커지며 가운데로 */
      const post=['land','soap','rinse','dry','saving','done','retry','refused'].includes(ph);
      const e=ph==='leave'?1-f.u:(post?1:0), eEnd=(ph==='leave'||post)?1:0;
      const rmTop=v.top||0, rmH=Math.max(120,v.ch-rmTop-(v.foot||0));
      const tcx=(v.cw/2-v.ox)/v.s, tcy=(rmTop+rmH/2-v.oy)/v.s;
      const kk=1;      // 12.77.17: 욕조에서 나온 뒤에도 커지지 않음 (가운데로만 이동 · 홈 화면 크기 그대로)
      const imW=typical*kk*(1+.035*Math.sin(Math.PI*f.u));
      const minInk=(box[3]-box[1])*imW;
      const maxDown=(variant.poolStyle==='edge'?.21:.33)*minInk;
      const waterFeet=waterY+maxDown*swimScale;
      const feetLine=(rmTop+rmH*.965-v.oy)/v.s;      // 12.77.13: 아래 단추 바로 위 빈 바닥에 발이 닿게 (가운데가 아니라 아래로)
      const pxT=tcx+imW*(crop.feet[0]-(box[0]+box[2])/2), pyT=feetLine;
      const endX=rugX+(pxT-rugX)*eEnd, endY=rugY+(pyT-rugY)*eEnd, mx=rugX+(pxT-rugX)*e, my=rugY+(pyT-rugY)*e;
      image(i.mat,mx-150*kk,my-29*kk,300*kk,65*kk);      // 매트는 펫 발밑으로 같이
      const px=endX+(waterX-endX)*f.u;
      const py=endY+(waterFeet-endY)*f.u-H*f.lift*(this.reducedMotion?.48:1);
      const ybase=py-imW*crop.feet[1], xbase=px-imW*crop.feet[0];
      if(!f.behind){
        const alpha=(1-f.u)*.12+.02;ellipse(mx,my+1,Math.max(14,typical*kk*.26*(1-f.lift*2)),5,'rgba(66,53,40,'+alpha+')');
      }
      const sx=crop.index%this.data.actors.cols*cell,sy=Math.floor(crop.index/this.data.actors.cols)*cell;
      c.save();c.translate(px,py);c.rotate(this.reducedMotion?0:f.lean);c.scale(1,f.stretch);
      c.drawImage(i.pet,sx,sy,cell,cell,-imW*crop.feet[0],-imW*crop.feet[1],imW,imW);c.restore();
      if(f.behind) image(i.front,tx,ty,tubW,tubH);
      const b=this.petBounds={cx:xbase+imW*(box[0]+box[2])/2,cy:ybase+imW*(box[1]+box[3])/2,w:imW*(box[2]-box[0]),h:imW*(box[3]-box[1])};
      if(ph==='play'){
        const beat=Math.floor(this.flow.time/.185),u=this.flow.time/.185-beat;
        const splashX=clamp(xbase+crop.contact[0]*imW,waterX-tubW*.28,waterX+tubW*.28);
        curve(splashX,waterY+2,7+u*19,2+4*u,'rgba(238,255,251,'+(1-u)*.86+')',2,0,Math.PI*1.85);
        for(let j=0;j<(this.reducedMotion?2:5);j++){const dx=(j-2)*9*(.3+u);const dy=Math.sin(Math.PI*u)*(10+(j%3)*7);ellipse(splashX+dx,waterY-dy,2.4,3.4,'rgba(147,221,233,'+(1-u)*.92+')');}
      }
      const p=this.pointer;
      if(p&&p.phase===ph) {
        const hit=this.hit(p);
        if(ph==='soap'){
          this.touches=this.touches.filter(q=>t-q.t<.65);
          for(const q of this.touches){const g=(t-q.t)/.65;ellipse(q.x+6*g,q.y-10*g,2+g*2,2+g*2,'rgba(247,254,255,'+(1-g)*.8+')');}
          image(i.hand,p.x-18*kk,p.y-26*kk,42*kk,42*kk);
        }else if(ph==='rinse'){
          const w=65*kk,h=w*i.head.height/i.head.width, nx=p.x,ny=p.y-56*kk;
          const hx=nx-w*head.nozzleCenter[0],hy=ny-h*head.nozzleCenter[1];image(i.head,hx,hy,w,h);
          for(let j=0;j<head.nozzles.length;j+=2){const n=head.nozzles[j],u=(t*1.8+j*.14)%1;
            const x=hx+w*n[0]+(j%3-1)*5*u*kk,y=hy+h*n[1]+u*61*kk;
            c.strokeStyle=hit?'#80cadd':'#a1d4df';c.lineWidth=2*kk;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x-1*kk,y+5*kk);c.stroke();}
        }else if(ph==='dry'){
          const left=p.x<b.cx,dx=left?p.x-56*kk:p.x+56*kk;c.save();c.translate(dx,p.y-13*kk);c.scale(left?1:-1,1);image(i.dryer,-26*kk,-16*kk,49*kk,49*kk);c.restore();
          for(let j=0;j<3;j++){let x=dx+(left?1:-1)*(25+(t*50+j*8)%18)*kk,y=p.y-7*kk+j*5*kk;c.strokeStyle='#f8f8e7';c.lineWidth=2*kk;c.beginPath();c.moveTo(x,y);c.lineTo(x+(left?9:-9)*kk,y-1*kk);c.stroke();}
        }
      }
      if(ph==='done'&&this.flow.time<1.8){const u=this.flow.time/1.8;c.fillStyle='#fff4aa';for(let j=0;j<4;j++){const x=b.cx+(j%2?1:-1)*(b.w*.5+u*12),y=b.cy-b.h*.47+(j%3)*15-12*u;const sz=4*Math.sin(Math.PI*u);c.beginPath();c.moveTo(x,y-sz*1.45);c.lineTo(x+sz*.4,y-sz*.3);c.lineTo(x+sz,y);c.lineTo(x+sz*.3,y+sz*.3);c.lineTo(x,y+sz);c.lineTo(x-sz*.3,y+sz*.3);c.lineTo(x-sz,y);c.lineTo(x-sz*.3,y-sz*.3);c.fill();}}
    }
  }
  global.LingoPetBathroomScene=BathroomScene;
})(window);
