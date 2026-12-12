import asyncio, sys, json, time
from playwright.async_api import async_playwright
from coins import adopt, INIT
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
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        res=[]
        for port in (8766, 8767):
            ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=1, has_touch=True, is_mobile=True)
            await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            await pg.goto(f'http://127.0.0.1:{port}/index.html'); await pg.wait_for_timeout(900); await pg.mouse.click(5,300)
            await adopt(pg,'dog',1,'Bebe')
            spmap = await pg.evaluate("() => null")
            for br in BREEDS:
                for stage in ('baby','young'):
                    # need window.__cabT inside page: it's defined when cabinet.js loads
                    SPM = {'pom':'dog','golden':'dog','shihtzu':'dog','maltese':'dog','greyhound':'dog','yorkie':'dog','jrt':'dog','chihuahua':'dog','white_poodle':'dog','giraffe':'dog','sloth':'dog','capybara':'dog','panda':'dog','red_panda':'dog','korshort':'cat','ragdoll':'cat','siamese':'cat','british':'cat','hamster':'hamster','djungarian':'hamster','lop':'rabbit','minirex':'rabbit'}
                    await combo(pg, br, stage, SPM, port)
                    await pg.reload(); await pg.wait_for_timeout(900)
                    for _ in range(2):
                        await pg.evaluate("() => { const t=document.querySelector('.tour-skip'); if (t) t.click(); }"); await pg.wait_for_timeout(150)
                    await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1800)
                    rec = {'port':port,'breed':br,'stage':stage,'errs':[]}
                    rec['have'] = await pg.evaluate("() => window.__have || null")
                    S = lambda: pg.evaluate("""() => { const q=(s)=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); return [r.x,r.y,r.width,r.height]}; const items=[...document.querySelectorAll('.pr-stage .f-item[data-id]')].map(e=>{const r=e.getBoundingClientRect(); return [e.dataset.id,e.dataset.line||'',e.dataset.k,r.x,r.y,r.width,r.height]}); return {dog:q('.rm-dog'), stage:q('.pr-stage'), items, baby: !!document.querySelector('.rm-dog.baby'), inHouse: !!document.querySelector('.rm-dog.in-house'), onBed: window.__onBed||null}; }""")
                    st0 = await S(); rec['static']=st0
                    dh = st0['dog'][3] if st0['dog'] else 1
                    # feed: sample min horizontal distance to the dish
                    await pg.locator('.pr-bar .it[data-k="food"]').click(force=True)
                    best=None
                    for i in range(34):
                        await pg.wait_for_timeout(180)
                        s = await S(); d = s['dog']; di = [it for it in s['items'] if it[2]=='dish' and it[1] in ('bowls','bowl')]
                        if not d or not di: continue
                        it = di[0]; dx=((d[0]+d[2]/2)-(it[3]+it[5]/2))/d[3]; dy=((d[1]+d[3])-(it[4]+it[6]))/d[3]
                        if best is None or abs(dx)<abs(best[0]): best=[round(dx,3),round(dy,3),round(d[3],1)]
                    rec['feed']=best
                    await pg.wait_for_timeout(1500)
                    # bed: tap the bed
                    s = await S(); bed=[it for it in s['items'] if it[1]=='bed']
                    if bed:
                        it=bed[0]; await pg.mouse.click(it[3]+it[5]/2, it[4]+it[6]*0.55); await pg.wait_for_timeout(3500)
                        s2 = await S(); d=s2['dog']; bed2=[it for it in s2['items'] if it[1]=='bed'][0]
                        rec['bed']=[round(((d[0]+d[2]/2)-(bed2[3]+bed2[5]/2))/d[3],3), round(((d[1]+d[3])-(bed2[4]+bed2[6]))/d[3],3), round(d[3],1), s2['onBed']]
                        await pg.mouse.click(200,600); await pg.wait_for_timeout(1200)
                    # house: tap the house
                    s = await S(); hs=[it for it in s['items'] if it[1]=='house']
                    if hs:
                        it=hs[0]; await pg.mouse.click(it[3]+it[5]/2, it[4]+it[6]*0.6); await pg.wait_for_timeout(3500)
                        s3 = await S(); d=s3['dog']; h2=[it for it in s3['items'] if it[1]=='house'][0]
                        rec['house']=[round(((d[0]+d[2]/2)-(h2[3]+h2[5]/2))/d[3],3), round(((d[1]+d[3])-(h2[4]+h2[6]))/d[3],3), round(d[3],1), s3['inHouse']]
                    rec['errs']=errs[-3:]
                    await pg.screenshot(path=f'/home/claude/hub/test/shots/sim_{port}_{br}_{stage}.png')
                    res.append(rec)
                    with open(OUT,'a') as f: f.write(json.dumps(rec)+'\n')
            await ctx.close()
        await b.close()
asyncio.run(main())
