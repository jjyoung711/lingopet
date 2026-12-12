"""204단계 확인: 그레이하운드 졸업 출발 — 세 컷 걸음 A→B→C→B"""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
SHOT = '/home/claude/hub/test/shots/'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1800); await adopt(pg, 'dog', 4, 'Pepper')
        await pg.goto('http://127.0.0.1:8766/index.html#grad-try'); await pg.wait_for_timeout(2600)
        if await pg.locator('.gy-go').count(): await pg.click('.gy-go'); await pg.wait_for_timeout(2600)
        await pg.click('.gy-ready'); await pg.wait_for_timeout(1500)
        await pg.click('.grad-cta'); await pg.wait_for_timeout(900); await pg.click('.gt-buy')
        seq = []
        for i in range(14):
            await pg.wait_for_timeout(100)
            s = await pg.evaluate("() => { const w = document.querySelector('.gf-walk'); return w ? (w.style.backgroundPosition || '') : 'none'; }")
            if not seq or seq[-1] != s: seq.append(s)
            if i == 7: await pg.screenshot(path=SHOT + 'gf_walk_grey.png')
        print('walk positions', seq)
        print('errors', errs); await b.close()
asyncio.run(main())
