"""안 캐면 썩음 (화면): 익은 날·다음 날은 ready, 5일째는 썩은 모습 → 캐기로 치우면 감자 없이 빈 땅. 사이트 8766 · 모의 서버 8770 필요."""
import asyncio, time
from farm_common import *
DAY = 86400000
async def main():
    async with async_playwright() as p:
        b, ctx, pg, errs = await setup(p, coins=100, login=True)
        mock('/__reset')
        tzmin = -(await pg.evaluate("() => new Date().getTimezoneOffset()"))
        # 2027-01-10 (내 시간대) 0시 기준
        d0 = int(time.mktime((2027, 1, 10, 0, 0, 0, 0, 0, -1)) * 1000)
        d0 = int(__import__('calendar').timegm((2027, 1, 10, 0, 0, 0)) * 1000) - tzmin * 60000
        H = 3600000
        def cell(plant_day):
            t = d0 + plant_day * DAY
            return {'tilled': True, 'plantedAt': t + 8 * H, 'waters': [t + 9 * H, t + DAY + 9 * H, t + 2 * DAY + 9 * H]}
        cells = {str(i): cell(0) for i in range(0, 10)}      # 0일째 심음 → 5일째는 썩음
        cells.update({str(i): cell(1) for i in range(10, 20)})      # 1일째 심음 → 5일째는 4일째(마지막 날) ready
        mock('/__set', {'uid': UID, 'patch': {'potatoes': 0, 'seeds': 0, 'cells': cells}, 'bump': True})
        off = int(d0 + 5 * DAY + 2 * H - time.time() * 1000); mock('/__time', {'offset': off})
        await to_farm(pg); await pg.wait_for_timeout(1500)
        info = await pg.evaluate("() => [0, 10, 20].map(i => { const b = document.querySelectorAll('.fm-plot')[i]; return [b.querySelector('.crop').hidden ? 'none' : b.querySelector('.crop').getAttribute('src').split('/').pop(), b.querySelector('.crop').classList.contains('rotten'), b.classList.contains('ready'), b.getAttribute('aria-label')]; })")
        print(info)
        await pg.screenshot(path='/tmp/fv/rot_field.png')
        check('5일째: 0일째에 심은 칸은 썩은 모습', info[0][1] is True and info[0][2] is False and 'Rotten' in info[0][3], info[0])
        check('5일째: 1일째에 심은 칸은 아직 ready(마지막 날)', info[1][1] is False and info[1][2] is True, info[1])
        check('빈 땅은 그림 없음', info[2][0] == 'none', info[2])
        await pick_mode(pg, 'potato'); await tap_cell(pg, 0, 1500)
        a = acct()['acct']; st = a['state']
        check('썩은 구역 치우기: 감자 0개 · 10칸 빈 땅', st['potatoes'] == 0 and all(not c['tilled'] for c in st['cells'][:10]), (st['potatoes'], st['cells'][0]))
        await tap_cell(pg, 10, 1500)
        a = acct()['acct']; st = a['state']
        check('마지막 날 캐기: 감자 10개', st['potatoes'] == 10, st['potatoes'])
        print('errors:', errs[:5]); summary(); await b.close()
asyncio.run(main())
