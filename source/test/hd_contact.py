import asyncio, sys, io, json
from playwright.async_api import async_playwright
from coins import adopt, INIT as I0
from PIL import Image
INIT = I0 + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {}"
br, stage, kind = sys.argv[1], sys.argv[2], sys.argv[3]
PORT = sys.argv[4] if len(sys.argv) > 4 else '8766'
SETUP = """const now = Date.now(); S.dog.breed = '%s'; S.dog.born = now; S.dog.at = now; S.dog.petClean = 90; S.dog.food = 30; S.dog.water = 30; S.dog.aff = 50; S.dog.status = 'home'; S.dog.xp = %s; S.inv = S.inv || {}; S.inv.food = 9; S.inv.water = 9; S.tutorialDone = true; delete S.dog.outfit; S.home = S.home || {}; S.home.dog = { created: now, items: { 'dog.bowls.free': { sp: 'dog', slot: 'dish', at: now } } };"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(700); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 1, 'Bebe')
        xp = "{v:80,seg:now,nx:now+864e5,at:now,src:'born',told:1}" if stage == 'young' else "{v:5,seg:now,nx:now+864e5,at:now,src:'born',told:1}"
        key = await pg.evaluate("() => Object.keys(localStorage).find(k => (localStorage.getItem(k)||'').includes('\"dog\"')) || ''")
        await pg.evaluate("([k, body]) => { const S = JSON.parse(localStorage.getItem(k)); (new Function('S', body))(S); S.rev++; window.__skipExitSave = true; localStorage.setItem(k, JSON.stringify(S)); }", [key, SETUP % (br, xp)])
        await pg.reload(); await pg.wait_for_timeout(900)
        await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(2600)
        await pg.add_style_tag(content='.pr-msg,.bubble,.pr-hud{display:none!important}')
        await pg.evaluate("() => { window.__feed = {}; }")
        await pg.locator(f'.pr-bar .it[data-k="{kind}"]').click(force=True)
        shots = {}
        for i in range(80):
            await pg.wait_for_timeout(100)
            st = await pg.evaluate("() => { const hd = document.querySelector('.pet-clip.hd'); const c = document.querySelector('.pet-clip:not(.hd)'); return { hd: hd && !hd.hidden, f: c && c.dataset.f, fr: (window.__feed||{}).frames||'' }; }")
            if st['hd'] and st['f'] in ('27','35') and 'hd' not in shots:
                r = await pg.evaluate("() => { const d = document.querySelector('.rm-dog').getBoundingClientRect(); return [d.x, d.y, d.width, d.height]; }")
                clip = {'x': max(0, r[0] - 10), 'y': r[1] - 10, 'width': min(390 - max(0, r[0] - 10), r[2] + 20), 'height': r[3] + 20}
                shots['hd'] = Image.open(io.BytesIO(await pg.screenshot(clip=clip))).convert('RGB')
                await pg.evaluate("() => { const hd = document.querySelector('.pet-clip.hd'); hd.hidden = true; document.querySelector('.pet-clip:not(.hd)').style.visibility = 'visible'; }"); await pg.wait_for_timeout(120)
                shots['atlas'] = Image.open(io.BytesIO(await pg.screenshot(clip=clip))).convert('RGB'); shots['f'] = st['f']
                break
        print('state', st, 'errs', errs[:2])
        if shots:
            a, c = shots['atlas'], shots['hd']; w, h = a.size; s = Image.new('RGB', (w * 2 + 10, h), 'white'); s.paste(a, (0, 0)); s.paste(c, (w + 10, 0)); s.save(f'/tmp/hdc_{br}_{stage}_{kind}.png'); print('saved', s.size, 'frame', shots['f'])
        await b.close()
asyncio.run(main())
