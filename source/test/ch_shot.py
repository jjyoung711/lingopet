"""probe: freeze a cheer pass in the middle and take a screenshot (sp nth pose [W H])."""
import asyncio, json, sys
from playwright.async_api import async_playwright
from cheer1 import page, start, answer, W22
from cheerutil import wait_log
async def main():
    jobs = [a.split(':') for a in sys.argv[1:]]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for j in jobs:
            sp, nth, pose = j[0], int(j[1]), j[2]; W, H = (int(j[3]), int(j[4])) if len(j) > 4 else (390, 844)
            ctx, pg, errs, bad, breed = await page(b, sp, nth, W, H)
            await pg.evaluate("(p) => { window.__cheerForce = { pose: p }; }", pose)
            m = await start(pg, W22[:7], tag='s'); await answer(pg, m, 5); await wait_log(pg, 'pass', 1, 7000)
            await pg.evaluate("() => document.getAnimations().forEach(a => { a.pause(); a.currentTime = 500; })"); await pg.wait_for_timeout(120)
            await pg.screenshot(path=f'shots/chs_{breed}_{pose}_{W}.png'); print(breed, pose, W, errs[:1])
            await ctx.close()
        await b.close()
asyncio.run(main())
