import asyncio, sys
sys.path.insert(0,'/home/claude/hub/test')
from coins import adopt, INIT, URL
from furn1 import state, put
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(1200); await pg.mouse.click(5,300)
        await adopt(pg)
        if await pg.locator('.tour-skip').count():
            await pg.click('.tour-skip'); await pg.wait_for_timeout(400)
        scr = lambda: pg.get_attribute('#app','data-screen')
        async def room():
            for _ in range(4):
                if await scr() == 'room': break
                if await pg.locator('#btnBack:not([hidden])').count(): await pg.evaluate("() => document.getElementById('btnBack').click()")
                else: await pg.evaluate("() => document.getElementById('btnMe').click()")
                await pg.wait_for_timeout(1400)
            if await pg.locator('.tour-skip').count(): await pg.click('.tour-skip'); await pg.wait_for_timeout(300)
        async def setstreak(n):
            S = await state(pg); import datetime as _d; _t=_d.date.fromisoformat(tz); S['streak']={'n':min(n,3),'last':tz,'days':[(_t-_d.timedelta(days=i)).isoformat() for i in range(n)],'rewards':[]}; await put(pg,S); await pg.reload(); await pg.wait_for_timeout(2800)
            await room()
        tz = await pg.evaluate("() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }")
        # lit flame
        for n in (3,12):
            await setstreak(n)
            await pg.locator('.streak-cta').screenshot(path=f'/tmp/flame{n}.png')
            print('flame', n, await pg.get_attribute('.streak-cta','aria-label'))
        # heart menu
        await pg.click('.it[data-k="toys"]'); await pg.wait_for_timeout(500)
        await pg.screenshot(path='/tmp/aff_menu.png')
        print('menu open', await pg.locator('.pr-aff:not([hidden])').count(), 'expanded', await pg.get_attribute('.it[data-k="toys"]','aria-expanded'))
        await pg.click('.pr-aff .af-b[data-k="toy"]'); await pg.wait_for_timeout(600)
        print('after Toy: inv open', await pg.locator('.pr-inv.open').count(), 'menu', await pg.locator('.pr-aff:not([hidden])').count(), 'shade', await pg.locator('.pr-shade.open').count())
        await pg.screenshot(path='/tmp/aff_toy.png')
        await pg.click('.pr-shade', position={'x':200,'y':200}, force=True); await pg.wait_for_timeout(500)
        print('closed by shade: inv', await pg.locator('.pr-inv.open').count(), 'shade hidden', await pg.evaluate("document.querySelector('.pr-shade').hidden"))
        # heart -> outside tap closes
        await pg.click('.it[data-k="toys"]'); await pg.wait_for_timeout(300)
        await pg.click('.pr-shade', position={'x':200,'y':200}, force=True); await pg.wait_for_timeout(300)
        print('menu closed by outside tap:', await pg.locator('.pr-aff:not([hidden])').count()==0)
        # heart -> walk
        await pg.click('.it[data-k="toys"]'); await pg.wait_for_timeout(300)
        await pg.click('.pr-aff .af-b[data-k="walk"]'); await pg.wait_for_timeout(1200)
        print('after Walk screen:', await scr(), '| leash card', await pg.locator('.lsh-buy').count(), '| bag', await pg.locator('.wk-bagc').count())
        await pg.screenshot(path='/tmp/aff_walk.png')
        # back to room, streak -> stats
        await room()
        await pg.click('.streak-cta'); await pg.wait_for_timeout(1000)
        print('after streak tap:', await scr(), await pg.locator('.stats').count())
        await pg.screenshot(path='/tmp/streak_stats.png')
        await room()
        # bath button
        await pg.click('.it[data-k="shampoo"]'); await pg.wait_for_timeout(1500)
        print('after bath tap:', await scr())
        await room()
        # settings menu
        await pg.click('#btnMenu'); await pg.wait_for_timeout(400)
        print('menu rows:', await pg.evaluate("[...document.querySelectorAll('.mm-row')].map(e=>e.textContent.trim())"))
        await pg.screenshot(path='/tmp/menu.png')
        print('errs', errs)
        await b.close()
asyncio.run(main())
