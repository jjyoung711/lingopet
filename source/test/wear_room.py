import asyncio, sys
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
BREED = sys.argv[1] if len(sys.argv) > 1 else 'dog'; IDX = int(sys.argv[2]) if len(sys.argv) > 2 else 3; THEME = sys.argv[3] if len(sys.argv) > 3 else 'baroque'; TAG = sys.argv[4] if len(sys.argv) > 4 else 'm'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, BREED, IDX, 'Bo')
        await mod(pg, f"S.tutorialDone = true; S.dog.outfit = '{THEME}';")
        await pg.evaluate("""() => { const k = 'korean-study-guest-v1', S = JSON.parse(localStorage.getItem(k)), now = Date.now(); S.dog.xp = { v: 70, seg: now, nx: now + 864e5, at: now, src: 'born', told: 1 }; localStorage.setItem(k, JSON.stringify(S)); }""")
        await pg.reload(); await pg.wait_for_timeout(5000)
        await pg.screenshot(path=f'/tmp/wear_room_{TAG}.png'); print('errors', [e for e in errs if 'favicon' not in e][:3]); await b.close()
asyncio.run(main())
