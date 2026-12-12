"""로그인 밭(모의 서버)에서 날짜 기준 하루 1번 물주기가 화면에도 맞게 보이는지. 사이트 8766 · 모의 서버 8770 필요."""
import asyncio, time
from farm_common import *
async def main():
    async with async_playwright() as p:
        b, ctx, pg, errs = await setup(p, coins=200, login=True)
        off = 0
        async def shift_to(t_abs):
            nonlocal off; off = int(t_abs - time.time() * 1000); mock('/__time', {'offset': off})
        tzmin = -(await pg.evaluate("() => new Date().getTimezoneOffset()"))
        day_ms = 86400000; local = time.time() * 1000 + tzmin * 60000
        today0 = (local // day_ms) * day_ms - tzmin * 60000      # 오늘 0시 (내 시간대)
        await shift_to(today0 + 22 * 3600000)      # 내 시간대 22:00 (자정까지 2시간)
        await to_farm(pg); await open_shop(pg); await pg.wait_for_timeout(900)
        async def buy(label):
            card = pg.locator('.fm-good', has=pg.locator('b', has_text=label)).first
            await card.locator('.buy').click(); await pg.wait_for_timeout(800)
        await buy('Hoe'); await buy('Can'); await buy('Seeds')
        await pg.click('#btnBack'); await pg.wait_for_timeout(900)
        await pick_mode(pg, 'hoe'); await tap_cell(pg, 0, 900)
        await pick_mode(pg, 'seeds'); await tap_cell(pg, 0, 900)
        await pick_mode(pg, 'can'); await tap_cell(pg, 0, 1100)
        a = acct()['acct']; w = a['state']['cells'][0]['waters']
        check('심은 날 바로 첫 물 · 물뿌리개 2회 남음', len(w) == 1 and a['state']['tools']['can']['silver'] == 2, a['state']['tools'])
        due = await pg.evaluate("() => document.querySelectorAll('.fm-plot')[0].classList.contains('due')")
        check('물 준 뒤 오늘은 물 필요 표시 없음', due is False, due)
        await tap_cell(pg, 0, 900)
        a = acct()['acct']; check('같은 날 다시 눌러도 물뿌리개 횟수 그대로', a['state']['tools']['can']['silver'] == 2 and len(a['state']['cells'][0]['waters']) == 1, a['state']['tools'])
        # 2시간 5분 뒤 = 내 시간대 다음 날 0시 5분 → 24시간이 안 지났어도 다시 물 가능
        await shift_to(today0 + 24 * 3600000 + 5 * 60000)
        await pick_mode(pg, 'hoe'); await tap_cell(pg, 10, 1200)      # 아무 행동이나 한 번 하면 서버 시각을 새로 받음
        await pick_mode(pg, 'can'); await pg.wait_for_timeout(600)
        due = await pg.evaluate("() => document.querySelectorAll('.fm-plot')[0].classList.contains('due')")
        check('내 시간대 자정이 지나면 (2시간 5분만 지나도) 물 필요 표시', due is True, due)
        await tap_cell(pg, 0, 1100)
        a = acct()['acct']; check('둘째 날 둘째 물 · 물뿌리개 1회 남음', len(a['state']['cells'][0]['waters']) == 2 and a['state']['tools']['can']['silver'] == 1, a['state']['tools'])
        print('errors:', errs[:5]); summary(); await b.close()
asyncio.run(main())
