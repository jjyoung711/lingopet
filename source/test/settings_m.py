"""Settings: first item at the top of the menu on every screen; all sound settings inside; Back closes it."""
import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt
from match1 import ok
async def menu_first(pg):
    await pg.click('#btnMenu'); await pg.wait_for_timeout(250)
    rows = await pg.eval_on_selector_all('.mm .mm-row', 'els => els.map(e => e.textContent.trim())')
    return rows
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300); await pg.wait_for_timeout(300)
        rows = await menu_first(pg)
        ok(rows[0] == 'Settings' and 'Sound' not in await pg.inner_text('.mm'), '1. Home (no pet yet): menu starts with Settings; no separate sound switches', rows)
        await pg.screenshot(path='shots/set_menu.png')
        await pg.click('.mm-row[data-k="settings"]'); await pg.wait_for_timeout(300)
        txt = await pg.inner_text('.sheet-bg .sheet')
        ok(all(k in txt for k in ['Sound effects', 'Volume', 'Music', 'Account']), '2. Settings has sound effects, volume, music, account', txt.replace('\n', ' | ')[:160])
        await pg.screenshot(path='shots/set_sheet.png')
        m0 = await pg.is_checked('.sheet .mu'); await pg.click('.sheet .mu'); await pg.wait_for_timeout(200)
        f0 = await pg.is_checked('.sheet .fx'); await pg.click('.sheet .fx'); await pg.wait_for_timeout(200)
        st = await pg.evaluate("() => [localStorage.getItem('hub-music'), localStorage.getItem('hub-sfx')]")
        ok(st[0] == ('0' if m0 else '1') and json.loads(st[1])['on'] == (not f0), '   music and sound switches work and are saved', st)
        await pg.evaluate('history.back()'); await pg.wait_for_timeout(400)
        ok(await pg.locator('.sheet-bg').count() == 0 and await pg.locator('.hub-card.vocab').count() == 1, '3. Back closes Settings and stays on Home')
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="settings"]'); await pg.wait_for_timeout(250)
        ok(await pg.is_checked('.sheet .mu') == (not m0) and await pg.is_checked('.sheet .fx') == (not f0), '   reopening shows the saved state')
        await pg.click('.sheet .mu'); await pg.click('.sheet .fx'); await pg.click('.sheet .x'); await pg.wait_for_timeout(200)
        await adopt(pg, 'dog', 0, 'Coco')
        # Hangul app, a vocab game, My Page
        for name, go in [('Hangul', ".hub-card.hangul, .hub-card:has-text('Learn to Read')"), ('Vocab game', None), ('My Page', '#btnMe')]:
            await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(500)
            if name == 'Vocab game':
                await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(300)
                await pg.click('.toc-card >> nth=0'); await pg.wait_for_timeout(300); await pg.click('.mode:has-text("Word Connect")'); await pg.wait_for_timeout(900)
            else:
                await pg.click(go); await pg.wait_for_timeout(900)
            rows = await menu_first(pg); 
            await pg.click('.mm-row[data-k="settings"]'); await pg.wait_for_timeout(300)
            ok(rows[0] == 'Settings' and await pg.locator('.sheet-bg .sheet').count() == 1, f'4. {name}: Settings is the first menu item and opens', rows)
            if name == 'Hangul': await pg.screenshot(path='shots/set_hangul.png')
            await pg.click('.sheet .x'); await pg.wait_for_timeout(200)
        gear = await pg.locator('#tools [aria-label="Settings"]').count()
        ok(gear == 0, '5. My Page: no second settings button')
        print('errors', errs[:3]); await b.close()
asyncio.run(main())
