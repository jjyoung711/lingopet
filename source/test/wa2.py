"""probe: pictures in the beat game (vocab + Hangul words), the Hangul review list, Hangul Total Review word cards; 320 px"""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt
from fakevoice import FAKE
from beatutil import DICT, open_vocab
from beat1 import until
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 360, 'height': 740}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE); await ctx.add_init_script(DICT); await ctx.add_init_script("window.__dict.cfg.enabled = false; window.__beatBpm = 240;")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600); await adopt(pg, 'cat', 0, 'Mi')
        await open_vocab(pg, 6); await pg.screenshot(path='shots/wa2_bt_intro.png'); await pg.click('.bt-prac')
        await until(pg, "() => __teach.length >= 1", 20000); await pg.wait_for_timeout(250); await pg.screenshot(path='shots/wa2_bt_teach.png')
        await until(pg, "() => { const h = __hl[__hl.length - 1]; return h && h.round === 'Round 5/8'; }", 60000); await pg.screenshot(path='shots/wa2_bt_round.png')
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
        await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1000); hg = pg.locator('.hg-host')
        await hg.evaluate("(h) => h.shadowRoot.querySelectorAll('.card.unit:not(.u-intro):not(.rv-card)')[3].click()"); await pg.wait_for_timeout(600)
        await hg.evaluate("(h) => h.shadowRoot.querySelector('[data-act=\"beat\"]').click()"); await pg.wait_for_timeout(800); await pg.screenshot(path='shots/wa2_hg_beat.png')
        await pg.click('#btnBack'); await pg.wait_for_timeout(600)
        await hg.evaluate("(h) => h.shadowRoot.querySelector('[data-act=\"cards\"]').click()"); await pg.wait_for_timeout(900); await pg.screenshot(path='shots/wa2_hg_cards.png')
        await pg.click('#btnBack'); await pg.wait_for_timeout(600); await pg.click('#btnBack'); await pg.wait_for_timeout(600)
        await hg.evaluate("(h) => h.shadowRoot.querySelector('.card.rv-card').click()"); await pg.wait_for_timeout(800); await pg.screenshot(path='shots/wa2_hg_review.png')
        print(errs[:3])
        await b.close()
asyncio.run(main())
