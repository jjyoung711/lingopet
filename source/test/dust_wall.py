"""Dust: floor dust at random spots (wider floor), wall dust piles up when the room gets dirty, tools can be switched freely while cleaning."""
import asyncio, sys
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
from furn1 import state, put
from toyutil import room
U = 'http://127.0.0.1:8766/'
R = []
def ok(c, label, info=''): print(('PASS ' if c else 'FAIL ') + label + ('  ' + str(info) if info != '' else ''), flush=True); R.append(bool(c))
POS = "() => ({ floor: [...document.querySelectorAll('.pr-dustl > *')].map(e => [parseFloat(e.style.left), parseFloat(e.style.top)]), wall: [...document.querySelectorAll('.pr-wdl > *')].map(e => [parseFloat(e.style.left), parseFloat(e.style.top)]) })"
async def load(pg, rc, dust=True):
    S = await state(pg); d = S['dog']; d['roomClean'] = rc; d['food'] = d['water'] = d['aff'] = d['petClean'] = 100; d['at'] = await pg.evaluate("() => Date.now()"); d['dust'] = []; d['cv'] = 2; d['mess'] = []
    d['messNext'] = d['at'] + 10 * 3600 * 1000
    await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600); await room(pg); await pg.wait_for_timeout(700)
    if await pg.locator('.pr-sleep').is_visible():
        await pg.click('.pr-clock'); await pg.wait_for_timeout(300); n = 0
        while await pg.locator('.pr-sleep').is_visible() and n < 24: await pg.click('.ck-b[data-d="1"]'); await pg.wait_for_timeout(120); n += 1
        await pg.mouse.click(120, 500); await pg.wait_for_timeout(300)
async def center(pg, sel, idx=0):
    return await pg.evaluate("([s, i]) => { const e = document.querySelectorAll(s)[i]; if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }", [sel, idx])
async def vac_all(pg):
    for _ in range(60):
        c = await center(pg, '.pr-dustl > *:not([data-gone])')
        if not c: break
        await pg.mouse.move(min(380, max(6, c[0] - 40)), c[1] + 8); await pg.mouse.down()
        await pg.mouse.move(c[0], c[1] + 8, steps=8); await pg.mouse.move(c[0] + 6, c[1] + 8, steps=2); await pg.wait_for_timeout(500); await pg.mouse.up()
async def dust_all(pg):
    for _ in range(30):
        c = await center(pg, '.pr-wdl > *:not([data-gone])')
        if not c: break
        await pg.mouse.move(min(380, max(6, c[0] - 20)), c[1] + 6); await pg.mouse.down()
        for i in range(14): await pg.mouse.move(min(384, max(4, c[0] + (20 if i % 2 else -20))), c[1] + 6 + (i % 3) * 3, steps=3)
        await pg.wait_for_timeout(500); await pg.mouse.up(); await pg.wait_for_timeout(200)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1');localStorage.setItem('lp-tour','1');}catch(e){}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 1, 'Yuni'); await room(pg)
        # ---- A. positions are random and wall dust only shows up when the room is dirty
        await load(pg, 90); a = await pg.evaluate(POS)
        ok(len(a['floor']) >= 1 and len(a['wall']) == 0, 'A1. a little dirty (90): floor dust only, no wall dust', (len(a['floor']), len(a['wall'])))
        await load(pg, 0); a = await pg.evaluate(POS); await load(pg, 0); a2 = await pg.evaluate(POS)
        ok(len(a['floor']) + len(a['wall']) == 20 and len(a['wall']) >= 1, 'A2. very dirty (0): 20 pieces in all, some on the wall', (len(a['floor']), len(a['wall'])))
        ok(a['floor'] != a2['floor'] and a['wall'] != a2['wall'], 'A3. new dust lands at different spots every time', (a['wall'][:3], a2['wall'][:3]))
        ys = [y for x, y in a['floor'] + a2['floor']]
        ok(min(ys) < 80 and max(ys) <= 97.5, 'A4. floor dust now spreads above the old bottom strip too (y from %.0f to %.0f)' % (min(ys), max(ys)), (min(ys), max(ys)))
        ok(all(14 <= y <= 48 and 15 <= x <= 85 for x, y in a['wall'] + a2['wall']), 'A5. wall dust stays on the wall area', (a['wall'] + a2['wall'])[:6])
        await load(pg, 0); first = await pg.evaluate(POS)
        await pg.reload(); await pg.wait_for_timeout(2600); await room(pg); await pg.wait_for_timeout(600)
        ok(await pg.evaluate(POS) == first, 'A6. spots are saved: same after reload')
        # ---- B. cleaning: tools can be switched freely, either order
        n0 = len(first['floor']) + len(first['wall'])
        await pg.click('.pr-bar [data-k="clean"]', force=True); await pg.wait_for_timeout(1500)
        chips = await pg.evaluate("() => [...document.querySelectorAll('.cl-steps .b3-step')].map(c => [c.dataset.s, c.style.display !== 'none', c.classList.contains('on')])")
        ok(chips == [['vac', True, True], ['dust', True, False]], 'B1. both tool chips shown, vacuum first (floor dust exists)', chips)
        await pg.click('.cl-steps .b3-step[data-s="dust"]'); await pg.wait_for_timeout(1400)
        st = await pg.evaluate("() => ({ du: !!document.querySelector('.pr-duster') && !document.querySelector('.pr-duster').hidden, vac: document.querySelector('.pr-vac') ? document.querySelector('.pr-vac').hidden : null, on: document.querySelector('.cl-steps .b3-step.on').dataset.s })")
        ok(st['du'] and st['vac'] and st['on'] == 'dust', 'B2. tap Dust chip → duster comes, vacuum leaves (even with floor dust left)', st)
        rc0 = await pg.evaluate("() => __pet.S.dog.roomClean")
        await dust_all(pg); await pg.wait_for_timeout(600)
        left = await pg.evaluate(POS); rc1 = await pg.evaluate("() => __pet.S.dog.roomClean")
        ok(len(left['wall']) == 0 and len(left['floor']) == len(first['floor']), 'B3. wall dust all wiped, floor dust untouched', (len(left['wall']), len(left['floor'])))
        ok(abs((rc1 - rc0) - 5 * len(first['wall'])) < 0.6, 'B4. each wall dust is worth +5 like floor dust', (rc0, rc1, len(first['wall'])))
        st = await pg.evaluate("() => ({ on: document.querySelector('.cl-steps .b3-step.on').dataset.s, du: !document.querySelector('.pr-duster').hidden })")
        ok(st['on'] == 'vac' and not st['du'], 'B5. wall done → switched to the vacuum by itself', st)
        await vac_all(pg)
        for _ in range(40):
            await pg.wait_for_timeout(500)
            if await pg.evaluate("() => document.querySelector('.pr-panel').hidden && !document.querySelector('.pr-bar').classList.contains('busy')"): break
        fin = await pg.evaluate("() => ({ rc: __pet.S.dog.roomClean, dust: __pet.S.dog.dust.length, floor: document.querySelectorAll('.pr-dustl > *').length, wall: document.querySelectorAll('.pr-wdl > *').length, done: window.__cleanDone || 0 })")
        ok(fin['rc'] >= 99.5 and fin['dust'] == 0 and fin['floor'] == 0 and fin['wall'] == 0 and fin['done'] >= 1, 'B6. all clean → room 100, no dust left anywhere', fin)
        # ---- C. other order + cancel restores wall dust
        await load(pg, 0); w1 = await pg.evaluate(POS)
        await pg.click('.pr-bar [data-k="clean"]', force=True); await pg.wait_for_timeout(1500)
        await vac_all(pg); await pg.wait_for_timeout(800)
        st = await pg.evaluate("() => ({ on: document.querySelector('.cl-steps .b3-step.on').dataset.s, floor: document.querySelectorAll('.pr-dustl > *').length })")
        ok(st['on'] == 'dust' and st['floor'] == 0, 'C1. vacuum first → floor done → duster comes by itself', st)
        c = await center(pg, '.pr-wdl > *:not([data-gone])')
        await pg.mouse.move(c[0] - 20, c[1] + 6); await pg.mouse.down()
        for i in range(14): await pg.mouse.move(c[0] + (20 if i % 2 else -20), c[1] + 6 + (i % 3) * 3, steps=3)
        await pg.wait_for_timeout(700); await pg.mouse.up()
        await pg.click('.cl-steps .b3-x'); await pg.wait_for_timeout(1500)
        back = await pg.evaluate(POS)
        ok(sorted(map(tuple, back['wall'])) == sorted(map(tuple, w1['wall'])) and sorted(map(tuple, back['floor'])) == sorted(map(tuple, w1['floor'])), 'C2. cancel (✕) puts every floor and wall dust back where it was', (len(back['wall']), len(w1['wall'])))
        ok(not errs, 'no page errors', errs[:2])
        await b.close()
    print('RESULT', sum(R), '/', len(R))
asyncio.run(main())
