import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
SHOT = '/home/claude/hub/test/shots/'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 360, 'height': 780}, device_scale_factor=2, is_mobile=True, has_touch=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await adopt(pg, 'dog', 4, 'Pepper')
        await pg.goto('http://127.0.0.1:8766/index.html#grad-try'); await pg.wait_for_timeout(2200)
        await pg.click('.gy-ready'); await pg.wait_for_timeout(900)
        await pg.click('.grad-cta'); await pg.wait_for_timeout(700)
        print('ticket price:', await pg.inner_text('.gt-price'))
        await pg.locator('.gt-card').screenshot(path=SHOT + 'g192_ticket.png')
        await pg.click('.gt-buy'); await pg.wait_for_timeout(5200)
        print('held during flight:', await pg.evaluate("() => window.__bgmHeld"))
        await pg.click('.gf-skip'); await pg.wait_for_timeout(1500)
        print('held after:', await pg.evaluate("() => window.__bgmHeld"))
        await pg.click('.gd-kor'); await pg.wait_for_timeout(1500)
        info = await pg.evaluate("""() => { const sc = document.querySelector('.gc-sc'), r = document.querySelector('.gc-room').getBoundingClientRect(); return { sc: [sc.clientWidth, sc.clientHeight, sc.scrollWidth, sc.scrollLeft], room: [Math.round(r.width), Math.round(r.height)], head: document.querySelector('.gc-head').getBoundingClientRect().toJSON(), tip: !!document.querySelector('.gc-tip') }; }""")
        print('classroom', info)
        await pg.screenshot(path=SHOT + 'g192_class.png')
        await pg.click('.gc-seat'); await pg.wait_for_timeout(200)
        print('edge', await pg.evaluate("() => { const r = document.querySelector('.gc-sc').getBoundingClientRect(); return [r.left, r.right, r.bottom, innerWidth, innerHeight]; }"))
        print('tap:', await pg.evaluate("() => [(document.querySelector('.me-bark') || {}).textContent, !!document.querySelector('.gd-ov')]"))
        await pg.screenshot(path=SHOT + 'g192_bark.png')
        print('errors', errs); await b.close()
asyncio.run(main())
