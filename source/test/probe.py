import asyncio, sys
sys.path.insert(0,'/home/claude/hub/test')
from coins import adopt, INIT, URL
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page()
        await pg.goto(URL); await pg.wait_for_timeout(1200); await pg.mouse.click(5,300)
        await adopt(pg)
        print(await pg.evaluate("[typeof Shell, typeof Room, typeof Pet, typeof window.Shell, typeof window.Pet, Object.keys(window).filter(k=>/^__/.test(k)).slice(0,15)]"))
        await b.close()
asyncio.run(main())
