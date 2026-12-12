import asyncio, sys
from playwright.async_api import async_playwright
U = 'http://127.0.0.1:8766/lingocard/game/index.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('console ' + m.text[:200]) if m.type == 'error' else None)
        await pg.goto(U); await pg.wait_for_timeout(1000); await pg.screenshot(path='shots/lc_start.png')
        await pg.click('#go-ai'); await pg.wait_for_timeout(400); await pg.click('#ai-4'); await pg.click('#ai-start'); await pg.wait_for_timeout(1200)
        for _ in range(60):
            if await pg.evaluate("() => __lc.view.cur === __lc.view.me && !__lc.busy"): break
            await pg.wait_for_timeout(400)
        await pg.wait_for_timeout(600); await pg.screenshot(path='shots/lc_board.png')
        # 같은 장면 손패가 있는 진열대 카드를 고름 (없으면 첫 카드)
        sid = await pg.evaluate("() => { const v = __lc.view; const t = v.shelf.find(c => v.hand.some(h => h.s === c.s)) || v.shelf[0]; return t.id; }")
        await pg.click(f'#shelf .card[data-id="{sid}"]', force=True); await pg.wait_for_timeout(400); await pg.screenshot(path='shots/lc_pick.png')
        # 몇 턴 진행해 중반 모습
        for k in range(5):
            for _ in range(60):
                if await pg.evaluate("() => __lc.view.phase !== 'play' || (__lc.view.cur === __lc.view.me && !__lc.busy)"): break
                await pg.wait_for_timeout(400)
            mv = await pg.evaluate("() => { const L = __lc.local; const m = __lc.R.botMove(L, 0, Math.random, { k: 6 }); return m; }")
            await pg.evaluate("() => { const b = document.querySelector('#shelf .card.sel'); if (b) b.click(); }")
            await pg.click(f'#shelf .card[data-id="{mv["shelf"]}"]', force=True); await pg.wait_for_timeout(200)
            if mv['kind'] == 'take': await pg.click('#act-take')
            elif mv['kind'] == 'meld': await pg.click('#act-meld')
            else:
                await pg.evaluate("() => document.querySelectorAll('#hand .card.sel').forEach(e => e.click())"); await pg.click(f'#hand .card[data-id="{mv["hand"][0]}"]'); await pg.click('#act-tidy')
            await pg.wait_for_timeout(900)
        for _ in range(60):
            if await pg.evaluate("() => __lc.view.phase !== 'play' || (__lc.view.cur === __lc.view.me && !__lc.busy)"): break
            await pg.wait_for_timeout(400)
        await pg.wait_for_timeout(500); await pg.screenshot(path='shots/lc_mid.png')
        print('errs', errs)
        await b.close()
asyncio.run(main())
