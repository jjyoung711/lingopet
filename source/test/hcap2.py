"""Home greeting: freeze every animation at given times (Web Animations API) and capture the zoomed scene → shots/hc2_<tag>_<t>.png
   python3 hcap2.py sp nth tag t1 t2 …   (t in ms from the start of the greeting)"""
import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt
from fakevoice import FAKE
async def main():
    sp, nth, tag = sys.argv[1], int(sys.argv[2]), sys.argv[3]; ts = [int(x) for x in sys.argv[4:]] or [0, 600, 1200]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE); pg = await ctx.new_page()
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600); await adopt(pg, sp, nth, 'Bo')
        await pg.evaluate("() => { sessionStorage.removeItem('hero-greeted'); }")
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]')
        await pg.wait_for_timeout(1500)
        await pg.evaluate("() => { const h = document.querySelector('.hub-hero'); h.classList.remove('idle'); h.classList.add(%r); }" % (sys.argv[0] and 'greet'))
        await pg.wait_for_timeout(100)
        HA = "document.querySelector('.hub-hero').getAnimations({ subtree: true })"
        await pg.evaluate(f"() => {HA}.forEach(a => a.pause())")
        box = await pg.evaluate("() => { const r = document.querySelector('.hub-hero').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }")
        for t in ts:
            await pg.evaluate(f"() => {HA}.forEach(a => {{ a.pause(); a.currentTime = {t}; }})"); await pg.wait_for_timeout(120)
            await pg.screenshot(path=f'shots/hc2_{tag}_{t}.png', clip={'x': box[0], 'y': box[1], 'width': box[2], 'height': box[3]})
        print('saved', tag, ts)
        await b.close()
asyncio.run(main())
