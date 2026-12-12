import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod, room, shop, st, ok
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 393, 'height': 760}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 1, 'Kongi')
        await mod(pg, "S.tutorialDone = true; S.coins.balance = 100; S.dog.food = 40; S.dog.water = 40; S.dog.petClean = 40; S.dog.at = Date.now(); S.inv.food = 5; S.inv.water = 5; S.inv.shampoo = 5"); await room(pg)
        await shop(pg, 'furniture'); await pg.click('.sh-tier[data-f="dog.bowls.1"] .buy'); await pg.wait_for_timeout(400)
        await pg.click('.my-tabs button[data-k="room"]'); await pg.wait_for_timeout(2500)
        await pg.click('.pr-bar [data-k="food"]', force=True); await pg.wait_for_timeout(400)
        st0 = await pg.locator('.pr-stage').bounding_box()
        full = await pg.evaluate("() => document.querySelector('.f-dish').classList.contains('full-f')")
        await pg.screenshot(path='shots/a1_fill.png', clip=st0); await pg.wait_for_timeout(1500)
        d = await pg.evaluate("() => { const a = document.querySelector('.f-dish').getBoundingClientRect(), p = document.querySelector('.rm-dog').getBoundingClientRect(); return [Math.round(a.left + a.width/2), Math.round(p.left), Math.round(p.right)]; }")
        await pg.screenshot(path='shots/a2_eat.png', clip=st0); await pg.wait_for_timeout(2000)
        ok(full and d[1] - 20 < d[0] < d[2] + 20, 'food appears in the bowl and the pet walks to the bowl to eat', (full, d, await pg.inner_text('.pr-g.food em')))
        for br, tag in [('hamster', 'sand'), ('british', 'cat'), ('lop', 'rabbit')]:    # the dog has its own Scrub → Rinse → Dry test (room2.py)
            await mod(pg, f"S.dog.breed = '{br}'; S.dog.petClean = 40; S.dog.last = {{}}; S.dog.at = Date.now()"); await room(pg); await pg.wait_for_timeout(1300)
            lab = await pg.get_attribute('.pr-bar [data-k="shampoo"]', 'aria-label')
            await pg.click('.pr-bar [data-k="shampoo"]', force=True); await pg.wait_for_timeout(400)
            title = await pg.inner_text('.pr-panel b')
            await pg.click('.pr-panel .go'); await pg.wait_for_timeout(300)
            for _ in range(6): await pg.click('.pr-panel .scr'); await pg.wait_for_timeout(80)
            await pg.screenshot(path=f'shots/a3_groom_{tag}.png', clip=st0)
            step2 = await pg.inner_text('.pr-panel .rinse')
            await pg.click('.pr-panel .rinse'); await pg.wait_for_timeout(2800)
            print(f'{br}: button "{lab}" · "{title}" · second step "{step2}" → body clean {(await st(pg))["dog"]["petClean"]:.0f}')
        print('errors', errs[:3]); await b.close()
asyncio.run(main())
