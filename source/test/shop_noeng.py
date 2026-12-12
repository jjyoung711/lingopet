"""Pet Shop: no English item names on the cards (Care · Toys · Farm · Decor · Wear · Storage · toy inventory · walk shop) — pictures only (bigger),
   place buttons (Room · Yard · Beach · Camp · Club · Bathroom) and door buttons are icons, Wear try-on stage is deep blue with no 'Wearing …' caption."""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
def ok(c, label, info=''): print(('PASS ' if c else 'FAIL ') + label + ('  ' + str(info) if info != '' else ''))
async def dismiss(pg):
    for _ in range(4):
        if await pg.locator('.tour-skip').count(): await pg.click('.tour-skip', force=True); await pg.wait_for_timeout(400)
        if await pg.locator('.pz-ok').count(): await pg.click('.pz-ok', force=True); await pg.wait_for_timeout(600)
        await pg.evaluate("() => { const z = document.querySelector('.pz-shade'); if (z) z.click(); }"); await pg.wait_for_timeout(200)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1');localStorage.setItem('lp-tour','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2400)
        await adopt(pg, 'dog'); await dismiss(pg)
        E = lambda e: pg.evaluate("() => " + e)
        await E("(__pet.S.coins.balance = 900)")
        await pg.click('.pr-nav [data-k="shop"]'); await pg.wait_for_timeout(800)
        async def tab(k): await pg.click(f'.sh-tabs button[data-k="{k}"]'); await pg.wait_for_timeout(800)
        # Care
        await tab('care')
        r = await E("({ cards: document.querySelectorAll('.shop-body .sh-care').length, names: document.querySelectorAll('.shop-body .sh-care b').length, pic: Math.min(...[...document.querySelectorAll('.shop-body .sh-care .sh-ic')].map(e => Math.round(e.getBoundingClientRect().height))), aria: [...document.querySelectorAll('.shop-body .sh-care .sh-ic')].map(e => e.getAttribute('aria-label')) })")
        ok(r['cards'] == 3 and r['names'] == 0 and r['pic'] >= 100 and all(r['aria']), 'Care: 3 cards (food · water · shampoo; the Bible card too), no names, big pictures, picture has a spoken name', r)
        # Toys (buy a toy so the inventory has one)
        await tab('toys')
        r = await E("({ cards: document.querySelectorAll('.shop-body .sh-toy').length, names: document.querySelectorAll('.shop-body .sh-toy > b').length, pic: Math.min(...[...document.querySelectorAll('.shop-body .sh-toy .sh-ic')].map(e => Math.round(e.getBoundingClientRect().height))) })")
        ok(r['cards'] >= 4 and r['names'] == 0 and r['pic'] >= 100, 'Toys: no names, big pictures', r)
        await pg.click('.shop-body .sh-toy .buy >> nth=0'); await pg.wait_for_timeout(600)
        # Farm
        await tab('farm')
        r = await E("({ cards: document.querySelectorAll('.fm-good').length, names: document.querySelectorAll('.fm-good > b').length, pic: Math.min(...[...document.querySelectorAll('.fm-good .sh-ic')].map(e => Math.round(e.getBoundingClientRect().height))) })")
        ok(r['cards'] == 3 and r['names'] == 0 and r['pic'] >= 90, 'Farm: 3 cards, no names, bigger pictures', r)
        # Decor
        await tab('decor')
        r = await E("({ cards: document.querySelectorAll('.shop-body .sh-deco').length, names: document.querySelectorAll('.shop-body .sh-deco > b, .shop-body .sh-door > b, .shop-body .dr-card > b').length, heads: [...document.querySelectorAll('.shop-body h4')].map(e => e.textContent) })")
        ok(r['cards'] >= 10 and r['names'] == 0 and r['heads'] == [], 'Decor: wallpaper · floor · door cards have no names, no section headings', r)
        r = await E("({ chips: [...document.querySelectorAll('.dr-scope .sty-chip')].map(e => [e.textContent.trim(), !!e.querySelector('svg'), e.getAttribute('aria-label')]) })")
        ok(len(r['chips']) == 3 and all(c[0] == '' and c[1] and c[2] for c in r['chips']), 'Decor: door buttons are icons', r)
        # Wear
        await tab('wear')
        r = await E("({ now: !!document.querySelector('.wr-now'), names: document.querySelectorAll('.wr-card > b').length, heads: document.querySelectorAll('.wr h4').length, bg: getComputedStyle(document.querySelector('.wr-fig')).backgroundImage, btn: [...document.querySelectorAll('.wr-wear')].map(e => e.textContent.trim()) })")
        ok(not r['now'] and r['names'] == 0 and r['heads'] == 0 and 'rgb(58, 102, 194)' in r['bg'] and all(t == '' for t in r['btn']), 'Wear: no caption, no names, no headings, deep blue stage', r)
        await pg.click('.wr-card .buy >> nth=0'); await pg.wait_for_timeout(900)
        r = await E("({ btn: [...document.querySelectorAll('.wr-wear')].map(e => [e.textContent.trim(), !!e.querySelector('svg'), e.getAttribute('aria-label')]), now: !!document.querySelector('.wr-now') })")
        ok(len(r['btn']) == 1 and r['btn'][0][0] == '' and r['btn'][0][1] and not r['now'], 'Wear: the worn hat\'s button is an icon (check), no caption', r)
        await pg.screenshot(path='/tmp/shots/ne_wear.png')
        await pg.click('.wr-wear'); await pg.wait_for_timeout(700)
        r = await E("[...document.querySelectorAll('.wr-wear')].map(e => [e.textContent.trim(), !!e.querySelector('svg'), e.getAttribute('aria-label')])")
        ok(len(r) == 1 and r[0][0] == '' and r[0][1] and r[0][2].startswith('Wear'), 'Wear: after taking it off the button is the hanger icon', r)
        # Furniture: place buttons are icons
        await tab('furniture')
        r = await E("({ chips: [...document.querySelectorAll('.pk-places .sty-chip')].map(e => [e.textContent.trim(), !!e.querySelector('svg'), e.getAttribute('aria-label')]) })")
        ok(len(r['chips']) >= 5 and all(c[0] == '' and c[1] and c[2] for c in r['chips']), 'Furniture: place buttons (house · yard · beach · camp · club · bathroom) are icons', r)
        await pg.screenshot(path='/tmp/shots/ne_furn.png')
        # Storage
        await tab('mine')
        r = await E("({ cards: document.querySelectorAll('.mi-card').length, names: document.querySelectorAll('.mi-card > b').length })")
        ok(r['cards'] > 0 and r['names'] == 0, 'Storage: furniture and wallpaper/floor cards have no names', r)
        await pg.screenshot(path='/tmp/shots/ne_mine.png')
        # toy inventory in the room
        await pg.click('#btnBack'); await pg.wait_for_timeout(1800); await dismiss(pg)
        await pg.click('.pr-bar [data-k="toys"]', force=True); await pg.wait_for_timeout(600)
        r = await E("({ its: document.querySelectorAll('.iv-it').length, names: document.querySelectorAll('.iv-it > b').length, art: Math.round(document.querySelector('.iv-it .art').getBoundingClientRect().height) })")
        ok(r['its'] >= 1 and r['names'] == 0 and r['art'] >= 60, 'Toy inventory: no names, bigger pictures', r)
        await pg.screenshot(path='/tmp/shots/ne_inv.png')
        print('errs', errs[:5])
        await b.close()
asyncio.run(main())
