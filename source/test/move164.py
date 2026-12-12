"""164: Move button → furniture wiggles → finger drag moves it at once (real touch events) → Done. Press-and-hold by touch still works."""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt
U = 'http://127.0.0.1:8766/index.html'
FAILS = []
def ok(c, m, x=''):
    print(('PASS ' if c else 'FAIL ') + m, '' if c and x == '' else x)
    if not c: FAILS.append(m)
POS = "(id) => { const e = document.querySelector('.f-item[data-id=\"' + id + '\"]'); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height * .6)]; }"
async def touch_drag(cdp, x0, y0, x1, y1, hold=0):
    await cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x0, 'y': y0}]})
    if hold: await asyncio.sleep(hold)
    for i in range(1, 13):
        await cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x0 + (x1 - x0) * i / 12, 'y': y0 + (y1 - y0) * i / 12}]}); await asyncio.sleep(0.03)
    await cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for W, H in [(390, 844), (320, 640)]:
            ctx = await b.new_context(viewport={'width': W, 'height': H}, has_touch=True, is_mobile=True, device_scale_factor=2)
            pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200])); cdp = await ctx.new_cdp_session(pg)
            await pg.goto(U); await pg.wait_for_timeout(2200); await adopt(pg, 'dog', 1, 'Max'); await pg.wait_for_timeout(800)
            hid0 = await pg.evaluate("() => document.querySelector('.move-cta').hidden")
            r = await pg.evaluate("() => window.__furnTry('house')"); await pg.wait_for_timeout(800); fid = r and r['id']
            hid1 = await pg.evaluate("() => document.querySelector('.move-cta').hidden")
            ok(hid0 and not hid1, f'{W}: Move button appears once there is furniture', (hid0, hid1))
            await pg.tap('.move-cta'); await pg.wait_for_timeout(400)
            st = await pg.evaluate("() => [document.querySelector('.pr-room').classList.contains('arrange'), document.querySelector('.move-cta b').textContent, document.querySelector('.pr-msg').innerText]")
            await pg.screenshot(path=f'/home/claude/hub/test/shots/m164_arrange_{W}.png')
            a = await pg.evaluate(POS, fid); await touch_drag(cdp, a[0], a[1], a[0] + 80, a[1] + 40); await pg.wait_for_timeout(600)
            c = await pg.evaluate(POS, fid); sv = await pg.evaluate(f"() => JSON.stringify(JSON.parse(localStorage.getItem('korean-study-guest-v1')).home || {{}}).includes('pos')")
            ok(st[0] and st[1] == 'Done' and 'Drag furniture' in st[2], '   Move → arrange mode (wiggle, "Done", hint)', st)
            ok(c and abs(c[0] - a[0] - 80) < 25 and sv, '   a quick finger drag moves it right away and it is saved', (a, c, sv))
            await pg.tap('.move-cta'); await pg.wait_for_timeout(300)
            st2 = await pg.evaluate("() => [document.querySelector('.pr-room').classList.contains('arrange'), document.querySelector('.move-cta b').textContent]")
            ok(not st2[0] and st2[1] == 'Move', '   Done → back to normal', st2)
            a = await pg.evaluate(POS, fid); await touch_drag(cdp, a[0], a[1], a[0] - 60, a[1], hold=0.0); await pg.wait_for_timeout(500); c = await pg.evaluate(POS, fid)
            ok(abs(c[0] - a[0]) < 6, '   outside Move mode a quick swipe does not move it', (a, c))
            await pg.wait_for_timeout(1500); a = await pg.evaluate(POS, fid); hit = await pg.evaluate("([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.className + ' / ' + ((e.closest('.f-item') || {}).dataset || {}).id : ''; }", a); print('   hold on:', hit)
            await touch_drag(cdp, a[0], a[1], a[0] - 60, a[1] - 20, hold=0.65); await pg.wait_for_timeout(600); c = await pg.evaluate(POS, fid)
            ok(abs(c[0] - a[0] + 60) < 25, '   press and hold with a finger, then drag → moves', (a, c))
            await pg.reload(); await pg.wait_for_timeout(2600); c2 = await pg.evaluate(POS, fid)
            ok(c2 and abs(c2[0] - c[0]) < 6, '   same place after reload', (c, c2))
            ok(not errs, '   no errors', errs); await ctx.close()
        print('FAILS:', FAILS); await b.close()
asyncio.run(main())
