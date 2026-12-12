import asyncio, sys
from playwright.async_api import async_playwright
tag = sys.argv[1]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(900); await pg.mouse.click(5, 300)
        await pg.click('.hub-shop, .hub-pet'); await pg.wait_for_timeout(1500)
        await pg.click('.j-next'); await pg.wait_for_timeout(300)
        await pg.fill('.j-field input', 'Mina'); await pg.press('.j-field input', 'Enter'); await pg.wait_for_timeout(900)
        shots = []
        for sp in ['dog', 'cat', 'rabbit']:
            await pg.click(f'.j-sp[data-sp="{sp}"]'); await pg.wait_for_timeout(700)
            await pg.click('.j-breed >> nth=0'); await pg.wait_for_timeout(500)
            await pg.screenshot(path=f'shots/j_{tag}_{sp}.png', full_page=True); shots.append(f'shots/j_{tag}_{sp}.png')
        txt = await pg.inner_text('.join'); print(txt.replace('\n', ' | ')[:400]); print('errors', errs)
        await b.close()
asyncio.run(main())
