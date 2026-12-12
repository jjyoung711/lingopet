import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
SP, NTH = (sys.argv[1], int(sys.argv[2])) if len(sys.argv) > 2 else ('dog', 3)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 412, 'height': 892}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        pg = await ctx.new_page(); await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, SP, NTH, 'Bo')
        await mod(pg, "S.tutorialDone = true; S.coins.balance = 900; S.dog.at = Date.now(); S.dog.petClean = 90; S.dog.food = 90; S.dog.water = 90;")
        await pg.evaluate("""() => { const k = 'korean-study-guest-v1', S = JSON.parse(localStorage.getItem(k)), now = Date.now(); S.dog.xp = { v: 70, seg: now, nx: now + 864e5, at: now, src: 'born', told: 1 };
          S.picnic = S.picnic || { v: 1, own: {}, scene: {}, visit: null, log: [] }; S.picnic.own['beach.green.sandcastle'] = 1; S.picnic.scene.beach = { init: 1, items: { 'beach.green.sandcastle': { x: 0.78, y: 0.82 } } }; localStorage.setItem(k, JSON.stringify(S)); }""")
        await pg.reload(); await pg.wait_for_timeout(1800)
        print(await pg.evaluate("() => JSON.stringify(window.__picnic.go('beach'))"))
        await pg.wait_for_timeout(2500)
        INFO = """() => { const sc = window.__picnic.scene(); const pe = document.querySelector('.pk-pet'), it = document.querySelector('.pk-it[data-id]'); const r = pe.getBoundingClientRect(), r2 = it.getBoundingClientRect();
          return JSON.stringify({ petZ: pe.style.zIndex, itZ: it.style.zIndex, pet: [r.left|0, r.top|0, r.right|0, r.bottom|0], castle: [r2.left|0, r2.top|0, r2.right|0, r2.bottom|0], ids: [...document.querySelectorAll('.pk-it[data-id]')].map(e=>e.dataset.id) }); }"""
        print('before', await pg.evaluate(INFO))
        await pg.screenshot(path='/tmp/beach0.png')
        await pg.evaluate("() => { const h = document.querySelector('.pk-hit[data-id]'); h.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true, pointerId: 1, clientX: 300, clientY: 700})); h.dispatchEvent(new PointerEvent('pointerup', {bubbles: true, pointerId: 1, clientX: 300, clientY: 700})); h.click(); }")
        for i, t in enumerate([1500, 1500, 1500, 1500, 1500, 1500, 3000, 3000]):
            await pg.wait_for_timeout(t); print(i, await pg.evaluate(INFO))
            if i in (1, 3, 5, 7): await pg.screenshot(path=f'/tmp/beach{i}.png')
        await b.close()
asyncio.run(main())
