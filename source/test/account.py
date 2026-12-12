import asyncio, json, sys
sys.path.insert(0, '/home/claude/snu/test2')
import mockdb
from mockdb import ctx_for, SERVER
from playwright.async_api import async_playwright
mockdb.URL = 'http://127.0.0.1:8766/index.html'
from coins import adopt, bal
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx, pg, errs = await ctx_for(b, 'u_amy')
        await ctx.add_init_script("Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true });")
        await pg.goto(mockdb.URL); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        print('home mode line:', await pg.inner_text('.hub-mode'))
        await adopt(pg, 'rabbit', 0, '당근')
        # Hangul progress goes to the same record: open unit 1 Learn Sounds (marks it started)
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(500)
        await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1200)
        await pg.locator('.hg-host .card.unit:not(.u-intro) >> nth=0').click(); await pg.wait_for_timeout(600)
        await pg.locator('.hg-host .act-list > * >> nth=0').click(); await pg.wait_for_timeout(1500)
        await pg.click('#btnBack'); await pg.wait_for_timeout(1500)
        doc = json.loads(SERVER.get('data/users/u_amy/learner', 'null') or 'null')
        print('saved for u_amy:', bool(doc), '| pet', doc and doc['dog']['name'], doc and doc['dog']['breed'], '| coins', doc and doc['coins']['balance'], '| hangul kv', doc and list(doc['hangul']['kv'].keys()))
        # a second student cannot see Amy's record
        ctx2, pg2, errs2 = await ctx_for(b, 'u_ben')
        await pg2.goto(mockdb.URL); await pg2.wait_for_timeout(1500)
        print('u_ben home:', (await pg2.inner_text('.hub-pet, .hub-shop')).replace('\n', ' '), '| coins', await bal(pg2))
        # Amy comes back on another device: same pet, coins, Hangul progress
        ctx3, pg3, errs3 = await ctx_for(b, 'u_amy')
        await pg3.goto(mockdb.URL); await pg3.wait_for_timeout(1500)
        await pg3.click('.hub-card.hangul'); await pg3.wait_for_timeout(1200)
        st = await pg3.locator('.hg-host .card.unit:not(.u-intro) >> nth=0').inner_text()
        print('u_amy again: chip coins', await bal(pg3), '| unit 1 status:', st.split('\n')[-1])
        print('paths:', sorted(SERVER.keys()), '| errors', errs[:3], errs2[:3], errs3[:3])
        await b.close()
asyncio.run(main())
