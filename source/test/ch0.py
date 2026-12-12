"""probe: Build the Word (custom words) with a chosen pet → the 5th correct answer → screenshots while the cheer passes."""
import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import adopt
from fakevoice import FAKE
from cheerutil import solve, idle, INIT2, wait_log, next_ko
WORDS = [('바나나', 'banana'), ('나비', 'butterfly'), ('고구마', 'sweet potato'), ('도서관', 'library'), ('학교', 'school'), ('우유', 'milk'), ('사과', 'apple')]
async def main():
    sp, nth = sys.argv[1], int(sys.argv[2]); W, H = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (390, 844)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=W < 800, is_mobile=W < 800)
        await ctx.add_init_script(FAKE); await ctx.add_init_script(INIT2)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300])); bad = []; pg.on('response', lambda r: bad.append(r.url[-40:]) if r.status >= 400 else None)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600); await adopt(pg, sp, nth, 'Bo')
        js = json.dumps([{'ko': k, 'en': e} for k, e in WORDS], ensure_ascii=False)
        await pg.evaluate(f"() => {{ __sylTest({js}, {{ app: 'snu', build: true, game: 'build', id: 't-ch', name: 'T' }}); }}"); await pg.wait_for_timeout(1500)
        en2ko = {e: k for k, e in WORDS}
        for i in range(5):
            ko = await next_ko(pg, en2ko); await idle(pg); await pg.wait_for_timeout(200)
            await solve(pg, ko)
        okp = await wait_log(pg, 'pass', 1, 6000)
        for k in range(5):
            await pg.wait_for_timeout(170); await pg.screenshot(path=f'shots/ch0_{sp}{nth}_{W}_{k}.png')
        await pg.wait_for_timeout(1500)
        print('pass', okp, json.dumps(await pg.evaluate("() => __cheerLog"), ensure_ascii=False)[:1500])
        print('tts', json.dumps(await pg.evaluate("() => __tts.slice(-6).map(r => [r.text, r.lang, r.t0, r.t1, r.overlap, r.rate, r.pitch, r.cut || false])"), ensure_ascii=False))
        print('sfx', await pg.evaluate("() => __sfx.filter(x => /cheer/.test(x))"), 'errs', errs[:2], bad[:3])
        s = await pg.evaluate("() => __chs"); print('samples', len(s), s[:2], s[len(s)//2:len(s)//2+1], s[-2:])
        await b.close()
asyncio.run(main())
