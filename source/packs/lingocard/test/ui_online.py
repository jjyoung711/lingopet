"""[2026-12-27 전의 규칙: 턴마다 2장 중 1장 고르기를 기다림 — 지금은 roommock.mjs + online_play.py를 씀]
링고카드 v7 두 계정 온라인 대전을 실제 화면으로 끝까지: 초대 → 수락 → 시작 → 시작 교체 → 20턴(2장 중 1장) → 결과·코인 1회.
usage: ui_online7.py [OUTDIR] [slow_ms] [lang=ko]"""
import asyncio, json, os, sys, time
sys.path.insert(0, '/tmp/two')
from lib import *
_run = asyncio.run; asyncio.run = lambda c: c.close()
import t4
asyncio.run = _run
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/lc20/shots'; LAT = int(sys.argv[2]) if len(sys.argv) > 2 else 0; LANG = sys.argv[3] if len(sys.argv) > 3 else 'ko'; os.makedirs(OUT, exist_ok=True); g = 'lingocard'
LC7 = """()=>{const l=window.__lc,v=l&&l.view;if(!v)return 'none';if(v.phase==='over')return 'over';if(document.querySelector('.intro'))return 'intro';if(l.busy)return 'busy';
 const c=s=>document.querySelector(s);
 if(((v.phase==='play'&&v.cur===v.me)||(v.phase==='mull'&&!v.mull[v.me]))&&c('#hand').classList.contains('wait'))return 'STUCK-hand';
 if(v.phase==='draw'&&v.draw&&v.draw.seat===v.me&&v.draw.opts&&(c('#pick2').hidden||c('#pick2').classList.contains('wait')))return 'STUCK-pick';
 if(v.phase==='mull'){if(v.mull[v.me])return 'mull-wait';const h=document.querySelectorAll('#hand .card');if(!window.__m){window.__m=1;h[v.me%3].click();return 'mull-pick'}c('#act-mull').click();return 'mull-go'}
 if(v.phase==='draw'){if(v.draw&&v.draw.seat===v.me&&v.draw.opts){const p=document.querySelectorAll('#pick2 .card');if(p.length===2){p[(v.turn>>1)%2].click();return 'draw'}}return 'wait'}
 if(v.cur!==v.me)return 'wait';const k=c('#shelf .card.sel');if(k)k.click();document.querySelectorAll('#hand .card.sel').forEach(e=>e.click());
 const t=v.shelf.find(x=>v.hand.filter(h=>h.s===x.s).length>=2)||(v.hand.length>=5?v.shelf.find(x=>v.hand.some(h=>h.s===x.s)):null);const kind=t?'meld':v.hand.length<6?'take':'tidy';
 if(kind==='tidy')c(`#hand .card[data-id="${v.hand[0].id}"]`).click();c(`#shelf .card[data-id="${(t||v.shelf[0]).id}"]`).click();const b=c('#act-'+kind);if(b&&!b.disabled)b.click();return kind}"""
SEE = "()=>{const v=window.__lc&&window.__lc.view;return v?{phase:v.phase,turn:v.turn,seq:v.seq,me:v.me,cur:v.cur,hand:v.hand.map(c=>c.id),shelf:v.shelf.length,mull:v.mull,draw:v.draw?{seat:v.draw.seat,opts:v.draw.opts?v.draw.opts.map(c=>c.id):null}:null,others:v.seats.map(s=>s.hand),json:JSON.stringify(v)}:null}"
async def main():
    reset()
    async with async_playwright() as p:
        b = await browser(p); A, B = User('a'), User('b'); await A.start(b, 'hamster'); await B.start(b, 'maltese')
        for U in (A, B): await U.pg.evaluate("l=>localStorage.setItem('lp-lang',l)", LANG)      # 정하지 않으면 앱 기본값(영어)
        coin = lambda U: U.ev("k=>JSON.parse(localStorage.getItem(k)).coins.balance", K); c0 = [await coin(A), await coin(B)]
        ok = await t4.begin(A, B, g)
        if not ok: print('RESULT begin failed'); return
        if LAT: server(lat=LAT)
        await until(lambda: t4.fev(A, g, "()=>!document.querySelector('.intro')&&!!window.__lc.view"), 30000); await until(lambda: t4.fev(B, g, "()=>!document.querySelector('.intro')&&!!window.__lc.view"), 30000)
        va, vb = await t4.fev(A, g, SEE), await t4.fev(B, g, SEE)
        check('두 화면 모두 시작 교체 단계 · 진열대 5장 · 손패 3장', va and vb and va['phase'] == 'mull' and vb['phase'] == 'mull' and va['shelf'] == 5 and len(va['hand']) == 3 and len(vb['hand']) == 3, {'a': va and va['phase'], 'b': vb and vb['phase']})
        check('상대 손패는 내 화면 자료에 없음', not any(i in vb['json'] for i in va['hand']) and not any(i in va['json'] for i in vb['hand']))
        await fr_shot(A, f'{OUT}/online-a-1mull.jpg'); 
        await t4.fev(A, g, LC7); await t4.fev(A, g, LC7); await until(lambda: t4.fev(B, g, "()=>window.__lc.view.mull.filter(Boolean).length===1"), 8000)
        vb2 = await t4.fev(B, g, SEE); await fr_shot(B, f'{OUT}/online-b-2other-ready.jpg')
        check('A가 교체를 끝내면 B 화면에 준비 표시만 (판은 아직 교체 단계)', vb2['phase'] == 'mull' and sum(1 for x in vb2['mull'] if x) == 1 and await t4.fev(B, g, "()=>document.querySelectorAll('#seats .rdy').length") == 1, vb2['mull'])
        t0 = time.time(); log = {}; seen_draw = False; leak = 0; pick_shot = False
        while time.time() - t0 < 420:
            ov = 0
            for U, V in ((A, B), (B, A)):
                try:
                    s = await t4.fev(U, g, SEE)
                    if s and s['draw'] and s['draw']['opts']:
                        o = await t4.fev(V, g, SEE); seen_draw = True
                        if o and any(i in o['json'] for i in s['draw']['opts']): leak += 1
                        if not pick_shot: pick_shot = True; await fr_shot(U, f'{OUT}/online-3pick2.jpg'); await fr_shot(V, f'{OUT}/online-4other-choosing.jpg')
                    v = await t4.fev(U, g, LC7)
                except Exception as e: v = 'ERR ' + str(e)[:80]
                log[v] = log.get(v, 0) + 1; ov += v == 'over'
            if ov == 2: break
            await asyncio.sleep(.2)
        server(lat=0); print('    ', log)
        r = t4.room(g); st = (r or {}).get('state') or {}
        check(f'끝까지 ({time.time()-t0:.0f}초): 40턴 · 끝남', (r or {}).get('status') == 'finished' and st.get('turn') == 40 and st.get('phase') == 'over', {'status': (r or {}).get('status'), 'turn': st.get('turn')})
        check('고르기 단계가 있었고, 고르는 두 장이 상대 화면 자료에 없었음', seen_draw and leak == 0, {'seen': seen_draw, 'leak': leak})
        check('내 차례인데 입력이 닫힌 화면이 없었음', not any(str(k).startswith('STUCK') for k in log), {k: n for k, n in log.items() if str(k).startswith('STUCK')})
        check('턴 중 자동 대행(시간 초과) 없이 끝남', not any(e.get('auto') for e in st.get('log', [])), [e.get('kind') for e in st.get('log', []) if e.get('auto')])
        await A.pg.wait_for_timeout(3000); await fr_shot(A, f'{OUT}/online-a-5result.jpg'); await fr_shot(B, f'{OUT}/online-b-5result.jpg')
        c1 = [await coin(A), await coin(B)]; d = sorted([c1[0] - c0[0], c1[1] - c0[1]])
        check('보상: 이긴 쪽 50 · 진 쪽 10 (또는 비기면 50·50), 한 번만', d in ([10, 50], [50, 50]), d)
        await A.pg.wait_for_timeout(2500); c2 = [await coin(A), await coin(B)]; check('기다려도 보상이 또 들어오지 않음', c2 == c1, [c1, c2])
        errs_all = errors(); stale = [e for e in errs_all if e[2] == 409 and ('판이 바뀌었어요' in str(e) or '다시 골라' in str(e))]
        check('서버 오류 없음(5xx)', not [e for e in errs_all if e[2] >= 500], [e for e in errs_all if e[2] >= 500][:3])
        check('지난 화면으로 보낸 명령이 없음 (서버의 "판이 바뀌었어요" 거절 0번)', not stale, [(e[0][-14:], e[2], str(e[5])[:80]) for e in stale][:4])
        check('화면 오류 없음', not [e for e in A.errs + B.errs if e.startswith('PAGE')], [e for e in A.errs + B.errs if e.startswith('PAGE')][:3])
        lang_ok = await t4.fev(A, g, "()=>window.Lang?Lang.get():''"); check(f'화면 언어 = {LANG}', lang_ok == LANG, lang_ok)
        if LANG == 'en': left = await t4.fev(A, g, "()=>Lang.leftovers(document.body)"); check('영어 화면(결과)에 한국어가 남지 않음 — 친구 이름은 빼고', not [x for x in (left or []) if __import__('re').search('[가-힣]', __import__('re').sub('아라|바다|초코', '', x))], [x for x in (left or []) if __import__('re').search('[가-힣]', __import__('re').sub('아라|바다|초코', '', x))])
        print('RESULT', sum(1 for _, k in res if k), '/', len(res), LANG); await b.close()
async def fr_shot(U, path):
    f = t4.fr(U, g); el = await f.frame_element() if f else None
    if el: await el.screenshot(path=path, type='jpeg', quality=82)
asyncio.run(main())
