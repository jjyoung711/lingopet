import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 360, 'height': 780}, device_scale_factor=2, is_mobile=True, has_touch=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1800); await adopt(pg, 'dog', 3, '유니')
        await pg.evaluate("() => window.__furnTry('bed')"); await pg.wait_for_timeout(900)
        r = await pg.evaluate("() => [...document.querySelectorAll('.pr-hud > .pr-nav, .pr-hud > .study-cta.in-room')].filter(e => e.offsetHeight).map(e => { const q = e.getBoundingClientRect(); return [e.className.replace('study-cta ', '').replace(' in-room', ''), Math.round(q.top), Math.round(q.bottom)]; })")
        print(r, [r[i+1][1] - r[i][2] for i in range(len(r)-1)], errs)
        await pg.screenshot(path='/home/claude/hub/test/shots/side_stack.png')
        await b.close()
asyncio.run(main())
