import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt, INIT
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 412, 'height': 892}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)[:200])); pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await pg.add_style_tag(content='.pc-zoom{display:none!important}') if False else None
        try: await adopt(pg, 'dog', 3, 'Bo')
        except Exception as e: print('adopt note', str(e)[:80])
        
        for _ in range(4):
            if await pg.locator('.tour-skip').count(): await pg.click('.tour-skip', force=True); await pg.wait_for_timeout(400)
            if await pg.locator('.pz-shade').count(): await pg.click('.pz-ok', force=True); await pg.wait_for_timeout(600)
        await pg.click('.study-main', timeout=4000); await pg.wait_for_timeout(900)
        print('lang', await pg.evaluate("() => document.getElementById('app').dataset.screen + ' ' + [...document.querySelectorAll('#app button')].map(c => c.className + ':' + c.innerText.replace(/\\n/g,' ').slice(0,12)).join(' | ')"))
        await pg.click('.ja-lc.ko'); await pg.wait_for_timeout(800)
        await pg.click('.yut-menu'); await pg.wait_for_timeout(900)
        print('games', await pg.evaluate("() => [...document.querySelectorAll('#app .hub-card')].map(c => { const r = c.getBoundingClientRect(); return c.innerText.replace(/\\n/g,' ').slice(0,10) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height); }).join(' | ')"))
        await pg.screenshot(path='/home/claude/hub/test/shots/omok_list.png')
        await pg.click('.omok-card'); await pg.wait_for_timeout(2500)
        print('frames', [f.url[-40:] for f in pg.frames])
        await pg.screenshot(path='/home/claude/hub/test/shots/omok_start.png')
        print(errs[:5])
        await b.close()
asyncio.run(main())
