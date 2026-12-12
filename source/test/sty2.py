"""Stage 15: the four new themes (Brick Pop · Cozy Cabin · Pure White · Jungle Haven) — filter, per-animal pictures, buy + place,
   wallpaper and floor as two separate slots, mixed themes, old purchases kept, feeding still works, nothing clipped, reload."""
import asyncio, json, sys, time
from playwright.async_api import async_playwright
from coins import adopt, bal, INIT
from match1 import ok
from furn1 import state, put
from toyutil import G
U = 'http://127.0.0.1:8766/'
NEW = [('brick_pop', 'Brick Pop'), ('cozy_cabin', 'Cozy Cabin'), ('pure_white', 'Pure White'), ('jungle_haven', 'Jungle Haven')]
OLD = ['all', 'basic', 'modern', 'gothic', 'baroque', 'dancheong', 'royal', 'princess', 'space']
LINES = { 'dog': ['house', 'bed', 'bowls'], 'cat': ['house', 'bed', 'bowls'], 'rabbit': ['house', 'bed', 'bowls'], 'hamster': ['house', 'bowl', 'bed'] }
PRE = { 'dog': 'dog', 'cat': 'cat', 'rabbit': 'rab', 'hamster': 'ham' }
URL = "replace(/.*8766\\/|url\\(\"|\"\\)/g, '')"
CARDS = """() => [...document.querySelectorAll('.sh-tier')].map(c => { const im = c.querySelector('image, img'), r = c.getBoundingClientRect(), q = im && im.getBoundingClientRect();
  return [c.dataset.f, im ? (im.getAttribute('href') || im.getAttribute('src')) : null, !!q && q.width > 20 && q.height > 15 && q.left >= r.left - 1 && q.right <= r.right + 1 && q.top >= r.top - 1 && q.bottom <= r.bottom + 1, r.left >= -1 && r.right <= innerWidth + 1]; })"""
DECO = f"""() => ({{ chip: (document.querySelector('.sty-chip[aria-pressed=true]') || {{ dataset: {{}} }}).dataset.k, rows: (document.querySelector('.sh-one') ? [['Wallpapers', 'wall-'], ['Floors', 'floor-']].map(([t, k]) => ({{ t, cs: [...document.querySelectorAll('.sh-one .sh-deco')].filter(c => c.dataset.d.startsWith(k)), none: '' }})) : [...document.querySelectorAll('.sh-line')].map(r => ({{ t: r.querySelector('h4').textContent, cs: [...r.querySelectorAll('.sh-deco')], none: r.querySelector('.sty-none') ? r.querySelector('.sty-none').textContent : '' }}))).map(r => [r.t,
  r.cs.map(c => {{ const p = c.querySelector('.dc-prev'), b = c.getBoundingClientRect(); return [c.dataset.d, p.style.backgroundImage.{URL}, p.classList.contains('tiled'), !!c.querySelector('.dc-buy'), !!c.querySelector('.dc-apply'), !!c.querySelector('.dc-eq'), b.left >= -1 && b.right <= innerWidth + 1]; }})]) }})"""
ROOM = f"""() => {{ const w = document.querySelector('.pr-wall'), f = document.querySelector('.pr-floorl'), cw = getComputedStyle(w), cf = getComputedStyle(f);
  const pics = [...document.querySelectorAll('.pr-room image, .pr-room img')].map(e => [e.getAttribute('href') || e.getAttribute('src') || '', e.getBoundingClientRect()]).filter(x => /furn3/.test(x[0]));
  return {{ wall: cw.backgroundImage.{URL}, floor: cf.backgroundImage.{URL}, wt: w.classList.contains('tiled'), ft: f.classList.contains('tiled'), wsz: cw.backgroundSize, fsz: cf.backgroundSize, frep: cf.backgroundRepeat,
    wr: [Math.round(w.getBoundingClientRect().width), Math.round(w.getBoundingClientRect().height)], pics: pics.map(x => x[0]), box: pics.map(x => [Math.round(x[1].width), Math.round(x[1].height), x[1].left >= -1 && x[1].right <= innerWidth + 1 && x[1].top >= 0 && x[1].bottom <= innerHeight + 1]),
    wide: document.documentElement.scrollWidth <= innerWidth }}; }}"""
async def shop(pg, tab):
    if await pg.evaluate("() => document.querySelector('#app').dataset.screen") != 'shop':
        if not (await pg.locator('.pr-nav [data-k="shop"]').count() and await pg.locator('.pr-nav [data-k="shop"]').is_visible()):
            await pg.click('#btnPet'); await pg.wait_for_timeout(1500)
            if await pg.locator('.pr-tut .ok').count() and await pg.locator('.pr-tut').is_visible(): await pg.click('.pr-tut .ok')
        await pg.click('.pr-nav [data-k="shop"]'); await pg.wait_for_timeout(800)
    await pg.click(f'.sh-tabs [data-k="{tab}"]'); await pg.wait_for_timeout(450)
async def chip(pg, k): await pg.click(f'.sty-chip[data-k="{k}"]'); await pg.wait_for_timeout(300)
async def feed(pg, kind):
    await pg.evaluate("() => { window.__feed = null; }"); g0 = await pg.evaluate(G)
    await pg.click(f'.pr-bar [data-k="{kind}"]', force=True); t0 = time.time(); ph = []
    while time.time() - t0 < 14:
        s = await pg.evaluate("() => { const f = window.__feed; return { p: f && f.phase, ok: f && f.ok }; }")
        if s['p'] and (not ph or ph[-1] != s['p']): ph.append(s['p'])
        if s['p'] == 'done' and time.time() - t0 > 1 and not await pg.evaluate("() => document.querySelector('.pr-bar').classList.contains('busy') || document.querySelectorAll('.pr-actp, .pr-actl').length > 0"): break
        await pg.wait_for_timeout(70)
    await pg.wait_for_timeout(500)
    end = await pg.evaluate("() => [getComputedStyle(document.querySelector('.rm-dog')).visibility, document.querySelectorAll('.pr-actp, .pr-actl').length, document.querySelector('.pr-bar').classList.contains('busy')]")
    return ph, g0, await pg.evaluate(G), end
async def one(b, sp, T, T2, W=390):
    ctx = await b.new_context(viewport={'width': W, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
    await ctx.add_init_script(INIT)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300])); bad = []; got = []
    pg.on('response', lambda r: (bad if r.status >= 400 else got).append(r.url.split('8766/')[-1]) if ('furn' in r.url or 'deco' in r.url) else None)
    await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2600); await adopt(pg, sp, 0, 'Bo')
    S = await state(pg); S['coins']['balance'] = 5000; pre = PRE[sp]
    # bought before this update: a Classic (★2) house placed, a Gothic bed in the box, the Princess wallpaper on the wall, the oak floor owned
    S['home'] = S.get('home') or {}; S['home'][sp] = {'items': {f'{pre}.house.2': {'sp': sp, 'slot': 'backL', 'at': 1}, f'{pre}.bed.gothic': {'sp': sp, 'slot': None, 'at': 2}}}
    S['deco'] = {'wall': 'wall-ribbon', 'floor': 'floor-default', 'owned': {'wall-ribbon': 1, 'floor-oak': 2}}
    S['dog']['start'] = (await pg.evaluate("() => new Date().getHours()")) % 24; S['clock'] = {'start': S['dog']['start']}
    await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600); await pg.evaluate("() => { window.__skipExitSave = false; }")
    await shop(pg, 'furniture')
    chips = await pg.evaluate("() => [...document.querySelectorAll('.sty-chip')].map(b => [b.dataset.k, b.textContent.trim()])")
    bar = await pg.evaluate("() => { const b = document.querySelector('.sty-bar'), r = b.getBoundingClientRect(); return [document.querySelectorAll('.sty-bar').length, r.height < 60, document.documentElement.scrollWidth <= innerWidth]; }")
    ok([c[0] for c in chips] == OLD + [k for k, _ in NEW] and [c[1] for c in chips][-4:] == [n for _, n in NEW] and bar == [1, True, True],
       f'{sp} 1. the style filter has the four new names after the eight old ones (one chip row, page does not scroll sideways)', (chips[-4:], bar))
    # each new style → this animal's house · bed · bowls only, cut pictures, inside their cards
    per = {}
    for k, _ in NEW:
        await chip(pg, k); per[k] = await pg.evaluate(CARDS)
    want = {k: sorted((f'{pre}.{ln}.{k}', f'furn3/{sp}/{"bowls" if ln == "bowl" else ln}-{k}.webp') for ln in LINES[sp] + (['lamp', 'rug', 'toybox'] if sp == 'dog' else [])) for k, _ in NEW}      # stage 21: + the dog's lamp · rug · toy box
    ok(all(sorted((c[0], c[1]) for c in per[k]) == want[k] for k, _ in NEW), f'{sp} 2. each new style shows exactly this animal\'s house · bed · bowls, each with its own cut picture (house↔bed↔bowls not mixed up)', {k: [c[0] for c in v] for k, v in per.items()})
    ok(all(c[2] and c[3] for v in per.values() for c in v), f'{sp}    the 12 pictures are real images drawn inside their cards, cards inside the screen', [c for v in per.values() for c in v if not (c[2] and c[3])][:3])
    S1 = await state(pg)
    ok(S1['coins']['balance'] == 5000 and len(S1['home'][sp]['items']) == 2 and S1['deco']['wall'] == 'wall-ribbon', f'{sp}    changing the filter bought and placed nothing', (S1['coins']['balance'], len(S1['home'][sp]['items'])))
    await chip(pg, 'all'); allc = await pg.evaluate(CARDS); ids = [c[0] for c in allc]
    ok(all(f'{pre}.{ln}.{k}' in ids for k, _ in NEW for ln in LINES[sp]) and f'{pre}.house.2' in ids and len(ids) == len(set(ids)) and all(i.split('.')[0] == pre for i in ids), f'{sp}    All shows the new items together with the old ones ({len(ids)} items, each once, only this animal)', len(ids))
    # buy the three pieces of theme T
    await chip(pg, T); prices = []
    for ln in LINES[sp]:
        b0 = await bal(pg); await pg.click(f'.sh-tier[data-f="{pre}.{ln}.{T}"] .buy'); await pg.wait_for_timeout(1100); prices.append(b0 - await bal(pg))
    S2 = await state(pg); items = S2['home'][sp]['items']
    ok(all(f'{pre}.{ln}.{T}' in items for ln in LINES[sp]) and all(p > 0 for p in prices) and S2['coins']['balance'] == 5000 - sum(prices) and f'{pre}.house.2' in items and f'{pre}.bed.gothic' in items,
       f'{sp} 3. bought the {T} house · bed · bowls ({prices} coins); the furniture bought earlier is still owned', {k: v.get('slot') for k, v in items.items()})
    again = await pg.evaluate("(ids) => ids.map(i => !!document.querySelector(`.sh-tier[data-f=\"${i}\"] .buy`))", [f'{pre}.{ln}.{T}' for ln in LINES[sp]])
    ok(again == [False, False, False], f'{sp}    owned furniture has no Buy button any more (permanent, not a consumable)', again)
    await pg.screenshot(path=f'shots/sty2_{sp}_shop.png')
    # Decor: same style still chosen; wallpaper and floor are two separate products
    await shop(pg, 'decor'); dc = await pg.evaluate(DECO)
    ok(dc['chip'] == T and len(dc['rows']) == 2 and [x[:3] for x in dc['rows'][0][1]] == [[f'wall-{T}', f'deco2/wall-{T}-{sp}.webp', True]] and [x[:3] for x in dc['rows'][1][1]] == [[f'floor-{T}', f'deco2/floor-{T}-{sp}.webp', True]] and all(x[3] and x[6] for r in dc['rows'] for x in r[1]),
       f'{sp} 4. Decor keeps the chosen style ({T}): one wallpaper and one floor of it, each with this animal\'s picture and its own Buy button', dc['rows'])
    b0 = await bal(pg); await pg.click(f'.sh-deco[data-d="wall-{T}"] .dc-buy'); await pg.wait_for_timeout(1100); S3 = await state(pg)
    ok(b0 - await bal(pg) > 0 and S3['deco']['wall'] == f'wall-{T}' and S3['deco']['floor'] == 'floor-default' and f'floor-{T}' not in S3['deco']['owned'], f'{sp} 5. buying the {T} wallpaper changed the wall only — the floor stays as it was and the {T} floor is not bought with it', S3['deco'])
    await pg.screenshot(path=f'shots/sty2_{sp}_decor.png')
    b0 = await bal(pg); await pg.click(f'.sh-deco[data-d="floor-{T}"] .dc-buy'); await pg.wait_for_timeout(1100); S4 = await state(pg)
    ok(b0 - await bal(pg) > 0 and S4['deco']['wall'] == f'wall-{T}' and S4['deco']['floor'] == f'floor-{T}', f'{sp}    buying the {T} floor changed the floor only', S4['deco'])
    # mixed themes: another theme's wallpaper over this floor and this furniture
    await chip(pg, T2); await pg.click(f'.sh-deco[data-d="wall-{T2}"] .dc-buy'); await pg.wait_for_timeout(1100); S5 = await state(pg)
    ok(S5['deco']['wall'] == f'wall-{T2}' and S5['deco']['floor'] == f'floor-{T}' and S5['home'][sp]['items'] == S4['home'][sp]['items'] and f'floor-{T2}' not in S5['deco']['owned'], f'{sp} 6. mixed: {T2} wallpaper + {T} floor + {T} furniture — nothing else was bought or swapped', S5['deco'])
    await chip(pg, 'all'); da = await pg.evaluate(DECO); flat = {x[0]: x for r in da['rows'] for x in r[1]}
    ok(flat['wall-ribbon'][4] and flat['floor-oak'][4] and flat[f'wall-{T}'][4] and flat[f'wall-{T2}'][5] and flat[f'floor-{T}'][5] and all(f'{kind}-{k}' in flat for k, _ in NEW for kind in ('wall', 'floor')) and all(x[6] for x in flat.values()),
       f'{sp}    All: every wallpaper and floor ({len(flat)}); the ones bought before (Princess wallpaper, oak floor) are still owned → Apply, no Buy', [k for k, x in flat.items() if x[4] or x[5]])
    # the room
    await pg.click('#btnPet'); await pg.wait_for_timeout(2400); rm = await pg.evaluate(ROOM); await pg.screenshot(path=f'shots/sty2_{sp}_room.png')
    placed = [k for k, v in S5['home'][sp]['items'].items() if v.get('slot')]
    wantp = {f'furn3/{sp}/{"bowls" if ln == "bowl" else ln}-{T}.webp' for ln in LINES[sp] if f'{pre}.{ln}.{T}' in placed}
    ok(rm['wall'] == f'deco2/wall-{T2}-{sp}.webp' and rm['floor'] == f'deco2/floor-{T}-{sp}.webp' and rm['wt'] and rm['ft'] and rm['wsz'] == 'auto 100%' and 'px' in rm['fsz'] and rm['frep'] == 'repeat' and rm['wide'],
       f'{sp} 7. the room: {T2} wallpaper covers the whole wall area ({rm["wr"][0]}×{rm["wr"][1]}, full height), {T} floor is laid as repeating tiles over the whole floor — not a small square picture', (rm['wall'], rm['floor'], rm['wsz'], rm['fsz']))
    ok(len(wantp) >= 2 and wantp <= set(rm['pics']) and all(x[0] > 20 and x[1] > 15 and x[2] for x in rm['box']) and not any('/' + o + '/' in p_ for p_ in rm['pics'] for o in LINES if o != sp),
       f'{sp}    the placed {T} pieces are drawn in the room from the same pictures, fully inside the screen; no other animal\'s furniture', (sorted(wantp), rm['box']))
    # feeding and drinking with the new furniture in place
    ph, g0, g1, end = await feed(pg, 'food'); ok(ph[-1:] == ['done'] and 'eat' in ph and g1[0] == 100 and end == ['visible', 0, False], f'{sp} 8. feeding still runs to the end with the new furniture placed (Food {g0[0]} → {g1[0]})', (ph, end))
    ph, g0, g1, end = await feed(pg, 'water'); ok(ph[-1:] == ['done'] and g1[1] == 100 and end == ['visible', 0, False], f'{sp}    drinking too (Water {g0[1]} → {g1[1]})', (ph, end))
    # floor swapped alone, wallpaper swapped alone (things owned before)
    await shop(pg, 'decor'); await chip(pg, 'all')
    await pg.click('.sh-deco[data-d="floor-oak"] .dc-apply'); await pg.wait_for_timeout(700); S6 = await state(pg)
    await pg.click('.sh-deco[data-d="wall-ribbon"] .dc-apply'); await pg.wait_for_timeout(700); S7 = await state(pg)
    ok((S6['deco']['wall'], S6['deco']['floor']) == (f'wall-{T2}', 'floor-oak') and (S7['deco']['wall'], S7['deco']['floor']) == ('wall-ribbon', 'floor-oak') and S7['coins']['balance'] == S5['coins']['balance'],
       f'{sp} 9. applying an old floor changes only the floor, an old wallpaper only the wall; no coins taken', (S6['deco']['wall'], S6['deco']['floor'], S7['deco']['wall'], S7['deco']['floor']))
    await pg.click(f'.sh-deco[data-d="wall-{T}"] .dc-apply'); await pg.wait_for_timeout(600); await pg.click(f'.sh-deco[data-d="floor-{T}"] .dc-apply'); await pg.wait_for_timeout(900)
    # reload
    await pg.reload(); await pg.wait_for_timeout(2800); S8 = await state(pg)
    await pg.click('#btnPet'); await pg.wait_for_timeout(2400)
    if await pg.locator('.pr-tut .ok').count() and await pg.locator('.pr-tut').is_visible(): await pg.click('.pr-tut .ok')
    r2 = await pg.evaluate(ROOM); await pg.screenshot(path=f'shots/sty2_{sp}_reload.png')
    ok(S8['deco']['wall'] == f'wall-{T}' and S8['deco']['floor'] == f'floor-{T}' and set(S8['deco']['owned']) >= {'wall-ribbon', 'floor-oak', f'wall-{T}', f'floor-{T}', f'wall-{T2}'} and S8['home'][sp]['items'].keys() == S5['home'][sp]['items'].keys()
       and r2['wall'] == f'deco2/wall-{T}-{sp}.webp' and r2['floor'] == f'deco2/floor-{T}-{sp}.webp' and wantp <= set(r2['pics']),
       f'{sp} 10. after a reload: purchases, the {T} wallpaper + floor and the placed furniture are all still there', (S8['deco']['wall'], S8['deco']['floor'], len(S8['home'][sp]['items'])))
    need = {f'deco2/wall-{T}-{sp}.webp', f'deco2/floor-{T}-{sp}.webp', f'deco2/wall-{T2}-{sp}.webp'} | {f'furn3/{sp}/{"bowls" if ln == "bowl" else ln}-{k}.webp' for k, _ in NEW for ln in LINES[sp]}
    ok(not bad and not errs and need <= set(got), f'{sp}    every picture loaded ({len(set(got))} furniture / wall / floor files), no page errors', (bad[:3], errs[:2], sorted(need - set(got))[:3]))
    await ctx.close()
async def main():
    plan = [('dog', 'brick_pop', 'cozy_cabin'), ('cat', 'cozy_cabin', 'jungle_haven'), ('rabbit', 'pure_white', 'brick_pop'), ('hamster', 'jungle_haven', 'pure_white')]
    want = sys.argv[1:]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for sp, t, t2 in plan:
            if not want or sp in want: await one(b, sp, t, t2)
        await b.close()
asyncio.run(main())
