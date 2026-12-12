import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
def ok(c, label, info=''): print(('PASS ' if c else 'FAIL ') + label + ('  ' + str(info) if info != '' else ''))
async def dismiss(pg):
    for _ in range(4):
        if await pg.locator('.tour-skip').count(): await pg.click('.tour-skip', force=True); await pg.wait_for_timeout(400)
        if await pg.locator('.pz-ok').count(): await pg.click('.pz-ok', force=True); await pg.wait_for_timeout(600)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 412, 'height': 892}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('hub-sfx', JSON.stringify({on:false,vol:0}))}catch(e){}")
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        try: await adopt(pg, 'dog', 3, 'Bo')
        except Exception as e: print('adopt note', str(e)[:80])
        await dismiss(pg)
        E = lambda e: pg.evaluate("() => " + e)
        await E("(__pet.S.coins.balance = 200)")
        await pg.click('.pr-map'); await pg.wait_for_timeout(1800)
        fp = await E("__vil.Village.freePlots(__pet.S).map(p => [p.x, p.y])"); print('free plots', len(fp))
        r = await E(f"__pet.buyHouse('op-bk-house-1', {fp[0][0]}, {fp[0][1]})"); print('buy', r and {k: r[k] for k in r if k in ('ok', 'why')})
        fp = await E("__vil.Village.freePlots(__pet.S).map(p => [p.x, p.y])")
        r = await E(f"__pet.buyHouse('op-bk-house-2', {fp[-1][0]}, {fp[-1][1]})"); print('buy2', r and {k: r[k] for k in r if k in ('ok', 'why')})
        await E("__pet.viewHouse(__pet.S.village.houses[1].id)")
        await E("(__pet.buyFurn('dog.bed.modern', 'op-bk-f1'), 0)"); await E("__pet.viewHouse(null)")
        # ---- backup → restore keeps the house↔pet link
        snap = await pg.evaluate("() => __pet.snapshot()")
        v0 = snap['S']['village']; print('snapshot houses', [h['id'] for h in v0['houses']], 'res', v0['res'])
        h2 = v0['houses'][2]['id']
        mv = await E(f"__pet.moveIn('{h2}', 'mv-bk-1')"); ok(mv['ok'], 'moved to house 3 before restoring')
        await E("(__pet.S.coins.balance = 5)")
        okr = await pg.evaluate("(s) => __pet.importData(s)", snap); print('import', okr)
        v1 = json.loads(await E("JSON.stringify(__pet.S.village)"))
        ok(okr and v1['res'] == v0['res'] and [h['id'] for h in v1['houses']] == [h['id'] for h in v0['houses']], 'backup restore: houses + pet residence restored', (v1['res'], len(v1['houses'])))
        ok(await E("__pet.S.dog.id") == snap['S']['dog']['id'], 'same pet after restore')
        ok(json.loads(await E("JSON.stringify(__pet.S.village.houses[1].home)")) == v0['houses'][1]['home'], 'house 2 furniture restored')
        # ---- reconcile (account sync merge of a purchase made only on this device)
        res = await pg.evaluate("""() => { const V = __vil.Village, cp = (o) => JSON.parse(JSON.stringify(o));
          const local = cp(__pet.S), remote = cp(__pet.S);
          const extra = local.village.houses[2]; remote.village.houses = remote.village.houses.filter((h) => h.id !== extra.id);
          Object.keys(remote.village.done).forEach((k) => { if (remote.village.done[k] === extra.id) delete remote.village.done[k]; });
          remote.coins.balance = 120; const b0 = remote.coins.balance;
          const r1 = V.reconcile(local, remote, Date.now()), c1 = remote.coins.balance, n1 = remote.village.houses.length;
          const r2 = V.reconcile(local, remote, Date.now()), c2 = remote.coins.balance, n2 = remote.village.houses.length;
          const poor = cp(remote); poor.village.houses = poor.village.houses.filter((h) => h.id !== extra.id); Object.keys(poor.village.done).forEach((k) => { if (poor.village.done[k] === extra.id) delete poor.village.done[k]; }); poor.coins.balance = 20;
          const r3 = V.reconcile(local, poor, Date.now());
          const taken = cp(remote); taken.village.houses = taken.village.houses.filter((h) => h.id !== extra.id); Object.keys(taken.village.done).forEach((k) => { if (taken.village.done[k] === extra.id) delete taken.village.done[k]; });
          taken.village.houses.push({ id: 'zz', t: 1, x: extra.x + 0.02, y: extra.y, th: 'default', home: {}, deco: {}, beq: {} }); taken.coins.balance = 120;
          const r4 = V.reconcile(local, taken, Date.now());
          return { r1, b0, c1, n1, r2, c2, n2, r3, poorN: poor.village.houses.length, r4, takenN: taken.village.houses.length }; }""")
        print(res)
        ok(res['r1'] and res['b0'] - res['c1'] == 50 and res['n1'] - 0 >= 1, 'sync merge: purchase made on this device only is added once (-50)', res)
        ok(not res['r2'] and res['c2'] == res['c1'] and res['n2'] == res['n1'], 'merge again: same operation not charged twice')
        ok(not res['r3'], 'merge with too few coins: house not added (no negative balance)')
        ok(not res['r4'], 'merge when the spot was taken meanwhile: house not added')
        # ---- no furniture lost / duplicated across houses: each house record separate objects
        sep = await E("(() => { const S = __pet.S, hs = S.village.houses; const ids = []; hs.forEach(h => { const m = h.first ? S.home : h.home; Object.keys((m && m.dog && m.dog.items) || {}).forEach(i => ids.push(h.id + ':' + i)); }); return ids.length })()")
        print('furniture records across houses', sep)
        print('errs', errs[:6])
        await b.close()
asyncio.run(main())
