import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import adopt
RMS = """async (ms) => { let s = 0, n = 0; const t0 = performance.now(); while (performance.now() - t0 < ms) { const r = __audio.bgmRms(); s += r * r; n++; await new Promise(r => setTimeout(r, 60)); } return Math.sqrt(s / n); }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:400]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600)
        await adopt(pg, 'dog', 0, 'Bo'); await pg.wait_for_timeout(500)
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(1200)
        print('orig', await pg.evaluate("() => JSON.stringify(__audio.bgmState())"), 'rms', round(await pg.evaluate(RMS, 6000), 5))
        for tr in ['citypop', 'lofi', 'adventure']:
            await pg.evaluate(f"() => __audio.set({{ track: '{tr}' }})"); await pg.wait_for_timeout(2500)
            print(tr, await pg.evaluate("() => JSON.stringify(__audio.bgmState())"), 'rms', round(await pg.evaluate(RMS, 8000), 5))
        print('errs', errs[:4]); await b.close()
asyncio.run(main())
