"""Home greeting (stage 20): smoothness and clean layers.
   · frame timing during the greeting with the CPU slowed ×4 (phone-like): new page vs the old masked-SVG page (old_hero.html)
   · no SVG masks left; parts are HTML layers on their own compositor layer; every pet's picture comes from hero/<id>.webp
   · the scene shows a still picture until the part pictures are decoded, then swaps in one frame
   python3 hero2.py"""
import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt
from match1 import ok
from fakevoice import FAKE
U = 'http://127.0.0.1:8766/'
FT = """(ms) => new Promise((done) => { const d = []; let last = performance.now(); const t0 = last;
  const f = (t) => { d.push(t - last); last = t; if (t - t0 < ms) requestAnimationFrame(f); else done(d); }; requestAnimationFrame(f); })"""
async def run(b, page, sp, nth):
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, has_touch=True, is_mobile=True)
    await ctx.add_init_script(FAKE); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.goto(U + page); await pg.wait_for_timeout(2600); await adopt(pg, sp, nth, 'Bo')
    await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(1500)
    cdp = await ctx.new_cdp_session(pg); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
    res = []
    for k in range(3):
        await pg.evaluate("() => { const h = document.querySelector('.hub-hero'); h.classList.remove('idle', 'greet'); void h.offsetWidth; h.classList.add('greet'); }")
        d = await pg.evaluate(FT, 2600); res += d[2:]
    await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 1})
    info = await pg.evaluate("""() => ({ masks: document.querySelectorAll('.hub-hero mask, .hub-hero clipPath').length, layers: document.querySelectorAll('.hub-hero .hp-p').length,
        imgs: [...new Set([...document.querySelectorAll('.hub-hero .hp-rig')].map(e => e.style.getPropertyValue('--img')))],
        ids: [...document.querySelectorAll('.hub-hero .hp-pet')].map(e => e.dataset.id), loading: document.querySelector('.hub-hero').classList.contains('loading') })""")
    await ctx.close()
    res.sort(); n = len(res)
    return {'frames': n, 'p50': round(res[n // 2], 1), 'p95': round(res[int(n * 0.95)], 1), 'long': sum(1 for x in res if x > 34), 'info': info, 'errs': errs}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for sp, nth in [('cat', 0), ('hamster', 1)]:
            old = await run(b, 'old_hero.html', sp, nth); new = await run(b, 'index.html', sp, nth)
            print(sp, 'old', {k: old[k] for k in ('frames', 'p50', 'p95', 'long')}, '| new', {k: new[k] for k in ('frames', 'p50', 'p95', 'long')})
            ok(new['info']['masks'] == 0 and new['info']['layers'] >= 12 and not new['info']['loading'] and all(f'hero/{i}.webp' in ' '.join(new['info']['imgs']) for i in new['info']['ids']),
               f'{sp}: no SVG masks, {new["info"]["layers"]} HTML part layers, each pet from its own hero/<id>.webp', new['info'])
            ok(new['long'] <= old['long'] and new['p95'] <= max(old['p95'], 18), f'{sp}: CPU ×4 greeting frames: new p95 {new["p95"]} ms / long {new["long"]}  vs old p95 {old["p95"]} ms / long {old["long"]}', (old, new))
            ok(not new['errs'], f'{sp}: no page errors', new['errs'])
        # loading: before the part pictures are decoded a still picture stands in the same place
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        await ctx.add_init_script(FAKE); pg = await ctx.new_page()
        await pg.route('**/hero/*.webp', lambda r: asyncio.ensure_future(slow(r)))
        await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 0, 'Bo')
        await pg.evaluate("() => { sessionStorage.removeItem('hero-greeted'); }")
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(300)
        a = await pg.evaluate("() => { const h = document.querySelector('.hub-hero'); return [h.classList.contains('loading'), getComputedStyle(h.querySelector('.hp-ph')).display, getComputedStyle(h.querySelector('.hp-rig')).visibility, h.classList.contains('greet')]; }")
        await pg.wait_for_timeout(3500)
        z = await pg.evaluate("() => { const h = document.querySelector('.hub-hero'); return [h.classList.contains('loading'), getComputedStyle(h.querySelector('.hp-ph')).display, getComputedStyle(h.querySelector('.hp-rig')).visibility, h.classList.contains('greet') || h.classList.contains('idle'), window.__heroGreet > 0]; }")
        ok(a == [True, 'block', 'hidden', False] and z == [False, 'none', 'visible', True, True], 'slow network: still picture first, greeting waits; after decoding the parts swap in and the greeting runs', (a, z))
        await b.close()
async def slow(route):
    await asyncio.sleep(1.6); await route.continue_()
asyncio.run(main())
