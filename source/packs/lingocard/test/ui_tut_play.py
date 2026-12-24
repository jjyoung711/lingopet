"""튜토리얼 새 두 쪽(3: 시작할 때 바꾸기, 8: 두 장 중 한 장)을 움직임 켠 채로 끝까지 재생하며 캡처. usage: tutplay.py PORT OUTDIR [W,H] [lang]"""
import asyncio, os, sys
from playwright.async_api import async_playwright
port, OUT = sys.argv[1], sys.argv[2]; W, H = [int(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '390,844').split(',')]; LANG = sys.argv[4] if len(sys.argv) > 4 else 'ko'
os.makedirs(OUT, exist_ok=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-dev-shm-usage'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=1, has_touch=True, is_mobile=W < 700, service_workers='block')
        await ctx.add_init_script(f"try{{localStorage.setItem('lp-lang','{LANG}')}}catch(e){{}}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('CON ' + m.text[:200]) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{port}/lingocard/game/play-lp01.html'); await pg.wait_for_timeout(900)
        await pg.click('#tut-open'); await pg.wait_for_timeout(1500)
        caps = {}
        for target, total in ((2, 21000), (7, 24000)):
            for _ in range(12):
                cur = await pg.evaluate("() => { const pgs = [...document.querySelectorAll('#tut .tut-pages > *')]; return pgs.findIndex(p => { const r = p.getBoundingClientRect(); return r.top > -5 && r.top < innerHeight / 2; }); }")
                if cur == target: break
                await pg.evaluate("() => document.querySelector('#tut .tut-bot .action').click()"); await pg.wait_for_timeout(1100)
            await pg.evaluate("() => document.querySelector('#tut .tut-top .tut-ic').click()"); t = 0; seen = []      # 다시 보기(↻)로 처음부터
            while t <= total:
                c = await pg.evaluate(f"() => document.querySelectorAll('#tut .tut-pages > *')[{target}].querySelector('.tut-cap').textContent.trim()")
                if c not in seen: seen.append(c)
                if t % 1500 == 0: await pg.screenshot(path=f'{OUT}/play-{W}x{H}-{LANG}-p{target + 1:02d}-{t // 100:03d}.jpg', type='jpeg', quality=70)
                await pg.wait_for_timeout(500); t += 500
            caps[target + 1] = seen; print('page', target + 1, 'captions', len(seen)); [print('   ', s) for s in seen]
        print('errors', errs)
        await b.close()
asyncio.run(main())
