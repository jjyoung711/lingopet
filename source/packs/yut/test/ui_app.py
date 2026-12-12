"""빌드된 앱 안에서 윷놀이 열기 → AI와 하기 → 시작 연출 → 던질 수 있는 상태까지 (실제 앱 틀 안)"""
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 412, 'height': 892}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(4000)
        has = await pg.evaluate("() => !!window.LingoPetYut && typeof window.LingoPetYut.channel === 'function' && typeof window.LingoPetYut.dropChannel === 'function'")
        print('OK  ' if has else 'FAIL', '앱 쪽 다리에 방송 채널 연결됨(channel·dropChannel)')
        await pg.evaluate("() => window.LingoPetYut.open(false)"); await pg.wait_for_selector('iframe', timeout=5000); await pg.wait_for_timeout(1500)
        fr = [f for f in pg.frames if 'yut/game' in f.url][0]
        await fr.click('#ask-ai'); await fr.wait_for_selector('.intro', timeout=4000)
        print('OK  ', '앱 안에서 시작 연출 나옴')
        await pg.wait_for_timeout(1200); await pg.screenshot(path='shots/y_app_intro.png')
        await fr.locator('.intro').click(); await fr.wait_for_function("() => !document.querySelector('.intro')", timeout=5000)
        react_hidden = await fr.evaluate("() => document.querySelector('#react').hidden")
        print('OK  ' if react_hidden else 'FAIL', 'AI전에서는 반응 단추 숨김')
        await pg.evaluate("() => window.LingoPetYut.close()"); await pg.wait_for_timeout(500)
        print('OK  ' if not errs else 'FAIL', '오류 없음', errs[:3])
        await b.close()
asyncio.run(main())
