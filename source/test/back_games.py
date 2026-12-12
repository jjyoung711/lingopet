"""게임 첫 화면에서 뒤로(휴대폰 뒤로·게임 안의 ‹ 단추) = 게임 목록(Play Games). 윷놀이·고스톱·오목·링고카드·한글 우박. 사이트 8766 필요."""
import asyncio, sys
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
res = []
def check(n, ok, info=''): res.append(bool(ok)); print(('OK   ' if ok else 'FAIL ') + n + (('  ' + str(info)[:260]) if info != '' else ''), flush=True)
SCR = "() => document.getElementById('app').dataset.screen"
OPEN = "(k) => { const b = window[k]; return !!(b && b.isOpen && b.isOpen()); }"
GAMES = [('윷놀이', '.yut-card', 'LingoPetYut'), ('고스톱', '.gostop-card', 'LingoPetGoStop'), ('오목', '.omok-card', 'LingoPetOmok'), ('링고카드', '.lingocard-card', 'LingoPetLingoCard')]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); localStorage.setItem('lingopet.lingocard.tut','1'); } catch (e) {}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 0, 'Bo')
        await pg.evaluate("() => { window.__pet.S.tutorialDone = true; }")
        for _ in range(4):
            if await pg.locator('.tour-skip').count(): await pg.click('.tour-skip', force=True); await pg.wait_for_timeout(300)
            if await pg.locator('.pz-shade').count(): await pg.evaluate("() => document.querySelector('.pz-shade').click()"); await pg.wait_for_timeout(500)
        await pg.evaluate("() => { const a = document.querySelector('.al-ask'); if (a) a.remove(); }")
        await pg.click('.study-main'); await pg.wait_for_timeout(700); await pg.click('.ja-lc.ko'); await pg.wait_for_timeout(600); await pg.click('.yut-menu'); await pg.wait_for_timeout(700)
        tiles = await pg.evaluate("() => [...document.querySelectorAll('.hub .tile-card .tx b')].map(b => b.textContent)")
        check('게임 목록: 윷놀이·고스톱·오목·링고카드·한글 우박', await pg.evaluate(SCR) == 'ko-play-games' and tiles == ['윷놀이', '고스톱', '오목', '링고카드', '한글 우박'], tiles)
        for name, sel, key in GAMES:
            await pg.click(sel); await pg.wait_for_timeout(2500)
            opened = await pg.evaluate(OPEN, key)
            for _ in range(3):      # 휴대폰 뒤로 (첫 화면에서)
                if not await pg.evaluate(OPEN, key): break
                await pg.go_back(); await pg.wait_for_timeout(900)
            check(f'{name}: 첫 화면에서 휴대폰 뒤로 → 게임 목록', opened and not await pg.evaluate(OPEN, key) and await pg.evaluate(SCR) == 'ko-play-games' and await pg.locator(sel).is_visible(), (opened, await pg.evaluate(SCR)))
        # 게임 안의 ‹ 단추 (링고카드·오목)
        for name, sel, key, frame in (('링고카드', '.lingocard-card', 'LingoPetLingoCard', 'lingocard/game'), ('오목', '.omok-card', 'LingoPetOmok', 'omok/game')):
            await pg.click(sel); await pg.wait_for_timeout(2000)
            f = [x for x in pg.frames if frame in x.url]
            if f: await f[0].click('#back'); await pg.wait_for_timeout(900)
            check(f'{name}: 첫 화면의 ‹ 단추 → 게임 목록', f and not await pg.evaluate(OPEN, key) and await pg.evaluate(SCR) == 'ko-play-games', await pg.evaluate(SCR))
        # 한글 우박: 대기실에서 뒤로
        await pg.click('.hail-card'); await pg.wait_for_timeout(1500)
        s1 = await pg.evaluate(SCR); await pg.go_back(); await pg.wait_for_timeout(1000)
        check('한글 우박: 대기실에서 휴대폰 뒤로 → 게임 목록', s1 == 'hail' and await pg.evaluate(SCR) == 'ko-play-games', (s1, await pg.evaluate(SCR)))
        await pg.click('.hail-card'); await pg.wait_for_timeout(1200); await pg.click('#btnBack'); await pg.wait_for_timeout(900)
        check('한글 우박: 대기실의 ‹ 단추 → 게임 목록', await pg.evaluate(SCR) == 'ko-play-games', await pg.evaluate(SCR))
        # 게임 목록에서 뒤로는 예전대로 (공부 허브)
        await pg.go_back(); await pg.wait_for_timeout(900)
        check('게임 목록에서 뒤로 → 예전대로 한 단계 위', await pg.evaluate(SCR) != 'ko-play-games', await pg.evaluate(SCR))
        check('오류 없음', not errs, errs[:3])
        print('RESULT', sum(res), '/', len(res)); await b.close()
asyncio.run(main())
