"""산책 그림 선명도: 폰(390x844, dpr3)에서 걷는 펫이 시트를 몇 배로 늘려 그리는지 + 스크린샷. python3 walk_blur.py SP NTH OUT"""
import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
SP = sys.argv[1] if len(sys.argv) > 1 else 'dog'; NTH = int(sys.argv[2]) if len(sys.argv) > 2 else 0; OUT = sys.argv[3] if len(sys.argv) > 3 else '/tmp/wb'
DPR = float(sys.argv[4]) if len(sys.argv) > 4 else 3
ADULT = len(sys.argv) > 5 and sys.argv[5] == 'adult'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': int(__import__('os').environ.get('VW', 390)), 'height': int(__import__('os').environ.get('VH', 844))}, device_scale_factor=DPR, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        await ctx.add_init_script("window.__walkFriends=[];window.__walkFast=1;")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, SP, NTH, 'Bo')
        await mod(pg, "S.tutorialDone = true; S.coins.balance = 300; S.dog.at = Date.now(); S.dog.petClean = 90; S.dog.food = 90; S.dog.water = 90; S.dog.aff = 60;"); await pg.reload(); await pg.wait_for_timeout(1500)
        if ADULT:
            await pg.evaluate("""() => { const k = 'korean-study-guest-v1', S = JSON.parse(localStorage.getItem(k)), now = Date.now(); S.dog.xp = { v: 70, seg: now, nx: now + 864e5, at: now, src: 'born', told: 1 }; localStorage.setItem(k, JSON.stringify(S)); window.__skipExitSave = true; }"""); await pg.reload(); await pg.wait_for_timeout(2000)
        await pg.click('.rm-ent.front'); await pg.wait_for_timeout(1300); await pg.click('.pr-dmenu .dm-b[data-k="walk"]'); await pg.wait_for_timeout(900)
        if await pg.locator('.lsh-b').count(): await pg.click('.lsh-b'); await pg.wait_for_timeout(600)
        await pg.click('.walk-go'); await pg.wait_for_timeout(3500)
        info = await pg.evaluate("() => { const c = document.querySelector('.wk-cv'); const l = window.__walkLead && window.__walkLead(); return c ? { cw: c.width, ch: c.height, cssw: c.style.width, cssh: c.style.height, s: l && l.s, dpr: devicePixelRatio } : null; }")
        print(json.dumps(info)); 
        if info and info.get('s'):
            ps = 341 * info['s']; print('cell css px', round(ps), 'device px', round(ps * info['dpr']), 'upscale x', round(ps * info['dpr'] / 341, 2))
        await pg.evaluate("() => { window.__walkHold && window.__walkHold(2); }"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT + '.png'); print('errors', errs); await b.close()
asyncio.run(main())
