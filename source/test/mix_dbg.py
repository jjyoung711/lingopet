"""Settings: 'Mix with Other Apps' switch -> navigator.audioSession.type playback <-> ambient (iOS only)"""
import asyncio, sys
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
IOS_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
STUB = """(() => { const log = []; let t = 'auto'; window.__asLog = log; try { Object.defineProperty(navigator, 'standalone', { configurable: true, value: true }); } catch (e) {}
  Object.defineProperty(navigator, 'audioSession', { configurable: true, value: { get type() { return t; }, set type(v) { t = v; log.push(v + ' @' + Math.round(performance.now()) + ' ' + (new Error().stack.split('\\n').slice(2,5).map(x=>x.replace(/https?:\\/\\/[^ ]*\\//,'').trim()).join(' < '))); } } }); })();"""
def ok(c, m, extra=''): print(('PASS ' if c else 'FAIL ') + m, extra)
async def open_settings(pg):
    await pg.click('#btnMenu'); await pg.wait_for_timeout(250); await pg.click('.mm-row[data-k="settings"]'); await pg.wait_for_timeout(400)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True, user_agent=IOS_UA)
        await ctx.add_init_script(STUB); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1');sessionStorage.setItem('ig-seen','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300); await pg.wait_for_timeout(300)
        ok(await pg.evaluate("() => navigator.audioSession.type") == 'playback', '1. iPhone default: audio session = playback (as before)', await pg.evaluate("() => window.__asLog"))
        await open_settings(pg)
        ok(await pg.locator('.sw.mx').count() == 1, '2. switch is shown on iPhone'); ok(not await pg.is_checked('.sw.mx'), '   default off')
        await pg.screenshot(path='/tmp/mix_sheet.png')
        await pg.click('.sw.mx'); await pg.wait_for_timeout(300)
        ok(await pg.evaluate("() => navigator.audioSession.type") == 'ambient', '3. switch on -> ambient (mixes with YouTube)', await pg.evaluate("() => window.__asLog"))
        ok(await pg.evaluate("() => window.__audio && 1") and 'mix' in (await pg.evaluate("() => JSON.stringify(Object.keys(JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /audio/i.test(k) && localStorage.getItem(k).includes('bgmVol')) || '') || '{}')))")), '   saved with the sound settings')
        await pg.evaluate("history.back()"); await pg.wait_for_timeout(400)
        await pg.reload(); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        ok(await pg.evaluate("() => navigator.audioSession.type") == 'ambient', '4. after reload still ambient'); print(*await pg.evaluate("() => window.__asLog"), sep='\n')
        await open_settings(pg); ok(await pg.is_checked('.sw.mx'), '   switch shows on')
        await pg.evaluate("() => { navigator.audioSession.type = 'play-and-record'; }")
        await pg.click('.sw.mx'); await pg.wait_for_timeout(300)
        ok(await pg.evaluate("() => navigator.audioSession.type") == 'play-and-record' and await pg.evaluate("() => window.__asPref") == 'playback', '5. toggled off while recording: recording session untouched, pref = playback', await pg.evaluate("() => [navigator.audioSession.type, window.__asPref]"))
        await pg.evaluate("() => { navigator.audioSession.type = window.__asPref; }")
        await pg.click('.sw.mx'); await pg.wait_for_timeout(300); await pg.click('.sw.mx'); await pg.wait_for_timeout(300)
        ok(await pg.evaluate("() => navigator.audioSession.type") == 'playback', '6. off again -> playback')
        print('errors', [e for e in errs if 'favicon' not in e][:5]); await ctx.close()
        ctx2 = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx2.add_init_script("try{localStorage.setItem('lp-tour2','1');sessionStorage.setItem('ig-seen','1')}catch(e){}")
        pg2 = await ctx2.new_page(); await pg2.goto('http://127.0.0.1:8766/index.html'); await pg2.wait_for_timeout(1500); await pg2.mouse.click(5, 300); await pg2.wait_for_timeout(300)
        await open_settings(pg2); ok(await pg2.locator('.sw.mx').count() == 0, '7. non-iPhone: switch hidden')
        await b.close()
asyncio.run(main())
