import asyncio
from playwright.async_api import async_playwright
UA = {'ios': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1',
      'sam': 'Mozilla/5.0 (Linux; Android 14; SM-S921N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36'}
async def run(b, key, pick, alt=False):
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True, user_agent=UA[key])
    await ctx.add_init_script("window.__SITE = true;"); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(3500)
    shots = []; n = 0
    async def snap():
        nonlocal n; p = f'/tmp/gv/ig_{key}{"_alt" if alt else ""}_{n}.png'; await pg.screenshot(path=p); shots.append(p); n += 1
    print(key, 'guide open:', await pg.locator('.ig').count())
    if not await pg.locator('.ig').count(): print('welcome box gone:', await pg.locator('.j-acct').count() == 0, errs); await ctx.close(); return []
    await snap(); await pg.click(f'.ig-pick button[data-k="{pick}"]'); await pg.wait_for_timeout(500)
    if alt: await pg.click('.ig-sw'); await pg.wait_for_timeout(400)
    await snap()
    while await pg.locator('.ig-next').count():
        await pg.click('.ig-next'); await pg.wait_for_timeout(400); await snap()
    await pg.click('.ig-ok'); await pg.wait_for_timeout(400)
    print('  closed:', await pg.locator('.ig').count() == 0, 'welcome box gone:', await pg.locator('.j-acct').count() == 0, errs)
    await ctx.close(); return shots
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        A = await run(b, 'ios', 'iphone'); B = await run(b, 'ios', 'iphone', True); C = await run(b, 'sam', 'android'); D = await run(b, 'sam', 'android', True)
        await b.close()
        from PIL import Image
        for name, L in (('ios', A + B[1:]), ('and', C + D[1:])):
            ims = [Image.open(x).convert('RGB').resize((390, 844)) for x in L]
            sheet = Image.new('RGB', (390 * len(ims), 844), 'white')
            for k, im in enumerate(ims): sheet.paste(im, (390 * k, 0))
            sheet.save(f'/tmp/gv/ig_{name}.jpg', quality=80); print(name, len(ims))
asyncio.run(main())
