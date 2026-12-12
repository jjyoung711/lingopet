"""Furniture / Decor styles: 8 styles + All, filter per animal, new pictures from the 7 sheets in the shop and in the room, old purchases kept."""
import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import adopt, bal, INIT
from match1 import ok
from furn1 import state, put
U = 'http://127.0.0.1:8766/'
STYLES = ['all', 'basic', 'modern', 'gothic', 'baroque', 'dancheong', 'royal', 'princess', 'space']
NEW4 = ['brick_pop', 'cozy_cabin', 'pure_white', 'jungle_haven']      # stage 15 (checked in sty2.py)
LINES = { 'dog': ['house', 'bed', 'bowls'], 'cat': ['house', 'bed', 'bowls'], 'rabbit': ['house', 'bed', 'bowls'], 'hamster': ['house', 'bowl', 'bed'] }
PRE = { 'dog': 'dog', 'cat': 'cat', 'rabbit': 'rab', 'hamster': 'ham' }
CARDS = "() => [...document.querySelectorAll('.sh-tier')].map(c => [c.dataset.f, (c.querySelector('image, img') || {}).getAttribute ? (c.querySelector('image, img').getAttribute('href') || c.querySelector('image, img').getAttribute('src')) : null, c.querySelectorAll('.stars i').length, c.classList.contains('owned'), c.classList.contains('placed')])"
async def shop(pg, tab):
    if await pg.evaluate("() => document.querySelector('#app').dataset.screen") != 'shop':
        await pg.click('#btnPet'); await pg.wait_for_timeout(1500)
        if await pg.locator('.pr-tut .ok').count() and await pg.locator('.pr-tut').is_visible(): await pg.click('.pr-tut .ok')
        await pg.click('.pr-nav [data-k="shop"]'); await pg.wait_for_timeout(800)
    await pg.click(f'.sh-tabs [data-k="{tab}"]'); await pg.wait_for_timeout(450)
async def one(b, sp, style):
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
    await ctx.add_init_script(INIT)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300])); bad = []; pg.on('response', lambda r: bad.append((r.status, r.url.split('8766/')[-1])) if r.status >= 400 and ('furn' in r.url or 'deco' in r.url) else None)
    await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2600); await adopt(pg, sp, 0, 'Bo')
    S = await state(pg); S['coins']['balance'] = 1000; pre = PRE[sp]
    # things bought before this update: a Classic (★2) house placed, a Lovely (★3) bed/… stored, two wallpapers
    old_line = 'bed' if sp != 'hamster' else 'wheel'
    S['home'] = S.get('home') or {}; S['home'][sp] = S['home'].get(sp) or {'items': {}}
    S['home'][sp]['items'][f'{pre}.house.2'] = {'sp': sp, 'slot': 'backL', 'at': 1}; S['home'][sp]['items'][f'{pre}.{old_line}.3'] = {'sp': sp, 'slot': None, 'at': 2}
    S['deco'] = {'wall': 'wall-ribbon', 'floor': 'floor-default', 'owned': {'wall-ribbon': 1, 'wall-moon': 2}}
    await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600); await pg.evaluate("() => { window.__skipExitSave = false; }")
    await shop(pg, 'furniture')
    chips = await pg.evaluate("() => [...document.querySelectorAll('.sty-chip')].map(b => [b.dataset.k, b.textContent, b.getAttribute('aria-pressed')])")
    bar = await pg.evaluate("() => { const b = document.querySelector('.sty-bar'), r = b.getBoundingClientRect(); return [r.height < 60, b.scrollWidth > b.clientWidth, document.documentElement.scrollWidth <= innerWidth]; }")
    ok([c[0] for c in chips] == STYLES + NEW4 and [c[1] for c in chips][:9] == ['All', 'Basic', 'Modern City', 'Gothic', 'Baroque', 'Dancheong Palace', 'Classic Royal', 'Princess', 'Space'] and [c[2] for c in chips][0] == 'true' and bar == [True, True, True],
       f'{sp} 1. Furniture has one row of style chips (All + 8 styles + the 4 newer ones, All chosen first); on a phone it scrolls sideways, the page does not', (bar, [c[1] for c in chips][:3]))
    allc = await pg.evaluate(CARDS); ids = [c[0] for c in allc]
    ok(len(ids) == len(set(ids)) and not any(i.endswith(('.royal', '.princess', '.space')) for i in ids) and all(not i.startswith(tuple(p + '.' for p in PRE.values() if p != pre)) for i in ids),
       f'{sp}    All: {len(ids)} items, every id once (the old Classic Royal / Princess / Space items were not made a second time), only this animal\'s furniture', len(ids))
    own = {c[0]: (c[3], c[4]) for c in allc}
    ok(own[f'{pre}.house.2'] == (True, True) and own[f'{pre}.{old_line}.3'] == (True, False) and await bal(pg) == 1000, f'{sp}    bought before: {pre}.house.2 is still owned and placed, {pre}.{old_line}.3 still owned — no need to buy again', (own[f'{pre}.house.2'], own[f'{pre}.{old_line}.3']))
    per = {}; pics = {}
    for st in STYLES[1:]:
        await pg.click(f'.sty-chip[data-k="{st}"]'); await pg.wait_for_timeout(260)
        cs = await pg.evaluate(CARDS); per[st] = sorted(c[0].split('.')[1] for c in cs); pics[st] = {c[0]: c[1] for c in cs}
    S1 = await state(pg)
    EXTRA = lambda st: ['lamp', 'rug', 'toybox'] if sp == 'dog' and st in ('modern', 'gothic', 'baroque') else []      # stage 21: the dog's lamp · rug · toy box of these styles
    sheet_ok = all(sorted(set(per[st]) & set(LINES[sp])) == sorted(LINES[sp]) for st in STYLES[2:]) and all(per[st] == sorted(LINES[sp] + EXTRA(st)) for st in ('modern', 'gothic', 'baroque', 'dancheong'))
    ok(sheet_ok and len(per['basic']) == 6, f'{sp} 2. each style shows only its own items: the 4 new styles = house · bed · bowls; Classic Royal / Princess / Space keep their other items too; Basic = the 6 basic items', {k: len(v) for k, v in per.items()})
    src_ok = all(pics[st][f'{pre}.{ln}.{st if st in ("modern", "gothic", "baroque", "dancheong") else {"royal": 2, "princess": 3, "space": 4}[st]}'] == f'furn3/{sp}/{"bowls" if ln == "bowl" else ln}-{st}.webp' for st in STYLES[2:] for ln in LINES[sp])
    ok(src_ok, f'{sp}    house · bed · bowls of the 7 sheet styles use the pictures cut from the sheets (this animal\'s row)', pics['gothic'])
    ok(S1['coins']['balance'] == 1000 and len(S1['home'][sp]['items']) == 2, f'{sp}    choosing styles alone buys and places nothing', (S1['coins']['balance'], len(S1['home'][sp]['items'])))
    # buy the three pieces of one new style
    await pg.click(f'.sty-chip[data-k="{style}"]'); await pg.wait_for_timeout(300); prices = []
    for ln in LINES[sp]:
        b0 = await bal(pg); await pg.click(f'.sh-tier[data-f="{pre}.{ln}.{style}"] .buy'); await pg.wait_for_timeout(1100); prices.append(b0 - await bal(pg))
    S2 = await state(pg); items = S2['home'][sp]['items']
    ok(all(f'{pre}.{ln}.{style}' in items for ln in LINES[sp]) and all(p > 0 for p in prices) and S2['coins']['balance'] == 1000 - sum(prices), f'{sp} 3. bought the {style} house · bed · bowls with coins ({prices}), each once', {k: v.get('slot') for k, v in items.items()})
    await pg.screenshot(path=f'shots/sty1_{sp}_shop.png')
    # same style stays chosen in Decor; wallpaper for this animal
    await shop(pg, 'decor')
    dc = await pg.evaluate("() => ({ chip: document.querySelector('.sty-chip[aria-pressed=true]').dataset.k, rows: (document.querySelector('.sh-one') ? [['Wallpapers', 'wall-'], ['Floors', 'floor-']].map(([t, k]) => ({ t, cs: [...document.querySelectorAll('.sh-one .sh-deco')].filter(c => c.dataset.d.startsWith(k)), none: '' })) : [...document.querySelectorAll('.sh-line')].map(r => ({ t: r.querySelector('h4').textContent, cs: [...r.querySelectorAll('.sh-deco')], none: r.querySelector('.sty-none') ? r.querySelector('.sty-none').textContent : '' }))).map(r => [r.t, r.cs.map(c => [c.dataset.d, c.querySelector('.dc-prev').style.backgroundImage.replace(/.*8766\\/|url\\(\"|\"\\)/g, '')]), r.none]) })")
    ok(dc['chip'] == style and dc['rows'][0][1] == [[f'wall-{style}', f'deco2/wall-{style}-{sp}.webp']] and dc['rows'][1][1] == [] and len(dc['rows']) == 2,      # (stage 24: one style → one grid; no floor of it → simply no floor card)
      
       f'{sp} 4. Decor keeps the chosen style ({style}): its wallpaper for this animal; no floor of that style → no floor card, nothing from another style', dc['rows'])
    b0 = await bal(pg); await pg.click(f'.sh-deco[data-d="wall-{style}"] .dc-buy'); await pg.wait_for_timeout(1100)
    await pg.click('.sty-chip[data-k="princess"]'); await pg.wait_for_timeout(300)
    pr = await pg.evaluate("() => [...document.querySelectorAll('.sh-deco')].map(c => [c.dataset.d, c.querySelector('.dc-prev').style.backgroundImage.replace(/.*8766\\/|url\\(\"|\"\\)/g, ''), !!c.querySelector('.dc-buy'), !!c.querySelector('.dc-apply, .dc-eq')])")
    rib = next(x for x in pr if x[0] == 'wall-ribbon')
    ok(b0 - await bal(pg) == 200 and rib[1] == f'deco2/wall-princess-{sp}.webp' and not rib[2] and rib[3], f'{sp}    wallpaper bought (200); the Princess wallpaper owned before (wall-ribbon) is still owned (Apply, no Buy) and now shows the sheet picture', rib)
    await pg.click('.sh-tabs [data-k="furniture"]'); await pg.wait_for_timeout(350)
    keep = await pg.evaluate("() => document.querySelector('.sty-chip[aria-pressed=true]').dataset.k"); ok(keep == 'princess', f'{sp}    back in Furniture the same style is still chosen', keep)
    # the room
    await pg.click('#btnPet'); await pg.wait_for_timeout(2300)
    rm = await pg.evaluate("""() => ({ wall: getComputedStyle(document.querySelector('.pr-wall')).backgroundImage.replace(/.*8766\\/|url\\(\"|\"\\)/g, ''), pics: [...document.querySelectorAll('.pr-room image, .pr-room img')].map(e => e.getAttribute('href') || e.getAttribute('src')).filter(x => x && /furn/.test(x)),
      box: [...document.querySelectorAll('.pr-room image, .pr-room img')].filter(e => /furn3/.test(e.getAttribute('href') || e.getAttribute('src') || '')).map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), r.left >= -1 && r.right <= innerWidth + 1]; }) })""")
    await pg.screenshot(path=f'shots/sty1_{sp}_room.png')
    placed = [k for k, v in (await state(pg))['home'][sp]['items'].items() if v.get('slot')]
    want = {f'furn3/{sp}/{"bowls" if ln == "bowl" else ln}-{style}.webp' for ln in LINES[sp] if f'{pre}.{ln}.{style}' in placed}
    ok(rm['wall'] == f'deco2/wall-{style}-{sp}.webp' and want and want <= set(rm['pics']) and all(x[0] > 20 and x[1] > 15 and x[2] for x in rm['box']) and not any('/' + o + '/' in p_ for p_ in rm['pics'] for o in LINES if o != sp),
       f'{sp} 5. the room: the {style} wallpaper for this animal on the wall and the placed {style} pieces drawn from the same pictures as in the shop (inside the screen, no other animal\'s furniture)', (rm['wall'], sorted(want), rm['box']))
    ok(not bad and not errs, f'{sp}    every picture loaded, no page errors', (bad[:3], errs[:2]))
    await ctx.close()
async def main():
    plan = [('dog', 'gothic'), ('cat', 'baroque'), ('rabbit', 'dancheong'), ('hamster', 'modern')]
    want = sys.argv[1:]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for sp, st in plan:
            if not want or sp in want: await one(b, sp, st)
        await b.close()
asyncio.run(main())
