"""Village: a house entered from the map (not the pet's own) — Back (top-left button AND phone back) returns to the map, never closes the app.
   Also: the '방문하기' label on the visit button of a non-resident house (icon only on the resident house)."""
import asyncio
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
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        try: await adopt(pg, 'dog', 3, 'Bo')
        except Exception as e: print('adopt note', str(e)[:80])
        await dismiss(pg)
        E = lambda e: pg.evaluate("() => " + e)
        scr = lambda: pg.evaluate("() => document.querySelector('#app').dataset.screen")
        await E("(__pet.S.coins.balance = 300)")
        await pg.click('.pr-map'); await pg.wait_for_timeout(1500)
        fp = await E("__vil.Village.freePlots(__pet.S).map(p => [p.x, p.y])")
        await E(f"__pet.buyHouse('op-vw-1', {fp[3][0]}, {fp[3][1]})")
        await pg.wait_for_timeout(600)
        chips = await pg.locator('.vm-chip').count()
        labels = await E("[...document.querySelectorAll('.vc-go')].map(b => [b.textContent.trim(), b.className])")
        await pg.click('.vm-chip >> nth=1'); await pg.wait_for_timeout(300)
        lab = await E("(() => { const b = document.querySelector('.vc-go'); return [b.textContent.trim(), b.classList.contains('vis'), b.getAttribute('aria-label')]; })()")
        ok(lab[0] == '방문하기' and lab[1], 'non-resident house card: the button says 방문하기', lab)
        await pg.screenshot(path='/tmp/shots/v7_card.png')
        await pg.click('.vc-go'); await pg.wait_for_timeout(2200)
        ok(await E("!!document.querySelector('.pr-empty')") and await scr() == 'room', 'in the other house (room screen, vacant)', await scr())
        ok(await E("!document.querySelector('#btnBack').hidden"), 'top-left Back button is shown there')
        await pg.click('#btnBack'); await pg.wait_for_timeout(1200)
        ok(await scr() == 'village', 'Back button → the village map', await scr())
        await pg.click('.vm-chip >> nth=1'); await pg.wait_for_timeout(300); await pg.click('.vc-go'); await pg.wait_for_timeout(2000)
        ok(await E("!!document.querySelector('.pr-empty')"), 'entered the other house again')
        url0 = pg.url
        await pg.go_back(); await pg.wait_for_timeout(1500)
        ok(await scr() == 'village' and pg.url.startswith('http://127.0.0.1:8766'), 'phone Back → the village map (app still open)', [await scr(), pg.url])
        await pg.go_back(); await pg.wait_for_timeout(1500)
        ok(await scr() == 'room' and not await E("!!document.querySelector('.pr-empty')"), 'phone Back again → the pet\'s own room', await scr())
        print('errs', errs[:6])
        await b.close()
asyncio.run(main())
