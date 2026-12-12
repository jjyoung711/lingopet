import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt, INIT, bal
U='http://127.0.0.1:8766/index.html'
FAKE = """
(() => {
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  let cur = null, sp = false;
  const V = [{ lang: 'ja-JP', name: 'Kyoko', localService: true, default: false, voiceURI: 'k' }, { lang: 'ko-KR', name: 'Yuna', localService: true, default: true, voiceURI: 'y' }, { lang: 'en-US', name: 'Sam', localService: true, default: false, voiceURI: 's' }, { lang: 'zh-CN', name: 'Tingting', localService: true, default: false, voiceURI: 't' }];
  const S = { speaking: false, pending: false, paused: false, getVoices: () => V, speak(u) { cur = u; S.speaking = true; setTimeout(() => { if (cur === u && u.onstart) u.onstart({}); }, 40); u.__t = setTimeout(() => { if (cur === u) { S.speaking = false; cur = null; if (u.onend) u.onend({}); } }, window.__ttsMs || 1500); }, cancel() { if (cur) { const u = cur; cur = null; clearTimeout(u.__t); S.speaking = false; if (u.onerror) u.onerror({ error: 'interrupted' }); } }, resume() {}, pause() {}, addEventListener() {}, removeEventListener() {}, onvoiceschanged: null };
  Object.defineProperty(window, 'speechSynthesis', { value: S, configurable: true });
  try { sessionStorage.setItem('ig-seen', '1'); } catch (e) {}
})();
"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE + ";window.__voiceLog = [];")
        pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300])); pg.on('console', lambda m: errs.append('C:'+m.text[:200]) if m.type=='error' else None)
        await pg.goto(U); await pg.wait_for_timeout(2400); await adopt(pg,'dog',1,'Max'); await pg.wait_for_timeout(600)
        await pg.wait_for_timeout(300); await pg.evaluate("() => { const t=document.querySelector(\".tour-skip\"); if (t) t.click(); }"); await pg.wait_for_timeout(500)
        await pg.evaluate("() => document.getElementById(\"btnWork\").click()"); await pg.wait_for_timeout(700)
        await pg.click('.ja-lc.ja'); await pg.wait_for_timeout(700)
        await pg.click('.ja-be'); await pg.wait_for_timeout(700)
        await pg.click('.be-mode'); await pg.wait_for_timeout(900)
        print('screen', await pg.evaluate("() => document.getElementById('app').dataset.screen"))
        await pg.click('.sw-go'); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='/home/claude/hub/test/shots/be_deck0.png')
        print('deck0', await pg.evaluate("() => window.__beDeck()"), 'bal', await bal(pg))
        for i in range(1):
            # let it play fully
            await pg.wait_for_timeout(5000)
            box = await pg.evaluate("() => { const r = document.querySelector('.be-deck').getBoundingClientRect(); return [r.x,r.y,r.width,r.height]; }")
            y = box[1]+box[3]*0.45; x0 = box[0]+box[2]*0.2; x1 = box[0]+box[2]*0.85
            await pg.touchscreen.tap(0,0) if False else None
            # real touch swipe through CDP
            cdp = await ctx.new_cdp_session(pg)
            await cdp.send('Input.dispatchTouchEvent', {'type':'touchStart','touchPoints':[{'x':x0,'y':y}]})
            for s in range(1,9):
                await cdp.send('Input.dispatchTouchEvent', {'type':'touchMove','touchPoints':[{'x':x0+(x1-x0)*s/8,'y':y}]}); await pg.wait_for_timeout(16)
            await cdp.send('Input.dispatchTouchEvent', {'type':'touchEnd','touchPoints':[]})
            await pg.wait_for_timeout(900)
            print('  swCard', await pg.evaluate("() => [window.__swCard, (window.__voiceLog||[]).length, JSON.stringify((window.__voiceLog||[]).slice(-2)).slice(0,200)]"))
            print('after swipe', i, await pg.evaluate("() => window.__beDeck()"), 'pos', await pg.inner_text('.sw-pos'), 'bal', await bal(pg))
        await pg.screenshot(path='/home/claude/hub/test/shots/be_repro.png')
        print(errs[:6])
asyncio.run(main())
