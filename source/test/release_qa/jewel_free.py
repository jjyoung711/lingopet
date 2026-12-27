"""The jewel box the owner picks is the one that stays.  A paid jewel box is shared with the other animals' rooms, so going back to the free Basic box in one room
used to bring the paid one back from another room.  For each room (dog, cat, rabbit, hamster), with a Jungle Haven box in this room and in another animal's room:
tap Get on the free box in the shop, go to the room, open the app again → the free box is there each time, at the same spot; the other room keeps its own box.
Still as before: a new animal's room (which only has the box everyone starts with) gets the paid box, and a paid box bought later is shared again.
usage: jewel_free.py PORT [--shots DIR]"""
import asyncio, sys, os, json
from playwright.async_api import async_playwright
import matrix as mx
a = sys.argv[1:]; PORT = a.pop(0); SHOTS = a[a.index('--shots') + 1] if '--shots' in a else None; K = 'korean-study-guest-v1'
if SHOTS: os.makedirs(SHOTS, exist_ok=True)
PRE = {'dog': 'dog', 'cat': 'cat', 'rabbit': 'rab', 'hamster': 'ham'}; BREED = {'dog': 'maltese', 'cat': 'british', 'rabbit': 'lop', 'hamster': 'djungarian'}
box = lambda sp, t: f'{PRE[sp]}.jewelbox.{t}'
JEWELS = "([k,sp])=>{const h=((JSON.parse(localStorage.getItem(k)).home||{})[sp]||{}).items||{};return Object.fromEntries(Object.keys(h).filter(i=>i.includes('.jewelbox.')).map(i=>[i,h[i].slot||'']))}"
SHOWN = "()=>[...document.querySelectorAll('.pr-stage .f-item[data-id*=\".jewelbox.\"]')].map(e=>[e.dataset.id,((e.querySelector('img')||{}).src||(e.querySelector('image')?e.querySelector('image').getAttribute('href'):'')||'').split('/').pop()])"
SAVE = "k=>{const P=window.__pet;P.save('test');window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(P.S))}"
async def main():
    bad = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('LP_TEST_CHROMIUM'), args=['--disable-dev-shm-usage'])
        for sp in PRE:
            other = 'cat' if sp == 'dog' else 'dog'; third = next(x for x in ('rabbit', 'hamster') if x != sp); tag = f'{sp} (other room {other})'
            c = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True, service_workers='block'); await c.add_init_script(mx.INIT)
            await c.route('**/*', lambda r: r.continue_() if r.request.url.startswith((f'http://127.0.0.1:{PORT}/', 'data:', 'blob:')) else r.abort())
            pg = await c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='domcontentloaded'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300); await mx.adopt(pg)
            async def live(kind, name):
                await pg.evaluate("([br,n])=>window.__pet.adopt(br,n)", [BREED[kind], name]); await pg.evaluate(SAVE, K); await mx.enter(pg); await pg.wait_for_timeout(600)
            await live(other, 'Before'); await pg.evaluate("id=>{window.__pet.S.coins.balance+=2000;window.__pet.buyFurn(id,'t:jungle')}", box(other, 'jungle_haven')); await pg.evaluate(SAVE, K)
            await live(sp, 'Now'); start = await pg.evaluate(JEWELS, [K, sp])
            if list(start) != [box(sp, 'jungle_haven')] or not start[box(sp, 'jungle_haven')]: bad.append(f'{tag}: a new animal\'s room should get the paid box: {start}')
            await pg.evaluate("()=>document.querySelector('.pr-hud > .pr-nav button[data-k=\"shop\"]').click()"); await pg.wait_for_timeout(900)
            await pg.evaluate("()=>document.querySelector('.sh-tabs [data-k=\"furniture\"]').click()"); await pg.wait_for_timeout(700)
            await pg.evaluate("()=>document.querySelector('.sty-chip[data-k=\"basic\"]').click()"); await pg.wait_for_timeout(500)
            coins = await pg.evaluate("()=>window.__pet.S.coins.balance"); await pg.evaluate("f=>document.querySelector(`.sh-tier[data-f=\"${f}\"] .buy`).click()", box(sp, 'basic')); await pg.wait_for_timeout(700)
            await pg.evaluate("()=>{const b=document.querySelector('.go-room');if(b)b.click()}"); await pg.wait_for_timeout(1500); seen = [await pg.evaluate(SHOWN)]
            if SHOTS: await pg.screenshot(path=f'{SHOTS}/{sp}-free.png')
            for _ in range(2): await mx.enter(pg); await pg.wait_for_timeout(700); seen.append(await pg.evaluate(SHOWN))
            now = await pg.evaluate(JEWELS, [K, sp]); oth = await pg.evaluate(JEWELS, [K, other])
            if any([i for i, _ in s] != [box(sp, 'basic')] or not s[0][1].startswith('basic') for s in seen): bad.append(f'{tag}: chose the free box, the room shows {seen}')
            if now != {box(sp, 'basic'): start.get(box(sp, 'jungle_haven'))}: bad.append(f'{tag}: chose the free box, saved {now} (was {start})')
            if oth != {box(other, 'jungle_haven'): oth.get(box(other, 'jungle_haven')) or 'x'}: bad.append(f'{tag}: the other room changed: {oth}')
            if await pg.evaluate("()=>window.__pet.S.coins.balance") != coins: bad.append(f'{tag}: the free box changed the coins')
            await live(third, 'New'); t = await pg.evaluate(JEWELS, [K, third])      # an animal that never had a room: the paid box is still shared
            if list(t) != [box(third, 'jungle_haven')]: bad.append(f'{tag}: a room opened later ({third}) should get the paid box: {t}')
            await pg.wait_for_timeout(50); await pg.evaluate("id=>window.__pet.buyFurn(id,'t:modern')", box(third, 'modern')); await pg.evaluate(SAVE, K); await live(sp, 'Again'); again = await pg.evaluate(JEWELS, [K, sp])
            if list(again) != [box(sp, 'modern')]: bad.append(f'{tag}: a paid box bought later in another room should be shared again: {again}')
            if errs: bad.append(f'{tag}: page error {errs[0]}')
            print(tag, 'start', start, '| free chosen → shows', [s[0][0] if s else None for s in seen], '| other room', list(oth), '| new room', list(t), '| later paid', list(again), flush=True); await c.close()
        await b.close()
    print('FAILED %d' % len(bad) if bad else 'ok 0'); [print('  ', x) for x in bad]; sys.exit(bool(bad))
asyncio.run(main())
