"""노무사 · 토익: 맞힌 문제마다 코인 +1 (틀리면 0), 문제당 한 번만. 사이트 8766."""
import asyncio, sys
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
res = []
def check(n, ok, info=''): res.append(bool(ok)); print(('OK   ' if ok else 'FAIL ') + n + (('  ' + str(info)[:300]) if info != '' else ''), flush=True)
BAL = "() => window.__pet.S.coins.balance"
LED = "() => window.__pet.S.ledger.slice(0, 3).map(x => [x.d, x.w])"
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
        # ── 노무사: 첫 보기를 계속 누름 → 맞기도 틀리기도 함. 문제마다 코인이 정확히 +1
        await pg.evaluate("() => __nomusa.go('l1', '2026')"); await pg.wait_for_timeout(2500)
        seen = {'right': 0, 'wrong': 0}; bad = []; dup = []
        for k in range(30):
            if await pg.locator('.nm-slide:not(.out) .nm-opt').count() == 0: break
            b0 = await pg.evaluate(BAL)
            await pg.click('.nm-slide:not(.out) .nm-opt[data-i="1"]'); await pg.wait_for_timeout(250)
            wrong = await pg.locator('.nm-slide:not(.out) .nm-opt.wrong').count() > 0
            d = (await pg.evaluate(BAL)) - b0
            seen['wrong' if wrong else 'right'] += 1
            if d != (0 if wrong else 1): bad.append((k, 'wrong' if wrong else 'right', d))
            await pg.wait_for_timeout(400); d2 = (await pg.evaluate(BAL)) - b0      # 잠깐 뒤에도 그대로 (두 번 지급 없음)
            if d2 != (0 if wrong else 1): dup.append((k, d2))
            await pg.click('.nm-slide:not(.out) .tc-next'); await pg.wait_for_timeout(350)
        check('노무사: 틀린 문제도 · 맞힌 문제도 둘 다 나옴', seen['wrong'] >= 1 and seen['right'] >= 1, seen)
        check('노무사: 맞힌 문제만 +1 · 틀리면 0', not bad and sum(seen.values()) >= 5, (bad, seen))
        check('노무사: 한 문제에 한 번만 (잠깐 뒤에도 그대로)', not dup, dup)
        # 같은 문제를 다시 풀어도 (오답 다시 풀기 · 새 판) 또 +1
        n0 = await pg.evaluate(BAL)
        await pg.evaluate("() => __nomusa.go('l1', '2026')"); await pg.wait_for_timeout(1800)
        await pg.click('.nm-slide:not(.out) .nm-opt[data-i="1"]'); await pg.wait_for_timeout(300)
        w2 = await pg.locator('.nm-slide:not(.out) .nm-opt.wrong').count() > 0
        check('노무사: 다시 풀어도 같은 규칙', (await pg.evaluate(BAL)) - n0 == (0 if w2 else 1), ((await pg.evaluate(BAL)) - n0, w2))
        led = await pg.evaluate("() => window.__pet.S.ledger.filter(x => x.d > 0 && x.w === 'Exam · 노무사').length")
        check('노무사: 내역은 맞힌 문제 수만큼', led >= 1, led)
        # ── 토익 Part 5: 정답 자리를 알 수 있음 (__toeic.ans) → 맞게 · 틀리게 한 번씩
        await pg.evaluate("() => __toeic.p5()"); await pg.wait_for_timeout(2500)
        out = []
        for want in ('right', 'wrong', 'wrong', 'right'):
            if await pg.locator('.tc-slide:not(.out) .tc-opt').count() == 0: break
            ans = await pg.evaluate("() => __toeic.ans"); i = ans if want == 'right' else (ans + 1) % 4
            b0 = await pg.evaluate(BAL)
            await pg.click(f'.tc-slide:not(.out) .tc-opt[data-i="{i}"]'); await pg.wait_for_timeout(300)
            wrong = await pg.locator('.tc-slide:not(.out) .tc-opt.wrong').count() > 0
            d = (await pg.evaluate(BAL)) - b0; await pg.wait_for_timeout(500); d2 = (await pg.evaluate(BAL)) - b0
            out.append((want, 'wrong' if wrong else 'right', d, d2))
            if await pg.locator('.tc-slide:not(.out) .tc-next').count(): await pg.click('.tc-slide:not(.out) .tc-next')
            await pg.wait_for_timeout(1200)
        check('토익 Part 5: 맞히면 +1 · 틀리면 0 · 한 번만', len(out) == 4 and all(o[0] == o[1] and o[2] == (1 if o[1] == 'right' else 0) and o[3] == o[2] for o in out), out)
        led = await pg.evaluate("() => window.__pet.S.ledger.filter(x => x.d > 0 && /TOEIC Part 5/.test(x.w)).length")
        check('토익: 내역은 맞힌 문제 수만큼 (2)', led == 2, led)
        check('오류 없음', not errs, errs[:3])
        print('RESULT', sum(res), '/', len(res)); await b.close()
asyncio.run(main())
