"""160: hold furniture to lift, drag, drop (saved, survives reload), depth order, lamp tap, bed tap, bowls moved → feeding walks there."""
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
        await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2200); await adopt(pg, 'dog', 3)
        if await pg.evaluate("() => document.querySelector('#app').dataset.screen") != 'room': await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1500)
        await pg.evaluate("() => window.__petNap(false)")
        await pg.evaluate("() => window.__furnSet('brick_pop')"); await pg.wait_for_timeout(900)
        box = lambda line: pg.evaluate(f"() => {{ const e = document.querySelector('.f-item[data-line=\"{line}\"]'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.6, r.width, r.height, e.parentNode.className]; }}")
        # 1) hold the toy box and drag it to the front-left
        t = await box('toybox'); ok(t is not None, 'toy box placed', t)
        await pg.mouse.move(t[0], t[1]); await pg.mouse.down(); await pg.wait_for_timeout(560)
        lifted = await pg.evaluate("() => window.__furnLift")
        for i in range(1, 11): await pg.mouse.move(t[0] - 200 * i / 10, t[1] + 90 * i / 10); await pg.wait_for_timeout(30)
        await pg.screenshot(path='/home/claude/hub/test/shots/drag_mid.png')
        await pg.mouse.up(); await pg.wait_for_timeout(600)
        drop = await pg.evaluate("() => window.__furnDrop"); t2 = await box('toybox')
        ok(lifted and drop and drop.startswith('dog.toybox'), 'hold 0.4s lifts, drag + release drops and saves', [lifted, drop])
        ok(t2[0] < t[0] - 120 and t2[1] > t[1] + 40, '   it moved left and to the front', [t[:2], t2[:2]])
        ok('pr-furnf' in t2[4], '   in front of the pet now (front layer)', t2[4])
        # quick tap on the toy box does not move it
        await pg.mouse.click(t2[0], t2[1]); await pg.wait_for_timeout(400); t3 = await box('toybox')
        ok(abs(t3[0] - t2[0]) < 2 and abs(t3[1] - t2[1]) < 2, 'a quick tap does not move furniture')
        # 2) drag far outside → stays inside the floor
        await pg.mouse.move(t3[0], t3[1]); await pg.mouse.down(); await pg.wait_for_timeout(560)
        for i in range(1, 8): await pg.mouse.move(t3[0] - 60 * i, t3[1] - 80 * i); await pg.wait_for_timeout(30)
        await pg.mouse.up(); await pg.wait_for_timeout(500); t4 = await box('toybox')
        fl = await pg.evaluate("() => { const s = document.querySelector('.pr-stage').getBoundingClientRect(), e = document.querySelector('.f-item[data-line=\"toybox\"]').getBoundingClientRect(); return [(e.left - s.left) / s.width, (e.bottom - s.top) / s.height, (e.right - s.left) / s.width]; }")
        ok(fl[0] >= 0 and fl[1] >= 0.59, 'dragging past the edge keeps it on the floor (not on the wall, not off screen)', fl)
        # 3) reload: position kept
        before = await pg.evaluate("() => document.querySelector('.f-item[data-line=\"toybox\"]').style.cssText")
        await pg.evaluate("() => { const k = 'korean-study-guest-v1'; return !!localStorage.getItem(k); }")
        await pg.reload(); await pg.wait_for_timeout(2600)
        if await pg.evaluate("() => document.querySelector('#app').dataset.screen") != 'room': await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1500)
        after = await pg.evaluate("() => { const e = document.querySelector('.f-item[data-line=\"toybox\"]'); return e && e.style.cssText; }")
        ok(before.split(';')[:2] == (after or '').split(';')[:2], 'moved spot is saved (same after reload)', [before[:40], (after or '')[:40]])
        await pg.evaluate("() => window.__petNap(false)")
        # 4) lamp
        L = await box('lamp'); await pg.mouse.click(L[0], L[1]); await pg.wait_for_timeout(500)
        st = await pg.evaluate("() => window.__furnState()"); ok(st['lit'] and st['glows'] == 1, 'tap lamp → light on (glow around it)', st)
        await pg.screenshot(path='/home/claude/hub/test/shots/lamp_on.png')
        await pg.mouse.click(L[0], L[1]); await pg.wait_for_timeout(500)
        st = await pg.evaluate("() => window.__furnState()"); ok(not st['lit'] and st['glows'] == 0, 'tap again → off', st)
        await pg.mouse.click(L[0], L[1]); await pg.wait_for_timeout(400)
        # 5) bed tap → walks there and sleeps on it
        B = await box('bed'); await pg.mouse.click(B[0], B[1]); await pg.wait_for_timeout(5000)
        onb = await pg.evaluate("() => [window.__onBed, window.__nap]"); ok(onb[0] and onb[1] == 1, 'tap bed → pet goes to sleep on it', onb)
        await pg.screenshot(path='/home/claude/hub/test/shots/bed_tap.png')
        await pg.evaluate("() => window.__petNap(false)"); await pg.wait_for_timeout(800)
        # 6) house tap → in, tap again → out
        H = await box('house'); await pg.mouse.click(H[0], H[1]); await pg.wait_for_timeout(4200)
        st = await pg.evaluate("() => window.__furnState()"); ok(st['inHouse'] and st['peek'], 'tap house → walks in, face peeks out', st)
        await pg.screenshot(path='/home/claude/hub/test/shots/house_in.png')
        H = await box('house'); await pg.mouse.click(H[0], H[1]); await pg.wait_for_timeout(2400)
        st = await pg.evaluate("() => window.__furnState()"); vis = await pg.evaluate("() => getComputedStyle(document.querySelector('.rm-dog')).visibility")
        ok(not st['inHouse'] and not st['peek'] and vis == 'visible' and abs(st['dy']) < 2, 'tap house again → comes out and back to its spot', [st, vis])
        # 7) bowls moved to the back → feeding walks there
        await pg.evaluate("() => window.__furnMove('bowls', 0.5, 0.67)"); await pg.wait_for_timeout(500)
        await pg.click('.pr-bar .it[data-k="food"]'); await pg.wait_for_timeout(400)
        if await pg.locator('.sh-tabs').count():
            await pg.locator('.sh-item .buy').first.click(); await pg.wait_for_timeout(500); await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1500)
            await pg.click('.pr-bar .it[data-k="food"]')
        dys = []
        for i in range(36):
            dys.append(await pg.evaluate("() => window.__furnState().dy"))
            if i == 16: await pg.screenshot(path='/home/claude/hub/test/shots/feed_back.png')
            await pg.wait_for_timeout(250)
        await pg.wait_for_timeout(1500); fin = await pg.evaluate("() => [window.__feed && window.__feed.ok, window.__furnState().dy]")
        ok(min(dys) < -40 and fin[0] and abs(fin[1]) < 2, 'bowls moved to the back: pet walks back to eat, then returns', [round(min(dys)), fin])
        ok(not errs, 'no errors', errs)
        await b.close()
asyncio.run(main())
