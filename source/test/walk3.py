"""산책 하루 3번: 0·1·2번 한 날은 준비 화면(목줄·똥봉투), 3번 한 날은 Walked today. 예전 저장(walkDay만)은 1번으로 셈. 사이트 8766 필요."""
import asyncio, sys
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
res = []
def check(n, ok, info=''): res.append(bool(ok)); print(('OK   ' if ok else 'FAIL ') + n + (('  ' + str(info)) if info != '' else ''), flush=True)
TODAY = "(function(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})()"
CASES = [('none', "delete S.dog.walkN; delete S.dog.walkDay;", 'prep'), ('old save walkDay today', "delete S.dog.walkN; S.dog.walkDay = " + TODAY + ";", 'prep'),
         ('2 walks', "S.dog.walkN = { d: " + TODAY + ", n: 2 };", 'prep'), ('3 walks', "S.dog.walkN = { d: " + TODAY + ", n: 3 };", 'done'), ('3 walks yesterday', "S.dog.walkN = { d: '2000-01-01', n: 3 };", 'prep')]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 412, 'height': 892}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 0, 'Bo')
        for name, js, want in CASES:
            await mod(pg, "S.tutorialDone = true; " + js)
            await pg.reload(); await pg.wait_for_timeout(1800)
            if await pg.locator('.pr-tut .ok').count() and await pg.locator('.pr-tut').is_visible(): await pg.click('.pr-tut .ok')
            await pg.evaluate("() => { const d = document.querySelector('.rm-ent.front, .pr-door, [aria-label=\"Door\"]'); if (d) d.click(); }"); await pg.wait_for_timeout(600)
            await pg.click('.dm-b[data-k="walk"]', force=True); await pg.wait_for_timeout(1500)
            got = await pg.evaluate("() => document.querySelector('.walk-done') ? 'done' : document.querySelector('.walk-prep .lsh-shop') ? 'prep' : (document.querySelector('.walk-prep') || {}).innerText || 'none'")
            check(f'{name}: {want}', got == want, got)
        check('no page errors', not errs, errs[:2])
        print('RESULT', sum(res), '/', len(res)); await b.close()
asyncio.run(main())
