import asyncio, sys
sys.path.insert(0, '/home/claude/hub/packs/farm/test')
from playwright.async_api import async_playwright
from farm_common import setup
async def main():
    async with async_playwright() as p:
        b, ctx, pg, errs = await setup(p, coins=300, login=False)
        await pg.evaluate("() => { __pet.S.coins.balance = 100; __pet.buyDoor('oak','x1'); __pet.applyDoors('front','oak'); }")
        await pg.locator('.pr-farm').click(); await pg.wait_for_timeout(900); await pg.click('.fm-shopb'); await pg.wait_for_timeout(600)
        await pg.click('.sh-tabs button[data-k="decor"]'); await pg.wait_for_timeout(900)
        await pg.evaluate("() => document.querySelector('.dr-line').scrollIntoView({block:'start'})"); await pg.wait_for_timeout(900)
        await pg.screenshot(path='/home/claude/hub/test/shots/door_shop2.png'); await b.close()
asyncio.run(main())
