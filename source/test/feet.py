"""Feet line and stage margins per expression with animations frozen, at several screen sizes."""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
from expr import SET, INFO, MAN, K, room
FREEZE = "document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '*,*::before,*::after{animation:none!important;transition:none!important}'; document.head.appendChild(s); });"
BREEDS = [('dog', 4), ('cat', 0), ('hamster', 1), ('rabbit', 0), ('rabbit', 1), ('dog', 0)]
EXS = [('normal', {}), ('dirty', {'petClean': 30}), ('hungry', {'food': 30}), ('thirsty', {'water': 30}), ('lonely', {'aff': 30})]
async def main():
    full = {'food': 90, 'water': 90, 'petClean': 90, 'roomClean': 95, 'aff': 90}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for (W, H) in [(320, 640), (390, 844), (820, 1180)]:
            for sp, nth in BREEDS:
                ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=1, has_touch=True, is_mobile=True)
                await ctx.add_init_script(INIT); await ctx.add_init_script(FREEZE)
                pg = await ctx.new_page()
                await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(900); await pg.mouse.click(5, 300)
                await adopt(pg, sp, nth, 'Coco')
                feet = []; marg = []
                for e, v in EXS:
                    await pg.evaluate(SET, [K, {'dog': {**full, **v}}]); i = await room(pg, 2600)
                    feet.append(i['feetY']); marg.append(min(i['inStage']['left'], i['inStage']['right'], i['inStage']['top']))
                # the pet walks to both sides: force far left / far right by resizing and check clamp
                br = await pg.get_attribute('.rm-dog .pet-spr', 'data-sheet')
                print(f'{W}x{H} {br:11s} feet {min(feet)}–{max(feet)}  min margin {min(marg)}px  stage {i["inStage"]["stageW"]}px')
                await ctx.close()
        await b.close()
asyncio.run(main())
