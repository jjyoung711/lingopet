"""Hangul Word Cards: the word once; a syllable plays only itself; the area right of the word plays the whole word."""
import asyncio
from playwright.async_api import async_playwright
from match1 import ok
U = 'http://127.0.0.1:8766/index.html'
SPY = "(() => { window.__spoken = []; })();"
INFO = """(h) => { const r = h.shadowRoot, card = r.querySelector('.wc-card'), syl = [...r.querySelectorAll('.wc-syl')], all = r.querySelector('.wc-all'), box = r.querySelector('.wc-syls'), cr = card.getBoundingClientRect(), br = box.getBoundingClientRect(), ar = all.getBoundingClientRect();
  const word = [...box.childNodes].map(n => n.textContent).join(''); const txt = card.textContent;
  return { word, times: txt.split(word).length - 1, syl: syl.map(s => s.textContent), parts: r.querySelectorAll('.wc-parts, .part, .wc-word').length, picText: r.querySelector('.wc-pic').innerText.trim(), oneLine: new Set(syl.map(s => Math.round(s.getBoundingClientRect().top))).size <= 1, gaps: syl.slice(1).map((s, i) => Math.round(s.getBoundingClientRect().left - syl[i].getBoundingClientRect().right)),
    right: ar.left >= br.right - 1 && ar.right <= cr.right + 1 && ar.width >= 44 && ar.height >= 44, inside: br.left >= cr.left - 1 && ar.right <= cr.right + 1, en: r.querySelector('.wc-en').textContent, lab: [syl[0].getAttribute('aria-label'), all.getAttribute('aria-label')], on: syl.map(s => s.classList.contains('on')), allOn: box.classList.contains('all'), p: r.querySelector('.p-txt').textContent }; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for (W, H) in [(390, 844), (320, 568)]:
            ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, is_mobile=True)
            pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
            await pg.goto(U); await pg.wait_for_timeout(2600)
            await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1000)
            hg = pg.locator('.hg-host')
            await hg.evaluate("(h) => h.shadowRoot.querySelectorAll('.card.unit:not(.u-intro):not(.rv-card)')[4].click()"); await pg.wait_for_timeout(600)
            await hg.evaluate("(h) => h.shadowRoot.querySelector('.card.act[data-act=cards]').click()"); await pg.wait_for_timeout(900)
            i0 = await hg.evaluate(INFO); seen = {}; bad = None
            for k in range(14):
                i = await hg.evaluate(INFO); seen.setdefault(len(i['syl']), (k, i))
                if not (i['times'] == 1 and i['parts'] == 0 and i['picText'] == '' and i['oneLine'] and i['right'] and i['inside'] and all(g <= 3 for g in i['gaps'])): bad = i; break
                nxt = await hg.evaluate("(h) => { const b = h.shadowRoot.querySelector('[data-a=next]'); if (b.hidden) return false; b.click(); return true; }"); await pg.wait_for_timeout(450)
                if not nxt: break
            ok(bad is None, f'{W}×{H} 1. every card: the word is written once (no second copy below), syllables sit together on one line, the tap area on the right is inside the card', bad or sorted((n, v[1]['word']) for n, v in seen.items()))
            multi = max(seen); k_multi = seen[multi][0]; k_one = seen[1][0] if 1 in seen else None
            async def goto(k):
                cur = int((await hg.evaluate("(h) => h.shadowRoot.querySelector('.p-txt').textContent")).split()[1]) - 1
                while cur != k:
                    d = 1 if k > cur else -1
                    await hg.evaluate("(h, d) => h.shadowRoot.querySelector(d > 0 ? '[data-a=next]' : '[data-a=prev]').click()", d); await pg.wait_for_timeout(380); cur += d
            await goto(k_multi); await pg.evaluate(SPY); i = await hg.evaluate(INFO); word = i['word']
            if W == 390: await pg.screenshot(path='shots/cd_multi.png')
            await hg.evaluate("(h) => h.shadowRoot.querySelectorAll('.wc-syl')[1].click()"); await pg.wait_for_timeout(120)
            mid = await hg.evaluate(INFO); await pg.wait_for_timeout(1500)
            said = await pg.evaluate("() => window.__spoken.splice(0)")
            ok(said == [i['syl'][1]] and mid['on'] == [k == 1 for k in range(len(mid['syl']))] and not mid['allOn'], f"2. '{word}': tapping '{i['syl'][1]}' plays one sound (that syllable only) and marks only it", (said, mid['on']))
            box = await hg.evaluate("(h) => { const r = h.shadowRoot.querySelector('.wc-all').getBoundingClientRect(); return [r.left + r.width * 0.5, r.top + r.height / 2]; }")
            await pg.touchscreen.tap(box[0], box[1]); await pg.wait_for_timeout(60)
            mid = await hg.evaluate(INFO); await pg.wait_for_timeout(1500)
            said = await pg.evaluate("() => window.__spoken.splice(0)")
            ok(said == [word] and mid['allOn'] and not any(mid['on']), f"   tapping the empty area right of '{word}' plays the whole word once (as one word) and marks the whole line", (said, mid['allOn']))
            await hg.evaluate("(h) => { const s = h.shadowRoot.querySelectorAll('.wc-syl'); s[0].click(); s[1].click(); s[s.length - 1].click(); }"); await pg.wait_for_timeout(100)
            mid = await hg.evaluate(INFO); await pg.wait_for_timeout(1600); said = await pg.evaluate("() => window.__spoken.splice(0)"); late = await hg.evaluate(INFO)
            ok(mid['on'].count(True) == 1 and mid['on'][-1] and said == [i['syl'][0], i['syl'][1], i['syl'][-1]] and not any(late['on']), '   three quick taps: only the last syllable stays marked; nothing plays later on its own', (mid['on'], said))
            c = await hg.evaluate("(h) => { const r = h.shadowRoot.querySelector('.wc-syls').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }")
            p0 = (await hg.evaluate(INFO))['p']
            await pg.evaluate("""([x, y]) => { const el = document.querySelector('.hg-host').shadowRoot.elementFromPoint(x, y); const ev = (t, dx) => el.dispatchEvent(new PointerEvent(t, { bubbles: true, composed: true, clientX: x + dx, clientY: y, pointerId: 5 })); ev('pointerdown', 0); ev('pointermove', -40); ev('pointermove', -90); ev('pointerup', -90); el.click(); }""", c); await pg.wait_for_timeout(500)
            p1 = (await hg.evaluate(INFO))['p']; said = await pg.evaluate("() => window.__spoken.splice(0)"); await pg.wait_for_timeout(450)
            ok(p0 != p1 and said == [], '   swiping over the word goes to the next card and plays nothing', (p0, p1, said))
            if k_one is not None:
                await goto(k_one); i = await hg.evaluate(INFO)
                await hg.evaluate("(h) => h.shadowRoot.querySelector('.wc-syl').click()"); await pg.wait_for_timeout(900); s1 = await pg.evaluate("() => window.__spoken.splice(0)")
                await hg.evaluate("(h) => h.shadowRoot.querySelector('.wc-all').click()"); await pg.wait_for_timeout(900); s2 = await pg.evaluate("() => window.__spoken.splice(0)")
                if W == 390: await pg.screenshot(path='shots/cd_one.png')
                ok(i['times'] == 1 and len(i['syl']) == 1 and s1 == [i['word']] and s2 == [i['word']], f"3. one-syllable word '{i['word']}': written once; the syllable and the right-hand area both play it", (s1, s2))
            ok(i0['lab'][0].startswith('Listen: ') and i0['lab'][1].startswith('Listen to the whole word: '), '   names for screen readers', i0['lab'])
            ok(not errs, '   no errors', errs)
            await ctx.close()
        await b.close()
asyncio.run(main())
