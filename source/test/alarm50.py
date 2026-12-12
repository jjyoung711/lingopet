"""펫 알림: ① 밥·물·청결 60% 아래 ② 애정도 50 이하 — 두 알림 예약 (next) · 비콘 전송 · 돌아오면 지움 · 펫 방에서 켜기 묻기 카드. 사이트 8766 필요."""
import asyncio, sys, json
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
res = []
def check(n, ok, info=''): res.append(bool(ok)); print(('OK   ' if ok else 'FAIL ') + n + (('  ' + str(info)) if info != '' else ''), flush=True)
SUB = json.dumps({'endpoint': 'https://fcm.googleapis.com/fcm/send/test123', 'keys': {'p256dh': 'BPk', 'auth': 'au'}})
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True, timezone_id='America/New_York')
        await ctx.clock.install(time='2026-12-10T10:00:00-05:00')
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        sent = []
        async def grab(route):
            try: sent.append(json.loads(route.request.post_data or '{}'))
            except Exception: sent.append({'bad': route.request.post_data})
            await route.fulfill(status=200, content_type='application/json', body='{"ok":true}', headers={'access-control-allow-origin': '*'})
        await ctx.route('**/functions/v1/push', grab)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 0, 'Bo')
        await mod(pg, "S.tutorialDone = true; const D = S.dog; D.food = 75; D.water = 100; D.petClean = 100; D.roomClean = 100; D.aff = 80; D.at = Date.now(); D.last = {};")
        await pg.reload(); await pg.wait_for_timeout(1500)
        await pg.evaluate("() => { const t = document.querySelector('.tour-skip'); if (t) t.click(); const z = document.querySelector('.pz-shade'); if (z) z.click(); }")
        await pg.evaluate("() => { const b = document.querySelector('#btnMe'); if (b && document.getElementById('app').dataset.screen !== 'room') b.click(); }")
        # 1. 켜기 묻기 카드
        found = False
        for _ in range(30):
            await pg.wait_for_timeout(500)
            await pg.evaluate("() => { const z = document.querySelector('.pz-shade'); if (z) z.click(); const t = document.querySelector('.tour-skip'); if (t) t.click(); }")
            if await pg.locator('.al-ask').count(): found = True; break
        scr = await pg.evaluate("() => document.getElementById('app').dataset.screen")
        check('A1. 펫 방에서 Pet Alarm 켜기 카드가 뜸', found, scr)
        if found:
            await pg.wait_for_timeout(500); await pg.screenshot(path='shots/alarm_ask.png')
            card = await pg.evaluate("() => { const e = document.querySelector('.al-box'); return { text: e.innerText.trim(), btns: [...e.querySelectorAll('button')].map(b => b.getAttribute('aria-label')), img: !!e.querySelector('img') }; }")
            check('A2. 그림 + Pet Alarm + ✕ ✓ (설명 글 없음)', card['text'] == 'Pet Alarm' and card['btns'] == ['Not now', 'Turn on'] and card['img'], card)
            await pg.click('.al-no'); await pg.wait_for_timeout(400)
            check('A3. ✕ → 닫힘, 한 번 물어봄으로 기록', await pg.locator('.al-ask').count() == 0 and await pg.evaluate("() => localStorage.getItem('lp-alarm-ask')") == '1')
            await pg.reload(); await pg.wait_for_timeout(9000)
            check('A4. 다시 열어도 3일 동안은 안 물어봄', await pg.locator('.al-ask').count() == 0)
        # 2. 알림 예약 (켜진 상태로 만들고 떠남)
        await ctx.grant_permissions(['notifications'], origin='http://127.0.0.1:8766')
        await pg.evaluate("(s) => { localStorage.setItem('lp-alarm', '1'); localStorage.setItem('lp-alarm-sub', s); localStorage.removeItem('lp-alarm-at'); }", SUB)
        info = await pg.evaluate("""() => { const P = window.__alarm.plans(), Pet = window.__pet;
          const a = Pet.alarmPlan(51, ['aff']), c = Pet.alarmPlan(60, ['food', 'water', 'clean']);
          return { on: window.__alarm.isOn(), list: P.map(x => ({ k: x.k, h: new Date(x.at).getHours(), at: x.at, body: x.body })),
            affMin: a && (a.at - Date.now()) / 60000, careMin: c && (c.at - Date.now()) / 60000, careK: c && c.k }; }""")
        print(info)
        check('B1. 켜짐 상태', info['on'])
        L = info['list']
        check('B2. 알림 두 개: 먼저 밥(60% 아래), 그다음 애정도', len(L) == 2 and L[0]['k'] == 'food' and L[1]['k'] == 'aff' and L[0]['at'] < L[1]['at'], L)
        check('B3. 애정도 80 → 50 이하가 되는 때 = (80-50.5)/8.75시간 ≈ 202분 뒤', info['affMin'] is not None and abs(info['affMin'] - 202.3) < 3, info['affMin'])
        check('B4. 밥 75 → 59 이하가 되는 때 = (75-59.5)/8.75시간 ≈ 106분 뒤', info['careMin'] is not None and abs(info['careMin'] - 106.3) < 3 and info['careK'] == 'food', info['careMin'])
        check('B5. 문구: hungry / misses you', len(L) == 2 and L[0]['body'] == 'Bo is hungry.' and L[1]['body'] == 'Bo misses you.', [x['body'] for x in L])
        check('B6. 둘 다 아침 9시~밤 9시 안', all(9 <= x['h'] <= 21 for x in L), [x['h'] for x in L])
        sent.clear()
        await pg.evaluate("() => window.__alarm.leave()"); await pg.wait_for_timeout(800)
        last = sent[-1] if sent else {}
        check('B7. 떠날 때 서버에 첫 알림 + next(애정도) 보냄', last.get('at') == L[0]['at'] and last.get('body') == 'Bo is hungry.' and len(last.get('next') or []) == 1 and last['next'][0]['body'] == 'Bo misses you.' and last['next'][0]['at'] == L[1]['at'], {k: last.get(k) for k in ('at', 'body', 'next')})
        n = len(sent); await pg.evaluate("() => window.__alarm.leave()"); await pg.wait_for_timeout(500)
        check('B8. 같은 예약은 다시 안 보냄', len(sent) == n)
        await pg.evaluate("() => window.__alarm.back()"); await pg.wait_for_timeout(800)
        check('B9. 돌아오면 at:null로 지움', sent and sent[-1].get('at') is None and 'next' not in sent[-1], sent[-1] if sent else None)
        # 3. 애정도가 먼저(거의 같은 때)면 애정도 하나만
        await mod(pg, "const D = S.dog; D.food = 100; D.water = 100; D.petClean = 100; D.roomClean = 100; D.aff = 55; D.at = Date.now();")
        await pg.reload(); await pg.wait_for_timeout(2500)
        L2 = await pg.evaluate("() => window.__alarm.plans().map(x => x.k)")
        check('C1. 애정도가 먼저 떨어지면 애정도 먼저, 밥은 나중에', L2 == ['aff', 'food'], L2)
        await mod(pg, "const D = S.dog; D.food = 40; D.aff = 45; D.at = Date.now();")
        await pg.reload(); await pg.wait_for_timeout(2500)
        L3 = await pg.evaluate("() => window.__alarm.plans().map(x => [x.k, Math.round((x.at - Date.now()) / 60000)])")
        check('C2. 이미 둘 다 낮게 떠나면 1시간 뒤 애정도 하나 (겹치면 하나)', len(L3) == 1 and L3[0][0] == 'aff' and 55 <= L3[0][1] <= 65, L3)
        check('D. 오류 없음', not errs, errs[:2])
        print('RESULT', sum(res), '/', len(res)); await b.close()
asyncio.run(main())
