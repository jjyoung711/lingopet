import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT, bal
U='http://127.0.0.1:8766/index.html'
async def run(p, mode):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
    await ctx.add_init_script(INIT)
    pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.goto(U); await pg.wait_for_timeout(2400); await adopt(pg,'dog',1,'Max'); await pg.wait_for_timeout(600)
    await pg.evaluate("() => { const t=document.querySelector('.tour-skip'); if (t) t.click(); }"); await pg.wait_for_timeout(500)
    await pg.evaluate("() => document.getElementById('btnWork').click()"); await pg.wait_for_timeout(700)
    await pg.click('.ja-lc.ja'); await pg.wait_for_timeout(700)
    await pg.click('.ja-be'); await pg.wait_for_timeout(700)
    await pg.click('.be-mode'); await pg.wait_for_timeout(900)
    await pg.click('.sw-go'); await pg.wait_for_timeout(6500)
    d0 = await pg.evaluate("() => window.__beDeck()")
    r = await pg.evaluate("""(mode) => { const root=document.querySelector('.be-deck') || document.querySelector('.sw-root'); const r=root.getBoundingClientRect(); const y=r.y+r.height*0.45, x0=r.x+r.width*0.2, x1=r.x+r.width*0.85;
      const mk=(t,x,yy)=>new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:7,pointerType:'touch',isPrimary:true,clientX:x,clientY:yy});
      const card=root.querySelector('.be-card, .sw-card') || root;
      card.dispatchEvent(mk('pointerdown',x0,y)); for(let s=1;s<=8;s++) card.dispatchEvent(mk('pointermove',x0+(x1-x0)*s/8,y));
      if(mode==='cancel') card.dispatchEvent(mk('pointercancel',0,0)); else if(mode==='zero') card.dispatchEvent(mk('pointerup',0,0)); else card.dispatchEvent(mk('pointerup',x1,y));
      return root.className; }""", mode)
    await pg.wait_for_timeout(1400)
    d1 = await pg.evaluate("() => window.__beDeck()")
    print(mode, 'root', r, 'decided', d0['decided'], '->', d1['decided'], 'known', d0['known'], '->', d1['known'], errs[:3])
    await b.close()
async def main():
    async with async_playwright() as p:
        for m in ('normal','cancel','zero'): await run(p, m)
asyncio.run(main())
