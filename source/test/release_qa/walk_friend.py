"""A signed-in owner with a friend must meet that friend's pet on the walk, also on a slow network, a late sign-in, a friend lookup that takes
longer than the 6 s the walk waits (the friend joins before the meeting point), and when the friend list was empty a moment ago; the end card stays centred.
Late answers must never reach another walk: leaving and starting again while the first lookup is still out, signing out after a friend was found,
and a friend list that never answers (the walk starts after 6 s and ends normally). A walk asks for the friend list once and the board once (twice for the list when the first answer had nobody at home).
A friend found only after the meeting point is skipped, a finished meeting does not come back when the screen size changes, and a late "nobody" does not make the next walk ask twice.
usage: [WF_BREED=capybara] walk_friend.py PORT [SHOT_DIR] [STAGE=young] [only-this-case]"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
import matrix as mx
port = sys.argv[1]; shots = sys.argv[2] if len(sys.argv) > 2 else ''; STAGE = sys.argv[3] if len(sys.argv) > 3 else 'young'; ONLY = sys.argv[4] if len(sys.argv) > 4 else ''; K = 'korean-study-guest-v1'
BREED = os.getenv('WF_BREED') or 'hamster'      # capybara, red_panda, panda and white_poodle have no walk sheet and take the older walk code
ME, FR, FR2 = '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000003'
ROW = lambda uid, name, breed: {'user_id': uid, 'nick': 'QA', 'xp': 1, 'pet': {'k': breed + '@y', 'st': 'home', 'name': name, 'breed': breed, 'outfit': ''}, 'room': {}, 'album': {}, 'grads': 0}
BOARD = {FR: ROW(FR, 'Peanut', 'red_panda'), FR2: ROW(FR2, 'Mochi', 'maltese')}
# name: (REST delay, picture delay, seconds until signed in, mode, friend expected on the walk that is checked)
CASES = {'fast': (0, 0, 0, '', 'Peanut'), 'slow-net': (1.4, 1.5, 0, '', 'Peanut'), 'late-sign-in': (.3, .3, 1.5, '', 'Peanut'), 'lookup-over-6s': (3.6, 0, 0, '', 'Peanut'), 'empty-list-a-moment-ago': (0, 0, 0, 'empty', 'Peanut'),
         'left-and-started-again': (0, 0, 0, 'stale', 'Mochi'), 'signed-out-after-friend-found': (0, 0, 0, 'signout', None), 'friend-list-never-answers': (0, 0, 0, 'never', None), 'no-friends': (0, 0, 0, 'none', None),
         'answer-after-meeting-point': (0, 0, 0, 'late', None), 'resize-after-meeting': (0, 0, 0, 'resize', 'Peanut'), 'late-nobody-answer-on-next-sheet': (0, 0, 0, 'stalenull', 'Mochi')}
COINS = '()=>Object.values(window.__pet.S.coins).reduce((a,b)=>a+(+b||0),0)'
OPEN = "async()=>{document.querySelector('.rm-ent.front').click();await new Promise(r=>setTimeout(r,350));document.querySelector('.dm-b[data-k=\"walk\"]').click()}"
async def main():
    bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.getenv('LP_TEST_CHROMIUM') or None, args=['--disable-dev-shm-usage'])
        for name, (rest, pic, sign, mode, want) in CASES.items():
            if ONLY and name != ONLY: continue
            st = {'empty': mode == 'empty', 'friends': 0, 'board': 0, 'other': 0, 'hold': asyncio.Event() if mode in ('stale', 'never', 'late', 'stalenull') else None, 'armed': False, 'held': False}
            # 'empty': the first friend-list answer is [] (as right before a friendship is accepted), later ones have the friend
            # 'stale' / 'never': the first friend-list request made after the walk sheet opens (= the first walk's lookup) is held back; in 'stale' it is let go
            # during the second walk and names Peanut, while the second walk's own answer names Mochi. Requests are counted from the moment the sheet opens.
            c = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, service_workers='block'); await c.add_init_script(mx.INIT)
            async def route(r):
                u = r.request.url
                if u.startswith((f'http://127.0.0.1:{port}/', 'data:')):
                    if pic and 'red_panda' in u: await asyncio.sleep(pic)
                    return await r.continue_()
                if '/rest/v1/' in u:
                    who = FR; st['friends' if '/friends' in u else 'board' if '/board' in u else 'other'] += st['armed']      # counted when the request arrives
                    await asyncio.sleep(rest)
                    if '/friends' in u:
                        if mode != 'late' and st['hold'] and st['armed'] and not st['held']:
                            st['held'] = True
                            try: await asyncio.wait_for(st['hold'].wait(), 60)
                            except Exception: return await r.abort()
                        elif mode != 'late' and st['hold'] and st['held']: who = FR2
                        body = [] if st['empty'] or mode == 'none' or (mode == 'stalenull' and who == FR and st['held']) else [{'a': ME, 'b': who, 'status': 'accepted'}]; st['empty'] = False      # only the first answer is empty: the app has seen 'no friends' once, the friend exists from then on
                    elif '/board' in u:
                        if mode == 'late' and st['armed']:
                            try: await asyncio.wait_for(st['hold'].wait(), 60)
                            except Exception: return await r.abort()
                        body = [row for uid, row in BOARD.items() if uid in u]
                    else: body = []
                    try: return await r.fulfill(status=200, headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*'}, content_type='application/json', body=json.dumps(body))
                    except Exception: return      # the page has gone
                await r.abort()
            await c.route('**/*', route)
            pg = await c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
            await pg.goto(f'http://127.0.0.1:{port}/index.html', wait_until='domcontentloaded'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300); await mx.adopt(pg)
            await pg.evaluate(mx.SETUP, [K, BREED, mx.SP[BREED], STAGE, 'food', 'baseline'])
            await pg.evaluate("k=>{const S=JSON.parse(localStorage.getItem(k));S.leash={own:true,v2:1};S.bags=5;S.walkPend=null;delete S.dog.walkN;delete S.dog.walkDay;S.rev++;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S))}", K)
            await mx.enter(pg)
            await pg.evaluate("([id,ms])=>{window.__walkDone=0;localStorage.setItem('lp-cloud','1');const f=()=>window.__cloud.fake({id});ms?setTimeout(f,ms+800):f()}", [ME, sign * 1000])
            await pg.evaluate("()=>{const a=document.querySelector('.al-ask button');if(a)a.click()}")
            await pg.wait_for_timeout(1200); st['armed'] = True      # the room has asked for its own friend list by now; from here on the requests are the walk's
            await pg.evaluate(OPEN); await pg.locator('.walk-go').wait_for(timeout=8000); await pg.wait_for_timeout(700)
            if mode == 'signout':      # the friend is already found and kept for the walk; the owner signs out without reloading, then walks
                await pg.wait_for_timeout(600); await pg.evaluate("()=>{window.__cloud.fake(null);localStorage.removeItem('lp-cloud')}"); await pg.wait_for_timeout(200)
            await pg.locator('.walk-go').click(force=True)
            if mode in ('stale', 'stalenull'):        # leave while the first lookup is still out, come back and start a second walk; the first answer arrives in the middle of it
                await pg.wait_for_timeout(1200); await pg.evaluate("()=>document.getElementById('btnBack').click()"); await pg.wait_for_timeout(900)
                await pg.evaluate("()=>{const S=window.__pet.S;S.walkPend=null;delete S.dog.walkN;delete S.dog.walkDay;const a=document.querySelector('.al-ask button');if(a)a.click()}")
                await pg.evaluate(OPEN); await pg.locator('.walk-go').wait_for(timeout=8000); await pg.wait_for_timeout(700)
                if mode == 'stalenull': st['hold'].set(); await pg.wait_for_timeout(500)      # the first walk's 'nobody' arrives while the next sheet holds its own friend
                await pg.locator('.walk-go').click(force=True)
            await pg.wait_for_function("()=>!document.querySelector('.wk-stage.loading')", timeout=15000)
            if mode == 'stale': await pg.wait_for_timeout(1500); st['hold'].set()      # the first walk's answer comes now, well before the meeting point
            await pg.evaluate('()=>{window.__walkFast=3}'); off = None; tags = set(); runs = set(); past = False; ghost = 0; coin0 = await pg.evaluate(COINS)
            for i in range(150):
                if await pg.locator('.wk-pick-b').count():
                    try: await pg.locator('.wk-pick-b').first.click(force=True, timeout=1500)      # the button can go away between the look and the tap
                    except Exception: pass
                await pg.wait_for_timeout(120)
                t = await pg.evaluate("()=>[[...document.querySelectorAll('.wk-ftag')].map(e=>e.textContent),document.querySelectorAll('.wk-fcv').length,document.querySelectorAll('.wk-stage').length]")
                if mode in ('late', 'resize'):      # late: the friend's answer arrives just after the meeting point; both: the screen size changes after it → no friend layer may appear
                    w = await pg.evaluate("()=>{const s=window.__walkState();return s?[(s.x-s.x0)/Math.max(1,s.travel),s.phase]:[0,'']}")
                    if w[0] > .6 and mode == 'late': await pg.evaluate('()=>{window.__walkFast=1}')
                    if past: ghost = max(ghost, t[1])
                    elif w[0] >= .785 and not str(w[1]).startswith(('meet', 'poo')) and not t[1]:
                        past = True; st['hold'] and st['hold'].set(); await pg.wait_for_timeout(250); await pg.set_viewport_size({'width': 412, 'height': 860})
                tags.update(t[0]); runs.add((t[1], t[2]))
                off = await pg.evaluate("()=>{const c=document.querySelector('.wk-done-n'),a=c&&c.querySelector('.wk-aff'),s=document.querySelector('.wk-stage');if(!a)return null;const q=e=>{const r=e.getBoundingClientRect();return r.left+r.width/2};return [Math.round(q(a)-q(s)),Math.round(c.getBoundingClientRect().width)]}")
                if off: break
            await pg.wait_for_timeout(600)
            if shots: await pg.screenshot(path=f'{shots}/walk_{name}.png')
            log = await pg.evaluate('()=>window.__walkLog||[]'); done = await pg.evaluate('()=>window.__walkDone')
            met = bool(tags); one = max(n for n, _ in runs) <= 1 and max(s for _, s in runs) <= 1      # met = the friend's name tag was shown (the walk log lists the 'meet' step even when it is skipped for lack of a friend) · never two friend layers or two walk stages at once
            coins = await pg.evaluate(COINS) - coin0
            ok = (mode not in ('late', 'resize') or past and not ghost) and (mode != 'stalenull' or st['board'] == 1) and (tags == {want} if want else not tags and max(n for n, _ in runs) == 0) and off and abs(off[0]) <= 1 and not errs and done == 1 and one and st['friends'] <= (4 if mode in ('stale', 'stalenull') else 2) and st['board'] <= (2 if mode in ('stale', 'stalenull') else 1); bad += not ok
            print('ok  ' if ok else 'FAIL', name, '· met', met, sorted(tags), '(expected', want, ') · walks finished', done, '· heart off-centre/card width', off, '· requests friends/board', st['friends'], st['board'], '· coins', coins, *(['· past the point', past, 'ghost layers', ghost] if mode in ('late', 'resize') else []), errs[:2], flush=True)
            if st['hold']: st['hold'].set()
            await c.close()
        await b.close()
    sys.exit(bool(bad))
asyncio.run(main())
