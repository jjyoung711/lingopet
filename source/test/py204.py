"""204단계 확인: 병음 6단계 — 성모 예시 펼치기 · More finals 탭·연습"""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT, bal
SHOT = '/home/claude/hub/test/shots/'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1800); await adopt(pg, 'dog', 0, 'Max')
        await pg.evaluate("() => document.getElementById('btnWork').click()"); await pg.wait_for_timeout(700)
        await pg.click('.ja-lc.zh'); await pg.wait_for_timeout(900); await pg.locator('button', has_text='Pinyin').first.click(); await pg.wait_for_timeout(1200)
        print('menu', await pg.evaluate("() => [...document.querySelectorAll('.py-stage b')].map(e => e.textContent)"), await pg.inner_text('.ip-n'))
        await pg.screenshot(path=SHOT + 'py_menu.png')
        # 성모
        await pg.locator('.py-stage').nth(2).click(); await pg.wait_for_timeout(1200)
        await pg.locator('.py-cell[data-sound="ge1"]').click(); await pg.wait_for_timeout(1800)
        print('more g', await pg.evaluate("() => [...document.querySelectorAll('.py-more:not([hidden]) .py-cell')].map(e => e.textContent)"))
        b0 = await bal(pg)
        for k in ['gao1', 'gou3', 'gua1']:
            await pg.locator(f'.py-more .py-cell[data-sound="{k}"]').click(); await pg.wait_for_timeout(1800)
        print('coins after 3 example taps', b0, '→', await bal(pg))
        await pg.screenshot(path=SHOT + 'py_init_more.png', full_page=True)
        await pg.click('.py-start .cta'); await pg.wait_for_timeout(1500)
        print('initials practice options', await pg.evaluate("() => [...document.querySelectorAll('.ja-o')].map(e => e.textContent.trim())"))
        await pg.click('#btnBack'); await pg.wait_for_timeout(900)
        if await pg.locator('#btnBack').count(): await pg.click('#btnBack'); await pg.wait_for_timeout(900)
        # 운모
        await pg.locator('.py-stage').nth(3).click(); await pg.wait_for_timeout(1200)
        print('tabs', await pg.evaluate("() => [...document.querySelectorAll('.py-tab')].map(e => e.textContent)"), 'rows', await pg.evaluate("() => [...document.querySelectorAll('.py-base b')].map(e => e.textContent)"))
        await pg.screenshot(path=SHOT + 'py_fin0.png', full_page=True)
        await pg.locator('.py-tab').nth(3).click(); await pg.wait_for_timeout(500)
        print('tab ü rows', await pg.evaluate("() => [...document.querySelectorAll('.py-base b')].map(e => e.textContent)"), 'cells', await pg.evaluate("() => [...document.querySelectorAll('.py-matrix .py-cell b')].map(e => e.textContent).join(' ')"))
        await pg.locator('.py-matrix .py-cell').nth(5).click(); await pg.wait_for_timeout(1800)
        await pg.screenshot(path=SHOT + 'py_fin3.png', full_page=True)
        await pg.click('.py-start .cta'); await pg.wait_for_timeout(1500)
        print('finals practice title', await pg.evaluate("() => document.querySelector('.app-title, #title, h1') && document.querySelector('.app-title, #title, h1').textContent"), 'options', await pg.evaluate("() => [...document.querySelectorAll('.ja-o')].map(e => e.textContent.trim())"))
        await pg.screenshot(path=SHOT + 'py_fin_q.png')
        print('errors', errs); await b.close()
asyncio.run(main())
