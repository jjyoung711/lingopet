import asyncio
from playwright.async_api import async_playwright
from coins import adopt
from match2 import FAKE, open_unit
from match1 import CARDS, U
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE); pg = await ctx.new_page(); await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(900); await pg.mouse.click(5, 300); await adopt(pg, 'dog', 1, 'Bo')
        await open_unit(pg, 4)   # 3-1 (23 words)
        await pg.screenshot(path='shots/s1_start.png')
        C = await pg.evaluate(CARDS); en2ko = {e: k for k, e in U['3-1']}
        el = lambda k: pg.locator(f'.wm-card[data-k="{k}"]')
        ko = [c for c in C if c['side'] == 'ko']
        # a pair far apart for an L line
        best = max(((k, next(e for e in C if e['side'] == 'en' and en2ko[e['text']] == k['text'])) for k in ko), key=lambda ke: abs(ke[0]['r'][0] - ke[1]['r'][0]) + abs(ke[0]['r'][1] - ke[1]['r'][1]))
        await el(best[0]['k']).click(); await pg.wait_for_timeout(300); await el(best[1]["k"]).click(); await pg.wait_for_timeout(560)
        await pg.screenshot(path='shots/s2_line.png')
        await pg.wait_for_timeout(2200)
        k2 = next(c for c in ko if c['k'] != best[0]['k']); w2 = next(e for e in C if e['side'] == 'en' and en2ko[e['text']] != k2['text'] and e['k'] != best[1]['k'])
        await el(k2['k']).click(); await pg.wait_for_timeout(200); await el(w2['k']).click(); await pg.wait_for_timeout(1380)
        await pg.screenshot(path='shots/s3_wrong.png')
        await pg.wait_for_timeout(1500)
        await pg.click('#btnBack'); await pg.wait_for_timeout(500); await pg.screenshot(path='shots/s0_modes.png')
        await b.close()
asyncio.run(main())
