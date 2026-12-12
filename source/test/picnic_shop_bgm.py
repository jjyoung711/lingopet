"""장소 이름 영어 · 가구 이름 없음 · 마당/바닷가/캠핑장 BGM 자동 끔. 사이트 8766 필요."""
import asyncio, sys, re
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
res = []
def check(n, ok, info=''): res.append(bool(ok)); print(('OK   ' if ok else 'FAIL ') + n + (('  ' + str(info)) if info != '' else ''), flush=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 412, 'height': 892}, device_scale_factor=2, has_touch=True, is_mobile=True, locale='ko-KR')
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 0, 'Bo')
        await mod(pg, "S.tutorialDone = true; S.coins.balance = 5000;")
        await pg.reload(); await pg.wait_for_timeout(1800)
        for d in ('beach', 'camp', 'yard'):
            await pg.evaluate("(d) => window.__picnic.shop(d)", d); await pg.wait_for_timeout(900)
            chips = await pg.evaluate("() => [...document.querySelectorAll('.sty-chip, .pk-chip, .sh-places button, .sh-tabs ~ * button')].map(b => b.textContent.trim()).filter(Boolean).slice(0, 30)")
            allt = await pg.evaluate("() => [...document.querySelectorAll('.body button, .body h4, .body b')].map(e => e.textContent.trim()).join(' ')")
            check(d + ' 가게에 한글 없음', not re.search(r'[가-힣]', allt), re.findall(r'[가-힣]+', allt)[:6])
            check(d + ' 가게 카드에 이름 없음', await pg.locator('.pk-tier .sh-nm').count() == 0)
            if d == 'beach': await pg.screenshot(path='/tmp/fv/shop_beach.png')
        # BGM
        r = await pg.evaluate("() => window.__picnic.go('beach')"); await pg.wait_for_timeout(1200)
        check('바닷가 들어가면 BGM 꺼짐(hold)', await pg.evaluate("() => window.__bgmHeld") == True, r and r.get('ok'))
        ttl = await pg.evaluate("() => document.querySelector('#titleText').textContent")
        check('제목 영어', not re.search(r'[가-힣]', ttl), ttl)
        await pg.click('#btnBack'); await pg.wait_for_timeout(1000)
        check('나오면 BGM 다시 켜짐(hold 해제)', await pg.evaluate("() => window.__bgmHeld") == False)
        check('오류 없음', not errs, errs[:2])
        print('RESULT', sum(res), '/', len(res)); await b.close()
asyncio.run(main())
