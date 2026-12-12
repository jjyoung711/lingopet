"""산책 친구 만남: 걸어옴 → 인사 → 똥 → 치우면 +50. python3 walk_meet.py PORT SP NTH FRIEND_BREED FRIEND_K OUT"""
import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod, room
PORT = sys.argv[1] if len(sys.argv) > 1 else '8766'; SP = sys.argv[2] if len(sys.argv) > 2 else 'dog'; NTH = int(sys.argv[3]) if len(sys.argv) > 3 else 0
FB = sys.argv[4] if len(sys.argv) > 4 else 'golden'; FK = sys.argv[5] if len(sys.argv) > 5 else ''; OUT = sys.argv[6] if len(sys.argv) > 6 else '/tmp/wm'
BAL = """() => { let b = null; for (let i = 0; i < localStorage.length; i++) { try { const o = JSON.parse(localStorage.getItem(localStorage.key(i))); const c = o && (o.coins || (o.S && o.S.coins)); if (c && typeof c.balance === 'number') b = c.balance; } catch (e) {} } return b; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        fr = json.dumps([] if FB == 'none' else [{'id': 'f1', 'nick': 'Mia', 'pet': {'breed': FB, 'name': 'Coco', 'k': FK, 'st': 'home'}}])
        await ctx.add_init_script("window.__walkFriends=" + fr + ";window.__walkFast=1.6;")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, SP, NTH, 'Bo')
        await mod(pg, "S.tutorialDone = true; S.coins.balance = 300; S.dog.at = Date.now(); S.dog.petClean = 90; S.dog.food = 90; S.dog.water = 90; S.dog.aff = 60;"); await pg.reload(); await pg.wait_for_timeout(1200); await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1500)
        await pg.click('.rm-ent.front'); await pg.wait_for_timeout(1300); await pg.click('.pr-dmenu .dm-b[data-k="walk"]'); await pg.wait_for_timeout(900)
        if await pg.locator('.lsh-b').count(): await pg.click('.lsh-b'); await pg.wait_for_timeout(600)
        bal0 = await pg.evaluate(BAL)
        await pg.click('.walk-go'); await pg.wait_for_timeout(1200)
        seen = []; shots = {}; picked = []
        for i in range(400):
            await pg.wait_for_timeout(120)
            st = await pg.evaluate("() => window.__walkState && window.__walkState()")
            if not st:
                if await pg.locator('.wk-done').count(): break
                continue
            ph = st['phase']
            if not seen or seen[-1] != ph: seen.append(ph)
            if ph.startswith('meet') and ph not in shots:
                shots[ph] = 1; await pg.wait_for_timeout(250); await pg.screenshot(path=f'{OUT}_{ph}.png')
            bb = pg.locator('.wk-buybag')
            if await bb.count() and await bb.is_visible(): await bb.click(); await pg.wait_for_timeout(500); print('bought bag at', ph)
            pk = pg.locator('.wk-pick-b')
            if await pk.count() and await pk.is_visible():
                kind = 'friend' if ph.startswith('meet') else 'own'
                if kind not in picked:
                    if kind == 'friend': await pg.wait_for_timeout(200); await pg.screenshot(path=f'{OUT}_wait_pick.png')
                    b0 = await pg.evaluate(BAL); await pk.click(); await pg.wait_for_timeout(1400); b1 = await pg.evaluate(BAL); picked.append(kind); print('pick', kind, b0, '->', b1, 'plus', await pg.locator('.wk-plus').count())
            if await pg.locator('.wk-done').count(): break
        print('phases', seen)
        print('done', await pg.locator('.wk-done').count(), 'bal', bal0, '->', await pg.evaluate(BAL))
        await pg.screenshot(path=f'{OUT}_end.png')
        print('errors', errs); await b.close()
asyncio.run(main())
