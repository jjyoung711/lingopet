"""다 자란 감자가 있으면 방의 감자 아이콘에 숫자. 사이트 8766 · 모의 서버 8770 필요."""
import asyncio, time, calendar
from farm_common import *
DAY = 86400000
async def main():
    async with async_playwright() as p:
        b, ctx, pg, errs = await setup(p, coins=100, login=True)
        mock('/__reset')
        check('처음엔 숫자 없음', await pg.locator('.pr-farm .fm-bd:not([hidden])').count() == 0)
        tzmin = -(await pg.evaluate("() => new Date().getTimezoneOffset()"))
        d0 = int(calendar.timegm((2027, 1, 10, 0, 0, 0)) * 1000) - tzmin * 60000; H = 3600000
        def cell(plant_day):
            t = d0 + plant_day * DAY
            return {'tilled': True, 'plantedAt': t + 8 * H, 'waters': [t + 9 * H, t + DAY + 9 * H, t + 2 * DAY + 9 * H]}
        cells = {str(i): cell(0) for i in range(0, 10)}            # 구역 1: 3일째 → 다 자람
        cells.update({str(i): cell(0) for i in range(20, 30)})     # 구역 3도
        mock('/__set', {'uid': UID, 'patch': {'cells': cells}, 'bump': True})
        mock('/__time', {'offset': int(d0 + 3 * DAY + 2 * H - time.time() * 1000)})
        await to_farm(pg); await pg.wait_for_timeout(1200)
        await pg.click('#btnBack'); await pg.wait_for_timeout(1200)
        t = await pg.evaluate("() => { const e = document.querySelector('.pr-farm .fm-bd'); return e && !e.hidden ? e.textContent : null; }")
        check('다 자란 구역 2곳 → 숫자 2', t == '2', t)
        await pg.screenshot(path='/tmp/fv/farm_badge.png')
        await to_farm(pg); await pg.wait_for_timeout(800)
        await pick_mode(pg, 'potato')
        for i in range(0, 10): await tap_cell(pg, i, 60)
        await pg.wait_for_timeout(800)
        await pg.click('#btnBack'); await pg.wait_for_timeout(1200)
        t = await pg.evaluate("() => { const e = document.querySelector('.pr-farm .fm-bd'); return e && !e.hidden ? e.textContent : null; }")
        check('한 구역 캐면 숫자 1', t == '1', t)
        check('오류 없음', not errs, errs[:2])
        summary(); await b.close()
asyncio.run(main())
