import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1800); await adopt(pg, 'dog', 0, 'Max')
        await pg.evaluate("() => document.getElementById('btnWork').click()"); await pg.wait_for_timeout(700)
        await pg.click('.ja-lc.ja'); await pg.wait_for_timeout(700); await pg.click('.ja-voc'); await pg.wait_for_timeout(900)
        await pg.screenshot(path='/home/claude/hub/test/shots/jv_topics_noja.png', full_page=True)
        print(await pg.evaluate("() => [...document.querySelectorAll('.toc-card')].map(c => c.innerText.trim() + ' | art top ' + Math.round(c.querySelector('.toc-art').getBoundingClientRect().top - c.getBoundingClientRect().top))"))
        await pg.locator('.toc-card').nth(4).click(); await pg.wait_for_timeout(700)
        print(await pg.evaluate("() => [...document.querySelectorAll('.toc-card')].map(c => c.innerText.trim())"), errs)
        await b.close()
asyncio.run(main())
