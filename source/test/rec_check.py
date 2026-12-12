import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(5000)
        r=await pg.evaluate("""() => ({n: Object.keys(REC_VOICE).length, ok: ['병원','월요일','스포츠 센터','이를 닦다','봄','월','맛','아','학교','십이월','눈이 오다'].map(t => [t, window.__recOf(t)])})""")
        print(r, errs[:3])
asyncio.run(main())
