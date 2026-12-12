import asyncio
from playwright.async_api import async_playwright
from coins import INIT
URL = 'http://127.0.0.1:8766/index.html'; OUT = '/home/claude/hub/test/shots/'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1200)
        host = pg.locator('.hg-host')
        await host.locator('.intro-card').click(); await pg.wait_for_timeout(900)
        await pg.screenshot(path=OUT + '50_intro.png')
        await host.locator('button, .card').filter(has_text='The Story of Hangeul').first.click(); await pg.wait_for_timeout(2500)
        await pg.screenshot(path=OUT + '51_intro_play.png')
        await pg.click('#btnBack'); await pg.wait_for_timeout(500); await pg.click('#btnBack'); await pg.wait_for_timeout(600)
        await host.locator('.card.unit:not(.u-intro) >> nth=1').click(); await pg.wait_for_timeout(600)
        await host.locator('.act-list > * >> nth=1').click(); await pg.wait_for_timeout(1800)
        await pg.screenshot(path=OUT + '52_write.png')
        await pg.click('#btnBack'); await pg.wait_for_timeout(600)
        await host.locator('.act-list > * >> nth=5').click(); await pg.wait_for_timeout(1800)
        # drag the first tile onto the first block (may be wrong → −1; either way the drag must work)
        t = host.locator('.bw-tile').first; s = host.locator('.bw-slot').first
        tb = await t.bounding_box(); sb = await s.bounding_box()
        await pg.mouse.move(tb['x'] + tb['width'] / 2, tb['y'] + tb['height'] / 2); await pg.mouse.down()
        await pg.mouse.move(sb['x'] + sb['width'] / 2, sb['y'] + sb['height'] / 2, steps=10); await pg.mouse.up(); await pg.wait_for_timeout(800)
        print('build: tiles left', await host.locator('.bw-tile:not(.gone)').count(), '| slot parts:', await host.locator('.bw-slot .cur').first.inner_text(), '| coin msg:', await pg.locator('.coin-msg.show').count())
        await pg.screenshot(path=OUT + '53_build.png')
        print('errors:', errs[:5])
        await b.close()
asyncio.run(main())
