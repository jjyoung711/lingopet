import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
NTH=int(sys.argv[1]) if len(sys.argv)>1 else 1; STAGE=sys.argv[2] if len(sys.argv)>2 else 'young'; OUT=sys.argv[3] if len(sys.argv)>3 else 'room0'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5,300)
        await adopt(pg,'dog',NTH,'Bebe')
        young = "const now=Date.now(); S.dog.xp={v:80,seg:now,nx:now+864e5,at:now,src:'born',told:1};" if STAGE=='young' else ''
        await mod(pg, "S.tutorialDone=true; S.dog.at=Date.now(); S.dog.petClean=90; S.dog.food=90; S.dog.water=90; S.dog.aff=60; S.coins.balance=99999; "+young)
        await pg.reload(); await pg.wait_for_timeout(1000)
        for _ in range(3):
            await pg.evaluate("() => { const t=document.querySelector('.tour-skip'); if (t) t.click(); }"); await pg.wait_for_timeout(300)
        await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(2200)
        geo = await pg.evaluate("() => { const q=s=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]}; return {room:q('.pr-room'),stage:q('.pr-stage'),wall:q('.pr-wall,.rm-wall'),dog:q('.rm-dog'),bar:q('.rm-bar'),floor:q('.pr-floor,.rm-floor')}; }")
        print(json.dumps(geo))
        await pg.screenshot(path=f'/home/claude/hub/test/shots/{OUT}.png')
        print(errs[:3]); await b.close()
asyncio.run(main())
