import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt
from fakevoice import FAKE
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE); pg = await ctx.new_page()
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 0, 'Bo')
        for k in range(7):
            await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
            await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(250); await pg.click('.hub-card.book'); await pg.wait_for_timeout(250); await pg.click('.toc-card >> nth=4'); await pg.wait_for_timeout(400); await pg.click('.gcard[data-game="connect"]'); await pg.wait_for_timeout(1500)
            await pg.wait_for_function("() => document.querySelector('.wc') && !document.querySelector('.wc.peeking') && !document.querySelector('.wc.shuffling')"); await pg.wait_for_timeout(600)
            await pg.evaluate("() => { __tts.length = 0; __voiceLog.length = 0; }")
            cs = await pg.evaluate("() => [...document.querySelectorAll('.wc-card')].map(e => [+e.dataset.cell, e.dataset.w])"); a = cs[0]; bb = next(c for c in cs if c[1] != a[1])
            await pg.evaluate(f"() => {{ document.querySelector('.wc-card[data-cell=\"{a[0]}\"]').click(); document.querySelector('.wc-card[data-cell=\"{bb[0]}\"]').click(); }}")
            await pg.wait_for_timeout(1800)
            L = await pg.evaluate("() => __voiceLog.map(e => e.ev + ':' + e.text + ':' + (e.key || '').split(':').pop())"); T = await pg.evaluate("() => __tts.map(r => r.text)")
            print(k, a[1], bb[1], '| tts', T, '| log', L)
        await b.close()
asyncio.run(main())
