"""probe: part D, first game only, with details."""
import asyncio, json, sys
from playwright.async_api import async_playwright
from beatutil import open_vocab
from beat1 import page, play
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx, pg, errs = await page(b, "window.__beatBpm = 240;")
        await open_vocab(pg, 2); await pg.evaluate("() => { __dict.cfg.merge = true; }")
        res, fin = await play(pg)
        r = await pg.evaluate("""() => { const G = __beat.G; return { merge: __dict.cfg.merge, tx: __beatEv.filter(e => e.ev === 'partial' || e.ev === 'final').slice(0, 14).map(e => [e.ev[0], e.t, e.text]), heard: __dict.heard.slice(0, 9), cards: G.res.cards.slice(0, 9).map(c => [+c.t.toFixed(2), +c.e.toFixed(2)]), det: G.res.res.slice(0, 9).map(r => [r.st, r.heard]) }; }""")
        print(res['st'], res['n']); print(json.dumps(r, ensure_ascii=False)[:2200]); print(errs[:2])
        await b.close()
asyncio.run(main())
