"""Phone-size (dsf 3) idle -> water -> idle crops of the pet for before/after. usage: hd_zoom.py PORT OUTDIR breed:stage,..."""
import asyncio, sys, json, time, io, os
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT as INIT0
from PIL import Image
INIT = INIT0 + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {}"
PORT = sys.argv[1]; OUT = sys.argv[2]; COMBOS = [c.split(':') for c in sys.argv[3].split(',')]; os.makedirs(OUT, exist_ok=True)
SETUP = """const now = Date.now(); const br = '%(br)s', sp = 'dog';
S.dog.breed = br; S.dog.born = now; S.dog.at = now; S.dog.petClean = 90; S.dog.food = 30; S.dog.water = 30; S.dog.aff = 50; S.dog.status = 'home';
S.dog.xp = %(xp)s; S.inv = S.inv || {}; S.inv.food = 9; S.inv.water = 9; S.tutorialDone = true; delete S.dog.outfit;
S.home = S.home || {}; S.home[sp] = { created: now, items: { 'dog.bowls.free': { sp, slot: 'dish', at: now } } };"""
RECT = "() => { const d = document.querySelector('.rm-dog'); if (!d) return null; const r = d.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }"
FEED = "() => ({ ph: (window.__feed||{}).phase || '' })"
CW, CH = 150, 140
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page()
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(700); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 1, 'Bebe')
        for br, stage in COMBOS:
            xp = "{v:80,seg:now,nx:now+864e5,at:now,src:'born',told:1}" if stage == 'young' else "{v:5,seg:now,nx:now+864e5,at:now,src:'born',told:1}"
            key = await pg.evaluate("() => Object.keys(localStorage).find(k => (localStorage.getItem(k)||'').includes('\"dog\"')) || ''")
            await pg.evaluate("([k, body]) => { const S = JSON.parse(localStorage.getItem(k)); (new Function('S', body))(S); S.rev++; window.__skipExitSave = true; localStorage.setItem(k, JSON.stringify(S)); }", [key, SETUP % {'br': br, 'xp': xp}])
            await pg.reload(); await pg.wait_for_timeout(900)
            await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(2600)
            await pg.add_style_tag(content='.pr-msg,.bubble,.pr-hud{display:none!important}')
            r0 = await pg.evaluate(RECT); cx = r0[0] + r0[2] / 2; cy = r0[1] + r0[3] / 2
            async def snap():
                rr = await pg.evaluate(RECT); x = max(0, min(390 - CW, rr[0] + rr[2] / 2 - CW / 2)); y = max(0, rr[1] + rr[3] / 2 - CH / 2 - 8)
                return Image.open(io.BytesIO(await pg.screenshot(clip={'x': x, 'y': y, 'width': CW, 'height': CH}))).convert('RGB')
            await pg.wait_for_function("() => !document.querySelector('.pr-bar').classList.contains('busy')", timeout=8000)
            frames = [('idle', await snap())]
            await pg.evaluate("() => { window.__feed = {}; }")
            await pg.locator('.pr-bar .it[data-k=\"water\"]').click(force=True); t0 = time.time(); n = 0
            while time.time() - t0 < 14:
                await pg.wait_for_timeout(90); ph = (await pg.evaluate(FEED))['ph']; n += 1
                if ph and ph != 'done': frames.append((ph, await snap()))
                if ph == 'done': break
            await pg.wait_for_timeout(2500); frames.append(('idle2', await snap()))
            tag = f'{br}_{stage}'; keep = [frames[0]] + frames[1:-1] + [frames[-1]]
            if len(keep) > 14: mid = keep[1:-1]; idx = [round(i * (len(mid) - 1) / 11) for i in range(12)]; keep = [keep[0]] + [mid[i] for i in idx] + [keep[-1]]
            for i, (ph, im) in enumerate(keep): im.save(f'{OUT}/{tag}_{i:02d}_{ph}.webp', quality=92)
            print(tag, len(frames), '->', len(keep), flush=True)
        await b.close()
asyncio.run(main())
