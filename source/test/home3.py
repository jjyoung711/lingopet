import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod, room, shop
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 393, 'height': 760}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 3, 'Kongi')
        for br in ['maltese', 'british', 'hamster', 'minirex']:
            await mod(pg, f"S.tutorialDone = true; S.dog.breed = '{br}'; S.coins.balance = 1000; S.dog.at = Date.now(); S.dog.roomClean = 85")
            await room(pg); await pg.wait_for_timeout(1500)
            st = await pg.locator('.pr-stage').bounding_box(); await pg.screenshot(path=f'shots/hr_{br}_0.png', clip=st)
            for tab in ['furniture', 'decor']:
                await shop(pg, tab)
                while await pg.locator('.sh-item .buy').count():
                    n = await pg.locator('.sh-item .buy').count()
                    await pg.locator('.sh-item .buy').first.click(); await pg.wait_for_timeout(500)
                    if await pg.locator('.sh-item .buy').count() == n: break
            await pg.click('.my-tabs button[data-k="room"]'); await pg.wait_for_timeout(2200)
            st = await pg.locator('.pr-stage').bounding_box(); await pg.screenshot(path=f'shots/hr_{br}_1.png', clip=st)
        print('errors', errs[:3]); await b.close()
asyncio.run(main())
