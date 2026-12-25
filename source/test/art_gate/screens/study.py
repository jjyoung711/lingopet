"""여행(한글 여정 기차)과 DJ(리듬 게임): 실제 화면을 열어 펫 그림을 기록하고 찍는다. usage: study.py PORT OUTDIR pet ..."""
import asyncio,sys,json;from base import *
PORT,OUT=sys.argv[1:3];PETS=sys.argv[3:]
FIND="""rx=>{const R=new RegExp(rx);let b=null;for(const e of document.querySelectorAll('body *')){const s=e.tagName==='IMG'?e.src:(e.style.backgroundImage||e.style.background||getComputedStyle(e).backgroundImage||'');if(!R.test(s))continue;const r=e.getBoundingClientRect();if(r.width<20||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;if(!b||r.width*r.height>b[2]*b[3])b=[r.x,r.y,r.width,r.height]}return b}"""
async def run(b,pet):
    errs=[];reqs=set();log={};allm={};D=f'{OUT}/{pet.replace("@","-")}';os.makedirs(D,exist_ok=True);c,pg=await open_pet(b,pet,PORT,errs,reqs);ev=pg.evaluate
    async def grab():
        for k,v in (await ev(GRAB)).items():
            if k in allm: a=allm[k];a['n']+=v['n'];a['ks']=(a['ks']+v['ks'])[:120]
            else: allm[k]=v
    async def shot(n,rx,pad=70):
        r=await ev(FIND,rx)
        if not r: return False
        x0=max(0,r[0]-pad);y0=max(0,r[1]-pad);x1=min(390,r[0]+r[2]+pad);y1=min(844,r[1]+r[3]+pad)
        if x1-x0>30 and y1-y0>30: Image.open(io.BytesIO(await pg.screenshot(clip=dict(x=x0,y=y0,width=x1-x0,height=y1-y0)))).convert('RGB').save(f'{D}/{n}.jpg',quality=86)
        return True
    async def home():
        for _ in range(3): await ev(DIS);await pg.wait_for_timeout(150)
        for _ in range(6):
            st=await ev("()=>[document.getElementById('app').dataset.screen,!!document.querySelector('.hub-card.hangul')&&document.querySelector('.hub-card.hangul').getBoundingClientRect().width>0]")
            if st[1]: return
            if st[0]=='room':
                r=await ev("()=>{const r=document.querySelector('.study-cta.study-main').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}");await pg.mouse.click(r[0],r[1])
            elif st[0]=='lang': await pg.click('.tile-card.ja-lc.ko',force=True)
            else: await pg.click('#btnBack',force=True)
            await pg.wait_for_timeout(800)
        raise RuntimeError('hub not reached '+str(st))
    try:
        JP="""()=>{const r=document.querySelector('.hg-host')?.shadowRoot,p=r&&r.querySelector('.jt-pet');if(!p)return null;const b=p.getBoundingClientRect();return {r:[b.x,b.y,b.width,b.height],f:[...p.querySelectorAll('i')].map(i=>{const c=getComputedStyle(i),q=i.getBoundingClientRect();return [c.backgroundImage.replace(/.*\\/journey\\//,'journey/').replace(/"\\)$/,''),c.backgroundPosition,c.backgroundSize,q.width,q.height,c.opacity,c.display]})}}"""
        async def jshot(n):
            a=await ev(JP)
            if not a: return None
            x,y,w,h=a['r'];x0=max(0,x-90);y0=max(0,y-90);x1=min(390,x+w+90);y1=min(844,y+h+60)
            if x1-x0>30 and y1-y0>30: Image.open(io.BytesIO(await pg.screenshot(clip=dict(x=x0,y=y0,width=x1-x0,height=y1-y0)))).convert('RGB').save(f'{D}/{n}.jpg',quality=86)
            return a
        await ev("()=>{window.__jrForce=1}");await home();await pg.click('.hub-card.hangul',force=True);await pg.wait_for_timeout(2500)
        a=await jshot('journey-idle');log['journey-idle']=a['f'] if a else 'no pet on train'
        if a:
            await pg.mouse.click(a['r'][0]+a['r'][2]/2,a['r'][1]+a['r'][3]/2);await pg.wait_for_timeout(600);t=await jshot('journey-tap');log['journey-tap']=[f[0].split('/')[-1]+' '+f[1] for f in t['f'] if f[6]!='none'] if t else None;await pg.wait_for_timeout(1200)
            await ev("()=>{window.__jrForce=3}");await home();await pg.click('.hub-card.hangul',force=True);mv=[]
            for i in range(6):
                await pg.wait_for_timeout(450);t=await jshot(f'journey-travel-{i}');mv.append(await ev("()=>{const s=window.__jr&&window.__jr();return s?s.moving:null}"))
            log['journey-travel']=mv;await pg.wait_for_timeout(1500)
    except Exception: log['journey']='FAIL '+traceback.format_exc()[-220:]
    try:
        await home();await pg.click('.hub-card.vocab',force=True);await pg.wait_for_timeout(400);await pg.click('.hub-card.book',force=True);await pg.wait_for_timeout(500);await pg.click('.lw-it >> nth=0',force=True);await pg.wait_for_timeout(500);await pg.click('.toc-card >> nth=0',force=True);await pg.wait_for_timeout(600)
        await ev("()=>{window.__rec.act='dj-idle'}");await pg.click('.gcard[data-game="beat"]',force=True);await pg.wait_for_timeout(1500)
        await pg.click('.bt-start',force=True);await pg.wait_for_timeout(2600);await ev("()=>{window.__rec.act='dj-play'}");await pg.click('.bt-prac',force=True);await pg.wait_for_timeout(1500)
        log['dj']=await ev("()=>window.__dj?{id:window.__dj.id,ok:window.__dj.ok}:null");n=0
        for i in range(5):
            r=await ev("()=>{const e=document.querySelector('.dj-fig');if(!e)return null;const r=e.getBoundingClientRect();return r.width?[r.x,r.y,r.width,r.height,getComputedStyle(e).backgroundPosition]:null}")
            if r:
                x0=max(0,r[0]-50);y0=max(0,r[1]-50);x1=min(390,r[0]+r[2]+50);y1=min(844,r[1]+r[3]+40);Image.open(io.BytesIO(await pg.screenshot(clip=dict(x=x0,y=y0,width=x1-x0,height=y1-y0)))).convert('RGB').save(f'{D}/dj-play-{i}.jpg',quality=86);n+=1
            await pg.wait_for_timeout(1100)
        log['dj-play']='ok' if n else 'FAIL no dj on screen'
        await grab()
    except Exception: log['dj-fail']='FAIL '+traceback.format_exc()[-220:]
    await grab();json.dump({'pet':pet,'log':log,'errs':errs,'modals':[],'reqs':sorted(reqs),'m':allm},open(f'{OUT}/{pet.replace("@","-")}.json','w'),ensure_ascii=False);await c.close();return log,errs
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--disable-dev-shm-usage'])
        for pet in PETS:
            try: log,errs=await run(b,pet);print(pet,json.dumps(log,ensure_ascii=False)[:420],errs[:2],flush=True)
            except Exception: print(pet,'CRASH',traceback.format_exc()[-200:],flush=True)
        await b.close()
asyncio.run(main())
