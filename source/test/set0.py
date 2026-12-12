"""probe: Home menu → Settings; screenshots of the menu and the sheet."""
import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True); await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 1, 'Bo')
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(500)
        await pg.click('#btnMenu'); await pg.wait_for_timeout(300); await pg.screenshot(path='shots/set0_menu.png')
        print(await pg.evaluate("() => [...document.querySelectorAll('.mm-row')].map(b => [b.dataset.k, b.textContent.trim(), Math.round(b.getBoundingClientRect().height), !!b.querySelector('svg')])"))
        await pg.click('.mm-row[data-k="settings"]'); await pg.wait_for_timeout(500); await pg.screenshot(path='shots/set0_sheet.png')
        print(await pg.evaluate("() => ({ screen: document.querySelector('#app').dataset.screen, rows: [...document.querySelectorAll('.ms .ms-row')].map(r => [r.querySelector('span').textContent, r.querySelector('input').type, (r.querySelector('output') || {}).textContent]), tracks: document.querySelectorAll('.ms-tr').length, texts: [...document.querySelectorAll('.ms h3, .ms h4, .ms-acc')].map(e => e.textContent), cfg: __audio.cfg })"))
        print(errs[:2]); await b.close()
asyncio.run(main())
