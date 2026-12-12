"""204단계 확인: 펫 고르기 — 동그란 동물 아이콘 · 품종 그림만"""
import asyncio
from playwright.async_api import async_playwright
from coins import INIT
SHOT = '/home/claude/hub/test/shots/'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        if await pg.locator('.hub-shop, .hub-pet').count(): await pg.click('.hub-shop, .hub-pet')
        await pg.wait_for_timeout(1500); await pg.click('.j-next'); await pg.wait_for_timeout(300)
        await pg.fill('.j-field input', 'Mina'); await pg.press('.j-field input', 'Enter'); await pg.wait_for_timeout(900)
        await pg.screenshot(path=SHOT + 'pick_dog.png')
        await pg.click('.j-sp[data-sp="other"]'); await pg.wait_for_timeout(700); await pg.click('.j-breed >> nth=4'); await pg.wait_for_timeout(500)
        await pg.screenshot(path=SHOT + 'pick_other.png')
        print('labels', await pg.evaluate("() => [...document.querySelectorAll('.j-sp, .j-breed')].map(e => e.innerText.trim()).filter(Boolean)"), 'btn', await pg.inner_text('.j-next'))
        print('errors', errs); await b.close()
asyncio.run(main())
