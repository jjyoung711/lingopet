import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt
from fakevoice import FAKE
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:400]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600)
        await adopt(pg, 'dog', 0, 'Bo'); await pg.wait_for_timeout(400)
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(500)
        await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(300)
        await pg.click('.toc-card >> nth=0'); await pg.wait_for_timeout(700)
        await pg.screenshot(path='shots/bw_modes.png')
        print('cards', await pg.evaluate("() => [...document.querySelectorAll('.gcard')].map(c => c.innerText.replace(/\\n/g, ' / '))"), 'unit-words', await pg.locator('.unit-words').count())
        await pg.click('.gcard[data-game="build"]'); await pg.wait_for_timeout(1800)
        await pg.screenshot(path='shots/bw_game.png')
        print('errs', errs[:3]); print('view', (await pg.inner_text('#view'))[:200].replace('\n', ' | '), await pg.evaluate("() => document.querySelector('#app').dataset.screen"))
        print('game', await pg.evaluate("() => ({ title: document.querySelector('#titleText').textContent, en: document.querySelector('.bw-en').textContent, how: document.querySelector('.sd-how').textContent, slots: document.querySelectorAll('.sy-slot').length, tiles: [...document.querySelectorAll('.sd-tile')].map(t => t.dataset.ch), round: window.__round && [__round.game, __round.total, __round.deck[0]] })"))
        print('tts', await pg.evaluate("() => JSON.stringify(__tts)"))
        print('errs', errs[:4]); await b.close()
asyncio.run(main())
