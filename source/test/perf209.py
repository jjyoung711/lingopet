"""209단계 확인: 본문 밖으로 뺀 녹음·표정 시트가 제대로 오는지 · 서비스 워커 저장본(지문) · 열리는 시간"""
import asyncio, time
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod, room
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT.replace("Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true }); ", "")); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        t0 = time.time(); await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_function("() => { const a = document.getElementById('app'); return a && a.dataset.screen && a.dataset.screen !== 'start'; }", timeout=20000); print('first open ready s', round(time.time() - t0, 2))
        await pg.wait_for_timeout(1500)
        print('rec ready', await pg.evaluate("() => [window.__recReady, 0, window.__recOf('가')]"), 'pet small', await pg.evaluate("() => { const s = document.getElementById('pet-sheets'); return s ? s.textContent.length : -1; }"))
        await pg.mouse.click(5, 300); await adopt(pg, 'dog', 2, 'Bo')
        await pg.screenshot(path='/home/claude/hub/test/shots/p209_after_adopt.png')
        print('pet sheet css', await pg.evaluate("() => { const s = document.getElementById('pet-sheets'); return s ? s.textContent.length : 0; }"))
        await pg.wait_for_timeout(2500)
        print('sw', await pg.evaluate("() => navigator.serviceWorker.controller ? 'controlled' : 'not yet'"), 'caches', await pg.evaluate("async () => { const ks = await caches.keys(); const out = {}; for (const k of ks) out[k] = (await (await caches.open(k)).keys()).length; return out; }"))
        # 다시 열기 (저장본)
        t0 = time.time(); await pg.reload(); await pg.wait_for_function("() => { const a = document.getElementById('app'); return a && a.dataset.screen && a.dataset.screen !== 'start'; }", timeout=20000); print('reopen ready s', round(time.time() - t0, 2))
        await room(pg); await pg.wait_for_timeout(1500)
        print('assets cached', await pg.evaluate("async () => (await (await caches.open('kt-assets')).keys()).map(r => new URL(r.url).pathname).slice(0, 12)"))
        print('errors', errs); await b.close()
asyncio.run(main())
