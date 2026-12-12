"""probe: open the game from a vocabulary unit, practice mode, screenshots of the intro, play and done screens."""
import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import adopt
from fakevoice import FAKE
from beatutil import DICT, open_vocab, wait_phase
async def main():
    W, H = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (390, 844)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE); await ctx.add_init_script(DICT); await ctx.add_init_script("window.__dict.cfg.enabled = false; window.__beatBpm = 360;")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:400]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 1, 'Bo')
        await open_vocab(pg, 2); await pg.wait_for_timeout(600); await pg.screenshot(path=f'shots/bt0_intro_{W}.png')
        print(await pg.evaluate("() => ({ title: document.querySelector('#title, .title, header h1') && document.querySelector('header').innerText.slice(0, 60), mic: document.querySelector('.bt-mic').textContent, btns: [...document.querySelectorAll('.bt-intro button:not(.bt-w)')].map(b => [b.textContent, b.hidden, b.disabled]), words: __beat.G.words.map(w => w.ko) })"))
        await pg.click('.bt-prac'); await pg.wait_for_timeout(1500); await pg.screenshot(path=f'shots/bt0_play_{W}.png')
        print(await pg.evaluate("() => ({ phase: __beat.G.phase, audio: __beat.G.audio, cards: __beat.G.cards.length, bgm: __audio.bgmState(), solo: __audio.soloing, beat: __audio.beatLevel() })"))
        await wait_phase(pg, 'done', 40000); await pg.wait_for_timeout(700); await pg.screenshot(path=f'shots/bt0_done_{W}.png')
        print(await pg.evaluate("() => ({ fin: document.querySelector('.fin').innerText.slice(0, 200), hl: __hl.length, kicks: __beatLog.filter(x => x[0] === 'kick').length, bgm: __audio.bgmState().on })"), errs[:3])
        await b.close()
asyncio.run(main())
