import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
U='http://127.0.0.1:8766/index.html'
async def shop(pg, tab):
    await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1500)
    await pg.evaluate("() => { const b=document.querySelector('.pr-rail [data-k=shop], #btnShop, .rm-shop'); if(b) b.click(); }")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for sp,nth in (('hamster',0),('dog',1)):
            ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=1, has_touch=True, is_mobile=True)
            await ctx.add_init_script(INIT+" try{localStorage.setItem('lp-tour2','1')}catch(e){}"); pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
            await pg.goto(U); await pg.wait_for_timeout(900); await pg.mouse.click(5,300)
            await adopt(pg, sp, nth, 'Bebe')
            # open shop toys tab
            await pg.evaluate("() => { const s = document.querySelector('.pr-rail [data-k=\"shop\"]') || [...document.querySelectorAll('button')].find(b=>/shop/i.test(b.getAttribute('aria-label')||'')); if (s) s.click(); }")
            await pg.wait_for_timeout(1200)
            print(sp,'screen', await pg.evaluate("() => document.querySelector('#app').dataset.screen"))
            await pg.evaluate("() => { const t=[...document.querySelectorAll('.sh-tabs button')].find(b=>b.dataset.k==='toys'); if(t) t.click(); }"); await pg.wait_for_timeout(700)
            cards = await pg.evaluate("() => [...document.querySelectorAll('.shop-body .sh-item')].map(c=>[c.querySelector('b')&&c.querySelector('b').textContent, c.querySelector('.buy span')&&c.querySelector('.buy span').textContent, (c.querySelector('.sh-aff')||{}).textContent])")
            print(sp,'toys',cards)
            await pg.evaluate("() => { const t=[...document.querySelectorAll('.sh-tabs button')].find(b=>b.dataset.k==='wear'); if(t) t.click(); }"); await pg.wait_for_timeout(700)
            print(sp,'wear', await pg.evaluate("() => [...document.querySelectorAll('.shop-body .wr-card b')].map(b=>b.textContent)"))
            print(errs[:3]); await ctx.close()
        await b.close()
asyncio.run(main())
