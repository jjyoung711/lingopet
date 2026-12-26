"""A toy is used up the moment it is given, and its affection used to be paid only when the play finished in the room:
leaving the room (or closing the app) mid-play lost the toy and gave nothing. The pending play must be paid when the room opens again,
exactly once, and a play that finished normally must not be paid a second time.
usage: toy_leave.py PORT [breed ...]"""
import asyncio, sys, os, json
from playwright.async_api import async_playwright
import matrix as mx
PORT = sys.argv[1]; ONLY = sys.argv[2:]; K = 'korean-study-guest-v1'
CASES = [('golden', 'young', 'ball'), ('capybara', 'baby', 'ball'), ('british', 'young', 'ball'), ('hamster', 'young', 'bone'), ('lop', 'baby', 'ball')]
STATE = "k=>{const S=JSON.parse(localStorage.getItem(k));return {aff:S.dog.aff,inv:S.inv,play:S.play||null}}"
async def start(pg, toy):
    await pg.evaluate("()=>{window.__toyDone=null;window.__toyCancel=0;window.__toyStart=null}")
    await pg.evaluate("()=>document.querySelector('.pr-bar [data-k=\"toys\"]').click()"); await pg.wait_for_timeout(500)
    if not await pg.evaluate("t=>{const x=document.querySelector(`.iv-it[data-id=\"${t}\"]`);if(!x)return false;(x.matches('button')?x:x.querySelector('button')||x).click();return true}", toy): return False
    for _ in range(60):
        await pg.wait_for_timeout(100)
        if await pg.evaluate("()=>!!window.__toyStart"): return True
    return False
async def room(pg):
    for _ in range(8):
        if await pg.evaluate("()=>document.getElementById('app').dataset.screen==='room'&&!!document.querySelector('.pr-stage .rm-dog')"): break
        await pg.evaluate("()=>{document.querySelectorAll('.al-ask button').forEach(b=>b.click());const m=document.getElementById('btnMe');if(m)m.click()}"); await pg.wait_for_timeout(700)
        await pg.evaluate("()=>{if(document.getElementById('app').dataset.screen!=='room'){const b=document.getElementById('btnBack');if(b)b.click()}}"); await pg.wait_for_timeout(700)
    await pg.locator('.pr-stage .rm-dog').wait_for(timeout=10000); await pg.wait_for_timeout(2600)
async def main():
    bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('LP_TEST_CHROMIUM'), args=['--disable-dev-shm-usage'])
        for br, stage, toy in CASES:
            if ONLY and br not in ONLY: continue
            c = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, service_workers='block'); await c.add_init_script(mx.INIT)
            await c.route('**/*', lambda r: r.continue_() if r.request.url.startswith((f'http://127.0.0.1:{PORT}/', 'data:')) else r.abort())
            pg = await c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='domcontentloaded'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300); await mx.adopt(pg)
            async def fresh():
                await pg.evaluate(mx.SETUP, [K, br, mx.SP[br], stage, 'none', 'baseline'])
                await pg.evaluate("([k,t])=>{const S=JSON.parse(localStorage.getItem(k));S.inv[t]=3;S.dog.aff=50;S.play=null;S.rev++;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S))}", [K, toy])
                await mx.enter(pg); await pg.evaluate("()=>document.querySelectorAll('.al-ask button').forEach(b=>b.click())"); await pg.wait_for_timeout(1200)
                return await pg.evaluate(STATE, K)
            res = {}
            # 1) leave the room 1.2 s into the play (farm), come back
            s0 = await fresh(); ok = await start(pg, toy); await pg.wait_for_timeout(1200)
            await pg.evaluate("()=>document.querySelector('.pr-hud .pr-farm').click()"); await pg.wait_for_timeout(1800); mid = await pg.evaluate(STATE, K)
            await room(pg); s1 = await pg.evaluate(STATE, K)
            res['leave'] = ok and mid['inv'][toy] == 2 and s1['inv'][toy] == 2 and s1['aff'] - s0['aff'] >= 1 and s1['play'] is None
            gain = round(s1['aff'] - s0['aff'], 1)
            # 2) going out and in again must not pay twice
            await pg.evaluate("()=>document.querySelector('.pr-hud .pr-farm').click()"); await pg.wait_for_timeout(1200); await room(pg); s2 = await pg.evaluate(STATE, K)
            res['once'] = abs(s2['aff'] - s1['aff']) < 0.5 and s2['inv'][toy] == 2
            # 3) the app is closed (reload) 1.2 s into the play
            s0 = await fresh(); ok = await start(pg, toy); await pg.wait_for_timeout(1200)
            await pg.evaluate("()=>{window.__skipExitSave=false}"); await pg.reload(wait_until='domcontentloaded'); await pg.wait_for_timeout(1300); await room(pg); s3 = await pg.evaluate(STATE, K)
            res['reload'] = ok and s3['inv'][toy] == 2 and s3['aff'] - s0['aff'] >= 1 and s3['play'] is None
            # 4) a play that finishes in the room is paid once, and not again after leaving and returning
            s0 = await fresh(); ok = await start(pg, toy)
            for _ in range(200):
                await pg.wait_for_timeout(100)
                if await pg.evaluate("()=>!!(window.__toyDone||window.__toyCancel)"): break
            await pg.wait_for_timeout(900); s4 = await pg.evaluate(STATE, K)
            await pg.evaluate("()=>document.querySelector('.pr-hud .pr-farm').click()"); await pg.wait_for_timeout(1200); await room(pg); s5 = await pg.evaluate(STATE, K)
            res['normal'] = ok and s4['inv'][toy] == 2 and abs((s4['aff'] - s0['aff']) - gain) < 0.6 and abs(s5['aff'] - s4['aff']) < 0.5 and s5['play'] is None
            good = all(res.values()) and not errs; bad += not good
            print('ok  ' if good else 'FAIL', br, stage, toy, res, 'gain', gain, 'after leave/again/reload/normal', [round(x['aff'], 1) for x in (s1, s2, s3, s4, s5)], errs[:2], flush=True)
            await c.close()
        await b.close()
    print('failed', bad); sys.exit(1 if bad else 0)
asyncio.run(main())
