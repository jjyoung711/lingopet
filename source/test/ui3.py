"""Unit pages: study boxes on top, games as square cards in two columns with the same icons in Hangul and Vocabulary.
   Syllable Game: real drag and drop (click alone does nothing). Hangul Jamo Game: plain letters."""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, bal, INIT
from match1 import ok
U = 'http://127.0.0.1:8766/index.html'
GRID = """(root) => { const R = root || document; const g = R.querySelector('.ggrid'); if (!g) return null; const cs = [...g.querySelectorAll('.gcard')]; const gr = g.getBoundingClientRect();
  return { names: cs.map(c => c.querySelector('b').textContent), sq: cs.every(c => { const r = c.getBoundingClientRect(); return Math.abs(r.width - r.height) < 1.5; }), cols: new Set(cs.map(c => Math.round(c.getBoundingClientRect().left))).size,
    fit: cs.every(c => c.scrollHeight <= c.clientHeight + 1 && c.scrollWidth <= c.clientWidth + 1 && [...c.children].every(k => { const a = k.getBoundingClientRect(), b = c.getBoundingClientRect(); return a.width === 0 || (a.top >= b.top - 0.5 && a.bottom <= b.bottom + 0.5 && a.left >= b.left - 0.5 && a.right <= b.right + 0.5); })),
    w: Math.round(cs[0].getBoundingClientRect().width), gw: Math.round(gr.width), art: Object.fromEntries(cs.map(c => [c.dataset.kind, c.querySelector('.ga').className.replace(' ga-on', '') + c.querySelector('.ga').innerHTML])), on: cs.map(c => c.querySelector('.ga').classList.contains('ga-on')), s: cs.map(c => c.dataset.s), top: Math.round(gr.top) }; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for (W, H) in [(390, 844), (320, 568), (1280, 800)]:
            mobile = W < 600
            ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=mobile, is_mobile=mobile)
            await ctx.add_init_script(INIT)
            pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
            await pg.goto(U); await pg.wait_for_timeout(2600)
            await adopt(pg, 'dog', 1, 'Max')
            await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
            b0 = await bal(pg)
            await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(300)
            await pg.click('.toc-card >> nth=0'); await pg.wait_for_timeout(900)
            g = await pg.evaluate(GRID)
            order = await pg.evaluate("() => { const sw = document.querySelector('.sw-mode, .modes .mode'); const gr = document.querySelector('.ggrid'); const sr = sw.getBoundingClientRect(); return [sr.bottom <= gr.getBoundingClientRect().top, sr.width > sr.height * 1.6, document.querySelectorAll('.modes .mode').length]; }")
            if W != 320: await pg.screenshot(path=f'shots/u3_vocab_{W}.png')
            ok(order[0] and order[1] and order[2] == 1, f'{W}×{H} 1. vocabulary unit: the study item (Word Swipe) is a long box on top', order)
            ok(g['names'] == ['Jamo Game', 'Picture Game', 'Check the Meaning', 'Word Connect', 'Word Rain', 'Say It on the Beat', 'Say the Word'] and g['sq'] and g['cols'] == 2 and g['fit'] and g['gw'] <= 520, f"   games: 7 square cards (stage 41: + Say the Word) in 2 columns ({g['w']} px each), nothing cut off, grid ≤ 520 px wide", (g['names'], g['sq'], g['cols'], g['fit'], g['gw']))
            await pg.wait_for_timeout(600); on = (await pg.evaluate(GRID))['on']
            await pg.evaluate("() => document.querySelector('.view').scrollTo(0, 99999)"); await pg.wait_for_timeout(500)
            off = (await pg.evaluate(GRID))['on']; vis = await pg.evaluate("() => [...document.querySelectorAll('.gcard')].map(c => { const r = c.getBoundingClientRect(); return r.bottom > 60 && r.top < innerHeight; })")
            ok(any(on) and all((not o) or v for o, v in zip(off, vis)) and await bal(pg) == b0, '   icons move only while their card is on screen; looking at the page changes no coins', (on, off, vis))
            vart = g['art']
            # ── Hangul unit 1 ──
            await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400); await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1000)
            hg = pg.locator('.hg-host')
            async def unit(i): await hg.evaluate("(h, i) => h.shadowRoot.querySelectorAll('.card.unit:not(.u-intro):not(.rv-card)')[i].click()", i); await pg.wait_for_timeout(600)
            await unit(0)
            hgrid = await hg.evaluate("(h) => (" + GRID + ")(h.shadowRoot)")
            st = await hg.evaluate("(h) => { const r = h.shadowRoot; const cs = [...r.querySelectorAll('.act-list .card.act')]; const g = r.querySelector('.ggrid').getBoundingClientRect(); return { names: cs.map(c => c.querySelector('b').textContent), above: cs.every(c => c.getBoundingClientRect().bottom <= g.top), long: cs.every(c => { const b = c.getBoundingClientRect(); return b.width > b.height * 1.6; }), heads: [...r.querySelectorAll('.h-title, .g-h')].map(e => e.textContent) }; }")
            if W != 320: await pg.screenshot(path=f'shots/u3_hangul_{W}.png')
            ok(st['names'] == ['Learn Sounds', 'Write Letters', 'Word Cards'] and st['above'] and st['long'] and st['heads'] == ['Learn', 'Games'], '2. Hangul unit: study items first as long boxes, in the old order', st)
            ok(hgrid['names'] == ['Letter Game', 'Picture Game', 'Jamo Game', 'Word Connect', 'Say It on the Beat', 'Say the Word'] and hgrid['sq'] and hgrid['cols'] == 2 and hgrid['fit'], '   games: square cards in 2 columns, nothing cut off', (hgrid['names'], hgrid['sq'], hgrid['cols'], hgrid['fit'], hgrid['w']))
            ok(all(hgrid['art'][k] == vart[k] for k in ('jamo', 'syllable', 'connect')), '   the same game has the same name and the same moving icon in Hangul and Vocabulary')
            # final consonants unit and Total Review
            await pg.click('#btnBack'); await pg.wait_for_timeout(400); await unit(4)
            fg = await hg.evaluate("(h) => (" + GRID + ")(h.shadowRoot)"); fs = await hg.evaluate("(h) => [...h.shadowRoot.querySelectorAll('.act-list .card.act b')].map(e => e.textContent)")
            ok(fs == ['Learn Sounds', 'Learn Letters', 'Write Letters', 'Word Cards'] and fg['names'] == ['Sort', 'Listen', 'Build & Read', 'Jamo Game', 'Word Connect', 'Say It on the Beat'] and fg['sq'] and fg['fit'], '   Final Consonants: 4 study boxes, 6 game cards (no game lost)', (fs, fg['names']))
            await pg.click('#btnBack'); await pg.wait_for_timeout(400)
            await hg.evaluate("(h) => h.shadowRoot.querySelector('.card.rv-card').click()"); await pg.wait_for_timeout(600)
            rg = await hg.evaluate("(h) => (" + GRID + ")(h.shadowRoot)")
            ok(rg['names'] == ['Jamo Game', 'Picture Game', 'Check the Meaning', 'Word Rain', 'Word Connect', 'Say It on the Beat'] and rg['sq'] and rg['fit'], '   Total Review: 6 game cards (stage 25: + Check the Meaning)', rg['names'])
            # ── Hangul Jamo Game: plain letters like the vocabulary one ──
            await hg.evaluate("(h) => h.shadowRoot.querySelector('[data-game=\"build\"]').click()"); await pg.wait_for_timeout(1200)
            jt = await hg.evaluate("(h) => { const t = h.shadowRoot.querySelector('.bw-tile'), cs = getComputedStyle(t), s = h.shadowRoot.querySelector('.bw-slot'), ss = getComputedStyle(s); return { svg: !!t.querySelector('svg'), text: t.textContent.trim().length, weight: cs.fontWeight, color: cs.color, slotBg: ss.backgroundColor, slotBorder: ss.borderBottomWidth, radius: ss.borderTopLeftRadius }; }")
            if W == 390: await pg.screenshot(path='shots/u3_hgjamo.png')
            await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
            await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(300); await pg.click('.toc-card >> nth=0'); await pg.wait_for_timeout(500)
            await pg.click('.gcard[data-game="merge"]'); await pg.wait_for_timeout(1200)
            vt = await pg.evaluate("() => { const t = document.querySelector('.jamo'), cs = getComputedStyle(t), s = document.querySelector('.mg-block'), ss = getComputedStyle(s); return { weight: cs.fontWeight, color: cs.color, slotBg: ss.backgroundColor, slotBorder: ss.borderBottomWidth, radius: ss.borderTopLeftRadius }; }")
            if W == 390: await pg.screenshot(path='shots/u3_vjamo.png')
            ok(not jt['svg'] and jt['text'] == 1 and all(jt[k] == vt[k] for k in ('weight', 'color', 'slotBg', 'slotBorder', 'radius')), '3. Hangul Jamo Game: plain letters (no wooden pieces), same weight / colour / box style as the Vocabulary Jamo Game', (jt, vt))
            ok(not errs, '   no errors', errs)
            await ctx.close()
        await b.close()
asyncio.run(main())
