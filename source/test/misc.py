import asyncio
from playwright.async_api import async_playwright
from coins import adopt, bal, INIT
URL = 'http://127.0.0.1:8766/index.html'; OUT = '/home/claude/hub/test/shots/'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await adopt(pg, 'hamster', 0, 'Peanut')
        # shop: ball costs 24, we have 20
        await pg.click('.pr-nav [data-k="shop"], .my-tabs button[data-k="shop"]'); await pg.wait_for_timeout(700)
        print('shop items:', [x.split('\n')[0] for x in await pg.locator('.sh-item b').all_inner_texts()])
        await pg.click('.sh-tabs button[data-k="toys"]'); await pg.wait_for_timeout(300)
        await pg.locator('.sh-item', has_text='Ball').locator('.buy').click(); await pg.wait_for_timeout(200)
        print('buy ball with 20:', await pg.inner_text('.shop-msg'), '| shake:', await pg.locator('.sh-item', has_text='Ball').locator('.buy.nope').count(), '| coins', await bal(pg))
        await pg.click('.sh-tabs button[data-k="care"]'); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT + '40_shop_short.png', full_page=True)
        for i in range(20):
            await pg.locator('.sh-item', has_text='Water').locator('.buy').click(); await pg.wait_for_timeout(470)
        print('bought water x20 → coins', await bal(pg))
        await pg.locator('.sh-item', has_text='Water').locator('.buy').click(); await pg.wait_for_timeout(200)
        print('buy at 0:', await pg.inner_text('.shop-msg'))
        # Hangul Total Review → Word Rain: type a falling word
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(500)
        await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1200)
        host = pg.locator('.hg-host')
        await host.locator('.rv-card').click(); await pg.wait_for_timeout(800)
        await host.locator('text=Word Rain').first.click(); await pg.wait_for_timeout(900)
        await host.locator('.rn-over.start .cta').click(); await pg.wait_for_timeout(5200)
        words = await host.locator('.rn-word:not(.landed):not(.hit) .ko').all_inner_texts()
        print('falling:', words[:3])
        b0 = await bal(pg)
        if words:
            inp = host.locator('.rn-input input'); await inp.click(); await inp.fill(words[0]); await inp.press('Enter'); await pg.wait_for_timeout(600)
        print('typed', words[:1], 'coins', b0, '->', await bal(pg), '| words cleared:', await pg.inner_text('#subbar') if await pg.locator('#subbar').count() else '')
        await pg.screenshot(path=OUT + '41_hg_rain.png')
        # leave → vocab swipe works and no Hangul sound keeps going
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(500)
        await pg.click('.hub-card.vocab'); await pg.click('.hub-card.book'); await pg.wait_for_timeout(500); await pg.click('.toc-card >> nth=1'); await pg.wait_for_timeout(600)
        await pg.click('.sw-mode'); await pg.wait_for_timeout(800); await pg.click('.sw-go'); await pg.wait_for_timeout(600)
        await pg.mouse.move(195, 600); await pg.mouse.down(); await pg.mouse.move(195, 300, steps=8); await pg.mouse.up(); await pg.wait_for_timeout(700)
        print('swipe position:', await pg.inner_text('.sw-pos'), '| errors:', errs[:4])
        await b.close()
asyncio.run(main())
