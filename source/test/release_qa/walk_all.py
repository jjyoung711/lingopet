"""Every breed x stage: start a walk and make sure the pet is drawn, the walk moves, and it reaches home.
usage: walk_all.py PORT [breed@stage,...]"""
import asyncio, io, os, sys
from playwright.async_api import async_playwright
from PIL import Image, ImageChops
import matrix as mx
port = sys.argv[1]; K = 'korean-study-guest-v1'
pets = sys.argv[2].split(',') if len(sys.argv) > 2 else [f'{b}@{s}' for b in mx.SP for s in ('baby', 'young')]
async def main():
    bad = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.getenv('LP_TEST_CHROMIUM') or None, args=['--disable-dev-shm-usage'])
        c = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, service_workers='block'); await c.add_init_script(mx.INIT)
        await c.route('**/*', lambda r: r.continue_() if r.request.url.startswith((f'http://127.0.0.1:{port}/', 'data:')) else r.abort())
        pg = await c.new_page(); errs = []; miss = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:120])); pg.on('response', lambda r: miss.append(r.url.split('/', 3)[3]) if r.status >= 400 else None)
        await pg.goto(f'http://127.0.0.1:{port}/index.html', wait_until='domcontentloaded'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300); await mx.adopt(pg)
        for pet in pets:
            br, st = pet.split('@'); errs.clear(); miss.clear()
            await pg.evaluate(mx.SETUP, [K, br, mx.SP[br], st, 'food', 'baseline'])
            await pg.evaluate("k=>{const S=JSON.parse(localStorage.getItem(k));S.leash={own:true,v2:1};S.bags=5;S.walkPend=null;delete S.dog.walkN;delete S.dog.walkDay;S.rev++;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S))}", K)
            await mx.enter(pg); await pg.evaluate('()=>{window.__walkDone=0}')
            await pg.locator('.rm-ent.front').click(force=True); await pg.wait_for_timeout(350); await pg.locator('.dm-b[data-k="walk"]').click(force=True); await pg.wait_for_timeout(500); await pg.locator('.walk-go').click(force=True)
            await pg.wait_for_timeout(2500)
            clip = {'x': 60, 'y': 480, 'width': 270, 'height': 230}; drawn = 0; vis = "v=>document.querySelectorAll('.wk-cv,.wk-pet').forEach(e=>e.style.visibility=v)"
            try:
                a = Image.open(io.BytesIO(await pg.screenshot(clip=clip))).convert('RGB'); await pg.evaluate(vis, 'hidden')
                d = Image.open(io.BytesIO(await pg.screenshot(clip=clip))).convert('RGB'); await pg.evaluate(vis, '')
                drawn = sum(ImageChops.difference(a, d).convert('L').histogram()[9:])
            except Exception as e: errs.append(str(e)[:80])
            await pg.evaluate('()=>{window.__walkFast=4}'); done = 0
            for _ in range(40):
                if await pg.locator('.wk-pick-b').count(): await pg.locator('.wk-pick-b').first.click(force=True)
                await pg.wait_for_timeout(300); done = await pg.evaluate('()=>window.__walkDone')
                if done: break
            await pg.evaluate('()=>{window.__walkFast=1}')
            ok = done and drawn > 2500 and not errs and not miss; bad += [] if ok else [pet]
            print('ok  ' if ok else 'FAIL', pet, 'drawn', drawn, 'done', done, errs[:1], miss[:2], flush=True)
        await b.close()
    print('failed', bad); sys.exit(bool(bad))
asyncio.run(main())
