"""record the room for a few seconds (pet greeting run + idle) → /tmp/petv/*.webm"""
import asyncio, shutil, os, sys
from playwright.async_api import async_playwright
from coins import adopt
from fakevoice import FAKE
async def main():
    sp = sys.argv[1] if len(sys.argv) > 1 else 'dog'
    shutil.rmtree('/tmp/petv', ignore_errors=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True, is_mobile=True, record_video_dir='/tmp/petv', record_video_size={'width': 390, 'height': 844})
        await ctx.add_init_script(FAKE); pg = await ctx.new_page()
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600); await adopt(pg, sp, 1, 'Bo')
        await pg.evaluate("() => { window.__mv = []; const d = document.querySelector('.rm-dog'); if (!d) return; const t0 = performance.now(); const f = () => { const r = d.getBoundingClientRect(); window.__mv.push([Math.round(performance.now() - t0), +r.left.toFixed(1), d.querySelector('.pet-body').className]); if (performance.now() - t0 < 14000) requestAnimationFrame(f); }; requestAnimationFrame(f); }")
        await pg.wait_for_timeout(14500)
        mv = await pg.evaluate("() => window.__mv")
        moves = [m for a, m in zip(mv, mv[1:]) if abs(m[1] - a[1]) > 0.05]
        print('frames', len(mv), 'moving frames', len(moves), 'screen', await pg.evaluate("() => document.querySelector('#app').dataset.screen"))
        if moves: print(moves[:3], moves[-3:])
        await ctx.close(); await b.close()
    print(os.listdir('/tmp/petv'))
asyncio.run(main())
