import asyncio, sys, json, time
from playwright.async_api import async_playwright
from coins import adopt, INIT as INIT0
INIT = INIT0 + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {} document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = '.al-ask{display:none!important}'; document.head.appendChild(st); });"
from home2 import mod
from toyutil import play, inv_open
BREEDS = sys.argv[1].split(','); OUT = sys.argv[2]
SETUP = """
const T = window.__cabT(); const {FURN, HOME_SLOTS, HomeCore} = T; const now = Date.now();
const br = '%(br)s', spId = (id => { const f = id; return null; });
S.dog.breed = br; S.dog.born = now; S.dog.at = now; S.dog.petClean = 90; S.dog.food = 40; S.dog.water = 40; S.dog.aff = 50; S.dog.status = 'home';
S.dog.xp = %(xp)s; S.inv = S.inv || {}; S.inv.food = 9; S.inv.water = 9; S.inv.shampoo = 3; S.inv.ball = 3; for (const k of ['bone','dog.duck','dog.rope','cat.fly','cat.laser','ham.maze','ham.seed','rab.ball','rab.carrot']) S.inv[k] = 3; S.tutorialDone = true;
const SPM = %(spmap)s; const sp = SPM[br] || 'dog';
S.home = S.home || {}; const items = {}; const taken = new Set();
const want = { dog: ['dog.house.1','dog.bed.1','dog.toybox.1','dog.lamp.1','dog.rug.1','dog.bowls.1'], cat: ['cat.house.1','cat.bed.1','cat.scratcher.1','cat.toy.1','cat.bowls.1'], hamster: ['ham.house.1','ham.wheel.1','ham.tunnel.1','ham.bed.1','ham.bottle.1','ham.bowl.1'], rabbit: ['rab.house.1','rab.bed.1','rab.hay.1','rab.tunnel.1','rab.litter.1','rab.bowls.1'] }[sp] || [];
const have = []; for (const id of want) { const f = FURN[id]; if (!f) continue; const slot = f.slots.find((s) => HOME_SLOTS[sp][s] && !taken.has(s)); if (!slot) continue; taken.add(slot); items[id] = { sp, slot, at: now }; have.push(id + '@' + slot); }
if (!items[sp === 'hamster' ? 'ham.bowl.1' : sp + '.bowls.1'] ) { const id = (sp === 'hamster' ? 'ham' : sp === 'rabbit' ? 'rab' : sp) + '.bowls.free'; if (FURN[id]) { items[id] = { sp, slot: 'dish', at: now }; have.push(id + '@dish'); } }
S.home[sp] = { created: now, items };
window.__have = have;
"""
async def combo(pg, br, stage, spmap, port):
    xp = "{v:80,seg:now,nx:now+864e5,at:now,src:'born',told:1}" if stage=='young' else "{v:5,seg:now,nx:now+864e5,at:now,src:'born',told:1}"
    await pg.evaluate("([k, body]) => { const S = JSON.parse(localStorage.getItem(k)); (new Function('S', body))(S); S.rev++; window.__skipExitSave = true; localStorage.setItem(k, JSON.stringify(S)); }", ['korean-study-guest-v1', "if(!window.__cabT) return; "+SETUP % {'br':br,'xp':xp,'spmap':json.dumps(spmap)}])

SPM = {'pom':'dog','golden':'dog','shihtzu':'dog','maltese':'dog','greyhound':'dog','yorkie':'dog','jrt':'dog','chihuahua':'dog','white_poodle':'dog','giraffe':'dog','sloth':'dog','capybara':'dog','panda':'dog','red_panda':'dog','korshort':'cat','ragdoll':'cat','siamese':'cat','british':'cat','hamster':'hamster','djungarian':'hamster','lop':'rabbit','minirex':'rabbit'}
SNAP = """() => { const q=(s)=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); return [r.x,r.y,r.width,r.height]}; const items=[...document.querySelectorAll('.pr-stage .f-item[data-id]')].map(e=>{const r=e.getBoundingClientRect(); return [e.dataset.id,e.dataset.line||'',e.dataset.k,r.x,r.y,r.width,r.height]}); const d=document.querySelector('.rm-dog'); return {dog:q('.rm-dog'), stage:q('.pr-stage'), items, baby: !!d && d.classList.contains('baby'), cls: d?d.className:'', inHouse: !!document.querySelector('.rm-dog.in-house'), onBed: window.__onBed||null, nap: window.__nap||null, feed: window.__feed||null}; }"""

TOYS={'dog':['ball','bone','dog.duck','dog.rope'],'cat':['cat.fly','cat.laser'],'hamster':['ham.maze','ham.seed'],'rabbit':['rab.ball','rab.carrot']}
PIECE = """() => { const d=document.querySelector('.rm-dog').getBoundingClientRect(); const ps=[...document.querySelectorAll('.ptoy')].map(e=>{const r=e.getBoundingClientRect(); return [r.width,r.height,r.x+r.width/2,r.y+r.height]}); return {dh:d.height, dw:d.width, ps}; }"""
async def run(b, port, br, stage):
    ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=1, has_touch=True, is_mobile=True)
    await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
    await pg.goto(f'http://127.0.0.1:{port}/index.html'); await pg.wait_for_timeout(700); await pg.mouse.click(5,300)
    await adopt(pg,'dog',1,'Bebe'); await combo(pg, br, stage, SPM, port)
    await pg.reload(); await pg.wait_for_timeout(900)
    await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(2200)
    rec={'port':port,'breed':br,'stage':stage,'toys':{}}
    d0 = await pg.evaluate(PIECE)
    if not d0['dh']: rec['err']='nodog'; await ctx.close(); return rec
    for tid in (__import__('os').environ.get('ONLY','').split(',') if __import__('os').environ.get('ONLY') else TOYS[SPM[br]]):
        mx=[0,0]
        try:
            await pg.evaluate("() => { window.__toyDone = null; window.__toyStart = null; }")
            import time
            from toyutil import drag_toy, stage as stg
            shots = {}
            await drag_toy(pg, tid, 0.7); t0=time.time(); ok=False; started=None; ended=None
            PT = "() => { const d = document.querySelector('.rm-dog'); return !!(d && d.dataset.playingToy); }"
            while time.time()-t0 < 22:
                await pg.wait_for_timeout(100)
                on = await pg.evaluate(PT)
                if on and started is None: started = time.time()
                if started is not None:
                    el = time.time() - started
                    for si, st in enumerate((0.9, 1.8, 2.7, 3.6)):
                        if el > st and not shots.get(si): shots[si] = 1; await pg.screenshot(path=f'/tmp/ft/tn_{si}.png')
                if started is not None and not on: ended = time.time(); break
            ok = ended is not None
            rec['toys'][tid] = {'play_sec': round(ended-started,2) if ok else None, 'started': started is not None}
            await pg.wait_for_timeout(900); continue
            done = await pg.evaluate("() => window.__toyDone")
            rec['toys'][tid]={'ok':bool(done and done.get('ok')),'sec':round(time.time()-t0,1),'mx':[round(mx[0],2),round(mx[1],2)],'done':bool(done)}
        except Exception as e: rec['toys'][tid]={'err':str(e)[:100]}
        await pg.wait_for_timeout(900)
    rec['errs']=errs[:3]; await ctx.close(); return rec
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for br in BREEDS:
            for stage in ('young',):
                for port in (8766,):
                    try: rec = await run(b, port, br, stage)
                    except Exception as e: rec = {'port':port,'breed':br,'stage':stage,'err':str(e)[:200]}
                    with open(OUT,'a') as f: f.write(json.dumps(rec)+'\n')
        await b.close()
asyncio.run(main())
