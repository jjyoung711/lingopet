"""Hamster water bottles: every bottle in the shop is filled and drunk from, by both breeds at both ages.
The tank of each rig must lie on the glass of its picture, water must show in it when full, the mouth must reach the nozzle (plan.gap)
and the water gauge must end at 100. A bottle drawn on the Basic layout must not put more of its stand in the pet's way than Basic does.
usage: ham_bottle.py PORT [--shots DIR] [--only ID,ID] [breed@stage ...]"""
import asyncio, sys, os, json
from PIL import Image
from playwright.async_api import async_playwright
import matrix as mx
a = sys.argv[1:]; PORT = a.pop(0); SHOTS = a.pop(a.index('--shots') + 1) if '--shots' in a else None; ONLY = a.pop(a.index('--only') + 1).split(',') if '--only' in a else None
a[:] = [x for x in a if x not in ('--shots', '--only')]
if SHOTS: os.makedirs(SHOTS, exist_ok=True)
PETS = a or ['hamster@young', 'hamster@baby', 'djungarian@young', 'djungarian@baby']; K = 'korean-study-guest-v1'; BASE = 'ham.bottle.1'
ROOT = os.path.dirname(os.path.abspath(__file__)) + '/../../../'
PUT = "([k,id])=>{const S=JSON.parse(localStorage.getItem(k)),h=S.home.hamster;for(const i of Object.keys(h.items))if(/^ham\\.bottle\\./.test(i))delete h.items[i];h.items[id]={sp:'hamster',slot:'bottle',at:Date.now()};S.dog.water=30;S.rev++;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S))}"
LOOK = """([id,tb])=>{const e=document.querySelector(`.pr-stage .f-item[data-id="${id}"]`),im=e&&e.querySelector('img');if(!im)return null;const r=im.getBoundingClientRect(),f=window.__feed||{};
  const c=e.querySelector('canvas.hamster-care-contents');let water=null;
  if(c&&c.width&&tb){const g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height).data,cr=c.getBoundingClientRect(),kx=cr.width/c.width,ky=cr.height/c.height;let x0=1e9,y0=1e9,x1=-1,y1=-1,n=0;
    for(let y=0;y<c.height;y+=2)for(let x=0;x<c.width;x+=2){const u=(cr.x+x*kx-r.x)/r.width,v=(cr.y+y*ky-r.y)/r.height;if(u<tb[0]||u>tb[2]||v<tb[1]||v>tb[3])continue;      // only inside the tank's box: some bottles are blue themselves
      const i=(y*c.width+x)*4;if(d[i+3]>90&&d[i+2]>170&&d[i+2]-d[i]>60){n++;if(u<x0)x0=u;if(u>x1)x1=u;if(v<y0)y0=v;if(v>y1)y1=v}}
    if(n>20)water=[x0,y0,x1,y1].map(v=>+v.toFixed(3))}
  return {src:im.currentSrc||im.src,nat:[im.naturalWidth,im.naturalHeight],box:[r.x,r.y,r.width,r.height].map(v=>+v.toFixed(1)),phase:f.phase,ok:f.ok,plan:f.plan&&{gap:f.plan.gap,solid:f.plan.solidOverlap,occ:f.plan.occlusion,dir:f.plan.dir,cx:f.plan.cx,feet:f.plan.feet},water}}"""
async def main():
    bad = []; out = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('LP_TEST_CHROMIUM'), args=['--disable-dev-shm-usage'])
        for pet in PETS:
            br, stage = pet.split('@')
            c = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True, service_workers='block'); await c.add_init_script(mx.INIT)
            await c.route('**/*', lambda r: r.continue_() if r.request.url.startswith((f'http://127.0.0.1:{PORT}/', 'data:', 'blob:')) else r.abort())
            pg = await c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='domcontentloaded'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300); await mx.adopt(pg)
            await pg.evaluate(mx.SETUP, [K, br, 'hamster', stage, 'water', 'baseline']); await mx.enter(pg)
            ids = [x[0] for x in await pg.evaluate("()=>window.__shopDump().furn") if x[1] == 'hamster' and x[2] == 'bottle']; ids = [BASE] + [i for i in ids if i != BASE and (not ONLY or i in ONLY)]
            geo = await pg.evaluate("()=>window.LingoPetHamsterGeometry.bottles")
            base = None
            for fid in ids:
                tag = f'{pet} {fid}'; await pg.evaluate(mx.SETUP, [K, br, 'hamster', stage, 'water', 'baseline']); await pg.evaluate(PUT, [K, fid]); await mx.enter(pg); await pg.wait_for_timeout(900)
                await pg.evaluate("()=>{document.querySelectorAll('.al-ask button,.pm .pm-x').forEach(b=>b.click());window.__petNap&&window.__petNap(false)}"); await pg.wait_for_timeout(900)
                if SHOTS: await pg.add_style_tag(content='.bubble{visibility:hidden!important}')      # the tip bubble covers the bottle in the pictures
                first = await pg.evaluate(LOOK, [fid, None])
                if not first: bad.append(f'{tag}: the bottle is not in the room as a picture'); continue
                key = first['src'].split('/')[-1][:-5]; rig = geo.get(key)
                if not rig or first['nat'] != rig['size']: bad.append(f'{tag}: picture {key} {first["nat"]} has no matching rig'); continue
                tx = [q[0] for q in rig['tank']]; ty = [q[1] for q in rig['tank']]; tb = [min(tx), min(ty), max(tx), max(ty)]; W, H = rig['size']
                alpha = Image.open(ROOT + 'assets/hamster-care/bottles/' + key + '.webp').convert('RGBA').getchannel('A')
                off = [q for q in rig['tank'] if alpha.getpixel((min(W - 1, int(q[0] * W)), min(H - 1, int(q[1] * H)))) < 40]
                if off: bad.append(f'{tag}: tank corners {off} are not on the picture')
                await pg.evaluate("()=>{window.__feed=null;document.querySelector('.pr-bar [data-k=\"water\"]').click()}"); seen = {}; full = None; drink = None
                for i in range(420):
                    await pg.wait_for_timeout(60)
                    if i % 6 == 0: await pg.evaluate("()=>document.querySelectorAll('.al-ask button,.pm .pm-x').forEach(b=>b.click())")
                    s = await pg.evaluate(LOOK, [fid, tb])
                    if not s: break
                    ph = s['phase']
                    if ph and ph not in seen:
                        seen[ph] = i
                    if ph == 'approach' and s['water'] and not full:
                        full = s['water']
                        if SHOTS: await pg.screenshot(path=f'{SHOTS}/{br}-{stage}-{fid}-full.png', clip=dict(x=max(0, s['box'][0] - 70), y=max(0, s['box'][1] - 70), width=s['box'][2] + 110, height=s['box'][3] + 110))
                    if ph == 'drink' and not drink and i - seen['drink'] >= 8:
                        drink = s
                        if SHOTS: await pg.screenshot(path=f'{SHOTS}/{br}-{stage}-{fid}-drink.png', clip=dict(x=max(0, s['box'][0] - 70), y=max(0, s['box'][1] - 70), width=s['box'][2] + 110, height=s['box'][3] + 110))
                    if s['ok'] is not None and ph == 'done' or s['ok']: break
                await pg.wait_for_timeout(1800); end = await pg.evaluate("k=>{const f=window.__feed||{};return {ok:f.ok,water:window.__pet.S.dog.water,plan:f.plan&&{gap:f.plan.gap,solid:f.plan.solidOverlap,occ:f.plan.occlusion,dir:f.plan.dir}}}", K)
                res = {'rig': key, 'phases': list(seen), 'full': full, 'plan': end['plan'], 'ok': end['ok'], 'water': end['water']}; out[tag] = res
                if not end['ok']: bad.append(f'{tag}: drinking did not finish ({list(seen)})')
                if end['water'] < 99: bad.append(f'{tag}: water gauge ended at {end["water"]}')
                for ph in ('pour', 'approach', 'drink'):
                    if ph not in seen: bad.append(f'{tag}: never reached {ph}')
                if full:      # a full tank shows water up to near the tank's top
                    if full[1] > tb[1] + .05: bad.append(f'{tag}: a full tank shows water only up to y {full[1]} (tank top {tb[1]:.3f})')
                else: bad.append(f'{tag}: no water was drawn in the tank')
                if fid == BASE: base = res
                if end['plan'] and end['plan']['gap'] > 3: bad.append(f'{tag}: mouth stops {end["plan"]["gap"]:.1f}px from the nozzle')
                if fid != BASE and base and end['plan'] and base['plan'] and rig['scale'] == geo['sb-natural-bottle']['scale'] and rig['size'] == geo['sb-natural-bottle']['size']:      # drawn on the Basic layout
                    if end['plan']['solid'] > base['plan']['solid'] + 25: bad.append(f'{tag}: {end["plan"]["solid"]:.0f} of the stand is in the way, Basic {base["plan"]["solid"]:.0f}')
                if errs: bad.append(f'{tag}: page error {errs[0]}'); errs.clear()
                print(tag, key, 'phases', list(seen), 'water box', full, 'plan', end['plan'] and {k: round(v, 1) if isinstance(v, float) else v for k, v in end['plan'].items()}, 'gauge', end['water'], flush=True)
            await c.close()
        await b.close()
    if SHOTS: json.dump(out, open(SHOTS + '/bottles.json', 'w'))
    print('FAILED' if bad else 'ok', len(bad)); [print('  ', x) for x in bad[:60]]; sys.exit(1 if bad else 0)
asyncio.run(main())
