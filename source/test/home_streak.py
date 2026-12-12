"""Home screen: pet = face icon in the header only (no list card), 7-Day Streak at the bottom without a card box, tap → 7-Day Streak screen."""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt
from match1 import ok
from furn1 import state, put
U = 'http://127.0.0.1:8766/'
async def setS(pg, S):
    await pg.goto(U + 'blank.html'); await put(pg, S); await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2600)
async def getS(pg):
    await pg.goto(U + 'blank.html'); return await state(pg)
CARD = "() => { const c = document.querySelector('.hub-streak'); if (!c) return null; const vis = (e) => !!e && e.getBoundingClientRect().height > 0; const r = c.getBoundingClientRect(), pe = document.querySelector('.hub-pet,.hub-shop'), prev = [...document.querySelectorAll('.hub > *')].filter(e => e !== c && vis(e) && !e.classList.contains('hub-mode') && !e.classList.contains('hub-ctl') && !e.classList.contains('hub-ver')).pop().getBoundingClientRect(), m = document.querySelector('.hub-mode').getBoundingClientRect(), cs = getComputedStyle(c); return { hidden: c.hidden, txt: c.innerText.replace(/\\n+/g, ' | '), cls: [...c.querySelectorAll('.sk-days li')].map(e => e.className.split(' ')[0]), petCard: vis(pe) ? pe.className : '', below: r.top >= prev.bottom, aboveNote: r.bottom <= m.top + 1, w: [r.left, r.right, innerWidth], overflow: c.scrollWidth > c.clientWidth + 1, label: c.getAttribute('aria-label'), box: [cs.borderTopWidth, cs.borderBottomWidth, cs.backgroundColor, cs.boxShadow] }; }"
HEAD = "() => { const b = document.querySelector('#btnPet'), r = b.getBoundingClientRect(), c = document.querySelector('#btnMe').getBoundingClientRect(), m = document.querySelector('#btnMenu').getBoundingClientRect(), t = document.querySelector('#titleText').getBoundingClientRect(), hd = b.querySelector('.pet-head'); return { shown: r.width > 0, size: [r.width, r.height], order: r.right <= c.left && c.right <= m.left, fits: m.right <= innerWidth && t.right <= r.left + 1 && t.width > 40, face: hd ? [hd.dataset.sheet, hd.dataset.expr] : null, text: b.innerText.trim(), label: b.getAttribute('aria-label') }; }"
PLAIN = ['0px', '0px', 'rgba(0, 0, 0, 0)', 'none']
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for (W, H, tag) in [(390, 844, 'm'), (320, 568, 's')]:
            ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, is_mobile=True)
            pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
            await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2600)
            c = await pg.evaluate(CARD); await pg.screenshot(path=f'shots/hs_{tag}_nopet.png')
            hd = await pg.evaluate(HEAD)
            ok(c and not c['hidden'] and c['petCard'] == 'hub-shop' and c['below'] and c['aboveNote'] and c['cls'] == ['next'] + ['todo'] * 6 and '7-Day Streak' in c['txt'] and '100' in c['txt'] and not c['overflow'] and c['box'] == PLAIN and not hd['shown'], f'{W}×{H} no pet yet: pet shop stays in the list, no face icon in the header, streak under it with no box', (c, hd))
            tz = await pg.evaluate("() => { const f = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); const n = new Date(), y = new Date(n - 864e5); return [f(n), f(y)]; }")
            await adopt(pg)
            S = await getS(pg); S['streak'] = {'n': 3, 'last': tz[1], 'days': [tz[1]], 'rewards': []}; await setS(pg, S)
            c = await pg.evaluate(CARD); await pg.screenshot(path=f'shots/hs_{tag}_d4.png')
            hd = await pg.evaluate(HEAD)
            ok(c and c['petCard'] == '' and c['below'] and c['aboveNote'] and c['cls'] == ['done'] * 3 + ['next'] + ['todo'] * 3 and not c['overflow'] and c['w'][0] >= 0 and c['w'][1] <= c['w'][2] and c['box'] == PLAIN, f'{W}×{H} with a pet, 3 days done: no pet card in the list; streak right under Vocabulary, no border / background / shadow, Day 4 is today', c)
            ok(hd['shown'] and hd['size'] == [40, 40] and hd['order'] and hd['fits'] and hd['face'] and hd['text'] == '' and 'My Pet' in hd['label'], '   header: round pet face only (no text), left of the coins, everything fits', hd)
            await pg.click('#btnPet'); await pg.wait_for_timeout(1500)
            rm = await pg.evaluate("() => [document.querySelector('#app').dataset.screen, getComputedStyle(document.querySelector('#btnPet')).display]")
            ok(rm == ['room', 'none'], '   tap the face → pet room; the face icon is not shown there', rm)
            await pg.click('#btnBack'); await pg.wait_for_timeout(700)
            bk = await pg.evaluate("() => [document.querySelector('#app').dataset.screen, document.querySelector('#btnPet').getBoundingClientRect().width]")
            ok(bk == ['hub', 40], '   Back → home, face icon again', bk)
            await pg.click('.hub-streak'); await pg.wait_for_timeout(700)
            t = await pg.evaluate("() => [document.querySelector('#app').dataset.screen, (document.querySelector('.streak .h-title') || {}).textContent]")
            ok(t == ['progress', '7-Day Streak'], '   tap → 7-Day Streak screen', t)
            S = await getS(pg); S['streak'] = {'n': 7, 'last': tz[0], 'days': [tz[0]], 'rewards': [tz[0]]}; await setS(pg, S)
            c = await pg.evaluate(CARD); await pg.screenshot(path=f'shots/hs_{tag}_d7.png')
            ok(c and c['cls'] == ['done'] * 7 and 'done for today' in c['label'], '   all 7 days done: 7 filled, chest open', c)
            ok(not errs, '   no errors', errs)
            await ctx.close()
        await b.close()
asyncio.run(main())
