import asyncio
from playwright.async_api import async_playwright
from coins import adopt
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2500); await pg.mouse.click(5, 300)
        await adopt(pg, 'cat', 1, 'Nabi'); await pg.wait_for_timeout(800); await pg.screenshot(path='shots/t1_tut.png')
        await pg.click('.pr-tut .ok'); await pg.click('.pr-g.clean'); await pg.wait_for_timeout(400); await pg.screenshot(path='shots/t2_pop.png'); await pg.click('.pr-pop .x')
        await pg.evaluate("() => { const s = JSON.parse(localStorage.getItem('korean-study-guest-v1')); }")
        await pg.click('.pr-bar [data-k="pet"]'); await pg.wait_for_timeout(1600); await pg.screenshot(path='shots/t3_pet.png')
        print(errs); await b.close()
asyncio.run(main())
