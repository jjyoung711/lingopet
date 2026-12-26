"""The furniture a hamster really uses, in every style: the sand bath (the pet walks to the tray, rolls in it and leaves) and a nap on the bed.
A style tray that picked the wrong tub shape shows as a pet rolling above or below the sand, so each run is also photographed.
usage: furn_use.py PORT [--shots DIR] [breed@stage ...]"""
import asyncio, sys, os, json
from playwright.async_api import async_playwright
import matrix as mx
a = sys.argv[1:]; PORT = a.pop(0); SHOTS = a.pop(a.index('--shots') + 1) if '--shots' in a else None
if SHOTS: a.remove('--shots'); os.makedirs(SHOTS, exist_ok=True)
PETS = a or ['hamster@young', 'hamster@baby', 'djungarian@young', 'djungarian@baby']; K = 'korean-study-guest-v1'
STYLES = os.environ.get('STYLES', 'basic,royal,modern,gothic,baroque,dancheong,brick_pop,cozy_cabin,pure_white,jungle_haven').split(',')
BOX = "s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}"
async def tap(pg, sel, done, tries=6):
    for _ in range(tries):      # furniture taps are ignored while a dialog is up or the pet is walking
        await pg.evaluate("()=>document.querySelectorAll('.al-ask button,.pm .pm-x').forEach(b=>b.click())"); await pg.wait_for_timeout(300)
        r = await pg.evaluate(BOX, sel)
        if not r: return False
        await pg.touchscreen.tap(r[0] + r[2] / 2, r[1] + r[3] * .6)
        for _ in range(12):
            await pg.wait_for_timeout(150)
            if await pg.evaluate(done): return True
        await pg.wait_for_timeout(900)
    return False
async def main():
    bad = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('LP_TEST_CHROMIUM'), args=['--disable-dev-shm-usage'])
        for pet in PETS:
            br, stage = pet.split('@'); sp = mx.SP[br]
            c = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True, service_workers='block'); await c.add_init_script(mx.INIT)
            await c.route('**/*', lambda r: r.continue_() if r.request.url.startswith((f'http://127.0.0.1:{PORT}/', 'data:', 'blob:')) else r.abort())
            pg = await c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='domcontentloaded'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300); await mx.adopt(pg)
            for st in STYLES:
                tag = f'{pet} {st}'
                await pg.evaluate(mx.SETUP, [K, br, sp, stage, 'none', 'baseline'])
                await pg.evaluate("k=>{const S=JSON.parse(localStorage.getItem(k));S.inv.sand=9;S.dog.petClean=60;S.rev++;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S))}", K)
                await mx.enter(pg); await pg.wait_for_timeout(900); ids = await pg.evaluate("s=>window.__furnSet(s)", st); await pg.wait_for_timeout(1200)
                await pg.evaluate("()=>document.querySelectorAll('.al-ask button,.pm .pm-x').forEach(b=>b.click())"); await pg.wait_for_timeout(400)
                tray = next((i for i in ids if '.sandbath.' in i), None); bed = next((i for i in ids if '.bed.' in i), None)
                if not tray: bad.append(f'{tag}: no sand bath in this style'); continue
                # nap on the bed of this style (first: a pet fresh from the sand bath shakes itself and may nap where it stands)
                if bed:
                    for _ in range(2):
                        await pg.evaluate("()=>window.__petNap(false)"); await pg.wait_for_timeout(1300); await pg.evaluate("()=>window.__petNap(true)")
                        for _ in range(60):
                            await pg.wait_for_timeout(150)
                            if await pg.evaluate("()=>window.__onBed"): break
                        on = await pg.evaluate("()=>window.__onBed")
                        if on: break
                    await pg.wait_for_timeout(1800)
                    if on != bed: bad.append(f'{tag}: asleep on {on}, not on {bed}')
                    elif SHOTS:
                        r = await pg.evaluate(BOX, f'.pr-stage .f-item[data-id="{bed}"]')
                        await pg.screenshot(path=f'{SHOTS}/{br}-{stage}-{st}-bed.png', clip=dict(x=max(0, r[0] - 40), y=max(0, r[1] - 90), width=r[2] + 80, height=r[3] + 120))
                    await pg.evaluate("()=>window.__petNap(false)"); await pg.wait_for_timeout(1500)
                # sand bath
                if not await tap(pg, f'.pr-stage .f-item[data-id="{tray}"]', "()=>!!document.querySelector('canvas[data-sand-bath]')"): bad.append(f'{tag}: the sand bath did not start')
                else:
                    t0 = asyncio.get_event_loop().time(); marks = [.5, 1.1, 1.8]; gone = False
                    for i in range(200):
                        await pg.wait_for_timeout(60); t = asyncio.get_event_loop().time() - t0
                        if not await pg.locator('canvas[data-sand-bath]').count(): gone = True; break
                        if SHOTS and marks and t >= marks[0]:
                            r = await pg.evaluate(BOX, f'.pr-stage .f-item[data-id="{tray}"]'); m = marks.pop(0)
                            await pg.screenshot(path=f'{SHOTS}/{br}-{stage}-{st}-sand{len(marks)}.png', clip=dict(x=max(0, r[0] - 60), y=max(0, r[1] - 110), width=r[2] + 120, height=r[3] + 140))
                    if not gone: bad.append(f'{tag}: the sand bath never finished')
                    elif t < 1.2: bad.append(f'{tag}: the sand bath lasted only {t:.1f}s')      # the domed trays play the short roll (about 1.5s)
                if errs: bad.append(f'{tag}: page error {errs[0]}'); errs.clear()
                print(tag, 'tray', tray, 'bed', bed, flush=True)
            await c.close()
        await b.close()
    print('FAILED' if bad else 'ok', len(bad)); [print('  ', x) for x in bad[:60]]; sys.exit(1 if bad else 0)
asyncio.run(main())
