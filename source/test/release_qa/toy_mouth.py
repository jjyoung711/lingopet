"""Toys held in the mouth: the toy hangs from the mouth by its edge (it used to be centred on the mouth, over the eyes and nose, with a copy of the
mouth drawn on top), a pet that is never mirrored keeps the ball on the side it walks to, the toy box shows whole pictures, and no floating
"+N Affection" text appears for playing or rubbing (the gauge shows it).
usage: toy_mouth.py PORT [breed@stage ...]"""
import asyncio, sys, os
from playwright.async_api import async_playwright
import matrix as mx
PORT = sys.argv[1]; K = 'korean-study-guest-v1'; TOYS = ['ball', 'bone', 'toy-rubber-duck', 'toy-donut-squeaker', 'toy-bungeoppang']
PETS = sys.argv[2:] or ['giraffe@young', 'giraffe@baby', 'capybara@young', 'panda@baby', 'maltese@young', 'maltese@baby', 'british@young', 'lop@young', 'hamster@young']
WATCH = """()=>{const T=window.__tm={txt:[],lip:0,held:[]};new MutationObserver(l=>l.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1&&n.matches('.pt.txt'))T.txt.push(n.textContent)}))).observe(document.body,{childList:true,subtree:true});
 let px=null;const tick=()=>{const g=document.querySelector('.pr-stage .rm-dog'),m=g&&g.querySelector('.pt-mouth'),t=[...document.querySelectorAll('.pr-stage .ptoy')].find(e=>e.querySelector('img,svg')&&+getComputedStyle(e).opacity>.5);
 if(g&&m&&t&&window.__toyStart&&!window.__toyDone){const b=g.getBoundingClientRect(),a=t.querySelector('img,svg').getBoundingClientRect(),q=m.getBoundingClientRect(),cx=b.left+b.width/2;
  if(a.top<b.bottom-b.height*.3&&a.bottom>b.top)T.held.push({v:px===null?0:cx-px,above:(q.top-a.top)/a.height,dx:(a.left+a.width/2-cx)/b.width,hit:q.left>a.left-3&&q.left<a.right+3&&q.top>a.top-3&&q.top<a.bottom+3});px=cx}
 requestAnimationFrame(tick)};tick()}"""
RUB = """(v)=>{const g=document.querySelector('.rm-dog'),r=g.querySelector('.pet-spr').getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height*v,ev=(t,X,b)=>g.dispatchEvent(new PointerEvent(t,{pointerId:7,pointerType:'touch',clientX:X,clientY:y,bubbles:true,cancelable:true,isPrimary:true,buttons:b,pressure:b?.5:0}));
 return new Promise(res=>{let k=0;ev('pointerdown',x,1);const i=setInterval(()=>{ev('pointermove',x+(++k%2?22:-22),1);if(k>60){clearInterval(i);ev('pointerup',x,0);res(k)}},40)})}"""
async def main():
    bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('LP_TEST_CHROMIUM'), args=['--disable-dev-shm-usage'])
        for pet in PETS:
            br, stage = pet.split('@'); c = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, service_workers='block'); await c.add_init_script(mx.INIT)
            await c.route('**/*', lambda r: r.continue_() if r.request.url.startswith((f'http://127.0.0.1:{PORT}/', 'data:', 'blob:')) else r.abort())
            pg = await c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='domcontentloaded'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300); await mx.adopt(pg)
            await pg.evaluate(mx.SETUP, [K, br, mx.SP[br], stage, 'none', 'baseline'])
            await pg.evaluate("([k,ts])=>{const S=JSON.parse(localStorage.getItem(k));for(const t of ts)S.inv[t]=3;S.dog.aff=20;S.dog.rub=9000;S.play=null;S.rev++;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S))}", [K, TOYS])
            await mx.enter(pg); await pg.evaluate("()=>document.querySelectorAll('.al-ask button,.pm .pm-x').forEach(b=>b.click())"); await pg.wait_for_timeout(700); await pg.evaluate(WATCH); res = []
            A = "k=>JSON.parse(localStorage.getItem(k)).dog.aff"; a0 = await pg.evaluate(A, K); a1 = a0
            for v in (.55, .4, .3, .65):      # until the hand is on the body
                if a1 > a0: break
                await pg.evaluate(RUB, v); await pg.wait_for_timeout(1500); a1 = await pg.evaluate(A, K)
            rub = a1 > a0; bad += not rub      # 9 s of rubbing already saved: this stroke earns the +1
            for toy in TOYS:
                await pg.evaluate("()=>{window.__toyDone=null;window.__toyCancel=0;window.__toyStart=null;window.__tm.held=[];document.querySelector('.pr-bar [data-k=\"toys\"]').click()}"); await pg.wait_for_timeout(600)
                cut = await pg.evaluate("()=>[...document.querySelectorAll('.iv-it .art img')].filter(i=>getComputedStyle(i).objectFit!=='contain').map(i=>i.src.slice(-30))")
                if cut: bad += 1; print('FAIL', pet, 'cropped pictures in the toy box', cut)
                if not await pg.evaluate("t=>{const x=document.querySelector(`.iv-it[data-id=\"${t}\"]`);if(!x)return false;x.click();return true}", toy): await pg.evaluate("()=>document.querySelector('.pr-bar [data-k=\"toys\"]').click()"); await pg.wait_for_timeout(400); continue
                for _ in range(220):
                    await pg.wait_for_timeout(100)
                    if await pg.evaluate("()=>!!(window.__toyDone||window.__toyCancel)"): break
                H = [h for h in await pg.evaluate("()=>window.__tm.held") if h['hit']]; done = await pg.evaluate("()=>window.__toyDone"); stick = mx.SP[br] == 'hamster'
                over = sorted(h['above'] for h in H); mid = over[len(over) // 2] if over else 9      # how much of the toy is above the mouth
                side = [h for h in await pg.evaluate("()=>window.__tm.held") if toy == 'ball' and h['v'] < -.8]; wrong = [h for h in side if h['dx'] > .1]
                ok = bool(done) and len(H) >= 10 and (stick or mid < .4) and len(wrong) <= len(side) * .15; bad += not ok; res.append(f"{toy}:{mid:.2f}" + (f"/{len(wrong)}of{len(side)}" if toy == 'ball' else '')); await pg.wait_for_timeout(900)
                if not ok: print('FAIL', pet, toy, 'done', bool(done), 'held', len(H), 'above', round(mid, 2), 'ball on the wrong side', len(wrong), '/', len(side))
            txt = [t for t in await pg.evaluate("()=>window.__tm.txt") if '+' in t]; bad += bool(txt or errs)
            print('ok  ' if rub and not (txt or errs) else 'FAIL', pet, ' '.join(res), '| rub', round(a0, 1), '→', round(a1, 1), '| text', txt, errs, flush=True); await c.close()
        await b.close()
    print('failed', bad); sys.exit(bad > 0)
asyncio.run(main())
