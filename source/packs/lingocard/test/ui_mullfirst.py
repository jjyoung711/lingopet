"""[2026-12-27 전의 규칙: 턴마다 2장 중 1장 고르기를 기다림 — 지금은 roommock.mjs + online_play.py를 씀]
링고카드 v7 온라인: 내 명령의 답에 '움직여 보여 줄 턴'이 없을 때(시작 교체)도 화면이 곧바로 열리는지.
 상대가 먼저 교체를 끝낸 뒤, 선(첫 차례)인 사람이 교체를 끝내면 → 그 답이 곧 '내 첫 턴'. 손패가 흐려진 채(보내는 중) 남으면 안 됨.
usage: ui_mullfirst7.py [OUTDIR] [slow_ms]   (8790 서버 + /tmp/two/lib.py 필요)"""
import asyncio, json, os, sys, time
sys.path.insert(0, '/tmp/two')
from lib import *
_run = asyncio.run; asyncio.run = lambda c: c.close()
import t4
asyncio.run = _run
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/lc20/shots'; LAT = int(sys.argv[2]) if len(sys.argv) > 2 else 0; os.makedirs(OUT, exist_ok=True); g = 'lingocard'
SEE = "()=>{const l=window.__lc,v=l&&l.view;if(!v)return null;const h=document.querySelector('#hand'),a=document.querySelector('#acts'),p=document.querySelector('#pick2');return {phase:v.phase,me:v.me,cur:v.cur,first:v.first,turn:v.turn,busy:l.busy,mull:v.mull,hand:v.hand.length,handWait:h.classList.contains('wait'),acts:!a.hidden&&a.offsetHeight>0,take:(()=>{const b=document.querySelector('#act-take');return !!b&&!b.hidden&&!b.disabled&&b.offsetHeight>0})(),pick:!!p&&!p.hidden&&p.offsetHeight>0,pickWait:!!p&&p.classList.contains('wait'),pickN:p?p.querySelectorAll('.card').length:0,draw:!!(v.draw&&v.draw.seat===v.me&&v.draw.opts)}}"
async def main():
    reset()
    async with async_playwright() as p:
        b = await browser(p); A, B = User('a'), User('b'); await A.start(b, 'hamster'); await B.start(b, 'maltese')
        for U in (A, B): await U.pg.evaluate("()=>localStorage.setItem('lp-lang','ko')")
        if not await t4.begin(A, B, g): print('RESULT begin failed'); return
        for U in (A, B): await until(lambda U=U: t4.fev(U, g, "()=>!document.querySelector('.intro')&&!!window.__lc.view"), 30000)
        va = await t4.fev(A, g, SEE); F, O = (A, B) if va['first'] == va['me'] else (B, A)      # 선(첫 차례)인 사람
        check('시작 교체 단계', va['phase'] == 'mull', va['phase'])
        if LAT: server(lat=LAT)
        await t4.fev(O, g, "()=>{document.querySelectorAll('#hand .card')[0].click()}"); await asyncio.sleep(.15); await t4.fev(O, g, "()=>document.querySelector('#act-mull').click()")
        await until(lambda: t4.fev(F, g, "()=>window.__lc.view.mull.filter(Boolean).length===1"), 9000)
        f0 = await t4.fev(F, g, SEE); check('상대가 먼저 끝냄 · 선은 아직 고르는 중 (손패가 열려 있음)', f0['phase'] == 'mull' and not f0['mull'][f0['me']] and not f0['handWait'] and not f0['busy'], f0)
        await t4.fev(F, g, "()=>{document.querySelectorAll('#hand .card')[1].click()}"); await asyncio.sleep(.15); t0 = time.time(); await t4.fev(F, g, "()=>document.querySelector('#act-mull').click()")
        first = None; seen = []
        while time.time() - t0 < 6:
            s = await t4.fev(F, g, SEE); seen.append((round(time.time() - t0, 2), s['phase'], s['busy'], s['handWait']))
            if s['phase'] == 'play' and s['cur'] == s['me'] and not s['busy']: first = s; break
            await asyncio.sleep(.05)
        check(f'선이 교체를 끝내면 곧 첫 턴 ({time.time()-t0:.1f}초)', bool(first), seen[-3:])
        await asyncio.sleep(.35); s1 = await t4.fev(F, g, SEE)
        check('첫 턴 화면: 손패가 열려 있음 (흐려진 "보내는 중" 상태가 아님)', s1['phase'] == 'play' and not s1['busy'] and not s1['handWait'], s1)
        await t4.fev(F, g, "()=>document.querySelector('#shelf .card').click()"); await asyncio.sleep(.2); s2 = await t4.fev(F, g, SEE)
        check('진열대 카드를 누르면 행동 단추가 보임', s2['acts'] and s2['take'], s2)
        await F.pg.screenshot(path=f'{OUT}/stress-6-first-turn-after-mulligan.jpg', type='jpeg', quality=80)
        await t4.fev(F, g, "()=>document.querySelector('#act-take').click()")
        got = None; t1 = time.time()
        while time.time() - t1 < 6:
            s = await t4.fev(F, g, SEE)
            if s['draw'] and not s['busy']: got = s; break
            await asyncio.sleep(.05)
        check(f'가져오면 두 장 고르기가 열림 ({time.time()-t1:.1f}초)', bool(got) and got['pick'] and got['pickN'] == 2 and not got['pickWait'], got)
        await t4.fev(F, g, "()=>document.querySelector('#pick2 .card').click()")
        await until(lambda: t4.fev(F, g, "()=>window.__lc.view.cur!==window.__lc.view.me&&window.__lc.view.phase==='play'"), 6000)
        s3 = await t4.fev(F, g, SEE); o3 = await t4.fev(O, g, SEE)
        check('고른 뒤 상대 차례 · 내 손패 5장', s3['phase'] == 'play' and s3['hand'] == 5 and not s3['pick'], s3)
        await until(lambda: t4.fev(O, g, "()=>window.__lc.view.cur===window.__lc.view.me&&!window.__lc.busy"), 6000); o4 = await t4.fev(O, g, SEE)
        check('상대 화면도 자기 차례가 열림', o4['phase'] == 'play' and not o4['handWait'], o4)
        server(lat=0); e = errors()
        check('서버 거절·오류 없음 (409·5xx 0번)', not [x for x in e if x[2] >= 409], [(x[0][-14:], x[2], str(x[5])[:70]) for x in e if x[2] >= 409][:3])
        check('화면 오류 없음', not [x for x in A.errs + B.errs if x.startswith('PAGE')], [x for x in A.errs + B.errs if x.startswith('PAGE')][:3])
        print('RESULT', sum(1 for _, k in res if k), '/', len(res), f'lat={LAT}'); await b.close()
asyncio.run(main())
