"""197단계: 아기 먹기·마시기 (그릇까지 걸어가서) + 잠 + 목욕 첫 그림"""
import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod, room, shop
SHOT = '/home/claude/hub/test/shots/'
SP, NTH = (sys.argv[1], int(sys.argv[2])) if len(sys.argv) > 2 else ('dog', 1)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 393, 'height': 760}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await adopt(pg, SP, NTH, 'Bebe')
        await mod(pg, "S.tutorialDone = true; S.coins.balance = 100; S.dog.food = 40; S.dog.water = 40; S.dog.petClean = 40; S.dog.at = Date.now(); S.inv.food = 5; S.inv.water = 5; S.inv.shampoo = 5"); await room(pg)
        await shop(pg, 'furniture')
        for sel in ['.sh-tier[data-f$=".bowls.1"] .buy', '.sh-tier[data-f$=".bowl.1"] .buy', '.sh-tier[data-f$=".bottle.1"] .buy']:
            if await pg.locator(sel).count(): await pg.locator(sel).first.click(); await pg.wait_for_timeout(500)
        print('furn', await pg.eval_on_selector_all('.sh-tier', 'els => els.map(e => e.dataset.f).slice(0, 12)'))
        await pg.click('.my-tabs button[data-k="room"]'); await pg.wait_for_timeout(2500)
        for kind in ('food', 'water'):
            await pg.click(f'.pr-bar [data-k="{kind}"]', force=True)
            for k in range(3):
                await pg.wait_for_timeout([1500, 1300, 1200][k]); await pg.screenshot(path=SHOT + f'bbe_{kind}{k}_{SP}.png')
            print(kind, await pg.evaluate("() => [window.__feed && window.__feed.phase, window.__feed && window.__feed.dish, window.__feed && window.__feed.ok]"))
            await pg.wait_for_timeout(3500)
        print('baby', await pg.evaluate("() => !!document.querySelector('.rm-dog.baby')"))
        print('errors', errs); await b.close()
asyncio.run(main())
