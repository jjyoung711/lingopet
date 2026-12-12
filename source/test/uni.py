import asyncio, json, sys
from playwright.async_api import async_playwright
sys.argv=[sys.argv[0],'x','y']
src=open('sim2.py').read().split("async def run")[0]
ns={}; exec(src,ns)
combo=ns['combo']; INIT=ns['INIT']; adopt=ns['adopt']; SPM=ns['SPM']
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=1, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(700); await pg.mouse.click(5,300)
        await adopt(pg,'dog',1,'Bebe')
        for br in ('golden','yorkie','chihuahua','red_panda','giraffe','hamster','djungarian','lop','korshort'):
            await combo(pg, br, 'young', SPM, 8766); await pg.reload(); await pg.wait_for_timeout(900)
            await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1800)
            d = await pg.evaluate("() => { const r=document.querySelector('.rm-dog').getBoundingClientRect(); return [Math.round(r.width),Math.round(r.height)]; }")
            await pg.screenshot(path=f'shots/uni_{br}.png')
            print(br, d)
            await pg.evaluate("() => document.getElementById('btnBack') && document.getElementById('btnBack').click()"); await pg.wait_for_timeout(300)
        print(errs[:3]); await b.close()
asyncio.run(main())
