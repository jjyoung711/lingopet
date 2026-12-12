import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
R = []
def ok(c, label, info=''): print(('PASS ' if c else 'FAIL ') + label + ('  ' + str(info) if info != '' else ''), flush=True); R.append(bool(c))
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
        ok(await pg.locator('.vm-zoom, .zi, .zo').count() == 0, '확대·축소 버튼 없음')
        ok(await pg.locator('.vm-mv').is_hidden(), '분양 전에는 화살표 없음')
        await pg.screenshot(path='/tmp/fv/vp_0.png')
        await pg.click('.vm-buy'); await pg.wait_for_timeout(700)
        g = await pg.evaluate("() => window.__vm.ghost"); ok(g and g['ok'], '누르면 바로 흐릿한 집이 지도에 뜸', g)
        op = await pg.evaluate("() => { const e = document.querySelector('.vm-ghost'); return [e.hidden, getComputedStyle(e).opacity] }")
        ok(op[0] is False and float(op[1]) < 0.7, '집이 흐림(투명도 낮음)', op)
        pos = await pg.evaluate("""() => { const q = s => document.querySelector(s).getBoundingClientRect(); const m = q('.vm-wrap'), a = q('.vm-mv'), pr = q('.vp-p'), nx = q('.vp-n'), ok = q('.vp-ok'), x = q('.vp-x'); return { mapBottom: m.bottom, arrowsTop: a.top, prev: [pr.left, pr.top], next: [nx.left, nx.top], ok: [ok.left, ok.top, ok.bottom], x: [x.left, x.top] } }""")
        ok(0 <= pos['arrowsTop'] - pos['mapBottom'] < 24, '화살표가 지도 바로 밑', pos)
        ok(pos['x'][1] > pos['ok'][2] - 1, 'X가 분양 버튼 밑', pos)
        ok(await pg.locator('.vm-act .vp-p, .vm-act .vp-n').count() == 0, '화살표는 아래 버튼 줄에 없음')
        g0 = await pg.evaluate("() => window.__vm.ghost"); await pg.click('.vp-n'); await pg.wait_for_timeout(500)
        g1 = await pg.evaluate("() => window.__vm.ghost"); ok((g1['x'], g1['y']) != (g0['x'], g0['y']), '화살표로 집 옮겨짐', (g0, g1))
        await pg.click('.vp-p'); await pg.wait_for_timeout(500)
        g2 = await pg.evaluate("() => window.__vm.ghost"); ok((g2['x'], g2['y']) == (g0['x'], g0['y']), '반대 화살표로 돌아옴')
        await pg.screenshot(path='/tmp/fv/vp_1.png')
        # 두 손가락 확대
        cdp = await ctx.new_cdp_session(pg)
        r = await pg.evaluate("() => { const r = document.querySelector('.vm-view').getBoundingClientRect(); return [r.left, r.top, r.width, r.height] }")
        cx, cy = r[0] + r[2] / 2, r[1] + r[3] / 2
        pt = lambda x, y, i: {'x': x, 'y': y, 'id': i}
        await cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [pt(cx - 40, cy, 1), pt(cx + 40, cy, 2)]})
        for k in range(1, 9):
            await cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [pt(cx - 40 - k * 14, cy, 1), pt(cx + 40 + k * 14, cy, 2)]}); await pg.wait_for_timeout(30)
        await cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); await pg.wait_for_timeout(300)
        w = await pg.evaluate("() => parseFloat(document.querySelector('.vm-stage').style.width)")
        ok(w > 150, '두 손가락 벌리면 확대', w)
        await pg.screenshot(path='/tmp/fv/vp_2.png')
        await cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [pt(cx - 150, cy, 1), pt(cx + 150, cy, 2)]})
        for k in range(1, 9):
            await cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [pt(cx - 150 + k * 17, cy, 1), pt(cx + 150 - k * 17, cy, 2)]}); await pg.wait_for_timeout(30)
        await cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); await pg.wait_for_timeout(300)
        w2 = await pg.evaluate("() => parseFloat(document.querySelector('.vm-stage').style.width)")
        ok(w2 < w and w2 >= 100, '모으면 축소', w2)
        # 확대한 채로 화살표·X
        await pg.click('.vp-x'); await pg.wait_for_timeout(300)
        ok(await pg.locator('.vm-ghost').is_hidden() and await pg.locator('.vm-mv').is_hidden(), 'X 누르면 집·화살표 사라짐')
        ok(await pg.locator('.vm-buy').count() == 1, '분양 버튼 다시 보임')
        await pg.click('.vm-buy'); await pg.wait_for_timeout(500)
        await pg.click('.vp-ok'); await pg.wait_for_timeout(1500)
        n = await pg.evaluate("() => window.__pet.S.village.houses.length"); ok(n == 2, '분양 완료(집 2채)', n)
        ok(not errs, '오류 없음', errs[:2])
        print('RESULT', sum(R), '/', len(R)); await b.close()
asyncio.run(main())
