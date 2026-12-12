"""160: harmonized sizes, every line placed, house peek, lamp, drag & drop, depth order."""
import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt
U = 'http://127.0.0.1:8766/'
SPS = [('dog', 3), ('cat', 0), ('rabbit', 0), ('hamster', 0), ('dog', 0), ('other', 0)]
async def main():
    style = sys.argv[1] if len(sys.argv) > 1 else 'brick_pop'
    only = sys.argv[2] if len(sys.argv) > 2 else ''
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for sp, nth in SPS:
            if only and only != f'{sp}{nth}': continue
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True, is_mobile=True)
            pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:220]))
            await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2200); await adopt(pg, sp, nth)
            if await pg.evaluate("() => document.querySelector('#app').dataset.screen") != 'room': await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1500)
            got = await pg.evaluate(f"() => window.__furnSet('{style}')"); await pg.wait_for_timeout(1200)
            await pg.screenshot(path=f'/home/claude/hub/test/shots/r160_{sp}{nth}_a.png')
            hs = await pg.evaluate("() => window.__goHouse(false)"); await pg.wait_for_timeout(4200)
            st = await pg.evaluate("() => window.__furnState()")
            await pg.screenshot(path=f'/home/claude/hub/test/shots/r160_{sp}{nth}_b.png')
            print(sp, nth, len(got), 'house', hs, st['inHouse'], st['peek'], errs[:2])
            await ctx.close()
        await b.close()
asyncio.run(main())
