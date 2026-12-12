"""Toy inventory: one toy icon → bottom sheet → drag a toy into the room → play → tier reward (+10 / +25 / +50) once."""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, bal, INIT
from match1 import ok
from furn1 import state, put
from toyutil import G, room, inv_open, stage, drag_toy, play
U = 'http://127.0.0.1:8766/'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2600)
        await adopt(pg, 'dog', 0, 'Yuni'); await room(pg)
        keys = await pg.evaluate("() => [...document.querySelectorAll('.pr-bar .it')].map(e => e.dataset.k)")
        ok(keys == ['food', 'water', 'shampoo', 'clean', 'toys'], '1. toolbar: Feed · Water · Bath · Clean · one Toys icon (no Pet button, no Ball / Bone buttons)', keys)
        # empty inventory
        await inv_open(pg)
        emp = await pg.evaluate("() => [document.querySelector('.iv-tip').textContent, document.querySelectorAll('.iv-it').length, !!document.querySelector('.iv-shop')]")
        await pg.screenshot(path='shots/inv_empty.png')
        await pg.click('.iv-shop'); await pg.wait_for_timeout(1000)
        scr = await pg.evaluate("() => [document.querySelector('#app').dataset.screen, (document.querySelector('.sh-tabs [aria-selected=true]') || {}).textContent]")
        cards = await pg.evaluate("() => [...document.querySelectorAll('.shop-grid .sh-item')].map(e => [e.querySelector('b').textContent, e.querySelector('.tier').textContent, e.querySelector('.sh-aff').textContent, (e.querySelector('.buy') || {}).textContent].join(' '))")
        ok(emp == ['No toys yet.', 0, True] and scr == ['shop', 'Toys'], '2. no toys → short note + Pet Shop button → shop, Toys tab', (emp, scr))
        ok(cards == ['Ball Basic +10 24', 'Bone Toy Mid +25 30', 'Squeaky Duck Premium +50 60', 'Tug Rope Premium +50 80'], '   shop cards show tier and reward: Basic +10 (24) · Mid +25 (30) · Premium +50 (60 / 80), prices unchanged', cards)
        await pg.screenshot(path='shots/inv_shop.png')
        # buy the ball with real coins, give the rest by state
        S = await state(pg); S['coins']['balance'] = 24; S['dog']['aff'] = 0; S['owned'].update({'bone': True, 'dog.duck': True, 'dog.rope': True, 'cat.laser': True})
        await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600)
        await pg.click('#btnPet'); await pg.wait_for_timeout(1500); await pg.click('.pr-nav [data-k="shop"]'); await pg.wait_for_timeout(800); await pg.click('.sh-tabs [data-k="toys"]'); await pg.wait_for_timeout(300)
        await pg.click('.shop-grid .sh-item:nth-child(1) .buy'); await pg.wait_for_timeout(700)
        c1 = await bal(pg); await pg.evaluate("() => { window.__skipExitSave = false; }")
        await pg.click('#btnBack'); await pg.wait_for_timeout(1400); await room(pg)
        await inv_open(pg); await pg.wait_for_timeout(200)
        items = await pg.evaluate("() => [...document.querySelectorAll('.iv-it')].map(e => [e.dataset.id, e.classList.contains('off'), e.querySelector('b').textContent, e.querySelector('.tier').textContent, e.querySelector('.tag').textContent.trim()])")
        sheet = await pg.evaluate("() => { const r = document.querySelector('.pr-inv').getBoundingClientRect(); return r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth && r.top > innerHeight * 0.55; }")
        await pg.screenshot(path='shots/inv_open.png')
        ok(c1 == 0 and [i[0] for i in items] == ['ball', 'bone', 'dog.duck', 'dog.rope'] and [i[1] for i in items] == [False] * 4 and sheet,
           '3. bought Ball (24 → 0 coins); inventory slides up from the bottom with only this animal\'s toys (the cat toy is not listed at all)', (c1, items, sheet))
        ok([(i[3], i[4]) for i in items] == [('Basic', '+10'), ('Mid', '+25'), ('Premium', '+50'), ('Premium', '+50')], '   each toy: picture, name, tier and reward', items)
        S = await state(pg); cnts = await pg.evaluate("() => [...document.querySelectorAll('.iv-it')].map(e => e.querySelector('.iv-n').textContent)")
        ok(all(S['inv'].get(k) == 1 for k in ('ball', 'bone', 'dog.duck', 'dog.rope', 'cat.laser')) and not any(k in S['owned'] for k in ('ball', 'bone', 'dog.duck', 'dog.rope', 'cat.laser')) and cnts == ['×1'] * 4,
           '   old "owned" toys became 1 each after loading (the bought Ball is 1 too); each card shows ×1', (S['inv'], S['owned'], cnts))
        # opening / tapping does nothing
        g0 = await pg.evaluate(G)
        await pg.click('.iv-it[data-id="ball"]'); await pg.wait_for_timeout(500); tip = await pg.inner_text('.iv-tip')
        gone = await pg.locator('.iv-it[data-id="cat.laser"], .iv-it.off').count(); tip2 = await pg.inner_text('.iv-tip')
        g1 = await pg.evaluate(G); st = await pg.evaluate("() => window.__toyStart || null")
        ok(g0 == g1 and st is None and 'Drag' in tip and gone == 0 and await pg.locator('.pr-inv.open').count() == 1, '4. opening the inventory or just tapping a toy: no play, no affection (hint only); no other-animal toy is shown', (tip, tip2, g1))
        # close: outside tap, back, grip
        await pg.mouse.click(150, 300); await pg.wait_for_timeout(400); c_out = await pg.locator('.pr-inv.open').count()
        await inv_open(pg); await pg.click('#btnBack'); await pg.wait_for_timeout(400); c_back = [await pg.locator('.pr-inv.open').count(), await pg.evaluate("() => document.querySelector('#app').dataset.screen")]
        await inv_open(pg); await pg.click('.iv-grip'); await pg.wait_for_timeout(400); c_grip = await pg.locator('.pr-inv.open').count()
        ok(c_out == 0 and c_back == [0, 'room'] and c_grip == 0, '5. closes by tapping outside, Back (stays in the room) and the grip', (c_out, c_back, c_grip))
        # sideways swipe on a touch screen = list scroll, not a throw
        await inv_open(pg)
        sw = await pg.evaluate("""() => { const b = document.querySelector('.iv-it[data-id="ball"]'), r = b.getBoundingClientRect(), x = r.left + 40, y = r.top + 30;
          const ev = (t, dx, dy) => (t === 'pointerdown' ? b : window).dispatchEvent(new PointerEvent(t, { pointerId: 31, pointerType: 'touch', clientX: x + dx, clientY: y + dy, bubbles: true, cancelable: true, buttons: t === 'pointerup' ? 0 : 1, pressure: 0.5 }));
          ev('pointerdown', 0, 0); for (let k = 1; k <= 6; k++) ev('pointermove', -k * 12, k); const g = document.querySelectorAll('.iv-ghost').length; ev('pointerup', -72, 6); return [g, !!window.__toyStart]; }""")
        ok(sw == [0, False] and await pg.locator('.pr-inv.open').count() == 1, '6. sliding sideways over the list (touch) does not pull a toy out', sw)
        # drag out but let go outside the room → back, nothing happens
        await pg.evaluate("() => { window.__toyCancel = 0; }")
        await drag_toy(pg, 'ball', release=False); gh = await pg.locator('.iv-ghost').count(); closed = await pg.locator('.pr-inv.open').count() == 0
        s = await stage(pg); await pg.mouse.move(s['l'] + s['w'] * 0.5, s['bar'] + 30); await pg.wait_for_timeout(60); await pg.mouse.up(); await pg.wait_for_timeout(700)
        g2 = await pg.evaluate(G); c2 = await bal(pg); st = await pg.evaluate("() => [window.__toyStart || null, window.__toyCancel, document.querySelectorAll('.iv-ghost, .ptoy').length]")
        n7 = (await state(pg))['inv']['ball']
        ok(gh == 1 and closed and g2 == g0 and c2 == c1 and st == [None, 1, 0] and n7 == 1, '7. the toy follows the finger while the sheet closes; released outside the room → goes back, no play, no affection, no coins, the toy is not used up', (gh, closed, g2, c2, st, n7))
        # throw the ball → +10
        sec, d, pieces, pops = await play(pg, 'ball', 0.75, shot='inv_ball', shot_at=(0.35, 1.6))
        g3 = await pg.evaluate(G); use = await pg.evaluate("() => window.__toyStart.use"); n8 = (await state(pg))['inv']['ball']
        ok(d and d['gain'] == 10 and g3[3] == 10 and '+10 Affection' in pops and use == 'throw' and pieces >= 1 and n8 == 0, f'8. Ball dragged into the room → thrown, fetched ({sec:.1f} s) → Basic +10 (0 → 10); 1 ball used (1 → 0)', (d, g3, pops, use, n8))
        sec2, d2, _, pops2 = await play(pg, 'bone', 0.3)
        g4 = await pg.evaluate(G)
        ok(d2 and d2['gain'] == 25 and g4[3] == 35 and '+25 Affection' in pops2, f'9. chew toy → Mid +25 (10 → 35), {sec2:.1f} s', (d2, g4, pops2))
        sec3, d3, _, pops3 = await play(pg, 'dog.duck', 0.7, shot='inv_duck', shot_at=(0.35, 2.4))
        g5 = await pg.evaluate(G)
        ok(d3 and d3['gain'] == 50 and g5[3] == 85 and '+50 Affection' in pops3, f'10. Squeaky Duck → Premium +50 (35 → 85), {sec3:.1f} s', (d3, g5, pops3))
        sec4, d4, _, pops4 = await play(pg, 'dog.rope', 0.5)
        g6 = await pg.evaluate(G); use4 = await pg.evaluate("() => window.__toyStart.use")
        ok(d4 and 14.5 <= d4['gain'] <= 15.5 and g6[3] == 100 and '+15 Affection' in pops4 and use4 == 'place', f'11. Tug Rope set down on the floor → 85 → 100, popup shows the real "+15" ({sec4:.1f} s)', (d4, g6, pops4, use4))
        ok(all(3.2 <= x <= 7.0 for x in (sec, sec2, sec3, sec4)), '    play lengths (with the throw) about 4–6 s', [round(x, 1) for x in (sec, sec2, sec3, sec4)])
        S = await state(pg)
        ok(await bal(pg) == c1 and all(S['inv'].get(k) == 0 for k in ('ball', 'bone', 'dog.duck', 'dog.rope')) and S['inv'].get('cat.laser') == 1 and S['coins']['balance'] == c1 and round(S['dog']['aff']) == 100,
           '12. each play used exactly 1 of that toy (all four 1 → 0, the unused one still 1); using costs no coins; saved affection = gauge', (S['inv'], S['coins']['balance'], round(S['dog']['aff'], 1)))
        # count 0: shown dimmed, cannot be dragged or started; tapping goes to the shop to buy again
        await inv_open(pg); await pg.wait_for_timeout(200)
        z = await pg.evaluate("() => [...document.querySelectorAll('.iv-it')].map(e => [e.dataset.id, e.classList.contains('zero'), e.getAttribute('aria-disabled'), e.querySelector('.iv-n').textContent])")
        await pg.screenshot(path='shots/inv_zero.png')
        await pg.evaluate("() => { window.__toyStart = null; window.__toyDone = null; }")
        await drag_toy(pg, 'ball', 0.7); await pg.wait_for_timeout(900); st0 = await pg.evaluate("() => [window.__toyStart, document.querySelectorAll('.iv-ghost, .ptoy').length]")
        scr0 = await pg.evaluate("() => document.querySelector('#app').dataset.screen")
        if scr0 != 'shop': await inv_open(pg); await pg.focus('.iv-it[data-id="ball"]'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(900)
        scr1 = await pg.evaluate("() => [document.querySelector('#app').dataset.screen, (document.querySelector('.sh-tabs [aria-selected=true]') || {}).textContent]")
        ok(z[:4] == [['ball', True, 'true', '×0'], ['bone', True, 'true', '×0'], ['dog.duck', True, 'true', '×0'], ['dog.rope', True, 'true', '×0']] and st0 == [None, 0] and scr1 == ['shop', 'Toys'] and (await state(pg))['inv']['ball'] == 0,
           '12a. count 0 → dimmed, ×0, cannot be pulled out or started (never below 0); pressing it opens the Pet Shop, Toys tab', (z, st0, scr0, scr1))
        # buy again through the normal shop flow: +1 per buy, coins taken each time; a double tap on Buy = one buy
        S = await state(pg); S['coins']['balance'] = 100; await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600)
        await pg.click('#btnPet'); await pg.wait_for_timeout(1500); await pg.click('.pr-nav [data-k="shop"]'); await pg.wait_for_timeout(800); await pg.click('.sh-tabs [data-k="toys"]'); await pg.wait_for_timeout(300)
        await pg.evaluate("() => { const b = document.querySelector('.shop-grid .sh-item:nth-child(1) .buy'); b.click(); b.click(); }"); await pg.wait_for_timeout(700)
        S = await state(pg); one = (S['inv']['ball'], S['coins']['balance'])
        await pg.click('.shop-grid .sh-item:nth-child(1) .buy'); await pg.wait_for_timeout(1500)
        await pg.click('.shop-grid .sh-item:nth-child(1) .buy'); await pg.wait_for_timeout(1500)
        S = await state(pg); badge = await pg.evaluate("() => [(document.querySelector('.shop-grid .sh-item:nth-child(1) .sh-n') || {}).textContent, !!document.querySelector('.shop-grid .sh-item:nth-child(1) .buy'), !!document.querySelector('.shop-grid .sh-item:nth-child(1) .st.owned')]")
        await pg.screenshot(path='shots/inv_shop2.png')
        ok(one == (1, 76) and S['inv']['ball'] == 3 and S['coins']['balance'] == 28 and badge == ['×3', True, False], '12b. Ball bought again: double tap → 1 ball, 24 coins once (100 → 76); two more buys → 3 balls, 28 coins; the card shows ×3 and keeps its Buy button (no "Owned")', (one, S['inv']['ball'], S['coins']['balance'], badge))
        await pg.reload(); await pg.wait_for_timeout(2600); S = await state(pg)
        ok(S['inv']['ball'] == 3 and S['inv']['bone'] == 0 and S['inv']['dog.duck'] == 0 and 'ball' not in S['owned'], '12c. after a reload the counts are the same (3 / 0 / 0): saved, and used-up toys are not given back', S['inv'])
        await room(pg)
        # two drags at once / during a play: only one play
        def low(S): S['dog']['aff'] = 0
        S = await state(pg); low(S); S['inv']['bone'] = 1; await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600); await room(pg)
        await pg.evaluate("() => { window.__skipExitSave = false; window.__toyDone = null; }")
        await drag_toy(pg, 'ball', 0.7); await pg.wait_for_timeout(300)
        await pg.click('.pr-bar [data-k="toys"]', force=True); await pg.wait_for_timeout(300); open_mid = await pg.locator('.pr-inv.open').count()
        for _ in range(70):
            await pg.wait_for_timeout(120)
            if await pg.evaluate("() => window.__toyDone"): break
        await pg.wait_for_timeout(1200); g7 = await pg.evaluate(G)
        n13 = (await state(pg))['inv']['ball']
        ok(open_mid == 0 and g7[3] == 10 and n13 == 2, '13. the inventory cannot be opened during a play; one play → +10 once, 1 ball used (3 → 2)', (open_mid, g7, n13))
        # keyboard: Enter on a toy puts it in the middle of the room
        await inv_open(pg); await pg.focus('.iv-it[data-id="bone"]'); await pg.evaluate("() => { window.__toyDone = null; }"); await pg.keyboard.press('Enter')
        for _ in range(80):
            await pg.wait_for_timeout(120)
            if await pg.evaluate("() => window.__toyDone"): break
        await pg.wait_for_timeout(1100); g8 = await pg.evaluate(G)
        n14 = (await state(pg))['inv']['bone']
        ok(g8[3] == 35 and n14 == 0, '14. keyboard: Enter on a toy places it in the room and the play starts (+25); 1 used (1 → 0)', (g8, n14))
        # very quick repeated starts: one play, one toy, one reward
        S = await state(pg); low(S); S['inv']['ball'] = 2; await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600); await room(pg)
        await pg.evaluate("() => { window.__skipExitSave = false; window.__toyDone = null; }")
        await inv_open(pg); await pg.evaluate("() => { const b = document.querySelector('.iv-it[data-id=\"ball\"]'); for (let i = 0; i < 4; i++) b.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 0 })); }")
        for _ in range(80):
            await pg.wait_for_timeout(120)
            if await pg.evaluate("() => window.__toyDone"): break
        await pg.wait_for_timeout(1200); g9 = await pg.evaluate(G); S = await state(pg)
        ok(g9[3] == 10 and S['inv']['ball'] == 1 and round(S['dog']['aff']) == 10, '15. four start requests at once → one play: 1 ball used (2 → 1), +10 once', (g9, S['inv']['ball'], round(S['dog']['aff'], 1)))
        ok(not errs, '    no page errors', errs[:3])
        await b.close()
asyncio.run(main())
