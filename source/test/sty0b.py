import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import adopt, INIT
from furn1 import state, put
PRE = { 'dog': 'dog', 'cat': 'cat', 'rabbit': 'rab', 'hamster': 'ham' }
async def main():
    sp, style = sys.argv[1], sys.argv[2]; W, H = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (390, 844)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=W < 800, is_mobile=W < 800)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300])); bad = []; pg.on('response', lambda r: bad.append(r.url[-40:]) if r.status >= 400 and ('furn' in r.url or 'deco' in r.url) else None)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600); await adopt(pg, sp, 0, 'Bo')
        S = await state(pg); S['coins']['balance'] = 3000; pre = PRE[sp]; now = await pg.evaluate("() => Date.now()")
        S['home'] = S.get('home') or {}; S['home'][sp] = {'items': {}}
        for ln, slot in (('house', 'backL'), ('bed', 'floorL' if sp in ('cat', 'hamster') else 'backR'), ('bowl' if sp == 'hamster' else 'bowls', 'dish')): S['home'][sp]['items'][f'{pre}.{ln}.{style}'] = {'sp': sp, 'slot': slot, 'at': now}
        S['deco'] = {'wall': f'wall-{style}', 'floor': f'floor-{style}' if style in ('brick_pop', 'cozy_cabin', 'pure_white', 'jungle_haven') else 'floor-default', 'owned': {f'wall-{style}': now, f'floor-{style}': now}}
        S['dog']['start'] = (await pg.evaluate("() => new Date().getHours()")) % 24; S['clock'] = {'start': S['dog']['start']}
        await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600); await pg.click('#btnPet'); await pg.wait_for_timeout(2400)
        if await pg.locator('.pr-tut .ok').count() and await pg.locator('.pr-tut').is_visible(): await pg.click('.pr-tut .ok'); await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'shots/n_{sp}_{style}_{W}.png')
        print(await pg.evaluate("() => { const w = document.querySelector('.pr-wall'), f = document.querySelector('.pr-floorl'); const cw = getComputedStyle(w), cf = getComputedStyle(f); return [w.className, cw.backgroundSize, cw.backgroundRepeat, f.className, cf.backgroundSize, cf.backgroundRepeat, Math.round(w.getBoundingClientRect().height), Math.round(f.getBoundingClientRect().height)]; }"), errs[:2], bad[:3])
        await b.close()
asyncio.run(main())
