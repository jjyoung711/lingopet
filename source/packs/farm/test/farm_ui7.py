"""감자밭 검사 7: 빠르게 연달아 누르기 · 화면을 나가면서 · 동작 줄이기 · 키보드"""
import asyncio
from farm_common import *
async def main():
    async with async_playwright() as p:
        b, ctx, pg, errs = await setup(p, coins=100)
        mock('/__set', {'uid': UID, 'patch': {'tools': {'hoe': {'basic': 0, 'silver': 5, 'gold': 0}, 'can': {'basic': 0, 'silver': 5, 'gold': 0}}, 'seeds': 30}})
        await to_farm(pg); await pick_mode(pg, 'hoe')
        c0 = acct()['calls']
        for i in (0, 1, 2, 3):      # 빠르게 네 번
            await pg.locator('.fm-plot').nth(i).click(delay=0); await pg.wait_for_timeout(40)
        await pg.wait_for_timeout(2500)
        a = acct(); st = a['acct']['state']
        check('빠르게 연달아 눌러도 결과는 한 번만 (괭이 5 → 4, 칸 10개)', st['tools']['hoe']['silver'] == 4 and sum(1 for c in st['cells'] if c['tilled']) == 10, (st['tools']['hoe'], a['calls'] - c0))
        # 화면을 나가면서: 구역 2 갈기 직후 바로 뒤로
        await pg.locator('.fm-plot').nth(15).click(); await pg.wait_for_timeout(120)
        await pg.click('#btnBack'); await pg.wait_for_timeout(2500)
        st = acct()['acct']['state']
        check('누르자마자 화면을 나가도 한 번만 반영', st['tools']['hoe']['silver'] == 3 and sum(1 for c in st['cells'] if c['tilled']) == 20, st['tools']['hoe'])
        await to_farm(pg)
        sj = await cell_srcs(pg, 15); check('다시 들어오면 결과 그대로 보임', sj[0] == 'soil-tilled-dry.png', sj)
        # 동작 줄이기: 애니메이션 없이 바로 결과
        await pg.emulate_media(reduced_motion='reduce')
        await pick_mode(pg, 'seeds')
        await pg.locator('.fm-plot').nth(0).click(); await pg.wait_for_timeout(500)
        sj = await cell_srcs(pg, 0); art = await pg.evaluate("() => document.querySelector('.fm-art').style.backgroundImage")
        st = acct()['acct']['state']
        check('동작 줄이기: 바로 결과 · 동작 시트 안 그림 · 한 번만 반영', sj[1] == 'crop-seeded.png' and 'motion' not in art and st['seeds'] == 10 + 10, (sj, art[-40:], st['seeds']))
        await pg.emulate_media(reduced_motion='no-preference')
        # 키보드: 화살표로 칸 이동 · Enter로 누름
        await pick_mode(pg, 'can')
        await pg.locator('.fm-plot').nth(0).focus(); await pg.keyboard.press('ArrowDown'); await pg.keyboard.press('ArrowRight')
        foc = await pg.evaluate("() => document.activeElement.dataset.i"); check('화살표로 이동 (0 → 아래 → 오른쪽 = 6)', foc == '6', foc)
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(3000)
        st = acct()['acct']['state']; check('Enter로 물주기 (구역 1)', all(len(c['waters']) == 1 for c in st['cells'][:10]), st['tools']['can'])
        print('errors:', errs[:5]); summary(); await b.close()
asyncio.run(main())
