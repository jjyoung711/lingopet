"""probe: decor preview sheet for a new floor + the room while the pet sleeps (new furniture placed)."""
import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt, INIT
from furn1 import state, put
PRE = { 'dog': 'dog', 'cat': 'cat', 'rabbit': 'rab', 'hamster': 'ham' }
async def main():
    sp, style = sys.argv[1], sys.argv[2]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600); await adopt(pg, sp, 0, 'Bo')
        S = await state(pg); S['coins']['balance'] = 3000; pre = PRE[sp]; now = await pg.evaluate("() => Date.now()"); hr = await pg.evaluate("() => new Date().getHours()")
        S['home'] = S.get('home') or {}; S['home'][sp] = {'items': {}}
        for ln, slot in (('house', 'backL'), ('bed', 'floorL' if sp in ('cat', 'hamster') else 'backR'), ('bowl' if sp == 'hamster' else 'bowls', 'dish')): S['home'][sp]['items'][f'{pre}.{ln}.{style}'] = {'sp': sp, 'slot': slot, 'at': now}
        S['deco'] = {'wall': f'wall-{style}', 'floor': 'floor-default', 'owned': {f'wall-{style}': now}}
        S['dog']['start'] = hr; S['clock'] = {'start': hr}
        await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600); await pg.click('#btnPet'); await pg.wait_for_timeout(1800)
        if await pg.locator('.pr-tut .ok').count() and await pg.locator('.pr-tut').is_visible(): await pg.click('.pr-tut .ok'); await pg.wait_for_timeout(300)
        await pg.click('.pr-nav [data-k="shop"]'); await pg.wait_for_timeout(800); await pg.click('.sh-tabs [data-k="decor"]'); await pg.wait_for_timeout(450)
        await pg.click(f'.sty-chip[data-k="{style}"]'); await pg.wait_for_timeout(300); await pg.click(f'.sh-deco[data-d="floor-{style}"] .dc-prev'); await pg.wait_for_timeout(900)
        await pg.screenshot(path=f'shots/c_{sp}_{style}_prev.png')
        print(await pg.evaluate("() => { const w = document.querySelector('.dc-room .w'), f = document.querySelector('.dc-room .f'); const g = e => { const c = getComputedStyle(e), r = e.getBoundingClientRect(); return [e.className, c.backgroundImage.slice(-36), c.backgroundSize, c.backgroundRepeat, Math.round(r.width), Math.round(r.height)]; }; return [g(w), g(f)]; }"))
        # asleep: move the day so that now is outside the 12 h awake window
        S = await state(pg); S['dog']['start'] = (hr + 13) % 24; S['clock'] = {'start': (hr + 13) % 24}
        await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600); await pg.click('#btnPet'); await pg.wait_for_timeout(2600)
        await pg.screenshot(path=f'shots/c_{sp}_{style}_sleep.png')
        print(await pg.evaluate("() => [document.querySelector('.pr-room') && document.querySelector('.pr-room').className, !!document.querySelector('.pr-sleep, .pr-zz, .sleeping'), document.body.innerText.match(/sleep|Sleep|Zz|wake/g)]"), errs[:2])
        await b.close()
asyncio.run(main())
