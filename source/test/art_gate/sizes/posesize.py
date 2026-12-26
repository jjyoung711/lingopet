"""응원 그림(스트릭 알림·우박 게임이 쓰는 Cheer.pom / Cheer.poseEl)의 몸 크기를 펫마다 잰다: 칸 안에서 몸이 차지하는 높이 비율.
usage: posesize.py PORT OUT.json pet ..."""
import os as _os;_H=_os.path.dirname(_os.path.abspath(__file__));_S=_os.path.join(_H,'..','screens');_G=_os.path.join(_H,'..','')
import asyncio,sys,json;sys.path.insert(0,_S);from base import *
PORT,OUT=sys.argv[1:3];PETS=sys.argv[3:]
JS="""async()=>{const C=window.__cheer,w=C.who();if(!w)return{err:'no pet'};const out={sheet:!!w.sheet,pack:!!(w.sheet&&w.sheet._pack),poses:{}};
const load=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('img '+u));i.src=u});
const bbox=(img,x,y,W,H)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,x,y,W,H,0,0,W,H);const d=g.getImageData(0,0,W,H).data;let x0=W,y0=H,x1=-1,y1=-1;for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(d[(j*W+i)*4+3]>40){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}return x1<0?null:[x1-x0+1,y1-y0+1,H-1-y1]};
if(w.sheet){const pack=w.sheet._pack?await load(w.sheet._pack):null;
 for(const p of Object.keys(w.sheet)){if(p[0]==='_')continue;const v=w.sheet[p];if(!Array.isArray(v))continue;const[iw,ih,px,py]=v;let b;
  if(pack){const s=pack.naturalWidth/w.sheet._size[0];b=bbox(pack,Math.round(px*s),Math.round(py*s),Math.round(iw*s),Math.round(ih*s));if(b)b=b.map(n=>n/s)}
  else{const im=await load(`cheer/${w.id}-${p}.webp`);const s=im.naturalHeight/ih;b=bbox(im,0,0,im.naturalWidth,im.naturalHeight);if(b)b=b.map(n=>n/s)}
  out.poses[p]=[iw,ih,b&&Math.round(b[0]),b&&Math.round(b[1]),b&&Math.round(b[2])]}}
const P=C.pom(200);out.pom=P?[P.pose,P.el.style.width||P.el.width,P.el.style.height||P.el.height,P.el.style.scale||'']:null;
const e=C.poseEl((C.posesOf()[0])||'pom',200);out.poseEl=e?[e.style.width||e.width,e.style.height||e.height,e.style.scale||'']:null;out.stage=window.__baby.stage();return out}"""
async def main():
    res=json.load(open(OUT)) if os.path.exists(OUT) else {}
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--disable-dev-shm-usage'])
        for pet in PETS:
            errs=[];reqs=set()
            try:
                c,pg=await open_pet(b,pet,PORT,errs,reqs)
                for _ in range(3): await pg.evaluate(DIS);await pg.wait_for_timeout(150)
                res[pet]=await pg.evaluate(JS);res[pet]['errs']=errs[:2];await c.close();print(pet,json.dumps(res[pet])[:230],flush=True)
            except Exception: print(pet,'CRASH',traceback.format_exc()[-240:],flush=True)
            json.dump(res,open(OUT,'w'))
        await b.close()
asyncio.run(main())
