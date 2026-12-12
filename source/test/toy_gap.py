"""Throw a toy: is there any moment between landing and the end of the play when no toy picture is on the floor?
usage: toy_gap.py PORT breed,breed stage,stage [toy]"""
import asyncio, sys, json, time
from playwright.async_api import async_playwright
from coins import adopt, INIT as INIT0
from toyutil import drag_toy
INIT = INIT0 + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {}"
PORT = int(sys.argv[1]); BREEDS = sys.argv[2].split(','); STAGES = sys.argv[3].split(','); TOY = sys.argv[4] if len(sys.argv) > 4 else 'ball'
SP = {'korshort': 'cat', 'ragdoll': 'cat', 'siamese': 'cat', 'british': 'cat', 'lop': 'rabbit', 'minirex': 'rabbit', 'hamster': 'hamster', 'djungarian': 'hamster'}
SETUP = """const now = Date.now(); S.dog.breed = '%(br)s'; S.dog.born = now; S.dog.at = now; S.dog.petClean = 90; S.dog.food = 80; S.dog.water = 80; S.dog.aff = 50; S.dog.status = 'home';
S.dog.xp = %(xp)s; S.inv = S.inv || {}; S.inv['%(toy)s'] = 5; S.tutorialDone = true; delete S.dog.outfit; S.home = S.home || {}; S.home['%(sp)s'] = S.home['%(sp)s'] || { created: now, items: {} };"""
REC = """() => { window.__pt = []; const t0 = performance.now(); (function tick() { const n = [...document.querySelectorAll('.pr-stage .ptoy')].filter((e) => { const o = parseFloat(getComputedStyle(e).opacity); return o > 0.05; }).length; window.__pt.push([Math.round(performance.now() - t0), n, window.__toyDone ? 1 : 0]); if (!window.__ptStop) requestAnimationFrame(tick); })(); }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(700); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 1, 'Bebe')
        for br in BREEDS:
            for stg in STAGES:
                xp = "{v:80,seg:now,nx:now+864e5,at:now,src:'born',told:1}" if stg == 'young' else "{v:5,seg:now,nx:now+864e5,at:now,src:'born',told:1}"
                key = await pg.evaluate("() => Object.keys(localStorage).find(k => (localStorage.getItem(k)||'').includes('\"dog\"')) || ''")
                await pg.evaluate("([k, body]) => { const S = JSON.parse(localStorage.getItem(k)); (new Function('S', body))(S); S.rev++; window.__skipExitSave = true; localStorage.setItem(k, JSON.stringify(S)); }", [key, SETUP % {'br': br, 'sp': SP.get(br, 'dog'), 'xp': xp, 'toy': TOY}])
                await pg.reload(); await pg.wait_for_timeout(900)
                await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(2200)
                await pg.evaluate("() => { window.__toyDone = null; window.__toyStart = null; window.__ptStop = false; }")
                await pg.evaluate(REC)
                await drag_toy(pg, TOY, 0.7); t0 = time.time()
                while time.time() - t0 < 30:
                    await pg.wait_for_timeout(200)
                    if await pg.evaluate("() => !!window.__toyDone") and time.time() - t0 > 2: break
                await pg.wait_for_timeout(1500); left = await pg.evaluate("() => document.querySelectorAll('.pr-stage .ptoy').length"); await pg.evaluate("() => { window.__ptStop = true; }")
                s = await pg.evaluate("() => window.__pt"); pp = await pg.evaluate("() => window.__playPose || ''")
                dn = [t for t, n, d in s if d]; s = [(t, n) for t, n, d in s]; on = [t for t, n in s if n > 0]; first, last = (on[0], on[-1]) if on else (0, 0)
                gap = 0; run = None
                for t, n in s:
                    if t < first or t > last: continue
                    if n == 0:
                        if run is None: run = t
                    elif run is not None: gap = max(gap, t - run); run = None
                print(f'{br:12s} {stg:6s} toy {TOY}: toy visible {first}-{last}ms  longest gap with no toy = {gap} ms, toyDone at {dn[0] if dn else None}  (pose {pp!r}) errs={errs[:2]}')
        await b.close()
asyncio.run(main())
