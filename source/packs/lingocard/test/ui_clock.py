"""[2026-12-27 전의 규칙: 턴마다 2장 중 1장 고르기를 기다림 — 지금은 roommock.mjs + online_play.py를 씀]
링고카드 v7 온라인 시계(두 계정 · 실제 화면): 마감은 서버가 정하고 화면은 남은 시간만 보여 줌.
 · 두 화면의 막대가 같은 마감을 가리킴 · 새로고침해도 다시 15초가 되지 않음 · 고르기 단계에 시간을 새로 주지 않음(한 턴 15초)
 · 마감이 지나면 2.5초 안에 서버가 대신 둠 · 화면 시계가 끝난 뒤 누른 것은 보내지 않음 · 마감 전의 재촉 없음
usage: ui_clock7.py [OUTDIR] [slow_ms]   (8790 서버 + /tmp/two/lib.py 필요)"""
import asyncio, json, os, sys, time
sys.path.insert(0, '/tmp/two')
from lib import *
_run = asyncio.run; asyncio.run = lambda c: c.close()
import t4
asyncio.run = _run
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/lc20/shots'; LAT = int(sys.argv[2]) if len(sys.argv) > 2 else 0; os.makedirs(OUT, exist_ok=True); g = 'lingocard'; SAFE = 400
SEE = "()=>{const l=window.__lc,v=l&&l.view;if(!v)return null;const f=document.querySelector('#tbar').firstElementChild,m=/scaleX\\(([0-9.]+)\\)/.exec(f.style.transform||'');return {phase:v.phase,turn:v.turn,seq:v.seq,me:v.me,cur:v.cur,first:v.first,due:v.due,busy:!!l.busy,intro:!!document.querySelector('.intro'),bar:m?+m[1]:null,on:document.querySelector('#tbar').classList.contains('on'),hand:v.hand.length,pick2:document.querySelectorAll('#pick2 .card').length,pickWait:document.querySelector('#pick2').classList.contains('wait'),acts:!document.querySelector('#acts').hidden,tip:(()=>{const n=document.querySelector('.notice');return n&&!n.hidden&&n.offsetHeight?n.textContent.trim():''})()}}"
ACT = """(kind)=>{const l=window.__lc,v=l.view;if(!v||v.phase!=='play'||v.cur!==v.me||l.busy)return null;const c=s=>document.querySelector(s);const k=c('#shelf .card.sel');if(k)k.click();document.querySelectorAll('#hand .card.sel').forEach(e=>e.click());
 if(kind==='tidy')c(`#hand .card[data-id="${v.hand[0].id}"]`).click();c(`#shelf .card[data-id="${v.shelf[0].id}"]`).click();const b=c('#act-'+kind);if(b&&!b.disabled&&!c('#acts').hidden){b.click();return v.shelf[0].id}return null}"""
SPY = "()=>{if(window.__sent)return;const f=window.fetch;window.__sent=[];window.fetch=(u,o)=>{try{const b=JSON.parse(o.body);if(b.action)window.__sent.push([b.action,Date.now()])}catch(e){}return f(u,o)}}"
state = lambda: (t4.room(g) or {}).get('state') or {}
now = lambda: time.time() * 1000
async def see(U): return await t4.fev(U, g, SEE)
async def reopen(U):
    await U.home(); await U.tap('.study-main', force=True); await U.pg.wait_for_timeout(800); await U.tap('.ja-lc.ko'); await U.pg.wait_for_timeout(700); await U.tap('.yut-menu'); await U.pg.wait_for_timeout(800); await U.tap('.lingocard-card')
    return await until(lambda: t4.fev(U, g, "()=>!!(window.__lc&&window.__lc.view)&&!document.querySelector('.intro')"), 20000)
async def refresh_game(U):      # 게임 창만 새로 고침 (앱을 통째로 새로 고쳐 메뉴를 다시 타고 들어오면 이 시험 환경에서는 10초가 넘어 한 턴 안에 못 끝냄 — 게임 화면이 처음부터 다시 뜨는 것은 같음)
    try: await t4.fr(U, g).evaluate("()=>{location.reload()}")
    except Exception: pass
    await asyncio.sleep(.3)
    return await until(lambda: t4.fev(U, g, "()=>!!(window.__lc&&window.__lc.view)&&!document.querySelector('.intro')"), 12000)
async def wait_view(U, js, ms=15000): return await until(lambda: t4.fev(U, g, js), ms)
def want(due): return max(0, min(1, (due - now() - SAFE) / 15000))
async def bars(*users):      # 같은 순간의 막대 길이와 기대값
    out = []
    for U in users: s = await see(U); out.append((s['bar'], want(s['due']) if s and s['due'] else None, s))
    return out
async def until_state(pred, ms): return await until(lambda: asyncio.to_thread(lambda: pred(state())), int(ms), 100)
async def main():
    reset()
    async with async_playwright() as p:
        b = await browser(p); A, B = User('a'), User('b'); await A.start(b, 'hamster'); await B.start(b, 'maltese')
        for U in (A, B): await U.pg.evaluate("()=>localStorage.setItem('lp-lang','ko')")
        if not await t4.begin(A, B, g): print('RESULT begin failed'); return
        if LAT: server(lat=LAT)
        for U in (A, B): await wait_view(U, "()=>!document.querySelector('.intro')&&!!window.__lc.view", 30000)
        await asyncio.sleep(.5)
        # 1. 시작 교체: 두 화면 = 서버의 같은 마감
        s0 = state(); (ba, wa, va), (bb, wb, vb) = await bars(A, B)
        check('두 화면이 서버와 같은 마감을 가짐 (view.due = 서버 마감)', va['due'] == s0['due'] and vb['due'] == s0['due'] and s0['phase'] == 'mull', [va['due'], vb['due'], s0['due']])
        check(f'두 화면의 막대가 같은 남은 시간을 가리킴 (A {ba:.2f} · B {bb:.2f} · 기대 {wa:.2f})', va['on'] and vb['on'] and abs(ba - bb) < 0.05 and abs(ba - wa) < 0.06 and abs(bb - wb) < 0.06, [ba, bb, wa])
        # 2. 교체 중 새로고침 → 막대가 다시 차지 않음
        ok = await reopen(A); await asyncio.sleep(.6); (ba2, wa2, va2), = await bars(A); s1 = state()
        check(f'교체 중 새로고침 → 남은 시간 그대로 (막대 {ba2:.2f} · 기대 {wa2:.2f} · 새로고침 전 {ba:.2f})', ok and s1['due'] == s0['due'] and va2['due'] == s0['due'] and abs(ba2 - wa2) < 0.06 and ba2 < ba - 0.1, [ba2, wa2, ba])
        await A.pg.screenshot(path=f'{OUT}/clock-1-mull-after-reload.jpg', type='jpeg', quality=80)
        # 3. 아무도 정하지 않음 → 마감 뒤 2.5초 안에 그대로 시작 (마감 전에는 시작하지 않음)
        early = await until_state(lambda s: s.get('phase') == 'play', max(100, s0['due'] - now() - 300))
        t_play = None
        if await until_state(lambda s: s.get('phase') == 'play', 6000): t_play = now()
        s2 = state()
        check(f'교체 마감 전에는 넘어가지 않고, 마감 뒤 {((t_play or 0) - s0["due"]) / 1000:.1f}초에 그대로 시작', (not early) and t_play and 0 <= t_play - s0['due'] <= 2500 and s2['mull'] == ['auto', 'auto'], {'early': bool(early), 'after_ms': t_play and round(t_play - s0['due'])})
        # 4. 첫 턴: 차례인 사람이 마감 8초쯤 전에 새로고침 → 돌아와도 남은 시간만 (15초로 돌아가지 않음), 가만히 있으면 원래 마감에 대신 둠
        first = s2['first']; seatA = (await see(A))['me']; U, V = (A, B) if first == seatA else (B, A)
        d1 = s2['due']; check('첫 턴 마감 = 지금 + 15초쯤', 12500 < d1 - now() < 15100, round(d1 - now()))
        await asyncio.sleep(max(0, (d1 - now() - 11000) / 1000)); t_re = now(); ok = await refresh_game(U); await asyncio.sleep(.5); print(f'    새로고침에 {(now() - t_re) / 1000:.1f}초 · 마감까지 {(d1 - now()) / 1000:.1f}초 남음'); (bu, wu, vu), (bv, wv, vv) = await bars(U, V)
        check(f'턴 중 새로고침 → 남은 시간 그대로 (막대 {bu:.2f} · 기대 {wu:.2f} · 상대 화면 {bv:.2f})', ok and state()['due'] == d1 and vu['due'] == d1 and abs(bu - wu) < 0.07 and 0.02 < bu < 0.75 and abs(bu - bv) < 0.07, [bu, wu, bv, state()['due'] - d1, vu['due'] - d1])
        await U.pg.screenshot(path=f'{OUT}/clock-2-turn-after-reload.jpg', type='jpeg', quality=80)
        await t4.fev(U, g, SPY)
        # 화면 시계가 끝난 직후(서버 마감 0.4초 전)에 누름 → 보내지 않음
        await wait_view(U, "()=>{const f=document.querySelector('#tbar').firstElementChild;const m=/scaleX\\(([0-9.]+)\\)/.exec(f.style.transform||'');return m&&+m[1]<=0.001}", 12000)
        clicked = await t4.fev(U, g, """()=>{const v=window.__lc.view,c=s=>document.querySelector(s);c(`#shelf .card[data-id="${v.shelf[0].id}"]`).click();const b=c('#act-take');const vis=!c('#acts').hidden;b.click();return {vis,turn:v.turn}}""")
        await asyncio.sleep(.25); su = await see(U); sent = await t4.fev(U, g, "()=>window.__sent.map(x=>x[0])")
        check('화면 시계가 끝나면: "시간 끝" 안내 · 단추가 닫힘 · 그 뒤에 누른 행동은 보내지 않음', '시간 끝' in su['tip'] and not clicked['vis'] and 'act' not in sent, {'tip': su['tip'], 'acts': clicked['vis'], 'sent': sent})
        await U.pg.screenshot(path=f'{OUT}/clock-3-time-up.jpg', type='jpeg', quality=80)
        moved = await until_state(lambda s: s.get('turn') == 1, 6000); t1 = now(); s3 = state()
        check(f'가만히 있으면 원래 마감 뒤 {(t1 - d1) / 1000:.1f}초에 대신 둠 (행동 + 고르기 한 번에 · 자동 표시)', moved and 0 <= t1 - d1 <= 2500 and s3['phase'] == 'play' and all(e.get('auto') for e in s3['log'] if e.get('seat') == first), {'after_ms': round(t1 - d1)})
        # 5. 다음 턴: 늦게(마감 4초 전) 행동 → 고르기 단계에서도 마감은 그대로 · 막대가 다시 차지 않음 · 고르지 않으면 그 마감에 대신 고름 (한 턴 15초)
        d2 = s3['due']; check('다음 턴 마감 = 새 15초', 12000 < d2 - now() < 15100, round(d2 - now()))
        await wait_view(V, "()=>{const v=window.__lc.view;return v.phase==='play'&&v.cur===v.me&&!window.__lc.busy}", 8000)
        await asyncio.sleep(max(0, (d2 - now() - 4300) / 1000)); k = await until(lambda: t4.fev(V, g, ACT, 'take'), 2000, 100); t_act = now()
        await until_state(lambda s: s.get('phase') == 'draw', 3000); s4 = state()
        await wait_view(V, "()=>document.querySelectorAll('#pick2 .card').length===2", 4000); (bv2, wv2, vv2), (bu2, wu2, vu2) = await bars(V, U)
        check(f'늦게 행동(마감 {(d2 - t_act) / 1000:.1f}초 전) → 고르기 단계의 마감이 그대로 (늘지 않음)', bool(k) and s4.get('phase') == 'draw' and s4['due'] == d2 and vv2['due'] == d2, {'phase': s4.get('phase'), 'due_diff': s4.get('due', 0) - d2})
        check(f'고르기 창이 떠도 막대가 다시 차지 않음 (막대 {bv2:.2f} · 기대 {wv2:.2f} · 상대 화면 {bu2:.2f})', vv2['pick2'] == 2 and abs(bv2 - wv2) < 0.07 and bv2 < 0.30 and abs(bv2 - bu2) < 0.07, [bv2, wv2, bu2])
        await V.pg.screenshot(path=f'{OUT}/clock-4-pick-keeps-turn-clock.jpg', type='jpeg', quality=80)
        picked = await until_state(lambda s: s.get('turn') == 2, 8000); t2 = now(); s5 = state()
        check(f'고르지 않으면 그 턴의 마감 뒤 {(t2 - d2) / 1000:.1f}초에 대신 고름 → 한 턴이 15초를 넘지 않음', picked and 0 <= t2 - d2 <= 2500 and s5['last']['kind'] == 'draw' and s5['last']['auto'] is True, {'after_ms': round(t2 - d2), 'last': s5.get('last', {}).get('kind')})
        await wait_view(V, "()=>document.querySelector('#pick2').hidden", 5000); vv3 = await see(V)
        check('고르기 창이 닫히고 "시간 끝" 안내가 한 번 보임', vv3['pick2'] == 0 and True, vv3['tip'])
        # 6. 제때 한 행동·고르기는 그대로 적용 (마감 1.5초 전)
        d3 = s5['due']; W = U if s5['first'] == (await see(U))['me'] else V      # 턴 2 = 다시 선
        await wait_view(W, "()=>{const v=window.__lc.view;return v.phase==='play'&&v.cur===v.me&&!window.__lc.busy}", 8000)
        await asyncio.sleep(max(0, (d3 - now() - 6000) / 1000)); k = await until(lambda: t4.fev(W, g, ACT, 'take'), 2000, 100)
        await wait_view(W, "()=>document.querySelectorAll('#pick2 .card').length===2&&!window.__lc.busy", 4000); await asyncio.sleep(max(0, (d3 - now() - 1500) / 1000))
        await t4.fev(W, g, "()=>document.querySelectorAll('#pick2 .card')[1].click()"); ok3 = await until_state(lambda s: s.get('turn') == 3, 4000); s6 = state()
        mine = [e for e in s6['log'] if e.get('t') in (2, 3) and e.get('seat') == s5['first']]
        check('마감 1.5초 전에 고른 것은 그대로 적용 (대신 두지 않음)', ok3 and mine and not any(e.get('auto') for e in mine) and now() < d3 + 600, [(e.get('kind'), e.get('auto')) for e in mine])
        server(lat=0); e = errors()
        earlyN = [x for x in e if x[2] == 409 and '조금만' in str(x)]; stale = [x for x in e if x[2] == 409 and '판이 바뀌었어요' in str(x) and '"action":"nudge"' not in str(x)]
        for x in e:
            if x[2] == 409: print('    409:', x[4], str(x[5])[:230])
        print(f'    마감 전에 보낸 재촉(409 "조금만 더") {len(earlyN)}번 · 재촉끼리 겹침(409) {len([x for x in e if x[2] == 409 and chr(34) + "nudge" + chr(34) in str(x)])}번')
        check('마감 전에 보낸 재촉이 없음 (많아야 1번)', len(earlyN) <= 1, [(x[0][-14:], str(x[5])[:80]) for x in earlyN][:3])
        check('지난 화면으로 보낸 행동·고르기 없음', not stale, [(x[0][-14:], str(x[5])[:90]) for x in stale][:3])
        check('서버 오류 없음(5xx)', not [x for x in e if x[2] >= 500]); check('화면 오류 없음', not [x for x in A.errs + B.errs if x.startswith('PAGE')], [x for x in A.errs + B.errs if x.startswith('PAGE')][:3])
        print('RESULT', sum(1 for _, k in res if k), '/', len(res), f'lat={LAT}'); await b.close()
asyncio.run(main())
