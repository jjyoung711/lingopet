import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt, INIT
async def one(b, sp):
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, is_mobile=True, has_touch=True)
    await ctx.add_init_script(INIT); pg = await ctx.new_page()
    await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1800); await adopt(pg, sp, 0, 'Max'); await pg.wait_for_timeout(1200)
    await pg.screenshot(path=f'/tmp/gv/room_{sp}.png'); await ctx.close()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        await asyncio.gather(*[one(b, s) for s in ['cat', 'hamster', 'rabbit', 'other']])
        await b.close()
asyncio.run(main())
