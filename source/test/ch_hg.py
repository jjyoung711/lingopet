import asyncio, json
from playwright.async_api import async_playwright
from fakevoice import FAKE
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}); await ctx.add_init_script(FAKE)
        pg = await ctx.new_page(); await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600)
        await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1000)
        print(await pg.evaluate("() => { const A = window.__hg; return A.UNITS.map((u, i) => i + ':' + u.id + ':' + A.T.soundItems(u).length + ':' + (u.words ? u.words.length : '-')); }"))
        await b.close()
asyncio.run(main())
