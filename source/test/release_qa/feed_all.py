"""Every pet eats and drinks in the real game: the feeding finishes, no page error, and the eating picture stays on screen.
Saves a screenshot of the moment of eating so the size can be compared with the home picture by eye.
usage: feed_all.py PORT OUTDIR [breed@stage ...]   (no pets = all in feed-native.json) -> OUTDIR/<pet>-food.png, -water.png, <pet>.json"""
import asyncio,io,sys,json,os
from playwright.async_api import async_playwright
from PIL import Image
import matrix as mx
K='korean-study-guest-v1';PORT=sys.argv[1];OUT=sys.argv[2];ROOT=os.path.join(os.path.dirname(__file__),'..','..','..')
pets=sys.argv[3:] or sorted(json.load(open(os.path.join(ROOT,'assets/trial/gpt-art/feed-native.json'))))
DIS="()=>{for(const e of document.querySelectorAll('.pm,.al-ask,[role=dialog],.sk-pop,.cl-two')){const r=e.getBoundingClientRect();if(!r.width||getComputedStyle(e).visibility==='hidden')continue;const x=e.querySelector('.pm-x,.no,.x,[aria-label=Close],button');if(x)x.click()}}"
STATE="""()=>{const f=window.__feed,d=document.querySelector('.rm-dog')?.getBoundingClientRect(),L=document.querySelector('.lp-gpt-feed');let im=null;
 if(L&&parseFloat(getComputedStyle(L).opacity)>.5)for(const i of L.querySelectorAll('img'))if(i.style.visibility==='visible'){const r=i.getBoundingClientRect();im=[r.x,r.y,r.width,r.height,i.getAttribute('src')||i.src]}
 return {ph:f&&f.phase,ok:f&&f.ok,dog:d&&[d.x,d.y,d.width,d.height],im}}"""
async def one(b,pet):
    br,st=pet.split('@');res={'pet':pet};errs=[]
    c=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,service_workers='block');await c.add_init_script(mx.INIT)
    await c.route('**/*',lambda r:r.continue_() if r.request.url.startswith((f'http://127.0.0.1:{PORT}/','data:')) else r.abort())
    pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)[:140]))
    await pg.goto(f'http://127.0.0.1:{PORT}/index.html',wait_until='domcontentloaded');await pg.wait_for_timeout(1500);await pg.mouse.click(5,300);await mx.adopt(pg)
    await pg.evaluate(mx.SETUP,[K,br,mx.SP[br],st,'none','baseline']);await pg.evaluate("k=>{const S=JSON.parse(localStorage.getItem(k));S.dog.food=30;S.dog.water=30;S.rev++;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S))}",K);await mx.enter(pg)
    for _ in range(3): await pg.evaluate(DIS);await pg.wait_for_timeout(250)
    await pg.evaluate("()=>window.__petNap?.(false)")
    for kind in('food','water'):
        await pg.evaluate(DIS);await pg.evaluate("k=>{window.__feed=null;document.querySelector(`.pr-bar [data-k=\"${k}\"]`).click()}",kind)
        seen=0;shot=False;r=dict(ok=False,w=[],x=[1e9,-1e9],src=set())
        for i in range(260):
            await pg.wait_for_timeout(80)
            if i%4==0: await pg.evaluate(DIS)
            s=await pg.evaluate(STATE)
            if s['im']:
                seen+=1;x,y,w,h,src=s['im'];r['w'].append(round(w,1));r['x']=[min(r['x'][0],x),max(r['x'][1],x+w)];r['src'].add(src.split('/')[-1])
                if s['ph'] in('eat','drink') and not shot and seen>=6 and not await pg.evaluate("()=>[...document.querySelectorAll('.pm,.al-ask,[role=dialog]')].some(e=>e.getBoundingClientRect().width>0&&getComputedStyle(e).visibility!=='hidden')"):
                    shot=True;d=s['dog'];x0=max(0,min(x,d[0])-14);y0=max(0,min(y,d[1])-10);x1=min(390,max(x+w,d[0]+d[2])+14);y1=min(844,max(y+h,d[1]+d[3])+26)
                    Image.open(io.BytesIO(await pg.screenshot(clip=dict(x=x0,y=y0,width=x1-x0,height=y1-y0)))).convert('RGB').save(f'{OUT}/{pet.replace("@","-")}-{kind}.png');r['dog']=[round(v,1) for v in d]
            if s['ok']: r['ok']=True;break
        r['frames']=seen;r['w']=sorted(set(r['w']));r['src']=sorted(r['src']);r['shot']=shot;res[kind]=r;await pg.wait_for_timeout(1600)
    res['errs']=errs;await c.close();return res
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('LP_TEST_CHROMIUM'),args=['--disable-dev-shm-usage']);bad=0;os.makedirs(OUT,exist_ok=True)
        for pet in pets:
            try: res=await one(b,pet)
            except Exception as e: res={'pet':pet,'crash':str(e)[:200]}
            json.dump(res,open(f'{OUT}/{pet.replace("@","-")}.json','w'),ensure_ascii=False)
            # the picture box has a transparent margin, so a few px past the edge is still fully visible
            why=[res['crash']] if 'crash' in res else res['errs']+[f'{k}: '+w for k in('food','water') for w,c in(('did not finish',not res[k]['ok']),('never seen eating',not res[k]['shot']),('off screen',res[k]['x'][0]<-6 or res[k]['x'][1]>396)) if c]
            bad+=bool(why);print('FAIL' if why else 'ok',pet,why or '',flush=True)
        await b.close()
    print('feed_all:',len(pets),'pets,',bad,'failed');sys.exit(1 if bad else 0)
asyncio.run(main())
