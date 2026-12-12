"""197단계: 아기 — 공부 홈 큰 펫 · 한글 기차 · 응원 · DJ · 산책 (스크린샷)"""
import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod, room
SHOT = '/home/claude/hub/test/shots/'
SP, NTH = (sys.argv[1], int(sys.argv[2])) if len(sys.argv) > 2 else ('dog', 1)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; bad = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('response', lambda r: r.status >= 400 and bad.append(r.url.split('8766/')[-1]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await adopt(pg, SP, NTH, 'Bebe')
        await mod(pg, "S.tutorialDone = true; S.coins.balance = 300; S.dog.at = Date.now();"); await room(pg)
        # 1 공부 홈
        await pg.evaluate("() => document.getElementById('btnWork').click()"); await pg.wait_for_timeout(800)
        if await pg.locator('.ja-lc.ko').count(): await pg.click('.ja-lc.ko'); await pg.wait_for_timeout(2500)
        print('hub hero baby:', await pg.locator('.hub-hero .hp-baby').count())
        bx = await pg.locator('.hub-hero').bounding_box()
        if bx: await pg.screenshot(path=SHOT + f'bm_hub_{SP}.png', clip={'x': 0, 'y': max(0, bx['y'] - 10), 'width': 390, 'height': min(320, bx['height'] + 20)})
        # 2 한글 기차
        await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(2500)
        P = pg.locator('.jt-pet').first
        print('train baby:', await P.evaluate("e => e.classList.contains('baby')"))
        bx = await P.bounding_box(); await pg.screenshot(path=SHOT + f'bm_train_{SP}.png', clip={'x': max(0, bx['x'] - 60), 'y': max(0, bx['y'] - 30), 'width': 280, 'height': 170})
        # 3 응원 (정답 5개)
        ok = await pg.evaluate("() => { try { for (let i = 0; i < 5; i++) window.__cheer.hit({ app: 'snu', game: 'rain' }); return true; } catch (e) { return String(e); } }")
        print('cheer hit', ok)
        for _ in range(30):
            if await pg.locator('#cheerLayer .ch-pet').count(): break
            await pg.wait_for_timeout(100)
        await pg.wait_for_timeout(350)
        if await pg.locator('#cheerLayer').count():
            print('cheer pic', await pg.evaluate("() => { const p = document.querySelector('#cheerLayer .ch-pet'); return p && (p.style.background || p.src || '').slice(0, 90); }"))
            await pg.screenshot(path=SHOT + f'bm_cheer_{SP}.png')
        else: print('cheer: no layer')
        # 4 DJ
        await pg.evaluate("() => __beatTest([{ ko: '개' }, { ko: '새' }, { ko: '곰' }, { ko: '개' }])"); await pg.wait_for_timeout(1500)
        print('beat buttons', await pg.eval_on_selector_all('#view button', 'els => els.map(e => e.className + ":" + e.textContent.trim().slice(0, 20))'))
        st = pg.locator('#view button.cta').first
        if await st.count(): await st.click(); await pg.wait_for_timeout(3500)
        print('dj', await pg.evaluate("() => { const d = document.querySelector('.bt-dj'); return d && [d.hidden, d.classList.contains('baby'), getComputedStyle(d.querySelector('.dj-fig')).backgroundImage.split('/').slice(-2).join('/')]; }"))
        d = pg.locator('.bt-dj')
        if await d.count() and await d.is_visible(): await d.screenshot(path=SHOT + f'bm_dj_{SP}.png')
        # 5 산책
        await room(pg)
        await pg.click('.walk-cta'); await pg.wait_for_timeout(900)
        if await pg.locator('.lsh-b').count(): await pg.click('.lsh-b'); await pg.wait_for_timeout(600)
        await pg.click('.walk-go'); await pg.wait_for_timeout(2600)
        await pg.screenshot(path=SHOT + f'bm_walk_{SP}.png')
        await pg.wait_for_timeout(2500); await pg.screenshot(path=SHOT + f'bm_walk2_{SP}.png')
        print('walk', await pg.evaluate("() => window.__walkLead && window.__walkLead()"))
        print('404', bad); print('errors', errs); await b.close()
asyncio.run(main())
