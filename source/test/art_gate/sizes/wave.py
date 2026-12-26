"""졸업 비행의 기내 창문: 얼굴이 올라온 뒤 손 흔드는 칸(wave)으로 실제로 바뀌는지 22품종 모두 확인하고, 바뀐 순간을 찍고 몸 크기·잘림을 잰다.
usage: wave.py PORT OUTDIR   → OUTDIR/wave.json, OUTDIR/<품종>.png"""
import os as _os;_H=_os.path.dirname(_os.path.abspath(__file__));_S=_os.path.join(_H,'..','screens')
import asyncio,sys,json,re;sys.path.insert(0,_S);from base import *
PORT,OUT=sys.argv[1:3];BR=sorted(mx.SP);os.makedirs(OUT,exist_ok=True)
JS=re.search(r'JS="""(.*?)"""',open(os.path.join(_H,'gradsize.py'),encoding='utf-8').read(),re.S).group(1).encode().decode('unicode_escape')
STATE="()=>{const f=document.querySelector('.gf-face'),c=document.querySelector('.gf-sc.cab');return f?[!!(c&&c.classList.contains('on')),getComputedStyle(f).backgroundPosition]:null}"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--disable-dev-shm-usage']);errs=[];reqs=set();res={}
        c,pg=await open_pet(b,'maltese@young',PORT,errs,reqs);ev=pg.evaluate
        await ev("([k,br])=>{const S=JSON.parse(localStorage.getItem(k)),now=Date.now();S.grad={v:1,list:br.map((b,i)=>({gid:'t'+i,breed:b,name:b,seat:i,done:true,t:now-864e5*(30-i),at:now-864e5*(30-i)})),tix:{},cur:null};S.rev++;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S))}",[K,BR])
        await pg.reload(wait_until='domcontentloaded');await pg.wait_for_timeout(1200);await mx.enter(pg)
        for _ in range(3): await ev(DIS);await pg.wait_for_timeout(200)
        for i,br in enumerate(BR):
            await ev("g=>window.__grad.fly(g)",'t'+str(i));await pg.wait_for_timeout(300);s0=await ev(STATE);t0=time.time();ok=False;row={'peek':s0 and s0[1]}
            while time.time()-t0<13:
                await pg.wait_for_timeout(70);s=await ev(STATE)
                if s and s[0] and s[1]!=s0[1]: ok=True;break
            row['swapped']=ok;row['after_s']=round(time.time()-t0,1)
            if ok:
                await pg.wait_for_timeout(120);m=(await ev(JS,'.gf-face'))[0];r=m['rect'];row['m']=m
                await pg.screenshot(path=f'{OUT}/{br}.png',clip=dict(x=max(0,r[0]-45),y=max(0,r[1]-45),width=min(390,r[2]+90),height=r[3]+90))
            res[br]=row;await ev("()=>{const f=window.__gradFly;if(f&&f.finish)f.finish()}");await pg.wait_for_timeout(900)
            for _ in range(3): await ev(DIS);await pg.wait_for_timeout(150)
        json.dump({'breeds':res,'errs':errs},open(f'{OUT}/wave.json','w'));print('swapped',sum(1 for v in res.values() if v['swapped']),'/',len(res),'| not swapped',[k for k,v in res.items() if not v['swapped']],'| errs',errs[:3]);await b.close()
asyncio.run(main())
