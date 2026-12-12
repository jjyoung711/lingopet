"""probe: a fixed word set and a scripted learner; prints roles and per-round states."""
import asyncio, json, sys
from playwright.async_api import async_playwright
from beat1 import page, play
async def main():
    words = json.loads(sys.argv[1]); say = sys.argv[2]; extra = sys.argv[3] if len(sys.argv) > 3 else ''
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx, pg, errs = await page(b, "window.__beatBpm = 240;" + extra)
        await pg.evaluate("([w, say]) => { __learn.say = eval(say); __beatTest(w); }", [words, say]); await pg.wait_for_timeout(700)
        res, fin = await play(pg)
        r = await pg.evaluate("""() => { const G = __beat.G; return { words: G.words.map(w => w.ko), rounds: G.rounds.map(r => r.join('')), st: G.res.res.map(r => r.st[0]).join('').match(/.{8}/g), det: G.res.res.map((r, k) => [G.words[G.res.cards[k].w].ko, r.st, r.heard, r.said]).filter(x => x[1] !== 'ok').slice(0, 12) }; }""")
        print(res['n'], res['coins'], fin['sum'], fin['notes'], fin['review']); print(json.dumps(r, ensure_ascii=False)[:2400]); print(errs[:2])
        await b.close()
asyncio.run(main())
