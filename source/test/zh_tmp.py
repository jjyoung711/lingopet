import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        bad = []; pg.on('response', lambda r: bad.append((r.status, r.url[-60:])) if r.status >= 400 else None)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1800); await adopt(pg, 'dog', 0, 'Max')
        await pg.evaluate("() => document.getElementById('btnWork').click()"); await pg.wait_for_timeout(800)
        print('lang buttons', await pg.evaluate("() => [...document.querySelectorAll('.ja-lc')].map(b => b.innerText.replace(/\\n/g,' '))"))
        await pg.click('.ja-lc.zh'); await pg.wait_for_timeout(1200)
        txt = lambda: pg.evaluate("() => document.getElementById('app').dataset.screen + ' | ' + document.querySelector('#view, .view, main').innerText.replace(/\\s+/g,' ').slice(0, 300)")
        print('zh hub:', await txt()); await pg.screenshot(path='/home/claude/hub/test/shots/zh_1.png')
        btns = await pg.evaluate("() => [...document.querySelectorAll('button')].filter(b => b.offsetParent && /pinyin/i.test(b.innerText)).map(b => b.className)")
        print('pinyin buttons', btns)
        if btns: await pg.locator('button', has_text='Pinyin').first.click(); await pg.wait_for_timeout(1200)
        print('pinyin:', await txt()); await pg.screenshot(path='/home/claude/hub/test/shots/zh_2.png')
        cards = await pg.evaluate("() => [...document.querySelectorAll('button')].filter(b => b.offsetParent).map(b => b.className + ':' + b.innerText.replace(/\\s+/g,' ').slice(0,30))")
        print('buttons', cards[:14])
        for k in (0, 4):
            await pg.locator('.py-stage').nth(k).click(); await pg.wait_for_timeout(1500)
            print('stage', k + 1, await txt()); await pg.screenshot(path=f'/home/claude/hub/test/shots/zh_stage{k + 1}.png')
            bs = await pg.evaluate("() => [...document.querySelectorAll('button')].filter(b => b.offsetParent).map(b => b.className.split(' ')[0] + ':' + b.innerText.replace(/\\s+/g,' ').slice(0,16)).slice(5, 18)")
            print('   buttons', bs)
            await pg.click('#btnBack'); await pg.wait_for_timeout(900)
        print('errors', errs, 'bad', bad[:6])
        await b.close()
asyncio.run(main())
