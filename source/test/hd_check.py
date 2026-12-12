import asyncio, sys, json, io
from playwright.async_api import async_playwright
from coins import adopt, INIT as INIT0
from PIL import Image, ImageChops
INIT = INIT0 + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {}"
SETUP = "S.dog.breed = '%(br)s'; const now = Date.now(); S.dog.born = now; S.dog.at = now; S.dog.petClean = 90; S.dog.food = 80; S.dog.water = 80; S.dog.aff = 50; S.dog.status = 'home'; S.dog.xp = %(xp)s; S.tutorialDone = true; delete S.dog.outfit;"
async def meas(b, br, stage):
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
    await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(700); await pg.mouse.click(5, 300)
    await adopt(pg, 'dog', 1, 'Bebe')
    xp = "{v:80,seg:now,nx:now+864e5,at:now,src:'born',told:1}" if stage == 'young' else "{v:5,seg:now,nx:now+864e5,at:now,src:'born',told:1}"
    key = await pg.evaluate("() => Object.keys(localStorage).find(k => (localStorage.getItem(k)||'').includes('\"dog\"')) || ''")
    await pg.evaluate("([k, body]) => { const S = JSON.parse(localStorage.getItem(k)); (new Function('S', body))(S); S.rev++; window.__skipExitSave = true; localStorage.setItem(k, JSON.stringify(S)); }", [key, SETUP % {'br': br, 'xp': xp}])
    await pg.reload(); await pg.wait_for_timeout(900)
    await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(3000)
    await pg.add_style_tag(content='.pr-msg,.pr-say,.pr-bubble,.pr-hud{display:none!important}')
    st = await pg.evaluate("() => { const s = document.querySelector('.rm-dog .pet-spr'); if (!s) return null; const cs = getComputedStyle(s); return { hd: s.hasAttribute('data-room-hd'), img: cs.backgroundImage.slice(-40), size: cs.backgroundSize, w: s.getBoundingClientRect().width, h: s.getBoundingClientRect().height, expr: s.dataset.expr }; }")
    box = await pg.evaluate("() => { const r = document.querySelector('.rm-dog').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }")
    clip = {'x': max(0, box[0] - 30), 'y': box[1] - 30, 'width': box[2] + 60, 'height': box[3] + 60}
    async def ink():
        a = Image.open(io.BytesIO(await pg.screenshot(clip=clip))).convert('RGB')
        await pg.evaluate("() => { document.querySelector('.rm-dog').style.visibility = 'hidden'; }"); await pg.wait_for_timeout(100)
        c = Image.open(io.BytesIO(await pg.screenshot(clip=clip))).convert('RGB')
        await pg.evaluate("() => { document.querySelector('.rm-dog').style.visibility = ''; }")
        d = ImageChops.difference(a, c).convert('L').point(lambda v: 255 if v > 30 else 0); bb = d.getbbox()
        return a, [round(v / 2, 1) for v in bb] if bb else None
    a_hd, bb_hd = await ink()
    await pg.evaluate("() => { const s = document.querySelector('.rm-dog .pet-spr'); window.__hdstyle = s.getAttribute('style'); s.removeAttribute('data-room-hd'); }"); await pg.wait_for_timeout(150)
    a_old, bb_old = await ink()
    a_hd.save(f'shots/hd_{br}_{stage}_hd.png'); a_old.save(f'shots/hd_{br}_{stage}_old.png')
    await ctx.close()
    return {'br': br, 'stage': stage, 'state': st, 'bbox_hd': bb_hd, 'bbox_old': bb_old, 'errs': errs[:2]}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for br, stg in [('capybara','baby'),('capybara','young'),('panda','baby'),('panda','young'),('red_panda','baby'),('red_panda','young'),('white_poodle','baby'),('white_poodle','young')]:
            try: print(json.dumps(await meas(b, br, stg)))
            except Exception as e: print(br, stg, 'ERR', str(e)[:120])
        await b.close()
asyncio.run(main())
