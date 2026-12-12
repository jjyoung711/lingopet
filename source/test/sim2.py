import asyncio, sys, json, time
from playwright.async_api import async_playwright
from coins import adopt, INIT as INIT0
INIT = INIT0 + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {}"
from home2 import mod
BREEDS = sys.argv[1].split(','); OUT = sys.argv[2]
SETUP = """
const T = window.__cabT(); const {FURN, HOME_SLOTS, HomeCore} = T; const now = Date.now();
const br = '%(br)s', spId = (id => { const f = id; return null; });
S.dog.breed = br; S.dog.born = now; S.dog.at = now; S.dog.petClean = 90; S.dog.food = 40; S.dog.water = 40; S.dog.aff = 50; S.dog.status = 'home';
S.dog.xp = %(xp)s; S.inv = S.inv || {}; S.inv.food = 9; S.inv.water = 9; S.inv.shampoo = 3; S.inv.ball = 3; S.tutorialDone = true;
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
async def run(b, port, br, stage):
    ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=1, has_touch=True, is_mobile=True)
    await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:160])); pg.on('console', lambda m: errs.append('C:'+m.text[:140]) if m.type=='error' else None)
    await pg.goto(f'http://127.0.0.1:{port}/index.html'); await pg.wait_for_timeout(700); await pg.mouse.click(5,300)
    await adopt(pg,'dog',1,'Bebe')
    await combo(pg, br, stage, SPM, port)
    await pg.reload(); await pg.wait_for_timeout(900)
    await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(2200)
    rec = {'port':port,'breed':br,'stage':stage}
    rec['have'] = await pg.evaluate("() => window.__have || null")
    S = lambda: pg.evaluate(SNAP)
    st0 = await S(); rec['static']=st0; rec['baby']=st0['baby']
    if not st0['dog']: rec['err']='nodog'; rec['errs']=errs[:3]; await ctx.close(); return rec
    dh = st0['dog'][3]
    async def sample(n, dt, kinds):
        best = {}
        for i in range(n):
            await pg.wait_for_timeout(dt)
            s = await S(); d = s['dog']
            if not d: continue
            for kind in kinds:
                its=[it for it in s['items'] if it[2]==kind or it[1]==kind]
                if not its: continue
                it=its[0]; dx=((d[0]+d[2]/2)-(it[3]+it[5]/2))/d[3]; dy=((d[1]+d[3])-(it[4]+it[6]))/d[3]
                if kind not in best or abs(dx)+abs(dy)*0.3 < abs(best[kind][0])+abs(best[kind][1])*0.3: best[kind]=[round(dx,3),round(dy,3),round(d[3],1)]
            if s['onBed']: best['onBed']=s['onBed']
            if s['inHouse']: best['inHouse']=1
            if s['feed']: best['feed']=s['feed'].get('phase')
        return best
    for k in ('food','water'):
        await pg.locator(f'.pr-bar .it[data-k="{k}"]').click(force=True)
        rec[k] = await sample(30, 200, ['dish']); await pg.wait_for_timeout(1500)
    for kind,key in (('bed','bed'),('house','house')):
        s = await S(); its=[it for it in s['items'] if it[1]==key or it[2]==key]
        if not its: continue
        it=its[0]; await pg.mouse.click(it[3]+it[5]/2, it[4]+it[6]*0.55)
        rec[kind] = await sample(22, 200, [kind]); await pg.mouse.click(200,640); await pg.wait_for_timeout(1500)
    rec['errs']=errs[:4]
    await pg.screenshot(path=f'/home/claude/hub/test/shots/sim2_{port}_{br}_{stage}.png')
    await ctx.close(); return rec
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for br in BREEDS:
            for stage in ('baby','young'):
                for port in (8766, 8767):
                    try: rec = await run(b, port, br, stage)
                    except Exception as e: rec = {'port':port,'breed':br,'stage':stage,'err':str(e)[:200]}
                    with open(OUT,'a') as f: f.write(json.dumps(rec)+'\n')
        await b.close()
asyncio.run(main())
