import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:600])); pg.on('console', lambda m: errs.append('C:'+m.text) if m.type=='error' else None)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await pg.screenshot(path='shots/d0.png')
        try: await adopt(pg, 'dog', 0, 'Coco')
        except Exception as e: print('adopt err', str(e)[:200])
        await pg.screenshot(path='shots/d1.png')
        await pg.reload(); await pg.wait_for_timeout(1200); await pg.click('#btnMe'); await pg.wait_for_timeout(1500); await pg.screenshot(path='shots/d2.png'); print(await pg.evaluate('() => !!document.querySelector(".pr-stage")'))
        print(errs[:6])
        await b.close()
asyncio.run(main())
