"""A new pet starts in an empty room: for each kind of animal, furnish the first pet's room (bought in the real catalogue, bowls and bottle included),
adopt the next pet of the same kind, and check that the room is what a brand-new room is (the jewel box; for hamsters also the free bottle and bowl),
everything else is in storage (still owned), and the new pet can eat and drink the way a first pet does: hamsters at once, the others after
"needs a bowl first → Get free bowls" in the shop.  usage: newpet_room.py PORT [--shots DIR]"""
import asyncio, sys, os, json
from playwright.async_api import async_playwright
import matrix as mx
a = sys.argv[1:]; PORT = a.pop(0); SHOTS = a[a.index('--shots') + 1] if '--shots' in a else None; K = 'korean-study-guest-v1'
if SHOTS: os.makedirs(SHOTS, exist_ok=True)
PETS = [('dog', 1, 'dog', 'maltese'), ('hamster', 0, 'hamster', 'djungarian'), ('cat', 0, 'cat', 'british'), ('rabbit', 0, 'rabbit', 'lop'), ('other', 0, 'dog', 'panda')]      # tab, first pet's card, room, next pet
FURNISH = """sp=>{const P=window.__pet,S=P.S;S.coins.balance+=9000;const rows=window.__shopDump().furn.filter(x=>x[1]===sp),seen={};
  for(const r of rows){if(seen[r[2]]||r[5]<=0)continue;seen[r[2]]=1;const b=P.buyFurn(r[0],'t:'+r[0]);if(!b||b.ok===false)continue;const f=S.home[sp].items[r[0]];
    if(f&&!f.slot)for(const sl of ['dish','bottle','back','back2','back3','floorL','floorR','floorL2','floorR2','midA','midB','midC','midD','rug','deco','deco2'])if(P.placeFurn(r[0],sl).ok)break}
  P.save('test');const h=S.home[sp].items;return {placed:Object.keys(h).filter(i=>h[i].slot),all:Object.keys(h)}}"""
async def feed(pg, k):
    await pg.evaluate("()=>{document.querySelectorAll('.al-ask button,.pm .pm-x').forEach(b=>b.click());window.__petNap&&window.__petNap(false)}"); await pg.wait_for_timeout(600)
    await pg.evaluate("k=>{window.__feed=null;document.querySelector('.pr-bar [data-k=\"'+k+'\"]').click()}", k)
    for i in range(160):
        await pg.wait_for_timeout(150)
        if i % 8 == 0: await pg.evaluate("()=>document.querySelectorAll('.al-ask button,.pm .pm-x').forEach(b=>b.click())")
        f = await pg.evaluate("()=>window.__feed&&window.__feed.ok")
        if f: return True
    return False
JB = lambda ids: sorted('jewelbox' if '.jewelbox.' in i else i for i in ids)      # any jewel box counts as the jewel box
async def bowls(pg):      # the first-pet way to a bowl: Food → "needs a bowl first" → Get free bowls → the free bowls in the shop → back to the room
    await pg.evaluate("()=>{document.querySelectorAll('.al-ask button,.pm .pm-x').forEach(b=>b.click());window.__petNap&&window.__petNap(false)}"); await pg.wait_for_timeout(600)
    await pg.evaluate("()=>document.querySelector('.pr-bar [data-k=\"food\"]').click()"); await pg.wait_for_timeout(500)
    if not await pg.locator('.tshop').count(): return 'no "Get free bowls" note'
    await pg.click('.tshop'); await pg.wait_for_timeout(1200)
    card = pg.locator('.sh-tier[data-f$=".bowls.free"]')
    if not await card.count(): return 'the free bowls are not in the shop'
    await card.locator('button').first.click(); await pg.wait_for_timeout(700)
    return ''
async def main():
    bad = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('LP_TEST_CHROMIUM'), args=['--disable-dev-shm-usage'])
        for tab, nth, sp, nxt in PETS:
            c = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True, service_workers='block'); await c.add_init_script(mx.INIT)
            await c.route('**/*', lambda r: r.continue_() if r.request.url.startswith((f'http://127.0.0.1:{PORT}/', 'data:', 'blob:')) else r.abort())
            pg = await c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='domcontentloaded'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
            if await pg.locator('.hub-shop,.hub-pet').count(): await pg.locator('.hub-shop,.hub-pet').first.click()
            await pg.wait_for_timeout(1000); await pg.click('.j-next', timeout=10000)
            await pg.fill('.j-field input', 'Tester'); await pg.press('.j-field input', 'Enter'); await pg.wait_for_timeout(500)
            await pg.click(f'.j-sp[data-sp="{tab}"]'); await pg.wait_for_timeout(200); await pg.locator('.j-breed').nth(nth).click(); await pg.click('.j-next'); await pg.wait_for_timeout(300)
            await pg.fill('.j-field input', 'First'); await pg.press('.j-field input', 'Enter'); await pg.wait_for_timeout(500); await pg.click('.j-next'); await pg.wait_for_timeout(1500)
            await mx.enter(pg); await pg.wait_for_timeout(500)
            s = json.loads(await pg.evaluate("k=>localStorage.getItem(k)", K)); start = sorted(i for i, v in s['home'][sp]['items'].items() if v.get('slot'))      # what a brand-new room holds
            fz = await pg.evaluate(FURNISH, sp)
            if len(fz['placed']) < len(start) + 4: bad.append(f'{tab}: could not furnish the room for the test: {fz["placed"]}')
            # the next pet: the same call the Choose flow makes, then open the app again
            await pg.evaluate("([br,k])=>{const P=window.__pet;P.adopt(br,'Second');P.S.inv.food=9;P.S.inv.water=9;P.S.dog.food=30;P.S.dog.water=30;P.save('test');window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(P.S))}", [nxt, K])
            await mx.enter(pg); await pg.wait_for_timeout(700)
            s = json.loads(await pg.evaluate("k=>localStorage.getItem(k)", K)); h = s['home'][sp]['items']; placed = sorted(i for i in h if h[i].get('slot'))
            shown = sorted(await pg.evaluate("()=>[...document.querySelectorAll('.pr-stage .f-item[data-id]')].map(e=>e.dataset.id)"))
            if SHOTS: await pg.screenshot(path=f'{SHOTS}/{tab}-new-pet.png')
            if s['dog']['name'] != 'Second': bad.append(f'{tab}: the next pet was not adopted')
            if JB(placed) != JB(start): bad.append(f'{tab}: the new pet\'s room has {placed}, a brand-new room has {start}')
            if JB(shown) != JB(start): bad.append(f'{tab}: the room shows {shown}, a brand-new room shows {start}')
            if [i for i in fz['all'] if i not in h]: bad.append(f'{tab}: furniture was lost: {[i for i in fz["all"] if i not in h]}')
            if sp != 'hamster':
                why = await bowls(pg)
                if why: bad.append(f'{tab}: {why}')
                await mx.enter(pg); await pg.wait_for_timeout(600)
            ate = await feed(pg, 'food'); drank = await feed(pg, 'water')
            if not (ate and drank): bad.append(f'{tab}: in the empty room the new pet ate={ate} drank={drank}')
            if errs: bad.append(f'{tab}: page error {errs[0]}')
            print(tab, '->', nxt, '| brand-new room', start, '| furnished', len(fz['placed']), '| after the new pet: placed', placed, 'stored', len(h) - len(placed), '| ate', ate, 'drank', drank, flush=True)
            await c.close()
        await b.close()
    print('FAILED %d' % len(bad) if bad else 'ok 0'); [print('  ', x) for x in bad]
asyncio.run(main())
