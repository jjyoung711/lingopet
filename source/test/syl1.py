"""Syllable Game: real drag and drop. Click alone does nothing; outside / filled box / cancel → back, no penalty;
   wrong syllables shake and go back (−1 once per word); +1 when the word is right; duplicate syllables are separate tiles."""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, bal, INIT
from match1 import ok
U = 'http://127.0.0.1:8766/index.html'
T = "() => [...document.querySelectorAll('.sd-tile')].map(t => { const r = t.getBoundingClientRect(); return { id: +t.dataset.id, ch: t.dataset.ch, slot: t.classList.contains('in-slot'), ok: t.classList.contains('ok'), x: r.left + r.width / 2, y: r.top + r.height / 2 }; })"
SL = "() => [...document.querySelectorAll('.sy-slot')].map(s => { const r = s.getBoundingClientRect(); return { k: +s.dataset.k, x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, label: s.getAttribute('aria-label') }; })"
WORD = "() => (window.__round.deck[0] || '').split(':')[1]"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto(U); await pg.wait_for_timeout(2600)
        await adopt(pg, 'dog', 1, 'Max')
        async def tiles(): return await pg.evaluate(T)
        async def slots(): return await pg.evaluate(SL)
        async def drag(tid, to, steps=8, release=True):
            t = [x for x in await tiles() if x['id'] == tid][0]
            await pg.mouse.move(t['x'], t['y']); await pg.mouse.down()
            await pg.mouse.move(to[0], to[1], steps=steps)
            if release: await pg.mouse.up(); await pg.wait_for_timeout(420)
        async def to_slot(tid, k, steps=8): s = (await slots())[k]; await drag(tid, (s['x'], s['y']), steps)
        async def answer():      # the word of the question on screen = number of boxes + round info
            n = len(await slots()); d = await pg.evaluate("() => window.__round.deck.map(x => x.split(':')[1])")
            return n
        # a round with chosen words (banana has the same syllable twice)
        await pg.evaluate("() => window.__sylTest([{ ko: '바나나', en: 'banana' }, { ko: '나비', en: 'butterfly' }, { ko: '고구마', en: 'sweet potato' }])"); await pg.wait_for_timeout(1500)
        how = await pg.evaluate("() => document.querySelector('.sd-how')")
        async def current():
            n = len(await slots()); chs = [t['ch'] for t in await tiles()]
            for w in ['바나나', '고구마', '나비']:
                if len(w) == n and all(chs.count(c) >= w.count(c) for c in w): return w
        w = await current(); b0 = await bal(pg)
        ok(how is None and w is not None, '1. (stage 23) the game opens with no English instruction under the boxes', (how, w))
        ts = await tiles(); first = [t for t in ts if t['ch'] == w[0]][0]
        await pg.mouse.click(first['x'], first['y']); await pg.wait_for_timeout(500)
        ts2 = await tiles(); f2 = [t for t in ts2 if t['id'] == first['id']][0]
        ok(not f2['slot'] and abs(f2['x'] - first['x']) < 1.5 and abs(f2['y'] - first['y']) < 1.5 and sum(t['slot'] for t in ts2) == 0, '2. a plain click does not move the syllable')
        touch = await pg.evaluate("() => [getComputedStyle(document.querySelector('.sd-tile')).touchAction, getComputedStyle(document.querySelector('.sy-field')).touchAction, getComputedStyle(document.querySelector('.view')).touchAction]")
        ok(touch[0] == 'none' and touch[1] != 'none', '   only the syllables take over touch dragging (the rest of the page scrolls as usual)', touch)
        # keyboard: Enter picks up, Enter on a box puts down, Backspace takes it back
        await pg.evaluate("(id) => document.querySelector(`.sd-tile[data-id='${id}']`).focus()", first['id'])
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(200)
        foc = await pg.evaluate("() => [document.activeElement.className, document.querySelector('.sd-tile.sel') ? 1 : 0]")
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(450)
        k1 = [x for x in await tiles() if x['id'] == first['id']][0]
        await pg.evaluate("(id) => document.querySelector(`.sd-tile[data-id='${id}']`).focus()", first['id']); await pg.keyboard.press('Backspace'); await pg.wait_for_timeout(450)
        k2 = [x for x in await tiles() if x['id'] == first['id']][0]
        ok('sy-slot' in foc[0] and foc[1] == 1 and k1['slot'] and not k2['slot'], '   keyboard: Enter picks a syllable up, Enter on a box puts it there, Backspace takes it back', foc)
        # drag into box 1: lands in the middle of the box; the home place keeps a dashed outline
        s0 = (await slots())[0]
        await drag(first['id'], (s0['x'], s0['y']), release=False)
        mid = await pg.evaluate("() => [document.querySelector('.sd-tile.drag') ? 1 : 0, document.querySelectorAll('.sy-slot.hot').length, getComputedStyle(document.querySelector('.sd-tile.drag')).boxShadow !== 'none']")
        await pg.mouse.up(); await pg.wait_for_timeout(450)
        f3 = [t for t in await tiles() if t['id'] == first['id']][0]; s0 = (await slots())[0]
        ghosts = await pg.evaluate("() => document.querySelectorAll('.sd-ghost.show').length")
        ok(mid == [1, 1, True] and f3['slot'] and abs(f3['x'] - s0['x']) < 2 and abs(f3['y'] - s0['y']) < 2 and ghosts == 1 and s0['label'].endswith(w[0]), '3. drag: the syllable follows with a shadow, the box lights up, and it lands in the middle of the box (outline stays at its old place)', (mid, s0['label']))
        # another syllable onto the filled box → goes back; the box keeps its syllable
        other = [t for t in await tiles() if not t['slot']][0]
        await to_slot(other['id'], 0)
        o2 = [t for t in await tiles() if t['id'] == other['id']][0]; s0 = (await slots())[0]
        ok(not o2['slot'] and abs(o2['x'] - other['x']) < 2 and s0['label'].endswith(w[0]), '4. a filled box is not overwritten: the second syllable goes back')
        # move the placed syllable to another empty box, then drag it out → home
        await to_slot(first['id'], 1); f4 = [t for t in await tiles() if t['id'] == first['id']][0]; sl = await slots()
        moved = f4['slot'] and abs(f4['x'] - sl[1]['x']) < 2 and sl[0]['label'].endswith('empty')
        await drag(first['id'], (60, 640)); f5 = [t for t in await tiles() if t['id'] == first['id']][0]
        ok(moved and not f5['slot'] and abs(f5['x'] - first['x']) < 2 and abs(f5['y'] - first['y']) < 2 and await bal(pg) == b0, '5. a placed syllable can be moved to another box or dragged out (back home); dropping outside costs nothing', (moved, await bal(pg)))
        # cancelled drag (pointercancel) → back, no penalty
        await drag(first['id'], (200, 300), release=False)
        await pg.evaluate("() => { const t = document.querySelector('.sd-tile.drag'); t.dispatchEvent(new PointerEvent('pointercancel', { pointerId: 1, bubbles: true })); }"); await pg.wait_for_timeout(100); await pg.mouse.up(); await pg.wait_for_timeout(420)
        f6 = [t for t in await tiles() if t['id'] == first['id']][0]
        ok(not f6['slot'] and abs(f6['x'] - first['x']) < 2 and len(await tiles()) == len(ts) and await bal(pg) == b0, '   a cancelled drag: back in place, no tile lost or copied, no coins changed')
        # wrong word: right syllables except the last box gets a wrong one
        async def fill(order):      # order = list of syllables per box
            used = []
            for k, ch in enumerate(order):
                t = [x for x in await tiles() if x['ch'] == ch and not x['slot'] and x['id'] not in used][0]; used.append(t['id'])
                await to_slot(t['id'], k, steps=2 if k % 2 else 8)          # also fast drags
        chs = [t['ch'] for t in await tiles()]; decoy = [c for c in chs if c not in w][0]
        await fill(list(w[:-1]) + [decoy]); await pg.wait_for_timeout(1300)
        b1 = await bal(pg); ts3 = await tiles(); msg = await pg.inner_text('.coin-msg')
        dec = [t for t in ts3 if t['ch'] == decoy][0]
        ok(b1 == b0 - 1 and 'Incorrect' in msg and not dec['slot'] and sum(t['ok'] for t in ts3) == len(w) - 1 and len(ts3) == len(ts), '6. all boxes full with one wrong syllable → −1 once; the wrong one shakes and goes back, the right ones stay fixed', (b0, b1, [(t['ch'], t['slot'], t['ok']) for t in ts3]))
        lockd = [t for t in ts3 if t['ok']][0]
        await drag(lockd['id'], (60, 640)); l2 = [t for t in await tiles() if t['id'] == lockd['id']][0]
        ok(l2['slot'] and l2['ok'], '   a fixed (right) syllable cannot be pulled out again')
        await fill([decoy] if False else []); 
        t2 = [x for x in await tiles() if x['ch'] == decoy][0]; await to_slot(t2['id'], len(w) - 1); await pg.wait_for_timeout(1300)
        b2 = await bal(pg)
        ok(b2 == b1, '   wrong again on the same word → no second −1', (b1, b2))
        tl = [x for x in await tiles() if x['ch'] == w[-1] and not x['slot']][0]; await to_slot(tl['id'], len(w) - 1); await pg.wait_for_timeout(900)
        b3 = await bal(pg); right = await pg.evaluate("() => document.querySelectorAll('.sd-tile.right').length")
        ok(b3 == b2 + 1 and right == len(w), '7. the word is completed → +1 (the reward is not blocked by the earlier miss)', (b2, b3, right))
        await pg.wait_for_timeout(4200)
        # go on until the banana question; put the two 나 tiles in both orders
        for q in range(6):
            w = await current()
            if w is None: break
            if w == '바나나':
                na = [t for t in await tiles() if t['ch'] == '나']; ba = [t for t in await tiles() if t['ch'] == '바'][0]
                await to_slot(na[1]['id'], 1); await to_slot(na[0]['id'], 2)
                both = [t for t in await tiles() if t['ch'] == '나' and t['slot']]
                # resize while two syllables sit in their boxes
                await pg.set_viewport_size({'width': 430, 'height': 760}); await pg.wait_for_timeout(700)
                sl = await slots(); tt = {t['id']: t for t in await tiles()}
                aligned = abs(tt[na[1]['id']]['x'] - sl[1]['x']) < 2.5 and abs(tt[na[1]['id']]['y'] - sl[1]['y']) < 2.5 and abs(tt[na[0]['id']]['x'] - sl[2]['x']) < 2.5
                await to_slot(ba['id'], 0); await pg.wait_for_timeout(900)
                ok(len(na) == 2 and len(both) == 2 and aligned and await pg.evaluate("() => document.querySelectorAll('.sd-tile.right').length") == 3, '8. 바나나: the two 나 are separate tiles (both placed, either order); after a screen resize they still sit exactly in their boxes; dropped at the new positions → right', (len(na), aligned))
                await pg.set_viewport_size({'width': 390, 'height': 844}); await pg.wait_for_timeout(4300)
                break
            await fill(list(w)); await pg.wait_for_timeout(5200)
        # keyboard: Enter picks up, Enter on a box puts down
        w = await current()
        if w:
            t = [x for x in await tiles() if x['ch'] == w[0]][0]
            await pg.evaluate("(id) => document.querySelector(`.sd-tile[data-id='${id}']`).focus()", t['id'])
            await pg.keyboard.press('Enter'); await pg.wait_for_timeout(200)
            foc = await pg.evaluate("() => [document.activeElement.className, document.querySelector('.sd-tile.sel') ? 1 : 0]")
            await pg.keyboard.press('Enter'); await pg.wait_for_timeout(450)
            t2 = [x for x in await tiles() if x['id'] == t['id']][0]
            ok('sy-slot' in foc[0] and foc[1] == 1 and t2['slot'], '9. keyboard: Enter on a syllable picks it up, Enter on a box puts it there', foc)
        ok(not errs, 'no errors', errs)
        await b.close()
asyncio.run(main())
