"""probe: new word pictures on every screen type (vocabulary + Hangul). Screenshots in shots/wa0_*.png"""
import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt
from fakevoice import FAKE
U = 'http://127.0.0.1:8766/index.html'
WA = "() => { const all = [...document.querySelectorAll('svg.wa image')]; const host = document.querySelector('.hg-host'); const sh = host && host.shadowRoot ? [...host.shadowRoot.querySelectorAll('svg.wa image')] : []; return [all.length, sh.length]; }"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE)
        pg = await ctx.new_page(); errs = []; bad = []
        pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        pg.on('response', lambda r: bad.append((r.status, r.url)) if 'wordart' in r.url and r.status >= 400 else None)
        await pg.goto(U); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 1, 'Bo')
        print('replaced', await pg.evaluate("() => window.__wordArt"))
        shots = []
        async def shot(name):
            await pg.wait_for_timeout(700); await pg.screenshot(path=f'shots/wa0_{name}.png'); shots.append(name); print(name, await pg.evaluate(WA))
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(500); await shot('home')
        await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(500); await shot('toc')
        await pg.click('.toc-card >> nth=1'); await pg.wait_for_timeout(500); await shot('unit')
        await pg.click('.sw-mode, .modes .mode'); await pg.wait_for_timeout(900); await shot('swipe')
        await pg.click('#btnBack'); await pg.wait_for_timeout(500)
        for g in ['merge', 'syllable', 'build', 'connect', 'rain']:
            await pg.click(f'.gcard[data-game="{g}"]'); await pg.wait_for_timeout(1500); await shot('v_' + g)
            await pg.click('#btnBack'); await pg.wait_for_timeout(600)
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
        await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1200)
        hg = pg.locator('.hg-host')
        await hg.evaluate("(h) => h.shadowRoot.querySelectorAll('.card.unit:not(.u-intro):not(.rv-card)')[1].click()"); await pg.wait_for_timeout(700); await shot('h_unit')
        acts = await hg.evaluate("(h) => [...h.shadowRoot.querySelectorAll('[data-act], [data-game]')].map(e => (e.dataset.act || e.dataset.game))")
        print('acts', acts)
        for a in acts:
            if a in ('beat',): continue
            await hg.evaluate("(h, a) => { const e = h.shadowRoot.querySelector('[data-act=\"' + a + '\"], [data-game=\"' + a + '\"]'); e && e.click(); }", a); await pg.wait_for_timeout(1500); await shot('h_' + a)
            await pg.click('#btnBack'); await pg.wait_for_timeout(700)
            if await pg.evaluate("() => document.querySelector('#app').dataset.screen") != 'hangul':
                await pg.click('#btnBack'); await pg.wait_for_timeout(700)
        print('errors', errs[:3], 'bad', bad[:3])
        await b.close()
asyncio.run(main())
