import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod, room
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page()
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 1, 'Bebe')
        await mod(pg, "S.tutorialDone = true; S.dog.at = Date.now(); S.dog.petClean = 90; S.dog.food = 70; S.dog.water = 60; S.dog.aff = 80; const now = Date.now(); S.dog.xp = { v: 40, seg: now, nx: now + 864e5, at: now, src: 'born', told: 1 };")
        await room(pg); await pg.wait_for_timeout(1500)
        await pg.screenshot(path=sys.argv[1] if len(sys.argv) > 1 else '/tmp/cmp/room.png')
        await b.close()
asyncio.run(main())
