import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt, bal, INIT
URL = 'http://127.0.0.1:8766/index.html'; OUT = '/home/claude/hub/test/shots/'
CUR = """() => { const s = JSON.parse(localStorage.getItem('korean-study-guest-v1')); const ss = s.srs && s.srs.sessions['1-1']; if (!ss) return null; const ks = Object.keys(ss.open).map(Number); if (!ks.length) return null; return ss.open[Math.max(...ks)].id; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 1, 'Max')
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(500)
        await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(500); await pg.click('.hub-card.book'); await pg.wait_for_timeout(500)
        await pg.click('.toc-card >> nth=0'); await pg.wait_for_timeout(600)
        await pg.click('.mode:not(.sw-mode) >> nth=1'); await pg.wait_for_timeout(1500)
        print('screen', await pg.get_attribute('#app', 'data-screen'), '| timer bars', await pg.locator('#subbar .q-timer').count())
        await pg.screenshot(path=OUT + '30_syl_timer.png')
        b0 = await bal(pg); await pg.wait_for_timeout(21000)
        print('after 21 s:', b0, '->', await bal(pg), '|', await pg.inner_text('.coin-msg'))
        async def solve():
            cid = await pg.evaluate(CUR); ko = cid.split(':', 1)[1]
            for ch in ko:
                if ch.strip() == '': continue
                t = pg.locator('.sy-field button:not(.used)', has_text=ch).first
                await t.click(); await pg.wait_for_timeout(420)
            return ko
        ko = await solve(); await pg.wait_for_timeout(3500)
        print('solved the slow one (' + ko + ') →', await bal(pg), '(no +1 after too slow)')
        await pg.wait_for_timeout(800)
        b1 = await bal(pg); ko = await solve(); await pg.wait_for_timeout(500)
        print('quick right answer (' + ko + '):', b1, '->', await bal(pg))
        await pg.wait_for_timeout(3500)
        # wrong first, then right: −1 only once
        b2 = await bal(pg); cid = await pg.evaluate(CUR); ko = cid.split(':', 1)[1]
        wrong = [t for t in await pg.locator('.sy-field button:not(.used)').all_inner_texts() if t not in ko][:1]
        rest = [c for c in ko if c.strip()][:len([c for c in ko if c.strip()]) - 1]
        for ch in wrong + rest:
            await pg.locator('.sy-field button:not(.used)', has_text=ch).first.click(); await pg.wait_for_timeout(420)
        await pg.wait_for_timeout(2500)
        await solve(); await pg.wait_for_timeout(600)
        print('wrong then right (' + ko + '):', b2, '->', await bal(pg))
        G = await pg.evaluate("() => JSON.parse(localStorage.getItem('korean-study-guest-v1')).games")
        print('games:', G, '| errors:', errs[:3])
        await b.close()
asyncio.run(main())
