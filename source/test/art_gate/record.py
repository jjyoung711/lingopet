"""Plays every action of a pet in the real app (room, clips, eat, drink, sleep, toys, bath, walk, picnic, club ...) and records every
pet picture drawn on screen: file, cell and on-screen scale. About 5 minutes per pet. gate.py --map turns the recordings into map.json.
usage: LP_TEST_CHROMIUM=/path/to/chrome record.py PORT OUTDIR breed@stage ...   (a local server must serve the repo root on PORT)"""
import asyncio,io,sys,json,os,time,traceback
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.normpath(os.path.join(HERE,'..','..','..'));sys.path.insert(0,os.path.join(HERE,'..','release_qa'))
from playwright.async_api import async_playwright
from PIL import Image
import matrix as mx
PORT,OUT=sys.argv[1:3];PETS=sys.argv[3:];K='korean-study-guest-v1';os.makedirs(OUT,exist_ok=True)
REC=open(os.path.join(HERE,'rec.js')).read()
HTML=open(os.path.join(ROOT,'index.html'),encoding='utf-8').read();_k="// 299단계: 들어 옮겨 둔 자리 window.__petMove";assert HTML.count(_k)==1;HTML=HTML.replace(_k,"\nwindow.__petMove")
TOY={'dog':['ball','bone','dog.rope','toy-rubber-duck','toy-donut-squeaker','toy-bungeoppang'],'cat':['ball','cat.laser','cat.fly'],'hamster':['ball','bone','ham.maze','ham.seed'],'rabbit':['ball','rab.carrot','rab.ball']}
CLIPS=['blink','smile','wave','tilt','seed','sit','bliss','play','sleepy','wake','wake2','lie2','shake']
PIC={'yard':['yard.basic.pool','yard.basic.sandbox','yard.basic.statue','yard.basic.birdhouse','yard.basic.trampoline','yard.basic.slide','yard.basic.swing'],'beach':['beach.red.parasol','beach.red.mat','beach.red.chair','beach.red.sandcastle'],'camp':['camp.red.chair','camp.red.rack','camp.red.tent'],'club':['club.basic.mirrorball','club.basic.pole','club.basic.stage','club.basic.machine','club.basic.roulette']}
TAP="""e=>{const r=e.getBoundingClientRect(),o={bubbles:true,clientX:r.x+r.width/2,clientY:r.y+r.height/2,pointerId:5,isPrimary:true};e.dispatchEvent(new PointerEvent('pointerdown',o));e.dispatchEvent(new PointerEvent('pointerup',o));e.click()}"""
async def run(b,pet):
    br,st=pet.split('@');sp=mx.SP[br];log={};D=f'{OUT}/{br}-{st}';os.makedirs(D,exist_ok=True);allm={};errs=[];reqs=set();modals=[]
    c=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,service_workers='block');await c.add_init_script(mx.INIT);await c.add_init_script(REC)
    async def rt(r):
        u=r.request.url
        if u.split('?')[0].endswith('/index.html'): await r.fulfill(body=HTML,content_type='text/html; charset=utf-8')      # 확인용 고리(__petMove)가 주석에 묻혀 있어 검사할 때만 살림
        elif u.startswith((f'http://127.0.0.1:{PORT}/','data:','blob:')): await r.continue_()
        else: await r.abort()
    await c.route('**/*',rt)
    pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)[:160]));pg.set_default_timeout(9000);cdp=await c.new_cdp_session(pg)
    pg.on('request',lambda r:reqs.add(r.url.split('/',3)[3].split('?')[0]) if r.resource_type=='image' and r.url.startswith('http') else None)
    ev=pg.evaluate
    async def grab():
        try: m=await ev("()=>{const m=window.__rec?.m||{};if(window.__rec)window.__rec.m={};return m}")
        except Exception: return
        for k,v in m.items():
            if k in allm: a=allm[k];a['n']+=v['n'];a['kx0']=min(a['kx0'],v['kx0']);a['kx1']=max(a['kx1'],v['kx1']);a['ks']=(a['ks']+v['ks'])[:120]
            else: allm[k]=v
    async def dismiss():
        t=await ev("()=>{const out=[];for(const e of document.querySelectorAll('.pm,.al-ask,[role=dialog],.sk-pop,.cl-two')){const r=e.getBoundingClientRect();if(!r.width||getComputedStyle(e).visibility==='hidden')continue;out.push((e.className+': '+e.innerText).slice(0,90).replace(/\\n/g,' '));const x=e.querySelector('.pm-x,.no,.x,[aria-label=Close],button');if(x)x.click()}return out}")
        for x in t:
            if x not in modals: modals.append(x)
    async def shot(n,box=None,sel='.rm-dog',pad=(60,70,60,50),sq=0):
        try:
            r=box or await ev("s=>{const d=document.querySelector(s)?.getBoundingClientRect();return d&&d.width?[d.x,d.y,d.width,d.height]:null}",sel)
            if not r: return
            if not box: r=[r[0]-pad[0],r[1]-pad[1],r[2]+pad[0]+pad[2],r[3]+pad[1]+pad[3]]
            if sq: cx,cy=r[0]+r[2]/2,r[1]+r[3]/2;r=[cx-sq/2,cy-sq/2,sq,sq]
            x,y=max(0,r[0]),max(0,r[1]);w,h=min(390-x,r[2]-(x-r[0])),min(844-y,r[3]-(y-r[1]))
            if w>20 and h>20: Image.open(io.BytesIO(await pg.screenshot(clip=dict(x=x,y=y,width=w,height=h)))).convert('RGB').save(f'{D}/{n}.jpg',quality=86)
        except Exception as e: log.setdefault('shot-errors',[]).append(n+' '+str(e)[:50])
    async def act(name,fn,t=40):
        t0=time.time()
        try: await dismiss();await ev("n=>{window.__rec.act=n}",name);r=await asyncio.wait_for(fn(),t);log[name]='ok' if r is None else r
        except Exception as e: log[name]='FAIL '+type(e).__name__+' '+str(e)[:110].replace('\n',' ')
        await grab();log[name]=f'{log[name]} [{time.time()-t0:.0f}s]'
    async def setup(extra=''):
        await grab()
        try: await ev("()=>{try{window.__pet.picnicEnd(window.__pet.picnicNow().id)}catch(e){}}")
        except Exception: pass
        await ev(mx.SETUP,[K,br,sp,st,'none','baseline']);await ev("([k,x])=>{const S=JSON.parse(localStorage.getItem(k));S.leash={own:true,v2:1};S.bags=9;S.walkPend=null;delete S.dog.walkN;delete S.dog.walkDay;if(S.picnic)S.picnic.visit=null;S.coins.balance=90000;S.coins.earned=90000;Object.assign(S.inv,{bone:5,shampoo:9,sand:9,'dog.rope':3,'cat.laser':3,'cat.fly':3,'ham.maze':3,'ham.seed':3,'rab.carrot':3,'rab.ball':3,'toy-rubber-duck':3,'toy-donut-squeaker':3,'toy-bungeoppang':3});new Function('S',x)(S);S.rev++;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S))}",[K,extra])
        await mx.enter(pg);await ev("()=>{window.__rec.act='room-idle'}");await pg.wait_for_timeout(700);await dismiss();await ev("()=>window.__petNap?.(false)")
    async def free(ms=9000):
        for _ in range(ms//150):
            if await ev("()=>!document.querySelector('.pr-bar')?.classList.contains('busy')"): return
            await pg.wait_for_timeout(150)
    try:
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html',wait_until='domcontentloaded');await pg.wait_for_timeout(1500);await pg.mouse.click(5,300);await mx.adopt(pg);await setup()
        async def idle(): await pg.wait_for_timeout(900);await shot('room-idle');return await ev("()=>document.querySelector('.rm-dog').dataset.expr")
        await act('room-idle',idle)
        async def clips():
            d=[]
            for n in CLIPS:
                await ev("n=>{window.__rec.act='clip-'+n}",n)
                if await ev("n=>window.__clip?.(n)",n):
                    d.append(n)
                    for _ in range(45):
                        await pg.wait_for_timeout(80)
                        if not await ev("()=>window.__clipState?.().on"): break
            return ' '.join(d)
        await act('clips',clips,60)
        async def walk():
            for i,f in enumerate((.22,.78,.3)):
                await ev("f=>{window.__petMove(f,false)}",f);await pg.wait_for_timeout(380)
                if i==1: await shot('room-walk')
                await pg.wait_for_timeout(1500)
        await act('room-walk-turn',walk)
        async def runx():
            for i,f in enumerate((.8,.2,.5)):
                await ev("f=>{window.__petMove(f,true)}",f);await pg.wait_for_timeout(300)
                if i==1: await shot('room-run')
                await pg.wait_for_timeout(700)
        await act('room-run',runx)
        async def rub():
            r=await ev("()=>{const d=document.querySelector('.rm-dog').getBoundingClientRect();return [d.x+d.width/2,d.y+d.height*.55,d.width]}");await pg.mouse.move(r[0],r[1]);await pg.mouse.down()
            for i in range(30): await pg.mouse.move(r[0]+(r[2]*.2 if i%2 else -r[2]*.2),r[1]+i%3*2);await pg.wait_for_timeout(60)
            await shot('rub');await pg.mouse.up();await pg.wait_for_timeout(1200)
        await act('rub',rub)
        async def lift():
            r=await ev("()=>{const d=document.querySelector('.rm-dog').getBoundingClientRect();return [d.x+d.width/2,d.y+d.height*.5]}");await pg.mouse.move(*r);await pg.mouse.down();await pg.wait_for_timeout(1100)
            for i in range(10): await pg.mouse.move(r[0]-i*5,r[1]-i*6);await pg.wait_for_timeout(60)
            await shot('lift',sq=250);await pg.mouse.up();await pg.wait_for_timeout(1300)
        await act('lift',lift)
        for kind in('food','water'):
            async def feed():
                await ev("k=>{window.__feed=null;document.querySelector(`.pr-bar [data-k=\"${k}\"]`).click()}",kind);done=False;k=0;f=None
                for i in range(170):
                    await pg.wait_for_timeout(90);f=await ev("()=>window.__feed&&[window.__feed.phase,window.__feed.ok]")
                    if f and f[0] in('eat','drink') and k<3 and i%4==0: k+=1;await shot(f'{kind}-{k}')
                    if f and f[1]: done=True;break
                await pg.wait_for_timeout(1500);await free();return None if done else 'NOT DONE '+str(f)+' '+str(await ev("()=>document.querySelector('.pr-msg')?.innerText"))[:60]
            if kind=='food': await setup("S.dog.food=30;S.dog.water=30")
            await act('eat' if kind=='food' else 'drink',feed)
        for toy in TOY[sp]:
            async def play():
                await free();await ev("()=>{window.__toyDone=null;window.__toyCancel=0;if(!document.querySelector('.pr-inv.open'))document.querySelector('.pr-bar [data-k=\"toys\"]').click()}");await pg.wait_for_timeout(450)
                if not await ev("t=>{const x=document.querySelector(`.iv-it[data-id=\"${t}\"]`);if(!x)return false;(x.matches('button')?x:x.querySelector('button')||x).click();return true}",toy): return 'NOT IN LIST'
                for i in range(170):
                    if toy=='cat.laser': await pg.mouse.move(60+abs(i*14%520-260),560)
                    await pg.wait_for_timeout(90)
                    if i in(20,34,48): await shot(f'toy-{toy}-{i}')
                    if i>20 and await ev("()=>window.__toyDone||window.__toyCancel"): break
                c=await ev("()=>window.__toyCancel");await pg.wait_for_timeout(1300);await free();return 'CANCEL' if c else None
            await act('toy-'+toy,play)
        async def napf():
            await ev("()=>window.__petNap(true)");await pg.wait_for_timeout(2800);await shot('nap-floor');z=await ev("()=>[window.__nap,window.__sleepFrame]");await ev("()=>window.__petNap(false)");await pg.wait_for_timeout(1400);return None if z[0] else 'NO NAP '+str(z)
        await act('sleep-floor',napf)
        async def napb():
            r=await ev("()=>JSON.stringify(window.__furnTry('bed'))");await pg.wait_for_timeout(800);await ev("()=>window.__petNap(true)")
            for _ in range(50):
                await pg.wait_for_timeout(150)
                if await ev("()=>window.__onBed"): break
            await pg.wait_for_timeout(2000);await shot('nap-bed');z=await ev("()=>window.__onBed");await ev("()=>window.__petNap(false)");await pg.wait_for_timeout(1400);return None if z else f'NOT ON BED {r}'
        await act('sleep-bed',napb)
        async def house():
            await free();ids=await ev("()=>window.__houseIds()");await ev("i=>window.__placeHouse(i)",ids[0]);await pg.wait_for_timeout(700)
            await ev("T=>{const e=[...document.querySelectorAll('.f-item[data-id]')].find(e=>window.__houseIds().includes(e.dataset.id));(new Function('e','('+T+')(e)'))(e)}",TAP)
            for _ in range(60):
                await pg.wait_for_timeout(150)
                if await ev("()=>window.__inHouse"): break
            await pg.wait_for_timeout(900);z=await ev("()=>window.__inHouse");await shot('house',sel='.f-peek',pad=(70,90,70,50));return None if z else 'NOT IN HOUSE'
        await act('house',house,45)
        if sp=='hamster':
            async def sand():
                r=await ev("()=>JSON.stringify(window.__furnTry('sandbath',1))");await pg.wait_for_timeout(900)
                await ev("T=>{const e=document.querySelector('.f-item[data-line=\"sandbath\"]');(new Function('e','('+T+')(e)'))(e)}",TAP);seen=0
                for i in range(120):
                    await pg.wait_for_timeout(110)
                    if await pg.locator('canvas[data-sand-bath]').count():
                        seen+=1
                        if seen in(6,20,40): await shot(f'sand-{seen}',sel='canvas[data-sand-bath]',pad=(10,10,10,10))
                    elif seen: break
                return None if seen else 'NO SAND '+str(r)[:60]
            await setup("S.dog.petClean=60");await act('sand-bath',sand)
            async def wheel():
                r=await ev("()=>JSON.stringify(window.__furnTry('wheel'))");await pg.wait_for_timeout(700);await ev("T=>{const e=[...document.querySelectorAll('.f-item[data-id]')].find(e=>/wheel/.test(e.dataset.id));if(e)(new Function('e','('+T+')(e)'))(e)}",TAP);await pg.wait_for_timeout(2600);await shot('wheel');await pg.wait_for_timeout(1500);return str(r)[:70]
            await act('wheel',wheel)
        async def bath():
            await ev("()=>document.querySelector('.rm-ent.bath').click()");await pg.wait_for_function("()=>window.__bath?.g?.scene?.ready",timeout=20000)
            PT="()=>{const s=window.__bath.g.scene,r=s.canvas.getBoundingClientRect(),v=s.fit(),b=s.bounds();return [r.x+v.ox+b.cx*v.s,r.y+v.oy+b.cy*v.s]}"
            async def bs(n):
                try: p=await ev(PT);await shot(n,[p[0]-110,p[1]-130,220,230])
                except Exception: await shot(n,[0,200,390,560])
            await ev("()=>window.__rec.act='bath-idle'");await pg.wait_for_timeout(700);await bs('bath-0-idle');await pg.locator('.bth-go').click(force=True);last='';n=0;ph=[];t0=time.time()
            while time.time()-t0<55:
                f=await ev("()=>document.querySelector('#app')?.dataset.screen==='room'?'':(window.__bath?.g?.flow?.phase||'')")
                if not f: break
                if f!=last:
                    last=f;ph.append(f);await ev("p=>{window.__rec.act='bath-'+p}",f);await pg.wait_for_timeout(180);n+=1;await bs(f'bath-{n}-{f}')
                    if f=='play': await pg.wait_for_timeout(450);await bs(f'bath-{n}-{f}-b')
                if f in('soap','rinse','dry'):
                    pt=await ev(PT);await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':pt[0]-3,'y':pt[1],'id':1}]})
                    for q in range(16):
                        await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':pt[0]+(4 if q%2==0 else -4),'y':pt[1]+(2 if q%2==0 else -2),'id':1}]});await pg.wait_for_timeout(240)
                        if q==5: await bs(f'bath-{n}-{f}-mid')
                        if await ev("p=>window.__bath?.g?.flow?.phase!==p",f): break
                    await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
                await pg.wait_for_timeout(90)
            await pg.wait_for_timeout(600);return ' '.join(ph)
        await setup("S.dog.petClean=40");await act('bath',bath,80)
        async def out():
            await pg.locator('.rm-ent.front').click(force=True);await pg.wait_for_timeout(350);await pg.locator('.dm-b[data-k="walk"]').click(force=True);await pg.wait_for_timeout(600);await pg.locator('.walk-go').click(force=True)
            await pg.wait_for_function("()=>document.querySelector('.wk-stage')&&!document.querySelector('.wk-stage.loading')",timeout=20000);await pg.wait_for_timeout(500);feet=(await ev("()=>window.__walkLead?.().feetY")) or 683
            NM=['walk']*6+['sniff']*6+['poop']*6+['pee']*6+['hop']*6+['spin']*6;h=await ev("()=>!!window.__walkHold&&!!document.querySelector('.wk-cv')")
            for k in range(36 if h else 0):
                await ev("([n,k])=>{window.__rec.act='out-'+n;window.__walkHold(k)}",[NM[k],k]);await pg.wait_for_timeout(75)
                if k in(2,8,15,21,27,32): await shot(f'out-{NM[k]}',[65,feet-205,260,235])
            if not h: await ev("()=>window.__rec.act='out-walk'");await pg.wait_for_timeout(1500);await shot('out-walk',[65,feet-205,260,235]);await pg.wait_for_timeout(7000);await shot('out-walk2',[65,feet-205,260,235]);return 'old walk scene'
        await setup();await act('outdoor',out,45)
        for dest,items in PIC.items():
            async def f():
                r=[]
                for i in items: r.append(await ev("i=>{try{const p=window.__pet,a=p.picnicBuy(i,'op-'+i),b=p.picnicPlace(i);return (a&&a.ok?'b':'x')+(b&&b.ok!==false?'p':'x')}catch(e){return String(e).slice(0,40)}}",i))
                g=await ev("d=>{try{window.__pet.picnicEnd(window.__pet.picnicNow().id)}catch(e){}return JSON.stringify(window.__picnic.go(d))}",dest);await pg.wait_for_timeout(2600 if dest!='club' else 4500);await dismiss()
                if dest=='club':
                    await shot('pic-club',[0,150,390,560]);ks=await ev("()=>[...document.querySelectorAll('.club-hit')].filter(b=>b.getBoundingClientRect().width).map(b=>b.getAttribute('aria-label')||b.dataset.id||'')")
                    for q,nm in enumerate(ks):
                        await ev("([q,n])=>{window.__rec.act='picnic-club-'+n.split(' ').pop().toLowerCase();[...document.querySelectorAll('.club-hit')].filter(b=>b.getBoundingClientRect().width)[q]?.click()}",[q,nm]);await pg.wait_for_timeout(1700);await shot(f'pic-club-{q}a',[0,150,390,560]);await pg.wait_for_timeout(1500);await shot(f'pic-club-{q}b',[0,150,390,560]);await pg.wait_for_timeout(2600);await dismiss();await grab()
                    return f'{g[:14]} {"".join(r)} hits {ks}'
                await shot(f'pic-{dest}',sel='.pk-pet',sq=250);ks=await ev("()=>[...document.querySelectorAll('.pk-hit[data-id]')].map(e=>e.dataset.id)")
                for i in ks:
                    await ev("([d,i])=>{window.__rec.act='picnic-'+d+'-'+i.split('.').pop();document.querySelector(`.pk-hit[data-id=\"${i}\"]`)?.click()}",[dest,i]);await pg.wait_for_timeout(2500);await shot(f'pic-{i}',sel='.pk-pet',sq=250);await pg.wait_for_timeout(1700);await shot(f'pic-{i}-b',sel='.pk-pet',sq=250);await pg.wait_for_timeout(900);await grab()
                return f'{g[:40]} {"".join(r)} hits {len(ks)}'
            await setup();await act('picnic-'+dest,f,110)
        log['gl']=await ev("()=>window.__rec.gl||0")
    except Exception as e: log['CRASH']=traceback.format_exc()[-400:]
    finally:
        await grab();json.dump({'pet':pet,'log':log,'errs':errs,'modals':modals,'reqs':sorted(reqs),'m':allm},open(f'{OUT}/{br}-{st}.json','w'));await c.close()
    return log,errs
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('LP_TEST_CHROMIUM'),args=['--disable-dev-shm-usage'])
        for pet in PETS:
            t=time.time()
            try: log,errs=await run(b,pet);print(pet,f'{time.time()-t:.0f}s',json.dumps(log,ensure_ascii=False)[:1500],errs[:3],flush=True)
            except Exception as e:
                print(pet,'CRASH',traceback.format_exc()[-300:],flush=True)
                try: await b.close()
                except Exception: pass
                b=await p.chromium.launch(executable_path=os.environ.get('LP_TEST_CHROMIUM'),args=['--disable-dev-shm-usage'])
        await b.close()
asyncio.run(main())
