"""감자밭 검사 4: 두더지 가게 — 그림 바뀜 · 개수 · 시세 한도(⑥) · 상시 납품 · 한도 줄이기 · 날짜 넘어감(⑦) · 응답 끊김 재시도(⑧)"""
import asyncio, time
from farm_common import *
DAY = 86400000
async def main():
    async with async_playwright() as p:
        b, ctx, pg, errs = await setup(p, coins=20)
        off = 0
        async def shift_to(t_abs):      # 서버 시각을 t_abs(ms)로
            nonlocal off; off = int(t_abs - time.time() * 1000); mock('/__time', {'offset': off})
        mock('/__set', {'uid': UID, 'patch': {'potatoes': 30}})
        await to_farm(pg); await open_shop(pg); await pg.wait_for_timeout(900)
        await pg.locator('.fm-stall').click(); await pg.wait_for_timeout(900)
        mole = lambda: pg.evaluate("() => document.querySelector('.fm-mole img').getAttribute('src').split('/').pop()")
        check('두더지 인사 그림으로 열림', await mole() == 'mole_greet.png', await mole())
        await pg.screenshot(path=OUT + 'g_trade_open.png')
        price = int(await pg.inner_text('.fm-p')); print('   오늘 단가', price)
        qin = pg.locator('.fm-in')
        await pg.click('.fm-st.p'); await pg.wait_for_timeout(200)
        check('개수를 고르면 감정(appraise) 그림', await mole() == 'mole_appraise.png', await mole())
        v = await qin.input_value(); check('+ 단추로 개수 2', v == '2', v)
        await qin.fill('4'); await pg.wait_for_timeout(200)
        sumtxt = (await pg.inner_text('.fm-sum')).replace('\n', ' ')
        check('합계 표시 "4 × 단가 = 받을 코인"', f'4 × {price} =' in sumtxt and str(4 * price) in sumtxt, sumtxt)
        w0 = await pg.evaluate("() => window.__pet.S.coins.balance"); pot0 = acct()['acct']['state']['potatoes']
        await pg.click('.fm-sell'); await pg.wait_for_timeout(1200)
        a = acct()['acct']; st = a['state']
        check('⑥ 4개 시세 판매: 감자 30→26 · 코인 +4×단가', st['potatoes'] == 26 and a['net'] == 4 * price, (st['potatoes'], a['net']))
        check('판매 뒤 두더지 지급 그림', await mole() == 'mole_pay.png', await mole())
        got = await pg.inner_text('.fm-got')
        w1 = await pg.evaluate("() => window.__pet.S.coins.balance")
        check('받은 코인만 표시 (보관·한도·지갑 줄 없음)', str(4 * price) in got and await pg.locator('.fm-meta').count() == 0, got)
        check('지갑에 한 번만 반영', w1 == w0 + 4 * price, (w0, w1))
        led = await pg.evaluate("() => window.__pet.S.ledger[0]"); check('내역: Potato sales', led and led['w'] == 'Potato sales' and led['d'] == 4 * price, led)
        await pg.screenshot(path=OUT + 'h_receipt.png')
        await pg.click('.fm-sell.ok'); await pg.wait_for_timeout(500)
        check('확인 뒤 다시 인사 그림', await mole() == 'mole_greet.png', await mole())
        # 한도: 남은 6 — 10개를 고르면 6으로 줄이고, 남는 4개를 자동 납품하지 않음
        calls = acct()['calls']
        await qin.fill('10'); await pg.wait_for_timeout(300)
        v = await qin.input_value(); note = await pg.inner_text('.fm-note')
        check('한도 6: 10 입력 → 6으로 줄임 + 안내', v == '6' and 'Limit 6' in note, (v, note))
        await pg.click('.fm-sell'); await pg.wait_for_timeout(1200)
        st = acct()['acct']['state']
        check('⑥ 6개 판매 (별도 묶음) · 감자 20 · 자동 납품 없음', st['potatoes'] == 20 and sum(s['qty'] for s in st['marketSales']) == 10 and len(st['marketSales']) == 2, (st['potatoes'], st['marketSales']))
        await pg.click('.fm-sell.ok'); await pg.wait_for_timeout(400)
        dis = await pg.is_disabled('.fm-sell'); stxt = await pg.inner_text('.fm-sum')
        check('한도 0: 판매 단추 막힘', dis, stxt)
        check('Market/Delivery 탭 없음 (오늘 시세만)', await pg.locator('.fm-chs').count() == 0)
        st = acct()['acct']['state']
        # 한도 돌아오는 시각: 첫 묶음 4개가 72시간 뒤, 둘째 6개는 그 뒤
        ms = sorted(st['marketSales'], key=lambda s: s['at'])
        check('판매 창에 상태 줄(.fm-meta) 없음', await pg.locator('.fm-meta').count() == 0)
        await pg.screenshot(path=OUT + 'i_quota0.png')
        await pg.click('.fm-x'); await pg.wait_for_timeout(300)
        # 71:59 vs 72:00
        await shift_to(ms[0]['at'] + 72 * 3600000 - 2000)
        await pg.evaluate("() => document.dispatchEvent(new Event('visibilitychange'))"); await pg.wait_for_timeout(500)
        await pg.locator('.fm-stall').click(); await pg.wait_for_timeout(800)
        q1 = (await pg.inner_text('.fm-sell')).strip(); check('⑥ 72시간 2초 전: 한도 0 (판매 단추 Limit reached)', q1 == 'Limit reached', q1)
        await pg.click('.fm-x'); await pg.wait_for_timeout(300)
        await shift_to(ms[0]['at'] + 72 * 3600000 + 1000)
        await pg.evaluate("() => document.dispatchEvent(new Event('visibilitychange'))"); await pg.wait_for_timeout(500)
        await pg.locator('.fm-stall').click(); await pg.wait_for_timeout(800)
        q2 = await pg.get_attribute('.fm-in', 'max'); check('⑥ 72시간 1초 뒤: 첫 묶음 4개만 돌아옴', q2 == '4', q2)
        await pg.click('.fm-x'); await pg.wait_for_timeout(300)
        await shift_to(ms[1]['at'] + 72 * 3600000 + 1000)
        await pg.evaluate("() => document.dispatchEvent(new Event('visibilitychange'))"); await pg.wait_for_timeout(500)
        await pg.locator('.fm-stall').click(); await pg.wait_for_timeout(800)
        q3 = await pg.get_attribute('.fm-in', 'max'); check('⑥ 둘째 묶음까지 지나면 10', q3 == '10', q3)
        await pg.click('.fm-x'); await pg.wait_for_timeout(300)
        # ⑦ 날짜 넘어감: 화면은 어제 시세를 보고 있는데 서버는 이미 다음 날
        base = (int(time.time() * 1000) // DAY + 40) * DAY      # 가상의 어느 날 23:59:50
        await shift_to(base + DAY - 10000)
        await pg.evaluate("() => document.dispatchEvent(new Event('visibilitychange'))"); await pg.wait_for_timeout(600)
        await pg.locator('.fm-stall').click(); await pg.wait_for_timeout(800)
        pA = await pg.inner_text('.fm-p'); await pg.fill('.fm-in', '2'); await pg.wait_for_timeout(100)
        mock('/__time', {'offset': int(base + DAY + 600000 - time.time() * 1000)})      # 서버만 다음 날로 (화면은 아직 모름)
        pot = acct()['acct']['state']['potatoes']; net = acct()['acct']['net']
        await pg.click('.fm-sell'); await pg.wait_for_timeout(1500)
        a2 = acct()['acct']; note = await pg.inner_text('.fm-note'); pB = await pg.inner_text('.fm-p')
        check('⑦ 날짜가 바뀐 시세로는 판매 안 됨 (감자·코인 그대로) + 새 시세 표시 + 다시 확인 안내', a2['state']['potatoes'] == pot and a2['net'] == net and ('Price' in note or 'Check' in note), (note, pA, pB))
        await pg.screenshot(path=OUT + 'j_quote_changed.png')
        await pg.click('.fm-sell'); await pg.wait_for_timeout(1500)
        a3 = acct()['acct']; check('⑦ 새 시세로 다시 확인하고 누르면 판매', a3['state']['potatoes'] == pot - 2 and a3['net'] == net + 2 * int(pB), (a3['state']['potatoes'], a3['net'], pB))
        await pg.click('.fm-sell.ok'); await pg.wait_for_timeout(300)
        # ⑧ 응답 끊김: 서버는 처리했는데 앱은 응답을 못 받음 → 같은 번호로 다시 → 한 번만 반영
        mock('/__drop', {'n': 1}); pot = acct()['acct']['state']['potatoes']; wal = await pg.evaluate("() => window.__pet.S.coins.balance")
        await pg.fill('.fm-in', '1'); await pg.click('.fm-sell'); await pg.wait_for_timeout(1500)
        pend = await pg.evaluate("() => Object.keys(localStorage).filter(k => k.startsWith('lp-farm-pend:'))")
        wal1 = await pg.evaluate("() => window.__pet.S.coins.balance")
        wait_txt = (await pg.inner_text('.fm-tb')).replace('\n', ' ')
        check('⑧ 응답 못 받음: 확인 중 표시 · 지갑 그대로 · 대기 기록', len(pend) == 1 and wal1 == wal and 'Waiting' in wait_txt, (pend, wal, wal1, wait_txt[-60:]))
        check('   (서버는 이미 한 번 처리함)', acct()['acct']['state']['potatoes'] == pot - 1)
        await pg.evaluate("() => window.dispatchEvent(new Event('online'))"); await pg.wait_for_timeout(1800)
        a4 = acct()['acct']; wal2 = await pg.evaluate("() => window.__pet.S.coins.balance")
        pend2 = await pg.evaluate("() => Object.keys(localStorage).filter(k => k.startsWith('lp-farm-pend:'))")
        check('⑧ 다시 보내도 한 번만 반영 · 대기 기록 사라짐 · 지갑 한 번 증가', a4['state']['potatoes'] == pot - 1 and len(pend2) == 0 and wal2 == wal + int(pB), (a4['state']['potatoes'], pend2, wal, wal2))
        print('errors:', errs[:6]); summary(); await b.close()
asyncio.run(main())
