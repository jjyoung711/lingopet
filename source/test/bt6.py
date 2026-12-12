"""probe: the 8 beat dots in each part of the game (word intro, rest, cards, rest between rounds, count-in after Pause)."""
import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import adopt
from fakevoice import FAKE
from beatutil import DICT, open_vocab
from beat1 import until
DOTS = """() => { window.__dt = []; let last = ''; const f = () => { const root = document.querySelector('.bt'); if (root) { const d = document.querySelector('.bt-dots');
  const s = [...d.children].map(i => i.classList.contains('on') ? 'O' : i.classList.contains('done') ? 'x' : '.').join('') + (getComputedStyle(d).visibility === 'hidden' ? ' hidden' : '');
  const k = (root.dataset.seg || '') + ' ' + s; if (k !== last) { last = k; window.__dt.push(k); } } if (!window.__dtStop) requestAnimationFrame(f); }; requestAnimationFrame(f); }"""
async def main():
    W, H, bpm = (int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]) if len(sys.argv) > 3 else (390, 844, '60')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE); await ctx.add_init_script(DICT); await ctx.add_init_script(f"window.__dict.cfg.enabled = false; window.__beatBpm = {bpm};")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 1, 'Bo')
        await open_vocab(pg, 2); await pg.evaluate(DOTS); await pg.click('.bt-prac')
        B = 60 / float(bpm) * 1000
        await until(pg, "() => document.querySelector('.bt').dataset.seg === 'rest'", 60000); await pg.wait_for_timeout(int(B * 4.5)); await pg.screenshot(path=f'shots/bt6_rest_{W}.png')
        await until(pg, "() => { const h = __hl[__hl.length - 1]; return h && h.round === 'Round 2/8' && h.i === 2; }", 90000)
        await pg.click('.bt-pause'); await pg.wait_for_timeout(300); await pg.click('.bt-ov [data-a="resume"]')
        await until(pg, "() => { const h = __hl[__hl.length - 1]; return h && h.round === 'Round 2/8' && h.i === 1; }", 60000)
        await pg.evaluate("() => { window.__dtStop = true; }")
        dt = await pg.evaluate("() => __dt")
        print(json.dumps(dt, ensure_ascii=False)); print(errs[:2])
        await b.close()
asyncio.run(main())
