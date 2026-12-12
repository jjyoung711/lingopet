import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
KEY = 'korean-study-guest-v1'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1800); await adopt(pg, 'dog', 0, 'Max')
        print('furn', await pg.evaluate("() => [window.__furnTry('bed'), window.__furnTry('toybox')]"))
        await pg.evaluate(f"() => {{ const S = JSON.parse(localStorage.getItem('{KEY}')); S.dog.aff = 0; S.rev += 5; localStorage.setItem('{KEY}', JSON.stringify(S)); window.__skipExitSave = true; }}")
        await pg.reload(); await pg.wait_for_timeout(3500)
        bed = pg.locator('.f-item[data-line="bed"]'); tb = pg.locator('.f-item[data-line="toybox"]')
        print('bed/toybox on screen', await bed.count(), await tb.count(), 'aff', await pg.evaluate("() => Math.round(window.__petView().aff)"))
        await bed.first.click(); await pg.wait_for_timeout(3200)
        print('after bed tap: nap', await pg.evaluate("() => [window.__nap, window.__onBed]"))
        await pg.screenshot(path='/home/claude/hub/test/shots/m_bed.png')
        await bed.first.click(); await pg.wait_for_timeout(900)
        print('after 2nd tap: nap', await pg.evaluate("() => [window.__nap, window.__onBed]"))
        await tb.first.click(); await pg.wait_for_timeout(900)
        print('toy box opens toys:', await pg.evaluate("() => !document.querySelector('.pr-inv').hidden"))
        await pg.screenshot(path='/home/claude/hub/test/shots/m_toys.png')
        await pg.evaluate("() => { const g = document.querySelector('.iv-grip'); g && g.click(); }"); await pg.wait_for_timeout(500)
        # headwear smoke (shop try-on)
        await pg.click('.pr-nav button[data-k="shop"]'); await pg.wait_for_timeout(900); await pg.click('.sh-tabs button[data-k="wear"]'); await pg.wait_for_timeout(700)
        for iid in ['band-flower', 'kr-gat', 'band-polka']:
            c = pg.locator(f'.wr-card[data-id="{iid}"] .wr-pic')
            if not await c.count(): print('no card', iid); continue
            await c.click(); await pg.wait_for_timeout(700)
            r = await pg.evaluate("() => { const f = document.querySelector('.wr-fig .hf-frame'); const sp = f && f.firstElementChild; return f ? [!f.hidden, sp && sp.style.backgroundImage.slice(0, 60), document.querySelectorAll('.wr-fig .pa-it').length] : null; }")
            print('try-on', iid, r); await pg.locator('.wr-fig').screenshot(path=f'/home/claude/hub/test/shots/m_hw_{iid}.png')
        # Hangul journey
        await pg.evaluate("() => document.getElementById('btnWork').click()"); await pg.wait_for_timeout(800)
        if await pg.locator('.ja-lc.ko').count(): await pg.click('.ja-lc.ko'); await pg.wait_for_timeout(800)
        await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1800)
        await pg.screenshot(path='/home/claude/hub/test/shots/m_journey_top.png')
        print('journey', await pg.evaluate("() => { const l = document.querySelector('.jt-last'); const n8 = [...document.querySelectorAll('.jr-n')].pop(); const a = l.getBoundingClientRect(), c = n8.getBoundingClientRect(); return { label: l.innerText, svg: !!l.querySelector('svg'), labelBottom: Math.round(a.bottom), dotTop: Math.round(c.top), dx: Math.round((a.left + a.right) / 2 - (c.left + c.right) / 2) }; }"))
        await pg.evaluate("() => document.querySelector('.jt-last').scrollIntoView({block:'center'})"); await pg.wait_for_timeout(500)
        await pg.screenshot(path='/home/claude/hub/test/shots/m_journey_end.png')
        print('errors', errs)
        await b.close()
asyncio.run(main())
