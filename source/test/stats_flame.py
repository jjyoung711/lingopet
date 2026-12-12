import asyncio, sys
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
R = []
def ok(c, label, info=''): print(('PASS ' if c else 'FAIL ') + label + ('  ' + str(info) if info != '' else ''), flush=True); R.append(bool(c))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 412, 'height': 892}, device_scale_factor=2, has_touch=True, is_mobile=True, service_workers='block')
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1');localStorage.setItem('lp-tour','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 3, 'Bo')
        for _ in range(4):
            if await pg.locator('.tour-skip').count(): await pg.click('.tour-skip', force=True); await pg.wait_for_timeout(400)
            if await pg.locator('.pz-ok').count(): await pg.click('.pz-ok', force=True); await pg.wait_for_timeout(600)
        today = await pg.evaluate("() => window.__pet.today()")
        y, m = today[:4], today[5:7]
        await pg.evaluate("""([y, m]) => { const S = window.__pet.S; const k = (d) => y + '-' + m + '-' + String(d).padStart(2, '0');
            S.days = S.days || {};
            S.days[k(1)] = { ms: 3900000, done: 3, right: 5, wrong: 0, slow: 0, earn: 209 };      // 공부 마침 + streak 기록
            S.days[k(2)] = { ms: 2820000, done: 1, right: 2, wrong: 0, slow: 0, earn: 36 };       // streak 기록 없음, 끝낸 판 있음
            S.days[k(4)] = { ms: 720000, done: 0, right: 0, wrong: 0, slow: 0, earn: 90 };        // 시간·코인만 (끝낸 판 없음)
            S.streak = { n: 1, last: k(1), days: [k(1)], rewards: [] }; }""", [y, m])
        await pg.click('.streak-cta'); await pg.wait_for_timeout(1500)
        cells = await pg.evaluate("() => [...document.querySelectorAll('.st-cell')].map((c) => ({ d: c.querySelector('b').textContent, fl: !!c.querySelector('.fl'), future: c.classList.contains('future') }))")
        fl = {c['d'] for c in cells if c['fl']}
        ok(fl == {'1', '2'}, '끝낸 날(1·2일)만 불꽃, 시간·코인만 있는 날(4일)과 빈 날은 없음', sorted(fl, key=int))
        ok(not any(c['fl'] and c['future'] for c in cells), '앞으로의 날에는 불꽃 없음')
        pos = await pg.evaluate("() => { const c = [...document.querySelectorAll('.st-cell')].find((e) => e.querySelector('.fl')), f = c.querySelector('.fl').getBoundingClientRect(), r = c.getBoundingClientRect(); return { dr: Math.round(r.right - f.right), dt: Math.round(f.top - r.top), w: Math.round(f.width) } }")
        ok(pos['dr'] <= 6 and pos['dt'] <= 6, '불꽃이 칸의 오른쪽 위 모서리', pos)
        await pg.screenshot(path='/tmp/fv/stats_flame.png')
        ok(not errs, '오류 없음', errs[:2]); print('RESULT', sum(R), '/', len(R)); await b.close()
asyncio.run(main())
