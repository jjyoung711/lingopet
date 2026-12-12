import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt, INIT as INIT0
INIT = INIT0 + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {}"
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8766
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page()
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(700); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 1, 'Bebe'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path=f'shots/rail_{PORT}.png')
        info = await pg.evaluate("() => [...document.querySelectorAll('.pr-hud > *')].filter(e => e.offsetHeight).map(e => [e.className.toString().slice(0,40), e.getAttribute('aria-label')||'', Math.round(e.getBoundingClientRect().x), Math.round(e.getBoundingClientRect().y), Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)])")
        for r in info: print(r)
        await b.close()
asyncio.run(main())
