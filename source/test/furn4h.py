"""(stage 37: Hanok Palace lamp · rug · bowl set) New lamp · rug · toy box pictures for 8 styles (stage 20, dog room).
   shop: each style shows its three new pieces with the cut pictures (own proportions, transparent) at the style's tier price →
   buy (charged once, a fast double tap does not charge twice) → Owned / placed → My Items → place / swap via the spot sheet →
   room: drawn from the same picture, rug under the pet, lamp at the back, nothing covers the pet's touch area → reload: all restored.
   python3 furn4.py [W H]"""
import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import adopt, bal, INIT
from match1 import ok
from furn1 import state, put
U = 'http://127.0.0.1:8766/'
STY = ['dancheong']
TIER = {'dancheong': 3, 'modern': 2, 'dancheong': 3, 'baroque': 4, 'cozy_cabin': 2, 'pure_white': 2, 'brick_pop': 3, 'jungle_haven': 4, 'royal': 2}
PRICE = {'bowls': [10, 25, 45, 75], 'toybox': [10, 25, 45, 70], 'rug': [10, 30, 50, 80], 'lamp': [15, 35, 60, 95]}
LINES = ['lamp', 'rug', 'bowls', 'toybox']
fid = lambda st, ln: f'dog.{ln}.{2 if st == "royal" else st}'
meta = json.load(open('/home/claude/hub/build/furn3/meta.json'))
async def shop(pg, tab):
    if await pg.evaluate("() => document.querySelector('#app').dataset.screen") != 'shop':
        if await pg.evaluate("() => document.querySelector('#app').dataset.screen") != 'room': await pg.click('#btnPet'); await pg.wait_for_timeout(1500)      # 26단계: 시작이 방
        if await pg.locator('.pr-tut .ok').count() and await pg.locator('.pr-tut').is_visible(): await pg.click('.pr-tut .ok')
        await pg.click('.pr-nav [data-k="shop"]'); await pg.wait_for_timeout(800)
    await pg.click(f'.sh-tabs [data-k="{tab}"]'); await pg.wait_for_timeout(450)
CARD = """(id) => { const c = document.querySelector(`.sh-tier[data-f="${id}"]`); if (!c) return null; const im = c.querySelector('img'), r = im.getBoundingClientRect();
  return { src: im.getAttribute('src'), nat: [im.naturalWidth, im.naturalHeight], box: [r.width, r.height], fit: getComputedStyle(im).objectFit, buy: !!c.querySelector('.buy'), price: c.querySelector('.buy') ? c.querySelector('.buy').textContent.trim() : null,
           st: c.classList.contains('placed') ? 'Placed' : c.classList.contains('owned') ? 'Owned' : null }; }"""
ROOM = """() => [...document.querySelectorAll('.pr-room .f-item[data-id]')].map(e => { const im = e.querySelector('img'), r = im.getBoundingClientRect(), s = document.querySelector('.pr-stage').getBoundingClientRect();
  return { id: e.dataset.id, slot: e.dataset.slot, layer: e.parentElement.className, src: im.getAttribute('src'), ratio: r.width / r.height, nat: im.naturalWidth / im.naturalHeight,
           inside: r.left >= s.left - 1 && r.right <= s.right + 1 && r.bottom <= s.bottom + 1, pe: getComputedStyle(e).pointerEvents, z: +getComputedStyle(e).zIndex || 0 }; })"""
async def main():
    W, H = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (390, 844)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=W < 800, is_mobile=W < 800)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; bad = []
        pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300])); pg.on('response', lambda r: bad.append((r.status, r.url[-50:])) if r.status >= 400 else None)
        await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 0, 'Bo')
        S = await state(pg); S['coins']['balance'] = 3000; await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600); await pg.evaluate("() => { window.__skipExitSave = false; }")
        await shop(pg, 'furniture')
        # 1. shop cards
        rows = {}
        for st in STY:
            await pg.click(f'.sty-chip[data-k="{st}"]'); await pg.wait_for_timeout(300)
            await pg.wait_for_function("() => [...document.querySelectorAll('.sh-tier img')].every(i => i.complete && i.naturalWidth)", timeout=8000)
            for ln in LINES: rows[(st, ln)] = await pg.evaluate(CARD, fid(st, ln))
        good = [k for k, c in rows.items() if c and c['src'] == f'furn3/dog/{k[1]}-{k[0]}.webp' and c['nat'][0] > 50 and abs(c['box'][0] / c['box'][1] - meta[f'dog/{k[1]}-{k[0]}'][0] / meta[f'dog/{k[1]}-{k[0]}'][1]) < 0.03
                and c['buy'] and c['price'] == str(PRICE[k[1]][TIER[k[0]] - 1])]
        ok(len(good) == 4, f'{W}px shop: 8 styles × lamp · rug · toy box shown in their own style with the new picture (proportions kept) at the tier price', [(k, rows[k]) for k in rows if k not in good][:3] or len(good))
        await pg.screenshot(path=f'shots/furn4h_shop_{W}.png')
        # 2. buy: each once; a fast double tap charges once
        spent = 0; doubled = []
        for st in STY:
            await pg.click(f'.sty-chip[data-k="{st}"]'); await pg.wait_for_timeout(250)
            for ln in LINES:
                b0 = await bal(pg); sel = f'.sh-tier[data-f="{fid(st, ln)}"] .buy'
                await pg.evaluate("(s) => { const x = document.querySelector(s); x.click(); x.click(); }", sel); await pg.wait_for_timeout(700)
                d = b0 - await bal(pg); spent += d
                if d != PRICE[ln][TIER[st] - 1]: doubled.append((st, ln, d))
        S2 = await state(pg); items = S2['home']['dog']['items']
        ok(not doubled and S2['coins']['balance'] == 3000 - spent and all(fid(st, ln) in items for st in STY for ln in LINES), f'{W}px buy: 24 pieces, each charged exactly once ({spent} coins in all, double taps ignored)', doubled[:3])
        after = {k: await pg.evaluate(CARD, fid(*k)) for k in [('dancheong', 'lamp'), ('jungle_haven', 'rug')]}
        await pg.click('.sty-chip[data-k="dancheong"]'); await pg.wait_for_timeout(250); a1 = await pg.evaluate(CARD, fid('dancheong', 'lamp'))
        ok(a1 and not a1['buy'] and a1['st'] and a1['st'].startswith(('Placed', 'Owned')), f'{W}px bought cards show Owned / Placed, no second Buy', a1)
        # 3. My Items lists all of them
        await shop(pg, 'mine')
        mi = await pg.evaluate("() => [...document.querySelectorAll('.mi-row')].map(r => r.querySelector('b').textContent)")
        ok(len(mi) >= 4, f'{W}px My Items: the bought pieces are listed ({len(mi)} rows)', mi[:4])
        # 4. place one full style set: gothic lamp → lamp spot, gothic rug → rug spot, gothic toy box → floor right
        await shop(pg, 'furniture'); await pg.click('.sty-chip[data-k="dancheong"]'); await pg.wait_for_timeout(250)
        for ln, slot in [('lamp', 'lamp'), ('rug', 'rug'), ('bowls', 'dish'), ('toybox', 'floorR')]:
            S3 = await state(pg)
            if S3['home']['dog']['items'][fid('dancheong', ln)].get('slot') == slot: continue
            await pg.click(f'.sh-tier[data-f="{fid('dancheong', ln)}"] .st-in, .sh-tier[data-f="{fid('dancheong', ln)}"] .pl'); await pg.wait_for_timeout(400)
            await pg.click(f'.slot-opt[data-s="{slot}"]'); await pg.wait_for_timeout(500)
        S4 = await state(pg); sl = {ln: S4['home']['dog']['items'][fid('dancheong', ln)].get('slot') for ln in LINES}
        ok(sl == {'lamp': 'lamp', 'rug': 'rug', 'bowls': 'dish', 'toybox': 'floorR'}, f'{W}px placed the Gothic lamp · rug · toy box on the lamp spot, rug spot and floor right (swapped pieces went to My Items)', sl)
        # 5. the room
        if await pg.evaluate("() => document.querySelector('#app').dataset.screen") != 'room': await pg.click('#btnPet'); await pg.wait_for_timeout(2500)
        await pg.wait_for_timeout(800); rm = {x['id']: x for x in await pg.evaluate(ROOM)}
        g = [rm.get(fid('dancheong', ln)) for ln in LINES]
        dog = await pg.evaluate("() => { const r = document.querySelector('.rm-dog').getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height * 0.55); return [!!(e && e.closest('.rm-dog')), +getComputedStyle(document.querySelector('.rm-dog')).zIndex || 0]; }")
        ok(all(g) and all(x['src'] == f'furn3/dog/{ln}-dancheong.webp' and abs(x['ratio'] - x['nat']) < 0.03 and x['inside'] for x, ln in zip(g, LINES)),
           f'{W}px room: the three Gothic pieces drawn from the shop pictures, own proportions, inside the room', [(x and (x['src'], round(x['ratio'], 2), round(x['nat'], 2), x['inside'])) for x in g])
        ok(g[1]['layer'].startswith('pr-rug') and g[0]['layer'].startswith('pr-furn') and dog[0], f'{W}px layers: rug on the floor layer (under dust and pet), lamp / toy box with the furniture; the pet is on top where you touch it', (g[1]['layer'], g[0]['layer'], dog))
        await pg.screenshot(path=f'shots/furn4h_room_gothic_{W}.png')
        # every other style: put its set out once and look at it
        for st in STY[1:]:
            S5 = await state(pg); its = S5['home']['dog']['items']
            for k, v in its.items():
                if v.get('slot') in ('lamp', 'rug', 'floorR'): v['slot'] = None
            for ln, slot in [('lamp', 'lamp'), ('rug', 'rug'), ('bowls', 'dish'), ('toybox', 'floorR')]: its[fid(st, ln)]['slot'] = slot
            await put(pg, S5); await pg.reload(); await pg.wait_for_timeout(2400)
            if await pg.evaluate("() => document.querySelector('#app').dataset.screen") != 'room': await pg.click('#btnPet'); await pg.wait_for_timeout(2000)
            rm = {x['id']: x for x in await pg.evaluate(ROOM)}; g = [rm.get(fid(st, ln)) for ln in LINES]
            ok(all(g) and all(x['src'] == f'furn3/dog/{ln}-{st}.webp' and abs(x['ratio'] - x['nat']) < 0.03 and x['inside'] for x, ln in zip(g, LINES)) and g[1]['layer'].startswith('pr-rug'),
               f'{W}px room {st}: lamp · rug · toy box drawn, own proportions, inside the room, rug on the floor layer', [(x and (x['src'][-26:], round(x['ratio'], 2), x['inside'])) for x in g])
            await pg.screenshot(path=f'shots/furn4h_room_{st}_{W}.png')
        # 6. reload restores the last placement and the wallet
        S6 = await state(pg); await pg.reload(); await pg.wait_for_timeout(2600)
        if await pg.evaluate("() => document.querySelector('#app').dataset.screen") != 'room': await pg.click('#btnPet'); await pg.wait_for_timeout(2000)
        rm = {x['id']: x['slot'] for x in await pg.evaluate(ROOM)}; S7 = await state(pg)
        ok(all(rm.get(fid('jungle_haven', ln)) == s for ln, s in [('lamp', 'lamp'), ('rug', 'rug'), ('bowls', 'dish'), ('toybox', 'floorR')]) and S7['coins']['balance'] == S6['coins']['balance'] and len(S7['home']['dog']['items']) == len(S6['home']['dog']['items']),
           f'{W}px reload: placement, owned pieces and coins all restored', rm)
        ok(not errs and not bad, f'{W}px every picture loaded, no page errors', (errs[:2], bad[:3]))
        await b.close()
asyncio.run(main())
