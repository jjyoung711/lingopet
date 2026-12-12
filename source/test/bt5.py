import asyncio, json
from playwright.async_api import async_playwright
from beat1 import page, until, LAYOUT
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx, pg, errs = await page(b, "window.__dict.cfg.enabled = false; window.__beatBpm = 240;", 320, 568)
        W = json.loads(open('/tmp/longw.json').read())
        await pg.evaluate("(w) => __beatTest(w)", W); await pg.wait_for_timeout(600); await pg.click('.bt-prac')
        await until(pg, "() => __teach.length >= 1", 20000); await pg.wait_for_timeout(200); await pg.screenshot(path='shots/bt5_teach.png')
        tc = await pg.evaluate("() => { const a = document.querySelector('.bt-tc:not(.out)'); const r = a.getBoundingClientRect(), b = a.querySelector('b'); return [Math.round(r.left), Math.round(r.right), innerWidth, b.textContent, b.scrollWidth <= a.clientWidth]; }")
        await until(pg, "() => { const h = __hl[__hl.length - 1]; return h && h.round === 'Round 5/8' && h.i === 1; }", 60000)
        lay = await pg.evaluate(LAYOUT); await pg.screenshot(path='shots/bt5_round.png')
        print(tc); print([l[:2] + [l[3], l[4]] for l in lay['labels']], lay['inside'], errs[:2])
        await b.close()
asyncio.run(main())
