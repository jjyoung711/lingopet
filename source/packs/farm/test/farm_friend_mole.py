"""친구 방 방문 화면의 두더지 아저씨 → 내 감자 판매 창. 사이트 8766 · 모의 서버 8770 필요."""
import asyncio
from farm_common import *
R = {"user_id": "u-friend", "nick": "Mina", "xp": 1200, "pet": {"breed": "maltese", "name": "Coco", "k": "", "st": "home"}, "room": {"sp": "dog", "items": {}, "coins": 10}, "album": {"cards": [], "grads": []}}
async def main():
    async with async_playwright() as p:
        b, ctx, pg, errs = await setup(p, coins=100, login=True)
        mock('/__set', {'uid': UID, 'patch': {'potatoes': 7, 'seeds': 0}, 'bump': True})
        before = acct()
        await pg.evaluate("(r) => window.__rank.visit(r)", R); await pg.wait_for_timeout(1500)
        check('친구 방에 두더지 단추', await pg.locator('.vs-side [data-k="mole"]').count() == 1)
        box = await pg.locator('.vs-side [data-k="mole"] img').bounding_box()
        check('아이콘 크기가 다른 단추와 같음(31px)', box and abs(box['width'] - 31) < 2 and abs(box['height'] - 31) < 2, box)
        await pg.screenshot(path='/tmp/fv/visit_mole.png')
        await pg.locator('.vs-side [data-k="mole"]').click(); await pg.wait_for_timeout(1500)
        check('판매 창이 열림', await pg.locator('.fm-trade').count() == 1)
        pots = str(acct()['acct']['state']['potatoes'])
        check('내 감자 7개가 보임', pots == '7', pots)
        await pg.screenshot(path='/tmp/fv/visit_mole_open.png')
        await pg.locator('.fm-st.p').click(); await pg.locator('.fm-st.p').click(); await pg.wait_for_timeout(200)
        await pg.locator('.fm-sell').click(); await pg.wait_for_timeout(1500)
        check('판매 완료 화면', await pg.locator('.fm-rc').count() == 1)
        a = acct(); pot = a['acct']['state']['potatoes']
        check('감자 7 → 4', pot == 4, pot)
        await pg.screenshot(path='/tmp/fv/visit_mole_paid.png')
        await pg.locator('.fm-sell.ok').click(); await pg.wait_for_timeout(300)
        await pg.locator('.fm-x').click(); await pg.wait_for_timeout(500)
        check('닫으면 친구 방으로 그대로', await pg.locator('.fm-trade').count() == 0 and await pg.locator('.vs-room').count() == 1)
        check('오류 없음', not errs, errs[:2])
        summary(); await b.close()
asyncio.run(main())
