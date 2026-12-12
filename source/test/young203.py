"""203단계 확인: 새 테두리 없는 그림 — 청년 카피바라(표정·응원) · 청년 판다(방 걷기)"""
import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod, room
SHOT = '/home/claude/hub/test/shots/'
NTH = int(sys.argv[1]) if len(sys.argv) > 1 else 2
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await adopt(pg, 'other', NTH, 'Momo')
        await mod(pg, "S.tutorialDone = true; S.dog.at = Date.now(); S.dog.petClean = 90; S.dog.food = 90; S.dog.water = 90; S.dog.aff = 90; const now = Date.now(); S.dog.xp = { v: 70, seg: now, nx: now + 864e5, at: now, src: 'born', told: 1 };")
        await room(pg); await pg.wait_for_timeout(1200)
        print('breed', await pg.evaluate("() => JSON.parse(localStorage.getItem('korean-study-guest-v1')).dog.id"), 'stage', await pg.evaluate("() => __baby.stage()"), 'key', await pg.evaluate("() => __baby.key(JSON.parse(localStorage.getItem('korean-study-guest-v1')).dog.id)"))
        for i in range(4):
            await pg.screenshot(path=SHOT + f'y_room{i}_{NTH}.png', clip={'x': 0, 'y': 380, 'width': 390, 'height': 330}); await pg.wait_for_timeout(1700)
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(900)
        await pg.evaluate("() => { for (let i = 0; i < 5; i++) window.__cheer.hit({ app: 'snu', game: 'rain' }); }")
        for _ in range(30):
            if await pg.locator('#cheerLayer .ch-pet').count(): break
            await pg.wait_for_timeout(100)
        await pg.wait_for_timeout(400); await pg.screenshot(path=SHOT + f'y_cheer_{NTH}.png')
        print('errors', errs); await b.close()
asyncio.run(main())
