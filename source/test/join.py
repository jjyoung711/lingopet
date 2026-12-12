import asyncio
from playwright.async_api import async_playwright
from coins import INIT
from expr import SET, K
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await pg.click('.hub-pet'); await pg.wait_for_timeout(900); await pg.screenshot(path='shots/j0_start.png')
        await pg.click('.j-next'); await pg.wait_for_timeout(300)
        await pg.fill('.j-field input', 'Mina'); await pg.press('.j-field input', 'Enter'); await pg.wait_for_timeout(700)
        await pg.click('.j-sp[data-sp="hamster"]'); await pg.wait_for_timeout(600); await pg.screenshot(path='shots/j1_hamsters.png')
        names = await pg.eval_on_selector_all('.j-breed .j-cap b', 'els => els.map(e => e.textContent)'); print('hamster breeds:', names)
        await pg.click('.j-breed >> nth=1'); await pg.wait_for_timeout(350); await pg.screenshot(path='shots/j2_pick_djung.png')
        print('picked card expr:', await pg.eval_on_selector('.j-breed.on .pet-fig', 'e => e.dataset.expr'))
        await pg.wait_for_timeout(1300); print('after 1.6 s:', await pg.eval_on_selector('.j-breed.on .pet-fig', 'e => e.dataset.expr'))
        for sp in ['dog', 'cat', 'rabbit']:
            await pg.click(f'.j-sp[data-sp="{sp}"]'); await pg.wait_for_timeout(600); await pg.screenshot(path=f'shots/j3_{sp}.png', full_page=True)
        await pg.click('.j-sp[data-sp="hamster"]'); await pg.wait_for_timeout(500); await pg.click('.j-breed >> nth=1'); await pg.wait_for_timeout(300)
        await pg.click('.j-next'); await pg.wait_for_timeout(600); await pg.screenshot(path='shots/j4_name.png')
        await pg.fill('.j-field input', 'Kongi'); await pg.press('.j-field input', 'Enter'); await pg.wait_for_timeout(900); await pg.screenshot(path='shots/j5_welcome.png')
        await pg.click('.j-next'); await pg.wait_for_timeout(2500)
        await pg.evaluate(SET, [K, {'dog': {'food': 40, 'water': 90, 'petClean': 90, 'roomClean': 95, 'aff': 90}}])
        await pg.reload(); await pg.wait_for_timeout(1200)
        await pg.click('#btnMenu'); await pg.wait_for_timeout(300); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(900)
        await pg.screenshot(path='shots/j6_home.png')
        print('chip:', await pg.eval_on_selector('#btnMe .pet-head', 'e => e.dataset.expr'), '| home card:', await pg.eval_on_selector('.hub-pet .pet-head', 'e => e.dataset.expr'))
        await pg.click('#btnMe'); await pg.wait_for_timeout(2500); await pg.screenshot(path='shots/j7_room_djung.png')
        print('my page avatar:', await pg.eval_on_selector('.my-av .pet-head', 'e => e.dataset.expr'))
        print('errors', errs[:3]); await b.close()
asyncio.run(main())
