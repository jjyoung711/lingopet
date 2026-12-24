"""링고카드 v7 온라인: 시작 교체를 아무도 정하지 않으면 — 시간이 지나 둘 다 그대로 시작하고 첫 턴이 열림 (화면의 시계와 실제로 넘어가는 때의 차이도 잼).
usage: ui_mulltimeout7.py [OUTDIR]   (8790 서버 + /tmp/two/lib.py 필요)"""
import asyncio, json, os, sys, time
sys.path.insert(0, '/tmp/two')
from lib import *
_run = asyncio.run; asyncio.run = lambda c: c.close()
import t4
asyncio.run = _run
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/lc20/shots'; os.makedirs(OUT, exist_ok=True); g = 'lingocard'
state = lambda: (t4.room(g) or {}).get('state') or {}
async def main():
    reset()
    async with async_playwright() as p:
        b = await browser(p); A, B = User('a'), User('b'); await A.start(b, 'hamster'); await B.start(b, 'maltese')
        for U in (A, B): await U.pg.evaluate("()=>localStorage.setItem('lp-lang','ko')")
        t_start = time.time()
        if not await t4.begin(A, B, g): print('RESULT begin failed'); return
        t_play = time.time()      # 서버가 판을 시작한 것을 본 때 (begin 안에서 2.8초쯤 더 기다림)
        for U in (A, B): await until(lambda U=U: t4.fev(U, g, "()=>!document.querySelector('.intro')&&!!window.__lc.view"), 30000)
        t_intro = time.time(); s0 = state(); hands0 = json.dumps(s0['hands'])
        check('시작: 교체 단계 · 아무도 정하지 않음', s0.get('phase') == 'mull' and not any(s0['mull']), s0.get('mull'))
        bar0 = await t4.fev(A, g, "()=>document.querySelector('#tbar').classList.contains('on')")
        tips = {'a': [], 'b': []}; t_bar = None; done = None
        while time.time() - t_intro < 40:
            for U in (A, B):
                x = await t4.fev(U, g, "()=>{const n=document.querySelector('.notice');return n&&!n.hidden&&n.offsetHeight?n.textContent.trim():''}")
                if x and x not in tips[U.k]: tips[U.k].append(x)
            if t_bar is None:
                left = await t4.fev(A, g, "()=>{const f=document.querySelector('#tbar').firstElementChild;const m=/scaleX\\(([0-9.]+)\\)/.exec(f.style.transform||'');return m?+m[1]:1}")
                if left is not None and left <= 0.001: t_bar = time.time()
            if state().get('phase') == 'play': done = time.time(); break
            await asyncio.sleep(.15)
        s1 = state()
        check('시간이 지나면 둘 다 그대로 시작 (서버: 자동 · 손패 그대로 · 첫 턴)', done and s1.get('phase') == 'play' and s1.get('turn') == 0 and s1.get('mull') == ['auto', 'auto'] and json.dumps(s1['hands']) == hands0, {'mull': s1.get('mull'), 'phase': s1.get('phase')})
        if done and t_bar: print(f'    화면 시계가 0이 된 뒤 실제로 넘어가기까지 {done - t_bar:.1f}초 · 연출이 끝난 뒤 {done - t_intro:.1f}초 · 판 시작을 본 뒤 {done - t_play:.1f}초')
        check('화면 시계가 끝난 뒤 3초 안에 넘어감 (멈춰 보이는 시간이 짧음)', done and t_bar and done - t_bar <= 3.0, done and t_bar and round(done - t_bar, 1))
        for U in (A, B): await until(lambda U=U: t4.fev(U, g, "()=>window.__lc.view.phase==='play'"), 8000)
        va = await t4.fev(A, g, "()=>({phase:window.__lc.view.phase,hand:window.__lc.view.hand.length,mullBtn:!document.querySelector('#act-mull').hidden})"); vb = await t4.fev(B, g, "()=>({phase:window.__lc.view.phase,hand:window.__lc.view.hand.length,mullBtn:!document.querySelector('#act-mull').hidden})")
        check('두 화면 모두 첫 턴 (교체 단추 사라짐 · 손패 3장)', va['phase'] == 'play' and vb['phase'] == 'play' and not va['mullBtn'] and not vb['mullBtn'] and va['hand'] == 3 and vb['hand'] == 3, [va, vb])
        check('안내는 한 번씩만 ("시간 끝! 그대로 시작해요")', all(len([x for x in tips[k] if '시간 끝' in x]) == 1 for k in tips), tips)
        await A.pg.screenshot(path=f'{OUT}/stress-5-mulligan-timeout.jpg', type='jpeg', quality=80)
        e = errors(); early = [x for x in e if x[2] == 409 and '조금만' in str(x)]
        print(f'    이른 재촉(409 "조금만 더 기다려 주세요") {len(early)}번')
        check('서버 오류 없음(5xx)', not [x for x in e if x[2] >= 500]); check('화면 오류 없음', not [x for x in A.errs + B.errs if x.startswith('PAGE')], [x for x in A.errs + B.errs if x.startswith('PAGE')][:3])
        print('RESULT', sum(1 for _, k in res if k), '/', len(res)); await b.close()
asyncio.run(main())
