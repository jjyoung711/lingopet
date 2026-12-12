import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 393, 'height': 760}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 1, 'Kongi')
        await pg.screenshot(path='shots/h0_room_empty.png')
        print('furniture in room:', await pg.locator('.pr-furn .f-item[data-id], .pr-rug .f-item').count(), '| basic dish:', await pg.locator('.pr-furn .f-dish:not([data-id])').count())
        await pg.click('.pr-nav [data-k="shop"], .my-tabs button[data-k="shop"]'); await pg.wait_for_timeout(800)
        await pg.screenshot(path='shots/h1_shop_care.png', full_page=True)
        await pg.click('.sh-tabs button[data-k="furniture"]'); await pg.wait_for_timeout(500); await pg.screenshot(path='shots/h2_shop_furn.png', full_page=True)
        print('furniture cards:', await pg.eval_on_selector_all('.sh-item b', 'els => els.map(e => e.textContent)'))
        await pg.click('.sh-tabs button[data-k="decor"]'); await pg.wait_for_timeout(500)
        print('decor cards:', await pg.eval_on_selector_all('.sh-item b', 'els => els.map(e => e.textContent)'))
        await pg.click('.sh-item:has-text("Small Rug") .buy'); await pg.wait_for_timeout(600)
        print('after rug buy: coins', await pg.inner_text('#btnMe b'), '| msg:', await pg.inner_text('.shop-msg'))
        await pg.screenshot(path='shots/h3_shop_decor.png', full_page=True)
        await pg.click('.shop-msg .go-room'); await pg.wait_for_timeout(1500)
        print('rug in room:', await pg.locator('.pr-rug .f-item[data-id="dog.rug"]').count())
        await pg.screenshot(path='shots/h4_room_rug.png')
        print('errors', errs[:3]); await b.close()
asyncio.run(main())
