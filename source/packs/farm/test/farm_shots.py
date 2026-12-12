"""작은 화면(360×640)과 보통 화면(412×892)에서 밭·상점·두더지 창 모양 확인 (사진만 저장 + 넘침 검사)"""
import asyncio, sys
from farm_common import *
async def run(W, H, tag):
    async with async_playwright() as p:
        b, ctx, pg, errs = await setup(p, W=W, H=H, coins=100)
        mock('/__set', {'uid': UID, 'patch': {'potatoes': 12, 'seeds': 4, 'tools': {'hoe': {'basic': 1, 'silver': 2, 'gold': 0}, 'can': {'basic': 0, 'silver': 3, 'gold': 5}}}})
        await to_farm(pg)
        await pg.screenshot(path=OUT + f's_{tag}_farm.png')
        info = await pg.evaluate("() => { const q = (s) => document.querySelector(s).getBoundingClientRect(); const L = q('.fm-land'), P = q('.fm-plots'), B = q('.fm-bar'); const cells = [...document.querySelectorAll('.fm-plot')].map(e => e.getBoundingClientRect()); return { land: [L.x, L.y, L.width, L.height].map(Math.round), plots: [P.x, P.y, P.width, P.height].map(Math.round), bar: [B.x, B.y, B.width, B.height].map(Math.round), cell: [Math.round(cells[0].width), Math.round(cells[0].height)], minTop: Math.round(Math.min(...cells.map(c => c.top))), maxBottom: Math.round(Math.max(...cells.map(c => c.bottom))), vh: innerHeight, vw: innerWidth, hudBottom: Math.round(q('.fm-hud').bottom), docOverflow: document.documentElement.scrollHeight > innerHeight + 1 }; }")
        print(tag, info)
        check(f'{tag} 50칸 모두 보임(밭 영역 안 · 위 표시줄과 안 겹침)', info['minTop'] >= info['land'][1] and info['maxBottom'] <= info['land'][1] + info['land'][3] and info['minTop'] >= info['hudBottom'] - 4, info)
        check(f'{tag} 아래 도구줄이 화면 안', info['bar'][1] + info['bar'][3] <= H + 1 and not info['docOverflow'], info['bar'])
        # 방 단추 위치
        await pg.click('#btnBack'); await pg.wait_for_timeout(800)
        r = await pg.evaluate("() => { const b = document.querySelector('.pr-farm').getBoundingClientRect(); const bar = document.querySelector('.pr-bar') && document.querySelector('.pr-bar').getBoundingClientRect(); return { b: [b.x, b.y, b.width, b.height].map(Math.round), bar: bar ? [bar.x, bar.y, bar.width, bar.height].map(Math.round) : null, vh: innerHeight }; }")
        print(tag, 'room', r)
        check(f'{tag} 방의 감자밭 단추가 아래 돌봄 줄과 안 겹침', r['bar'] is None or r['b'][1] + r['b'][3] <= r['bar'][1], r)
        await pg.screenshot(path=OUT + f's_{tag}_room.png')
        await to_farm(pg); await open_shop(pg); await pg.wait_for_timeout(900)
        await pg.locator('.fm-stall').scroll_into_view_if_needed(); await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT + f's_{tag}_shop_stall.png')
        await pg.locator('.fm-stall').click(); await pg.wait_for_timeout(900)
        await pg.screenshot(path=OUT + f's_{tag}_trade.png')
        sh = await pg.evaluate("() => { const s = document.querySelector('.fm-sheet'); const r = s.getBoundingClientRect(); return { top: Math.round(r.top), h: Math.round(r.height), vh: innerHeight, scroll: s.scrollHeight > s.clientHeight + 1, sell: Math.round(document.querySelector('.fm-sell').getBoundingClientRect().bottom) }; }")
        print(tag, 'sheet', sh)
        check(f'{tag} 판매 단추가 화면 안(스크롤 없이 또는 시트 안 스크롤)', sh['sell'] <= H, sh)
        print('errors:', errs[:5]); await b.close()
async def main():
    await run(412, 892, 'm'); await run(360, 640, 's'); summary()
asyncio.run(main())
