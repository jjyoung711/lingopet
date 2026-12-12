import asyncio
from playwright.async_api import async_playwright
from coins import INIT
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 412, 'height': 892}, device_scale_factor=1, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)[:400])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(3000)
        await pg.screenshot(path='/home/claude/hub/test/shots/dbg1.png'); print(errs[:6]); print(await pg.evaluate("() => document.body.innerText.slice(0,200)"))
        await b.close()
asyncio.run(main())
