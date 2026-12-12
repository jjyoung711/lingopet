import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
THEME = sys.argv[1] if len(sys.argv) > 1 else 'forest'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 412, 'height': 892}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 3, 'Bo')
        T = THEME
        await mod(pg, f"""S.tutorialDone = true; S.coins.balance = 5000; S.dog.at = Date.now(); S.dog.petClean = 90; S.dog.food = 90; S.dog.water = 90; S.picnic = S.picnic || {{ v: 1, own: {{}}, scene: {{}}, visit: null, log: [] }};
          const ids = ['camp.{T}.tent', 'camp.{T}.chair', 'camp.{T}.rack', 'beach.{T}.parasol', 'beach.{T}.mat', 'beach.{T}.chair', 'beach.{T}.sandcastle']; ids.forEach(i => S.picnic.own[i] = 1);
          S.picnic.scene.camp = {{ init: 1, items: {{ 'camp.{T}.tent': {{ x: 0.3, y: 0.55 }}, 'camp.{T}.chair': {{ x: 0.75, y: 0.62 }}, 'camp.{T}.rack': {{ x: 0.82, y: 0.45 }}, 'camp.default.campfire': {{ x: 0.5, y: 0.8 }} }} }};
          S.picnic.scene.beach = {{ init: 1, items: {{ 'beach.{T}.parasol': {{ x: 0.3, y: 0.55 }}, 'beach.{T}.mat': {{ x: 0.65, y: 0.6 }}, 'beach.{T}.chair': {{ x: 0.25, y: 0.8 }}, 'beach.{T}.sandcastle': {{ x: 0.78, y: 0.85 }} }} }};""")
        await pg.evaluate("""() => { const k = 'korean-study-guest-v1', S = JSON.parse(localStorage.getItem(k)), now = Date.now(); S.dog.xp = { v: 70, seg: now, nx: now + 864e5, at: now, src: 'born', told: 1 }; localStorage.setItem(k, JSON.stringify(S)); }""")
        await pg.reload(); await pg.wait_for_timeout(1800)
        for dest in ('camp', 'beach'):
            await pg.evaluate("() => { try { window.__pet.picnicEnd(window.__pet.picnicNow().id); } catch (e) {} }"); await pg.wait_for_timeout(400)
            print(dest, await pg.evaluate(f"() => JSON.stringify(window.__picnic.go('{dest}').ok)")); await pg.wait_for_timeout(3500)
            await pg.screenshot(path=f'/tmp/theme_{THEME}_{dest}.png')
            print('items', await pg.evaluate("() => [...document.querySelectorAll('.pk-it[data-id]')].map(e => e.dataset.id).join(',')"))
            print('hearth img', await pg.evaluate("() => { const f = document.querySelector('.pk-it[data-id=\"camp.default.campfire\"] img'); return f ? f.src.split('/').slice(-3).join('/') : null }"))
        print('errs', errs[:5])
        await b.close()
asyncio.run(main())
