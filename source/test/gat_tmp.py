import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt, INIT
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 411, 'height': 890}, device_scale_factor=2, is_mobile=True, has_touch=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1800); await adopt(pg, 'dog', int(sys.argv[1]) if len(sys.argv) > 1 else 3, 'Max')
        print('breed', await pg.evaluate("() => JSON.parse(localStorage.getItem('korean-study-guest-v1')).dog.breed"))
        await pg.click('.pr-nav button[data-k="shop"]'); await pg.wait_for_timeout(900); await pg.click('.sh-tabs button[data-k="wear"]'); await pg.wait_for_timeout(700)
        await pg.locator('.wr-card[data-id="kr-gat"] .wr-pic').click(); await pg.wait_for_timeout(900)
        await pg.locator('.wr-fig').screenshot(path='/home/claude/hub/test/shots/gat_shop.png')
        print(await pg.evaluate("""() => { const f = document.querySelector('.wr-fig .hf-frame'), sp = f && f.firstElementChild, L = f && f.closest('.pa-l');
          return f && { hidden: f.hidden, tf: f.style.transform, frame: f.dataset.frame, tile: sp.getAttribute('style'), layer: L.getAttribute('style'), pose: JSON.stringify(L.petAccPose || null), fr: f.getBoundingClientRect().toJSON(), fig: document.querySelector('.wr-fig').getBoundingClientRect().toJSON() }; }"""))
        print(errs); await b.close()
asyncio.run(main())
