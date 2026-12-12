"""감자밭 검사 3: 시간이 지나며 자람(④) · 수확 · 가득 찬 보관함 일부 수확(⑤) · 칸 설명 남은 시간"""
import asyncio, time
from farm_common import *
DAY = 86400000
async def main():
    async with async_playwright() as p:
        b, ctx, pg, errs = await setup(p, coins=100)
        off = 0
        async def shift(ms):
            nonlocal off; off += ms; mock('/__time', {'offset': off})
        async def reload_view():
            await pg.evaluate("() => document.dispatchEvent(new Event('visibilitychange'))"); await pg.wait_for_timeout(900)
        def now_ms(): return int(time.time() * 1000) + off
        mock('/__set', {'uid': UID, 'patch': {'tools': {'hoe': {'basic': 0, 'silver': 3, 'gold': 0}, 'can': {'basic': 0, 'silver': 3, 'gold': 0}}, 'seeds': 10}})
        await to_farm(pg)
        await pick_mode(pg, 'hoe')
        await tap_cell(pg, 0, 3200)
        await pick_mode(pg, 'seeds'); await tap_cell(pg, 0, 3600)
        await pick_mode(pg, 'can')
        await tap_cell(pg, 0, 3600)
        s = acct()['acct']['state']; planted_at = s['cells'][0]['plantedAt']; w1 = s['cells'][0]['waters'][0]
        check('심고 첫 물 (구역 1)', len(s['cells'][0]['waters']) == 1 and s['seeds'] == 0)
        # 첫 물 23시간 59분 뒤: 아직 싹 안 남 · 물 줄 수 없음
        await shift(DAY - 60000); await reload_view()
        due = await pg.locator('.fm-plot.due').count(); st0 = await cell_srcs(pg, 0)
        check('첫 물 +23:59 → 아직 물 줄 수 없음 · 씨앗 그림', due == 0 and st0[1] == 'crop-seeded.png', (due, st0))
        await pg.locator('.fm-plot').nth(0).click(); await pg.wait_for_timeout(300)
        tip = await pg.inner_text('.fm-tip')
        check('칸 설명에 남은 시간', ('Growing' in tip or 'Grows in' in tip) and ('m ' in tip or 'h ' in tip), tip.replace('\n', ' | '))
        await shift(120000); await reload_view()
        due = await pg.locator('.fm-plot.due').count(); st1 = await cell_srcs(pg, 0)
        check('④ 24시간 지나면 싹 + 두 번째 물 가능 (물방울 표시 10칸)', due == 10 and st1[1] == 'crop-sprout.png', (due, st1))
        await tap_cell(pg, 0, 3600)
        await shift(DAY + 1000); await reload_view()
        st2 = await cell_srcs(pg, 0); check('두 번째 물 + 24시간 → 줄기', st2[1] == 'crop-growing.png', st2)
        await tap_cell(pg, 0, 3600)
        s = acct()['acct']['state']; check('세 번째 물까지 3회', all(len(c['waters']) == 3 for c in s['cells'][:10]) and s['tools']['can']['silver'] == 0, s['tools']['can'])
        # 세 번째 물 + 23:59:30 → 아직 아님
        await shift(DAY - 30000); await reload_view()
        rd = await pg.locator('.fm-plot.ready').count(); st3 = await cell_srcs(pg, 0)
        check('④ 세 번째 물 +23:59:30 → 아직 수확 불가', rd == 0 and st3[1] == 'crop-growing.png', (rd, st3))
        await pick_mode(pg, 'potato'); n = acct()['calls']; await tap_cell(pg, 0, 500)
        toast = await pg.inner_text('.fm-toast'); check('수확 불가 안내 · 서버 호출 없음', 'Not ready' in toast and acct()['calls'] == n, toast)
        await shift(60000); await reload_view()
        rd = await pg.locator('.fm-plot.ready').count(); st4 = await cell_srcs(pg, 0)
        check('④ 72시간(심은 뒤) 지나면 수확 가능 10칸', rd == 10 and st4[1] == 'crop-ready.png', (rd, st4))
        total = (now_ms() - planted_at) / 3600000; print('   심은 뒤 경과 시간(h):', round(total, 2))
        await pg.screenshot(path=OUT + 'f_ready.png')
        await tap_cell(pg, 4, 4200)
        s = acct()['acct']['state']
        check('수확: 감자 10개 · 칸은 안 간 땅으로', s['potatoes'] == 10 and not any(c['tilled'] for c in s['cells'][:10]), (s['potatoes']))
        po = await pg.inner_text('.fm-po b'); check('보관함 숫자 10', po == '10', po)
        # ⑤ 가득 찬 보관함
        t = now_ms()
        ripe = {'tilled': True, 'plantedAt': t - 80 * 3600000, 'waters': [t - 79 * 3600000, t - 55 * 3600000, t - 30 * 3600000]}
        mock('/__set', {'uid': UID, 'patch': {'potatoes': 49, 'cells': {str(i): ripe for i in range(10, 15)}}, 'bump': True})
        await reload_view()
        await tap_cell(pg, 12, 4200)
        s = acct()['acct']['state']; left = [i for i in range(10, 15) if s['cells'][i]['plantedAt']]
        check('⑤ 보관함 49 + 익은 5칸 → 1개만 수확 · 4칸 남음', s['potatoes'] == 50 and len(left) == 4, (s['potatoes'], left))
        n = acct()['calls']; await tap_cell(pg, 12, 500)
        toast = await pg.inner_text('.fm-toast'); check('가득 차서 더 못 캠 (안내 · 호출 없음)', 'full' in toast.lower() and acct()['calls'] == n, toast)
        cls = await pg.evaluate("() => document.querySelector('.fm-po').className"); check('가득 참 표시', 'full' in cls, cls)
        print('errors:', errs[:6]); summary(); await b.close()
asyncio.run(main())
