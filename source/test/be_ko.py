import asyncio, sys
sys.path.insert(0,'/home/claude/hub/test')
exec(open('/home/claude/hub/test/be_swipe_repro.py').read().split("async def main")[0])
async def swipe(pg, ctx, d=1):
    box = await pg.evaluate("() => { const r = document.querySelector('.be-deck').getBoundingClientRect(); return [r.x,r.y,r.width,r.height]; }")
    y = box[1]+box[3]*0.45; x0 = box[0]+box[2]*(0.2 if d>0 else 0.85); x1 = box[0]+box[2]*(0.85 if d>0 else 0.2)
    cdp = await ctx.new_cdp_session(pg)
    await cdp.send('Input.dispatchTouchEvent', {'type':'touchStart','touchPoints':[{'x':x0,'y':y}]})
    for s in range(1,9):
        await cdp.send('Input.dispatchTouchEvent', {'type':'touchMove','touchPoints':[{'x':x0+(x1-x0)*s/8,'y':y}]}); await pg.wait_for_timeout(16)
    await cdp.send('Input.dispatchTouchEvent', {'type':'touchEnd','touchPoints':[]})
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT + ";window.__voiceLog = [];")
        pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append('PE '+str(e.stack)[:300]))
        await pg.goto(U); await pg.wait_for_timeout(2400); await adopt(pg,'dog',1,'Max'); await pg.wait_for_timeout(600)
        await pg.evaluate("() => { const t=document.querySelector('.tour-skip'); if (t) t.click(); }"); await pg.wait_for_timeout(500)
        await pg.evaluate("() => document.getElementById('btnWork').click()"); await pg.wait_for_timeout(700)
        await pg.click('.ja-lc.ko'); await pg.wait_for_timeout(900)
        print('scr', await pg.evaluate("() => document.getElementById('app').dataset.screen"), await pg.evaluate("() => [...document.querySelectorAll('.hub-card')].map(c=>c.className)"))
        await pg.click('.hub-card.basic'); await pg.wait_for_timeout(700)
        await pg.click('.be-mode'); await pg.wait_for_timeout(900)
        await pg.click('.sw-go'); await pg.wait_for_timeout(1200)
        for lap in range(1):
            for i in range(11):
                await pg.wait_for_timeout(2600)
                await swipe(pg, ctx, 1 if (lap==0 or i%2==0) else -1)
                await pg.wait_for_timeout(700)
                d = await pg.evaluate("() => window.__beDeck()")
                if True: print(lap, i, 'decided', d['decided'], 'round', d['round'], 'moving', d['moving'], 'fin', d['finished'], 'bal', await bal(pg), 'swCard', await pg.evaluate("() => [window.__swCard, JSON.stringify((window.__voiceLog||[]).slice(-2)).slice(0,160)]"))
            d = await pg.evaluate("() => window.__beDeck()")
            print('lap end', d['round'], d['finished'], d['queue'])
            if d['finished']:
                await pg.click('.sw-re'); await pg.wait_for_timeout(800)
        print(errs)
asyncio.run(main())
