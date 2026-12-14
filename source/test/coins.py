import asyncio, random
from playwright.async_api import async_playwright
URL = 'http://127.0.0.1:8766/index.html'; OUT = '/home/claude/hub/test/shots/'
INIT = "Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true }); try { sessionStorage.setItem('ig-seen', '1'); } catch (e) {} window.__langNoAsk = 1;"
async def bal(pg):
    """the real (saved) coin balance. The number in the header waits during a game and counts up on the end screen (stage 20), so read the label"""
    return int((await pg.get_attribute('#btnMe', 'aria-label')).rsplit(':', 1)[1].strip())
async def adopt(pg, sp='cat', nth=0, name='Nabi'):
    if await pg.locator('.hub-shop, .hub-pet').count(): await pg.click('.hub-shop, .hub-pet')      # stage 26: the app may open on the adoption page already
    await pg.wait_for_timeout(1500)
    await pg.click('.j-next'); await pg.wait_for_timeout(300)
    await pg.fill('.j-field input', 'Mina'); await pg.press('.j-field input', 'Enter'); await pg.wait_for_timeout(600)
    await pg.click(f'.j-sp[data-sp="{sp}"]'); await pg.wait_for_timeout(400)
    await pg.click(f'.j-breed >> nth={nth}'); await pg.wait_for_timeout(300)
    await pg.click('.j-next'); await pg.wait_for_timeout(400)
    await pg.fill('.j-field input', name); await pg.press('.j-field input', 'Enter'); await pg.wait_for_timeout(800)
    gift = (await pg.inner_text('.j-gift')).replace('\n', ' ') if await pg.locator('.j-gift').count() else ''
    await pg.click('.j-next'); await pg.wait_for_timeout(2500)
    return gift
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(1200); await pg.mouse.click(5, 300)
        gift = await adopt(pg); print('gift:', gift, '| balance', await bal(pg))
        await pg.screenshot(path=OUT + '10_room.png', full_page=True)
        # Hangul → Unit 1 → Letter Game
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(600)
        await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1200)
        host = pg.locator('.hg-host')
        await host.locator('.card.unit:not(.u-intro) >> nth=0').click(); await pg.wait_for_timeout(700)
        await host.locator('.gcard[data-act="letter"]').click(); await pg.wait_for_timeout(1500)
        b0 = await bal(pg)
        print('letter game screen:', await pg.get_attribute('#app', 'data-hg'), 'timer bar:', await host.locator('.q-timer').count())
        await pg.screenshot(path=OUT + '11_letter_timer.png')
        await pg.wait_for_timeout(13500)
        msg = await pg.inner_text('.coin-msg') if await pg.locator('.coin-msg').count() else ''
        b1 = await bal(pg); print('after waiting 13.5s:', b0, '->', b1, '| message:', msg)
        await pg.screenshot(path=OUT + '12_too_slow.png')
        # keep practising this question: no more coin changes
        for k in range(4):
            ch = host.locator('.choice:not([disabled])')
            if not await ch.count(): break
            await ch.nth(0).click(); await pg.wait_for_timeout(350)
            if await host.locator('.choice.right').count(): break
        await pg.wait_for_timeout(1600)
        b2 = await bal(pg); print('after practising the same question:', b2)
        exp = b2; log = []
        for q in range(5):
            await pg.wait_for_timeout(900)
            ch = host.locator('.choice:not([disabled])'); n = await ch.count()
            if not n: break
            await ch.nth(random.randrange(n)).click(); await pg.wait_for_timeout(300)
            first_right = await host.locator('.choice.right').count() > 0
            exp = exp + 1 if first_right else max(0, exp - 1); log.append('R' if first_right else 'W')
            for k in range(4):
                if await host.locator('.choice.right').count(): break
                ch = host.locator('.choice:not([disabled])')
                if not await ch.count(): break
                await ch.nth(0).click(); await pg.wait_for_timeout(300)
            await pg.wait_for_timeout(1300)
        print('first tries', ''.join(log), '| expected', exp, 'actual', await bal(pg))
        S = await pg.evaluate("() => { const s = JSON.parse(localStorage.getItem('korean-study-guest-v1')); return { games: s.games, ledger: s.ledger.slice(0, 8).map(e => e.d + ' ' + e.w) }; }")
        print('games:', S['games']); print('ledger:', S['ledger'])
        print('errors:', errs[:6])
        await b.close()
if __name__ == "__main__": asyncio.run(main())
