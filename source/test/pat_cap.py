"""Friend pet pat: n=-2 -> 'Pet me again tomorrow.' toast"""
import asyncio, sys
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 0, 'Bo')
        await mod(pg, "S.tutorialDone = true;")
        await pg.reload(); await pg.wait_for_timeout(1200)
        await pg.evaluate("""() => { window.__calls = []; window.__patStub = async (id) => { window.__calls.push(id); return window.__patRet; }; window.__patRet = 5; }""")
        await pg.evaluate("() => window.__rank.visit({user_id: 'friend-1', nick: 'Fri', xp: 300, pet: {breed: 'maltese', name: 'Mochi'}, room: {}, back: 'fr'})")
        await pg.wait_for_timeout(2000)
        dog = pg.locator('.vs-dog:not(.vs-mine)').first
        bb = await dog.bounding_box(); cx, cy = bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2
        async def rub(n=14):
            await pg.mouse.move(cx - 25, cy); await pg.mouse.down()
            for i in range(n):
                await pg.mouse.move(cx + (25 if i % 2 == 0 else -25), cy, steps=4)
            await pg.mouse.up()
        toast = "() => [...document.querySelectorAll('.pr-msg.show')].map(e => e.textContent)"
        await rub(); await pg.wait_for_timeout(1500)
        print('after normal rub: calls', await pg.evaluate("() => window.__calls.length"), 'toast', await pg.evaluate(toast))
        await pg.wait_for_timeout(1200)
        await pg.evaluate("() => { window.__patRet = -2; }")
        await rub(); await pg.wait_for_timeout(2300)
        print('after cap rub: calls', await pg.evaluate("() => window.__calls.length"), 'toast', await pg.evaluate(toast), 'full class', await pg.evaluate("() => !!document.querySelector('.vs-patfull')"))
        await pg.screenshot(path='/tmp/pat_cap.png')
        await pg.wait_for_timeout(4500)
        await rub(); await pg.wait_for_timeout(300)
        print('rub again after 8s window? toast', await pg.evaluate(toast), 'calls', await pg.evaluate("() => window.__calls.length"))
        await rub(); await pg.wait_for_timeout(300)
        print('immediate extra rub (should not stack):', await pg.evaluate(toast))
        print('errors', [e for e in errs if 'favicon' not in e][:5]); await b.close()
asyncio.run(main())
