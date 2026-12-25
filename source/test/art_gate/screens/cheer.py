"""응원: 공부 중 정답 5·10·15·20번째에 펫이 지나가는 장면을 실제로 일으켜 자세마다 기록하고 찍는다. usage: cheer.py PORT OUTDIR pet ..."""
import asyncio,sys,json;from base import *
PORT,OUT=sys.argv[1:3];PETS=sys.argv[3:]
FIND="()=>{let b=null;for(const e of document.querySelectorAll('div')){const s=e.style.background||e.style.backgroundImage||'';if(!/url\\(/.test(s)||!/cheer\\/|\\/art\\/|art\\/|pets\\/|baby\\//.test(s)||e.closest('.rm-dog,.pr-hud'))continue;const r=e.getBoundingClientRect();if(r.width<40||r.right<0||r.left>innerWidth)continue;if(!b||r.width*r.height>b.r[2]*b.r[3])b={r:[r.x,r.y,r.width,r.height],s:s.slice(0,60)}}return b}"
async def run(b,pet):
    errs=[];reqs=set();log={};allm={};D=f'{OUT}/{pet.replace("@","-")}';os.makedirs(D,exist_ok=True);c,pg=await open_pet(b,pet,PORT,errs,reqs);ev=pg.evaluate
    async def grab():
        for k,v in (await ev(GRAB)).items():
            if k in allm: a=allm[k];a['n']+=v['n'];a['ks']=(a['ks']+v['ks'])[:120]
            else: allm[k]=v
    try:
        for _ in range(3): await ev(DIS);await pg.wait_for_timeout(200)
        poses=await ev("()=>window.__cheer.posesOf()");log['poses']=poses;seen={}
        for i in range(5*max(1,len(poses))+12):
            if poses and len(seen)>=len(poses): break
            m=max(1,len(poses)-1);await ev("v=>{window.__mr=window.__mr||Math.random;window.__cheer.screen();if(v>=0)Math.random=()=>v;window.__rec.act='cheer';for(let i=0;i<5;i++)window.__cheer.hit({app:'snu',game:'quiz'})}",((i%m)+.5)/m if i<m else -1);t0=time.time();got=None
            while time.time()-t0<8:
                await pg.wait_for_timeout(90);s=await ev("()=>window.__cheer.state()")
                if s.get('passing'):
                    p=s.get('pose') or '?';await ev("n=>{window.__rec.act='cheer-'+n}",p);await pg.wait_for_timeout(520);f=await ev(FIND)
                    if f and p not in seen:
                        x,y,w,h=f['r'];x0=max(0,x-30);y0=max(0,y-30);x1=min(390,x+w+30);y1=min(844,y+h+30)
                        if x1-x0>30: Image.open(io.BytesIO(await pg.screenshot(clip=dict(x=x0,y=y0,width=x1-x0,height=y1-y0)))).convert('RGB').save(f'{D}/cheer-{p}.jpg',quality=86)
                    seen[p]=seen.get(p,0)+1;got=p;break
            for _ in range(40):
                await pg.wait_for_timeout(100)
                if not (await ev("()=>window.__cheer.busy()")): break
            await ev('()=>{if(window.__mr)Math.random=window.__mr}');await grab()
            if not got and i>=2 and not seen: break
        log['seen']=seen;log['cheer']='ok' if seen else ('none' if not poses else 'FAIL no pass')
    except Exception as e: log['CRASH']=traceback.format_exc()[-300:]
    await grab();json.dump({'pet':pet,'log':log,'errs':errs,'modals':[],'reqs':sorted(reqs),'m':allm},open(f'{OUT}/{pet.replace("@","-")}.json','w'),ensure_ascii=False);await c.close();return log,errs
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--disable-dev-shm-usage'])
        for pet in PETS:
            try: log,errs=await run(b,pet);print(pet,json.dumps(log,ensure_ascii=False)[:300],errs[:2],flush=True)
            except Exception: print(pet,'CRASH',traceback.format_exc()[-200:],flush=True)
        await b.close()
asyncio.run(main())
