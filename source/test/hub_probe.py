import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        pg = await ctx.new_page(); await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5,300); await adopt(pg,'dog',3,'Bo'); await mod(pg,"S.tutorialDone = true; S.coins.balance = 900;"); await pg.reload(); await pg.wait_for_timeout(1800)
        print(await pg.evaluate("() => [...document.querySelectorAll('.pr-nav [data-k], nav [data-k], [data-go]')].map(e=>e.tagName+'.'+e.dataset.k+'|'+(e.dataset.go||'')+'|'+(e.getAttribute('aria-label')||'').slice(0,20))"))
        print(await pg.evaluate("() => [document.getElementById('app').dataset.screen, [...document.querySelectorAll('button, a, .tile-card')].filter(e=>e.getBoundingClientRect().width>20).map(e=>(e.className||'').toString().slice(0,40)+'|'+(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,24)).slice(0,60)]"))
        await pg.screenshot(path='/tmp/hub0.png'); await b.close()
asyncio.run(main())
