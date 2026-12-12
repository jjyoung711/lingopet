"""Pet room with the new rules: care fills to 100, a finished cleaning cycle → 100, sleeping sign, active-time control."""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, bal, INIT
from match1 import ok
from furn1 import state
U = 'http://127.0.0.1:8766/'
G = "() => [...document.querySelectorAll('.pr-gauges .pr-g')].map(e => parseInt(e.innerText))"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2600)
        await adopt(pg, 'dog', 1, 'Yuni')
        if await pg.locator('.pr-tut .ok').count() and await pg.locator('.pr-tut').is_visible():
            tut = (await pg.inner_text('.pr-tut')).replace('\n', ' '); await pg.click('.pr-tut .ok')
        else: tut = ''
        g0 = await pg.evaluate(G); mood = await pg.get_attribute('.pr-state', 'aria-label')
        ok(g0 == [50, 50, 50, 50] and mood == 'Good' and '12.5' in tut and '100' in tut, '1. new pet: 50 % each, mood Good (50 is the normal range now); the first-time card shows ▼12.5 / 1h and ▲100', (g0, mood, tut))
        # make sure it is "daytime" for the pet: move the active time so that now is inside
        asleep = await pg.locator('.pr-sleep').is_visible()
        await pg.click('.pr-clock'); await pg.wait_for_timeout(300)
        pop0 = (await pg.inner_text('.pr-ckp')).replace('\n', ' | ')
        n = 0
        while await pg.locator('.pr-sleep').is_visible() and n < 24: await pg.click('.ck-b[data-d="1"]'); await pg.wait_for_timeout(120); n += 1
        ok('Active time' in pop0 and '–' in pop0, '2. clock button opens "Active time HH:00 – HH:00" with − / +', pop0)
        await pg.mouse.click(120, 500); await pg.wait_for_timeout(300)
        # feed → 100, water → 100
        await pg.click('.pr-bar [data-k="food"]', force=True); await pg.wait_for_timeout(8200)
        g1 = await pg.evaluate(G)
        await pg.click('.pr-bar [data-k="water"]', force=True); await pg.wait_for_timeout(8200)
        g2 = await pg.evaluate(G)
        ok(g1[0] in (100, 99) and g2[1] in (100, 99), '3. feeding → Food 100, water → Water 100', (g1, g2))
        await pg.click('.pr-bar [data-k="food"]', force=True); await pg.wait_for_timeout(900)
        msg = await pg.inner_text('.pr-msg'); S = await state(pg)
        ok('full' in msg.lower() and S['inv']['food'] == 2, '   already full → nothing used', (msg, S['inv']))
        # cleaning: stop in the middle → no recovery; a whole cycle → 100
        await pg.click('.pr-bar [data-k="clean"]', force=True); await pg.wait_for_timeout(1800)
        await pg.click('#btnBack'); await pg.wait_for_timeout(500)
        g3 = await pg.evaluate(G); scr = await pg.evaluate("() => document.querySelector('#app').dataset.screen"); S = await state(pg); d = S['dog']; piles = round((d['roomClean'] - 50) / 5)
        ok(scr == 'room' and g3[2] < 75 and abs(d['petClean'] - 50) < 1 and 0 <= piles <= 6 and abs(d['roomClean'] - (50 + 5 * piles)) < 1 and abs(g3[2] - (50 + 2.5 * piles)) <= 1,
           '4. cleaning stopped in the middle → not counted as a finished cleaning: only the dust already vacuumed counts for the room (+5 each), the pet part is untouched', (g3, piles, round(d['roomClean'], 1)))
        await pg.click('.pr-bar [data-k="clean"]', force=True)
        for k in range(40):
            await pg.wait_for_timeout(700)
            if (await pg.evaluate(G))[2] >= 74 and not await pg.locator('.pr-dustl > *').count(): break
        await pg.wait_for_timeout(900)
        g4 = await pg.evaluate(G); dust = await pg.locator('.pr-dustl > *').count()
        await pg.screenshot(path='shots/p2_clean.png')
        ok(g4[2] in (75, 74) and dust == 0, '   whole cycle (vacuum → duster) finished → room 100, no dust left; the pet was not bathed (50) → Cleanliness 75', (g4, dust))
        # petting adds a little; no premium toy yet
        S = await state(pg); d = S['dog']
        ok(abs(d['petClean'] - 50) < 1.5 and abs(d['roomClean'] - 100) < 1 and abs(d['food'] - 100) < 1.5, '   saved values match the gauges', [round(d[k], 1) for k in ('food', 'water', 'petClean', 'roomClean', 'aff')])
        # sleeping: move the active time until the pet sleeps
        await pg.click('.pr-clock'); await pg.wait_for_timeout(300); n = 0
        while not await pg.locator('.pr-sleep').is_visible() and n < 24: await pg.click('.ck-b[data-d="1"]'); await pg.wait_for_timeout(150); n += 1
        sl = await pg.inner_text('.pr-sleep'); night = await pg.evaluate("() => document.querySelector('.pr-clock').classList.contains('night')")
        ga = await pg.evaluate(G); await pg.wait_for_timeout(2500); gb = await pg.evaluate(G)
        await pg.screenshot(path='shots/p2_sleep.png')
        S = await state(pg)
        ok(sl.startswith('Sleeping until ') and night and ga == gb and 0 <= S['clock']['start'] <= 23 and S['dog']['start'] == S['clock']['start'], '5. outside the active time: "Sleeping until HH:00", moon button, gauges stay; start time saved for the user', (sl, S['clock']))
        await pg.reload(); await pg.wait_for_timeout(2400); await pg.click('#btnPet'); await pg.wait_for_timeout(1500)
        ok(await pg.locator('.pr-sleep').is_visible() and await pg.evaluate(G) == gb, '   after reload: still sleeping, same gauges', await pg.evaluate(G))
        ok(not errs, 'no errors', errs)
        await b.close()
asyncio.run(main())
