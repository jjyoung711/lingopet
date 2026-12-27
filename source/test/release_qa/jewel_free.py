"""What you newly get in the furniture shop, paid or free, takes the place of the one that was there, and the old one goes to storage (still owned).
A. every kind of furniture × every room (dog, cat, rabbit, hamster): get one theme, then others, then the free one → only the newest stands in the room, at the same spot, nothing is lost.
B. the jewel box is shared by all the rooms: choose the free box in the shop (Get, or Place when it is already owned) → every room shows the free box, also after opening the app twice, and the Jungle Haven box
   is in storage everywhere; a room opened for the first time later starts with the newest box; a paid box got later changes every room again (paid for once);
   tapping a box in Storage swaps it back in every room, and there is never more than one box in a room.
C. the display cabinet, the other shared thing, does the same and keeps what stands on its shelves.
usage: jewel_free.py PORT [--shots DIR]"""
import asyncio, sys, os, json
from playwright.async_api import async_playwright
import matrix as mx
a = sys.argv[1:]; PORT = a.pop(0); SHOTS = a[a.index('--shots') + 1] if '--shots' in a else None; K = 'korean-study-guest-v1'
if SHOTS: os.makedirs(SHOTS, exist_ok=True)
PRE = {'dog': 'dog', 'cat': 'cat', 'rabbit': 'rab', 'hamster': 'ham'}; BREED = {'dog': 'maltese', 'cat': 'british', 'rabbit': 'lop', 'hamster': 'djungarian'}
box = lambda sp, t: f'{PRE[sp]}.jewelbox.{t}'
JEWELS = "([k,sp])=>{const h=((JSON.parse(localStorage.getItem(k)).home||{})[sp]||{}).items||{};return Object.fromEntries(Object.keys(h).filter(i=>i.includes('.jewelbox.')).map(i=>[i.split('.').pop(),h[i].slot||'']))}"
SHOWN = "()=>[...document.querySelectorAll('.pr-stage .f-item[data-id*=\".jewelbox.\"]')].map(e=>e.dataset.id.split('.').pop())"
SAVE = "k=>{const P=window.__pet;P.save('test');window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(P.S))}"
KINDS = """sp=>{const P=window.__pet,S=P.S;S.coins.balance+=99999;const rows=window.__shopDump().furn.filter(x=>x[1]===sp),bad=[];let n=0;
 const kind=r=>r[2]||r[0],lines=[...new Set(rows.map(kind))],h=()=>S.home[sp].items;
 for(const ln of lines){const L=rows.filter(r=>kind(r)===ln),paid=L.filter(r=>r[5]>0),free=L.filter(r=>!(r[5]>0));
  for(const r of [paid[0],paid[1],free[0],paid[2]].filter(Boolean)){if(h()[r[0]])continue;const had=Object.keys(h()),up=L.map(x=>x[0]).filter(x=>h()[x]&&h()[x].slot),spot=up[0]&&h()[up[0]].slot,at0=Object.fromEntries(had.map(i=>[i,h()[i].slot]));
   const b=P.buyFurn(r[0],'n:'+r[0]);n++;const now=L.map(x=>x[0]).filter(x=>h()[x]&&h()[x].slot);
   if(!b||!b.ok)bad.push(r[0]+' could not be got');else if(up.length&&(now.join()!==r[0]||h()[r[0]].slot!==spot))bad.push(r[0]+': in the room '+now+' at '+h()[r[0]].slot+', the old one was at '+spot);
   if(had.some(i=>!h()[i]))bad.push(r[0]+': lost '+had.filter(i=>!h()[i]));const away=had.filter(i=>at0[i]&&!h()[i].slot&&at0[i]!==h()[r[0]].slot);if(!r[2]&&away.length)bad.push(r[0]+': sent away '+away)}}
 return {lines:lines.length,n,bad}}"""
async def main():
    bad = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('LP_TEST_CHROMIUM'), args=['--disable-dev-shm-usage'])
        async def start():
            c = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True, service_workers='block'); await c.add_init_script(mx.INIT)
            await c.route('**/*', lambda r: r.continue_() if r.request.url.startswith((f'http://127.0.0.1:{PORT}/', 'data:', 'blob:')) else r.abort())
            pg = await c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='domcontentloaded'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300); await mx.adopt(pg); return c, pg, errs
        async def live(pg, kind, name): await pg.evaluate("([br,n])=>window.__pet.adopt(br,n)", [BREED[kind], name]); await pg.evaluate(SAVE, K); await mx.enter(pg); await pg.wait_for_timeout(600)
        async def tab(pg, k): await pg.evaluate("()=>document.querySelector('.pr-hud > .pr-nav button[data-k=\"shop\"]').click()"); await pg.wait_for_timeout(900); await pg.evaluate("k=>document.querySelector(`.sh-tabs [data-k=\"${k}\"]`).click()", k); await pg.wait_for_timeout(700)
        for sp in PRE:      # A
            c, pg, errs = await start(); await live(pg, sp, 'All'); r = await pg.evaluate(KINDS, sp); bad += [f'{sp}: {x}' for x in r['bad'] + errs[:1]]; print('A', sp, r['lines'], 'kinds,', r['n'], 'things got,', len(r['bad']), 'wrong', flush=True); await c.close()
        for sp in PRE:      # B
            other = 'cat' if sp == 'dog' else 'dog'; third = next(x for x in ('rabbit', 'hamster') if x != sp); tag = f'B {sp} (other rooms {other}, {third})'
            c, pg, errs = await start(); jw = lambda room: pg.evaluate(JEWELS, [K, room]); up = lambda d: [k for k, v in d.items() if v]
            await live(pg, other, 'Before'); await pg.evaluate("id=>{window.__pet.S.coins.balance+=2000;window.__pet.buyFurn(id,'t:jungle')}", box(other, 'jungle_haven')); await pg.evaluate(SAVE, K)
            await live(pg, sp, 'Now'); s0 = await jw(sp)
            if up(s0) != ['jungle_haven']: bad.append(f'{tag}: a new room should start with the box of the other room: {s0}')
            await tab(pg, 'furniture'); await pg.evaluate("()=>document.querySelector('.sty-chip[data-k=\"basic\"]').click()"); await pg.wait_for_timeout(500)
            coins = await pg.evaluate("()=>window.__pet.S.coins.balance"); how = await pg.evaluate("f=>{const c=document.querySelector(`.sh-tier[data-f=\"${f}\"]`),b=c.querySelector('.buy,.pl');b.click();return b.classList.contains('buy')?'Get':'Place'}", box(sp, 'basic')); await pg.wait_for_timeout(700)
            await pg.evaluate("()=>{const b=document.querySelector('.go-room');if(b)b.click()}"); await pg.wait_for_timeout(1500); seen = [await pg.evaluate(SHOWN)]
            if SHOTS: await pg.screenshot(path=f'{SHOTS}/{sp}-free.png')
            for _ in range(2): await mx.enter(pg); await pg.wait_for_timeout(700); seen.append(await pg.evaluate(SHOWN))
            s1, o1 = await jw(sp), await jw(other)
            if any(s != ['basic'] for s in seen): bad.append(f'{tag}: got the free box, the room shows {seen}')
            if s1 != {'basic': s0['jungle_haven'], 'jungle_haven': ''}: bad.append(f'{tag}: got the free box, this room has {s1} (was {s0})')
            if up(o1) != ['basic'] or o1.get('jungle_haven') != '': bad.append(f'{tag}: got the free box, the other room has {o1}')
            if await pg.evaluate("()=>window.__pet.S.coins.balance") != coins: bad.append(f'{tag}: the free box changed the coins')
            await live(pg, third, 'New'); t1 = await jw(third)
            if up(t1) != ['basic']: bad.append(f'{tag}: a room opened later should start with the newest box: {t1}')
            coins = await pg.evaluate("()=>window.__pet.S.coins.balance"); await pg.wait_for_timeout(30); await pg.evaluate("id=>window.__pet.buyFurn(id,'t:modern')", box(third, 'modern')); paid = coins - await pg.evaluate("()=>window.__pet.S.coins.balance"); await pg.evaluate(SAVE, K)
            await live(pg, sp, 'Again'); rooms = {r: await jw(r) for r in (sp, other, third)}; show = await pg.evaluate(SHOWN)
            if any(up(r) != ['modern'] or 'basic' not in r for r in rooms.values()) or show != ['modern'] or paid != 120: bad.append(f'{tag}: got a paid box: {rooms}, shown {show}, paid {paid}')
            await tab(pg, 'mine')
            if SHOTS: await pg.screenshot(path=f'{SHOTS}/{sp}-storage.png')
            hit = await pg.evaluate("f=>{const c=document.querySelector(`.mi-card[data-id=\"${f}\"] .mi-pl`);if(!c)return false;c.click();return true}", box(sp, 'jungle_haven')); await pg.wait_for_timeout(900)
            await mx.enter(pg); await pg.wait_for_timeout(700); back = await jw(sp); show = await pg.evaluate(SHOWN); o2 = await jw(other)
            if not hit or up(back) != ['jungle_haven'] or show != ['jungle_haven'] or up(o2) != ['jungle_haven']: bad.append(f'{tag}: took Jungle Haven out of storage (tapped {hit}): {back}, shown {show}, other room {o2}')
            if errs: bad.append(f'{tag}: page error {errs[0]}')
            print(tag, '| start', up(s0), f'| free ({how}): shows', [s[0] if s else None for s in seen], 'this room', s1, 'other', o1, '| later room', t1, '| paid', {r: up(v) for r, v in rooms.items()}, paid, '| from storage', back, flush=True); await c.close()
        # C: a display cabinet is shared too: a new one got in the cat's room replaces the one in the dog's room, and what stood on its shelves moves along
        c, pg, errs = await start(); await live(pg, 'cat', 'C1'); await live(pg, 'dog', 'C2')
        x = await pg.evaluate("""()=>{const P=window.__pet,S=P.S;S.coins.balance+=5000;S.gifts={friends:1,puppies:1};const cabs=sp=>window.__shopDump().furn.filter(r=>r[1]===sp&&r[2]==='displaycabinet'&&r[5]>0).map(r=>r[0]),D=cabs('dog'),C=cabs('cat'),h=o=>S.home[o].items;
          P.buyFurn(D[0],'c:1');P.save('test');h('dog')['dog.gift.friends']=h('dog')['dog.gift.friends']||{sp:'dog',slot:null,at:1,gift:1};const put=P.shelveFurn(D[0],2,'dog.gift.friends'),spot=h('dog')[D[0]].slot;P.buyFurn(C[1],'c:2');
          const up=Object.keys(h('dog')).filter(i=>i.includes('.displaycabinet.')&&h('dog')[i].slot);return {put:put.ok,spot,up,want:'dog'+C[1].slice(3),at:(h('dog')['dog'+C[1].slice(3)]||{}).slot,shelf:(h('dog')['dog'+C[1].slice(3)]||{}).shelf,old:h('dog')[D[0]]&&h('dog')[D[0]].slot,cat:Object.keys(h('cat')).filter(i=>i.includes('.displaycabinet.')&&h('cat')[i].slot),wantCat:C[1]}}""")
        if not x['put'] or x['up'] != [x['want']] or x['at'] != x['spot'] or (x['shelf'] or [None] * 3)[2] != 'dog.gift.friends' or x['old'] is not None or x['cat'] != [x['wantCat']] or errs: bad.append(f'C cabinets: {x} {errs[:1]}')
        print('C', x, flush=True); await c.close()
        await b.close()
    print('FAILED %d' % len(bad) if bad else 'ok 0'); [print('  ', x) for x in bad]; sys.exit(bool(bad))
asyncio.run(main())
