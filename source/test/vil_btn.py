import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
def ok(c, label, info=''): print(('PASS ' if c else 'FAIL ') + label + ('  ' + str(info) if info != '' else ''), flush=True); R.append(bool(c))
R = []
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 412, 'height': 892}, device_scale_factor=2, has_touch=True, is_mobile=True, service_workers='block')
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('hub-sfx', JSON.stringify({on:false,vol:0}));localStorage.setItem('lp-tour2','1');localStorage.setItem('lp-tour','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 3, 'Bo')
        for _ in range(4):
            if await pg.locator('.tour-skip').count(): await pg.click('.tour-skip', force=True); await pg.wait_for_timeout(400)
            if await pg.locator('.pz-ok').count(): await pg.click('.pz-ok', force=True); await pg.wait_for_timeout(600)
        await pg.evaluate("() => { window.__pet.S.coins.balance = 1778 }")
        await pg.click('.pr-map'); await pg.wait_for_timeout(2200)
        card = await pg.locator('.vm-card, .vm-info, [class*=vc-]').first.inner_text() if await pg.locator('.vc-go').count() else ''
        go = pg.locator('.vc-go')
        ok(await go.count() == 1, '들어가기 버튼 있음')
        ok((await go.inner_text()).strip() == '', '들어가기 글씨 없음', repr(await go.inner_text()))
        ok(await go.locator('svg').count() == 1, '화살표 아이콘만', await go.locator('svg').count())
        ok(await pg.locator('.vc-res').count() == 1 and (await pg.locator('.vc-res').inner_text()).strip() == '', '살고 있는 집 글씨 없음(발자국만)', repr(await pg.locator('.vc-res').inner_text()))
        buy = pg.locator('.vm-buy'); t = (await buy.inner_text()).strip()
        ok('코인' not in t and '·' not in t and t.replace('\n', ' ').split()[-1] == '50', '분양 버튼: 코인 글씨 없이 숫자 50', repr(t))
        ok(await buy.locator('.coin svg').count() == 1, '분양 버튼에 코인 아이콘')
        await pg.screenshot(path='/tmp/fv/vil_btn.png')
        await go.click(); await pg.wait_for_timeout(1800)
        ok(await pg.locator('.vm-island').count() == 0, '화살표 누르면 집으로 들어감')
        await pg.click('.pr-map'); await pg.wait_for_timeout(1800)
        await pg.click('.vm-buy'); await pg.wait_for_timeout(500)
        okb = pg.locator('.vp-ok'); t2 = (await okb.inner_text()).strip()
        ok('코인' not in t2 and await okb.locator('.coin svg').count() == 1, '자리 정하기 버튼도 코인 아이콘', repr(t2))
        await pg.screenshot(path='/tmp/fv/vil_btn2.png')
        ok(not errs, '오류 없음', errs[:2])
        print('RESULT', sum(R), '/', len(R)); await b.close()
asyncio.run(main())
