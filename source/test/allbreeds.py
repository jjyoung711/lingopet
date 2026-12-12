"""Every breed × every expression in its room: one cell, feet on one line, nothing outside the stage."""
import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import adopt, INIT
from expr import SET, INFO, MAN, K, room
from PIL import Image
OUT = '/home/claude/hub/test/shots/'
BREEDS = [('dog', 5), ('cat', 4), ('hamster', 2), ('rabbit', 2)]
STATES = [('normal', {}), ('happy', {}), ('dirty', {'petClean': 30}), ('hungry', {'food': 30}), ('thirsty', {'water': 30}), ('lonely', {'aff': 30})]
VP = (sys.argv[1] if len(sys.argv) > 1 else '390x844')
W, H = map(int, VP.split('x'))
async def main():
    full = {'food': 90, 'water': 90, 'petClean': 90, 'roomClean': 95, 'aff': 90}
    rows = []; bad = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for sp, n in BREEDS:
            for nth in range(n):
                ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=1, has_touch=True, is_mobile=True)
                await ctx.add_init_script(INIT)
                pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
                await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(900); await pg.mouse.click(5, 300)
                await adopt(pg, sp, nth, 'Coco')
                row = []; feet = set(); breed = None
                for e, v in STATES:
                    await pg.evaluate(SET, [K, {'dog': {**full, **v}, 'owned': {'collar': True}}])
                    i = await room(pg, 2600)
                    if e == 'happy':
                        await pg.click('.pr-bar [data-k="pet"]', force=True); await pg.wait_for_timeout(1250); i = await pg.evaluate(INFO, MAN)
                    breed = await pg.get_attribute('.rm-dog .pet-spr', 'data-sheet')
                    st = await pg.locator('.pr-stage').bounding_box()
                    path = OUT + f'tmp_{breed}_{e}.png'
                    await pg.screenshot(path=path, clip=st); row.append(path)
                    feet.add(i['feetY']); m = i['inStage']
                    if i['expr'] != e or i['sprites'] != 1 or m['left'] < 0 or m['right'] < 0 or m['top'] < 0: bad.append((breed, e, i['expr'], i['sprites'], m))
                print(breed, 'feetY', sorted(feet), 'margins(last)', i['inStage'], 'errors', errs[:2])
                if max(feet) - min(feet) > 1.5: bad.append((breed, 'feet moved', sorted(feet)))
                rows.append(row); await ctx.close()
        await b.close()
    tw, th = Image.open(rows[0][0]).size; s = 0.5
    M = Image.new('RGB', (int(tw * s) * 6, int(th * s) * len(rows)), 'white')
    for r, row in enumerate(rows):
        for c, f in enumerate(row): M.paste(Image.open(f).resize((int(tw * s), int(th * s)), Image.LANCZOS), (c * int(tw * s), r * int(th * s)))
    M.save(OUT + f'all_breeds_{VP}.png'); print('problems:', bad)
asyncio.run(main())
