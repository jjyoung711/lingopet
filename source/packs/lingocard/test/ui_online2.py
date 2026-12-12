"""친구 대전 2인: 앱을 다시 열면(새로고침) 하던 판과 내 손패가 그대로 · 한 사람이 나가면 남은 사람 기권승. mock 8774 · 사이트 8766."""
import asyncio, sys
sys.path.insert(0, '/home/claude/hub/packs/lingocard/test')
from ui_online import User, mock, until, check, res, ID
from playwright.async_api import async_playwright
async def main():
    mock('/__reset')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        A, B = User('a'), User('b')
        await A.start(b, 0); await B.start(b, 1)
        await A.to_games(); await B.to_games()
        await A.pg.click('.lingocard-card'); await A.pg.wait_for_timeout(1200); await A.fr().click('#go-friend')
        await until(lambda: A.fr().evaluate("(id) => { const b = document.querySelector(`#sheet .lb-inv[data-id=\"${id}\"]`); return b && !b.disabled; }", ID['b']), timeout=8000)
        await A.fr().click(f'#sheet .lb-inv[data-id="{ID["b"]}"]')
        await until(lambda: B.pg.evaluate("() => !!document.querySelector('.lingocard-invite')"), timeout=15000)
        await B.pg.click('.lingocard-invite button:first-of-type'); await B.pg.wait_for_timeout(1500)
        await until(lambda: A.fr().evaluate("() => { const g = document.getElementById('start-net'); return g && !g.disabled; }"), timeout=8000)
        await A.fr().click('#start-net')
        va = await until(lambda: A.view(), lambda v: v and v['phase'] == 'play', 10000); vb = await until(lambda: B.view(), lambda v: v and v['phase'] == 'play', 10000)
        check('2인 시작', va and vb and va['gid'] == vb['gid'] and va['n'] == 2)
        # 앱 새로고침 → Play Games → 링고카드 → 하던 판 (내 손패 그대로)
        hand0 = vb['hand']
        await B.pg.reload(); await B.pg.wait_for_timeout(2500)
        await B.pg.evaluate("([u, t]) => { window.__cloud.fake({ id: u, email: 'x@x.t' }, t); }", [ID['b'], 'tok-b']); await B.pg.wait_for_timeout(5000)
        await B.to_games(); await B.pg.click('.lingocard-card'); await B.pg.wait_for_timeout(2000)
        vb2 = await until(lambda: B.view(), lambda v: v and v['phase'] == 'play', 10000)
        check('다시 열면 하던 판 · 내 손패 그대로 복원', vb2 and vb2['gid'] == vb['gid'] and vb2['hand'] == hand0, (vb2 and vb2['hand'], hand0))
        # B가 나감 → A 기권승
        await B.fr().evaluate("() => window.__lingocardBack()"); await B.pg.wait_for_timeout(400)
        await B.fr().click('#leave-match'); await B.pg.wait_for_timeout(1500)
        r = await until(lambda: A.fr().evaluate("() => { const v = window.__lc.view; return v && v.result && v.result.ending; }"), timeout=10000)
        head = await until(lambda: A.fr().evaluate("() => { const d = document.getElementById('sheet'); return d.open && d.classList.contains('result') ? d.querySelector('.res-head img') && d.querySelector('.res-head img').getAttribute('src') : null; }"), timeout=6000)
        check('한 사람이 나가면 남은 사람 기권승 (결과: 승리)', r == 'forfeit' and head and 'victory' in head, (r, head))
        await A.pg.screenshot(path='shots/on_forfeit_a.png')
        check('오류 없음', not A.errs and not B.errs, (A.errs[:2], B.errs[:2]))
        print('RESULT', sum(res), '/', len(res)); await b.close()
asyncio.run(main())
