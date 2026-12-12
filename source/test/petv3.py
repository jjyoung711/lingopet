"""feeding: is there ever a screen frame where the pet and the eating-frame picture are both visible (a double picture)?"""
import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import adopt
from fakevoice import FAKE
SAMPLER = """() => { window.__ov = { frames: 0, both: 0, none: 0, layerFrames: 0, bothT: [] }; const t0 = performance.now(); const f = () => { const d = document.querySelector('.rm-dog'); if (d) {
  const lay = [...document.querySelectorAll('.pr-actl')].filter(e => getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > 0.02);
  const dv = getComputedStyle(d).visibility !== 'hidden'; const O = window.__ov; O.frames++; if (lay.length) O.layerFrames++; if (lay.length && dv) { O.both++; O.bothT.push(Math.round(performance.now() - t0)); }
  if (!lay.length && !dv && window.__feed && window.__feed.phase === 'eat') O.none++; } if (!window.__ovStop) requestAnimationFrame(f); }; requestAnimationFrame(f); }"""
async def main():
    url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8766/index.html'
    sp, nth = (sys.argv[2], int(sys.argv[3])) if len(sys.argv) > 3 else ('dog', 1)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(url); await pg.wait_for_timeout(2600); await adopt(pg, sp, nth, 'Bo'); await pg.wait_for_timeout(3500)
        out = {}
        for kind in ('food', 'water'):
            await pg.evaluate(SAMPLER); await pg.evaluate("() => { window.__feed = null; window.__ovStop = false; }")
            await pg.click(f'.pr-bar [data-k="{kind}"]', force=True)
            for _ in range(120):
                f = await pg.evaluate("() => window.__feed && window.__feed.phase")
                if f == 'done': break
                await pg.wait_for_timeout(100)
            await pg.wait_for_timeout(400); await pg.evaluate("() => { window.__ovStop = true; }"); await pg.wait_for_timeout(100)
            out[kind] = await pg.evaluate("() => Object.assign({}, window.__ov, { frames_seen: window.__feed && window.__feed.frames })")
            await pg.wait_for_timeout(1500)
        print(json.dumps(out), errs[:2])
        await b.close()
asyncio.run(main())
