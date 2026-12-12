import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
from expr import SET, INFO, MAN, K, room
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for sp, nth in [('dog', 4), ('rabbit', 0), ('cat', 1)]:
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
            await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(900); await pg.mouse.click(5, 300)
            await adopt(pg, sp, nth, 'Coco')
            await pg.evaluate(SET, [K, {'dog': {'food': 90, 'water': 90, 'petClean': 90, 'roomClean': 95, 'aff': 50}, 'owned': {'ball': True, 'bone': True, 'collar': True}}])
            i = await room(pg, 2600); mins = []
            for rnd in range(2):
                await pg.click('.pr-bar [data-k="ball"]', force=True)
                for t in range(14):
                    await pg.wait_for_timeout(200); j = await pg.evaluate(INFO, MAN); m = j['inStage']; mins.append((min(m['left'], m['right']), j['expr']))
                await pg.wait_for_timeout(1200)
            br = await pg.get_attribute('.rm-dog .pet-spr', 'data-sheet')
            ex = [e for _, e in mins]
            print(br, 'ball x2: min side margin', min(x for x, _ in mins), 'px | faces during play:', ''.join(e[0] for e in ex))
            await pg.screenshot(path=f'shots/e6_ball_{br}.png')
            await pg.click('.pr-bar [data-k="bone"]', force=True); await pg.wait_for_timeout(1500)
            await pg.screenshot(path=f'shots/e7_chew_{br}.png'); await pg.wait_for_timeout(2600)
            j = await pg.evaluate(INFO, MAN); print('   after chew toy:', j['expr'], j['vals']['aff'])
            for w in (320, 300, 430):
                await pg.set_viewport_size({'width': w, 'height': 760}); await pg.wait_for_timeout(500)
                j = await pg.evaluate(INFO, MAN); m = j['inStage']; print(f'   resize {w}: margins L{m["left"]} R{m["right"]} T{m["top"]} stage {m["stageW"]}')
            print('   errors', errs[:3]); await ctx.close()
        await b.close()
asyncio.run(main())
