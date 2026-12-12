import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod, room, st
NTH=int(sys.argv[1]); STAGE=sys.argv[2]; TAG=sys.argv[3] if len(sys.argv)>3 else 'x'; SIDE=sys.argv[4] if len(sys.argv)>4 else 'c'; BR=sys.argv[5] if len(sys.argv)>5 else ''
SH='/home/claude/hub/test/shots/disc_'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('C:'+m.text[:160]) if m.type=='error' else None)
        reqs=[]; pg.on('request', lambda r: reqs.append(r.url.split('/')[-1]) if 'disc-fetch' in r.url else None)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5,300)
        await adopt(pg,'dog',NTH,'Bebe')
        young = "const now=Date.now(); S.dog.xp={v:80,seg:now,nx:now+864e5,at:now,src:'born',told:1};" if STAGE=='young' else ''
        await mod(pg, "S.tutorialDone=true; S.dog.at=Date.now(); S.dog.petClean=90; S.dog.food=90; S.dog.water=90; S.dog.aff=40; S.inv=S.inv||{}; "+("S.dog.breed='"+BR+"';" if BR else '')+"  S.inv['toy-flying-disc']=3; "+young)
        await pg.reload(); await pg.wait_for_timeout(1000)
        for _ in range(3):
            await pg.evaluate("() => { const t=document.querySelector('.tour-skip'); if (t) t.click(); }"); await pg.wait_for_timeout(400)
        print('tour on', await pg.evaluate("() => document.querySelectorAll('.tour.on').length"))
        await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(2000)
        print('tour', await pg.evaluate("() => [document.querySelectorAll('.tour').length, [...document.querySelectorAll('.tour button')].map(b=>b.className+':'+b.textContent.trim())]"))
        for _ in range(3):
            await pg.evaluate("() => { const t=document.querySelector('.tour-skip'); if (t) t.click(); }"); await pg.wait_for_timeout(500)
        print('tour after', await pg.evaluate("() => [document.querySelectorAll('.tour.on').length]"))
        s0=await st(pg); print('breed', s0['dog'].get('breed'), 'aff0', s0['dog']['aff'], 'inv', s0['inv'].get('toy-flying-disc'), 'ledger', len(s0['ledger']))
        await pg.click('.pr-bar [data-k="toys"]'); await pg.wait_for_timeout(500)
        await pg.click('.af-b[data-k="toy"]'); await pg.wait_for_timeout(700)
        if SIDE in ('l','r'):
            it=await pg.locator('.iv-it[data-id="toy-flying-disc"]').bounding_box(); sb=await pg.locator('.pr-stage').bounding_box()
            tx=sb['x']+sb['width']*(0.18 if SIDE=='l' else 0.82); ty=sb['y']+sb['height']*0.62
            await pg.mouse.move(it['x']+it['width']/2, it['y']+it['height']/2); await pg.mouse.down()
            for k in range(1,9): await pg.mouse.move(it['x']+it['width']/2+(tx-it['x']-it['width']/2)*k/8, it['y']+it['height']/2+(ty-it['y']-it['height']/2)*k/8); await pg.wait_for_timeout(30)
            await pg.mouse.up()
        else:
            await pg.evaluate("() => document.querySelector('.iv-it[data-id=\"toy-flying-disc\"]').click()")
        if SIDE=='leave':
            await pg.wait_for_timeout(1300); await pg.evaluate("() => document.querySelector('.pr-nav [data-k=\"shop\"]').click()"); await pg.wait_for_timeout(2500)
            print('after leave screen', await pg.evaluate("() => document.getElementById('app').dataset.screen"))
            for _ in range(3):
                if await pg.evaluate("() => !!document.querySelector('.pr-stage')"): break
                await pg.evaluate("() => { const b=document.getElementById('btnBack'); if (b && b.offsetParent) b.click(); else document.getElementById('btnMe').click(); }"); await pg.wait_for_timeout(1500)
            print('back in room', await pg.evaluate("() => !!document.querySelector('.pr-stage')"), 'ghost pose', await pg.evaluate("() => document.querySelectorAll('.disc-fetch-pose').length"))
        shots=[]
        for i in range(16):
            await pg.wait_for_timeout(450)
            info=await pg.evaluate("() => ({pose: !!document.querySelector('.disc-fetch-pose'), vis: document.querySelector('.rm-dog')?.className.includes('disc-sheet-visible'), discs: document.querySelectorAll('.pa-it[data-id=\"toy-flying-disc\"], [data-id=\"toy-flying-disc\"]').length, stage: !!document.querySelector('.pr-stage')})")
            r=await pg.locator('.pr-stage').bounding_box()
            await pg.screenshot(path=SH+f'{TAG}_{i:02d}.png', clip={'x':r['x'],'y':r['y'],'width':r['width'],'height':r['height']})
            shots.append(info)
        print(json.dumps(shots[:16])[:900])
        await pg.wait_for_timeout(3500)
        s1=await st(pg); print('aff1', s1['dog']['aff'], 'inv', s1['inv'].get('toy-flying-disc'), 'ledger', len(s1['ledger']), [e['w'] for e in s1['ledger'][-2:]])
        print('requests', sorted(set(reqs))); print('errors', errs[:5]); await b.close()
asyncio.run(main())
