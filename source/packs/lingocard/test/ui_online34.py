"""[2026-12-27 전의 규칙: 턴마다 2장 중 1장 고르기를 기다림 — 지금은 roommock.mjs + online_play.py를 씀]
링고카드 v7 온라인 3·4인 대전을 실제 화면(계정마다 따로 띄운 브라우저 화면)으로 끝까지: 초대 → 수락 → 시작 → 시작 교체 → 20턴씩 → 결과·보상 한 번.
usage: ui_online34.py [OUTDIR] [n=3] [lang=ko]   (8790 서버 + /tmp/two/lib.py 필요)"""
import asyncio, json, os, sys, time
sys.path.insert(0, '/tmp/two')
import lib as L
from lib import *
_run = asyncio.run; asyncio.run = lambda c: c.close()
import t4
asyncio.run = _run
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/lc20/shots'; N = int(sys.argv[2]) if len(sys.argv) > 2 else 3; LANG = sys.argv[3] if len(sys.argv) > 3 else 'ko'; os.makedirs(OUT, exist_ok=True); g = 'lingocard'
L.ID['d'] = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd'; L.NICK['d'] = '다람'; KEYS = 'abcd'[:N]; PETS = ['hamster', 'maltese', 'pom', 'ragdoll']
LC7 = """()=>{const l=window.__lc,v=l&&l.view;if(!v)return 'none';if(v.phase==='over')return 'over';if(document.querySelector('.intro'))return 'intro';if(l.busy)return 'busy';
 const c=s=>document.querySelector(s);
 if(((v.phase==='play'&&v.cur===v.me)||(v.phase==='mull'&&!v.mull[v.me]))&&c('#hand').classList.contains('wait'))return 'STUCK-hand';
 if(v.phase==='draw'&&v.draw&&v.draw.seat===v.me&&v.draw.opts&&(c('#pick2').hidden||c('#pick2').classList.contains('wait')))return 'STUCK-pick';
 if(v.phase==='mull'){if(v.mull[v.me])return 'mull-wait';const h=document.querySelectorAll('#hand .card');if(!window.__m){window.__m=1;h[v.me%3].click();return 'mull-pick'}c('#act-mull').click();return 'mull-go'}
 if(v.phase==='draw'){if(v.draw&&v.draw.seat===v.me&&v.draw.opts){const p=document.querySelectorAll('#pick2 .card');if(p.length===2){p[(v.turn>>1)%2].click();return 'draw'}}return 'wait'}
 if(v.cur!==v.me)return 'wait';const k=c('#shelf .card.sel');if(k)k.click();document.querySelectorAll('#hand .card.sel').forEach(e=>e.click());
 const t=v.shelf.find(x=>v.hand.filter(h=>h.s===x.s).length>=2)||(v.hand.length>=5?v.shelf.find(x=>v.hand.some(h=>h.s===x.s)):null);const kind=t?'meld':v.hand.length<6?'take':'tidy';
 if(kind==='tidy')c(`#hand .card[data-id="${v.hand[0].id}"]`).click();c(`#shelf .card[data-id="${(t||v.shelf[0]).id}"]`).click();const b=c('#act-'+kind);if(c('#acts').hidden||!b||b.disabled)return 'hidden';b.click();return kind}"""
SEE = "()=>{const v=window.__lc&&window.__lc.view;return v?{phase:v.phase,turn:v.turn,me:v.me,cur:v.cur,n:v.n,hand:v.hand.map(c=>c.id),shelf:v.shelf.length,draw:v.draw&&v.draw.opts?v.draw.opts.map(c=>c.id):null,seats:document.querySelectorAll('#seats .seat').length,json:JSON.stringify(v)}:null}"
state = lambda: (t4.room(g) or {}).get('state') or {}
async def fr_shot(U, path):
    f = t4.fr(U, g); el = await f.frame_element() if f else None
    if el: await el.screenshot(path=path, type='jpeg', quality=82)
async def main():
    reset(users=KEYS)
    async with async_playwright() as p:
        b = await browser(p); US = [User(k) for k in KEYS]
        for i, U in enumerate(US): await U.start(b, PETS[i])
        for U in US: await U.pg.evaluate("l=>localStorage.setItem('lp-lang',l)", LANG)
        coin = lambda U: U.ev("k=>JSON.parse(localStorage.getItem(k)).coins.balance", K); c0 = [await coin(U) for U in US]
        A = US[0]; c = t4.G[g]
        for U in US: await U.home()
        await A.tap('.study-main', force=True); await A.pg.wait_for_timeout(800); await A.tap('.ja-lc.ko'); await A.pg.wait_for_timeout(700); await A.tap('.yut-menu'); await A.pg.wait_for_timeout(800); await A.tap('.lingocard-card')
        await until(lambda: t4.fev(A, g, "s=>!!document.querySelector(s)", c['friend'])); await t4.fr(A, g).click(c['friend'])
        sent = 0; t0 = time.time()
        while sent < N - 1 and time.time() - t0 < 30:      # 접속 중인 친구를 한 명씩 초대
            if await t4.fev(A, g, "s=>{const b=[...document.querySelectorAll(s)].find(x=>!x.disabled&&x.offsetWidth);if(b){b.click();return true}}", c['inv']): sent += 1
            await asyncio.sleep(.8)
        check(f'방장이 친구 {N - 1}명을 초대', sent == N - 1, sent)
        for U in US[1:]:
            got = await until(lambda U=U: U.n(c['card']), 20000)
            if got: await U.pg.locator(c['card']).first.locator('button').first.click(); await until(lambda U=U: t4.fev(U, g, "()=>1"), 8000)
        joined = await until(lambda: asyncio.to_thread(lambda: len((t4.room(g) or {}).get('members') or []) == N), 12000); check(f'{N}명이 모두 대기실에 들어옴', joined, len((t4.room(g) or {}).get('members') or []))
        await fr_shot(A, f'{OUT}/online{N}-0lobby.jpg')
        st = await until(lambda: t4.fev(A, g, "s=>{const b=document.querySelector(s);if(b&&!b.disabled&&b.offsetWidth){b.click();return true}}", c['start']), 15000)
        playing = await until(lambda: asyncio.to_thread(lambda: (t4.room(g) or {}).get('status') == 'playing'), 9000); check('방장이 시작 → 판 시작', st and playing)
        for U in US: await until(lambda U=U: t4.fev(U, g, "()=>!document.querySelector('.intro')&&!!window.__lc.view"), 40000)
        vs = [await t4.fev(U, g, SEE) for U in US]; s0 = state()
        check(f'{N}개 화면 모두 시작 교체 단계 · {N}자리 · 진열대 5장 · 손패 3장 · 공용 덱 {len(s0.get("pool", [])) + 5}장', all(v and v['phase'] == 'mull' and v['n'] == N and v['seats'] == N and v['shelf'] == 5 and len(v['hand']) == 3 for v in vs) and len(s0.get('pool', [])) + 5 == {3: 72, 4: 96}[N], [v and (v['phase'], v['n'], v['seats']) for v in vs])
        check('남의 손패는 어느 화면 자료에도 없음', not any(i in w['json'] for v in vs for w in vs if w is not v for i in v['hand']))
        await fr_shot(A, f'{OUT}/online{N}-1mull.jpg')
        t0 = time.time(); log = {}; leak = 0; shot = False
        while time.time() - t0 < 520:
            ov = 0
            for U in US:
                try:
                    s = await t4.fev(U, g, SEE)
                    if s and s['draw']:
                        for V in US:
                            if V is U: continue
                            o = await t4.fev(V, g, SEE)
                            if o and any(i in o['json'] for i in s['draw']): leak += 1
                        if not shot and s['turn'] >= N: shot = True; await fr_shot(U, f'{OUT}/online{N}-2pick2.jpg')
                    v = await t4.fev(U, g, LC7)
                except Exception as e: v = 'ERR ' + str(e)[:80]
                log[v] = log.get(v, 0) + 1; ov += v == 'over'
            if ov == N: break
            await asyncio.sleep(.15)
        print('    ', log)
        r = t4.room(g) or {}; st = r.get('state') or {}
        check(f'끝까지 ({time.time()-t0:.0f}초): 20턴씩 {20 * N}턴 · 끝남', r.get('status') == 'finished' and st.get('turn') == 20 * N and st.get('phase') == 'over', {'status': r.get('status'), 'turn': st.get('turn')})
        autos = [(e.get('seat'), e.get('kind')) for e in st.get('log', []) if e.get('auto')]
        check('대신 둔 턴(시간 초과) 없이 모두 직접 둠 · 입력이 막힌 화면 없음', not autos and not any(str(k).startswith(('STUCK', 'ERR')) for k in log) and not any(x.get('left') for x in st.get('seats', [])), {'auto': autos[:4], 'log': {k: n for k, n in log.items() if str(k).startswith(('STUCK', 'ERR'))}})
        check('고르는 두 장이 다른 화면 자료에 없었음', leak == 0, leak)
        a = st; allc = [c for x in a.get('hands', []) for c in x] + [c for x in a.get('decks', []) for c in x] + a.get('pool', []) + a.get('shelf', []) + a.get('discard', []) + [c for al in a.get('albums', []) for gr in al for c in gr['cards']]
        tot = N * 24 + {3: 72, 4: 96}[N]; check(f'카드 보존: {tot}장 모두 한 곳에만 · 덱이 모자라지 않음 · 진열대 5장', len(allc) == tot and len(set(allc)) == tot and all(len(d) >= 1 for d in a.get('decks', [[]])) and len(a.get('shelf', [])) == 5, {'n': len(allc), 'decks': [len(d) for d in a.get('decks', [])]})
        await A.pg.wait_for_timeout(3500)
        for i, U in enumerate(US[:2]): await fr_shot(U, f'{OUT}/online{N}-3result-{U.k}.jpg')
        fit = [await t4.fev(U, g, "()=>{const d=document.querySelector('dialog[open]');if(!d)return null;const r=d.getBoundingClientRect(),b=document.querySelector('#again');const br=b?b.getBoundingClientRect():null;return {ok:r.top>=0&&r.bottom<=innerHeight+1&&d.scrollHeight<=d.clientHeight+1&&!!br&&br.bottom<=innerHeight+1,h:Math.round(r.height),sh:d.scrollHeight,ch:d.clientHeight}}") for U in US]
        check(f'{N}개 화면 모두 결과 창이 화면 안에 다 들어옴 (스크롤 없음)', all(f and f['ok'] for f in fit), fit)
        c1 = [await coin(U) for U in US]; d = sorted(c1[i] - c0[i] for i in range(N)); res_ = st.get('result') or {}
        wins = len(res_.get('winners', [])) if isinstance(res_.get('winners'), list) else 1
        check(f'보상: 이긴 사람 50 · 나머지 10 — {d}', all(x in (10, 50) for x in d) and d.count(50) >= 1 and d.count(50) == max(1, wins), {'d': d, 'winners': res_.get('winners')})
        await A.pg.wait_for_timeout(2500); c2 = [await coin(U) for U in US]; check('기다려도 보상이 또 들어오지 않음', c2 == c1, [c1, c2])
        e = errors(); stale = [x for x in e if x[2] == 409 and '판이 바뀌었어요' in str(x)]
        check('서버 오류 없음(5xx) · 지난 화면으로 보낸 명령 없음', not [x for x in e if x[2] >= 500] and not stale, [(x[4], x[2], str(x[5])[:90]) for x in e if x[2] >= 500 or x in stale][:4])
        errs = [x for U in US for x in U.errs if x.startswith('PAGE')]; check('화면 오류 없음', not errs, errs[:3])
        if LANG == 'en': left = await t4.fev(A, g, "()=>Lang.leftovers(document.body)"); check('영어 화면(결과)에 한국어가 남지 않음 — 친구 이름은 빼고', not [x for x in (left or []) if __import__('re').search('[가-힣]', __import__('re').sub('|'.join(L.NICK.values()), '', x))], [x for x in (left or []) if __import__('re').search('[가-힣]', __import__('re').sub('|'.join(L.NICK.values()), '', x))])
        print('RESULT', sum(1 for _, k in res if k), '/', len(res), f'{N}p {LANG}'); await b.close()
asyncio.run(main())
