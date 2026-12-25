"""농장: 44마리를 실제 게임에서 서 있기·밭 갈기(3등급)·씨 뿌리기·물 주기(3등급)·수확까지 시키고, 화면에 나온 펫 그림(파일·칸·배율)을 기록하고 장면을 찍는다.
usage: farm.py PORT OUTDIR pet ...  -> OUTDIR/<pet>.json (record.py와 같은 형식), OUTDIR/<pet>/farm-*.jpg"""
import asyncio,sys,json;from base import *
PORT,OUT=sys.argv[1:3];PETS=sys.argv[3:]
STATE="""([tier])=>{const F=globalThis.PotatoFarm,s=F.create({coins:150}),now=Date.now(),D=F.DAY;s.seeds=40;s.tools.hoe[tier]=30;s.tools.can[tier]=30;
 s.cells.forEach((c,i)=>{const z=Math.floor(i/10);if(z===1)c.tilled=true;if(z===2){c.tilled=true;c.plantedAt=now-3600e3}if(z===3){c.tilled=true;c.plantedAt=now-4*D;c.waters=[now-3*D,now-2*D,now-D]}});
 localStorage.setItem('lp-farm-practice',JSON.stringify({state:s}))}"""
ART="()=>{const a=document.querySelector('.fm-art');if(!a)return null;const r=document.querySelector('.fm-pet').getBoundingClientRect();return {bg:getComputedStyle(a).backgroundImage.replace(/.*\\/farm\\/pets\\//,'').replace(/\"\\)$/,''),r:[r.x,r.y,r.width,r.height]}}"
async def run(b,pet):
    errs=[];reqs=set();log={};allm={};D=f'{OUT}/{pet.replace("@","-")}';os.makedirs(D,exist_ok=True);c,pg=await open_pet(b,pet,PORT,errs,reqs);ev=pg.evaluate
    async def grab():
        for k,v in (await ev(GRAB)).items():
            if k in allm: a=allm[k];a['n']+=v['n'];a['ks']=(a['ks']+v['ks'])[:120]
            else: allm[k]=v
    async def shot(n):
        a=await ev(ART)
        if not a: return
        x,y,w,h=a['r'];x0=max(0,x-70);y0=max(0,y-70);x1=min(390,x+w+70);y1=min(844,y+h+50)
        Image.open(io.BytesIO(await pg.screenshot(clip=dict(x=x0,y=y0,width=x1-x0,height=y1-y0)))).convert('RGB').save(f'{D}/{n}.jpg',quality=86)
    async def do(mode,idx,name):
        await ev("n=>{window.__rec.act=n}",name);await pg.click(f'.fm-mode[data-m="{mode}"]',force=True);await pg.wait_for_timeout(250)
        await ev("i=>document.querySelectorAll('.fm-plot')[i].click()",idx);seen=set();t0=time.time();k=0
        while time.time()-t0<9:
            await pg.wait_for_timeout(120);a=await ev(ART);f=a and a['bg']
            if f and 'motion' in f:
                if f not in seen or k in(4,9): await shot(f'{name}-{len(seen) if f not in seen else str(len(seen))+"b"}')
                seen.add(f);k+=1
            elif seen and time.time()-t0>1.2: break
        await grab();log[name]=sorted(x.split('/')[-1] for x in seen) or 'FAIL no motion'
    try:
        for tier,disk in(('silver','silver'),('basic','worn'),('gold','gold')):
            await ev(STATE,[tier]);await pg.reload(wait_until='domcontentloaded');await pg.wait_for_timeout(1200);await mx.enter(pg)
            for _ in range(3): await ev(DIS);await pg.wait_for_timeout(200)
            await ev("()=>{window.__rec.act='farm-idle'}");await pg.click('.pr-hud .pr-farm',force=True);await pg.wait_for_timeout(1800)
            if tier=='silver':
                log['plots']=await ev("()=>document.querySelectorAll('.fm-plot').length");await pg.wait_for_timeout(600);await shot('farm-idle');await grab()
            await do('hoe',0,f'farm-till-{disk}')
            if tier=='silver': await do('seeds',10,'farm-sow')
            await do('can',20,f'farm-water-{disk}')
            if tier=='silver': await do('potato',30,'farm-harvest')
    except Exception as e: log['CRASH']=traceback.format_exc()[-300:]
    await grab();json.dump({'pet':pet,'log':log,'errs':errs,'modals':[],'reqs':sorted(reqs),'m':allm},open(f'{OUT}/{pet.replace("@","-")}.json','w'),ensure_ascii=False);await c.close();return log,errs
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--disable-dev-shm-usage'])
        for pet in PETS:
            try: log,errs=await run(b,pet);print(pet,json.dumps(log,ensure_ascii=False)[:420],errs[:2],flush=True)
            except Exception: print(pet,'CRASH',traceback.format_exc()[-200:],flush=True)
        await b.close()
asyncio.run(main())
