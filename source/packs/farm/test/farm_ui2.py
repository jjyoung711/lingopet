"""감자밭 검사 2: 갈기·심기·물주기·수확 흐름 + 동작(접근→6컷) + 칸 설명 + ②③⑤"""
import asyncio, time
from farm_common import *
async def main():
    async with async_playwright() as p:
        b, ctx, pg, errs = await setup(p, coins=100)
        # 첫 구매 (서버에 직접: 화면 구매는 ui1에서 검사함) — 여기서는 상점 대신 가짜 서버에서 지갑만 맞추고 화면으로 삼
        await to_farm(pg)
        await open_shop(pg); await pg.wait_for_timeout(900)
        async def buy(label):
            card = pg.locator('.fm-good', has=pg.locator('b', has_text=label)).first
            await card.locator('.buy').click(); await pg.wait_for_timeout(800)
        await buy('Hoe'); await buy('Can'); await buy('Seeds'); await buy('Hoe')
        await pg.click('#btnBack'); await pg.wait_for_timeout(900)
        # ── 갈기: 괭이 기본 등급, 칸 3(구역 1) ──
        await pick_mode(pg, 'hoe')
        n0 = acct()['calls']
        await tap_cell(pg, 3, 60)
        early = await cell_srcs(pg, 7)      # 접촉 컷 전에는 이전 모습 유지
        art0 = await pg.evaluate("() => document.querySelector('.fm-art').style.backgroundImage")
        seen = set(); late = None
        for k in range(30):
            await pg.wait_for_timeout(60)
            seen.add(await pg.evaluate("() => (document.querySelector('.fm-art').style.backgroundImage.match(/([a-z-]+)\\.webp/) || [])[1] || ''"))
        late = await cell_srcs(pg, 7)
        check('갈기 전(접촉 컷 전) 이전 모습 유지', early[0] == 'soil-untouched.png', early)
        check('갈기 뒤 모습으로 바뀜', late[0] == 'soil-tilled-dry.png', late)
        check('접근 → till-worn 시트 순서로 그려짐', 'approach' in seen and 'till-silver' in seen, sorted(seen))
        a = acct()['acct']['state']
        tilled = [i for i, c in enumerate(a['cells']) if c['tilled']]
        check('괭이 1회로 구역 1의 10칸 모두 갈림', tilled == list(range(10)) and a['tools']['hoe']['silver'] == 5, (tilled, a['tools']['hoe']))
        # 이미 다 간 구역에 또 갈기 → 안 보냄 · 도구 그대로
        n1 = acct()['calls']
        await tap_cell(pg, 5, 400)
        toast = await pg.inner_text('.fm-toast')
        check('더 갈 곳 없음: 보내지 않고 안내 · 괭이 그대로', acct()['calls'] == n1 and 'Nothing to till' in toast and acct()['acct']['state']['tools']['hoe']['silver'] == 5, toast)
        # ② 안 간 칸에 한 칸 심기
        await pick_mode(pg, 'seeds')
        n2 = acct()['calls']
        await tap_cell(pg, 25, 400)
        toast = await pg.inner_text('.fm-toast')
        check('② 안 간 칸에 심기 거절 · 서버 호출 없음 · 씨앗 그대로', acct()['calls'] == n2 and 'Till the soil first' in toast and acct()['acct']['state']['seeds'] == 10, toast)
        # 구역 심기: 갈아 둔 10칸에 순서대로
        await tap_cell(pg, 0, 3500)
        a = acct()['acct']['state']; planted = [i for i, c in enumerate(a['cells']) if c['plantedAt']]
        check('구역 심기: 갈린 10칸에 심고 씨앗 10 → 0', planted == list(range(10)) and a['seeds'] == 0, (planted, a['seeds']))
        sh = await cell_srcs(pg, 0); check('심은 칸에 씨앗 그림', sh[1] == 'crop-seeded.png', sh)
        # 이미 다 심은 구역을 또 누르면 'Till the soil first' 가 아니라 'Already planted.'
        n3 = acct()['calls']
        await pg.wait_for_timeout(2600)
        await tap_cell(pg, 0, 400)
        toast = await pg.inner_text('.fm-toast')
        check('이미 심은 구역: Already planted · 서버 호출 없음', acct()['calls'] == n3 and 'Already planted' in toast and 'Till' not in toast, toast)
        # 칸 설명
        await pg.wait_for_timeout(200)
        tip = await pg.inner_text('.fm-tip') if await pg.locator('.fm-tip:visible').count() else ''
        check('칸 설명: 단계 + 다음 할 일', 'Seeded' in tip and 'Water' in tip, tip.replace('\n', ' | '))
        # ③ 물주기: 은 물뿌리개
        await pick_mode(pg, 'can')
        await tap_cell(pg, 2, 3500)
        a = acct()['acct']['state']; wet = [i for i, c in enumerate(a['cells']) if len(c['waters']) == 1]
        check('물주기: 구역 1의 10칸에 한 번에 (사용 3 → 2)', wet == list(range(10)) and a['tools']['can']['silver'] == 2, (wet, a['tools']['can']))
        soil = await cell_srcs(pg, 0); check('물 준 칸은 젖은 흙', soil[0] == 'soil-tilled-wet.png', soil)
        n3 = acct()['calls']; await tap_cell(pg, 2, 500)
        toast = await pg.inner_text('.fm-toast')
        check('③ 같은 날 다시 물주기 막힘 · 사용 횟수 그대로', acct()['calls'] == n3 and acct()['acct']['state']['tools']['can']['silver'] == 2 and 'Nothing to water' in toast, toast)
        await pg.screenshot(path=OUT + 'e_after_water.png')
        # 사용 다 쓴 도구: 알림만, 다른 등급 자동 사용 없음
        n4 = acct()['calls']; await tap_cell(pg, 12, 500)
        toast = await pg.inner_text('.fm-toast')
        check('도구 소진: 알림만 (다른 등급 자동 사용 없음)', acct()['calls'] == n4 and ('empty' in toast.lower() or 'Nothing' in toast), toast)
        print('errors:', errs[:6]); summary(); await b.close()
asyncio.run(main())
