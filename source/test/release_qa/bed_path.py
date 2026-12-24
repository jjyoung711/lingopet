"""Bed approach QA: while a pet walks to its bed, hops on, wakes and hops off, its feet must not cross a solid furniture footprint.
usage: bed_path.py PORT OUTPUT [breed@stage,...]   (one line per layout; exit 1 on any crossing)"""
import asyncio, json, os, sys
from pathlib import Path
from playwright.async_api import async_playwright
import matrix as mx
port, out = sys.argv[1], Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
pets = (sys.argv[3] if len(sys.argv) > 3 else 'hamster@baby,hamster@young,djungarian@baby,djungarian@young,maltese@young,ragdoll@young,lop@young').split(',')
K = 'korean-study-guest-v1'
BED = {'hamster': 'ham.bed.2', 'dog': 'dog.bed.2', 'cat': 'cat.bed.2', 'rabbit': 'rab.bed.2'}
HOUSE = {'hamster': 'ham.house.1', 'dog': 'dog.house.2', 'cat': 'cat.tower.2', 'rabbit': 'rab.house.1'}
# bed position, house position, where the pet stands
LAYOUTS = {'front': ([.35, .86], None, [.8, .85]), 'back': ([.4, .70], None, [.8, .88]), 'behind_house': ([.4, .70], [.4, .82], [.8, .90]),
           'between': ([.22, .80], [.52, .84], [.85, .85]), 'edge': ([.02, .95], None, [.75, .80]), 'on_bed': ([.5, .84], None, [.5, .85])}
SETUP = """([k,sp,bed,house,L])=>{const S=JSON.parse(localStorage.getItem(k)),n=Date.now();S.dog.food=S.dog.water=S.dog.petClean=90;S.dog.spot={home:L[2]};S.giftBox=null;
 const I=S.home[sp].items;for(const i of Object.keys(I))if(/bowl|bottle/.test(i))I[i].pos=[.9,.98];I[bed]={sp,slot:'floorL',at:n,pos:L[0]};if(L[1])I[house]={sp,slot:'backR',at:n,pos:L[1]};S.rev++;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S))}"""
# A crossing = feet inside a footprint (same box the router uses) while not hopping on/off that very bed.
WATCH = """()=>{window.__bp=[];const f=()=>{const st=document.querySelector('.pr-stage'),d=document.querySelector('.rm-dog');if(!st||!d)return;const b=st.getBoundingClientRect(),r=d.getBoundingClientRect(),x=r.left-b.left+r.width/2,y=r.bottom-b.top,hit=[];
 for(const e of document.querySelectorAll('.f-item[data-id]')){if(!['floor','back'].includes(e.dataset.k))continue;const q=e.getBoundingClientRect(),foot=(+e.dataset.y||0)*b.height,l=q.left-b.left+q.width*.12,R=q.right-b.left-q.width*.12,t=foot-Math.max(12,q.height*.25);if(x>l+1&&x<R-1&&y>t+1&&y<foot+5)hit.push(e.dataset.id)}
 window.__bp.push([Math.round(performance.now()),+x.toFixed(1),+y.toFixed(1),window.__onBed||'',window.__nap||0,hit]);requestAnimationFrame(f)};f()}"""
async def main():
    bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.getenv('LP_TEST_CHROMIUM') or None, args=['--disable-dev-shm-usage'])
        c = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, service_workers='block'); await c.add_init_script(mx.INIT)
        await c.route('**/*', lambda r: r.continue_() if r.request.url.startswith((f'http://127.0.0.1:{port}/', 'data:')) else r.abort())
        pg = await c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(f'http://127.0.0.1:{port}/index.html', wait_until='domcontentloaded'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300); await mx.adopt(pg)
        for pet in pets:
            br, st = pet.split('@'); sp = mx.SP[br]
            for name, L in LAYOUTS.items():
                await pg.evaluate(mx.SETUP, [K, br, sp, st, 'food', 'baseline']); await pg.evaluate(SETUP, [K, sp, BED[sp], HOUSE[sp], L]); await mx.enter(pg)
                await pg.evaluate(WATCH); await pg.evaluate('()=>window.__petNap(true)')
                on = False
                for _ in range(80):
                    await pg.wait_for_timeout(120)
                    if await pg.evaluate('()=>window.__onBed'): on = True; break
                await pg.wait_for_timeout(900); await pg.evaluate("()=>{window.__bpWake=window.__bp.length;window.__safeRoomRoutes=[];window.__petNap(false)}"); await pg.wait_for_timeout(2600)
                T, W = await pg.evaluate('()=>[window.__bp,window.__bpWake]')
                start = {i for i in T[0][5]}      # already standing in it at the start: leaving is allowed
                first = next((i for i, s in enumerate(T) if s[3]), len(T))
                go = sorted({i for s in T[:first] for i in s[5]} - start); jump = 0
                if on:
                    end = min(first + 40, W - 1); jump = round(abs(T[first][2] - T[end][2]))
                after = [s for s in T[W:] if s[0] > T[W][0] + 640]      # past the hop off
                off = sorted({i for s in after for i in s[5]})
                walks = await pg.evaluate("()=>(window.__safeRoomRoutes||[]).map(r=>r.label)")
                if 'house-approach' in walks: off = [i for i in off if i != HOUSE[sp]]      # idle pets sometimes choose to go into their house
                fail = bool(go or off or jump > 75); bad += fail      # a longer hop flies over whatever stands between
                rec = {'pet': pet, 'layout': name, 'onBed': on, 'crossedGoing': go, 'crossedLeaving': off, 'walks': walks, 'hopHeight': jump, 'endFeet': T[-1][2], 'errors': errs[-1:]}
                (out / f'{br}-{st}-{name}.json').write_text(json.dumps({'rec': rec, 'trace': T})); print('FAIL' if fail else 'ok  ', json.dumps(rec), flush=True)
        await b.close()
    print('crossings', bad, 'errors', errs[:3]); sys.exit(bool(bad or errs))
asyncio.run(main())
