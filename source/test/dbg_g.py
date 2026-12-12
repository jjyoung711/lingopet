import asyncio
from playwright.async_api import async_playwright
from coins import adopt
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 3, 'Yuni'); await pg.wait_for_timeout(500)
        print(await pg.evaluate("() => { const g = document.querySelector('.pr-g.water'); const t = g.querySelector('.tr'), r = t.getBoundingClientRect(), v = g.querySelector('.gv').getBoundingClientRect(); return [g.innerHTML.replace(/<svg.*?<\\/svg>/, 'SVG'), r.width, r.height, v.width, v.height, getComputedStyle(t).display, getComputedStyle(g.querySelector('.gv')).display]; }"))
        await b.close()
asyncio.run(main())
