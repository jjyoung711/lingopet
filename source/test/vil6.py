import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
def ok(c, label, info=''): print(('PASS ' if c else 'FAIL ') + label + ('  ' + str(info) if info != '' else ''))
async def dismiss(pg):
    for _ in range(4):
        if await pg.locator('.tour-skip').count(): await pg.click('.tour-skip', force=True); await pg.wait_for_timeout(400)
        if await pg.locator('.pz-ok').count(): await pg.click('.pz-ok', force=True); await pg.wait_for_timeout(600)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 412, 'height': 892}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('hub-sfx', JSON.stringify({on:false,vol:0}))}catch(e){}")
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        try: await adopt(pg, 'dog', 3, 'Bo')
        except Exception as e: print('adopt note', str(e)[:80])
        await dismiss(pg)
        E = lambda e: pg.evaluate("() => " + e)
        await E("(__pet.S.coins.balance = 300)")
        await pg.click('.pr-map'); await pg.wait_for_timeout(1500)
        fp = await E("__vil.Village.freePlots(__pet.S).map(p => [p.x, p.y])")
        await E(f"__pet.buyHouse('op-vw-1', {fp[3][0]}, {fp[3][1]})")
        await pg.click('.vm-chip >> nth=1'); await pg.wait_for_timeout(300); await pg.click('.vc-go'); await pg.wait_for_timeout(2200)
        ok(await E("!!document.querySelector('.pr-empty')") and await E("__vil.Village.view() !== null"), 'viewing the vacant house')
        # shop keeps the viewed house
        await pg.click('.pr-nav button[data-k="shop"]'); await pg.wait_for_timeout(1500)
        ok(await E("__vil.Village.view() !== null"), 'shop keeps the house being decorated')
        await pg.go_back() if False else None
        # leave to study (briefcase) → view cleared
        sel = '#btnBack, .back, button[aria-label="Back"]'
        print('back btns', await pg.locator(sel).count())
        await pg.locator(sel).first.click(); await pg.wait_for_timeout(1500)
        ok(await E("!!document.querySelector('.pr-empty')") and await E("__vil.Village.view() !== null"), 'shop back → same vacant house room')
        await pg.click('.study-main'); await pg.wait_for_timeout(1500)
        ok(await E("__vil.Village.view() === null"), 'leaving to the study hub: viewed house reset to the pet\'s own house')
        await pg.evaluate("() => document.querySelector('#btnMe').click()")
        await pg.wait_for_timeout(1800)
        print('state', await E("({room: !!document.querySelector('.pr-room'), empty: !!document.querySelector('.pr-empty'), screen: document.querySelector('#app') && document.querySelector('#app').dataset.screen, txt: document.body.innerText.slice(0, 60)})"))
        ok(await E("!!document.querySelector('.pr-room')") and not await E("!!document.querySelector('.pr-empty')"), 'back in the room: pet\'s own house (not the vacant one)')
        print('errs', errs[:6])
        await b.close()
asyncio.run(main())
