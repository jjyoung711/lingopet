import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True); await ctx.add_init_script(INIT); pg = await ctx.new_page(); pg.set_default_timeout(5000)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await adopt(pg, 'cat', 0, 'Nabi')
        scr = lambda: pg.evaluate("() => document.getElementById('app').dataset.screen")
        await pg.evaluate("() => document.getElementById('btnWork').click()"); await pg.wait_for_timeout(600); await pg.click('.ja-lc.ko'); await pg.wait_for_timeout(600)
        await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(500); await pg.click('.hub-card.book >> nth=0'); await pg.wait_for_timeout(600); await pg.click('.lv-card >> nth=0'); await pg.wait_for_timeout(600); await pg.click('.toc-card >> nth=0'); await pg.wait_for_timeout(800)
        print('modes cards', await pg.evaluate("() => [...document.querySelectorAll('.gcard')].map(e => e.textContent.trim().slice(0, 25))"))
        await pg.click('.gcard:has-text("Word Connect")'); await pg.wait_for_timeout(2500); print('in', await scr())
        print('back visible', await pg.locator('#btnBack').is_visible())
        await pg.click('#btnBack'); await pg.wait_for_timeout(800); print('after back', await scr(), await pg.evaluate("() => [...document.querySelectorAll('[role=dialog], .modal, .confirm')].map(e => e.className)"))
        print('errors', errs); await b.close()
asyncio.run(main())
