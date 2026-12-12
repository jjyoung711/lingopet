import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt
from fakevoice import FAKE
from wc5 import pair
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 1, 'Bo')
        await pg.evaluate("() => { window.__scr = []; const o = window.__coinFx; }")
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
        await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1200)
        hg = pg.locator('.hg-host')
        await hg.evaluate("(h) => h.shadowRoot.querySelectorAll('.card.unit:not(.u-intro):not(.rv-card)')[1].click()"); await pg.wait_for_timeout(600)
        await hg.evaluate("(h) => h.shadowRoot.querySelector('[data-act=\"connect\"]').click()"); await pg.wait_for_timeout(3000)
        for i in range(12):
            await pair(pg, 350); print(i, await pg.evaluate("() => JSON.stringify(__coinFx.run) + ' ' + document.querySelector('#app').dataset.screen + ' ' + document.querySelector('#app').dataset.hg"))
            if await pg.locator('.wc-done').count(): break
        await pg.wait_for_timeout(2500)
        print(await pg.evaluate("() => document.querySelector('.wc-done') && document.querySelector('.wc-done').innerText.replace(/\\n/g, ' | ')"), errs)
        await b.close()
asyncio.run(main())
