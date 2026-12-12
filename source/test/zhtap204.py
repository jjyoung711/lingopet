"""204단계 확인: 병음 낱칸 소리 — 3번 들으면 +1코인 (한글 Learn Sounds와 같음)"""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT, bal
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1800); await adopt(pg, 'dog', 0, 'Max')
        await pg.evaluate("() => document.getElementById('btnWork').click()"); await pg.wait_for_timeout(700)
        await pg.click('.ja-lc.zh'); await pg.wait_for_timeout(900); await pg.locator('button', has_text='Pinyin').first.click(); await pg.wait_for_timeout(900)
        await pg.locator('.py-stage').nth(0).click(); await pg.wait_for_timeout(1500)
        b0 = await bal(pg); out = []
        for k in range(4):
            await pg.locator('.py-tone-grid .py-cell').nth(k).click(); await pg.wait_for_timeout(2200)
            out.append((await bal(pg), await pg.evaluate("() => document.querySelector('.py-note').textContent")))
        print('four tones, single taps: start', b0, '→', out)
        print('errors', errs); await b.close()
asyncio.run(main())
