import asyncio
from playwright.async_api import async_playwright
from coins import adopt
from match2 import FAKE, open_unit
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844})
        await ctx.add_init_script(FAKE); pg = await ctx.new_page(); await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(900); await pg.mouse.click(5, 300); await adopt(pg, 'dog', 1, 'Bo')
        await open_unit(pg, 4)
        f = "() => { const e = document.activeElement; return e && e.classList.contains('wm-card') ? [+e.dataset.k, e.style.left, e.style.top] : null; }"
        await pg.locator('.wm-card').first.focus(); seq = [await pg.evaluate(f)]
        for k in ['ArrowRight', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp']:
            await pg.keyboard.press(k); seq.append(await pg.evaluate(f))
        print(seq)
        await pg.keyboard.press('Space'); await pg.wait_for_timeout(500)
        print('PASS' if await pg.locator('.wm-card.up').count() == 1 else 'FAIL', 'Space flips the focused card; arrows move', len({s[0] for s in seq}))
        await b.close()
asyncio.run(main())
