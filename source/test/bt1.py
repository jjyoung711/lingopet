"""probe: one scored game at a fast tempo; print per-card states, listening intervals and card times."""
import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import adopt
from fakevoice import FAKE
from beatutil import DICT, open_vocab, wait_phase, wait_results
async def main():
    bpm = sys.argv[1] if len(sys.argv) > 1 else '240'; extra = sys.argv[2] if len(sys.argv) > 2 else ''
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE); await ctx.add_init_script(DICT); await ctx.add_init_script(f"window.__beatBpm = {bpm}; {extra}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:400]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 1, 'Bo')
        await open_vocab(pg, 2); await pg.click('.bt-start'); await wait_phase(pg, 'done', 70000); await wait_results(pg); await pg.wait_for_timeout(300)
        r = await pg.evaluate("""() => { const G = __beat.G; return { st: G.res.res.map(r => r.st[0]).join(''), n: G.res.n, listen: G.listen, first: G.res.cards.slice(0, 3).map(c => [c.t.toFixed(2), c.off]), last: G.res.cards.slice(-3).map(c => [c.t.toFixed(2), c.off]), now: __beat.now().toFixed(2), heard: __dict.heard.length, said: __learn.said, ev: __beatEv.filter(e => e.ev !== 'partial' && e.ev !== 'final').slice(0, 4), tx: __beatEv.filter(e => e.ev === 'partial' || e.ev === 'final').slice(0, 16).map(e => [e.ev[0], e.t, e.text]), heard: __dict.heard.slice(0, 10), det: G.res.res.slice(0, 10).map(r => [r.st, r.heard, r.said]) }; }""")
        print(json.dumps(r, ensure_ascii=False)[:2600]); print(errs[:2])
        await b.close()
asyncio.run(main())
