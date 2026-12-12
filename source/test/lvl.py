import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}); await ctx.add_init_script(INIT); pg = await ctx.new_page(); pg.set_default_timeout(5000)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await adopt(pg, 'cat', 0, 'Nabi')
        await pg.evaluate("() => document.getElementById('btnWork').click()"); await pg.wait_for_timeout(600); await pg.click('.ja-lc.ko'); await pg.wait_for_timeout(600)
        await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(500); await pg.click('.hub-card.book >> nth=0'); await pg.wait_for_timeout(800)
        print(await pg.evaluate("() => [...document.querySelectorAll('#view button, #view [class*=card]')].slice(0, 12).map(e => e.className + ' : ' + e.textContent.trim().slice(0, 30))"))
        await b.close()
asyncio.run(main())
