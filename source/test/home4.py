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
        await adopt(pg, 'cat', 3, 'Nabi')
        await mod(pg, "S.tutorialDone = true; S.coins.balance = 500"); await room(pg)
        await shop(pg, 'decor')
        await pg.click('.sh-item:has-text("Wall Shelves") .buy'); await pg.wait_for_timeout(500)
        await shop(pg, 'furniture')
        await pg.click('.sh-tier[data-f="cat.tower.1"] .buy'); await pg.wait_for_timeout(500)
        S = await st(pg); it = S['home']['cat']['items']
        ok(it['cat.shelves']['slot'] == 'wallL' and it['cat.tower.1']['slot'] == 'backR', 'tower goes where it does not cover the shelves', {k: v['slot'] for k, v in it.items()})
        await pg.click('.sh-tabs button[data-k="mine"]'); await pg.wait_for_timeout(300)
        await pg.click('.mi-row:has-text("Cat Tower") .mv'); await pg.wait_for_timeout(300)
        print('   spots:', await pg.eval_on_selector_all('.slot-opt', 'els => els.map(e => e.innerText.replace(/\\n/g, " — "))'))
        await pg.click('.slot-opt[data-s="backL"]'); await pg.wait_for_timeout(400)
        S = await st(pg); it = S['home']['cat']['items']
        ok(it['cat.tower.1']['slot'] == 'backL' and it['cat.shelves']['slot'] is None, 'moving the tower under the shelves stores the shelves', await pg.inner_text('.shop-msg'))
        print('errors', errs[:3]); await b.close()
asyncio.run(main())
