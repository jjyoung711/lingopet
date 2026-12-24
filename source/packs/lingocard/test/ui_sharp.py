"""카드 그림 선명도: 화면에 그려지는 크기(기기 픽셀)와 원본 크기를 비교 — 원본보다 크게 늘려 그리는 곳이 있는지. 새 2성(1060px)과 옛 카드(1512px) 모두.
usage: sharp.py PORT OUTDIR"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
port, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
CASES = [('phone 390x844 @3x', 390, 844, 3, True), ('small phone 320x568 @2x', 320, 568, 2, True), ('tablet 820x1180 @2x', 820, 1180, 2, True), ('PC 1366x768 @1x', 1366, 768, 1, False), ('PC 1920x1080 @2x', 1920, 1080, 2, False)]
M = """(dpr) => { const out = { n: 0, x1: 0, maxDev: 0, maxDevX1: 0, worst: 0, worstX1: 0, where: '' };
  for (const im of document.querySelectorAll('.card img.art')) { const r = im.getBoundingClientRect(); if (!r.width || !im.naturalWidth) continue; const x1 = im.closest('.card').classList.contains('x1');
    const dev = r.width * dpr, k = dev / im.naturalWidth; out.n++; if (x1) out.x1++; out.maxDev = Math.max(out.maxDev, Math.round(dev)); if (x1) out.maxDevX1 = Math.max(out.maxDevX1, Math.round(dev));
    if (k > out.worst) { out.worst = +k.toFixed(3); out.where = (im.closest('#pick2') ? 'pick' : im.closest('#hand') ? 'hand' : im.closest('#shelf') ? 'shelf' : im.closest('dialog') ? 'dialog' : 'other') + ' ' + Math.round(r.width) + 'css'; } if (x1 && k > out.worstX1) out.worstX1 = +k.toFixed(3); }
  return out; }"""
async def main():
    res = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-dev-shm-usage'])
        for name, W, H, D, mob in CASES:
            ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=D, has_touch=mob, is_mobile=mob and W < 700, service_workers='block')
            await ctx.add_init_script("try{localStorage.setItem('lp-lang','ko');localStorage.setItem('lingopet.lingocard.tut','1')}catch(e){}")
            pg = await ctx.new_page(); await pg.goto(f'http://127.0.0.1:{port}/lingocard/game/play-lp01.html'); await pg.wait_for_timeout(800)
            await pg.click('#go-ai'); await pg.wait_for_timeout(300); await pg.click('#ai-2'); await pg.click('#ai-start')
            await pg.wait_for_function("() => !document.querySelector('.intro')", timeout=30000); await pg.wait_for_timeout(500)
            agg = {'n': 0, 'x1': 0, 'maxDev': 0, 'maxDevX1': 0, 'worst': 0, 'worstX1': 0, 'where': ''}; shot = False
            await pg.click('#act-mull'); await pg.wait_for_timeout(600)
            for _ in range(400):
                v = await pg.evaluate("() => { const v = __lc.view; return v && { phase: v.phase, me: v.me, cur: v.cur, busy: __lc.busy, turn: v.turn, x1: [...document.querySelectorAll('#pick2 .card.x1')].length } }")
                if not v or v['phase'] == 'over' or v['turn'] >= 16: break
                m = await pg.evaluate(M, D)
                for k in ('n', 'x1'): agg[k] += m[k]
                for k in ('maxDev', 'maxDevX1', 'worstX1'): agg[k] = max(agg[k], m[k])
                if m['worst'] > agg['worst']: agg['worst'] = m['worst']; agg['where'] = m['where']
                if v['phase'] == 'draw' and v['cur'] == v['me'] and not v['busy']:
                    if v['x1'] and not shot: shot = True; await pg.wait_for_timeout(500); await pg.locator('#pick2').screenshot(path=f'{OUT}/sharp-{W}x{H}@{D}x-pick.png')
                    await pg.locator('#pick2 .card').first.click(force=True); await pg.wait_for_timeout(250); continue
                if v['phase'] == 'play' and v['cur'] == v['me'] and not v['busy']:
                    mv = await pg.evaluate("() => __lc.hint ? __lc.hint() : null")
                    if mv:
                        await pg.evaluate("() => { const b = document.querySelector('#shelf .card.sel'); if (b) b.click(); document.querySelectorAll('#hand .card.sel').forEach(e => e.click()); }")
                        if mv['kind'] == 'tidy': await pg.click(f'#hand .card[data-id="{mv["hand"][0]}"]', force=True)
                        await pg.click(f'#shelf .card[data-id="{mv["shelf"]}"]', force=True); await pg.wait_for_timeout(80); await pg.click('#act-' + mv['kind'])
                await pg.wait_for_timeout(140)
            await pg.screenshot(path=f'{OUT}/sharp-{W}x{H}@{D}x-screen.jpg', type='jpeg', quality=88)
            res[name] = agg; print(name, json.dumps(agg), flush=True); await ctx.close()
        await b.close()
    json.dump(res, open(f'{OUT}/sharpness.json', 'w'), indent=1)
    worst = max(v['worst'] for v in res.values()); print('SHARP', 'OK' if worst <= 1.0 else 'UPSCALED', 'largest drawn/native =', worst)
asyncio.run(main())
