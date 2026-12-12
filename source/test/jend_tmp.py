import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1800); await adopt(pg, 'dog', 0, 'Max')
        await pg.evaluate("() => document.getElementById('btnWork').click()"); await pg.wait_for_timeout(800)
        if await pg.locator('.ja-lc.ko').count(): await pg.click('.ja-lc.ko'); await pg.wait_for_timeout(800)
        await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1800)
        last = pg.locator('.jt-last'); await last.scroll_into_view_if_needed(); await pg.wait_for_timeout(500)
        a = await last.bounding_box(); n8 = await pg.locator('.jr-n').last.bounding_box()
        print('label', await last.inner_text(), 'svg', await pg.locator('.jt-last svg').count(), 'gap', round(n8['y'] - (a['y'] + a['height'])), 'dx', round(a['x'] + a['width'] / 2 - (n8['x'] + n8['width'] / 2)))
        await pg.screenshot(path='/home/claude/hub/test/shots/m_journey_end.png'); print(errs)
        await b.close()
asyncio.run(main())
