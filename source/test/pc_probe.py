import asyncio, sys
sys.path.insert(0,'/home/claude/hub/test')
from coins import INIT, URL
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':390,'height':844})
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(1500)
        r = await pg.evaluate("""() => { const now = Date.now(), out = {};
          for (const st of ['home','departing','grad']) {
            const S = { album: { v: 2, cards: [] }, dog: { id: 'p1', breed: 'pom', name: 'Pomi', born: now - 864e5 * 40, at: now, status: st, xp: { v: 150, seg: now, nx: now + 864e5, at: now, src: 'born' } }, grad: { v: 1, list: [], tix: {}, cur: null }, coins: { balance: 0, earned: 0, spent: 0 }, inv: {}, careLog: [] };
            try { const c = __album.add(S, now); out[st] = c ? { breed: c.breed, st: c.st, rarity: c.rarity } : null; } catch (e) { out[st] = 'ERR ' + e.message; }
          }
          const S2 = { album: { v: 2, cards: [] }, dog: null }; try { out.nodog = __album.add(S2, now); } catch (e) { out.nodog = 'ERR ' + e.message; }
          return out; }""")
        print(r); print(errs); await b.close()
asyncio.run(main())
