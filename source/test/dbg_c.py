import asyncio
from playwright.async_api import async_playwright
from coins import adopt
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844})
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:400]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(900); await pg.mouse.click(5, 300); await adopt(pg, 'dog', 0, 'Coco')
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
        await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(300)
        await pg.click('.toc-card >> nth=4'); await pg.wait_for_timeout(500); await pg.click('.mode:has-text("Word Connect")'); await pg.wait_for_timeout(1300)
        print(errs); print(await pg.evaluate("() => document.querySelector('#view, main') && document.querySelector('.wc') ? document.querySelector('.wc').outerHTML.slice(0, 600) : document.body.innerHTML.slice(0, 300)"))
        await b.close()
asyncio.run(main())
