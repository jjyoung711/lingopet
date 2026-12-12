"""probe: the word intro (cards sliding in on the beat), the 8-beat rest, a round with labels, the Done screen. python3 bt4.py [W H]"""
import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import adopt
from fakevoice import FAKE
from beatutil import DICT, open_vocab, wait_phase
async def main():
    W, H = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (390, 844)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE); await ctx.add_init_script(DICT); await ctx.add_init_script("window.__dict.cfg.enabled = false;")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:400]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 1, 'Bo')
        await open_vocab(pg, 2); await pg.wait_for_timeout(500); await pg.screenshot(path=f'shots/bt4_start_{W}.png')
        await pg.click('.bt-prac')
        async def at(sec, name):
            while (await pg.evaluate("() => (__beat.G && __beat.G.run ? __beat.now() - __beat.G.run.t0 : -9)")) < sec: await pg.wait_for_timeout(20)
            await pg.screenshot(path=f'shots/bt4_{name}_{W}.png')
        await at(0.6, 'teach1'); await at(1.12, 'slide'); await at(13.5, 'rest'); await at(21.4, 'round')
        print(await pg.evaluate("() => ({ seg: document.querySelector('.bt').dataset.seg, round: document.querySelector('.bt-round').textContent, lb: [...document.querySelectorAll('.bt-card .lb')].map(l => [l.textContent, getComputedStyle(l).fontSize, l.scrollWidth <= l.clientWidth + 1]), card: (() => { const r = document.querySelector('.bt-card').getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; })() })"))
        await ctx.close()
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE); await ctx.add_init_script(DICT); await ctx.add_init_script("window.__dict.cfg.enabled = false; window.__beatBpm = 480;")
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e.stack)[:400]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 1, 'Bo')
        await open_vocab(pg, 2); await pg.click('.bt-prac'); await wait_phase(pg, 'done', 60000); await pg.wait_for_timeout(900); await pg.screenshot(path=f'shots/bt4_done_{W}.png')
        print(await pg.evaluate("() => document.querySelector('.fin').innerText.replace(/\\n+/g, ' | ')"), errs[:3])
        await b.close()
asyncio.run(main())
