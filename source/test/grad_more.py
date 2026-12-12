"""171 extra: save failure reverts, reduced motion flight, 21 graduates → 2 classes, phone back during flight = skip."""
import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
KEY = 'korean-study-guest-v1'; DAY = 86400000; FAILS = []
def ok(c, m, x=''):
    print(('PASS ' if c else 'FAIL ') + m, '' if c and x == '' else x)
    if not c: FAILS.append(m)
async def setS(pg, js):
    await pg.evaluate("(js) => { const S = JSON.parse(localStorage.getItem('%s')); (new Function('S', 'now', 'DAY', js))(S, Date.now(), %d); S.rev += 5; localStorage.setItem('%s', JSON.stringify(S)); window.__skipExitSave = true; }" % (KEY, DAY, KEY), js)
    await pg.reload(); await pg.wait_for_timeout(3000)
READY = "const D = S.dog; D.born = now - 15 * DAY; D.xp = { v: 140, seg: D.born, nx: D.born + 15 * DAY, at: now, src: 'born', told: 1 }; D.at = now; S.coins.balance = 300;"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 320, 'height': 640}, device_scale_factor=2, is_mobile=True, has_touch=True, reduced_motion='reduce')
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1800); await adopt(pg, 'rabbit', 1, 'Bori')
        await setS(pg, READY)
        # save failure → nothing changes
        await pg.click('.grad-cta'); await pg.wait_for_timeout(600)
        await pg.evaluate("() => { window.__origSet = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new Error('quota'); }; }")
        await pg.evaluate("() => document.querySelector('.gt-buy').click()"); await pg.wait_for_timeout(1500)
        msg = await pg.evaluate("() => document.querySelector('.gt-need') && document.querySelector('.gt-need').textContent")
        st = await pg.evaluate("() => [window.__petView && window.__petView().status, JSON.parse(localStorage.getItem('%s')).coins.balance]" % KEY)
        await pg.evaluate("() => { Storage.prototype.setItem = window.__origSet; }")
        ok('Could not save' in (msg or '') and st[1] == 300 and not await pg.locator('.gf').count(), '320: save fails → coins and pet unchanged, no flight, message', [msg, st])
        # reduced motion: still pictures, then done
        await pg.evaluate("() => document.querySelector('.gt-buy').click()"); await pg.wait_for_timeout(900)
        rm = await pg.evaluate("() => !!document.querySelector('.gf.rm')"); await pg.screenshot(path='/home/claude/hub/test/shots/g_rm1_320.png')
        await pg.wait_for_timeout(1800); await pg.screenshot(path='/home/claude/hub/test/shots/g_rm2_320.png')
        await pg.wait_for_timeout(2500)
        s = json.loads(await pg.evaluate("() => localStorage.getItem('%s')" % KEY))
        ok(rm and s['dog']['status'] == 'grad' and s['coins']['balance'] == 100, '   reduced motion: still departure → still arrival → graduated', [rm, s['dog']['status'], s['coins']['balance']])
        await pg.screenshot(path='/home/claude/hub/test/shots/g_room_after_320.png')
        # 21 graduates → class 2
        await setS(pg, "const G = S.grad; const L = G.list[0]; const B = ['pom','golden','shihtzu','maltese','greyhound','yorkie','jrt','chihuahua','korshort','ragdoll','siamese','british','hamster','djungarian','lop','minirex','giraffe','sloth']; for (let i = 1; i < 21; i++) G.list.push(Object.assign({}, L, { gid: 'g-x' + i, pid: 'x' + i, name: 'Pet' + i, breed: B[i % 18], seat: i, color: ['navy','pink','black','whiteNavy','whitePink'][i % 5] }));")
        await pg.click('.korea-cta'); await pg.wait_for_timeout(1500)
        c = await pg.inner_text('.gc-cls'); ok('Class 2 · 1/20' in c, '   21 graduates: opens the newest class "Class 2 · 1/20"', c)
        await pg.click('.gc-prev'); await pg.wait_for_timeout(2200)
        c = await pg.inner_text('.gc-cls'); n = await pg.evaluate("() => window.__campus.seats")
        ok('Class 1 · 20/20' in c and n == 20, '   previous: "Class 1 · 20/20" with 20 students', [c, n])
        await pg.screenshot(path='/home/claude/hub/test/shots/g_campus20_320.png')
        print('errors', errs[:2]); ok(not errs, '   no page errors')
        await b.close()
    print('FAILS:', FAILS)
asyncio.run(main())
