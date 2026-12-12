import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:400])); pg.on('console', lambda m: errs.append('console: ' + m.text[:200]) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600)
        await adopt(pg, 'dog', 0, 'Bo'); await pg.wait_for_timeout(500)
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(600)
        print('state', await pg.evaluate("() => JSON.stringify([__audio.cfg, __audio.bgmState(), __audio.voiceState()])"))
        await pg.click('.hub-snd'); await pg.wait_for_timeout(500)
        print('sheet', await pg.evaluate("() => { const m = document.querySelector('.ms'); return m ? m.innerText.replace(/\\n+/g, ' | ') : null; }"))
        await pg.screenshot(path='shots/ms_open.png')
        print('errs', errs[:6])
        await b.close()
asyncio.run(main())
