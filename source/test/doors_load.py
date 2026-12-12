"""Doors: late image -> SVG first, never both; failed image -> SVG then recovers; rapid theme changes -> last wins."""
import asyncio, sys, json
from playwright.async_api import async_playwright
sys.path.insert(0, '/home/claude/hub/test')
from coins import adopt, INIT
from home2 import mod, st, ok, K
PORT = sys.argv[1] if len(sys.argv) > 1 else '8766'
PROBE = """() => { const g = (e) => { const im = e.querySelector(':scope > .rm-img'), sv = e.querySelector(':scope > svg'); return [!!sv && getComputedStyle(sv).display !== 'none', !!im && getComputedStyle(im).display !== 'none', im ? (im.getAttribute('src') || '').split('/room-doors/')[1] : '']; }; return [g(document.querySelector('.rm-ent.front')), g(document.querySelector('.rm-ent.bath'))]; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True, service_workers='block')
        await ctx.add_init_script(INIT + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 1, 'Bebe')
        await mod(pg, "S.tutorialDone=true; S.dog.at=Date.now(); S.dog.petClean=90; S.dog.food=90; S.dog.water=90; S.dog.aff=60;")
        async def enter():
            for _ in range(3):
                await pg.evaluate("() => { const t = document.querySelector('.tour-skip'); if (t) t.click(); }"); await pg.wait_for_timeout(150)
            await pg.evaluate("() => document.getElementById('btnMe').click()")
        # L1: late image (2.5 s)
        async def slow(route): await asyncio.sleep(2.5); await route.continue_()
        await pg.route('**/room-doors/default/*.png', slow)
        await pg.reload(wait_until='commit'); await pg.wait_for_timeout(500)
        seen = []
        for i in range(70):
            await pg.wait_for_timeout(100)
            try: await pg.evaluate("() => { const t = document.querySelector('.tour-skip'); if (t) t.click(); const m = document.getElementById('btnMe'); if (m && document.getElementById('app').dataset.screen !== 'room') m.click(); }")
            except Exception: pass
            try: seen.append(await pg.evaluate(PROBE))
            except Exception: pass
        both = [x for x in seen if (x[0][0] and x[0][1]) or (x[1][0] and x[1][1])]; neither = [x for x in seen if (not x[0][0] and not x[0][1]) or (not x[1][0] and not x[1][1])]
        first = next((x for x in seen if x[0][0] or x[0][1]), None); last = seen[-1]
        ok(not both and not neither and first and first[0][0] and not first[0][1] and last[0][1] and not last[0][0] and last[1][1], 'L1. slow image: SVG door first, then the picture; never both, never empty', (len(both), len(neither), first, last))
        await pg.unroute('**/room-doors/default/*.png')
        # L2: failed image -> SVG, then recovers
        async def abort(route): await route.abort()
        await pg.route('**/room-doors/default/front.png', abort)
        await pg.reload(); await pg.wait_for_timeout(900); await enter(); await pg.wait_for_timeout(900)
        x = await pg.evaluate(PROBE); ok(x[0][0] and not x[0][1] and x[1][1], 'L2a. front image fails: SVG front door shown (no broken picture), bath picture fine', x)
        await pg.unroute('**/room-doors/default/front.png'); t = 0
        while t < 12000:
            await pg.wait_for_timeout(250); t += 250; x = await pg.evaluate(PROBE)
            if x[0][1]: break
        ok(x[0][1] and not x[0][0] and x[0][2] == 'default/front.png', f'L2b. connection back: switches to the saved door picture by itself ({t/1000:.1f}s after it came back)', x)
        # L3: rapid theme changes (storage events = another tab saving) with out-of-order arrival
        delays = {'modern': 1800, 'oak': 200, 'gothic': 900}
        async def lag(route):
            n = route.request.url.split('/room-doors/')[1].split('/')[0]; await asyncio.sleep(delays.get(n, 0) / 1000); await route.continue_()
        await pg.route('**/room-doors/**/*.png', lag)
        await pg.reload(); await pg.wait_for_timeout(1200); await enter(); await pg.wait_for_timeout(1500)
        async def push(theme):
            await pg.evaluate("""([k, t]) => { const S = JSON.parse(localStorage.getItem(k)); S.deco.doors = { front: t, bath: t }; S.rev = (S.rev || 0) + 5; const v = JSON.stringify(S); localStorage.setItem(k, v); window.dispatchEvent(new StorageEvent('storage', { key: k, newValue: v, storageArea: localStorage })); }""", [K, theme])
        for t in ('modern', 'oak', 'gothic'): await push(t); await pg.wait_for_timeout(120)
        mid = []
        for i in range(30): await pg.wait_for_timeout(100); mid.append(await pg.evaluate(PROBE))
        await pg.wait_for_timeout(1200); x = await pg.evaluate(PROBE)
        bad_mid = [m for m in mid if (m[0][2] or '').startswith('modern') or (m[1][2] or '').startswith('modern')]
        ok(x[0][2] == 'gothic/front.png' and x[1][2] == 'gothic/bath.png' and not bad_mid and not x[0][0] and not x[1][0], 'L3. modern -> oak -> gothic quickly, slowest image arrives last: ends on gothic, the late modern never shows', (x, len(bad_mid)))
        await pg.unroute('**/room-doors/**/*.png')
        print('errors', errs[:4]); await b.close()
if __name__ == '__main__': asyncio.run(main())
