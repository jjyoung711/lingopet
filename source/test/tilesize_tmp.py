import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 411, 'height': 890}, device_scale_factor=2.625, is_mobile=True, has_touch=True)
        await ctx.add_init_script(INIT + ';window.__voiceLog = [];'); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1800); await adopt(pg, 'dog', 0, 'Max')
        async def size(): return await pg.evaluate("() => { const c = [...document.querySelectorAll('.sw-card')].find(c => { const r = c.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight / 2; }); return c ? [...c.querySelectorAll('.be-t')].map(t => [t.textContent, Math.round(t.getBoundingClientRect().width)]) : null; }")
        # Japanese: Everyday Objects
        await pg.evaluate("() => document.getElementById('btnWork').click()"); await pg.wait_for_timeout(700)
        await pg.click('.ja-lc.ja'); await pg.wait_for_timeout(700); await pg.click('.ja-voc'); await pg.wait_for_timeout(900)
        await pg.locator('.toc-card').nth(2).click(); await pg.wait_for_timeout(700); await pg.click('.sw-mode'); await pg.wait_for_timeout(1500)
        print('japanese tiles', await size())
        st = pg.locator('button:has-text("Tap to start")')
        if await st.count(): await st.first.click(); await pg.wait_for_timeout(1500)
        await pg.evaluate("() => { window.__voiceLog = []; }")
        vis = await pg.evaluate("() => { const c = [...document.querySelectorAll('.sw-card')].find(c => { const r = c.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight / 2; }); return [...c.querySelectorAll('.jv-tiles .be-t')].map(t => { const r = t.getBoundingClientRect(); return [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)]; }); }")
        for x, y in vis: await pg.mouse.click(x, y); await pg.wait_for_timeout(120)
        await pg.wait_for_timeout(600)
        print('voice events', [(e['ev'], e['text']) for e in await pg.evaluate("() => window.__voiceLog")][:12])
        await pg.screenshot(path='/home/claude/hub/test/shots/jv_tilesize.png'); print('errors', errs)
        await b.close()
asyncio.run(main())
