import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
SPY = "window.__spoke = []; try { const sp = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = (u) => { window.__spoke.push([u.text, u.lang]); try { sp(u); } catch (e) {} }; } catch (e) {}"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        await ctx.add_init_script(INIT + ';window.__voiceLog = [];' + SPY); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1800); await adopt(pg, 'dog', 0, 'Max')
        await pg.evaluate("() => document.getElementById('btnWork').click()"); await pg.wait_for_timeout(700)
        await pg.click('.ja-lc.ja'); await pg.wait_for_timeout(700); await pg.click('.ja-voc'); await pg.wait_for_timeout(900)
        await pg.locator('.toc-card').nth(2).click(); await pg.wait_for_timeout(700)      # Everyday Objects
        await pg.click('.sw-mode'); await pg.wait_for_timeout(1200)
        st = pg.locator('.sw-start, .sw-go, button:has-text("Tap to start")')
        if await st.count(): await st.first.click(); await pg.wait_for_timeout(1500)
        info = await pg.evaluate("() => [...new Map([...document.querySelectorAll('.sw-card')].map(c => [c.getAttribute('aria-label'), c])).values()].slice(0, 6).map(c => [...c.querySelectorAll('.jv-tiles .be-t')].map(t => t.textContent).join('|') + ' / ' + ((c.querySelector('.jv-kj') || {}).textContent || ''))")
        print('cards', info)
        await pg.evaluate("() => { window.__spoke = []; }")
        card = pg.locator('.sw-card.on, .sw-card.cur, .sw-card').first
        tiles = pg.locator('.sw-card .jv-tiles .be-t')
        n = await pg.evaluate("() => { const c = [...document.querySelectorAll('.sw-card')].find(c => { const r = c.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight / 2; }); return c ? c.querySelectorAll('.jv-tiles .be-t').length : 0; }")
        vis = await pg.evaluate("() => { const c = [...document.querySelectorAll('.sw-card')].find(c => { const r = c.getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight / 2; }); return c ? [...c.querySelectorAll('.jv-tiles .be-t')].map(t => { const r = t.getBoundingClientRect(); return [t.textContent, Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2), Math.round(r.width)]; }) : []; }")
        print('visible card tiles', vis)
        for t, x, y, w in vis: await pg.mouse.click(x, y); await pg.wait_for_timeout(700)
        print("spoken", await pg.evaluate("() => [window.__spoke, (window.__voiceLog || []).slice(-6)]"), "tile taps", await pg.evaluate("() => window.__sylTiles"))
        await pg.screenshot(path='/home/claude/hub/test/shots/jv_tiles.png'); print('errors', errs)
        await b.close()
asyncio.run(main())
