import asyncio, sys
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 412, 'height': 892}, device_scale_factor=2, has_touch=True, is_mobile=True, service_workers='block')
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1');localStorage.setItem('lp-tour','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 3, 'Bo')
        r = await pg.evaluate("""() => { const d = document.createElement('div'); d.className = 'mg'; d.style.cssText = 'position:fixed;left:0;right:0;top:300px;height:300px;z-index:99999;background:#fff';
            d.innerHTML = '<section class="mg-field" style="position:relative;height:200px"><div class="result"><p class="line"><span class="ko" lang="ko">공책</span><span class="dash">—</span><span class="en" lang="en">notebook</span></p></div></section>'; document.body.appendChild(d);
            const res = d.querySelector('.result'), cs = (s) => getComputedStyle(res.querySelector(s)); return { ko: cs('.ko').display, dash: cs('.dash').display, en: cs('.en').display, enSize: cs('.en').fontSize, text: res.querySelector('.line').innerText.trim() } }""")
        print(r); await pg.screenshot(path='/tmp/fv/mg_result.png')
        ok = r['ko'] == 'none' and r['dash'] == 'none' and r['en'] != 'none' and r['text'] == 'notebook' and not errs
        print('PASS' if ok else 'FAIL', errs[:2]); await b.close()
asyncio.run(main())
