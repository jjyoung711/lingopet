"""링고카드 v7 AI 대전의 시계: 한 턴 15초 = 행동 + 2장 중 1장 고르기 (고르기에 시간을 새로 주지 않음) · 친구 대전과 같은 규칙.
 · 시작 교체를 정하지 않으면 15초 뒤 그대로 시작 · 늦게 행동하면 고르기는 남은 시간만 · 가만히 있으면 15초 뒤 대신 둠
usage: ui_aiclock7.py PORT OUTDIR"""
import asyncio, os, sys, time
from playwright.async_api import async_playwright
port, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True); res = []
def check(n, ok, info=''): res.append(bool(ok)); print(('OK   ' if ok else 'FAIL ') + n + (('  ' + str(info)[:260]) if info != '' and not ok else ''), flush=True)
V = "() => { const v = __lc.view, f = document.querySelector('#tbar').firstElementChild, m = /scaleX\\(([0-9.]+)\\)/.exec(f.style.transform || ''); return v && { cur: v.cur, me: v.me, turn: v.turn, phase: v.phase, hand: v.hand.length, busy: __lc.busy, bar: m ? +m[1] : null, on: document.querySelector('#tbar').classList.contains('on'), pick2: document.querySelectorAll('#pick2 .card').length, last: __lc.local && __lc.local.last ? { kind: __lc.local.last.kind, auto: !!__lc.local.last.auto, seat: __lc.local.last.seat } : null, tip: (() => { const n = document.querySelector('.notice'); return n && !n.hidden && n.offsetHeight ? n.textContent.trim() : '' })() } }"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-dev-shm-usage'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True, service_workers='block')
        await ctx.add_init_script("try{localStorage.setItem('lp-lang','ko');localStorage.setItem('lingopet.lingocard.tut','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{port}/lingocard/game/play-lp01.html'); await pg.wait_for_timeout(900)
        await pg.click('#go-ai'); await pg.wait_for_timeout(350); await pg.click('#ai-2'); await pg.click('#ai-start')
        await pg.wait_for_function("() => !document.querySelector('.intro')", timeout=30000); t0 = time.time(); await pg.wait_for_timeout(400)
        v = await pg.evaluate(V); check('시작 교체: 15초 시계가 가득 찬 채 시작', v['phase'] == 'mull' and v['on'] and v['bar'] > 0.9, v)
        await pg.wait_for_function("() => __lc.view.phase !== 'mull'", timeout=20000); took = time.time() - t0; v = await pg.evaluate(V)
        check(f'교체를 정하지 않으면 {took:.1f}초 뒤 그대로 시작 (15초)', 14.3 <= took <= 16.5 and v['hand'] == 3, round(took, 1))
        # 내 차례가 될 때까지 (AI가 먼저면 기다림)
        await pg.wait_for_function("() => { const v = __lc.view; return v.phase === 'play' && v.cur === v.me && !__lc.busy }", timeout=30000); t1 = time.time(); await pg.wait_for_timeout(300)
        v = await pg.evaluate(V); turn = v['turn']; check('내 턴: 15초 시계 시작', v['on'] and v['bar'] > 0.93, v)
        await pg.wait_for_timeout(int(max(0, 10.5 - (time.time() - t1)) * 1000))      # 10.5초를 쓰고 나서 행동
        await pg.evaluate("() => document.querySelector('#shelf .card').click()"); await pg.wait_for_timeout(150); vis = await pg.evaluate("() => { const b = document.querySelector('#act-take'), ok = !document.querySelector('#acts').hidden && !b.hidden && !b.disabled; b.click(); return ok }"); t_act = time.time() - t1      # 카드가 까딱거리는 동안 Playwright 의 '멈출 때까지 기다림'을 피하려고 직접 누름
        check('진열대 카드를 고르면 가져오기 단추가 보임', vis)
        await pg.wait_for_function("() => document.querySelectorAll('#pick2 .card').length === 2 && !__lc.busy", timeout=5000); await pg.wait_for_timeout(250); v = await pg.evaluate(V); t_box = time.time() - t1
        check(f'늦게 행동({t_act:.1f}초) → 고르기 창이 떠도 시계가 다시 차지 않음 (막대 {v["bar"]:.2f})', v['phase'] == 'draw' and v['pick2'] == 2 and v['bar'] < 0.32, v)
        await pg.screenshot(path=f'{OUT}/ai-clock-1-pick-keeps-turn-clock.jpg', type='jpeg', quality=82)
        await pg.wait_for_function("() => __lc.view.turn > %d || __lc.view.phase === 'over'" % turn, timeout=12000); t_end = time.time() - t1; await pg.wait_for_timeout(150); v = await pg.evaluate(V)
        tip = v['tip']; check(f'고르지 않으면 그 턴의 15초가 끝날 때({t_end:.1f}초) 대신 고름 — 한 턴이 15초(+카드 움직이는 시간)를 넘지 않음', 14.3 <= t_end <= 17.6 and v['hand'] == 5, {'end': round(t_end, 1), 'hand': v['hand']})
        check('"시간 끝! 대신 골랐어요" 안내', '시간 끝' in tip and '골랐' in tip, tip)
        # 다음 내 차례: 가만히 있으면 15초 뒤 대신 둠 (행동 + 고르기 한 번에)
        await pg.wait_for_function("() => { const v = __lc.view; return v.phase === 'play' && v.cur === v.me && !__lc.busy }", timeout=30000); t2 = time.time(); v = await pg.evaluate(V); turn = v['turn']
        await pg.wait_for_function("() => __lc.view.turn > %d" % turn, timeout=22000); idle = time.time() - t2; await pg.wait_for_timeout(200); v = await pg.evaluate(V)
        check(f'가만히 있으면 {idle:.1f}초 뒤 대신 둠 (15초)', 14.3 <= idle <= 17.0, round(idle, 1))
        check('화면 오류 없음', not errs, errs[:3])
        print('RESULT', sum(res), '/', len(res)); await b.close()
asyncio.run(main())
