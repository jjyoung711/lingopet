import asyncio, sys
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
BREED = sys.argv[1] if len(sys.argv) > 1 else 'dog'; IDX = int(sys.argv[2]) if len(sys.argv) > 2 else 3; THEME = sys.argv[3] if len(sys.argv) > 3 else 'baroque'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, BREED, IDX, 'Bo')
        await mod(pg, "S.tutorialDone = true; S.coins.balance = 2759;")
        await pg.reload(); await pg.wait_for_timeout(1800)
        info = await pg.evaluate("() => ({svg: typeof window.dogSVG, expr: typeof PetExpr !== 'undefined' ? Object.keys(PetExpr.POS || PetExpr.CELL || {}).slice(0, 12) : null, breed: Pet.S.dog.breed})")
        print(info)
        exprs = await pg.evaluate("() => (typeof PetExpr !== 'undefined' && PetExpr.list) ? PetExpr.list : ['normal','happy','sad','sleepy','excited','love']")
        html = await pg.evaluate("""([th, ex]) => { const d = Pet.S.dog; const bre = (typeof breedOf === 'function') ? breedOf(d.breed) : d.breed; return '<div id="xx" style="position:fixed;inset:0;z-index:99999;background:#fff;display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:8px;overflow:auto" data-outfit-off-x>' + ex.map(e => '<div data-outfit-snapshot="' + th + '" data-outfit-breed="' + bre + '" data-outfit-stage="young" style="text-align:center;font:12px sans-serif"><div style="width:120px;height:120px;margin:auto">' + dogSVG(d.breed, e) + '</div>' + e + '</div>').join('') + '</div>'; }""", [THEME, exprs[:6]])
        await pg.evaluate("(h) => document.body.insertAdjacentHTML('beforeend', h)", html); await pg.wait_for_timeout(3500)
        await pg.evaluate("() => document.querySelectorAll('#xx svg').forEach(s => { s.style.width = '100%'; s.style.height = '100%'; })")
        await pg.screenshot(path=f'/tmp/wear_expr_{BREED}_{THEME}.png'); print('errors', [e for e in errs if 'favicon' not in e][:3]); await b.close()
asyncio.run(main())
