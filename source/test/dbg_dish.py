import asyncio
from playwright.async_api import async_playwright
from coins import adopt
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
        pg = await ctx.new_page()
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2500); await pg.mouse.click(5, 300)
        await adopt(pg, 'cat', 1, 'Nabi'); await pg.wait_for_timeout(800)
        print(await pg.evaluate("() => { const d = document.querySelector('.f-dish'); const s = document.querySelector('.pr-stage').getBoundingClientRect(); if (!d) return ['none', document.querySelector('.pr-furn').innerHTML.length]; const r = d.getBoundingClientRect(); return [r.left, r.top, r.width, r.height, d.className, d.style.cssText, s.top, s.height, d.innerHTML.slice(0, 80)]; }"))
        await b.close()
asyncio.run(main())
