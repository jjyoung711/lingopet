import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        bad = []; pg.on('response', lambda r: bad.append(r.url[-40:]) if r.status >= 400 else None)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1800); await adopt(pg, 'dog', 0, 'Max')
        await pg.click('.walk-cta'); await pg.wait_for_timeout(1200)
        await pg.screenshot(path='/home/claude/hub/test/shots/bag_walk.png')
        print('walk bag img', await pg.evaluate("() => [...document.querySelectorAll('img.bag-ic')].map(i => [i.naturalWidth, Math.round(i.getBoundingClientRect().width)])"))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2200)
        await pg.click('.pr-nav button[data-k="shop"]'); await pg.wait_for_timeout(900)
        tabs = await pg.evaluate("() => [...document.querySelectorAll('.sh-tabs button')].map(b => b.dataset.k)"); print('tabs', tabs)
        for k in tabs:
            await pg.click(f'.sh-tabs button[data-k="{k}"]'); await pg.wait_for_timeout(600)
            if await pg.locator('.sh-bag').count(): await pg.locator('.sh-bag').scroll_into_view_if_needed(); await pg.locator('.sh-bag').screenshot(path='/home/claude/hub/test/shots/bag_shop.png'); print('shop bag in', k, await pg.evaluate("() => { const i = document.querySelector('.sh-bag img.bag-ic'); return i && [i.naturalWidth, Math.round(i.getBoundingClientRect().width)]; }")); break
        print(errs, bad)
        await b.close()
asyncio.run(main())
