"""구역을 옮겨 걸어갈 때 펫이 찌부되지 않음(걷는 동안 높이=너비). 사이트 8766 · 모의 서버 8770 필요."""
import asyncio
from farm_common import *
PROBE = "() => { const r = document.querySelector('.fm-pet').getBoundingClientRect(); return [r.width, r.height]; }"
async def main():
    async with async_playwright() as p:
        for sp, nth in (('dog', 0), ('cat', 0)):
            b, ctx, pg, errs = await setup(p, sp=sp, breed_nth=nth, coins=100, login=True)
            mock('/__set', {'uid': UID, 'patch': {'seeds': 99, 'tools': {'hoe': {'basic': 9, 'silver': 9, 'gold': 9}, 'can': {'basic': 9, 'silver': 9, 'gold': 9}}}, 'bump': True})
            await pg.wait_for_timeout(300); await to_farm(pg); await pg.wait_for_timeout(2500)
            await pick_mode(pg, 'hoe'); await tap_cell(pg, 0, 2200)
            await pg.locator('.fm-plot').nth(10).click()
            sq = False; moved = False
            for _ in range(14):
                await pg.wait_for_timeout(60)
                w, h = await pg.evaluate(PROBE)
                if abs(w - h) > 1: sq = True
                if await pg.evaluate("() => document.querySelector('.fm-pet').classList.contains('fm-go')"): moved = True
            check(sp + ' 걷는 모습이 보임', moved)
            check(sp + ' 걷는 동안 찌부 없음', not sq)
            check(sp + ' 오류 없음', not errs, errs[:2])
            await b.close()
        summary()
asyncio.run(main())
