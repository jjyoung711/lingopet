import asyncio, json, sys
from playwright.async_api import async_playwright
exec(open('sim2.py').read().split("async def run")[0].replace("BREEDS = sys.argv[1].split(','); OUT = sys.argv[2]","BREEDS=['golden']; OUT=''"))
async def go(b, port, stage):
    ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
    await ctx.add_init_script(INIT); pg = await ctx.new_page()
    await pg.goto(f'http://127.0.0.1:{port}/index.html'); await pg.wait_for_timeout(700); await pg.mouse.click(5,300)
    await adopt(pg,'dog',1,'Bebe'); await combo(pg,'golden',stage,SPM,port); await pg.reload(); await pg.wait_for_timeout(900)
    await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(2200)
    s = await pg.evaluate(SNAP); it=[i for i in s['items'] if i[1]=='bed' or i[2]=='bed'][0]
    await pg.mouse.click(it[3]+it[5]/2, it[4]+it[6]*0.55)
    for i in range(30):
        await pg.wait_for_timeout(250)
        if await pg.evaluate("() => window.__onBed"): break
    await pg.wait_for_timeout(1500)
    s = await pg.evaluate(SNAP); d=s['dog']; it=[i for i in s['items'] if i[1]=='bed' or i[2]=='bed'][0]
    print(port, stage, 'dog', [round(x) for x in d], 'bed', [round(x) for x in it[3:]], 'cls', s['cls'])
    cx=it[3]+it[5]/2
    await pg.screenshot(path=f'shots/bed_{port}_{stage}.png', clip={'x':max(0,cx-150),'y':it[4]-110,'width':300,'height':it[6]+190})
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for st in ('young','baby'):
            for port in (8766,8767): await go(b,port,st)
        await b.close()
asyncio.run(main())
