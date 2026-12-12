"""195단계: 펫 옮기기 — 사파리(A)에서 Copy my pet → 홈 화면 앱(B, 저장 공간 따로)에서 Paste my pet"""
import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
SHOT = '/home/claude/hub/test/shots/'
F = []
def ok(c, m, x=''):
    print(('PASS ' if c else 'FAIL ') + m, x if (not c or x) else '')
    if not c: F.append(m)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        mk = lambda: b.new_context(viewport={'width': 360, 'height': 780}, device_scale_factor=2, is_mobile=True, has_touch=True, permissions=['clipboard-read', 'clipboard-write'])
        A = await mk(); await A.add_init_script(INIT); pa = await A.new_page(); errs = []; pa.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pa.goto('http://127.0.0.1:8766/index.html'); await pa.wait_for_timeout(1500); await adopt(pa, 'cat', 1, 'Mochi')
        SA = await pa.evaluate("() => JSON.parse(localStorage.getItem('korean-study-guest-v1'))")
        await pa.click('#btnMenu'); await pa.wait_for_timeout(300)
        ok(await pa.locator('.mm-row[data-k="move"]').count() == 1, 'menu has "Move my pet"')
        await pa.click('.mm-row[data-k="move"]'); await pa.wait_for_timeout(600)
        await pa.screenshot(path=SHOT + 'pm_sheet.png')
        await pa.click('.pm-copy'); await pa.wait_for_timeout(500)
        code = await pa.evaluate("() => navigator.clipboard.readText()")
        ok(code.startswith('LINGOPET1:g') and 'Copied' in await pa.inner_text('.pm-copy'), 'Copy my pet: gzip code on the clipboard', (code[:20], len(code)))
        B = await mk(); await B.add_init_script(INIT); pb = await B.new_page(); pb.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pb.goto('http://127.0.0.1:8766/index.html'); await pb.wait_for_timeout(1500)
        if await pb.locator('.hub-shop, .hub-pet').count(): await pb.click('.hub-shop, .hub-pet')
        await pb.wait_for_timeout(1200)
        ok(await pb.locator('.j-have').count() == 1, 'new place: welcome shows "I already have a pet"')
        await pb.screenshot(path=SHOT + 'pm_welcome.png')
        await pb.evaluate("(c) => navigator.clipboard.writeText(c)", code)
        await pb.click('.j-have'); await pb.wait_for_timeout(400); await pb.click('.pm-paste'); await pb.wait_for_timeout(2500)
        SB = await pb.evaluate("() => JSON.parse(localStorage.getItem('korean-study-guest-v1'))")
        ok(SB and SB['dog']['name'] == 'Mochi' and SB['dog']['id'] == SA['dog']['id'] and SB['coins']['balance'] == SA['coins']['balance'] and SB['profile'] == SA['profile'], 'Paste: same pet, id, coins and name on the new place', SB and (SB['dog']['name'], SB['coins']['balance']))
        await pb.wait_for_timeout(1500)
        ok('Mochi' in await pb.evaluate("() => document.body.innerText"), 'after reload the room shows Mochi')
        await pb.screenshot(path=SHOT + 'pm_after.png')
        # 붙여넣기 칸으로 (클립보드 막힘) + 틀린 코드
        C = await b.new_context(viewport={'width': 360, 'height': 780}, device_scale_factor=2, is_mobile=True, has_touch=True); await C.add_init_script(INIT); pc = await C.new_page()
        await pc.goto('http://127.0.0.1:8766/index.html'); await pc.wait_for_timeout(1500)
        if await pc.locator('.hub-shop, .hub-pet').count(): await pc.click('.hub-shop, .hub-pet')
        await pc.wait_for_timeout(1200); await pc.click('.j-have'); await pc.wait_for_timeout(300); await pc.click('.pm-paste'); await pc.wait_for_timeout(600)
        ok(await pc.locator('.pm-code').count() == 1, 'no clipboard access: paste box appears')
        await pc.fill('.pm-code', 'hello'); await pc.click('.pm-go'); await pc.wait_for_timeout(500)
        ok('not a LingoPet code' in await pc.inner_text('.pm-msg'), 'wrong text: "not a LingoPet code"')
        await pc.fill('.pm-code', code); await pc.click('.pm-go'); await pc.wait_for_timeout(3000)
        SC = await pc.evaluate("() => JSON.parse(localStorage.getItem('korean-study-guest-v1'))")
        ok(SC and SC['dog']['name'] == 'Mochi', 'paste box works too')
        print('errors', errs); ok(not errs, 'no page errors'); print('FAILS', F)
        await b.close()
asyncio.run(main())
