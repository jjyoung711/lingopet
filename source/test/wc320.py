"""320 px: the Word Connect instruction stays on one line; the result fits."""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
from match1 import ok
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for W, H in [(320, 568), (360, 740)]:
            ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, is_mobile=True)
            await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
            await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 0, 'Bo')
            await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
            await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(300)
            await pg.click('.toc-card >> nth=0'); await pg.wait_for_timeout(500); await pg.click('.gcard:has-text("Word Connect")'); await pg.wait_for_timeout(3700)
            r = await pg.evaluate("""() => { const b = document.querySelector('.wc-ins b'), r = b.getBoundingClientRect(), hb = document.querySelector('.wc-hint').getBoundingClientRect(), rg = document.createRange(); rg.selectNodeContents(b);
              return { lines: rg.getClientRects().length, fs: parseFloat(getComputedStyle(b).fontSize), right: Math.round(rg.getBoundingClientRect().right), vw: innerWidth, hintBottom: Math.round(hb.bottom), vh: innerHeight, sx: document.documentElement.scrollWidth }; }""")
            await pg.screenshot(path=f'shots/wc_{W}.png')
            ok(r['lines'] == 1 and r['right'] <= r['vw'] - 8 and r['fs'] >= 16 and r['sx'] <= r['vw'] and r['hintBottom'] <= r['vh'] and not errs, f'{W} px: "Match identical Korean words." on one line ({r["fs"]:.0f} px type, ends at {r["right"]} of {r["vw"]}), Hint button on screen, no sideways scroll', (r, errs[:2]))
            await ctx.close()
        await b.close()
asyncio.run(main())
