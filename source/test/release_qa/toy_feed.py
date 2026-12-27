"""Toys are played with for 5 s or more, eating / drinking shows no "+N Food / Water" text and only fills the gauge.
A hamster holds its chew stick upright with the top end in its mouth.
usage: toy_feed.py PORT [breed ...]"""
import asyncio, sys, os
from playwright.async_api import async_playwright
import matrix as mx
PORT = sys.argv[1]; ONLY = sys.argv[2:]; K = 'korean-study-guest-v1'
DOG = ['ball', 'bone', 'dog.rope', 'toy-rubber-duck', 'toy-donut-squeaker', 'toy-bungeoppang']
CASES = [('greyhound', 'young', DOG), ('maltese', 'baby', DOG), ('british', 'young', ['ball', 'cat.laser', 'cat.fly']), ('siamese', 'baby', ['ball', 'cat.laser', 'cat.fly']), ('hamster', 'young', ['bone', 'ham.maze', 'ham.seed']), ('djungarian', 'baby', ['bone']), ('lop', 'young', ['ball', 'rab.carrot', 'rab.ball']), ('capybara', 'young', ['ball', 'bone']), ('panda', 'young', ['ball', 'bone'])]
# first and last moment a toy piece is really visible; every floating text that shows up
WATCH = """()=>{const w=window.__tw={a:0,b:0,txt:[],g:[]};clearInterval(window.__twi);window.__twi=setInterval(()=>{const t=performance.now(),v=[...document.querySelectorAll('.ptoy')].some(e=>{const c=getComputedStyle(e),r=e.getBoundingClientRect();return +c.opacity>.2&&r.width>4});if(v){w.a=w.a||t;w.b=t}
 for(const e of document.querySelectorAll('.pt.txt b'))if(!w.txt.includes(e.textContent))w.txt.push(e.textContent);w.g.push([...document.querySelectorAll('.pr-g .tr i')].map(e=>parseFloat(e.style.width)))},40)}"""
# held chew stick: its top end (.89 .33 of the art box) minus the mouth marker, and how upright it is
STICK = """()=>{const a=document.querySelector('.ptoy .hamtoy-stick'),f=a&&a.parentElement;if(!a||getComputedStyle(f).transform==='none')return null;const p=f.parentElement.getBoundingClientRect(),m=document.querySelector('.pt-mouth').getBoundingClientRect(),t=new DOMMatrixReadOnly(getComputedStyle(f).transform),at=(x,y)=>{const q=t.transformPoint({x:(x-.5)*p.width,y:(y-.5)*p.height});return [p.left+p.width/2+q.x,p.top+p.height/2+q.y]},g=at(.89,.33),e=at(.11,.67);return e[1]-g[1]>Math.abs(e[0]-g[0])*2?[g[0]-m.left-m.width/2,g[1]-m.top-m.height/2]:null}"""
async def setup(pg, br, stage, kind):
    await pg.evaluate(mx.SETUP, [K, br, mx.SP[br], stage, kind, 'baseline'])
    await pg.evaluate("([k,t])=>{const S=JSON.parse(localStorage.getItem(k));t.forEach(x=>S.inv[x]=3);S.rev++;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S))}", [K, ['bone', 'dog.rope', 'cat.laser', 'cat.fly', 'ham.maze', 'ham.seed', 'rab.carrot', 'rab.ball'] + DOG[3:]])
    await mx.enter(pg); await pg.evaluate("()=>document.querySelectorAll('.al-ask button').forEach(b=>b.click())")
async def main():
    bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('LP_TEST_CHROMIUM'), args=['--disable-dev-shm-usage'])
        for br, stage, toys in CASES:
            if ONLY and br not in ONLY: continue
            c = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, service_workers='block'); await c.add_init_script(mx.INIT)
            await c.route('**/*', lambda r: r.continue_() if r.request.url.startswith((f'http://127.0.0.1:{PORT}/', 'data:')) else r.abort())
            pg = await c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='domcontentloaded'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300); await mx.adopt(pg)
            for toy in toys:
                await setup(pg, br, stage, 'food'); await pg.evaluate(WATCH); await pg.evaluate("()=>{window.__toyDone=null;window.__toyCancel=0}")
                await pg.evaluate("()=>document.querySelector('.pr-bar [data-k=\"toys\"]').click()"); await pg.wait_for_timeout(500)
                if not await pg.evaluate("t=>{const x=document.querySelector(`.iv-it[data-id=\"${t}\"]`);if(!x)return false;(x.matches('button')?x:x.querySelector('button')||x).click();return true}", toy): print('SKIP', br, stage, toy, 'not in the list'); bad += 1; continue
                held = []
                for i in range(260):
                    if toy == 'cat.laser': await pg.mouse.move(60 + abs(i * 14 % 520 - 260), 560)
                    await pg.wait_for_timeout(90)
                    if toy == 'bone' and mx.SP[br] == 'hamster': held += [g for g in [await pg.evaluate(STICK)] if g]
                    if i > 20 and not await pg.locator('.ptoy').count() and await pg.evaluate("()=>window.__toyDone||window.__toyCancel"): break
                r = await pg.evaluate("()=>({s:(window.__tw.b-window.__tw.a)/1000,d:window.__toyDone,c:window.__toyCancel})"); ok = r['s'] >= 5 and r['d'] and r['d']['ok'] and not r['c'] and not errs
                if toy == 'bone' and mx.SP[br] == 'hamster':
                    off = sorted(max(abs(x), abs(y)) for x, y in held); mid = off[len(off) // 2] if off else 99; ok = ok and len(off) >= 10 and mid <= 3
                    print('     stick in mouth:', len(off), 'samples, typical gap', round(mid, 1), 'px, worst', round(off[-1], 1) if off else '-')
                bad += not ok
                print('ok  ' if ok else 'FAIL', br, stage, toy, f"{r['s']:.1f}s", r['d'] and r['d']['gain'], r['c'], errs, flush=True)
            for kind, gi in (('food', 0), ('water', 1)):
                await setup(pg, br, stage, kind); await pg.evaluate(WATCH); await pg.evaluate("()=>{window.__feed=null}")
                await pg.evaluate("k=>document.querySelector(`.pr-bar [data-k=\"${k}\"]`).click()", kind)
                for _ in range(200):
                    await pg.wait_for_timeout(100)
                    if await pg.evaluate("()=>!!(window.__feed&&window.__feed.ok)"): break
                await pg.wait_for_timeout(1500); r = await pg.evaluate("()=>({t:window.__tw.txt,a:window.__tw.g[0],b:window.__tw.g.at(-1),ok:!!(window.__feed&&window.__feed.ok)})")
                ok = r['ok'] and not [t for t in r['t'] if '+' in t] and r['b'][gi] > r['a'][gi] + 5 and not errs; bad += not ok
                print('ok  ' if ok else 'FAIL', br, stage, kind, 'gauge', r['a'][gi], '→', r['b'][gi], 'text', r['t'], errs, flush=True)
            await c.close()
        await b.close()
    print('failed', bad); sys.exit(bad > 0)
asyncio.run(main())
