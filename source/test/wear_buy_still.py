"""상점 Wear > Outfits에서 옷을 사도 카드가 다시 올라오지(튕기지) 않고, 보던 자리가 그대로인지 확인.  사이트 8766 필요."""
import asyncio, sys
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
JS = """() => { window.__an = []; window.__sc = []; const t0 = performance.now(); const m = document.querySelector('main.view'); const tick = () => { window.__an.push([...document.querySelectorAll('.shop-body *')].filter(e => e.getAnimations && e.getAnimations().some(a => a.playState === 'running')).length); window.__sc.push(m ? Math.round(m.scrollTop) : -1); if (performance.now() - t0 < 1500) requestAnimationFrame(tick); }; tick(); }"""
res = []
def check(n, ok, info=''): res.append(bool(ok)); print(('OK   ' if ok else 'FAIL ') + n + (('  ' + str(info)) if info != '' else ''), flush=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 412, 'height': 892}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        pg = await ctx.new_page()
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 0, 'Bo')
        await mod(pg, "S.tutorialDone = true; S.dog.breed = 'maltese'; S.dog.xp = S.dog.xp || {}; S.dog.xp.v = 100000; S.coins.balance = 20000;")
        await pg.reload(); await pg.wait_for_timeout(1800)
        await pg.click('.pr-nav [data-k="shop"]', force=True); await pg.wait_for_timeout(700)
        await pg.click('.sh-tabs button[data-k="wear"]', force=True); await pg.wait_for_timeout(900)
        await pg.locator('button:has-text("Outfits")').first.click(); await pg.wait_for_timeout(1500)
        n0 = await pg.locator('.wardrobe-item.locked').count()
        await pg.evaluate("() => document.querySelectorAll('.wardrobe-item.locked')[3].scrollIntoView({block:'center'})"); await pg.wait_for_timeout(600)
        await pg.evaluate(JS)
        await pg.evaluate("() => document.querySelectorAll('.wardrobe-item.locked .buy')[3].click()"); await pg.wait_for_timeout(1700)
        an = await pg.evaluate("() => window.__an"); sc = await pg.evaluate("() => window.__sc")
        n1 = await pg.locator('.wardrobe-item.locked').count()
        check('옷 하나 삼 (안 산 옷 -1)', n1 == n0 - 1, (n0, n1))
        check('사도 카드가 다시 올라오는 애니메이션 없음', max(an) == 0, max(an))
        check('사도 보던 자리 그대로', len(set(sc)) == 1, sorted(set(sc)))
        check('산 옷을 바로 입음', await pg.locator('.wardrobe-item[aria-pressed="true"]').count() == 1)
        print('RESULT', sum(res), '/', len(res)); await b.close()
asyncio.run(main())
