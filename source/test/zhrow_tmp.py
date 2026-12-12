import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT, bal
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1800); await adopt(pg, 'dog', 0, 'Max')
        await pg.evaluate("() => document.getElementById('btnWork').click()"); await pg.wait_for_timeout(700)
        await pg.click('.ja-lc.zh'); await pg.wait_for_timeout(900); await pg.locator('button', has_text='Pinyin').first.click(); await pg.wait_for_timeout(900)
        await pg.locator('.py-stage').nth(0).click(); await pg.wait_for_timeout(1000)
        print('tone labels', await pg.evaluate("() => [...document.querySelectorAll('.py-tone-grid small')].map(e => e.textContent)"))
        await pg.click('#btnBack'); await pg.wait_for_timeout(800); await pg.locator('.py-stage').nth(1).click(); await pg.wait_for_timeout(1200)
        print('note', repr(await pg.evaluate("() => document.querySelector('.py-note').textContent")))
        b0 = await bal(pg); out = []
        rows = pg.locator('.py-row-play')
        for k in range(4):
            await rows.nth(k).click(); await pg.wait_for_timeout(6500)
            out.append((await bal(pg), await pg.evaluate("() => document.querySelector('.py-note').textContent")))
        print('balance start', b0, '→', out)
        await pg.locator('.py-cell').first.click(); await pg.wait_for_timeout(2000); print('after single cell', await bal(pg))
        await pg.screenshot(path='/home/claude/hub/test/shots/zh_vowels.png'); print('errors', errs)
        await b.close()
asyncio.run(main())
