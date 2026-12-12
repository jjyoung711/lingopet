"""Djungarian motion frames in the room (stage 20): wave / blink / smile / seed from the provided sheet.
   Still picture ↔ frames swap in the same frame (never both, never none), same place and size, frames in order,
   stopped at once by touching, care actions and leaving; the golden hamster has no frame layer."""
import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
from match1 import ok
from furn1 import state, put
from toyutil import room
U = 'http://127.0.0.1:8766/'
SAMPLE = """(ms) => new Promise((done) => { const out = []; const t0 = performance.now();
  const f = () => { const s = document.querySelector('.rm-dog .pet-spr'), c = document.querySelector('.rm-dog .pet-clip');
    const sv = getComputedStyle(s).visibility === 'visible', cv = c && !c.hidden && getComputedStyle(c).display !== 'none';
    const rs = s.getBoundingClientRect(), rc = c ? c.getBoundingClientRect() : rs;
    out.push({ sv, cv, f: c ? c.dataset.f : null, d: cv ? Math.max(Math.abs(rs.left - rc.left), Math.abs(rs.top - rc.top), Math.abs(rs.width - rc.width), Math.abs(rs.height - rc.height)) : 0 });
    if (performance.now() - t0 < ms) requestAnimationFrame(f); else done(out); }; requestAnimationFrame(f); })"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for W, H in [(390, 844), (1280, 860)]:
            ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=W < 800, is_mobile=W < 800)
            await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2600); await adopt(pg, 'hamster', 1, 'Dju')
            S = await state(pg); d = S['dog']; d['water'] = d['aff'] = d['petClean'] = d['roomClean'] = 100; d['food'] = 75; S['inv']['food'] = max(3, S['inv'].get('food', 0)); d['at'] = await pg.evaluate("() => Date.now()"); d['dust'] = []
            await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600); await room(pg)
            if await pg.locator('.pr-sleep').is_visible():
                await pg.click('.pr-clock'); await pg.wait_for_timeout(300); n = 0
                while await pg.locator('.pr-sleep').is_visible() and n < 24: await pg.click('.ck-b[data-d="1"]'); await pg.wait_for_timeout(120); n += 1
                await pg.mouse.click(60, 400); await pg.wait_for_timeout(300)
            await pg.wait_for_timeout(4500)
            st = await pg.evaluate("() => __clipState()"); ok(st['has'] and st['ready'], f'{W}px: Djungarian room has the frame layer, picture decoded before use', st)
            t = open('/home/claude/hub/src/clip_meta.js').read(); M = json.loads(t[t.index('{'):t.rindex('}') + 1])['djungarian']
            for name in ['wave', 'blink', 'smile', 'seed']:
                for _ in range(40):
                    if not (await pg.evaluate("() => __clipState().on")) and not await pg.evaluate("() => document.querySelector('.pr-bar').classList.contains('busy')"): break
                    await pg.wait_for_timeout(100)
                await pg.evaluate("() => { window.__walkBlock = true; }")
                for _ in range(30):
                    started = await pg.evaluate(f"() => __clip('{name}')")
                    if started: break
                    await pg.wait_for_timeout(120)
                smp = await pg.evaluate(SAMPLE, 2600 if name in ('wave', 'seed') else 1100)
                both = sum(1 for x in smp if x['sv'] and x['cv']); none = sum(1 for x in smp if not x['sv'] and not x['cv'])
                seq = []; on = False; end = None
                for k, x in enumerate(smp):
                    if x['cv']: on = True
                    elif on: end = k; break
                    if x['cv'] and (not seq or seq[-1] != int(x['f'])): seq.append(int(x['f']))
                smp = smp[:end] + smp[end:end + 1] if end else smp
                want = []
                for f in (M.get('seq') or {}).get(name, []):
                    if not want or want[-1] != f: want.append(f)
                ok(started and both == 0 and none == 0 and seq == want and max(x['d'] for x in smp) < 0.6 and end is not None and smp[-1]['sv'] and not smp[-1]['cv'],
                   f'{W}px {name}: frames {seq} in order, never two pictures / never empty, same box (max {max(x["d"] for x in smp):.2f}px), back to the still picture', (started, both, none, seq, want))
                if W == 390 and name == 'wave':
                    await pg.evaluate(f"() => __clip('wave')"); await pg.wait_for_timeout(330); await pg.screenshot(path='shots/dj2_wave.png')
                    await pg.wait_for_timeout(1500)
            # a second start while one is playing does nothing (no double frames)
            for _ in range(30):
                if await pg.evaluate("() => __clip('seed')"): break
                await pg.wait_for_timeout(120)
            dup = await pg.evaluate("() => [__clip('wave'), __clip('seed'), __clipState().on, (window.__clipLog || []).slice(-1)[0].name]")
            ok(dup == [False, False, 'seed', 'seed'], f'{W}px: starting again while a clip plays does nothing', dup)
            await pg.wait_for_timeout(1800)
            # interruptions
            await pg.wait_for_timeout(300); await pg.evaluate("() => __clip('seed')"); await pg.wait_for_timeout(250)
            box = await pg.evaluate("() => { const r = document.querySelector('.rm-dog .pet-clip').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.6]; }")
            await pg.mouse.move(box[0], box[1]); await pg.mouse.down(); await pg.wait_for_timeout(60)
            a = await pg.evaluate("() => [__clipState().on, document.querySelector('.rm-dog .pet-clip').hidden, getComputedStyle(document.querySelector('.rm-dog .pet-spr')).visibility]")
            await pg.mouse.up(); await pg.wait_for_timeout(400)
            ok(a == ['', True, 'visible'], f'{W}px: touching the pet stops the frames at once (still picture back)', a)
            await pg.evaluate("() => __clip('seed')"); await pg.wait_for_timeout(250)
            await pg.click('.pr-bar [data-k="food"]', force=True); await pg.wait_for_timeout(80)
            a = await pg.evaluate("() => [__clipState().on, document.querySelector('.rm-dog .pet-clip').hidden]")
            ok(a == ['', True], f'{W}px: feeding stops the frames at once', a)
            await pg.wait_for_timeout(8000)
            await pg.evaluate("() => __clip('seed')"); await pg.wait_for_timeout(250)
            await pg.click('#btnMenu'); await pg.wait_for_timeout(300); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(2500)
            ok(not errs, f'{W}px: leaving in the middle of a clip → no errors afterwards', errs[:3])
            await ctx.close()
        # golden hamster: no frame layer, nothing changes
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2600); await adopt(pg, 'hamster', 0, 'Gold'); await room(pg); await pg.wait_for_timeout(800)
        g = await pg.evaluate("() => [document.querySelectorAll('.rm-dog .pet-clip').length, __clipState().has, __clip('wave')]")
        ok(g == [0, False, False], 'golden hamster: no frame layer (its own pictures only)', g)
        await b.close()
asyncio.run(main())
