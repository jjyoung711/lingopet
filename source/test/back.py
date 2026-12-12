"""Back: header back and the phone/browser back. Panels close first; My Page returns to where you were; Home exits."""
import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt, INIT
from expr import SET, K
FRAME = len(sys.argv) > 1 and sys.argv[1] == 'frame'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 393, 'height': 685}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); top = await ctx.new_page(); errs = []; top.on('pageerror', lambda e: errs.append(str(e)))
        if FRAME:   # like the artifact viewer: the app runs inside a sandboxed iframe
            await top.goto('http://127.0.0.1:8766/blank.html')
            await top.set_content('<body style="margin:0"><iframe id="f" sandbox="allow-scripts allow-same-origin allow-forms" src="http://127.0.0.1:8766/index.html" style="border:0;width:100vw;height:100vh"></iframe></body>')
            await top.wait_for_timeout(1500); pg = top.frames[1]
        else:
            await top.goto('http://127.0.0.1:8766/blank.html'); await top.goto('http://127.0.0.1:8766/index.html'); await top.wait_for_timeout(900); pg = top
        scr = lambda: pg.evaluate("() => document.getElementById('app').dataset.screen + ' / ' + document.getElementById('titleText').textContent")
        async def tap(sel, w=700): await pg.click(sel, force=True); await top.wait_for_timeout(w)
        async def hw(w=800):   # phone back key
            await top.evaluate('() => history.back()'); await top.wait_for_timeout(w)
        await top.mouse.click(5, 300); await top.wait_for_timeout(300)
        await adopt(pg, 'dog', 3, 'Kongi')
        await pg.evaluate(SET, [K, {'dog': {'food': 94, 'water': 100, 'petClean': 90, 'roomClean': 70, 'aff': 94}}])
        if not FRAME: await top.reload()
        else: await pg.evaluate('() => location.reload()')
        await top.wait_for_timeout(1500)
        if FRAME: pg = top.frames[1]
        await tap('#btnMenu', 300); await tap('.mm-row[data-k="home"]')
        await tap('.hub-card.vocab', 500); await tap('.hub-card.book', 500); await tap('.toc-card >> nth=0', 700)
        unit = await scr(); print('in vocab unit:', unit)
        await tap('#btnMe', 1600); print('opened My Page from unit:', await scr())
        await tap('.pr-bar [data-k="clean"]', 600); print('cleaning mode on:', await pg.evaluate("() => !document.querySelector('.pr-panel').hidden"))
        await tap('#btnBack', 600); print('header back in cleaning → still room?', await scr(), '| panel closed:', await pg.evaluate("() => document.querySelector('.pr-panel').hidden"))
        await tap('.pr-bar [data-k="clean"]', 600)
        await hw(); print('phone back in cleaning → still room?', await scr(), '| panel closed:', await pg.evaluate("() => document.querySelector('.pr-panel').hidden"))
        await top.mouse.click(5, 120); await top.wait_for_timeout(200)
        await hw(); print('phone back in My Pet →', await scr(), '(expected the unit:', unit + ')')
        await tap('.mode:not(.sw-mode) >> nth=1', 1200); print('game:', await scr())
        await hw(); print('phone back in game →', await scr())
        await hw(); print('phone back again (no tap) →', await scr())
        await top.mouse.click(5, 120); await top.wait_for_timeout(200)
        await hw(); print('phone back →', await scr())
        # Hangul: open a unit's activity list, go to My Page, come back to the same Hangul screen
        await tap('#btnMenu', 300); await tap('.mm-row[data-k="home"]')
        await tap('.hub-card.hangul', 1200)
        host = pg.locator('.hg-host') if await pg.locator('.hg-host').count() else None
        await pg.locator('.card.unit:not(.u-intro) >> nth=1').click(); await top.wait_for_timeout(700)
        print('hangul unit:', await scr())
        await tap('#btnMe', 1500); print('My Page:', await scr())
        await tap('#btnBack', 1200); print('back → ', await scr(), '| hangul activities shown:', await pg.locator('.act-list').count())
        await top.mouse.click(5, 120); await top.wait_for_timeout(200)
        await hw(); print('phone back in Hangul unit →', await scr())
        await hw(); print('phone back again →', await scr())
        await top.mouse.click(5, 120); await top.wait_for_timeout(200)
        await hw(1200); print('phone back at Home → page left?', top.url[-30:], '| errors', errs[:3])
        await b.close()
asyncio.run(main())
