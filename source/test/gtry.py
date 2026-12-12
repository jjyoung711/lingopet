"""190단계: 숨은 졸업 연습 — 버전 5번 탭 → 연습 시작 → Ready to graduate → 표 사기 → 비행 건너뛰기 → 교실 → 나가기 (진짜 저장 그대로)"""
import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
SHOT = '/home/claude/hub/test/shots/'
FAILS = []
def ok(c, msg, extra=''):
    print(('PASS ' if c else 'FAIL ') + msg, extra if not c or extra else '')
    if not c: FAILS.append(msg)
async def real(pg): return await pg.evaluate("() => JSON.parse(localStorage.getItem('korean-study-guest-v1'))")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 360, 'height': 780}, device_scale_factor=2, is_mobile=True, has_touch=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1800); await adopt(pg, 'dog', 4, 'Pepper')
        R0 = await real(pg); coins0 = R0['coins']['balance']; print('real breed', R0['dog']['breed'], 'coins', coins0)
        await pg.wait_for_timeout(500)
        # 홈으로
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1800)
        await pg.evaluate("() => document.getElementById('btnWork').click()"); await pg.wait_for_timeout(800)
        if await pg.locator('.ja-lc.ko').count(): await pg.click('.ja-lc.ko'); await pg.wait_for_timeout(800)
        await pg.locator('.hub-ver').scroll_into_view_if_needed()
        ok(await pg.locator('.hub-ver').count() == 1, 'home shows the version')
        ok(await pg.locator('.gy-badge').count() == 0, 'normal mode: no practice badge anywhere')
        for _ in range(5): await pg.click('.hub-ver'); await pg.wait_for_timeout(120)
        await pg.wait_for_timeout(400)
        ok(await pg.locator('.gy-ov h3').inner_text() == 'Graduation practice', '5 taps on the version: "Graduation practice" question')
        await pg.screenshot(path=SHOT + 'gy_ask.png')
        await pg.click('.gy-go'); await pg.wait_for_timeout(2600)
        ok(await pg.locator('.gy-badge').count() == 1, 'practice: badge at the top')
        ok(await pg.locator('.gy-ov h3').count() == 1 and await pg.locator('.gy-ov h3').inner_text() == 'Practice mode', 'practice: menu opens by itself the first time')
        await pg.screenshot(path=SHOT + 'gy_menu.png')
        await pg.click('.gy-ready'); await pg.wait_for_timeout(1500)
        t = await pg.evaluate("() => [document.getElementById('app').dataset.screen, (document.querySelector('.pr-xp') || {}).textContent, !!document.querySelector('.grad-cta:not([hidden])'), document.querySelector('#btnMe') && document.querySelector('#btnMe').getAttribute('aria-label')]")
        print('after ready', t)
        await pg.screenshot(path=SHOT + 'gy_room.png')
        ok(t[0] == 'room' and '140/140' in (t[1] or ''), 'Ready to graduate: room, 140/140 XP', t)
        # 표 사기
        await pg.click('.grad-cta'); await pg.wait_for_timeout(900)
        await pg.click('.gt-buy'); await pg.wait_for_timeout(2500)
        if await pg.locator('.gf-skip').count(): await pg.click('.gf-skip'); await pg.wait_for_timeout(2500)
        T = await pg.evaluate("() => JSON.parse(localStorage.getItem('korean-study-gradtry-v1'))")
        ok(T['dog']['status'] == 'grad' and len(T['grad']['list']) == 1, 'practice copy: graduated, one student', (T['dog']['status'], T.get('grad')))
        R1 = await real(pg)
        ok(R1['dog']['status'] == 'home' and R1['coins']['balance'] == coins0 and not (R1.get('grad') or {}).get('list') and R1['dog']['xp']['v'] < 140, 'real save untouched (pet home, coins same, no graduates, XP low)', (R1['dog']['status'], R1['coins']['balance'], R1['dog']['xp']))
        await pg.screenshot(path=SHOT + 'gy_after.png')
        # 나가기
        await pg.click('.gy-badge'); await pg.wait_for_timeout(400); await pg.click('.gy-out'); await pg.wait_for_timeout(2800)
        t = await pg.evaluate("() => [!!document.querySelector('.gy-badge'), sessionStorage.getItem('grad-try'), location.hash]")
        ok(not t[0] and not t[1], 'Exit practice: back to normal, no badge', t)
        R2 = await real(pg)
        ok(R2['dog']['status'] == 'home' and R2['coins']['balance'] == coins0, 'real pet still at home with the same coins', (R2['dog']['status'], R2['coins']['balance']))
        # 주소 #grad-try 로도 들어가고, 연습 기록은 남아 있음 → Start over 로 새 복사
        await pg.goto('http://127.0.0.1:8766/index.html#grad-try'); await pg.wait_for_timeout(2600)
        ok(await pg.locator('.gy-badge').count() == 1, '#grad-try in the address also opens practice')
        await pg.click('.gy-badge'); await pg.wait_for_timeout(400); await pg.click('.gy-again'); await pg.wait_for_timeout(2800)
        T = await pg.evaluate("() => JSON.parse(localStorage.getItem('korean-study-gradtry-v1') || 'null')")
        ok(await pg.locator('.gy-badge').count() == 1 and (T is None or T['dog']['status'] == 'home'), 'Start over: fresh copy of the real pet, still practice', T and T['dog']['status'])
        print('errors', errs); ok(not errs, 'no page errors')
        print('FAILS:', FAILS); await b.close()
asyncio.run(main())
