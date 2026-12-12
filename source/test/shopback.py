"""Pet shop Back (stage 22): Back in the pet shop goes to My Pet (the room), Back in the room goes to where you came from (Home).
   Same with the phone's back gesture.   python3 shopback.py"""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
from match1 import ok
U = 'http://127.0.0.1:8766/index.html'
SCR = "() => document.querySelector('#app').dataset.screen"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(U); await pg.wait_for_timeout(2600); await adopt(pg, 'cat', 0, 'Bo')
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(600)
        seq = [await pg.evaluate(SCR)]
        await pg.click('#btnPet'); await pg.wait_for_timeout(1500); seq.append(await pg.evaluate(SCR))
        await pg.click('.pr-nav [data-k="shop"]'); await pg.wait_for_timeout(900); seq.append(await pg.evaluate(SCR))
        await pg.click('.sh-tabs [data-k="furniture"]'); await pg.wait_for_timeout(400)
        await pg.click('#btnBack'); await pg.wait_for_timeout(1500); seq.append(await pg.evaluate(SCR))
        await pg.click('#btnBack'); await pg.wait_for_timeout(900); seq.append(await pg.evaluate(SCR))
        ok(seq == ['hub', 'room', 'shop', 'room', 'hub'], 'header Back: Home → My Pet → Pet Shop → Back = My Pet → Back = Home', seq)
        # phone back gesture
        await pg.click('#btnPet'); await pg.wait_for_timeout(1500); await pg.click('.pr-nav [data-k="shop"]'); await pg.wait_for_timeout(900)
        await pg.mouse.click(200, 300); await pg.wait_for_timeout(200)
        await pg.evaluate("() => history.back()"); await pg.wait_for_timeout(1500); a = await pg.evaluate(SCR)
        await pg.mouse.click(200, 300); await pg.wait_for_timeout(200)
        await pg.evaluate("() => history.back()"); await pg.wait_for_timeout(1000); c = await pg.evaluate(SCR)
        ok([a, c] == ['room', 'hub'], 'phone back: Pet Shop → My Pet → Home', [a, c])
        ok(not errs, 'no page errors', errs[:2])
        await b.close()
asyncio.run(main())
