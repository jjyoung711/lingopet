import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt
from fakevoice import FAKE
W = [('바나나', 'banana'), ('나비', 'butterfly'), ('고구마', 'sweet potato'), ('도서관', 'library'), ('학교', 'school'), ('우유', 'milk'), ('사과', 'apple'), ('의자', 'chair'), ('가방', 'bag'), ('모자', 'hat'), ('시계', 'clock'), ('구두', 'shoes')]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}); await ctx.add_init_script(FAKE)
        pg = await ctx.new_page(); await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 1, 'Bo')
        print('breed', await pg.evaluate("() => JSON.parse(localStorage['korean-study-guest-v1']).dog.breed"))
        for n in (3, 4, 5, 7, 10, 12):
            for o in ("{ app: 'snu', build: true, game: 'build', id: 't" + str(n) + "', name: 'T' }", "{ id: 'h" + str(n) + "' }"):
                js = json.dumps([{'ko': k, 'en': e} for k, e in W[:n]], ensure_ascii=False)
                await pg.evaluate(f"() => {{ __sylTest({js}, {o}); }}"); await pg.wait_for_timeout(900)
                R = await pg.evaluate("() => window.__round"); print(n, o[:18], R['total'], R['words'], len(R['deck']), len(set(R['deck'])))
        await b.close()
asyncio.run(main())
