"""졸업: 22품종을 모두 졸업생으로 넣어 교실(강의실)과 서울행 비행 장면을 실제로 열고 기록·촬영. usage: grad.py PORT OUTDIR"""
import asyncio,sys,json;from base import *
PORT,OUT=sys.argv[1:3];BR=sorted(mx.SP)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--disable-dev-shm-usage']);errs=[];reqs=set();log={};allm={};os.makedirs(OUT+'/grad',exist_ok=True)
        c,pg=await open_pet(b,'maltese@young',PORT,errs,reqs);ev=pg.evaluate
        async def grab():
            for k,v in (await ev(GRAB)).items():
                if k in allm: a=allm[k];a['n']+=v['n'];a['ks']=(a['ks']+v['ks'])[:120]
                else: allm[k]=v
        await ev("([k,br])=>{const S=JSON.parse(localStorage.getItem(k)),now=Date.now();S.grad={v:1,list:br.map((b,i)=>({gid:'t'+i,breed:b,name:b,seat:i,done:true,t:now-864e5*(30-i),at:now-864e5*(30-i)})),tix:{},cur:null};S.rev++;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S))}",[K,BR])
        await pg.reload(wait_until='domcontentloaded');await pg.wait_for_timeout(1200);await mx.enter(pg)
        for _ in range(3): await ev(DIS);await pg.wait_for_timeout(200)
        log['list']=await ev("()=>window.__pet.grad().list.length")
        try:
            for cls in range(6):
                await ev("c=>{window.__rec.act='grad-campus';window.__grad.openKorea(c)}",cls);await pg.wait_for_timeout(3200)
                n=await ev("()=>[document.getElementById('app').dataset.screen,document.querySelectorAll('.gc-seat').length,document.querySelectorAll('.gc-pet').length]");log[f'campus{cls}']=n
                await pg.screenshot(path=f'{OUT}/grad/campus-{cls}.png');await pg.wait_for_timeout(2500);await grab()
                if (cls+1)*max(1,n[1])>=len(BR): break
        except Exception: log['campus']='FAIL '+traceback.format_exc()[-200:]
        for i,br in enumerate(BR):
            try:
                await ev("g=>{window.__rec.act='grad-fly';window.__grad.fly(g)}",'t'+str(i));await pg.wait_for_timeout(2600);await pg.screenshot(path=f'{OUT}/grad/fly-{br}-a.png',clip=dict(x=0,y=150,width=390,height=540))
                await pg.wait_for_timeout(2600);await pg.screenshot(path=f'{OUT}/grad/fly-{br}-b.png',clip=dict(x=0,y=150,width=390,height=540));await grab()
                ok=await ev("()=>{const f=window.__gradFly;if(f&&f.finish){f.finish();return 1}return 0}");log['fly-'+br]='ok' if ok else 'no flight';await pg.wait_for_timeout(900)
                for _ in range(3): await ev(DIS);await pg.wait_for_timeout(150)
            except Exception: log['fly-'+br]='FAIL '+traceback.format_exc()[-160:]
        await grab();json.dump({'pet':'*','log':log,'errs':errs,'reqs':sorted(reqs),'m':allm},open(f'{OUT}/grad.json','w'),ensure_ascii=False);print(json.dumps(log,ensure_ascii=False)[:900],errs[:3]);await b.close()
asyncio.run(main())
