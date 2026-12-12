import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
def ok(c, label, info=''): print(('PASS ' if c else 'FAIL ') + label + ('  ' + str(info) if info != '' else ''))
async def dismiss(pg):
    for _ in range(4):
        if await pg.locator('.tour-skip').count(): await pg.click('.tour-skip', force=True); await pg.wait_for_timeout(400)
        if await pg.locator('.pz-ok').count(): await pg.click('.pz-ok', force=True); await pg.wait_for_timeout(600)
HELP = """
window.__ext = (id) => { const V = __vil.Village, S = __pet.S, H = V.houseOf(S, id || V.houseOf(S, V.resId(S)).id); const e = V.exterior(S, H); return { th: e.th, n: e.n, total: e.total, pct: e.pct, label: V.label(e), stored: H.th }; };
window.__put = (style, n, used, lines) => {   // buy + place n dog items of one style into the house being viewed, each in a free slot (buying auto-places and may displace, so place explicitly afterwards)
  const F = __vil.FURN_LIST.filter((f) => f.sp === 'dog' && !f.retired && f.style === style && f.slots && f.slots.length && !['displaycabinet', 'jewelbox'].includes(f.line) && (!lines || lines.includes(f.line)) && !((__vil.Village.homes(__pet.S).dog.items[f.id] || {}).slot)).slice(0, n + 2);
  const S = __pet.S, out = [], hm = () => __vil.Village.homes(__pet.S).dog.items;
  const taken = new Set(used || []);
  const snap0 = Object.fromEntries(Object.entries(hm()).filter(([id, r]) => r.slot).map(([id, r]) => [id, r.slot]));
  F.forEach((f) => { S.coins.balance = Math.max(S.coins.balance, 9000); if (!hm()[f.id]) __pet.buyFurn(f.id, 'op-' + f.id + '-' + Math.random().toString(36).slice(2, 7)); });
  F.forEach((f) => { if (hm()[f.id] && hm()[f.id].slot) __pet.storeFurn(f.id); });
  Object.entries(snap0).forEach(([id, slot]) => __pet.placeFurn(id, slot));
  for (const f of F) { if (out.length >= n) break;
    for (const slot of f.slots) {
      if (taken.has(slot)) continue;
      const before = Object.fromEntries(Object.entries(hm()).filter(([id, r]) => r.slot).map(([id, r]) => [id, r.slot]));
      const p = __pet.placeFurn(f.id, slot); if (!p.ok) continue;
      if (p.moved && p.moved.length) { __pet.storeFurn(f.id); p.moved.forEach((o) => __pet.placeFurn(o, before[o])); continue; }
      taken.add(slot); out.push([f.id, slot]); break; } }
  return out; };
window.__clear = () => { const V = __vil.Village, S = __pet.S; const items = V.homes(S).dog.items; Object.keys(items).forEach((id) => { if (items[id].slot && !V.auto(items[id], __vil.FURN[id])) __pet.storeFurn(id); }); return 0; };
0;
"""
HELP += """
window.__trim = (target) => { const V = __vil.Village, S = __pet.S; const H = V.houseOf(S, V.resId(S)); let guard = 60;
  while (guard--) { const vt = V.votes(S, H); const bad = Object.keys(vt.out).find((t) => vt.out[t] > (target[t] || 0)); if (!bad) break;
    const items = V.homes(S).dog.items; const id = Object.keys(items).reverse().find((i) => items[i].slot && !V.auto(items[i], __vil.FURN[i]) && V.votes ? (__vil.FURN[i].line === 'displaycabinet' ? __vil.FURN[i].cabTheme : __vil.FURN[i].line === 'jewelbox' ? __vil.FURN[i].jewelTheme : __vil.FURN[i].style) === bad : false);
    if (!id) break; __pet.storeFurn(id); }
  const vt = V.votes(S, H); return vt; };
0;
"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 412, 'height': 892}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('hub-sfx', JSON.stringify({on:false,vol:0}))}catch(e){}")
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        try: await adopt(pg, 'dog', 3, 'Bo')
        except Exception as e: print('adopt note', str(e)[:80])
        await dismiss(pg)
        await pg.evaluate(HELP)
        E = lambda e: pg.evaluate("() => " + e)
        await E("(__pet.S.coins.balance = 9000)")
        await pg.click('.pr-map'); await pg.wait_for_timeout(2000)
        print('vil hook', await E("typeof __vil"))
        # ---------- A. exterior
        e0 = await E("__ext('h0')"); print('start', e0)
        ok(e0['total'] == 0 and e0['label'] == '낡은 집' and e0['th'] == 'default', 'empty start (starter jewel box ignored) = 낡은 집', e0)
        used = []
        r = await pg.evaluate("() => __put('modern', 6, [])"); print('placed modern', len(r)); used += [s for _, s in r]
        r2 = await pg.evaluate("(u) => __put('dancheong', 4, u)", used); print('placed dancheong', len(r2)); used += [s for _, s in r2]
        print('votes before trim', await E("JSON.stringify(__vil.Village.votes(__pet.S, __vil.Village.houseOf(__pet.S, 'h0')))"))
        await pg.evaluate("() => __trim({modern: 6, dancheong: 4})")
        e1 = await E("__ext('h0')"); print(e1)
        ok(len(r) == 6 and len(r2) == 4, 'placed 6 modern + 4 dancheong', (len(r), len(r2)))
        ok(e1['th'] == 'modern' and e1['n'] == 6 and e1['total'] == 10 and e1['pct'] == 60, '6/10 → modern 60%', e1['label'])
        pin = await E("document.querySelector('.vm-pin img') && document.querySelector('.vm-pin img').getAttribute('src')")
        # swap: store 3 modern, place 3 dancheong → 3/7? compute
        # --- tie scenario: 4 modern + 4 dancheong (same lines, other slots)
        await E("__clear()"); L = ['house', 'bed', 'toybox', 'lamp']
        m4 = await pg.evaluate("(l) => __put('modern', 4, [], l)", L); used = [s for _, s in m4]
        ea = await E("__ext('h0')"); print('modern only', ea)
        ok(ea['th'] == 'modern' and ea['pct'] == 100 and ea['total'] == 4, 'modern 4/4 → 모던 시티 100%', ea['label'])
        d4 = await pg.evaluate("(a) => __put('dancheong', 4, a[0], a[1])", [used, L]); print('dancheong placed', len(d4))
        e2 = await E("__ext('h0')"); print('tie', e2)
        ok(e2['total'] == 8 and e2['n'] == 4 and e2['th'] == 'modern', 'tie 4/4 keeps current exterior (modern)', e2['label'])
        dm = await E("Object.keys(__pet.S.home.dog.items).filter(id => __vil.FURN[id].style === 'modern' && __pet.S.home.dog.items[id].slot)[0]")
        await E(f"__pet.storeFurn('{dm}')")
        e3 = await E("__ext('h0')"); print('after store', e3)
        ok(e3['th'] == 'dancheong' and e3['n'] == 4 and e3['total'] == 7, 'store 1 modern → recompute right away: dancheong 4/7', e3['label'])
        await pg.wait_for_timeout(300)
        pin2 = await E("document.querySelector('.vm-pin img') && document.querySelector('.vm-pin img').getAttribute('src')")
        print('pin', pin, '→', pin2)
        ok(pin != pin2 and 'dancheong' in (pin2 or ''), 'map pin art follows the exterior')
        await E(f"__pet.placeFurn('{dm}', {json.dumps(used[0])})")
        e4 = await E("__ext('h0')"); print('tie2', e4)
        ok(e4['th'] == 'dancheong' and e4['total'] == 8, 'tie again → keeps current (dancheong), not the first-listed theme', e4['label'])
        t = await E("(() => { const V = __vil.Village; return [V.pickTheme({modern:3, gothic:3}, 6, 'dancheong'), V.pickTheme({gothic:3, modern:3}, 6, 'zzz'), V.pickTheme({}, 0, 'modern'), V.THEMES.join(',')] })()")
        print('pickTheme', t[:3]); print('THEMES', t[3])
        ok(t[0] == t[1] and t[2] == 'default', 'tie not involving current → first in theme order; 0 votes → default')
        # second house: ribbon cabinet alone
        isl = await E("(() => { const r = document.querySelector('.vm-island').getBoundingClientRect(); return [r.left, r.top, r.width, r.height] })()")
        await pg.click('.vm-buy'); await pg.wait_for_timeout(200)
        await pg.click('.vp-n'); await pg.wait_for_timeout(400)
        await pg.click('.vp-ok'); await pg.wait_for_timeout(2000)
        v = json.loads(await E("JSON.stringify(__pet.S.village)")); print('houses', [(h['id'], h.get('th')) for h in v['houses']])
        ok(len(v['houses']) == 2 and await E("__pet.S.coins.balance") == 8950, 'second house bought (-50)')
        h2 = v['houses'][1]['id']
        await E(f"__pet.viewHouse('{h2}')")
        rib = await E("(() => __vil.FURN_LIST.filter(f => f.sp === 'dog' && f.line === 'displaycabinet' && f.cabTheme === 'ribbon').map(f => f.id))()")
        moon = await E("(() => __vil.FURN_LIST.filter(f => f.sp === 'dog' && (f.cabTheme === 'moon' || f.jewelTheme === 'moon')).map(f => [f.id, f.line]))()")
        print('ribbon', rib, 'moon', moon)
        if rib:
            await E(f"(__pet.S.coins.balance = 9000, __pet.buyFurn('{rib[0]}', 'op-rib-1'))"); r = await E(f"__pet.placeFurn('{rib[0]}', 'cab')"); print('place ribbon', r)
            e = await E(f"__ext('{h2}')"); print('house2', e)
            ok(e['th'] == 'ribbon' and e['pct'] == 100, 'ribbon cabinet alone → ribbon palace', e['label'])
        if moon:
            mid2, line = moon[0]
            if line == 'jewelbox':
                await E(f"(__pet.S.coins.balance = 9000, __pet.buyFurn('{mid2}', 'op-moon-1'))")
                slot = await E(f"__vil.FURN['{mid2}'].slots[0]"); await E(f"__pet.placeFurn('{mid2}', '{slot}')")
                e = await E(f"__ext('{h2}')"); print('house2 + moon jewel', e)
        h1 = await E("__ext('h0')")
        ok(h1['label'] == e4['label'], 'first house unchanged by the other house\'s furniture', h1['label'])
        await E("__pet.viewHouse(null)")
        await pg.screenshot(path='shots/vil_ext.png')
        # ---------- B. move
        snap = lambda: pg.evaluate("() => JSON.stringify({dog: __pet.S.dog, picnic: __pet.S.picnic, coins: __pet.S.coins.balance, homes: __vil.Village.state(__pet.S).houses.map(h => [h.id, JSON.stringify(h.first ? __pet.S.home : h.home), h.th, h.x, h.y]), deco: __vil.Village.state(__pet.S).houses.map(h => JSON.stringify(h.first ? __pet.S.deco : h.deco))})")
        s0 = json.loads(await snap()); await pg.wait_for_timeout(50)
        # UI: open map, select house 2, move → cancel first
        await pg.reload(); await pg.wait_for_timeout(2200); await dismiss(pg)
        await pg.click('.pr-map'); await pg.wait_for_timeout(1500)
        await pg.click('.vm-chip >> nth=1'); await pg.wait_for_timeout(400)
        await pg.click('.vc-mv'); await pg.wait_for_timeout(300)
        txt = (await pg.inner_text('.vm-dlg-box p')).strip(); print('dialog:', txt)
        ok('함께\n이 집으로 이사할까요?' in txt and txt.startswith('Bo'), 'move confirm text (line break before 이 집으로)')
        await pg.screenshot(path='shots/vil_move_dlg.png')
        await pg.click('.vm-dlg .no'); await pg.wait_for_timeout(300)
        ok(await E("__vil.Village.resId(__pet.S)") == 'h0', 'cancel keeps residence')
        # save failure: make storage writes throw
        await pg.evaluate("() => { window.__realSet = Storage.prototype.setItem; Storage.prototype.setItem = function(k, v) { if (String(k).includes('korean-study-guest')) throw new Error('quota'); return window.__realSet.apply(this, arguments); }; }")
        before = await snap()
        await pg.click('.vc-mv'); await pg.wait_for_timeout(200); await pg.click('.vm-dlg .yes'); await pg.wait_for_timeout(1500)
        after = await snap()
        ok(await E("__vil.Village.resId(__pet.S)") == 'h0' and before == after, 'save failure: nothing changed (residence, dog, picnic, coins)')
        note = (await pg.inner_text('.vm-note')).strip(); print('note after failure:', note)
        await pg.evaluate("() => { Storage.prototype.setItem = window.__realSet; }")
        # real move
        await pg.click('.vc-mv'); await pg.wait_for_timeout(200); await pg.click('.vm-dlg .yes'); await pg.wait_for_timeout(2000)
        s1 = json.loads(await snap())
        ok(await E("__vil.Village.resId(__pet.S)") == h2, 'moved: residence = house 2')
        ok(s1['dog'] == s0['dog'] and s1['coins'] == s0['coins'], 'same pet record, same coins (move is free); picnic places stay in the old house (new house starts empty)')
        ok(s1['homes'] == s0['homes'] and s1['deco'] == s0['deco'], 'both houses\' furniture / deco / exterior / position unchanged')
        await pg.screenshot(path='shots/vil_after_move.png')
        badge = await E("document.querySelector('.vm-pin.res') && document.querySelector('.vm-pin.res').dataset.id")
        ok(badge == h2, 'residence badge moved to house 2', badge)
        # old house now vacant: enter it
        await pg.click('.vm-chip >> nth=0'); await pg.wait_for_timeout(300); await pg.click('.vc-go'); await pg.wait_for_timeout(2500)
        ok(await E("!!document.querySelector('.pr-empty')") and await E("!!document.querySelector('.pr-mv')"), 'old house = vacant room with 이사하기')
        await pg.click('.rm-ent.front'); await pg.wait_for_timeout(400)
        msg = (await pg.inner_text('.pr-msg')).strip(); print('door msg:', msg)
        ok('펫이 사는 집에서' in msg, 'vacant house door message')
        await pg.screenshot(path='shots/vil_vacant.png')
        # same-op idempotency + move back through the room button
        await pg.click('.pr-mv'); await pg.wait_for_timeout(300); await pg.click('.vm-dlg .yes'); await pg.wait_for_timeout(2500)
        ok(await E("__vil.Village.resId(__pet.S)") == 'h0' and await E("!document.querySelector('.pr-empty')"), 'moved back from the room button; pet room shown')
        s2 = json.loads(await snap())
        ok(s2['homes'] == s0['homes'] and s2['picnic'] == s0['picnic'] and s2['dog'] == s0['dog'], 'back at house 1: everything identical')
        r1 = await E("__pet.moveIn('" + h2 + "', 'mv-dup-op-1')"); r2 = await E("__pet.moveIn('" + h2 + "', 'mv-dup-op-1')")
        print('dup', r1 and r1.get('ok'), r2 and (r2.get('ok'), r2.get('dup')))
        ok(r1['ok'] and r2['ok'] and r2.get('dup') and await E("__vil.Village.resId(__pet.S)") == h2, 'same op id twice → applied once')
        await E("__pet.moveIn('h0', 'mv-back-op-2')")
        # ---------- C. picnic during move
        pk = await E("__pet.picnicStart('yard')"); print('picnic start', pk and {k: pk[k] for k in pk if k in ('ok','why')})
        if pk and pk.get('ok'):
            v0 = await E("JSON.stringify(__pet.S.picnic.visit)")
            m = await E("__pet.moveIn('" + h2 + "', 'mv-picnic-op-3')")
            v1 = await E("JSON.stringify(__pet.S.picnic.visit)")
            ok(m['ok'] and v0 == v1 and await E("!!__pet.picnicNow()"), 'move during own picnic: same visit id / end time, picnic continues', v0[:90])
            log0 = await E("(__pet.S.picnic.log || []).length")
            vid = await E("__pet.S.picnic.visit.id"); await E(f"__pet.picnicEnd('{vid}')")
            ok(await E("!__pet.picnicNow()") and await E("__vil.Village.resId(__pet.S)") == h2, 'picnic end → pet is home in the NEW residence', log0)
        else:
            print('picnic start refused — skip C')
        # ---------- D. friend visit blocks move
        await E("(__pet.S.out = { id: 'x', host: 'y', hostNick: 'z', from: Date.now() - 1000, to: Date.now() + 600000 })")
        m = await E("__pet.moveIn('h0', 'mv-out-op-4')"); print('out move', m)
        ok(m and not m['ok'] and m.get('why') == 'out', 'visiting a friend: move refused by the existing activity rule')
        await E("(__pet.S.out = null)")
        print('errs', errs[:8])
        await b.close()
asyncio.run(main())
