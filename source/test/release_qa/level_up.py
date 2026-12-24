"""Rank level-up celebration (rank.js): it must wait until the daily streak toast or the photocard reveal is gone (they used to show together),
play its effects, close by itself, send the new paw print to the trophy button, and not come back after a reload.
usage: level_up.py BASE OUT name breed stage lang W,H mode
  mode: toast (first study of the day: streak toast, then level-up) · card (photocard, then level-up) · plain (level-up alone, at app start) ·
        jump (two levels at once) · calm (reduced motion) · away (not in the room) · tap (closed by a tap)"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
import matrix as mx
BASE, OUT, NAME, BREED, STAGE, LANG = sys.argv[1:7]; W, H = [int(x) for x in sys.argv[7].split(',')]; MODE = sys.argv[8]; K = 'korean-study-guest-v1'; os.makedirs(OUT, exist_ok=True); res = []
def check(n, ok, info=''): res.append(bool(ok)); print(('OK   ' if ok else 'FAIL ') + n + (('  ' + str(info)[:300]) if info != '' and not ok else ''), flush=True)
TIERS = {'en': ['Pebble', 'Stone', 'Bronze'], 'ko': None}
SAMPLER = """()=>{window.__tl=[];window.__t0=performance.now();window.__tlT=setInterval(()=>{const q=s=>document.querySelector(s),rk=q('.rk-up');window.__tl.push([Math.round(performance.now()-window.__t0),!!q('.sk-toast'),!!q('.sk-fx'),!!q('.pc-zoom'),!!rk,rk?rk.className:'',document.querySelectorAll('.rk-bit').length,!!(q('.pr-rank')&&q('.pr-rank').classList.contains('got'))])},40)}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.getenv('LP_TEST_CHROMIUM') or None, args=['--disable-dev-shm-usage'])
        c = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, is_mobile=True, service_workers='block', reduced_motion='reduce' if MODE == 'calm' else 'no-preference', **({'record_video_dir': os.environ['LV_VIDEO'], 'record_video_size': {'width': W, 'height': H}} if os.environ.get('LV_VIDEO') else {})); await c.add_init_script(mx.INIT)
        await c.add_init_script(f"try{{localStorage.setItem('lp-lang','{LANG}')}}catch(e){{}}")
        root = BASE.split('/', 3)[2]; await c.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('http://' + root + '/', 'data:', 'blob:')) else r.abort())
        pg = await c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        import time; T0 = time.time(); marks = {}
        await pg.goto(BASE + '/index.html', wait_until='domcontentloaded'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300); await mx.adopt(pg)
        await pg.evaluate(mx.SETUP, [K, BREED, mx.SP[BREED], STAGE, 'food', 'baseline'])
        xp = 80 if STAGE == 'young' else 5; goal = 565 if MODE == 'jump' else 285; rest = goal - 10 - xp; bank = {}; i = 0
        while rest > 0: bank[f'old{i}'] = min(140, rest); rest -= min(140, rest); i += 1
        await pg.evaluate("""([k,bank,uncard,noStreak,lv0])=>{const S=JSON.parse(localStorage.getItem(k));S.xpBank=bank;const d=new Date(),t=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
          S.streak=noStreak?{n:1,last:t,days:[t],rewards:[t]}:{n:0,last:'',days:[],rewards:[]}; S.rev++;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S));localStorage.setItem('rk:lv',lv0)}""", [K, bank, MODE == 'card', MODE == 'plain', '2' if MODE == 'jump' else '1'])
        await mx.enter(pg); await pg.wait_for_timeout(2700)
        await pg.evaluate("()=>{const b=document.querySelector('.al-ask button'); if(b) b.click(); const z=document.querySelector('.pc-zoom'); if(z) z.click()}"); await pg.wait_for_timeout(900)
        for _ in range(3):      # close the daily photocard that came with the first visit
            if await pg.locator('.pc-zoom').count(): await pg.mouse.click(8, 8); await pg.wait_for_timeout(500)
        if MODE == 'card':      # as if today's card had not been given yet: finishing a study round gives it
            await pg.evaluate("""()=>{const S=window.__pet.S,d=new Date(),t=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); if(S.album&&S.album.cards) S.album.cards=S.album.cards.filter(c=>c.grant!=='streak:'+t)}""")
        lv0 = await pg.evaluate("()=>[localStorage.getItem('rk:lv'), Math.round(window.__pet.xpTotal()), document.querySelectorAll('.rk-up').length]")
        if MODE == 'jump': await pg.evaluate("()=>localStorage.setItem('rk:lv','1')")      # two levels at once: last seen 1, now 2, after the study round 3
        lv0 = await pg.evaluate("()=>[localStorage.getItem('rk:lv'), Math.round(window.__pet.xpTotal()), document.querySelectorAll('.rk-up').length]")
        check('start: last seen level 1, total XP just below the next level, no celebration yet', lv0[0] == '1' and lv0[1] == goal - 10 and lv0[2] == 0, lv0)
        if MODE == 'away': await pg.evaluate("()=>document.querySelector('.me-work').click()"); await pg.wait_for_timeout(900)
        if MODE == 'plain':      # level-up alone: the app is reopened with the XP already there (today's card and streak are done)
            await pg.evaluate("k=>{const S=JSON.parse(localStorage.getItem(k));S.dog.xp.v+=10;S.rev++;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S))}", K)
            await c.add_init_script('(' + SAMPLER + ')()'); await pg.goto(BASE + '/index.html', wait_until='domcontentloaded'); await pg.wait_for_timeout(600); await pg.mouse.click(5, 300)
        else: await pg.evaluate(SAMPLER); marks['trigger'] = time.time() - T0; await pg.evaluate("()=>window.__gameDoneTest('test')")
        shots = {}; t_rk = None
        for _ in range(260):
            st = await pg.evaluate("()=>{const l=window.__tl[window.__tl.length-1]||[];return [l[0],l[1],l[3],l[4]]}")
            if st and st[3] and t_rk is None: t_rk = st[0]
            if MODE == 'card' and st and st[2] and 'card' not in shots and st[0] > 1500:
                await pg.screenshot(path=f'{OUT}/{NAME}-1-card.jpg', type='jpeg', quality=85); shots['card'] = 1; await pg.wait_for_timeout(600); await pg.mouse.click(8, 8)      # look at the card, then close it
            if MODE != 'card' and st and st[1] and 'toast' not in shots and st[0] > 500: await pg.screenshot(path=f'{OUT}/{NAME}-1-streak.jpg', type='jpeg', quality=85); shots['toast'] = 1
            if t_rk is not None:
                dt = st[0] - t_rk
                for key, at in (('stamp', 1000), ('burst', 1450), ('settle', 2500), ('fly', 3560)):
                    if key not in shots and dt >= at and st[3]: await pg.screenshot(path=f'{OUT}/{NAME}-2-{key}.jpg', type='jpeg', quality=85); shots[key] = 1
                if MODE == 'tap' and 'tapped' not in shots and dt >= 1500: await pg.mouse.click(W // 2, H // 2); shots['tapped'] = st[0]
                if not st[3] and dt > 300: break
            await pg.wait_for_timeout(45)
        await pg.wait_for_timeout(700); marks['after'] = time.time() - T0
        info = await pg.evaluate("()=>({tl:window.__tl, lv:localStorage.getItem('rk:lv'), n:document.querySelectorAll('.rk-up').length})")
        tl = info['tl']; rk = [x for x in tl if x[4]]; first = rk[0][0] if rk else None; last = rk[-1][0] if rk else None
        check('the celebration shows', bool(rk), len(tl))
        if rk:
            both = [x[0] for x in tl if x[4] and (x[1] or x[2] or x[3])]; before = [x[0] for x in tl if (x[1] or x[2] or x[3]) and x[0] < first]
            check('never on screen together with the streak toast or the photocard', not both, both[:5])
            if MODE in ('toast', 'jump', 'calm', 'away', 'tap'): check('order: streak toast, then (after it is gone) the level-up', bool(before) and max(before) < first, (before[:2], first))
            if MODE == 'card': check('order: photocard, then (after it is closed) the level-up', bool(before) and max(before) < first, (before[:2], first))
            bits = max(x[6] for x in rk); calm = any('calm' in x[5] for x in rk)
            if MODE == 'calm': check('reduced motion: no confetti, no rays', calm and bits == 0, (calm, bits))
            else: check(f'effects: {bits} sparkles and confetti pieces at once', bits >= 30, bits)
            dur = last - first
            if MODE == 'tap': check(f"a tap closes it ({last - shots.get('tapped', 0)} ms)", 'tapped' in shots and last - shots['tapped'] < 900, (shots.get('tapped'), last))
            else: check(f'closes by itself ({dur / 1000:.1f} s)', 3200 <= dur <= 5200 and info['n'] == 0, (dur, info['n']))
            got = any(x[7] for x in tl)
            if MODE in ('toast', 'card', 'jump'): check('the paw print flies into the trophy button and the button reacts', got, got)
            if MODE == 'away': check('not in the room: closes without the trophy button', not got and info['n'] == 0)
        want = '3' if MODE == 'jump' else '2'; check(f'last seen level is now {want}', info['lv'] == want, info['lv'])
        check('no page error', not errs, errs[:2])
        # no repeat after a reload
        await pg.goto(BASE + '/index.html', wait_until='domcontentloaded'); await pg.wait_for_timeout(4200)
        check('no second celebration after a reload', await pg.locator('.rk-up').count() == 0)
        marks['end'] = time.time() - T0; json.dump({'timeline': tl, 'shots': shots, 'marks': marks}, open(f'{OUT}/{NAME}.json', 'w'))
        await c.close(); await b.close()
    print(f'RESULT {NAME} {sum(res)} / {len(res)}')
asyncio.run(main())
