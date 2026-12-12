"""209단계 확인: 새 버전(sw.js 바뀜)에서 바뀐 파일 1개만 저장본에서 빠지고 나머지는 그대로"""
import asyncio, re
from playwright.async_api import async_playwright
from coins import INIT
SW = '/home/claude/site_out/korean-tamagotchi/sw.js'
async def main():
    orig = open(SW).read()
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}); await ctx.add_init_script(INIT); pg = await ctx.new_page()
            await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(3000)
            await pg.evaluate("() => Promise.all(['baby/pom.webp', 'baby/golden.webp', 'art/panda-b.webp'].map(u => fetch(u)))"); await pg.wait_for_timeout(800)
            keys = lambda: pg.evaluate("async () => (await (await caches.open('kt-assets')).keys()).map(r => new URL(r.url).pathname + new URL(r.url).search)")
            k0 = await keys(); print('before', len(k0), [k for k in k0 if 'pom' in k or 'golden' in k or 'panda-b' in k])
            new = re.sub(r"const V = 'kt-[^']+'", "const V = 'kt-test-next'", orig).replace('"baby/pom.webp":"', '"baby/pom.webp":"X')
            open(SW, 'w').write(new)
            await pg.evaluate("() => navigator.serviceWorker.getRegistration().then(g => g.update())"); await pg.wait_for_timeout(3500)
            k1 = await keys(); print('after', len(k1), [k for k in k1 if 'pom' in k or 'golden' in k or 'panda-b' in k], 'caches', await pg.evaluate("() => caches.keys()"))
            await b.close()
    finally:
        open(SW, 'w').write(orig)
asyncio.run(main())
