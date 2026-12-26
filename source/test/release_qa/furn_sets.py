"""Furniture parity: every animal can buy and place a full set in each of the 12 styles (toy box for all four, the cat / hamster / rabbit
furniture in the eight newer styles), and the toy box opens the toy window. The checks read the final room (slot -> item on screen and in
the save), not the ids __furnSet returns: it reports an id even when the piece could not be placed.
--shop: buy three pieces per animal in the real shop (price shown, coins taken once, placed, still there after a reload).
--sim N: N random shopping sprees (random animal, 6-10 random pieces, some stored again), then a reload; coins, owned pieces and slots must add up.
--feed: with the full set in the room the pet must still reach its food and its water (the toy box is one more thing to walk around).
usage: furn_sets.py PORT [--shots DIR] [--shop] [--sim N] [--feed] [breed[@stage] ...]"""
import asyncio, sys, os, json, random
from playwright.async_api import async_playwright
import matrix as mx
a = sys.argv[1:]; PORT = a.pop(0); SHOTS = a.pop(a.index('--shots') + 1) if '--shots' in a else None
if SHOTS: a.remove('--shots'); os.makedirs(SHOTS, exist_ok=True)
SHOP = '--shop' in a; FEED = '--feed' in a; SIM = int(a.pop(a.index('--sim') + 1)) if '--sim' in a else 0; a[:] = [x for x in a if x not in ('--shop', '--sim', '--feed')]
PETS = a or ['golden', 'british', 'hamster', 'djungarian', 'lop']; K = 'korean-study-guest-v1'
STYLES = ['basic', 'royal', 'princess', 'space', 'modern', 'gothic', 'baroque', 'dancheong', 'brick_pop', 'cozy_cabin', 'pure_white', 'jungle_haven']
OWN = {'dog': ['house', 'bed', 'bowls', 'toybox', 'rug', 'lamp'], 'cat': ['house', 'bed', 'tower', 'scratcher', 'bowls', 'toy', 'toybox', 'rug', 'lamp'],
       'hamster': ['house', 'wheel', 'bowl', 'tunnel', 'sandbath', 'bed', 'toybox', 'rug', 'lamp'], 'rabbit': ['house', 'bed', 'hay', 'tunnel', 'bowls', 'litter', 'toybox', 'rug', 'lamp']}
ROOM = """()=>[...document.querySelectorAll('.pr-stage .f-item[data-id]')].map(e=>{const r=e.getBoundingClientRect(),p=e.querySelector('svg.fimg,img,svg')?.getBoundingClientRect();
  return {id:e.dataset.id,line:e.dataset.line||'',slot:e.dataset.slot,k:e.dataset.k,box:[r.x,r.y,r.width,r.height].map(Math.round),pic:p?[p.width,p.height].map(Math.round):null}})"""
SAVE = "([k,sp])=>{const S=JSON.parse(localStorage.getItem(k)),h=(S.home||{})[sp];return h?Object.fromEntries(Object.entries(h.items).map(([id,v])=>[id,v.slot||null])):null}"
def overlap(a, b):
    w = min(a[0] + a[2], b[0] + b[2]) - max(a[0], b[0]); h = min(a[1] + a[3], b[1] + b[3]) - max(a[1], b[1])
    return max(0, w) * max(0, h) / max(1, min(a[2] * a[3], b[2] * b[3]))
WANT = {'dog': {'house': 12, 'bed': 12, 'bowls': 12, 'toybox': 12, 'rug': 12, 'lamp': 12}, 'cat': {'house': 12, 'bed': 12, 'tower': 12, 'scratcher': 12, 'bowls': 12, 'toy': 12, 'toybox': 12, 'rug': 12, 'lamp': 12},
        'hamster': {'house': 12, 'wheel': 12, 'bottle': 12, 'bowl': 12, 'tunnel': 12, 'sandbath': 12, 'bed': 12, 'toybox': 12, 'rug': 12, 'lamp': 12}, 'rabbit': {'house': 12, 'bed': 12, 'hay': 12, 'tunnel': 12, 'bowls': 12, 'litter': 12, 'toybox': 12, 'rug': 12, 'lamp': 12}}
BUY = {'rabbit': ['rab.toybox.cozy_cabin', 'rab.hay.gothic', 'rab.toybox.1', 'rab.rug.cozy_cabin', 'rab.lamp.gothic'], 'cat': ['cat.toybox.cozy_cabin', 'cat.tower.brick_pop', 'cat.toybox.1', 'cat.rug.1', 'cat.lamp.brick_pop'],
       'hamster': ['ham.toybox.cozy_cabin', 'ham.wheel.jungle_haven', 'ham.bed.1', 'ham.rug.4', 'ham.lamp.modern', 'ham.bottle.cozy_cabin']}
STATE = "([k,sp])=>{const S=JSON.parse(localStorage.getItem(k)),h=(S.home||{})[sp];return {coins:S.coins.balance,items:h?Object.fromEntries(Object.entries(h.items).map(([id,v])=>[id,v.slot||null])):{}}}"
async def fresh(pg, br, sp, coins=None):
    await pg.evaluate(mx.SETUP, [K, br, sp, 'young', 'none', 'baseline'])
    if coins is not None: await pg.evaluate("([k,c])=>{const S=JSON.parse(localStorage.getItem(k));S.coins.balance=c;S.coins.earned=Math.max(S.coins.earned||0,c);S.rev++;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S))}", [K, coins])
    await mx.enter(pg); await pg.evaluate("()=>document.querySelectorAll('.al-ask button,.pm .pm-x').forEach(b=>b.click())"); await pg.wait_for_timeout(900)
async def saved(pg, sp):
    await pg.evaluate("()=>window.__pet.save('test')"); await pg.wait_for_timeout(250); return await pg.evaluate(STATE, [K, sp])
async def catalogue(pg, sp, tag, bad):
    dump = [x for x in (await pg.evaluate("()=>window.__shopDump().furn")) if x[1] == sp]
    for ln, n in WANT[sp].items():
        got = [x for x in dump if x[2] == ln and x[3]]
        if len(got) != n or len({x[4] for x in got}) != n: bad.append(f'{tag}: {ln} has {len(got)} products in {len({x[4] for x in got})} styles, want {n}')
    for x in dump:
        want = {'toybox': 90, 'rug': 100, 'lamp': 110}.get(x[2])
        if want and x[5] != (want // 2 if x[4] == 'basic' else want): bad.append(f'{tag}: {x[0]} costs {x[5]}')
    return {x[0]: x for x in dump}
async def shop(pg, br, sp, bad):
    tag = f'{br} shop'; await fresh(pg, br, sp, 1000); cat = await catalogue(pg, sp, tag, bad)
    if sp == 'rabbit': await pg.evaluate("()=>{const P=window.__pet;P.S.coins.balance+=20;P.buyFurn('rab.mat','t:mat');P.placeFurn('rab.mat','rug')}")      # the old Small Floor Mat sits on the rug spot
    before = await saved(pg, sp)
    await pg.evaluate("()=>document.querySelector('.pr-hud > .pr-nav button[data-k=\"shop\"]').click()"); await pg.wait_for_timeout(900)
    await pg.evaluate("()=>document.querySelector('.sh-tabs [data-k=\"furniture\"]').click()"); await pg.wait_for_timeout(700); spent = 0
    for fid in BUY[sp]:
        st = cat[fid][4]; await pg.evaluate("k=>document.querySelector(`.sty-chip[data-k=\"${k}\"]`).click()", st); await pg.wait_for_timeout(500)
        shown = await pg.evaluate("f=>{const c=document.querySelector(`.sh-tier[data-f=\"${f}\"]`);if(!c)return null;const b=c.querySelector('.buy'),p=c.querySelector('.tier-art svg,.tier-art img')?.getBoundingClientRect();return {price:b&&b.textContent.trim(),pic:p?Math.round(p.width):0}}", fid)
        if not shown or shown['price'] != str(cat[fid][5]) or shown['pic'] < 20: bad.append(f'{tag}: {fid} card shows {shown}, catalogue price {cat[fid][5]}'); continue
        await pg.evaluate("f=>document.querySelector(`.sh-tier[data-f=\"${f}\"] .buy`).click()", fid); await pg.wait_for_timeout(700); spent += cat[fid][5]
        if SHOTS and fid == BUY[sp][0]: await pg.screenshot(path=f'{SHOTS}/{br}-shop.png')
    go = await pg.evaluate("()=>{const b=document.querySelector('.go-room');if(b)b.click();return !!b}"); await pg.wait_for_timeout(1500)
    if not go: await pg.evaluate("()=>document.getElementById('btnBack')?.click()"); await pg.wait_for_timeout(1200)
    now = await saved(pg, sp)
    if now['coins'] != before['coins'] - spent: bad.append(f'{tag}: coins {before["coins"]} -> {now["coins"]}, spent {spent}')
    for fid in BUY[sp]:
        if fid not in now['items']: bad.append(f'{tag}: {fid} not owned after buying')
    if sp == 'rabbit':
        await pg.evaluate("()=>window.__pet.placeFurn('rab.rug.cozy_cabin','rug')"); now = await saved(pg, sp)
        if now['items'].get('rab.rug.cozy_cabin') != 'rug' or 'rab.mat' not in now['items'] or now['items']['rab.mat']: bad.append(f'{tag}: rug on the rug spot should send the old mat to storage, still owned: {now["items"].get("rab.rug.cozy_cabin")}, mat {now["items"].get("rab.mat", "gone")}')
    await pg.reload(wait_until='domcontentloaded'); await pg.wait_for_timeout(1200); await mx.enter(pg); await pg.wait_for_timeout(1500)
    room = {r['id']: r['slot'] for r in await pg.evaluate(ROOM)}; after = await pg.evaluate(STATE, [K, sp])
    if after != now: bad.append(f'{tag}: the save changed over a reload: {now} -> {after}')
    for fid, slot in after['items'].items():
        if slot and room.get(fid) != slot: bad.append(f'{tag}: after the reload {fid} is saved at {slot} but shown at {room.get(fid)}')
    print(tag, 'bought', BUY[sp], 'coins', before['coins'], '->', after['coins'], 'placed', {f: after['items'].get(f) for f in BUY[sp]}, flush=True)
async def sim(pg, br, sp, n, bad):
    tag = f'sim {n} {br}'; rnd = random.Random(1000 + n); await fresh(pg, br, sp, 5000); cat = await catalogue(pg, sp, tag, bad); start = await saved(pg, sp)
    pool = sorted(i for i, x in cat.items() if x[2] in WANT[sp] and x[2] not in ('bowl', 'bowls', 'bottle'))      # bowls and bottles have care rules of their own, jewel boxes are one shared box
    picks = rnd.sample(pool, rnd.randint(6, 10)); spent = 0
    for fid in picks:
        r = await pg.evaluate("f=>{const P=window.__pet,r=P.buyFurn(f,'sim:'+f+':'+Date.now());return r&&r.ok}", fid)
        if not r: bad.append(f'{tag}: could not buy {fid}'); continue
        spent += cat[fid][5]
        if rnd.random() < .3: await pg.evaluate("f=>window.__pet.storeFurn&&window.__pet.storeFurn(f)", fid)      # put some of them back in storage
    now = await saved(pg, sp)
    if now['coins'] != start['coins'] - spent: bad.append(f'{tag}: coins {start["coins"]} -> {now["coins"]}, spent {spent}')
    used = [s for s in now['items'].values() if s]
    for s_ in set(used):
        if used.count(s_) > 1: bad.append(f'{tag}: two pieces saved in slot {s_}')
    for fid in picks:
        if fid not in now['items']: bad.append(f'{tag}: {fid} was bought but is not owned')
    await pg.reload(wait_until='domcontentloaded'); await pg.wait_for_timeout(1200); await mx.enter(pg); await pg.wait_for_timeout(1500)
    room = {r['id']: r['slot'] for r in await pg.evaluate(ROOM)}; after = await pg.evaluate(STATE, [K, sp])
    if after != now: bad.append(f'{tag}: the save changed over a reload')
    for fid, slot in after['items'].items():
        if slot and room.get(fid) != slot: bad.append(f'{tag}: {fid} saved at {slot}, shown at {room.get(fid)}')
        if not slot and fid in room: bad.append(f'{tag}: {fid} is in storage but shown in the room')
    print(tag, len(picks), 'bought', 'spent', spent, 'placed', len([1 for f in picks if after['items'].get(f)]), 'stored', len([1 for f in picks if f in after['items'] and not after['items'][f]]), flush=True)
async def main():
    bad = []; out = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('LP_TEST_CHROMIUM'), args=['--disable-dev-shm-usage'])
        for pet in PETS:
            br, stage = (pet.split('@') + ['young'])[:2]; sp = mx.SP[br]
            c = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True, service_workers='block'); await c.add_init_script(mx.INIT)
            await c.route('**/*', lambda r: r.continue_() if r.request.url.startswith((f'http://127.0.0.1:{PORT}/', 'data:', 'blob:')) else r.abort())
            pg = await c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='domcontentloaded'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300); await mx.adopt(pg)
            if SHOP or SIM:
                if SHOP and sp in BUY: await shop(pg, br, sp, bad)
                for n in range(SIM): await sim(pg, br, sp, n * len(PETS) + PETS.index(pet), bad)
                if errs: bad.append(f'{br}: page error {errs[0]}'); errs.clear()
                await c.close(); continue
            for st in (['basic', 'gothic', 'cozy_cabin'] if FEED and sp != 'hamster' else STYLES):      # every style has its own hamster bottle, so hamsters drink in all twelve
                tag = f'{pet} {st}'
                await pg.evaluate(mx.SETUP, [K, br, sp, stage, 'none', 'baseline'])
                if FEED: await pg.evaluate("k=>{const S=JSON.parse(localStorage.getItem(k));S.dog.food=30;S.dog.water=30;S.rev++;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S))}", K)
                await mx.enter(pg)
                await pg.evaluate("()=>document.querySelectorAll('.al-ask button,.pm .pm-x').forEach(b=>b.click())"); await pg.wait_for_timeout(900)
                ids = await pg.evaluate("s=>window.__furnSet(s)", st); await pg.wait_for_timeout(1500)
                room = await pg.evaluate(ROOM); await pg.evaluate("()=>window.__pet&&window.__pet.save&&window.__pet.save('test')"); save = await pg.evaluate(SAVE, [K, sp])
                on = {r['id']: r for r in room}; lines = {r['line'] for r in room}
                for ln in OWN[sp]:
                    if ln not in lines: bad.append(f'{tag}: no {ln} in the room')
                for i in ids:
                    if i not in on: bad.append(f'{tag}: {i} bought but not on screen')
                    elif not save or save.get(i) != on[i]['slot']: bad.append(f'{tag}: {i} on screen at {on[i]["slot"]}, save says {save.get(i)}')
                slots = [r['slot'] for r in room]
                for s in set(slots):
                    if slots.count(s) > 1: bad.append(f'{tag}: two pieces in slot {s}')
                for r in room:
                    if not r['pic'] or min(r['pic']) < 8: bad.append(f'{tag}: {r["id"]} has no picture')
                over = [(x['id'], y['id'], round(overlap(x['box'], y['box']), 2)) for i, x in enumerate(room) for y in room[i + 1:] if 'rug' not in (x['k'], y['k']) and overlap(x['box'], y['box']) > .35]
                if any(r['line'] == 'lamp' for r in room):
                    on = await pg.evaluate("()=>{window.__lampTap();const s=window.__furnState();return [s.lit.length,s.glows]}"); await pg.wait_for_timeout(250)
                    off = await pg.evaluate("()=>{window.__lampTap();const s=window.__furnState();return [s.lit.length,s.glows]}")
                    if on != [1, 1] or off != [0, 0]: bad.append(f'{tag}: lamp on/off gave {on} then {off}')
                tb = next((r for r in room if r['line'] == 'toybox'), None); opened = None
                if tb:
                    x, y = tb['box'][0] + tb['box'][2] / 2, tb['box'][1] + tb['box'][3] * .6
                    for _ in range(6):      # the room ignores furniture taps while a dialog is up or the pet is walking somewhere (same for the dog's toy box)
                        await pg.evaluate("()=>document.querySelectorAll('.al-ask button,.pm .pm-x').forEach(b=>b.click())"); await pg.wait_for_timeout(300)
                        await pg.touchscreen.tap(x, y); await pg.wait_for_timeout(800); opened = await pg.evaluate("()=>!!document.querySelector('.pr-inv.open')")
                        if opened: break
                        await pg.wait_for_timeout(1200)
                    if not opened: bad.append(f'{tag}: tapping the toy box did not open the toy window')
                    else: await pg.touchscreen.tap(x, y); await pg.wait_for_timeout(700)
                    if await pg.evaluate("()=>!!document.querySelector('.pr-inv.open')"): bad.append(f'{tag}: a second tap did not close the toy window')
                for kind in (('food', 'water') if FEED else ()):
                    await pg.evaluate("()=>{document.querySelectorAll('.al-ask button,.pm .pm-x').forEach(b=>b.click());window.__petNap&&window.__petNap(false)}"); await pg.wait_for_timeout(900)
                    await pg.evaluate("k=>{window.__feed=null;document.querySelector(`.pr-bar [data-k=\"${k}\"]`).click()}", kind); done = False
                    for i in range(300):
                        await pg.wait_for_timeout(80)
                        if i % 5 == 0: await pg.evaluate("()=>document.querySelectorAll('.al-ask button,.pm .pm-x').forEach(b=>b.click())")
                        f = await pg.evaluate("()=>window.__feed&&{ok:window.__feed.ok,ph:window.__feed.phase}")
                        if SHOTS and f and f['ph'] in ('eat', 'drink') and i % 12 == 0: await pg.screenshot(path=f'{SHOTS}/{br}-{stage}-{st}-{kind}.png', clip=dict(x=0, y=90, width=390, height=640))
                        if f and f['ok']: done = True; break
                    if not done: bad.append(f'{tag}: {kind} did not finish with the full set in the room')
                    await pg.wait_for_timeout(1500)
                if SHOTS and not FEED: await pg.screenshot(path=f'{SHOTS}/{br}-{st}.png', clip=dict(x=0, y=90, width=390, height=640))
                out[tag] = {'ids': ids, 'room': room, 'overlap': over, 'toybox': tb and {'slot': tb['slot'], 'box': tb['box'], 'opened': opened}}
                if errs: bad.append(f'{tag}: page error {errs[0]}'); errs.clear()
                print(tag, len(room), 'pieces', 'toybox', tb and tb['slot'], 'overlap', over, flush=True)
            await c.close()
        await b.close()
    if SHOTS: json.dump(out, open(SHOTS + '/rooms.json', 'w'), ensure_ascii=False)
    print('FAILED' if bad else 'ok', len(bad)); [print('  ', x) for x in bad[:60]]; sys.exit(1 if bad else 0)
asyncio.run(main())
