"""A signed-in owner with a friend must meet that friend's pet on the walk, also on a slow network or a late sign-in; the end card stays centred.
usage: walk_friend.py PORT [SHOT_DIR]"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
import matrix as mx
port = sys.argv[1]; shots = sys.argv[2] if len(sys.argv) > 2 else ''; K = 'korean-study-guest-v1'
ME, FR = '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002'
BOARD = [{'user_id': FR, 'nick': 'QA', 'xp': 1, 'pet': {'k': 'red_panda@y', 'st': 'home', 'name': 'Peanut', 'breed': 'red_panda', 'outfit': ''}, 'room': {}, 'album': {}, 'grads': 0}]
CASES = {'fast': (0, 0, 0), 'slow-net': (1.4, 1.5, 0), 'late-sign-in': (.3, .3, 1.5)}      # REST delay, picture delay, seconds until signed in
async def main():
    bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.getenv('LP_TEST_CHROMIUM') or None, args=['--disable-dev-shm-usage'])
        for name, (rest, pic, sign) in CASES.items():
            c = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, service_workers='block'); await c.add_init_script(mx.INIT)
            async def route(r):
                u = r.request.url
                if u.startswith((f'http://127.0.0.1:{port}/', 'data:')):
                    if pic and 'red_panda' in u: await asyncio.sleep(pic)
                    return await r.continue_()
                if '/rest/v1/' in u:
                    await asyncio.sleep(rest)
                    body = [{'a': ME, 'b': FR, 'status': 'accepted'}] if '/friends' in u else BOARD if '/board' in u else []
                    return await r.fulfill(status=200, headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*'}, content_type='application/json', body=json.dumps(body))
                await r.abort()
            await c.route('**/*', route)
            pg = await c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
            await pg.goto(f'http://127.0.0.1:{port}/index.html', wait_until='domcontentloaded'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300); await mx.adopt(pg)
            await pg.evaluate(mx.SETUP, [K, 'hamster', 'hamster', 'young', 'food', 'baseline'])
            await pg.evaluate("k=>{const S=JSON.parse(localStorage.getItem(k));S.leash={own:true,v2:1};S.bags=5;S.walkPend=null;delete S.dog.walkN;delete S.dog.walkDay;S.rev++;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S))}", K)
            await mx.enter(pg)
            await pg.evaluate("([id,ms])=>{window.__walkDone=0;localStorage.setItem('lp-cloud','1');const f=()=>window.__cloud.fake({id});ms?setTimeout(f,ms+800):f()}", [ME, sign * 1000])
            await pg.locator('.rm-ent.front').click(force=True); await pg.wait_for_timeout(350); await pg.locator('.dm-b[data-k="walk"]').click(force=True); await pg.wait_for_timeout(700); await pg.locator('.walk-go').click(force=True)
            await pg.wait_for_function("()=>!document.querySelector('.wk-stage.loading')", timeout=15000)
            await pg.evaluate('()=>{window.__walkFast=3}'); off = None
            for i in range(150):
                if await pg.locator('.wk-pick-b').count(): await pg.locator('.wk-pick-b').first.click(force=True)
                await pg.wait_for_timeout(120)
                off = await pg.evaluate("()=>{const c=document.querySelector('.wk-done-n'),a=c&&c.querySelector('.wk-aff'),s=document.querySelector('.wk-stage');if(!a)return null;const q=e=>{const r=e.getBoundingClientRect();return r.left+r.width/2};return [Math.round(q(a)-q(s)),Math.round(c.getBoundingClientRect().width)]}")
                if off: break
            await pg.wait_for_timeout(600)
            if shots: await pg.screenshot(path=f'{shots}/walk_{name}.png')
            log = await pg.evaluate('()=>window.__walkLog||[]'); ok = 'meet' in log and off and abs(off[0]) <= 1 and not errs; bad += not ok
            print('ok  ' if ok else 'FAIL', name, 'met', 'meet' in log, 'heart off-centre/card width', off, errs[:2], flush=True); await c.close()
        await b.close()
    sys.exit(bool(bad))
asyncio.run(main())
