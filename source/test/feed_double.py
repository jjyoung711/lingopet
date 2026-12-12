"""Rapid taps during hamster care: python3 feed_double.py PORT"""
import asyncio, sys, json
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
PORT = sys.argv[1]
JS_TOAST = "() => [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && !['SCRIPT','STYLE'].includes(e.tagName) && (e.textContent||'').length < 200 && /could not finish|Move the bowl|still loading|artwork could not/.test(e.textContent || '')).map(e => e.textContent.trim())"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, 'hamster', 0, 'Bo')
        await mod(pg, "S.tutorialDone = true; S.coins.balance = 300; S.dog.at = Date.now(); S.dog.petClean = 90; S.dog.food = 20; S.dog.water = 20; S.dog.aff = 60; S.inv = S.inv || {}; S.inv.food = 50; S.inv.water = 50;")
        await pg.reload(); await pg.wait_for_timeout(1200); await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1800)
        r = await pg.evaluate("() => window.__furnTry && window.__furnTry('bowl')"); await pg.wait_for_timeout(900)
        for name, seq in (('food,water', [('food', 0), ('water', 700)]), ('food,food', [('food', 0), ('food', 500)]), ('food,heart', [('food', 0), ('love', 900)])):
            await pg.evaluate("() => { window.__feed = null; }")
            seen = []
            for kind, delay in seq:
                await pg.wait_for_timeout(delay)
                loc = pg.locator(f'.it[data-k="{kind}"]')
                if await loc.count():
                    bb = await loc.first.bounding_box()
                    await pg.touchscreen.tap(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2)
            for i in range(90):
                await pg.wait_for_timeout(120)
                f = await pg.evaluate("() => window.__feed ? window.__feed.kind + ':' + window.__feed.phase : null")
                if f and (not seen or seen[-1] != f): seen.append(f)
            print(name, seen, await pg.evaluate(JS_TOAST))
            await pg.wait_for_timeout(3000)
        print('errors', [e for e in errs if 'favicon' not in e][:5]); await b.close()
asyncio.run(main())
