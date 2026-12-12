import asyncio
from playwright.async_api import async_playwright
from coins import adopt
from fakevoice import FAKE
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE); pg = await ctx.new_page()
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 1, 'Bo')
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(500)
        await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(900); await pg.screenshot(path='shots/wa1_vhub.png')
        print(await pg.evaluate("() => [...document.querySelectorAll('.cv-ic, .hb-th')].map(e => e.className + ':' + (e.querySelector('svg') ? (e.querySelector('svg').classList.contains('wa') ? 'new' : 'old') : '-'))"))
        await b.close()
asyncio.run(main())
