import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt, INIT
KEY = 'korean-study-guest-v1'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1.5, is_mobile=True, has_touch=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1800); await adopt(pg, sys.argv[1] if len(sys.argv) > 1 else 'other', int(sys.argv[2]) if len(sys.argv) > 2 else 0, 'Kiki')
        await pg.evaluate("""() => { const S = JSON.parse(localStorage.getItem('%s')); const D = S.dog; S.grad = { v: 1, tix: {}, cur: null, list: [{ gid: 'g-' + D.id, pid: D.id, breed: D.breed, name: D.name, color: 'navy', born: D.born, t: Date.now(), done: Date.now(), seat: 0 }] }; S.grad.tix[D.id] = 'g-' + D.id; S.rev += 5; localStorage.setItem('%s', JSON.stringify(S)); window.__skipExitSave = true; }""" % (KEY, KEY))
        await pg.reload(); await pg.wait_for_timeout(2500)
        await pg.evaluate("() => { const g = window.__grad; const S = JSON.parse(localStorage.getItem('%s')); g.fly(S.grad.list[0].gid); }" % KEY)
        await pg.wait_for_timeout(250)
        st = pg.locator('.gf-st')
        for k in range(9): await st.screenshot(path=f'/tmp/gv/gw{k}.png'); await pg.wait_for_timeout(260)
        await pg.wait_for_timeout(7000); await st.screenshot(path='/tmp/gv/gw_msg.png')
        print(errs); await b.close()
asyncio.run(main())
