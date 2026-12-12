"""친구 방 방문 화면에 '마을' 버튼 → 친구 마을 지도 (읽기 전용). 사이트 8766 필요."""
import asyncio, sys, json
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
res = []
def check(n, ok, info=''): res.append(bool(ok)); print(('OK   ' if ok else 'FAIL ') + n + (('  ' + str(info)) if info != '' else ''), flush=True)
VL = {"r": 1, "h": [[0.30, 0.42, "default"], [0.55, 0.55, "cozy_cabin"], [0.70, 0.35, "royal"]]}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 412, 'height': 892}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 0, 'Bo')
        await mod(pg, "S.tutorialDone = true; S.dog.breed = 'maltese';")
        await pg.reload(); await pg.wait_for_timeout(1800)
        # 1) 내 기록(board)에 마을이 실려 올라가는지
        vl = await pg.evaluate("() => { const m = window.__rank.mine(); return m && m.room && m.room.vl || null; }")
        check('내 기록에 마을(vl) 포함', bool(vl) and isinstance(vl.get('h'), list) and len(vl['h']) >= 1 and all(len(a) == 3 for a in vl['h']), vl)
        # 2) 친구 방 (마을 자료 있음)
        r = {"user_id": "u-friend", "nick": "Mina", "xp": 1200, "pet": {"breed": "maltese", "name": "Coco", "k": "", "st": "home"}, "room": {"sp": "dog", "items": {}, "coins": 10, "vl": VL}, "album": {"cards": [], "grads": []}}
        await pg.evaluate("(r) => window.__rank.visit(r)", r); await pg.wait_for_timeout(1500)
        check('친구 방에 마을 버튼', await pg.locator('.vs-side [data-k="vl"]').count() == 1)
        await pg.screenshot(path='/tmp/fv/visit.png')
        await pg.locator('.vs-side [data-k="vl"]').click(); await pg.wait_for_timeout(1200)
        n = await pg.locator('.vm-pin').count()
        check('친구 마을 지도에 집 3채', n == 3, n)
        check('살고 있는 집 표시(1채)', await pg.locator('.vm-pin.res').count() == 1)
        check('제목 "Mina의 섬마을"', 'Mina' in (await pg.locator('#titleText').inner_text()), await pg.locator('#titleText').inner_text())
        check('들어가기·이사 버튼 없음(읽기 전용)', await pg.locator('.vc-go,.vc-mv,.vm-buy').count() == 0)
        await pg.screenshot(path='/tmp/fv/map.png')
        await pg.locator('.vm-pin').nth(2).click(); await pg.wait_for_timeout(700)
        check('다른 집을 누르면 선택', await pg.evaluate("() => window.__vmf.sel") == 2)
        await pg.screenshot(path='/tmp/fv/map_sel.png')
        check('확대·축소 버튼 없음', await pg.locator('.vm-zoom').count() == 0)
        await pg.evaluate("() => { const v = document.querySelector('.vm-view'), r = v.getBoundingClientRect(); v.dispatchEvent(new WheelEvent('wheel', { ctrlKey: true, deltaY: -60, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, bubbles: true, cancelable: true })); }"); await pg.wait_for_timeout(400)
        check('Ctrl+휠로 확대', float((await pg.evaluate("() => document.querySelector('.vm-stage').style.width")).replace('%', '')) > 100)
        await pg.screenshot(path='/tmp/fv/map_zoom.png')
        # 뒤로 → 친구 방
        await pg.locator('#backBtn, .top .back, [aria-label="Back"]').first.click(); await pg.wait_for_timeout(1000)
        check('뒤로 가면 친구 방', await pg.locator('.vs-room').count() == 1)
        # 3) 마을 자료 없는 옛 친구 → 버튼 없음
        r2 = dict(r); r2['room'] = {"sp": "dog", "items": {}, "coins": 10}
        await pg.evaluate("(r) => window.__rank.visit(r)", r2); await pg.wait_for_timeout(1200)
        check('옛 친구(마을 자료 없음)는 버튼 없음', await pg.locator('.vs-side [data-k="vl"]').count() == 0)
        check('오류 없음', not errs, errs[:2])
        print('RESULT', sum(res), '/', len(res)); await b.close()
asyncio.run(main())
