"""Nap on the bed: every species walks to its bed and sleeps on it (bed in the back row or on the floor)."""
import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt
U = 'http://127.0.0.1:8766/'
PETS = [('dog', 3), ('dog', 0), ('cat', 0), ('rabbit', 0), ('hamster', 0), ('other', 0), ('other', 1)] if '--all' in sys.argv else [('dog', 3), ('cat', 0), ('hamster', 0)]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for sp, nth in PETS:
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True, is_mobile=True)
            pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2200); await adopt(pg, sp, nth)
            if await pg.evaluate("() => document.querySelector('#app').dataset.screen") != 'room': await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1500)
            r = await pg.evaluate("() => window.__furnTry('bed')"); await pg.wait_for_timeout(900)
            if '--entry' in sys.argv:      # nap that starts the moment the room opens (the case in the screenshot)
                await pg.evaluate("() => document.getElementById('btnWork').click()"); await pg.wait_for_timeout(900)
                await pg.evaluate("() => { window.__r0 = Math.random; Math.random = () => 0.01; }")
                await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(400)
                await pg.evaluate("() => { Math.random = window.__r0; }"); await pg.wait_for_timeout(6000)
            else:
                await pg.evaluate("() => window.__petNap(true)"); await pg.wait_for_timeout(5500)
            st = await pg.evaluate("""() => { const d = document.querySelector('.rm-dog'), bd = [...document.querySelectorAll('.f-item[data-id]')].find(e => /\\.bed\\./.test(e.dataset.id) || /bed/.test(e.dataset.id));
              const R = (e) => { if (!e) return null; const q = e.getBoundingClientRect(); return [Math.round(q.left), Math.round(q.top), Math.round(q.width), Math.round(q.height)]; };
              return { onBed: window.__onBed, nap: window.__nap, sleepFrame: window.__sleepFrame, dog: R(d), bed: R(bd), bedId: bd && bd.dataset.id, slot: bd && bd.dataset.slot }; }""")
            print(sp, nth, r, st, errs[:1])
            await pg.screenshot(path=f'/home/claude/hub/test/shots/bed_{sp}{nth}.png'); await ctx.close()
        await b.close()
asyncio.run(main())
