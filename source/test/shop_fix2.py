import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
U='http://127.0.0.1:8766/index.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=1, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT+" try{localStorage.setItem('lp-tour2','1')}catch(e){}"); pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
        await pg.goto(U); await pg.wait_for_timeout(900); await pg.mouse.click(5,300)
        await adopt(pg, 'hamster', 0, 'Bebe')
        # give coins + a legacy flying disc (owned, 2 bought) then reload to trigger migration
        await pg.evaluate("""() => { const k='korean-study-guest-v1'; const S=JSON.parse(localStorage.getItem(k)); S.coins.balance=500; S.coins.spent=200; S.inv['toy-flying-disc']=1; S.acc=S.acc||{own:{},wear:{}}; S.acc.own=S.acc.own||{}; S.acc.own['toy-flying-disc']=1; S.purchases=(S.purchases||[]).concat([{t:1,id:'toy-flying-disc',price:40},{t:2,id:'toy-flying-disc',price:40}]); delete S.discGone; S.rev=(S.rev||0)+1; window.__skipExitSave=true; localStorage.setItem(k, JSON.stringify(S)); }""")
        await pg.reload(); await pg.wait_for_timeout(1200)
        S = await pg.evaluate("() => { const S=JSON.parse(localStorage.getItem('korean-study-guest-v1')); return {bal:S.coins.balance, inv:S.inv['toy-flying-disc'], own:S.acc.own['toy-flying-disc'], gone:S.discGone, led:(S.ledger||[])[0]} }")
        print('migrated', S)
        await pg.evaluate("() => { const s = document.querySelector('.pr-rail [data-k=\"shop\"]') || [...document.querySelectorAll('button')].find(b=>/shop/i.test(b.getAttribute('aria-label')||'')); if (s) s.click(); }"); await pg.wait_for_timeout(1200)
        await pg.evaluate("() => { const t=[...document.querySelectorAll('.sh-tabs button')].find(b=>b.dataset.k==='toys'); if(t) t.click(); }"); await pg.wait_for_timeout(900)
        bal0 = await pg.evaluate("() => JSON.parse(localStorage.getItem('korean-study-guest-v1')).coins.balance")
        print('shop html', (await pg.evaluate("() => document.querySelector('.shop-body').innerHTML.slice(0,300)")), await pg.evaluate("() => document.querySelector('#app').dataset.screen")); await pg.locator('.shop-body .sh-item').first.locator('.buy').click(timeout=3000); await pg.wait_for_timeout(120)
        info = await pg.evaluate("() => ({keep: document.querySelector('.shop-body').classList.contains('keep'), anim: [...document.querySelectorAll('.shop-body .sh-item')].map(c=>getComputedStyle(c).animationName), n: document.querySelector('.shop-body .sh-item .sh-n')&&document.querySelector('.shop-body .sh-item .sh-n').textContent})")
        await pg.wait_for_timeout(600)
        bal1 = await pg.evaluate("() => JSON.parse(localStorage.getItem('korean-study-guest-v1')).coins.balance")
        print('buy chew stick: bal', bal0,'->',bal1, info, errs[:3])
        await ctx.close(); await b.close()
asyncio.run(main())
