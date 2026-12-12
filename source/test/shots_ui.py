import asyncio
from playwright.async_api import async_playwright
from coins import adopt
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(900); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 3, 'Yuni')
        await pg.wait_for_timeout(600); await pg.screenshot(path='shots/ui_tut.png')
        if await pg.locator('.pr-tut .ok').count(): await pg.click('.pr-tut .ok')
        await pg.wait_for_timeout(2500); await pg.screenshot(path='shots/ui_room.png')
        await pg.click('.pr-g.clean'); await pg.wait_for_timeout(400); await pg.screenshot(path='shots/ui_pop.png')
        await pg.click('.pr-pop .x'); await pg.wait_for_timeout(200)
        await pg.click('.it[data-k="food"]'); await pg.wait_for_timeout(1800); await pg.screenshot(path='shots/ui_feed.png')
        await pg.click('.pr-nav [data-k="shop"], .my-tabs button[data-k="shop"]'); await pg.wait_for_timeout(900); await pg.screenshot(path='shots/ui_shop.png')
        await pg.click('.sh-tabs button[data-k="furniture"]'); await pg.wait_for_timeout(700); await pg.screenshot(path='shots/ui_furn.png')
        txt = await pg.evaluate("() => document.querySelector('header').innerText")
        print('header text:', repr(txt)); print('errors', errs)
        await b.close()
asyncio.run(main())
