import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import adopt, INIT
from furn1 import state, put
async def main():
    sp = sys.argv[1] if len(sys.argv) > 1 else 'dog'; style = sys.argv[2] if len(sys.argv) > 2 else 'gothic'
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:400])); bad = []; pg.on('response', lambda r: bad.append(r.url[-40:]) if r.status >= 400 else None)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600)
        await adopt(pg, sp, 0, 'Bo'); S = await state(pg); S['coins']['balance'] = 3000; await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600)
        await pg.click('#btnPet'); await pg.wait_for_timeout(1500)
        if await pg.locator('.pr-tut .ok').count() and await pg.locator('.pr-tut').is_visible(): await pg.click('.pr-tut .ok')
        await pg.click('.pr-nav [data-k="shop"]'); await pg.wait_for_timeout(800); await pg.click('.sh-tabs [data-k="furniture"]'); await pg.wait_for_timeout(600)
        await pg.screenshot(path=f'shots/sty_{sp}_all.png', full_page=False)
        print('chips', await pg.evaluate("() => [...document.querySelectorAll('.sty-chip')].map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : ''))"))
        print('all', await pg.evaluate("() => [...document.querySelectorAll('.sh-line')].map(r => r.querySelector('h4').textContent + ':' + r.querySelectorAll('.sh-tier').length)"))
        await pg.click(f'.sty-chip[data-k="{style}"]'); await pg.wait_for_timeout(500)
        print(style, await pg.evaluate("() => [...document.querySelectorAll('.sh-tier')].map(c => c.title)"))
        await pg.screenshot(path=f'shots/sty_{sp}_{style}.png')
        for k in range(3): await pg.click('.sh-tier .buy >> nth=0'); await pg.wait_for_timeout(900)
        await pg.click('.sh-tabs [data-k="decor"]'); await pg.wait_for_timeout(600)
        print('decor', await pg.evaluate("() => [document.querySelector('.sty-chip[aria-pressed=true]').textContent, [...document.querySelectorAll('.sh-line')].map(r => r.querySelector('h4').textContent + ':' + [...r.querySelectorAll('.sh-deco b')].map(b => b.textContent).join(',') + (r.querySelector('.sty-none') ? r.querySelector('.sty-none').textContent : ''))]"))
        await pg.click('.sh-deco .dc-buy >> nth=0'); await pg.wait_for_timeout(1000)
        await pg.screenshot(path=f'shots/sty_{sp}_decor.png')
        await pg.evaluate("() => { window.__skipExitSave = false; }"); await pg.click('#btnPet'); await pg.wait_for_timeout(2200)
        await pg.screenshot(path=f'shots/sty_{sp}_room.png')
        S = await state(pg); print('home', S['home'][sp]['items'], S['deco'], S['coins']['balance'])
        print('wall', await pg.evaluate("() => { const w = document.querySelector('.pr-wall'); return [document.querySelector('#app').dataset.screen, w ? getComputedStyle(w).backgroundImage.slice(-40) : null]; }"), 'errs', errs[:3], 'bad', bad[:4])
        await b.close()
asyncio.run(main())
