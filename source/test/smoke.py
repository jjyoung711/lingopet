import asyncio, sys
from playwright.async_api import async_playwright
URL = 'http://127.0.0.1:8766/index.html'; OUT = '/home/claude/hub/test/shots/'
INIT = "Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true });"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
        pg.on('console', lambda m: errs.append('CONSOLE ' + m.text) if m.type == 'error' else None)
        await pg.goto(URL); await pg.wait_for_timeout(1500)
        await pg.screenshot(path=OUT + '01_home.png')
        await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path=OUT + '02_hangul_units.png')
        print('title:', await pg.inner_text('#titleText'), '| back visible:', await pg.is_visible('#btnBack'))
        # open the first unit and its Letter Game
        host = pg.locator('.hg-host')
        await host.locator('.card.unit:not(.u-intro) >> nth=0').click(); await pg.wait_for_timeout(900)
        await pg.screenshot(path=OUT + '03_hangul_acts.png')
        acts = await host.locator('.act-list .card, .act-list button').all_inner_texts()
        print('activities:', [a.split('\n')[0] for a in acts][:8])
        await pg.click('#btnBack'); await pg.wait_for_timeout(700)
        await pg.click('#btnBack'); await pg.wait_for_timeout(700)
        print('after 2x back screen =', await pg.get_attribute('#app', 'data-screen'))
        await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(800)
        await pg.screenshot(path=OUT + '04_books.png')
        await pg.click('.hub-card.book'); await pg.wait_for_timeout(800)
        await pg.screenshot(path=OUT + '05_snu_units.png')
        await pg.click('.toc-card >> nth=0'); await pg.wait_for_timeout(800)
        await pg.screenshot(path=OUT + '06_modes.png', full_page=True)
        await pg.click('#btnMenu'); await pg.wait_for_timeout(500)
        await pg.screenshot(path=OUT + '07_menu.png')
        print('errors:', errs[:10])
        await b.close()
asyncio.run(main())
