import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
from expr import SET, SHIFT, INFO, MAN, K, room
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(900); await pg.mouse.click(5, 300)
        await adopt(pg, 'rabbit', 1, 'Bun')
        await pg.evaluate(SET, [K, {'dog': {'food': 90, 'water': 90, 'petClean': 90, 'roomClean': 90, 'aff': 3}}]); await pg.evaluate(SHIFT, [K, 1])
        i = await room(pg)
        print('runaway: hidden', i['hidden'], '| card:', i['card'][:45].replace('\n', ' '), '| chip:', i['chip'])
        await pg.screenshot(path='shots/e8_gone.png')
        await pg.click('.rm-card .cta'); await pg.wait_for_timeout(1200)
        print('quest avatar:', await pg.eval_on_selector('.qt-av .pet-head', 'e => e.dataset.expr')); await pg.screenshot(path='shots/e9_quest.png')
        print('errors', errs[:3]); await b.close()
asyncio.run(main())
