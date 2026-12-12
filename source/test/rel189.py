"""189단계 공개 전 점검: 합치고 지운 그림 때문에 깨지는 곳이 없는지 — 404 요청을 모두 잡음
   한글 기차(탑승 그림 두 칸) · 상점 머리띠 4종 + 미니 갓 · 벽지 리본/달 · Basic Expressions 실례합니다"""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; bad = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.on('response', lambda r: r.status >= 400 and bad.append((r.status, r.url.split('8766/')[-1])))
        pg.on('requestfailed', lambda r: bad.append(('fail', r.url.split('8766/')[-1])))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1800); await adopt(pg, 'dog', 0, 'Max')
        # 1. 한글 기차: 탑승 그림 한 장(ride2), 두 칸이 번갈아
        await pg.evaluate("() => document.getElementById('btnWork').click()"); await pg.wait_for_timeout(800)
        if await pg.locator('.ja-lc.ko').count(): await pg.click('.ja-lc.ko'); await pg.wait_for_timeout(800)
        await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(2600)
        fr = pg
        for f in pg.frames:
            try:
                if await f.locator('.jt-pet').count(): fr = f; break
            except Exception: pass
        print('frames', len(pg.frames), 'in frame', fr is not pg, await pg.evaluate("() => [document.querySelectorAll('.jt-pet').length, document.querySelectorAll('.jt-wagon').length, location.hash, (document.querySelector('.jr-map, .jt-map') || {}).className]"))
        r = await fr.evaluate("""() => { const P = document.querySelector('.jt-pet'); if (!P) return null; const f = [...P.querySelectorAll('i')].map(i => { const c = getComputedStyle(i); return [i.className, c.backgroundImage.split('/').slice(-2).join('/'), c.backgroundPosition, c.opacity]; });
          return { f, box: P.getBoundingClientRect().toJSON() }; }""")
        print('ride', r)
        bx = None
        if r:
            await fr.locator('.jt-pet').first.scroll_into_view_if_needed(); await pg.wait_for_timeout(400)
            bx = await fr.locator('.jt-pet').first.evaluate("e => e.getBoundingClientRect().toJSON()")
        if bx: await pg.screenshot(path='/home/claude/hub/test/shots/rel_ride.png', clip={'x': max(0, bx['x'] - 60), 'y': max(0, bx['y'] - 40), 'width': 260, 'height': 180})
        await fr.evaluate("() => { const P = document.querySelector('.jt-pet'); P && P.classList.add('alt'); }"); await pg.wait_for_timeout(300)
        print('alt', await fr.evaluate("() => [...document.querySelectorAll('.jt-pet i')].map(i => getComputedStyle(i).opacity)"))
        if bx: await pg.screenshot(path='/home/claude/hub/test/shots/rel_ride_alt.png', clip={'x': max(0, bx['x'] - 60), 'y': max(0, bx['y'] - 40), 'width': 260, 'height': 180})
        # 2. 상점 머리띠·갓 (모든 카드 그림 + 미리보기)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1800)
        await pg.click('.pr-nav button[data-k="shop"]'); await pg.wait_for_timeout(900); await pg.click('.sh-tabs button[data-k="wear"]'); await pg.wait_for_timeout(900)
        ids = await pg.eval_on_selector_all('.wr-card', 'els => els.map(e => e.dataset.id)'); print('wear cards', ids)
        for i in [x for x in ids if x.startswith('band') or x == 'kr-gat']:
            c = pg.locator(f'.wr-card[data-id="{i}"] .wr-pic')
            if await c.count(): await c.click(); await pg.wait_for_timeout(500)
            else: print('no card', i)
        gi = await pg.evaluate("() => { const c = document.querySelector('.wr-card[data-id=\"kr-gat\"]'); const im = c && c.querySelector('img'); return im && [im.getAttribute('src'), im.naturalWidth]; }")
        print('gat icon', gi)
        await pg.locator('.wr-card[data-id="kr-gat"]').screenshot(path='/home/claude/hub/test/shots/rel_gat_card.png')
        # 3. 벽지 리본·달 미리보기
        await pg.click('.sh-tabs button[data-k="decor"]'); await pg.wait_for_timeout(700)
        for d in ('wall-ribbon', 'wall-moon'):
            await pg.click(f'[data-d="{d}"] .dc-prev'); await pg.wait_for_timeout(700)
            await pg.locator('.dc-room').screenshot(path=f'/home/claude/hub/test/shots/rel_{d}.png')
            await pg.evaluate("() => document.querySelectorAll('.dc-room').forEach(r => { let e = r; while (e.parentElement && e.parentElement !== document.body) e = e.parentElement; e.remove(); })"); await pg.wait_for_timeout(300)
        # 4. Basic Expressions 그림 — be07r 가 실제로 열리는지
        be = await pg.evaluate("""async () => { const L = window.__wordArt.basic(); const out = [];
          for (const e of L) { const ok = await new Promise(res => { const im = new Image(); im.onload = () => res(im.naturalWidth); im.onerror = () => res(0); im.src = e.img; }); if (!ok) out.push(e.img); } return [L.length, out]; }""")
        print('basic', be)
        # 5. 졸업 공용 그림 두 장
        g = await pg.evaluate("""async () => { const r = []; for (const u of ['grad/kit.webp', 'grad/flightcab.webp', 'grad/campus.webp']) r.push(await new Promise(res => { const im = new Image(); im.onload = () => res([u, im.naturalWidth, im.naturalHeight]); im.onerror = () => res([u, 0]); im.src = u; })); return r; }""")
        print('grad', g)
        print('BAD', bad); print('errors', errs)
        await b.close()
asyncio.run(main())
