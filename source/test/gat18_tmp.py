import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt, INIT
BREEDS = [('dog', i) for i in range(8)] + [('cat', i) for i in range(4)] + [('hamster', i) for i in range(2)] + [('rabbit', i) for i in range(2)] + [('other', i) for i in range(2)]
ITEM = sys.argv[1] if len(sys.argv) > 1 else 'kr-gat'
async def one(b, sp, nth, sem):
    async with sem:
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1.5, is_mobile=True, has_touch=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page()
        try:
            await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await adopt(pg, sp, nth, 'Max')
            br = await pg.evaluate("() => JSON.parse(localStorage.getItem('korean-study-guest-v1')).dog.breed")
            await pg.click('.pr-nav button[data-k="shop"]'); await pg.wait_for_timeout(800); await pg.click('.sh-tabs button[data-k="wear"]'); await pg.wait_for_timeout(600)
            await pg.locator(f'.wr-card[data-id="{ITEM}"] .wr-pic').click(); await pg.wait_for_timeout(1000)
            await pg.locator('.wr-fig').screenshot(path=f'/tmp/gv/g18_{sp}{nth}.png'); return br
        finally: await ctx.close()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        sem = asyncio.Semaphore(6)
        print(await asyncio.gather(*[one(b, s, n, sem) for s, n in BREEDS]))
        await b.close()
asyncio.run(main())
