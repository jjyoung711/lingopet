"""공부 첫 화면: 한국어·일본어·중국어·영어·Exam 순서 · Exam = 노무사·토익 · 노무사 = 여섯 과목 · 영어에 By Exam 없음 · 토익 진행률·오답 노트 그대로. 사이트 8766."""
import asyncio, sys, json
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
res = []
def check(n, ok, info=''): res.append(bool(ok)); print(('OK   ' if ok else 'FAIL ') + n + (('  ' + str(info)[:260]) if info != '' else ''), flush=True)
SCR = "() => document.getElementById('app').dataset.screen"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 0, 'Bo'); await pg.evaluate("() => { window.__pet.S.tutorialDone = true; }")
        for _ in range(4):
            if await pg.locator('.tour-skip').count(): await pg.click('.tour-skip', force=True); await pg.wait_for_timeout(300)
            if await pg.locator('.pz-shade').count(): await pg.evaluate("() => document.querySelector('.pz-shade').click()"); await pg.wait_for_timeout(500)
        await pg.evaluate("() => { const a = document.querySelector('.al-ask'); if (a) a.remove(); }")
        # 예전 토익 기록 (이동 전): 푼 문제 2개 · 오답 1개
        await pg.evaluate("() => { const kv = window.__pet.kv; kv.set('en:toeic:seen5', '066f8046,acc96a7e'); kv.set('en:toeic:wrong', JSON.stringify([{ t: 1, p: '5', id: '066f8046', you: 'open' }])); }")
        await pg.click('.study-main'); await pg.wait_for_timeout(700)
        langs = await pg.evaluate("() => [...document.querySelectorAll('.ja-lang .ja-lc')].map(b => [b.dataset.l, b.querySelector('b').textContent])")
        check('공부 첫 화면: 한국어 → 일본어 → 중국어 → 영어 → Exam (같은 단추 모양)', langs == [['ko', 'Korean'], ['ja', 'Japanese'], ['zh', 'Chinese'], ['en', 'English'], ['ex', 'Exam']] and await pg.evaluate("() => { const a = [...document.querySelectorAll('.ja-lang .ja-lc')].map(b => b.getBoundingClientRect()); return a.every(r => Math.abs(r.width - a[0].width) < 1 && Math.abs(r.height - a[0].height) < 1); }"), langs)
        await pg.screenshot(path='/tmp/exam_1.png')
        await pg.click('.ja-lc.ex'); await pg.wait_for_timeout(700)
        rows = await pg.evaluate("() => [...document.querySelectorAll('.hk-lvs .hk-ll')].map(x => x.textContent)")
        check('Exam → 노무사 · 토익 두 항목', await pg.evaluate(SCR) == 'en-exams' and rows == ['노무사', '토익'] and await pg.evaluate("() => document.getElementById('title') ? document.getElementById('title').textContent : document.title") is not None, rows)
        await pg.screenshot(path='/tmp/exam_2.png')
        await pg.click('.tc-nomu'); await pg.wait_for_timeout(700)
        subs = await pg.evaluate("() => [...document.querySelectorAll('.nm-hub .hk-ll')].map(x => x.firstChild.textContent)")
        check('노무사 → 과목 다섯 (영역별)', await pg.evaluate(SCR) == 'nomusa' and [x.split('\n')[0] for x in subs] == ['노동법(1)', '노동법(2)', '민법', '사회보험법', '경영학개론'], subs)
        await pg.screenshot(path='/tmp/exam_3.png')
        await pg.click('#btnBack'); await pg.wait_for_timeout(600)
        check('노무사에서 뒤로 → Exam', await pg.evaluate(SCR) == 'en-exams')
        await pg.click('.tc-exam'); await pg.wait_for_timeout(1500)
        st = await pg.evaluate("() => ({ scr: document.getElementById('app').dataset.screen, w: (document.querySelector('.tc-pg i') || {}).style ? document.querySelector('.tc-card[data-k=\"5\"] .tc-pg i').style.width : '', note: (document.querySelector('.tc-nn') || {}).textContent || '' })")
        check('토익 → 예전 토익 화면 · 진행률(푼 2개)·오답 노트(1개) 그대로', st['scr'] == 'en-toeic' and st['w'] not in ('', '0%', '0.0%') and st['note'] == '1', st)
        await pg.click('#btnBack'); await pg.wait_for_timeout(600)
        check('토익에서 뒤로 → Exam', await pg.evaluate(SCR) == 'en-exams')
        await pg.click('#btnBack'); await pg.wait_for_timeout(600)
        check('Exam에서 뒤로 → 공부 첫 화면 (Exam 표시가 마지막 고른 것)', await pg.evaluate(SCR) == 'lang' and await pg.locator('.ja-lc.ex.last').count() == 1)
        await pg.click('.ja-lc.en'); await pg.wait_for_timeout(800)
        cards = await pg.evaluate("() => [...document.querySelectorAll('.en-by .tx b')].map(x => x.textContent)")
        check('영어: By Exam 없음 · 나머지 그대로', await pg.evaluate(SCR) == 'en-home' and 'By Exam' not in cards and cards == ['By Level', 'By Genre'], cards)
        check('오류 없음', not errs, errs[:3])
        print('RESULT', sum(res), '/', len(res)); await b.close()
asyncio.run(main())
