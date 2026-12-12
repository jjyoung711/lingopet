"""Full-screen room: one-tap auto clean (vacuum → duster) and the dog's Scrub → Rinse → Dry bath."""
import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt
from match1 import ok
from furn1 import state, put
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:400]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 3, 'Yuni')
        if await pg.locator('.pr-tut .ok').count(): await pg.click('.pr-tut .ok')
        S = await state(pg); S['dog']['roomClean'] = 40; S['dog']['petClean'] = 40; S['dog']['at'] = await pg.evaluate('Date.now()'); S['dog']['dust'] = []
        S['home']['dog']['items'] = {'dog.house.2': {'sp': 'dog', 'slot': 'backL', 'at': 1}, 'dog.bed.3': {'sp': 'dog', 'slot': 'backR', 'at': 2}}
        await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600); await pg.click('#btnMe'); await pg.wait_for_timeout(3200)
        await pg.evaluate('window.__sfx = []')
        lay = await pg.evaluate("""() => { const r = (s) => { const b = document.querySelector(s).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }; return { room: r('.pr-room'), hud: r('.pr-gauges'), dog: r('.rm-dog'), bar: r('.pr-bar'), nav: r('.pr-nav'), sh: document.scrollingElement.scrollHeight, vh: innerHeight, em: [...document.querySelectorAll('.pr-g em')].map(e => e.textContent), tr: [...document.querySelectorAll('.pr-g .tr')].map(e => e.getBoundingClientRect().height) }; }""")
        d = lay['dog']; cy = (d[1] + d[3]) / 2 / lay['vh']
        ok(lay['room'] == [0, 0, 390, 844] and lay['sh'] == lay['vh'], '1. room fills the whole screen, no page scroll', lay['room'])
        ok(d[1] > lay['hud'][3] + 20 and d[3] < lay['bar'][1] and d[2] < lay['nav'][0] + 60 and 0.52 < cy < 0.7, '   pet a little below the centre, clear of gauges and the tool bar', (round(cy, 2), d))
        ok(lay['em'] == ['50%', '50%', '40%', '50%'] and all(h >= 5 for h in lay['tr']), '2. gauges: icon + short bar + whole percent (Cleanliness 40% = lower of pet 40 / room 40)', lay['em'])
        n0 = await pg.locator('.pr-dust').count()
        await pg.screenshot(path='shots/rc0_dirty.png')
        # ── clean: one tap ──
        await pg.click('.pr-bar [data-k="clean"]'); await pg.click('.pr-bar [data-k="clean"]', force=True)
        await pg.wait_for_timeout(1500); vac_on = await pg.evaluate("() => !document.querySelector('.pr-vac').hidden && document.querySelector('.pr-vac').classList.contains('on')")
        await pg.screenshot(path='shots/rc1_vac.png')
        seen_duster = False
        for _ in range(60):
            await pg.wait_for_timeout(250)
            if await pg.locator('.pr-duster').count():
                if not seen_duster: await pg.wait_for_timeout(450); await pg.screenshot(path='shots/rc2_duster.png')
                seen_duster = True
            if seen_duster and not await pg.locator('.pr-duster').count() and not await pg.evaluate("document.querySelector('.pr-bar').classList.contains('busy')"): break
        S = await state(pg); n1 = await pg.locator('.pr-dust').count()
        ok(vac_on and seen_duster, '3. one tap on Clean: vacuum runs by itself, then the duster (no dragging, no Done button)', (vac_on, seen_duster))
        ok(round(S['dog']['roomClean']) == 75 and n0 - n1 == 7 and await pg.evaluate("document.querySelector('.pr-vac').hidden && !document.querySelector('.pr-panel:not([hidden])')"), '   7 dust spots cleaned (40 → 75, the 6-hour limit), tools put away, saved', (S['dog']['roomClean'], n0, n1))
        ok((await pg.inner_text('.pr-g.clean em')) == '40%', '   Cleanliness still 40% (the pet itself is still dirty)', await pg.inner_text('.pr-g.clean em'))
        # ── bath: Scrub → Rinse → Dry ──
        sh0 = S['inv']['shampoo']
        await pg.click('.pr-bar [data-k="shampoo"]'); await pg.wait_for_timeout(400)
        st = await pg.eval_on_selector_all('.b3-step', 'els => els.map(e => [e.textContent.trim(), e.disabled, e.className])')
        ok([x[0] for x in st] == ['Scrub', 'Rinse', 'Dry'] and [x[1] for x in st] == [False, True, True], '4. bath shows Scrub → Rinse → Dry; only Scrub can start', st)
        await pg.click('.b3-step[data-s="rinse"]', force=True); await pg.wait_for_timeout(200)
        ok(await pg.locator('.b3-tool:not([hidden])').count() == 0, '   Rinse cannot be started first')
        await pg.click('.b3-step[data-s="scrub"]', force=True); await pg.wait_for_timeout(600)
        tool = await pg.evaluate("() => { const t = document.querySelector('.b3-tool'); return [t.className, !t.hidden]; }")
        box = await pg.evaluate("() => { const b = document.querySelector('.rm-dog').getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }")
        cx, cyy = box[0] + box[2] / 2, box[1] + box[3] / 2
        await pg.mouse.move(cx - 40, cyy); await pg.mouse.down()
        for i in range(26):
            await pg.mouse.move(cx + (40 if i % 2 else -40), cyy + (i % 5 - 2) * 12, steps=4)
            if i == 12: await pg.screenshot(path='shots/rb1_scrub.png')
        await pg.mouse.up(); await pg.wait_for_timeout(300)
        foam = await pg.locator('.rm-foam .foam').count()
        st = await pg.eval_on_selector_all('.b3-step', 'els => els.map(e => [e.classList.contains("done"), e.disabled])')
        ok('scrub' in tool[0] and tool[1] and foam >= 40 and st[0][0] and not st[1][1] and st[2][1], '5. Scrub: the palm follows the finger, foam builds up, ✓ then Rinse unlocks', (foam, st))
        await pg.click('.b3-step[data-s="dry"]', force=True); await pg.wait_for_timeout(150)
        ok('scrub' in await pg.get_attribute('.b3-tool', 'class'), '   Dry cannot be started before Rinse')
        await pg.click('.b3-step[data-s="rinse"]', force=True); await pg.wait_for_timeout(600)
        await pg.mouse.move(cx - box[2] * 0.4, box[1] + 30); await pg.mouse.down()
        for i in range(14):
            await pg.mouse.move(cx + (box[2] * 0.45 if i % 2 == 0 else -box[2] * 0.45), box[1] + 30, steps=6); await pg.wait_for_timeout(120)
            if i == 4: await pg.screenshot(path='shots/rb2_rinse.png')
        await pg.mouse.up(); await pg.wait_for_timeout(700)
        foam2 = await pg.locator('.rm-foam .foam').count(); wet = await pg.evaluate("() => [document.querySelector('.rm-dog').classList.contains('wet'), document.querySelectorAll('.wetdrop').length]")
        st = await pg.eval_on_selector_all('.b3-step', 'els => els.map(e => [e.classList.contains("done"), e.disabled])')
        ok(foam2 == 0 and wet[0] and wet[1] >= 5 and st[1][0] and not st[2][1] and 'shower' in await pg.evaluate('window.__sfx'), '6. Rinse: shower head, water washes the foam away, wet fur, shower sound, ✓ then Dry unlocks', (foam2, wet))
        await pg.click('.b3-step[data-s="dry"]', force=True); await pg.wait_for_timeout(600)
        await pg.mouse.move(cx - box[2] * 0.7, cyy); await pg.mouse.down()
        for i in range(40):
            await pg.mouse.move(cx - box[2] * 0.7 + (i % 3) * 6, cyy + (i % 4) * 5); await pg.wait_for_timeout(100)
            if i == 12: await pg.screenshot(path='shots/rb3_dry.png')
            if not await pg.locator('.b3-tool:not([hidden])').count(): break
        await pg.mouse.up()
        await pg.wait_for_timeout(500); await pg.screenshot(path='shots/rb4_sparkle.png'); await pg.wait_for_timeout(1500)
        S = await state(pg)
        ok(round(S['dog']['petClean']) == 75 and S['inv']['shampoo'] == sh0 - 1 and 'dryer' in await pg.evaluate('window.__sfx') and (await pg.evaluate('window.__sfx')).count('twinkle') >= 3, '7. Dry finishes the bath by itself: sparkles + twinkle sound, pet clean 40 → 75, one shampoo used', (S['dog']['petClean'], S['inv']['shampoo'], sh0))
        ok(await pg.evaluate("() => !document.querySelector('.b3-tool') && document.querySelector('.pr-panel').hidden && !document.querySelector('.pr-bar').hidden && !document.querySelector('.pr-bar').classList.contains('busy') && !document.querySelector('.rm-dog').classList.contains('wet')") and (await pg.inner_text('.pr-g.clean em')) == '75%', '   tools and steps cleared, room back to normal, Cleanliness 75%')
        # cancel a second bath (6-hour rule blocks → just check clean button now says room is clean / capped)
        print('errors', errs[:3]); await b.close()
asyncio.run(main())
