import asyncio, sys
from playwright.async_api import async_playwright
from PIL import Image
from coins import adopt
U = 'http://127.0.0.1:8766/'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for sp, nth in [('dog', 3), ('cat', 0), ('rabbit', 1), ('hamster', 0)]:
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
            pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:220]))
            await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2200); await adopt(pg, sp, nth)
            if await pg.evaluate("() => document.querySelector('#app').dataset.screen") != 'room': await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1500)
            await pg.evaluate("() => window.__petNap(false)")
            ids = await pg.evaluate("() => window.__houseIds()"); tiles = []
            for hid in ids:
                await pg.evaluate(f"() => window.__placeHouse('{hid}')"); await pg.wait_for_timeout(300)
                await pg.evaluate("() => window.__goHouse(false)"); await pg.wait_for_timeout(4300)
                r = await pg.evaluate(f"() => {{ const e = document.querySelector('.f-item[data-id=\"{hid}\"]'); const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; }}")
                await pg.screenshot(path='/tmp/pk.png'); im = Image.open('/tmp/pk.png').crop(tuple(int(v * 2) for v in r)); im.thumbnail((220, 220)); tiles.append((hid, im))
                st = await pg.evaluate("() => window.__furnState()")
                if not st['peek']: print('NO PEEK', hid, st)
                await pg.evaluate("() => window.__leaveHouse()"); await pg.wait_for_timeout(2500)
            S = 230; cols = 6; rows = (len(tiles) + cols - 1) // cols; O = Image.new('RGB', (S * cols, S * rows), (70, 70, 80))
            from PIL import ImageDraw
            for i, (hid, im) in enumerate(tiles): O.paste(im, ((i % cols) * S + 5, (i // cols) * S + 5)); ImageDraw.Draw(O).text(((i % cols) * S + 4, (i // cols) * S + S - 14), hid, fill=(255, 255, 0))
            O.save(f'/tmp/peek_{sp}.png'); print(sp, len(tiles), errs[:2]); await ctx.close()
        await b.close()
asyncio.run(main())
