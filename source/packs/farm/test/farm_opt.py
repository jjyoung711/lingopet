"""감자밭 검사: 서버가 6초 걸려도 누르는 즉시 화면에 반영 · 뒤에서 순서대로 확인 · 거절되면 서버 기준으로 되돌리고 알림"""
import asyncio, time
from farm_common import *
async def buy(pg, label):
    card = pg.locator('.fm-good', has=pg.locator('b', has_text=label)).first
    await card.locator('.buy').click(); await pg.wait_for_timeout(800)
async def until(pg, i, soil=None, crop=None, ms=4000):
    t0 = time.time()
    while (time.time() - t0) * 1000 < ms:
        s = await cell_srcs(pg, i)
        if (soil is None or s[0] == soil) and (crop is None or s[1] == crop): return round(time.time() - t0, 2)
        await pg.wait_for_timeout(60)
    return None
async def main():
    async with async_playwright() as p:
        b, ctx, pg, errs = await setup(p, coins=100)
        await to_farm(pg); await open_shop(pg); await pg.wait_for_timeout(900)
        await buy(pg, 'Hoe'); await buy(pg, 'Can'); await buy(pg, 'Seeds')
        await pg.click('#btnBack'); await pg.wait_for_timeout(900)
        mock('/__delay', {'ms': 6000})      # 서버가 6초 걸림
        # ① 갈기: 6초를 기다리지 않고 화면이 바뀜
        await pick_mode(pg, 'hoe')
        t0 = time.time(); await tap_cell(pg, 3, 0)
        t = await until(pg, 7, soil='soil-tilled-dry.png', ms=5000)
        check('① 갈기: 서버 6초여도 3초 안에 갈린 땅으로', t is not None and t < 3.5, t)
        chip = await pg.locator('.fm-pend:visible, .fm-stale:visible').count() if await pg.locator('.fm-pend, .fm-stale').count() else 0
        check('확인을 기다리는 동안 "대기" 표시 없음', chip == 0, chip)
        # ② 바로 이어서 심기 (갈기 확인이 끝나기 전에)
        await pick_mode(pg, 'seeds'); await tap_cell(pg, 0, 0)
        t = await until(pg, 0, crop='crop-seeded.png', ms=6000)
        check('② 심기: 서버가 아직 갈기를 확인하기 전에도 3초 안에 심어짐', t is not None and t < 4.5, t)
        # ③ 물주기도 바로
        await pick_mode(pg, 'can'); await tap_cell(pg, 2, 0)
        t = await until(pg, 0, soil='soil-tilled-wet.png', ms=6000)
        check('③ 물주기: 바로 젖은 땅으로', t is not None and t < 4.5, t)
        # ④ 서버는 줄 서서 하나씩: 18초쯤 뒤 모두 반영
        await pg.wait_for_timeout(19000)
        a = acct()['acct']['state']
        planted = [i for i, c in enumerate(a['cells']) if c['plantedAt']]; tilled = [i for i, c in enumerate(a['cells']) if c['tilled']]
        check('④ 서버에도 순서대로 반영: 갈림 10 · 심김 10 · 씨앗 0', len(tilled) == 10 and len(planted) == 10 and a['seeds'] == 0, (len(tilled), len(planted), a['seeds']))
        s0 = await cell_srcs(pg, 0)
        check('끝난 뒤 화면 그대로 (되돌아가지 않음)', s0 == ['soil-tilled-wet.png', 'crop-seeded.png'], s0)
        q = await pg.evaluate("() => window.__farm ? 1 : 0")
        mock('/__delay', {'ms': 0})
        # ⑤ 거절: 다른 기기에서 밭이 바뀌어 서버가 안 받는 경우 → 화면을 서버 기준으로 되돌리고 알림
        mock('/__wallet', {'uid': UID, 'balance': 100}); await pg.evaluate("() => { window.__pet.S.coins.balance = 100; }")
        await open_shop(pg); await pg.wait_for_timeout(900); await buy(pg, 'Seeds')
        await pg.click('#btnBack'); await pg.wait_for_timeout(900)
        await pick_mode(pg, 'hoe'); await tap_cell(pg, 13, 3200)
        s13 = await cell_srcs(pg, 13); check('⑤-0 구역 2 갈림 (화면)', s13[0] == 'soil-tilled-dry.png', s13)
        st = acct()['acct']['state']; print('cell shape', st['cells'][13])
        fresh = dict(st['cells'][13]); fresh['tilled'] = False
        mock('/__set', {'uid': UID, 'patch': {'cells': {str(i): dict(st['cells'][i], tilled=False) for i in range(10, 20)}}})
        mock('/__delay', {'ms': 2500})
        await pick_mode(pg, 'seeds'); await tap_cell(pg, 13, 0)
        t = await until(pg, 13, crop='crop-seeded.png', ms=2300)
        check('⑤-1 일단 바로 심어진 것처럼 보임', t is not None, t)
        await pg.wait_for_timeout(4500); mock('/__delay', {'ms': 0})
        s13 = await cell_srcs(pg, 13); toast = await pg.inner_text('.fm-toast') if await pg.locator('.fm-toast').count() else ''
        check('⑤-2 서버가 거절 → 화면이 서버 기준으로 되돌아감', s13[1] == '' , s13)
        check('⑤-3 알림 표시', 'Till the soil first' in toast, toast)
        a = acct()['acct']['state']; check('⑤-4 서버 씨앗 그대로', a['seeds'] == 10, a['seeds'])
        print('errors:', errs)
        await b.close()
    summary()
asyncio.run(main())
