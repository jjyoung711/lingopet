"""pet motion: per-frame position and body transform during walks, turning, and the feeding swap (old build vs new build compare via URL arg)"""
import asyncio, json, sys, statistics
from playwright.async_api import async_playwright
from coins import adopt
from fakevoice import FAKE
SAMPLER = """() => { window.__mv = []; const d = document.querySelector('.rm-dog'), body = d.querySelector('.pet-body'), flip = d.querySelector('.rm-flip'), stage = document.querySelector('.pr-stage');
  const t0 = performance.now(); const f = () => { const r = d.getBoundingClientRect(), s = stage.getBoundingClientRect(), lay = [...document.querySelectorAll('.pr-actl')].filter(e => e.style.visibility !== 'hidden' && getComputedStyle(e).opacity > 0.02).length;
    window.__mv.push({ t: +(performance.now() - t0).toFixed(1), x: +(r.left - s.left + r.width / 2).toFixed(2), body: getComputedStyle(body).transform, hop: getComputedStyle(d.querySelector('.rm-hop')).transform, hcls: d.querySelector('.rm-hop').className, cls: body.className, flip: getComputedStyle(flip).transform, dog: getComputedStyle(d).visibility, lay });
    if (!window.__mvStop) requestAnimationFrame(f); }; requestAnimationFrame(f); }"""
async def main():
    url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8766/index.html'
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(url); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 1, 'Bo'); await pg.wait_for_timeout(4000)
        await pg.evaluate(SAMPLER)
        await pg.evaluate("() => __petMove(0.2, false)"); await pg.wait_for_timeout(2600)
        await pg.evaluate("() => __petMove(0.8, true)"); await pg.wait_for_timeout(2400)
        await pg.evaluate("() => { __petMove(0.3, false); setTimeout(() => __petMove(0.7, false), 600); }"); await pg.wait_for_timeout(3200)
        await pg.evaluate("() => { window.__mvStop = true; }")
        mv = await pg.evaluate("() => window.__mv")
        xs = [m['x'] for m in mv]; dx = [b2 - a2 for a2, b2 in zip(xs, xs[1:])]
        jumps = [(mv[i]['t'], round(d, 1)) for i, d in enumerate(dx) if abs(d) > 9]
        # body transform right before and after each walk ends (snap = big change in one frame)
        def ty(tr):
            if tr in ('none', ''): return 0.0
            v = [float(z) for z in tr[tr.index('(') + 1:-1].split(',')]; return v[5] if len(v) == 6 else 0.0
        snaps = []
        for i in range(1, len(mv)):
            if ('step' in mv[i - 1]['hcls']) != ('step' in mv[i]['hcls']):
                snaps.append(round(abs(ty(mv[i]['body']) - ty(mv[i - 1]['body'])) + abs(ty(mv[i]['hop']) - ty(mv[i - 1]['hop'])), 2))
        moving = [d for d in dx if abs(d) > 0.05]
        print(json.dumps({'frames': len(mv), 'moving_frames': len(moving), 'max_step_px': round(max(abs(d) for d in dx), 1), 'jumps_over_9px': jumps[:6], 'body_snap_px_at_walk_start_end': snaps, 'errors': errs[:2]}))
        await b.close()
asyncio.run(main())
