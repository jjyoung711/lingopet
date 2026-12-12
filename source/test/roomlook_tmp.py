import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt, INIT
async def main():
    W = int(sys.argv[1]) if len(sys.argv) > 1 else 390
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': W, 'height': 844 if W > 330 else 568}, device_scale_factor=2, is_mobile=True, has_touch=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page()
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2000); await adopt(pg, 'dog', 0, 'Max'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path=f'/home/claude/hub/test/shots/room_now_{W}.png')
        print(await pg.evaluate("() => [...document.querySelectorAll('.pr-hud > *')].map(e => e.className + ' ' + JSON.stringify(e.getBoundingClientRect()))"))
        await b.close()
asyncio.run(main())
