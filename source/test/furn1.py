"""Tiered furniture: every animal's shop shows its own 6 kinds × 4 tiers; rooms with each tier placed; old items upgraded."""
import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import adopt, bal
from match1 import ok
KEY = 'korean-study-guest-v1'
LINES = {'dog': ['house', 'bed', 'bowls', 'toybox', 'rug', 'lamp'], 'cat': ['house', 'bed', 'tower', 'scratcher', 'bowls', 'toy'],
         'hamster': ['house', 'wheel', 'bottle', 'bowl', 'tunnel', 'sandbath'], 'rabbit': ['house', 'bed', 'hay', 'tunnel', 'bowls', 'litter']}
PRE = {'dog': 'dog', 'cat': 'cat', 'hamster': 'ham', 'rabbit': 'rab'}
SLOT = {'dog': ['backL', 'backR', 'dish', 'floorR', 'rug', 'lamp'], 'cat': ['backL', 'floorL', 'backR', 'floorR', 'dish', 'toy'],
        'hamster': ['backL', 'backR', 'bottle', 'dish', 'floorR', 'floorL'], 'rabbit': ['backL', 'backR', 'backC', 'floorR', 'dish', 'floorL']}
async def state(pg): return await pg.evaluate(f"() => JSON.parse(localStorage.getItem('{KEY}'))")
async def put(pg, S): await pg.evaluate("([k, s]) => { window.__skipExitSave = true; localStorage.setItem(k, JSON.stringify(s)); }", [KEY, S])   # __skipExitSave: the app must not write its own copy back when this page is left
async def main():
    sps = sys.argv[1:] or ['dog', 'cat', 'hamster', 'rabbit']
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for sp in sps:
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
            pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
            bad = []; pg.on('response', lambda r: bad.append(r.url) if r.status >= 400 else None)
            await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(900); await pg.mouse.click(5, 300)
            await adopt(pg, sp, 0, 'Bo')
            if await pg.locator('.pr-tut .ok').count(): await pg.click('.pr-tut .ok')
            S = await state(pg); S['coins']['balance'] = 3000; await put(pg, S); await pg.reload(); await pg.wait_for_timeout(1500)
            await pg.click('#btnMe'); await pg.wait_for_timeout(800)
            await pg.click('.pr-nav [data-k="shop"], .my-tabs button[data-k="shop"]'); await pg.wait_for_timeout(600)
            await pg.click('.sh-tabs button[data-k="furniture"]'); await pg.wait_for_timeout(900)
            rows = await pg.eval_on_selector_all('.sh-line', 'els => els.map(e => [e.querySelector("h4").textContent, [...e.querySelectorAll(".sh-tier")].map(c => [c.dataset.f, c.querySelector(".buy") ? +c.querySelector(".buy > span:last-child").textContent : null, c.querySelectorAll(".stars i").length, c.querySelector("img") && c.querySelector("img").naturalWidth > 0])])')
            tiers = [r for r in rows if r[1]]
            # 스타일이 생긴 뒤: 집·침대·그릇은 12가지(기존 4등급 + 스타일 8개; 햄스터 침대는 11), 나머지는 4등급. 별 1~4, 그림이 뜨고, 값은 별이 많을수록 같거나 비쌈
            old = [[x for x in r[1] if x[0].split('.')[-1].isdigit()] for r in tiers]
            okp = len(tiers) == (7 if sp == 'hamster' else 6) and all(len(r[1]) in (4, 11, 12) and all(x[3] for x in r[1]) and [x[2] for x in r[1]] == sorted(x[2] for x in r[1]) and all(1 <= x[2] <= 4 for x in r[1]) for r in tiers) \
                and all([x[2] for x in o] in ([1, 2, 3, 4], [2, 3, 4]) and x_inc(o) for o in old) and sum(1 for r in tiers if len(r[1]) >= 7) == (6 if sp == 'dog' else 3)      # stage 21: the dog's lamp · rug · toy box have 7 styles too
            ok(okp and all(r[1][0][0].startswith(PRE[sp] + '.') for r in tiers), f'{sp}: shop has its own kinds; the old 4 tiers are unchanged (ids, stars 1–4, rising prices) and house · bed · bowls also have the 8 newer styles; all pictures load', [(r[0], [x[1] for x in r[1]]) for r in tiers])
            await pg.screenshot(path=f'shots/fs_{sp}.png', full_page=True)
            # buy one (Basic house) through the button → coins down, ✓ in room
            b0 = await bal(pg); hid = f'{PRE[sp]}.house.1'
            await pg.click(f'.sh-tier[data-f="{hid}"] .buy'); await pg.wait_for_timeout(600)
            S = await state(pg)
            ok(await bal(pg) == b0 - 20 and S['home'][sp]['items'].get(hid, {}).get('slot') == 'backL' and await pg.locator(f'.sh-tier[data-f="{hid}"] .st-in').count() == 1, f'   buying Basic house: −20 coins, placed at once, card shows ✓', (b0, await bal(pg), S['home'][sp]['items'].get(hid)))
            # rooms: put each tier's full set in the room
            for t in (1, 4):
                S = await state(pg)
                S['home'][sp]['items'] = {f'{PRE[sp]}.{ln}.{t}': {'sp': sp, 'slot': SLOT[sp][i], 'at': 1} for i, ln in enumerate(LINES[sp])}
                await put(pg, S); await pg.reload(); await pg.wait_for_timeout(1200)
                await pg.click('#btnMe'); await pg.wait_for_timeout(2200)
                n = await pg.locator('.pr-furn .f-item.img, .pr-rug .f-item.img').count()
                ok(n == 6, f'   room with all 6 {["", "Basic", "", "", "Galaxy"][t]} items', n)
                await pg.locator('.pr-stage').screenshot(path=f'shots/fr_{sp}_{t}.png')
            ok(not errs and not [u for u in bad if 'furn' in u], '   no errors, no missing pictures', (errs[:2], bad[:3]))
            await ctx.close()
        await b.close()
def x_inc(cards):
    ps = [c[1] for c in cards]
    return all(p is not None for p in ps) and ps == sorted(ps) and len(set(ps)) == len(ps) and len(ps) in (3, 4)      # 햄스터 침대는 Basic이 없어 3개
if __name__ == "__main__": asyncio.run(main())
