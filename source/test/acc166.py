"""166: re-found head line — the shop's Trying-on picture for every breed with each headband, the gat and a hair clip (real app rendering)."""
import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt
U = 'http://127.0.0.1:8766/index.html'
ITEMS = sys.argv[1].split(',') if len(sys.argv) > 1 else ['band-polka', 'band-flower', 'band-sprout', 'band-ribbon', 'kr-gat', 'hat-fedora', 'clip-daisy']
BREEDS = [('dog', i) for i in range(8)] + [('cat', i) for i in range(4)] + [('hamster', i) for i in range(2)] + [('rabbit', i) for i in range(2)] + [('other', i) for i in range(2)]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        sel = sys.argv[2].split(',') if len(sys.argv) > 2 else None
        for sp, nth in BREEDS:
            if sel and f'{sp}{nth}' not in sel: continue
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
            pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            await pg.goto(U); await pg.wait_for_timeout(2000); await adopt(pg, sp, nth); await pg.wait_for_timeout(600)
            br = await pg.evaluate("() => JSON.parse(localStorage.getItem('korean-study-guest-v1')).dog.breed")
            await pg.click('.pr-nav button[data-k="shop"]'); await pg.wait_for_timeout(900)
            await pg.click('.sh-tabs button[data-k="wear"]'); await pg.wait_for_timeout(700)
            for iid in ITEMS:
                c = pg.locator(f'.wr-card[data-id="{iid}"] .wr-pic')
                if not await c.count(): continue
                await c.click(); await pg.wait_for_timeout(450)
                await pg.locator('.wr-fig').screenshot(path=f'/home/claude/hub/test/shots/acc166_{br}_{iid}.png')
            print(sp, nth, br, errs[:1]); await ctx.close()
        await b.close()
asyncio.run(main())
