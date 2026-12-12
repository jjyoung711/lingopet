import asyncio
from farm_common import *
async def main():
    async with async_playwright() as p:
        b, ctx, pg, errs = await setup(p, coins=100, login=False)
        await pg.locator('.pr-farm').click(); await pg.wait_for_timeout(900)
        await open_shop(pg); await pg.wait_for_timeout(900)
        for k in ['care', 'furniture', 'toys', 'decor', 'wear', 'farm', 'mine']:
            await pg.click(f'.sh-tabs button[data-k="{k}"]'); await pg.wait_for_timeout(500)
            n = await pg.evaluate("() => document.querySelector('.shop-body').children.length")
            sel = await pg.get_attribute(f'.sh-tabs button[data-k="{k}"]', 'aria-selected')
            check(f'상점 탭 {k} 열림', n > 0 and sel == 'true', n)
        tabs = await pg.evaluate("() => [...document.querySelectorAll('.sh-tabs button')].map(b => { const r = b.getBoundingClientRect(); return [Math.round(r.width), b.scrollWidth > b.clientWidth + 1]; })")
        check('탭 글자가 안 잘림', not any(t[1] for t in tabs), tabs)
        await pg.click('#btnBack'); await pg.wait_for_timeout(700)
        if await pg.locator('.fm-modes').count(): await pg.click('#btnBack'); await pg.wait_for_timeout(700)
        check('방으로 돌아옴 · 방 단추들 정상', await pg.locator('.pr-farm').count() == 1 and await pg.locator('.pr-map').count() == 1 and await pg.locator('.pr-rank').count() == 1)
        print('errors:', errs[:5]); summary(); await b.close()
asyncio.run(main())
