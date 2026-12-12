import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod, room
SHOT = '/home/claude/hub/test/shots/q207b_'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await adopt(pg, 'cat', 1, 'Mimi')
        await mod(pg, "S.tutorialDone = true; S.dog.at = Date.now(); S.dog.petClean = 90; S.dog.food = 90; S.dog.water = 90; S.dog.aff = 90; const now = Date.now(); S.dog.xp = { v: 110, seg: now, nx: now + 864e5, at: now, src: 'born', told: 1 }; S.quests = null; for (let i = 0; i < 13; i++) __album.add(S, Date.now() - i * 864e5 * 7);")
        await room(pg); await pg.wait_for_timeout(1500); await pg.screenshot(path=SHOT + 'adult.png')
        print('quests', await pg.evaluate("() => __quest.list().map(q => q.cat).join(',')"))
        await pg.click('.album-cta'); await pg.wait_for_timeout(1300); await pg.screenshot(path=SHOT + 'album.png')
        await pg.evaluate("() => { const p = document.querySelector('.al-pages'); p.scrollLeft = p.clientWidth * 2; }"); await pg.wait_for_timeout(600); await pg.screenshot(path=SHOT + 'album3.png')
        print('binder', await pg.evaluate("() => [document.querySelector('.al-binder').getBoundingClientRect().right, innerWidth]"))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1800)
        await pg.evaluate("() => document.getElementById('btnWork').click()"); await pg.wait_for_timeout(700); await pg.click('.ja-lc.ko'); await pg.wait_for_timeout(800)
        s = pg.locator('.hub-streak'); await s.scroll_into_view_if_needed(); await s.screenshot(path=SHOT + 'streakchip.png')
        await s.click(); await pg.wait_for_timeout(900); await pg.screenshot(path=SHOT + 'streak.png')
        print('errors', errs); await b.close()
asyncio.run(main())
