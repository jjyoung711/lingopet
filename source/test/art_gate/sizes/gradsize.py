"""졸업 교실·비행에서 펫 몸이 화면에 몇 px로 나오는지 22품종 모두 잰다(그림 칸의 투명하지 않은 부분 × 화면 배율, CSS scale 포함).
usage: gradsize.py PORT OUT.json"""
import os as _os;_H=_os.path.dirname(_os.path.abspath(__file__));_S=_os.path.join(_H,'..','screens');_G=_os.path.join(_H,'..','')
import asyncio,sys,json;sys.path.insert(0,_S);from base import *
PORT,OUT=sys.argv[1:3];BR=sorted(mx.SP)
JS="""async(sel)=>{const load=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('img '+u));i.src=u});const res=[];
for(const e of document.querySelectorAll(sel)){const r=e.getBoundingClientRect(),ow=e.offsetWidth,oh=e.offsetHeight;if(!r.width||!ow||e.hidden)continue;const cs=getComputedStyle(e),u=(cs.backgroundImage.match(/url\\("?([^")]+)"?\\)/)||[])[1];if(!u)continue;
 const img=await load(u),px=(v,box,im)=>v.endsWith('%')?parseFloat(v)/100*box:(v==='auto'?im:parseFloat(v));const bs=cs.backgroundSize.split(' ');const bw=px(bs[0],ow,img.naturalWidth),k=bw/img.naturalWidth,bh=bs[1]?px(bs[1],oh,img.naturalHeight):img.naturalHeight*k;
 const bp=cs.backgroundPosition.split(' '),pos=(v,box,sz)=>v.endsWith('%')?(box-sz)*parseFloat(v)/100:parseFloat(v);const X=-pos(bp[0],ow,bw)/k,Y=-pos(bp[1],oh,bh)/(bh/img.naturalHeight),W=Math.round(ow/k),H=Math.round(oh/(bh/img.naturalHeight));
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,Math.round(X),Math.round(Y),W,H,0,0,W,H);const d=g.getImageData(0,0,W,H).data;let x0=W,y0=H,x1=-1,y1=-1;for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(d[(j*W+i)*4+3]>40){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}
 const seat=e.closest('.gc-seat,.gf-glass'),sr=seat?seat.getBoundingClientRect():null;
 const tr=cs.translate;res.push({tr,cls:e.className,who:(seat&&seat.getAttribute('aria-label'))||'',src:u.split('/').slice(-2).join('/'),cell:[Math.round(X),Math.round(Y),W,H],bbox:x1<0?null:[x0,y0,x1-x0+1,y1-y0+1],box:[ow,oh],rect:[r.left,r.top,r.width,r.height].map(v=>+v.toFixed(1)),clip:sr?[sr.left,sr.top,sr.width,sr.height].map(v=>+v.toFixed(1)):null,scale:cs.scale})}
return res}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--disable-dev-shm-usage']);errs=[];reqs=set();out={'campus':[],'fly':{}}
        c,pg=await open_pet(b,'maltese@young',PORT,errs,reqs);ev=pg.evaluate
        await ev("([k,br])=>{const S=JSON.parse(localStorage.getItem(k)),now=Date.now();S.grad={v:1,list:br.map((b,i)=>({gid:'t'+i,breed:b,name:b,seat:i,done:true,t:now-864e5*(30-i),at:now-864e5*(30-i)})),tix:{},cur:null};S.rev++;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S))}",[K,BR])
        await pg.reload(wait_until='domcontentloaded');await pg.wait_for_timeout(1200);await mx.enter(pg)
        for _ in range(3): await ev(DIS);await pg.wait_for_timeout(200)
        for cls in range(6):
            await ev("c=>window.__grad.openKorea(c)",cls);await pg.wait_for_timeout(3200);n=await ev("()=>document.querySelectorAll('.gc-seat').length")
            out['campus']+=await ev(JS,'.gc-pet');await pg.screenshot(path=OUT.replace('.json',f'_campus{cls}.png'))
            if (cls+1)*max(1,n)>=len(BR): break
        SHOT=set(sys.argv[3:]);os.makedirs(os.path.dirname(OUT) or '.',exist_ok=True);SD=OUT.replace('.json','_shots');os.makedirs(SD,exist_ok=True)
        for i,br in enumerate(BR):
            await ev("g=>window.__grad.fly(g)",'t'+str(i));got=[];t=0
            for j,dt in enumerate((1300,1100,1000,1000,1000,1000)):
                await pg.wait_for_timeout(dt);t+=dt;got+=[dict(e,t=t) for e in await ev(JS,'.gf-face, .gf-pet')]
                if br in SHOT: await pg.screenshot(path=f'{SD}/{br}-{j}.png',clip=dict(x=0,y=150,width=390,height=560))
            out['fly'][br]=got;await ev("()=>{const f=window.__gradFly;if(f&&f.finish)f.finish()}");await pg.wait_for_timeout(900)
            for _ in range(3): await ev(DIS);await pg.wait_for_timeout(150)
        out['errs']=errs;json.dump(out,open(OUT,'w'));print(len(out['campus']),len(out['fly']),errs[:3]);await b.close()
asyncio.run(main())
