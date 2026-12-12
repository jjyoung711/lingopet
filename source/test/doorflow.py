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
        await mod(pg, "S.tutorialDone=true; S.dog.at=Date.now(); S.dog.petClean=90; S.dog.food=90; S.dog.water=90; S.dog.aff=60; S.inv=S.inv||{}; S.inv.shampoo=3;")
        async def room():
            await pg.reload(); await pg.wait_for_timeout(1000)
            for _ in range(3):
                await pg.evaluate("() => { const t=document.querySelector('.tour-skip'); if (t) t.click(); }"); await pg.wait_for_timeout(250)
            await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(2200)
        scr = lambda: pg.evaluate("() => document.getElementById('app').dataset.screen")
        await room(); print('screen', await scr(), 'badge', await pg.inner_text('.rm-ent.bath .n'))
        # 1) bathroom door
        await pg.locator('.rm-ent.bath').click(force=True); await pg.wait_for_timeout(1500); print('after bath door ->', await scr())
        await pg.screenshot(path='/home/claude/hub/test/shots/door_bath.png')
        # 2) front door menu
        await room(); await pg.locator('.rm-ent.front').click(force=True); await pg.wait_for_timeout(500)
        print('menu hidden?', await pg.evaluate("() => document.querySelector('.pr-dmenu').hidden"))
        await pg.screenshot(path='/home/claude/hub/test/shots/door_menu.png')
        r = await pg.evaluate("() => { const e=document.querySelector('.pr-dmenu').getBoundingClientRect(); return [Math.round(e.x),Math.round(e.y),Math.round(e.width),Math.round(e.height)] }"); print('menu rect', r)
        await pg.locator('.dm-b[data-k="walk"]').click(); await pg.wait_for_timeout(1500); print('after Walk ->', await scr())
        await pg.screenshot(path='/home/claude/hub/test/shots/door_walk.png')
        # 3) Picnic
        await room(); await pg.locator('.rm-ent.front').click(force=True); await pg.wait_for_timeout(500)
        await pg.locator('.dm-b.picnic-cta').click(); await pg.wait_for_timeout(1200)
        print('picker open', await pg.evaluate("() => !!document.querySelector('.pk-pick')"), 'menu hidden', await pg.evaluate("() => document.querySelector('.pr-dmenu').hidden"))
        await pg.screenshot(path='/home/claude/hub/test/shots/door_picnic.png')
        # 4) heart => inventory directly
        await room(); await pg.locator('.pr-bar .it[data-k="toys"]').click(); await pg.wait_for_timeout(700)
        print('inv open', await pg.evaluate("() => !document.querySelector('.pr-inv').hidden"), 'menu hidden', await pg.evaluate("() => document.querySelector('.pr-dmenu').hidden"))
        # 5) shade closes the door menu
        await room(); await pg.locator('.rm-ent.front').click(force=True); await pg.wait_for_timeout(400)
        await pg.mouse.click(200,700); await pg.wait_for_timeout(500); print('menu closed by outside tap', await pg.evaluate("() => document.querySelector('.pr-dmenu').hidden"), 'shade hidden', await pg.evaluate("() => document.querySelector('.pr-shade').hidden"))
        print(errs[:4]); await b.close()
asyncio.run(main())
