import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import adopt, INIT
sys.argv=[sys.argv[0],'golden','/tmp/x.jsonl']
import importlib.util
spec=importlib.util.spec_from_file_location('sr','/home/claude/hub/test/sim_room.py')
src=open('/home/claude/hub/test/sim_room.py').read().split("async def main")[0]
ns={}; exec(src,ns)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for port in (8766,8767):
            ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=1, has_touch=True, is_mobile=True)
            await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            await pg.goto(f'http://127.0.0.1:{port}/index.html'); await pg.wait_for_timeout(900); await pg.mouse.click(5,300)
            await adopt(pg,'dog',1,'Bebe')
            SPM={'golden':'dog'}
            await ns['combo'](pg,'golden','young',SPM,port)
            await pg.reload(); await pg.wait_for_timeout(900)
            for _ in range(2):
                await pg.evaluate("() => { const t=document.querySelector('.tour-skip'); if (t) t.click(); }"); await pg.wait_for_timeout(150)
            await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1800)
            print(port, 'items', await pg.evaluate("() => [...document.querySelectorAll('.pr-stage .f-item[data-id]')].map(e=>e.dataset.id+':'+e.dataset.k+':'+e.dataset.slot)"))
            print('state', await pg.evaluate("() => ({nap: document.querySelector('.rm-dog').className, sleep: document.querySelector('.pr-sleep').textContent, hidden: document.querySelector('.pr-sleep').hidden, msg: document.querySelector('.pr-msg').textContent, bar: !!document.querySelector('.pr-bar .it[data-k=food]'), n: document.querySelector('.pr-bar .it[data-k=food] .n').textContent})"))
            print('top', await pg.evaluate("() => { const b=document.querySelector('.pr-bar .it[data-k=food]').getBoundingClientRect(); const e=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2); return [e.className, e.tagName, Math.round(b.x),Math.round(b.y), document.querySelector('#app').dataset.screen, !!document.querySelector('.tour-ov, .pr-tour')] }"))
            await pg.locator('.pr-bar .it[data-k="food"]').click(); await pg.wait_for_timeout(400)
            print('can', await pg.evaluate("() => document.querySelector('.pr-msg') && document.querySelector('.pr-msg').outerHTML.slice(0,300)"))
            print('after click', await pg.evaluate("() => ({msg: document.querySelector('.pr-msg').textContent, cls: document.querySelector('.rm-dog').className, feed: window.__feed||null, pop: !!document.querySelector('.pr-panel:not([hidden])')})"))
            for i in range(24):
                await pg.wait_for_timeout(300)
                r = await pg.evaluate("() => { const d=document.querySelector('.rm-dog').getBoundingClientRect(); const b=document.querySelector('.f-dish'); const br=b&&b.getBoundingClientRect(); return {dog:[Math.round(d.x),Math.round(d.y),Math.round(d.width),Math.round(d.height)], bowl: br&&[Math.round(br.x),Math.round(br.y),Math.round(br.width),Math.round(br.height)], feed: window.__feed||null} }")
                if i%3==0: print(port,i,json.dumps(r)[:240])
            print(errs[:3]); await ctx.close()
        await b.close()
asyncio.run(main())
