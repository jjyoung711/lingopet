import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt, INIT as INIT0
INIT = INIT0 + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {}"
PORT = 8766
VW = int(sys.argv[1]) if len(sys.argv) > 1 else 390
VH = int(sys.argv[2]) if len(sys.argv) > 2 else 844
SETUP = """
const T = window.__cabT(); const {FURN, HOME_SLOTS} = T; const now = Date.now();
S.dog.breed = '%(br)s'; S.dog.born = now; S.dog.at = now; S.dog.petClean = 90; S.dog.food = 30; S.dog.water = 30; S.dog.aff = 50; S.dog.status = 'home';
S.dog.xp = %(xp)s; S.inv = S.inv || {}; S.inv.food = 9; S.inv.water = 9; S.tutorialDone = true;
S.home = S.home || {}; const items = {};
%(items)s
S.home.hamster = { created: now, items };
"""
async def go(b, br, stage, items_js, tag, shots=True, kinds=('water','food'), extra=None):
    ctx = await b.new_context(viewport={'width': VW, 'height': VH}, device_scale_factor=2, has_touch=True, is_mobile=True)
    await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)[:200]))
    pg.on('console', lambda m: errs.append('C:' + m.text[:160]) if m.type == 'error' else None)
    await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(700); await pg.mouse.click(5, 300)
    await adopt(pg, 'hamster', 0, 'Bebe')
    xp = "{v:80,seg:now,nx:now+864e5,at:now,src:'born',told:1}" if stage == 'young' else "{v:5,seg:now,nx:now+864e5,at:now,src:'born',told:1}"
    await pg.evaluate("([k, body]) => { const S = JSON.parse(localStorage.getItem(k)); (new Function('S', body))(S); S.rev++; window.__skipExitSave = true; localStorage.setItem(k, JSON.stringify(S)); }",
        ['korean-study-game-v3' if False else await pg.evaluate("() => Object.keys(localStorage).find(k => /pet|korean|lingo/i.test(k) && (localStorage.getItem(k)||'').includes('\"dog\"')) || ''"), SETUP % {'br': br, 'xp': xp, 'items': items_js}])
    await pg.reload(); await pg.wait_for_timeout(900)
    await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(2200)
    out = {'tag': tag, 'br': br, 'stage': stage}
    out['items'] = await pg.evaluate("() => { const S = window.__cabT().Pet ? null : null; return [...document.querySelectorAll('.pr-stage .f-item')].map(e => [e.dataset.id, e.dataset.slot, (e.querySelector('img')||{}).src && e.querySelector('img').src.split('/').slice(-2).join('/')]); }")
    for kind in kinds:
        await pg.evaluate("() => { window.__feed = null; }")
        before = await pg.evaluate("() => { const S = window.__cabT().S || null; return null; }")
        await pg.locator(f'.pr-bar .it[data-k="{kind}"]').click(force=True)
        seen = []; shot = {}
        for i in range(90):
            await pg.wait_for_timeout(150)
            f = await pg.evaluate("() => window.__feed ? window.__feed.phase : null")
            if f and (not seen or seen[-1] != f):
                seen.append(f)
            if shots and f in ('pour', 'approach', 'drink', 'eat') and f not in shot:
                await pg.wait_for_timeout(260 if f in ('pour',) else 330); shot[f] = 1
                await pg.screenshot(path=f'shots/ham_{tag}_{br}_{stage}_{kind}_{f}.png', clip={'x': 0, 'y': 250, 'width': VW, 'height': 360})
            if f == 'done': break
        await pg.wait_for_timeout(1500)
        out[kind] = {'phases': seen}
    out['errs'] = errs[:6]
    await ctx.close(); return out
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for br in ('hamster', 'djungarian'):
            for stage in ('young', 'baby'):
                print(json.dumps(await go(b, br, stage, "", 'starter'), ensure_ascii=False))
        await b.close()
asyncio.run(main())
