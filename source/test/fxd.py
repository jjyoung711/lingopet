import asyncio
from playwright.async_api import async_playwright
from coins import adopt
from fakevoice import FAKE
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}); await ctx.add_init_script(FAKE); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 0, 'Bo'); await pg.wait_for_timeout(800)
        g0 = await pg.evaluate("() => __audio.fxGain()"); await pg.evaluate("() => { __audio.say({ text: '하나', lang: 'ko', key: 'x1' }); __audio.say({ text: '둘', lang: 'ko', key: 'x2' }); }"); await pg.wait_for_timeout(300)
        g1 = await pg.evaluate("() => __audio.fxGain()"); await pg.wait_for_timeout(1500); g2 = await pg.evaluate("() => __audio.fxGain()")
        print('PASS' if (abs(g0 - 0.88) < 0.01 and abs(g1 - 0.528) < 0.01 and abs(g2 - 0.88) < 0.01 and not errs) else 'FAIL', 'effects level', g0, '→ during speech', g1, '→ after', g2, errs[:2]); await b.close()
asyncio.run(main())
