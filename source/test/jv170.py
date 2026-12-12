"""170: Japanese Vocabulary — hub button, 7 topics, number/counter choices, every deck opens, Learn Words, every game starts without errors."""
import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
U = 'http://127.0.0.1:8766/index.html'
FAILS = []
def ok(c, m, x=''):
    print(('PASS ' if c else 'FAIL ') + m, '' if c and x == '' else x)
    if not c: FAILS.append(m)
SCR = "() => document.getElementById('app').dataset.screen"
async def main():
    W = int(sys.argv[1]) if len(sys.argv) > 1 else 390
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': W, 'height': 844 if W > 330 else 640}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT + ";window.__voiceLog = [];")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:400]))
        await pg.goto(U); await pg.wait_for_timeout(2400); await adopt(pg, 'dog', 1, 'Max'); await pg.wait_for_timeout(600)
        async def home():
            await pg.evaluate("() => document.getElementById('btnWork').click()"); await pg.wait_for_timeout(700)
            if await pg.locator('.ja-lc.ja').count(): await pg.click('.ja-lc.ja'); await pg.wait_for_timeout(700)
        await home()
        hub = await pg.evaluate("() => [...document.querySelectorAll('.ja-hub .hub-card')].map(c => c.className.replace('tile-card hub-card ', '') + ':' + c.innerText.trim().split('\\n').pop())")
        ok(hub[-1].startswith('vocab ja-voc') and 'Vocabulary' in hub[-1], f'{W}: Japanese home has Vocabulary (third, same button as Korean)', hub)
        await pg.screenshot(path=f'/home/claude/hub/test/shots/jv_hub_{W}.png')
        await pg.click('.ja-voc'); await pg.wait_for_timeout(800)
        tops = await pg.evaluate("() => [...document.querySelectorAll('.toc-card')].map(c => c.querySelector('b').textContent)")
        ok(tops == ['Countries', 'Jobs', 'Everyday Objects', 'Places', 'Numbers', 'Days of the Week', 'Numbers with Counters'], '   seven topics in order', tops)
        await pg.screenshot(path=f'/home/claude/hub/test/shots/jv_topics_{W}.png', full_page=True)
        decks = []
        for i, nm in enumerate(tops):
            await pg.locator('.toc-card').nth(i).click(); await pg.wait_for_timeout(700)
            scr = await pg.evaluate(SCR)
            if scr == 'jv-sub':
                subs = await pg.evaluate("() => [...document.querySelectorAll('.toc-card')].map(c => c.dataset.deck)")
                for k, d in enumerate(subs):
                    await pg.locator('.toc-card').nth(k).click(); await pg.wait_for_timeout(700)
                    decks.append((nm, d, await pg.evaluate(SCR), await pg.evaluate("() => document.getElementById('titleText').textContent")))
                    await pg.click('#btnBack'); await pg.wait_for_timeout(600)
                    ok(await pg.evaluate(SCR) == 'jv-sub', f'   back from {d} → the {nm} choice screen')
                await pg.click('#btnBack'); await pg.wait_for_timeout(600)
            else:
                decks.append((nm, None, scr, await pg.evaluate("() => document.getElementById('titleText').textContent"))); await pg.click('#btnBack'); await pg.wait_for_timeout(600)
            ok(await pg.evaluate(SCR) == 'jv-topics', f'   back → topics ({nm})')
        print('   decks:', decks)
        ok(len(decks) == 9 and all(d[2] == 'jv-modes' for d in decks), '   9 study sets open (Numbers and Counters ask first)', decks)
        # one deck: Learn Words + all games
        await pg.locator('.toc-card').nth(4).click(); await pg.wait_for_timeout(600); await pg.locator('.toc-card').nth(0).click(); await pg.wait_for_timeout(700)
        await pg.screenshot(path=f'/home/claude/hub/test/shots/jv_modes_{W}.png', full_page=True)
        names = await pg.evaluate("() => [...document.querySelectorAll('.gcard')].map(g => g.dataset.game + ':' + g.querySelector('b').textContent)")
        print('   games:', names)
        await pg.click('.sw-mode'); await pg.wait_for_timeout(900)
        cards = await pg.evaluate("() => [...new Map([...document.querySelectorAll('.sw-card')].map(c => [c.getAttribute('aria-label'), c])).values()].map(c => [c.querySelector('.jv-wr') && c.querySelector('.jv-wr').textContent, c.querySelector('.jv-rd') && c.querySelector('.jv-rd').textContent, !!c.querySelector('image')])")
        ok(len(cards) == 15 and all(c[0] and c[2] for c in cards), '   Learn Words: 15 cards with Japanese + picture', cards[:4])
        await pg.evaluate("() => { window.__voiceLog.length = 0; }"); await pg.click('.sw-go'); await pg.wait_for_timeout(1800)
        vl = await pg.evaluate("() => window.__voiceLog.map(e => e.ev + ':' + e.text + ':' + e.lang)")
        ok(any(':ja' in x for x in vl), '   card voice is Japanese (ja-JP) with the reading', vl[:3])
        await pg.screenshot(path=f'/home/claude/hub/test/shots/jv_learn_{W}.png')
        await pg.click('#btnBack'); await pg.wait_for_timeout(700)
        for g in ['merge', 'syllable', 'build', 'connect', 'rain', 'say', 'beat']:
            e0 = len(errs); await pg.click(f'.gcard[data-game="{g}"]'); await pg.wait_for_timeout(1800)
            st = await pg.evaluate("() => [document.getElementById('app').dataset.screen, document.getElementById('titleText').textContent]")
            await pg.screenshot(path=f'/home/claude/hub/test/shots/jv_g_{g}_{W}.png')
            ok(len(errs) == e0, f'   {g} opens ({st[1]})', errs[e0:e0 + 1])
            await pg.click('#btnBack'); await pg.wait_for_timeout(800)
            if await pg.evaluate(SCR) != 'jv-modes': await pg.click('#btnBack'); await pg.wait_for_timeout(600)
        ok(not errs, 'no errors', errs[:3])
        print('FAILS:', FAILS); await b.close()
asyncio.run(main())
