"""옷 기능 숨김: 입고 있던 옷이 벗겨지고(기본 모습), 옷 탭·옷 상점이 안 보임. 사이트 8766 필요."""
import asyncio, sys
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
res = []
def check(n, ok, info=''): res.append(bool(ok)); print(('OK   ' if ok else 'FAIL ') + n + (('  ' + str(info)) if info != '' else ''), flush=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for sp, nth in (('dog', 3), ('cat', 0)):
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True, service_workers='block')
            await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1');localStorage.setItem('lp-tour','1')}catch(e){}")
            pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
            await adopt(pg, sp, nth, 'Bo')
            await mod(pg, "S.tutorialDone = true; S.coins.balance = 2759;")
            # 옷을 사서 입고 있던 계정으로 만들기 (저장 직접 수정)
            await pg.evaluate("""() => { const k = 'korean-study-guest-v1', S = JSON.parse(localStorage.getItem(k)); S.outfits = { royal: 1, princess: 1 }; S.dog.outfit = 'royal'; localStorage.setItem(k, JSON.stringify(S)); }""")
            await pg.reload(); await pg.wait_for_timeout(2200)
            st = await pg.evaluate("() => { const S = JSON.parse(localStorage.getItem('korean-study-guest-v1')); return { worn: S.dog.outfit || null, hidden: S.dog.outfitHidden || null, own: Object.keys(S.outfits || {}) }; }")
            live = await pg.evaluate("() => ({ worn: (window.__pet && window.__pet.S && window.__pet.S.dog && window.__pet.S.dog.outfit) || null })")
            check(sp + ' 입은 옷 없음(기본 모습)', live['worn'] is None, live)
            check(sp + ' 산 옷 기록은 그대로', st['own'] == ['royal', 'princess'], st)
            check(sp + ' 방에 옷 그림 없음', await pg.locator('[data-outfit-layer]').count() == 0)
            await pg.click('.pr-nav [data-k="shop"]', force=True); await pg.wait_for_timeout(1200)
            await pg.click('.sh-tabs button[data-k="wear"]', force=True); await pg.wait_for_timeout(1200)
            check(sp + ' 상점에 Outfits 탭 없음', await pg.get_by_text('Outfits', exact=True).count() == 0)
            check(sp + ' 옷 카드·입어보기 없음', await pg.locator('.wr-try, .outfit-grid, .wardrobe-preview').count() == 0)
            check(sp + ' 액세서리는 그대로 보임', await pg.locator('.sh-body button, .sh-item, .tile-card').count() > 0)
            await pg.screenshot(path=f'/tmp/fv/no_outfit_{sp}.png')
            check(sp + ' 오류 없음', not errs, errs[:2])
            await ctx.close()
        print('RESULT', sum(res), '/', len(res)); await b.close()
asyncio.run(main())
