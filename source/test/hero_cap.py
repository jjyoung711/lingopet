"""capture the Home greeting animation of each pet at several moments (zoomed) → shots/hcap_<sp>_<i>.png"""
import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt
from fakevoice import FAKE
async def main():
    sp, nth = sys.argv[1], int(sys.argv[2])
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE); pg = await ctx.new_page()
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600); await adopt(pg, sp, nth, 'Bo')
        await pg.evaluate("() => { sessionStorage.removeItem('hero-greeted'); }")
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]')
        box = await pg.evaluate("() => { const r = document.querySelector('.hub-hero').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }")
        for i, t in enumerate([200, 500, 800, 1100, 1400, 1700, 2000, 2300]):
            await pg.wait_for_timeout(300 if i else 200)
            await pg.screenshot(path=f'shots/hcap_{sp}_{i}.png', clip={'x': box[0], 'y': box[1], 'width': box[2], 'height': box[3]})
        print(box)
        await b.close()
asyncio.run(main())
