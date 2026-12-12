"""163: Statistics has the usual Back button; Back (screen button or phone back) returns to the screen the menu was opened from."""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt
U = 'http://127.0.0.1:8766/index.html'
FAILS = []
def ok(c, m, x=''):
    print(('PASS ' if c else 'FAIL ') + m, '' if c and x == '' else x)
    if not c: FAILS.append(m)
SCR = "() => document.getElementById('app').dataset.screen"
async def stats(pg):
    await pg.click('#btnMenu'); await pg.wait_for_timeout(300); await pg.click('.mm-row[data-k="stats"]'); await pg.wait_for_timeout(900)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(U); await pg.wait_for_timeout(2400); await adopt(pg, 'dog', 1, 'Max'); await pg.wait_for_timeout(800)
        s0 = await pg.evaluate(SCR); await stats(pg)
        vis = await pg.evaluate("() => !document.getElementById('btnBack').hidden && document.getElementById('btnBack').getBoundingClientRect().width > 20")
        await pg.screenshot(path='/home/claude/hub/test/shots/b163_stats.png')
        await pg.click('#btnBack'); await pg.wait_for_timeout(900); s1 = await pg.evaluate(SCR)
        ok(s0 == 'room' and vis and s1 == 'room', '1. room → menu → Statistics: Back button shown; Back → room', (s0, vis, s1))
        await pg.mouse.click(200, 400); await stats(pg); await pg.mouse.click(200, 300); await pg.wait_for_timeout(200)
        await pg.evaluate("() => history.back()"); await pg.wait_for_timeout(1000); s2 = await pg.evaluate(SCR)
        ok(s2 == 'room', '   phone back on Statistics → room', s2)
        # from a unit page
        await pg.evaluate("() => document.getElementById('btnWork').click()"); await pg.wait_for_timeout(800)
        if await pg.locator('.ja-lc.ko').count(): await pg.click('.ja-lc.ko'); await pg.wait_for_timeout(700)
        await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(500); await pg.click('.hub-card.book'); await pg.wait_for_timeout(600); await pg.click('.lv-card'); await pg.wait_for_timeout(700)
        await pg.locator('.toc-card').nth(9).click(); await pg.wait_for_timeout(800); t0 = await pg.evaluate("() => document.getElementById('titleText').textContent")
        await stats(pg); await pg.click('#btnBack'); await pg.wait_for_timeout(900)
        s3 = await pg.evaluate(SCR); t3 = await pg.evaluate("() => document.getElementById('titleText').textContent")
        ok(s3 == 'modes' and t3 == t0, '2. unit 5-2 → menu → Statistics → Back → the same unit page', (s3, t0, t3))
        # Statistics → 7-Day Streak → Back → Statistics → Back → the unit page
        await stats(pg); await pg.click('.st-streak'); await pg.wait_for_timeout(800); s4 = await pg.evaluate(SCR)
        await pg.click('#btnBack'); await pg.wait_for_timeout(800); s5 = await pg.evaluate(SCR)
        await pg.click('#btnBack'); await pg.wait_for_timeout(800); s6 = await pg.evaluate(SCR); t6 = await pg.evaluate("() => document.getElementById('titleText').textContent")
        ok((s4, s5, s6) == ('progress', 'stats', 'modes') and t6 == t0, '3. Statistics → 7-Day Streak → Back → Statistics → Back → unit page', (s4, s5, s6, t6))
        ok(not errs, 'no errors', errs)
        print('FAILS:', FAILS); await b.close()
asyncio.run(main())
