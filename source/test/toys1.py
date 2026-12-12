"""Premium toys per species: bought with coins, dragged out of the inventory, +50 once when the play ends; leaving / not steering the laser does not count."""
import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt, bal, INIT
from match1 import ok
from furn1 import state, put
from toyutil import G, room, inv_open, drag_toy, play
U = 'http://127.0.0.1:8766/'
TOYS = {'dog': ['dog.duck', 'dog.rope'], 'cat': ['cat.laser', 'cat.fly'], 'hamster': ['ham.maze', 'ham.seed'], 'rabbit': ['rab.carrot', 'rab.ball']}
async def one(p, sp):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
    await ctx.add_init_script(INIT)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
    await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2600)
    await adopt(pg, sp, 0, 'Yuni'); A, B = TOYS[sp]; print(f'── {sp} ──')
    await pg.click('.pr-nav [data-k="shop"]'); await pg.wait_for_timeout(900); await pg.click('.sh-tabs [data-k="toys"]'); await pg.wait_for_timeout(400)
    b0 = await bal(pg); await pg.click('.shop-grid .sh-item:nth-child(3) .buy'); await pg.wait_for_timeout(500)
    S = await state(pg); msg = await pg.inner_text('.shop-msg')
    ok(not S['inv'].get(A) and not S['owned'].get(A) and await bal(pg) == b0 and 'coin' in msg.lower(), f'{sp} 1. not enough coins ({b0}) → not sold, balance unchanged', msg)
    S['coins']['balance'] = 140; S['dog']['aff'] = 20; await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600)
    await pg.click('#btnPet'); await pg.wait_for_timeout(1500); await pg.click('.pr-nav [data-k="shop"]'); await pg.wait_for_timeout(900); await pg.click('.sh-tabs [data-k="toys"]'); await pg.wait_for_timeout(400)
    await pg.click('.shop-grid .sh-item:nth-child(3) .buy'); await pg.wait_for_timeout(700); await pg.click('.shop-grid .sh-item:nth-child(4) .buy'); await pg.wait_for_timeout(700)
    b1 = await bal(pg); await pg.evaluate("() => { window.__skipExitSave = false; }")
    await pg.click('#btnBack'); await pg.wait_for_timeout(1400); await room(pg); await inv_open(pg)
    inv = await pg.evaluate("() => [...document.querySelectorAll('.iv-it')].map(e => [e.dataset.id, e.querySelector('.tag').textContent.trim()])")
    ok(b1 == 0 and inv == [[A, '+50'], [B, '+50']], f'{sp} 2. bought both premium toys (140 → 0 coins); they are in the inventory with +50', (b1, inv))
    g0 = await pg.evaluate(G)
    sec, d, pieces, pops = await play(pg, A, 0.7, shot='toy_' + A.replace('.', '_'))
    g1 = await pg.evaluate(G); left = await pg.locator('.ptoy').count(); use = await pg.evaluate("() => window.__toyStart.use")
    ok(g0[3] == 20 and d and d['gain'] == 50 and g1[3] == 70 and '+50 Affection' in pops and pieces >= 1 and left == 0, f'{sp} 3. {A} ({use}): +50 when the play ends ({sec:.1f} s) → 20 → 70, toy pieces removed', (g1, pops, d))
    sec2, d2, pieces2, pops2 = await play(pg, B, 0.35, shot='toy_' + B.replace('.', '_'))
    g2 = await pg.evaluate(G); use2 = await pg.evaluate("() => window.__toyStart.use")
    ok(d2 and 29.5 <= d2['gain'] <= 30.5 and g2[3] == 100 and '+30 Affection' in pops2, f'{sp} 4. {B} ({use2}) right after: 70 → 100, popup shows the real "+30" ({sec2:.1f} s)', (g2, pops2, d2))
    ok(3.5 <= sec <= 7.5 and 3.5 <= sec2 <= 7.5, f'{sp}    play lengths {sec:.1f} s / {sec2:.1f} s', (sec, sec2))
    S = await state(pg)
    ok(S['inv'].get(A) == 0 and S['inv'].get(B) == 0 and S['coins']['balance'] == 0, f'{sp}    each play used up its toy (1 → 0 each); no coins taken for playing', (S['inv'].get(A), S['inv'].get(B)))
    S['dog']['aff'] = 10; S['inv'][A] = 2; S['inv'][B] = 2; await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600); await room(pg)
    await pg.evaluate("() => { window.__skipExitSave = false; window.__toyDone = null; window.__toyCancel = 0; }")
    if sp == 'cat':      # laser: nobody moves the dot → the play is cancelled
        await drag_toy(pg, 'cat.laser', 0.6); await pg.mouse.move(5, 5)
        for _ in range(90):
            await pg.wait_for_timeout(120)
            if await pg.evaluate("() => window.__toyCancel"): break
        await pg.wait_for_timeout(900)
        r = await pg.evaluate("() => [window.__toyDone, window.__toyCancel, document.querySelectorAll('.ptoy').length, document.querySelector('.pr-bar').classList.contains('busy')]"); g3 = await pg.evaluate(G)
        n5 = (await state(pg))['inv']['cat.laser']
        ok(r == [None, 1, 0, False] and g3[3] == 10 and n5 == 2, 'cat 5. laser pointer put down but the dot is never moved → no play: no reward (still 10) and the toy is not used up (2 → 2)', (r, g3, n5))
    await drag_toy(pg, B, 0.6); await pg.wait_for_timeout(1700)
    await pg.click('#btnMenu'); await pg.wait_for_timeout(300); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(7000)
    d = await pg.evaluate("() => window.__toyDone"); S = await state(pg)
    await room(pg); g4 = await pg.evaluate(G); left = await pg.locator('.ptoy, .iv-ghost').count(); busy = await pg.evaluate("() => document.querySelector('.pr-bar').classList.contains('busy')")
    ok(d is None and round(S['dog']['aff']) == 10 and g4[3] == 10 and left == 0 and not busy and S['inv'][B] == 1, f'{sp} 6. left the room in the middle of {B} → no reward (still 10), nothing left over when coming back; the play had started, so 1 toy was used (2 → 1)', (d, g4, left, busy, S['inv'][B]))
    ok(not errs, f'{sp}    no page errors', errs[:3])
    await b.close()
async def main():
    async with async_playwright() as p:
        for sp in (sys.argv[1:] or list(TOYS)): await one(p, sp)
asyncio.run(main())
