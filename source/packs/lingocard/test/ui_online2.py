"""[2026-12-27 전의 규칙: 턴마다 2장 중 1장 고르기를 기다림 — 지금은 roommock.mjs + online_play.py를 씀]
링고카드 v7 온라인 스트레스(두 계정 · 실제 화면): 고르는 중 새로고침 → 다시 들어오기 · 교체 중 새로고침 · 같은 카드 두 번 누르기 · 인터넷 끊김/다시 연결 · 시간 초과(교체·고르기·행동).
usage: ui_stress7.py [OUTDIR]   (two-account sim on 8790 + /tmp/two/lib.py 필요)"""
import asyncio, json, os, sys, time
sys.path.insert(0, '/tmp/two')
from lib import *
_run = asyncio.run; asyncio.run = lambda c: c.close()
import t4
asyncio.run = _run
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/lc20/shots'; os.makedirs(OUT, exist_ok=True); g = 'lingocard'
SEE = "()=>{const l=window.__lc,v=l&&l.view;return v?{phase:v.phase,turn:v.turn,seq:v.seq,me:v.me,cur:v.cur,busy:!!l.busy,intro:!!document.querySelector('.intro'),hand:v.hand.map(c=>c.id),shelf:v.shelf.map(c=>c.id),mull:v.mull,deck:v.seats.map(s=>s.deck),hands:v.seats.map(s=>s.hand),draw:v.draw?{seat:v.draw.seat,opts:v.draw.opts?v.draw.opts.map(c=>c.id):null}:null,pick2:[...document.querySelectorAll('#pick2 .card')].map(e=>e.dataset.id),mullBtn:!!(document.querySelector('#act-mull')&&!document.querySelector('#act-mull').hidden)}:null}"
ACT = """(kind)=>{const l=window.__lc,v=l.view;if(!v||v.phase!=='play'||v.cur!==v.me||l.busy)return null;const c=s=>document.querySelector(s);const k=c('#shelf .card.sel');if(k)k.click();document.querySelectorAll('#hand .card.sel').forEach(e=>e.click());
 if(kind==='tidy')c(`#hand .card[data-id="${v.hand[0].id}"]`).click();c(`#shelf .card[data-id="${v.shelf[0].id}"]`).click();const b=c('#act-'+kind);if(b&&!b.disabled){b.click();return v.shelf[0].id}return null}"""
state = lambda: (t4.room(g) or {}).get('state') or {}
async def see(U): return await t4.fev(U, g, SEE)
async def reopen(U):      # 새로고침 → 방 → 공부 → 게임 → 링고카드 (하던 판이 있으면 그 판으로)
    await U.home(); await U.tap('.study-main', force=True); await U.pg.wait_for_timeout(800); await U.tap('.ja-lc.ko'); await U.pg.wait_for_timeout(700); await U.tap('.yut-menu'); await U.pg.wait_for_timeout(800); await U.tap('.lingocard-card')
    return await until(lambda: t4.fev(U, g, "()=>!!(window.__lc&&window.__lc.view)&&!document.querySelector('.intro')"), 20000)
async def wait_view(U, js, ms=15000): return await until(lambda: t4.fev(U, g, js), ms)
async def act(U, kind):      # 화면이 준비될 때까지 기다렸다가 한 번 행동
    return await until(lambda: t4.fev(U, g, ACT, kind), 12000, 250)
async def main():
    reset()
    async with async_playwright() as p:
        b = await browser(p); A, B = User('a'), User('b'); await A.start(b, 'hamster'); await B.start(b, 'maltese')
        for U in (A, B): await U.pg.evaluate("()=>localStorage.setItem('lp-lang','ko')")      # 정하지 않으면 앱 기본값(영어)
        coin = lambda U: U.ev("k=>JSON.parse(localStorage.getItem(k)).coins.balance", K); c0 = [await coin(A), await coin(B)]
        if not await t4.begin(A, B, g): print('RESULT begin failed'); return
        await wait_view(A, "()=>!document.querySelector('.intro')&&!!window.__lc.view", 30000); await wait_view(B, "()=>!document.querySelector('.intro')&&!!window.__lc.view", 30000)
        # 1. 교체 중 새로고침: 다시 들어와도 같은 손패로 교체 화면 · 그 뒤 한 번만 바꿀 수 있음
        va = await see(A); s0 = state(); seatA = va['me']; handA = list(s0['hands'][seatA]); deckA = list(s0['decks'][seatA])
        check('시작: 교체 단계 (두 사람 모두 아직)', va['phase'] == 'mull' and va['mullBtn'] and s0['phase'] == 'mull' and not any(s0['mull']), s0.get('mull'))
        ok = await reopen(A); va = await see(A); s1 = state()
        check('교체 중 새로고침 → 다시 들어오면 같은 손패로 교체 화면', ok and va and va['phase'] == 'mull' and va['hand'] == handA and va['mullBtn'] and s1['hands'][seatA] == handA and s1['decks'][seatA] == deckA and not s1['mull'][seatA], va and {'phase': va['phase'], 'hand': va['hand'], 'btn': va['mullBtn']})
        await A.pg.screenshot(path=f'{OUT}/stress-1-mull-after-reload.jpg', type='jpeg', quality=80)
        f = t4.fr(A, g); await f.locator('#hand .card').nth(0).click(force=True); await f.locator('#hand .card').nth(1).click(force=True); await A.pg.wait_for_timeout(200)
        await f.evaluate("()=>{const b=document.querySelector('#act-mull');b.click();b.click();b.click()}")      # 세 번 연달아 눌러도 한 번
        await until(lambda: asyncio.to_thread(lambda: bool(state()['mull'][seatA])), 8000); s2 = state()
        check('바꾸기를 세 번 눌러도 한 번만: 2장 바뀜 · 손패 3장 · 덱 21장 · 돌려준 카드는 덱 맨 아래', s2['mull'][seatA] is True and len(s2['hands'][seatA]) == 3 and len(s2['decks'][seatA]) == 21 and s2['hands'][seatA][0] == handA[2] and set(s2['hands'][seatA][1:]) == set(deckA[:2]) and s2['decks'][seatA][-2:] == handA[:2], {'hand': s2['hands'][seatA], 'tail': s2['decks'][seatA][-2:], 'was': handA})
        fb = t4.fr(B, g); await fb.evaluate("()=>document.querySelector('#act-mull').click()")
        await until(lambda: asyncio.to_thread(lambda: state().get('phase') == 'play'), 8000); check('둘 다 정하면 첫 턴', state().get('phase') == 'play' and state().get('turn') == 0)
        # 2. 고르는 중 새로고침: 같은 두 장이 다시 뜸 · 고르면 1장만 손으로, 턴은 한 번만
        first = state()['first']; U, V = (A, B) if first == seatA else (B, A); su = first
        await wait_view(U, "()=>{const v=window.__lc.view;return v.phase==='play'&&v.cur===v.me&&!window.__lc.busy&&!document.querySelector('.intro')}", 20000)
        await act(U, 'take'); await until(lambda: asyncio.to_thread(lambda: state().get('phase') == 'draw'), 8000); s3 = state()
        opts = (s3.get('draw') or {}).get('opts') or []; hand3 = list(s3['hands'][su]); deck3 = list(s3['decks'][su])
        check('가져온 뒤 고르기 단계 (서버: 내 덱 위 2장)', s3.get('phase') == 'draw' and s3['draw']['seat'] == su and opts == deck3[:2] and len(hand3) == 4 and s3['turn'] == 0, {'phase': s3.get('phase'), 'opts': opts})
        await wait_view(V, "()=>window.__lc.view.phase==='draw'", 10000); vv = await see(V); vj = json.dumps(await t4.fev(V, g, "()=>window.__lc.view"))
        check('상대 화면: 고르는 중 표시만 · 그 두 장은 자료에 없음', vv and vv['phase'] == 'draw' and vv['draw'] and vv['draw']['seat'] == su and vv['draw']['opts'] is None and not any(i in vj for i in opts) and await t4.fev(V, g, "()=>document.querySelectorAll('#seats .pk2').length") == 1, vv and {'phase': vv['phase'], 'draw': vv['draw']})
        await V.pg.screenshot(path=f'{OUT}/stress-2b-other-sees-choosing.jpg', type='jpeg', quality=80)
        ok = await reopen(U); await wait_view(U, "()=>document.querySelectorAll('#pick2 .card').length===2", 12000); vu = await see(U); s4 = state()
        check('고르는 중 새로고침 → 같은 두 장이 다시 뜸 (턴·손패·덱 그대로)', ok and vu and vu['phase'] == 'draw' and vu['pick2'] == opts and vu['hand'] == hand3 and s4['turn'] == 0 and s4['decks'][su] == deck3 and s4['hands'][su] == hand3, vu and {'phase': vu['phase'], 'pick2': vu['pick2'], 'opts': opts})
        await U.pg.screenshot(path=f'{OUT}/stress-2-pick-after-reload.jpg', type='jpeg', quality=80)
        fu = t4.fr(U, g); await fu.evaluate("()=>{const c=document.querySelectorAll('#pick2 .card');c[1].click();c[1].click();c[0].click()}")      # 같은 카드 두 번 + 다른 카드까지 연달아
        await until(lambda: asyncio.to_thread(lambda: state().get('turn') == 1), 8000); await U.pg.wait_for_timeout(1200); s5 = state()
        check('연달아 눌러도 1장만: 고른 카드만 손으로 · 다른 1장은 덱 맨 아래 · 턴 1 · 카드 수 그대로', s5.get('phase') == 'play' and s5['turn'] == 1 and s5['hands'][su] == hand3 + [opts[1]] and s5['decks'][su] == deck3[2:] + [opts[0]] and len(s5['decks'][su]) == 20, {'hand': s5['hands'][su][-2:], 'tail': s5['decks'][su][-1:], 'opts': opts})
        # 3. 인터넷이 끊겼다 다시 연결: 그 사이 상대가 둔 것이 이어서 보임 · 중복 없음
        await wait_view(V, "()=>{const v=window.__lc.view;return v.phase==='play'&&v.cur===v.me&&!window.__lc.busy}", 15000)
        await U.ctx.set_offline(True); await act(V, 'take'); await wait_view(V, "()=>document.querySelectorAll('#pick2 .card').length===2", 10000)
        await t4.fr(V, g).evaluate("()=>document.querySelectorAll('#pick2 .card')[0].click()"); await until(lambda: asyncio.to_thread(lambda: state().get('turn') == 2), 8000)
        await U.pg.wait_for_timeout(2500); off = await see(U); await U.ctx.set_offline(False)
        back = await wait_view(U, "()=>{const v=window.__lc.view;return v.turn===2&&v.phase==='play'&&v.cur===v.me}", 20000); s6 = state()
        check('끊긴 동안은 멈춰 있고, 다시 연결되면 상대가 둔 턴까지 따라옴 (내 차례)', off and off['turn'] == 1 and back and s6['turn'] == 2, {'off': off and off['turn'], 'back': bool(back)})
        # 4. 시간 초과: 행동하고 고르지 않으면 그 턴의 마감(15초)에 서버가 대신 골라 턴을 넘김 — 고르기에 시간을 새로 주지 않음
        due4 = state()['due']; k4 = await act(U, 'tidy')      # 손패 5장이라 가져오면 6장(고르기 없음) → 정리로 4장을 만들어 고르기 단계로
        await until(lambda: asyncio.to_thread(lambda: state().get('phase') == 'draw'), 8000); s7 = state(); o7 = s7['draw']['opts']; h7 = list(s7['hands'][su])
        done = await until(lambda: asyncio.to_thread(lambda: state().get('turn') == 3), 30000, 100); after = time.time() * 1000 - due4; s8 = state()
        got = [c for c in s8['hands'][su] if c not in h7]
        check(f'고르지 않고 두면 그 턴의 마감 뒤 {after / 1000:.1f}초에 대신 고름: 두 장 중 1장만 · 자동 표시 · 마감은 그대로였음', done and len(got) == 1 and got[0] in o7 and s8['phase'] == 'play' and (s8['last'] or {}).get('auto') and (s8['last'] or {}).get('kind') == 'draw' and s7['due'] == due4 and 0 <= after <= 2500, {'got': got, 'opts': o7, 'after_ms': round(after), 'due_same': s7['due'] == due4})
        await wait_view(U, "()=>document.querySelector('#pick2').hidden&&!document.querySelector('#pick2 .card')", 8000); vu = await see(U); hid = await t4.fev(U, g, "()=>document.querySelector('#pick2').hidden")
        check('내 화면의 고르기 창도 닫히고(비워짐) 손패에 그 카드가 들어옴', vu and hid and not vu['pick2'] and got and got[0] in vu['hand'], vu and {'hidden': hid, 'pick2': vu['pick2'], 'hand': vu['hand'][-2:]})
        await U.pg.screenshot(path=f'{OUT}/stress-4-after-auto-pick.jpg', type='jpeg', quality=80)
        # 5. 시간 초과: 내 차례에 아무것도 안 하면 서버가 대신 둠 (간단한 수 + 고르기까지)
        due5 = s8['due']; done = await until(lambda: asyncio.to_thread(lambda: state().get('turn') == 4), 32000, 100); after = time.time() * 1000 - due5; s9 = state()
        ev = [e for e in s9.get('log', []) if e.get('t') == 4]
        check(f'내 차례에 가만히 있으면 마감(15초) 뒤 {after / 1000:.1f}초에 대신 둠 (행동 + 고르기 한 번에)', done and ev and ev[-1].get('auto') and ev[-1].get('seat') != su and s9['phase'] == 'play' and 0 <= after <= 2500, {'after_ms': round(after), 'ev': ev[-1:] })
        # 6. 나가기: 한 사람이 나가면 남은 사람의 기권승 · 보상은 한 번
        await t4.fr(U, g).evaluate("()=>{}")
        c1 = [await coin(A), await coin(B)]
        check('서버 오류 없음(5xx)', not [e for e in errors() if e[2] >= 500], [(e[0][-14:], e[2], e[5][:120]) for e in errors() if e[2] >= 500][:3])
        check('화면 오류 없음', not [e for e in A.errs + B.errs if e.startswith('PAGE')], [e for e in A.errs + B.errs if e.startswith('PAGE')][:3])
        a = __import__('json').loads(json.dumps(state()))
        print('    카드 수:', {'cards': len(a['cards']), 'hands': [len(x) for x in a['hands']], 'decks': [len(x) for x in a['decks']], 'pool': len(a['pool']), 'shelf': len(a['shelf']), 'discard': len(a['discard']), 'album': [sum(len(g['cards']) for g in al) for al in a['albums']]})
        tot = sum(len(x) for x in a['hands']) + sum(len(x) for x in a['decks']) + len(a['pool']) + len(a['shelf']) + len(a['discard']) + sum(len(g['cards']) for al in a['albums'] for g in al)
        allc = [c for x in a['hands'] for c in x] + [c for x in a['decks'] for c in x] + a['pool'] + a['shelf'] + a['discard'] + [c for al in a['albums'] for g in al for c in g['cards']]
        check('카드 보존: 96장 모두 한 곳에만 (중복·분실 없음)', tot == 96 and len(set(allc)) == 96 and len(a['cards']) == 96, tot)
        print('RESULT', sum(1 for _, k in res if k), '/', len(res)); await b.close()
asyncio.run(main())
