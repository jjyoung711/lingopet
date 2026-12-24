"""업데이트(배포) 순간에 하고 있던 v6 판(14턴 · 진열대 4장)이 새 화면에서도 끝까지 이어지는지 — 두 계정 · 실제 화면.
 mode both-new : 두 사람 모두 새로 고침해서 새 화면(v7)으로 들어옴
 mode one-old  : 한 사람은 배포 전 화면(12.77.33 그대로: /old1233/) · 다른 사람은 새 화면
 확인: 자리에서 내보내지 않음(자동 나가기 없음) · 14턴씩 28턴 끝까지 · 대신 둔 턴 없음 · 결과와 보상 한 번 · 끝난 뒤 '한 판 더'는 새 규칙(v7)으로
usage: ui_v6carry7.py [OUTDIR] [both-new|one-old]   (8790 서버 + /tmp/two/lib.py + 같은 폴더의 v6room.mjs 필요 · 서버에 /old1233/ = 배포 전 사이트)"""
import asyncio, json, os, subprocess, sys, time
sys.path.insert(0, '/tmp/two')
import lib as L
from lib import *
_run = asyncio.run; asyncio.run = lambda c: c.close()
import t4
asyncio.run = _run
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/lc20/shots'; MODE = sys.argv[2] if len(sys.argv) > 2 else 'both-new'; os.makedirs(OUT, exist_ok=True); g = 'lingocard'
NEW, OLD = 'http://127.0.0.1:8790/index.html', 'http://127.0.0.1:8790/old1233/index.html'
LC = """(old)=>{const l=window.__lc,v=l&&l.view;if(!v)return 'none';if(v.phase==='over')return 'over';if(document.querySelector('.intro'))return 'intro';if(l.busy)return 'busy';
 const c=s=>document.querySelector(s);if(v.phase!=='play'||v.cur!==v.me)return 'wait';if(old&&window.__actedTurn===v.turn)return 'busy';
 if(c('#hand').classList.contains('wait'))return old?'busy':'STUCK-hand';      // 배포 전 화면은 자기 턴을 움직여 보여 주는 동안 손패가 흐림(사람은 못 누름) · 새 화면에서는 있으면 안 되는 상태
 const k=c('#shelf .card.sel');if(k)k.click();document.querySelectorAll('#hand .card.sel').forEach(e=>e.click());
 const t=v.shelf.find(x=>v.hand.filter(h=>h.s===x.s).length>=2)||(v.hand.length>=5?v.shelf.find(x=>v.hand.some(h=>h.s===x.s)):null);const kind=t?'meld':v.hand.length<6?'take':'tidy';
 if(kind==='tidy')c(`#hand .card[data-id="${v.hand[0].id}"]`).click();c(`#shelf .card[data-id="${(t||v.shelf[0]).id}"]`).click();const b=c('#act-'+kind);if(c('#acts').hidden||!b||b.disabled)return 'hidden';if(old)window.__actedTurn=v.turn;b.click();return kind}"""      # 사람처럼: 보이는 단추만 누름
SEE = "()=>{const l=window.__lc,v=l&&l.view;if(!v)return null;return {v:v.v,phase:v.phase,turn:v.turn,me:v.me,cur:v.cur,shelf:document.querySelectorAll('#shelf .card').length,label:(document.querySelector('#turn-label')||{}).textContent||'',mode:l.mode,rules:l.R&&l.R.RULES,result:!!document.querySelector('#sheet.result, dialog[open] .result, .result'),tip:(()=>{const n=document.querySelector('.notice');return n&&!n.hidden&&n.offsetHeight?n.textContent.trim():''})()}}"
state = lambda: (t4.room(g) or {}).get('state') or {}
async def open_lc(U, url):      # 새로 고침 → 방 → 공부 → 게임 → 링고카드 (하던 판이 있으면 그 판으로 들어감)
    L.URL = url
    try:
        await U.home(); await U.tap('.study-main', force=True); await U.pg.wait_for_timeout(800); await U.tap('.ja-lc.ko'); await U.pg.wait_for_timeout(700); await U.tap('.yut-menu'); await U.pg.wait_for_timeout(800); await U.tap('.lingocard-card')
    finally: L.URL = NEW
    return await until(lambda: t4.fev(U, g, "()=>!!(window.__lc&&window.__lc.view)&&!document.querySelector('.intro')"), 20000)
async def fr_shot(U, path):
    f = t4.fr(U, g); el = await f.frame_element() if f else None
    if el: await el.screenshot(path=path, type='jpeg', quality=82)
async def main():
    reset()
    async with async_playwright() as p:
        b = await browser(p); A, B = User('a'), User('b')
        await A.start(b, 'hamster')
        if MODE == 'one-old':
            L.URL = OLD
            try: await B.start(b, 'maltese')      # B 는 배포 전 화면 그대로 (새로 고치지 않은 사람)
            finally: L.URL = NEW
        else: await B.start(b, 'maltese')
        for U in (A, B): await U.pg.evaluate("()=>localStorage.setItem('lp-lang','ko')")
        coin = lambda U: U.ev("k=>JSON.parse(localStorage.getItem(k)).coins.balance", K); c0 = [await coin(A), await coin(B)]
        sql(subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'v6room.mjs'), '7'], capture_output=True, text=True, check=True).stdout)
        s0 = state(); check('배포 순간에 하고 있던 v6 판이 있음 (7턴 진행 · 진열대 4장)', s0.get('v') == 6 and s0.get('turn') == 7 and len(s0.get('shelf', [])) == 4 and s0.get('phase') == 'play', {'v': s0.get('v'), 'turn': s0.get('turn')})
        okA = await open_lc(A, NEW); okB = await open_lc(B, OLD if MODE == 'one-old' else NEW)
        await asyncio.sleep(1.2); va, vb = await t4.fev(A, g, SEE), await t4.fev(B, g, SEE); r1 = t4.room(g) or {}; s1 = r1.get('state') or {}
        check('A: 새 화면(v7)으로 들어와도 하던 판이 그대로 열림 — 14턴 표시 · 진열대 4장', okA and va and va['rules'] == 7 and va['v'] == 6 and va['mode'] == 'online' and va['shelf'] == 4 and '/14' in va['label'].replace(' ', ''), va)
        check('B: ' + ('배포 전 화면(v6)에서 그대로 이어 둠' if MODE == 'one-old' else '새 화면(v7)으로 들어와도 하던 판이 그대로 열림'), okB and vb and vb['rules'] == (6 if MODE == 'one-old' else 7) and vb['v'] == 6 and vb['mode'] == 'online' and vb['shelf'] == 4, vb)
        check('아무도 자리에서 내보내지 않음 (두 사람 모두 방에 있음 · 기권 표시 없음 · 턴 그대로)', len(r1.get('members') or []) == 2 and not any(x.get('left') or x.get('auto') for x in s1.get('seats', [])) and s1.get('turn') == 7 and r1.get('status') == 'playing', {'members': len(r1.get('members') or []), 'turn': s1.get('turn')})
        await fr_shot(A, f'{OUT}/v6-{MODE}-a-1resumed.jpg'); await fr_shot(B, f'{OUT}/v6-{MODE}-b-1resumed.jpg')
        t0 = time.time(); log = {}; acted = {}
        while time.time() - t0 < 240:
            ov = 0
            for U in (A, B):
                old = MODE == 'one-old' and U is B
                try:
                    v = await t4.fev(U, g, LC, old)      # 배포 전 화면은 한 턴에 한 번만 누름 (사람처럼 — 그 화면은 자기 턴을 움직여 보여 주는 0.5초 동안 또 누르면 옛 턴 번호로 보냄)
                except Exception as e: v = 'ERR ' + str(e)[:80]
                log[v] = log.get(v, 0) + 1; ov += v == 'over'
            if ov == 2: break
            await asyncio.sleep(.2)
        print('    ', log)
        r = t4.room(g) or {}; st = r.get('state') or {}
        check(f'끝까지 ({time.time()-t0:.0f}초): 14턴씩 28턴 · v6 규칙 그대로 · 끝남', r.get('status') == 'finished' and st.get('v') == 6 and st.get('turn') == 28 and st.get('phase') == 'over', {'status': r.get('status'), 'turn': st.get('turn'), 'v': st.get('v')})
        check('이어 둔 턴은 모두 사람이 직접 둠 (대신 둔 턴 · 기권 없음)', not any(e.get('auto') for e in st.get('log', [])) and not any(x.get('left') or x.get('auto') for x in st.get('seats', [])) and not any(str(k).startswith(('STUCK', 'ERR')) for k in log), {k: n for k, n in log.items() if str(k).startswith(('STUCK', 'ERR'))})
        a = st; allc = [c for x in a.get('hands', []) for c in x] + [c for x in a.get('decks', []) for c in x] + a.get('pool', []) + a.get('shelf', []) + a.get('discard', []) + [c for al in a.get('albums', []) for gr in al for c in gr['cards']]
        check('카드 보존: v6 한 판 64장 모두 한 곳에만', len(allc) == 64 and len(set(allc)) == 64 and len(a.get('cards', {})) == 64, len(allc))
        await A.pg.wait_for_timeout(3000); await fr_shot(A, f'{OUT}/v6-{MODE}-a-2result.jpg'); await fr_shot(B, f'{OUT}/v6-{MODE}-b-2result.jpg')
        ra, rb = await t4.fev(A, g, "()=>!!document.querySelector('#again')"), await t4.fev(B, g, "()=>!!document.querySelector('#again')")
        check('두 화면 모두 결과 창이 뜸', ra and rb, [ra, rb])
        c1 = [await coin(A), await coin(B)]; d = sorted([c1[0] - c0[0], c1[1] - c0[1]])
        check('보상: 이긴 쪽 50 · 진 쪽 10 (비기면 50·50) — 잃지 않음', d in ([10, 50], [50, 50]), d)
        await A.pg.wait_for_timeout(2500); c2 = [await coin(A), await coin(B)]; check('기다려도 보상이 또 들어오지 않음', c2 == c1, [c1, c2])
        # 끝난 뒤: 새 화면의 '한 판 더' → 대기실 → 시작하면 새 규칙(v7)
        await t4.fev(A, g, "()=>document.querySelector('#again').click()")
        lob = await until(lambda: asyncio.to_thread(lambda: (t4.room(g) or {}).get('status') == 'lobby'), 8000); check("새 화면의 '한 판 더' → 대기실", lob)
        if MODE == 'one-old':
            # 배포 전 화면에 남아 있던 사람이 새 규칙 판에 끌려 들어온 경우: 안내를 받고 → 새로 고치면 그 판을 이어서 함 (기권 처리되지 않음)
            st7 = await until(lambda: t4.fev(A, g, "()=>{const b=document.querySelector('#start-net');if(b&&!b.disabled&&b.offsetWidth){b.click();return true}}"), 12000)
            v7 = await until(lambda: asyncio.to_thread(lambda: state().get('v') == 7 and state().get('phase') == 'mull'), 9000)
            check('방장(새 화면)이 다음 판을 시작 → 새 규칙(v7) 판', st7 and v7, state().get('v'))
            await until(lambda: t4.fev(A, g, "()=>!document.querySelector('.intro')&&window.__lc.view&&window.__lc.view.v===7"), 20000); await t4.fev(A, g, "()=>document.querySelector('#act-mull').click()")
            await until(lambda: asyncio.to_thread(lambda: state().get('phase') == 'play'), 30000, 200); s7 = state(); seatB = (t4.room(g) or {}).get('seat_ids', []).index(ID['b'])
            # 옛 화면에서 눌러 봄: 서버가 "다시 열어 주세요"라고 답함 (옛 화면은 새 판을 둘 수 없음)
            await t4.fev(B, g, "()=>{try{const v=window.__lc.view,c=s=>document.querySelector(s);const k=c(`#shelf .card[data-id=\"${v.shelf[0].id}\"]`);if(k)k.click();const b=c('#act-take');if(b)b.click()}catch(e){}}"); await asyncio.sleep(1.2)
            tb = (await t4.fev(B, g, SEE) or {}).get('tip', ''); e0 = errors(); upd = [x for x in e0 if x[2] == 409 and '다시 열어' in str(x)]
            print('    배포 전 화면의 안내:', tb or '(없음)', '· 서버 답:', len(upd), '번 "다시 열어 주세요"')
            okN = await open_lc(B, NEW); await asyncio.sleep(1.0); vb7 = await t4.fev(B, g, SEE); r7 = t4.room(g) or {}; s8 = r7.get('state') or {}
            check('그 사람이 새로 고치면 새 화면으로 그 판에 다시 들어옴 (기권 처리 안 됨 · 진열대 5장)', okN and vb7 and vb7['rules'] == 7 and vb7['v'] == 7 and vb7['shelf'] == 5 and len(r7.get('members') or []) == 2 and not s8['seats'][seatB].get('left'), vb7)
            await fr_shot(B, f'{OUT}/v6-{MODE}-b-3rejoined-v7.jpg')
            e = e0 + errors()
        else:
            st7 = await until(lambda: t4.fev(A, g, "()=>{const b=document.querySelector('#start-net');if(b&&!b.disabled&&b.offsetWidth){b.click();return true}}"), 12000)
            v7 = await until(lambda: asyncio.to_thread(lambda: state().get('v') == 7 and state().get('phase') == 'mull'), 9000); s7 = state()
            check('다음 판은 새 규칙(v7): 시작 교체 단계 · 진열대 5장', st7 and v7 and len(s7.get('shelf', [])) == 5, {'v': s7.get('v'), 'phase': s7.get('phase')})
            e = errors()
        bad = [x for x in e if x[2] >= 400 and not (MODE == 'one-old' and x[2] == 409 and '다시 열어' in str(x))]
        for x in bad[:8]: print('    거절:', x[4], x[2], str(x[5])[:200])
        mineBad = [x for x in bad if not (MODE == 'one-old' and x[4] == 'bb')]      # 배포 전 화면(바뀌지 않는 옛 코드)이 낸 것은 따로 셈
        if MODE == 'one-old': print(f'    배포 전 화면이 받은 거절 {len(bad) - len(mineBad)}번 (새 화면 {len(mineBad)}번)')
        check('새 화면이 받은 서버 거절·오류 없음', not mineBad, [(x[4], x[2], str(x[5])[:110]) for x in mineBad][:4])
        check('화면 오류 없음', not [x for x in A.errs + B.errs if x.startswith('PAGE')], [x for x in A.errs + B.errs if x.startswith('PAGE')][:3])
        print('RESULT', sum(1 for _, k in res if k), '/', len(res), MODE); await b.close()
asyncio.run(main())
