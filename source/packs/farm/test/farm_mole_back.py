import asyncio, sys
sys.path.insert(0, '/home/claude/hub/packs/farm/test')
from farm_common import *
R = {"user_id": "u-friend", "nick": "Mina", "xp": 1200, "pet": {"breed": "maltese", "name": "Coco", "k": "", "st": "home"}, "room": {"sp": "dog", "items": {}, "coins": 10}, "album": {"cards": [], "grads": []}}
async def main():
    async with async_playwright() as p:
        b, ctx, pg, errs = await setup(p, coins=100, login=True)
        mock('/__set', {'uid': UID, 'patch': {'potatoes': 7, 'seeds': 0}, 'bump': True})
        before = acct()['acct']['state']['potatoes']
        await pg.evaluate("(r) => window.__rank.visit(r)", R); await pg.wait_for_timeout(1500)
        await pg.locator('.vs-side [data-k="mole"]').click(); await pg.wait_for_timeout(1200)
        check('판매 창이 열림', await pg.locator('.fm-trade').count() == 1)
        await pg.locator('.fm-st.p').click(); await pg.wait_for_timeout(200)
        await pg.evaluate("() => history.back()"); await pg.wait_for_timeout(800)
        check('뒤로 = 판매 창만 닫힘', await pg.locator('.fm-trade').count() == 0)
        check('친구 방에 그대로', await pg.locator('.vs-room').count() == 1)
        check('감자 안 팔림', str(acct()['acct']['state']['potatoes']) == str(before), acct()['acct']['state']['potatoes'])
        # 다시 열고 한 번 더 뒤로 → 이번엔 친구 방을 나감
        await pg.locator('.vs-side [data-k="mole"]').click(); await pg.wait_for_timeout(800)
        check('다시 열림', await pg.locator('.fm-trade').count() == 1)
        await pg.evaluate("() => history.back()"); await pg.wait_for_timeout(600)
        check('두 번째도 창만 닫힘', await pg.locator('.fm-trade').count() == 0 and await pg.locator('.vs-room').count() == 1)
        await pg.evaluate("() => history.back()"); await pg.wait_for_timeout(1000)
        check('창이 없을 때 뒤로 = 친구 방을 나감', await pg.locator('.vs-room').count() == 0)
        check('오류 없음', not errs, errs[:2])
        summary(); await b.close()
asyncio.run(main())
