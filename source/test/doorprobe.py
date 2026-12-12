import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5,300)
        await adopt(pg,'dog',1,'Bebe')
        await mod(pg, "S.tutorialDone=true; S.dog.at=Date.now(); S.dog.petClean=90; S.dog.food=90; S.dog.water=90; S.dog.aff=60;")
        await pg.reload(); await pg.wait_for_timeout(1000)
        for _ in range(3):
            await pg.evaluate("() => { const t=document.querySelector('.tour-skip'); if (t) t.click(); }"); await pg.wait_for_timeout(300)
        await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(2200)
        print(json.dumps(await pg.evaluate("""() => { const o={}; for (const s of ['.pr-doors','.rm-door.front','.rm-door.bath','.pr-dmenu']) { const e=document.querySelector(s); if(!e){o[s]=null;continue;} const r=e.getBoundingClientRect(), c=getComputedStyle(e); o[s]=[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height),c.display,c.position,c.zIndex,c.translate,c.visibility]; } return o; }""")))
        print(errs[:3]); await b.close()
asyncio.run(main())
