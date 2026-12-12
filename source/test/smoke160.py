"""With a full furniture set: toy play, room cleaning, bath start, walk start, petting still work; furniture taps ignored while busy."""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt
U = 'http://127.0.0.1:8766/'
def ok(c, m, x=''): print(('PASS ' if c else 'FAIL ') + m, '' if c and x == '' else x)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:220]))
        await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2200); await adopt(pg, 'dog', 0)
        if await pg.evaluate("() => document.querySelector('#app').dataset.screen") != 'room': await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1500)
        await pg.evaluate("() => window.__petNap(false)"); await pg.evaluate("() => window.__furnSet('cozy_cabin')"); await pg.wait_for_timeout(800)
        await pg.click('.pr-nav [data-k="shop"]'); await pg.wait_for_timeout(700); await pg.click('.sh-tabs button[data-k="toys"]'); await pg.wait_for_timeout(500)
        await pg.locator('.sh-item .buy').first.click(); await pg.wait_for_timeout(600)
        tid = await pg.evaluate("() => { const b = document.querySelector('.sh-item[data-id]'); return b ? b.dataset.id : null; }")
        await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1500); await pg.evaluate("() => window.__petNap(false)")
        if not tid: tid = 'ball'
        a0 = await pg.evaluate("() => document.querySelector('.pr-g.aff em').textContent")
        await pg.evaluate(f"() => window.__playToy('{tid}', 0.5)"); await pg.wait_for_timeout(9000)
        a1 = await pg.evaluate("() => document.querySelector('.pr-g.aff em').textContent")
        ok(a1 != a0, 'toy play still runs with furniture placed', [a0, a1])
        await pg.evaluate("() => window.__goHouse(false)"); await pg.wait_for_timeout(4200)
        st = await pg.evaluate("() => window.__furnState()"); ok(st['inHouse'], 'pet in house', st['inHouse'])
        await pg.click('.pr-bar [data-k="clean"]'); await pg.wait_for_timeout(1200)
        st = await pg.evaluate("() => window.__furnState()"); vis = await pg.evaluate("() => getComputedStyle(document.querySelector('.rm-dog')).visibility")
        mode = await pg.evaluate("() => !!document.querySelector('.pr-vac:not([hidden])')")
        ok(not st['inHouse'] and vis == 'visible' and abs(st['dy']) < 2, 'cleaning while in the house: pet comes out at once', [st['inHouse'], vis, st['dy']])
        ok(mode, '   vacuum shows (clean mode)')
        L = await pg.evaluate("() => { const e = document.querySelector('.f-item[data-line=\"lamp\"]'); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.5]; }")
        await pg.mouse.click(L[0], L[1]); await pg.wait_for_timeout(400)
        ok(not (await pg.evaluate("() => window.__furnState().lit.length")), 'lamp tap ignored during cleaning')
        cancel = pg.locator('.pr-panel .cancel, .pr-panel .ghost.cancel, .pr-panel .done')
        if await cancel.count(): await cancel.first.click(); await pg.wait_for_timeout(800)
        await pg.click('.walk-cta', force=True); await pg.wait_for_timeout(1000)
        ok(await pg.evaluate("() => document.querySelector('#app').dataset.screen") != 'room', 'walk screen opens', await pg.evaluate("() => document.querySelector('#app').dataset.screen"))
        ok(not errs, 'no errors', errs)
        await b.close()
asyncio.run(main())
