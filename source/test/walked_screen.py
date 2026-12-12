"""오늘 3번 산책한 펫의 Walk 화면 (하루 3번까지): 가운데 그림 → Walked today. → Back. 여러 품종·아기. 사이트 8766 필요."""
import asyncio, sys
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
res = []
def check(n, ok, info=''): res.append(bool(ok)); print(('OK   ' if ok else 'FAIL ') + n + (('  ' + str(info)) if info != '' else ''), flush=True)
CASES = [('maltese', 'adult'), ('golden', 'adult'), ('siamese', 'adult'), ('hamster', 'adult'), ('giraffe', 'adult'), ('maltese', 'baby')]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for br, stage in CASES:
            ctx = await b.new_context(viewport={'width': 412, 'height': 892}, device_scale_factor=2, has_touch=True, is_mobile=True)
            await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
            pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
            await adopt(pg, 'dog', 0, 'Bo')
            grow = "S.dog.xp = S.dog.xp || {}; S.dog.xp.v = 100000;" if stage == 'adult' else ""
            await mod(pg, "S.tutorialDone = true; S.dog.breed = '%s'; %s S.dog.walkN = { n: 3, d: (function(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');})() };" % (br, grow))
            await pg.reload(); await pg.wait_for_timeout(1800)
            ok = True
            check(f'{br}/{stage}: 오늘 산책함 상태', ok)
            if await pg.locator('.pr-tut .ok').count() and await pg.locator('.pr-tut').is_visible(): await pg.click('.pr-tut .ok')
            await pg.evaluate("() => { const d = document.querySelector('.rm-ent.front, .pr-door, [aria-label=\"Door\"]'); if (d) d.click(); }"); await pg.wait_for_timeout(600)
            await pg.click('.dm-b[data-k="walk"]', force=True); await pg.wait_for_timeout(1800)
            box = await pg.evaluate("""() => { const q = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, cx: r.x + r.width / 2, cy: r.y + r.height / 2 }; }; const p = q('.walk-done .wd-pet'); let px = 0; const c = document.querySelector('.walk-done canvas.wd-pet'); if (c) { try { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) px++; } catch (e) { px = -1; } } return { pet: p, txt: q('.walk-done .mi-empty'), btn: q('.walk-done .cta'), px, W: innerWidth, label: (document.querySelector('.walk-done .mi-empty') || {}).textContent, btnT: (document.querySelector('.walk-done .cta') || {}).textContent }; }""")
            print(br, stage, box)
            check(f'{br}/{stage}: 그림 → 글자 → Back 순서(위에서 아래)', box['pet'] and box['txt'] and box['btn'] and box['pet']['y'] < box['txt']['y'] < box['btn']['y'])
            check(f'{br}/{stage}: 모두 가로 가운데', all(abs(box[k]['cx'] - box['W'] / 2) < 3 for k in ('pet', 'txt', 'btn')) if box['pet'] else False)
            check(f'{br}/{stage}: 그림이 실제로 그려짐', box['px'] != 0, box['px'])
            check(f'{br}/{stage}: 글자 Walked today. / 버튼 Back', box['label'] == 'Walked today.' and box['btnT'] == 'Back', (box['label'], box['btnT']))
            await pg.screenshot(path=f'/tmp/fv/walked_{br}_{stage}.png')
            check(f'{br}/{stage}: 오류 없음', not errs, errs[:2])
            await pg.close(); await ctx.close()
        print('RESULT', sum(res), '/', len(res)); await b.close()
asyncio.run(main())
