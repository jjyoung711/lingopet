"""먹기·마시기 패치 확인: python3 feed_check.py SP NTH OUT [XP]"""
import asyncio, sys, json
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
SP = sys.argv[1]; NTH = int(sys.argv[2]); OUT = sys.argv[3]; XP = int(sys.argv[4]) if len(sys.argv) > 4 else 0
POS = sys.argv[5] if len(sys.argv) > 5 else ''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('CON ' + m.text[:200]) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, SP, NTH, 'Bo')
        xp = f"S.dog.xp = Object.assign(S.dog.xp || {{}}, {{ v: {XP} }});" if XP else ''
        await mod(pg, "S.tutorialDone = true; S.coins.balance = 300; S.dog.at = Date.now(); S.dog.petClean = 90; S.dog.food = 30; S.dog.water = 30; S.dog.aff = 60; S.inv = S.inv || {}; S.inv.food = 5; S.inv.water = 5; " + xp)
        await pg.reload(); await pg.wait_for_timeout(1200); await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1800)
        res = {}
        bowl = 'bowl' if SP == 'hamster' else 'bowls'
        r = await pg.evaluate(f"() => window.__furnTry && window.__furnTry('{bowl}')"); res['bowl'] = r and r.get('id'); await pg.wait_for_timeout(900)
        if POS:
            bid = res['bowl']; xs, ys = POS.split(',')
            await pg.evaluate("([k, id, x, y]) => { const S = JSON.parse(localStorage.getItem(k)); S.home['%s'].items[id].pos = [x, y]; S.rev++; window.__skipExitSave = true; localStorage.setItem(k, JSON.stringify(S)); }" % SP, ['korean-study-guest-v1', bid, float(xs), float(ys)])
            await pg.reload(); await pg.wait_for_timeout(1200); await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1800)
            await pg.screenshot(path=f'{OUT}_layout.png')
        for kind in ('food', 'water'):
            btn = pg.locator(f'.it[data-k="{kind}"]')
            if not await btn.count(): res[kind] = 'no button'; continue
            await pg.evaluate("() => { window.__feed = null; }")
            await btn.first.click(); seen = []; shot = False
            for i in range(160):
                await pg.wait_for_timeout(120)
                f = await pg.evaluate("() => window.__feed ? { kind: window.__feed.kind, phase: window.__feed.phase, plan: !!window.__feed.plan } : null")
                if f and (not seen or seen[-1] != f['phase']): seen.append(f['phase'])
                if f and not shot and f['phase'] in ('eat', 'drink'):
                    await pg.wait_for_timeout(300); await pg.screenshot(path=f'{OUT}_{kind}.png'); shot = True
                if f and f['phase'] in ('done', 'idle', 'complete', 'finished'): break
            if not shot: await pg.screenshot(path=f'{OUT}_{kind}_last.png')
            res[kind] = {'phases': seen, 'shot': shot, 'plan': await pg.evaluate("() => window.__feed && window.__feed.plan ? { dir: window.__feed.plan.dir, gap: Math.round(window.__feed.plan.gap), overlap: window.__feed.plan.overlap } : null")}
            await pg.wait_for_timeout(1500)
        print(SP, NTH, 'xp', XP, json.dumps(res)); print('errors', [e for e in errs if 'favicon' not in e][:6]); await b.close()
asyncio.run(main())
