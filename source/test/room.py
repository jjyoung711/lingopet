import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt, bal, INIT
URL = 'http://127.0.0.1:8766/index.html'; OUT = '/home/claude/hub/test/shots/'
SHIFT = """(h) => { const k = 'korean-study-guest-v1'; const S = JSON.parse(localStorage.getItem(k)); const d = S.dog, ms = h * 3600000;
  d.at -= ms; d.born -= ms; for (const x of ['food','water','clean']) if (d.last[x]) d.last[x] -= ms; d.affLog = d.affLog.map(([t,g]) => [t - ms, g]); d.roomLog = d.roomLog.map(([t,g]) => [t - ms, g]);
  S.tutorialDone = true; S.rev++; window.__skipExitSave = true; localStorage.setItem(k, JSON.stringify(S)); }"""
async def gauges(pg): return {k: (await pg.inner_text(f'.pr-g.{k} em')) for k in ['food', 'water', 'clean', 'aff']}
async def main(sp, nth):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await adopt(pg, sp, nth, 'Coco')
        await pg.evaluate(SHIFT, 8); await pg.reload(); await pg.wait_for_timeout(1000)
        await pg.click('#btnMe'); await pg.wait_for_timeout(2500)
        breed = await pg.get_attribute('.pr-stage .dog', 'data-breed')
        print(breed, 'after 8h:', await gauges(pg), await pg.inner_text('.pr-state'), '| dust on floor:', await pg.locator('.pr-dust').count())
        await pg.screenshot(path=OUT + f'20_room8h_{breed}.png')
        async def act(k, wait=4500):
            await pg.click(f'.pr-bar [data-k="{k}"]', force=True); await pg.wait_for_timeout(wait)
        await act('food'); print(' feed  →', await gauges(pg), '| msg:', (await pg.inner_text('.pr-msg'))[:70])
        await act('food', 900); print(' feed again →', (await pg.inner_text('.pr-msg'))[:80])
        await act('water'); print(' water →', await gauges(pg))
        # bath: choose shampoo → scrub → rinse
        await act('shampoo', 600); await pg.screenshot(path=OUT + f'21_bath_pick_{breed}.png')
        await pg.click('.pr-panel .go'); await pg.wait_for_timeout(500)
        for i in range(6): await pg.click('.pr-panel .scr'); await pg.wait_for_timeout(120)
        await pg.screenshot(path=OUT + f'22_bath_foam_{breed}.png')
        await pg.click('.pr-panel .rinse'); await pg.wait_for_timeout(3600)
        print(' bath  →', await gauges(pg), '| msg:', (await pg.inner_text('.pr-msg'))[:60])
        await pg.click('.pr-g.clean'); await pg.wait_for_timeout(400)
        print(' popover:', (await pg.inner_text('.pr-pop')).replace('\n', ' | ')[:160])
        await pg.screenshot(path=OUT + f'23_pop_{breed}.png'); await pg.click('.pr-pop .x')
        # clean room: drag the vacuum across the dust, then use the button for the rest
        await act('clean', 500)
        st = await pg.locator('.pr-stage').bounding_box()
        pts = await pg.evaluate("() => [...document.querySelectorAll('.pr-dust')].map(e => { const r = e.getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height/2]; })")
        await pg.screenshot(path=OUT + f'24_clean_start_{breed}.png')
        if pts:
            x0, y0 = pts[0]; await pg.mouse.move(x0, y0 - 25); await pg.mouse.down()
            for (x, y) in pts[:3]:
                for k in range(8): await pg.mouse.move(x, y - 25 + k); await pg.wait_for_timeout(30)
                await pg.wait_for_timeout(450)
            await pg.mouse.up()
        await pg.wait_for_timeout(600)
        print(' after dragging over 3 dust →', await gauges(pg), 'dust left', await pg.locator('.pr-dust').count())
        for i in range(8):
            if not await pg.locator('.pr-panel .spot').count(): break
            await pg.click('.pr-panel .spot'); await pg.wait_for_timeout(950)
        await pg.screenshot(path=OUT + f'25_clean_end_{breed}.png')
        print(' after Clean a Spot →', await gauges(pg), 'dust left', await pg.locator('.pr-dust').count(), '| panel:', (await pg.inner_text('.pr-panel .msg'))[:60])
        await pg.click('.pr-panel .done'); await pg.wait_for_timeout(500)
        await act('pet', 1800); print(' pet button →', await gauges(pg))
        await act('ball', 600); print(' ball (not owned) →', (await pg.inner_text('.pr-msg'))[:60])
        S = await pg.evaluate("() => { const s = JSON.parse(localStorage.getItem('korean-study-guest-v1')); return { inv: s.inv, coins: s.coins.balance, dust: s.dog.dust.length, room: s.dog.roomClean, roomLog: s.dog.roomLog.length }; }")
        print(' saved:', S, '| errors:', errs[:4])
        await b.close()
asyncio.run(main(sys.argv[1] if len(sys.argv) > 1 else 'dog', int(sys.argv[2]) if len(sys.argv) > 2 else 0))
