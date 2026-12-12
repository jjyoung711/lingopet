import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt, INIT as INIT0
from PIL import Image
INIT = INIT0 + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {}"
VW, VH = int(sys.argv[1]), int(sys.argv[2])
CASES = json.loads(sys.argv[3])   # [[breed, stage, bottleId, [x,y], bowlId, [x,y]|null], ...]
SETUP = """
S.dog.breed = '%(br)s'; const now = Date.now(); S.dog.born = now; S.dog.at = now; S.dog.petClean = 90; S.dog.food = 30; S.dog.water = 30; S.dog.aff = 50; S.dog.status = 'home';
S.dog.xp = %(xp)s; S.inv = S.inv || {}; S.inv.food = 9; S.inv.water = 9; S.tutorialDone = true;
S.home = S.home || {}; const items = {};
items['%(bid)s'] = { sp: 'hamster', slot: 'bottle', at: now, pos: %(bpos)s };
items['%(did)s'] = { sp: 'hamster', slot: 'dish', at: now%(dpos)s };
S.home.hamster = { created: now, items, hamsterCareSetup: 1 };
"""
async def one(b, br, stage, bid, bpos, did, dpos, n):
    ctx = await b.new_context(viewport={'width': VW, 'height': VH}, device_scale_factor=3, has_touch=True, is_mobile=True)
    await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(700); await pg.mouse.click(5, 300)
    await adopt(pg, 'hamster', 0, 'Bebe')
    xp = "{v:80,seg:now,nx:now+864e5,at:now,src:'born',told:1}" if stage == 'young' else "{v:5,seg:now,nx:now+864e5,at:now,src:'born',told:1}"
    key = await pg.evaluate("() => Object.keys(localStorage).find(k => (localStorage.getItem(k)||'').includes('\"dog\"')) || ''")
    await pg.evaluate("([k, body]) => { const S = JSON.parse(localStorage.getItem(k)); (new Function('S', body))(S); S.rev++; window.__skipExitSave = true; localStorage.setItem(k, JSON.stringify(S)); }",
        [key, SETUP % {'br': br, 'xp': xp, 'bid': bid, 'bpos': json.dumps(bpos), 'did': did, 'dpos': (', pos: ' + json.dumps(dpos)) if dpos else ''}])
    await pg.reload(); await pg.wait_for_timeout(900)
    await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(2200)
    box = await pg.evaluate("() => { const e = document.querySelector('.f-bottle'); const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }")
    await pg.locator('.pr-bar .it[data-k="water"]').click(force=True)
    got = {}; phases = []
    for i in range(70):
        await pg.wait_for_timeout(100)
        f = await pg.evaluate("() => window.__feed ? window.__feed.phase : null")
        if f and f not in phases: phases.append(f)
        if f == 'pour' and 'pour' not in got:
            await pg.wait_for_timeout(560); got['pour'] = 1
            await pg.screenshot(path=f'shots/pos_{n}_pour.png')
        if f == 'drink' and 'drink' not in got:
            await pg.wait_for_timeout(420); got['drink'] = 1
            await pg.screenshot(path=f'shots/pos_{n}_drink.png')
        if f == 'done': break
    for k in ('pour', 'drink'):
        try:
            im = Image.open(f'shots/pos_{n}_{k}.png'); s = 3
            x0 = max(0, int((box[0] - 70) * s)); y0 = max(0, int((box[1] - 40) * s)); x1 = min(im.width, int((box[0] + box[2] + 110) * s)); y1 = min(im.height, int((box[1] + box[3] + 110) * s))
            im.crop((x0, y0, x1, y1)).save(f'shots/pos_{n}_{k}_crop.png')
        except Exception as e: errs.append('crop ' + k + str(e)[:60])
    await ctx.close(); return {'n': n, 'case': [br, stage, bid, bpos], 'phases': phases, 'box': [round(v) for v in box], 'errs': errs[:3]}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for n, c in enumerate(CASES):
            print(json.dumps(await one(b, *c, n=n), ensure_ascii=False))
        await b.close()
asyncio.run(main())
