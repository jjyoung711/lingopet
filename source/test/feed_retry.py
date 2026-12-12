"""Check retry: first kit.play returns false -> auto retry, no toast; always false -> toast after 2 tries."""
import asyncio, sys
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
JS_TOAST = "() => [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && !['SCRIPT','STYLE'].includes(e.tagName) && (e.textContent||'').length < 200 && /could not finish|Move the bowl|still loading|artwork could not/.test(e.textContent || '')).map(e => e.textContent.trim())"
async def run(pg, fails, kind):
    await pg.evaluate("(n) => { const K = window.LingoPetHamsterCare; if (!K.__orig) K.__orig = K.play; K.__calls = 0; K.play = async (o) => (K.__calls++ < n) ? false : K.__orig(o); }", fails)
    await pg.evaluate("() => { window.__feed = null; }")
    btn = pg.locator(f'.it[data-k="{kind}"]'); await btn.first.click()
    seen = []
    for i in range(130):
        await pg.wait_for_timeout(120)
        f = await pg.evaluate("() => window.__feed ? window.__feed.phase : null")
        if f and (not seen or seen[-1] != f): seen.append(f)
        t = await pg.evaluate(JS_TOAST)
        if t: print('  toast seen at', i, t); break
        if f == 'done': break
    await pg.wait_for_timeout(600)
    await pg.screenshot(path=f'/tmp/retry_{fails}_{kind}.png')
    calls = await pg.evaluate("() => window.LingoPetHamsterCare.__calls")
    print(f'fails={fails} {kind}: calls={calls} phases={seen} toast={await pg.evaluate(JS_TOAST)}')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, 'hamster', 0, 'Bo')
        await mod(pg, "S.tutorialDone = true; S.coins.balance = 300; S.dog.at = Date.now(); S.dog.petClean = 90; S.dog.food = 20; S.dog.water = 20; S.dog.aff = 60; S.inv = S.inv || {}; S.inv.food = 50; S.inv.water = 50;")
        await pg.reload(); await pg.wait_for_timeout(1200); await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1800)
        await pg.evaluate("() => window.__furnTry('bowl')"); await pg.wait_for_timeout(900)
        await run(pg, 1, 'food'); await pg.wait_for_timeout(3000)
        await run(pg, 1, 'water'); await pg.wait_for_timeout(3000)
        await mod(pg, "S.dog.food = 10; S.dog.water = 10;")
        await pg.reload(); await pg.wait_for_timeout(1200); await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1800)
        await run(pg, 9, 'food'); await pg.wait_for_timeout(1000)
        print('errors', [e for e in errs if 'favicon' not in e][:5]); await b.close()
asyncio.run(main())
