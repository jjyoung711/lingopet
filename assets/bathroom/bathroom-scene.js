/* Bathroom renderer for Canvas2D. Loads the selected pet and equipped items only.
   Scene coordinates, pointer hit tests, and animation all use the same viewBox. */
(function(global) {
  'use strict';
  const W=800,H=560;
  const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
  class BathroomScene {
    constructor(canvas, data, baseURL, flow) {
      this.canvas=canvas; this.ctx=canvas.getContext('2d'); this.data=data;
      this.base=baseURL; this.flow=flow; this.cache=new Map(); this.config={}; this.revision=0;
      this.ready=false; this.time=0; this.touches=[]; this.pointer=null; this.reducedMotion=false;
      canvas.width=W*1.5; canvas.height=H*1.5; this.ctx.scale(1.5,1.5);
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
    pos(clientX,clientY){const r=this.canvas.getBoundingClientRect();return {x:(clientX-r.left)*W/r.width,y:(clientY-r.top)*H/r.height};}
    down(p){if(!this.ready||!['soap','rinse','dry'].includes(this.flow.phase))return false;this.pointer={...p,distance:0,phase:this.flow.phase};return true;}
    move(p){const q=this.pointer;if(!q)return;q.distance+=Math.hypot(q.x-p.x,q.y-p.y)/W;q.x=p.x;q.y=p.y;}
    up(){this.pointer=null;}
    bounds(){const b=this.petBounds;return b?{...b}:null;}
    hit(p){const b=this.petBounds;if(!b)return false;return ((p.x-b.cx)/(b.w*.57+5))**2+((p.y-b.cy)/(b.h*.55+5))**2<=1;}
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
      c.clearRect(0,0,W,H);
      image(i.wall,0,0,W,322);image(i.floor,0,322,W,H-322);
      // The furnishings stand on the floor. The wash mat is in front of the tub.
      ellipse(110,374,55,7,'#65523a1c');prop(i.toilet,110,374,112);
      ellipse(687,370,69,7,'#65523a1c');prop(i.sink,687,371,150);
      const tubW=335,tubH=tubW*i.tub.height/i.tub.width,tx=221,ty=420-tubH;
      const waterX=tx+tub.waterCenter[0]*tubW,waterY=ty+tub.waterCenter[1]*tubH;
      const rugX=493,rugY=492;image(i.mat,rugX-125,rugY-24,250,54);
      if(ph!=='rinse' || !this.pointer) {
        ellipse(550,191,8,10,'#9c948277');prop(i.head,545,218,52);
      }
      ellipse(tx+tubW/2,417,tubW*.43,10,'#67523a20');
      image(i.tub,tx,ty,tubW,tubH);image(i.water,tx,ty,tubW,tubH);
      const cell=this.data.actors.cell, crop=variant.frames[f.frame], box=crop.ink;
      const typical=(stage==='baby'?145:183)*actor.scale;
      const swimScale=variant.poolStyle==='edge'?.86:1;
      const imW=typical*(1+.035*Math.sin(Math.PI*f.u));
      const minInk=(box[3]-box[1])*imW;
      const maxDown=(variant.poolStyle==='edge'?.21:.33)*minInk;
      const waterFeet=waterY+maxDown*swimScale;
      const px=rugX+(waterX-rugX)*f.u;
      const py=rugY+(waterFeet-rugY)*f.u-H*f.lift*(this.reducedMotion?.48:1);
      const ybase=py-imW*crop.feet[1], xbase=px-imW*crop.feet[0];
      if(!f.behind){
        const alpha=(1-f.u)*.12+.02;ellipse(rugX,rugY+1,Math.max(14,typical*.26*(1-f.lift*2)),5,'rgba(66,53,40,'+alpha+')');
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
          image(i.hand,p.x-18,p.y-26,42,42);
        }else if(ph==='rinse'){
          const w=65,h=w*i.head.height/i.head.width, nx=p.x,ny=p.y-56;
          const hx=nx-w*head.nozzleCenter[0],hy=ny-h*head.nozzleCenter[1];image(i.head,hx,hy,w,h);
          for(let j=0;j<head.nozzles.length;j+=2){const n=head.nozzles[j],u=(t*1.8+j*.14)%1;
            const x=hx+w*n[0]+(j%3-1)*5*u,y=hy+h*n[1]+u*61;
            c.strokeStyle=hit?'#80cadd':'#a1d4df';c.lineWidth=2;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x-1,y+5);c.stroke();}
        }else if(ph==='dry'){
          const left=p.x<b.cx,dx=left?p.x-56:p.x+56;c.save();c.translate(dx,p.y-13);c.scale(left?1:-1,1);image(i.dryer,-26,-16,49,49);c.restore();
          for(let j=0;j<3;j++){let x=dx+(left?1:-1)*(25+(t*50+j*8)%18),y=p.y-7+j*5;c.strokeStyle='#f8f8e7';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x+(left?9:-9),y-1);c.stroke();}
        }
      }
      if(ph==='done'&&this.flow.time<1.8){const u=this.flow.time/1.8;c.fillStyle='#fff4aa';for(let j=0;j<4;j++){const x=b.cx+(j%2?1:-1)*(b.w*.5+u*12),y=b.cy-b.h*.47+(j%3)*15-12*u;const sz=4*Math.sin(Math.PI*u);c.beginPath();c.moveTo(x,y-sz*1.45);c.lineTo(x+sz*.4,y-sz*.3);c.lineTo(x+sz,y);c.lineTo(x+sz*.3,y+sz*.3);c.lineTo(x,y+sz);c.lineTo(x-sz*.3,y+sz*.3);c.lineTo(x-sz,y);c.lineTo(x-sz*.3,y-sz*.3);c.fill();}}
    }
  }
  global.LingoPetBathroomScene=BathroomScene;
})(window);
