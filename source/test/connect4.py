"""Word Connect 4×4: 16 tiles / 8 pairs on every start path (SNU units, Hangul units, Total Review), range-only words, rounds, coins, streak."""
import asyncio, json, re
from playwright.async_api import async_playwright
from coins import adopt, bal
from match1 import U, ok
from furn1 import state, put
src = open('/home/claude/hub/build/hangul_original.html', encoding='utf-8').read()
j = src.index('  const UNITS = ['); k = src.index('\n  ];', j); blk = src[j:k]
HG = dict(zip(re.findall(r'\n    \{"id": "(\w+)"', blk), [re.findall(r'"ko": "([^"]+)", "en"', p) for p in re.split(r'\n    \{"id": "\w+"', blk)[1:]]))
r0 = src.index('const REVIEW = '); RV = json.loads(src[r0 + len('const REVIEW = '):src.index('];', r0) + 1])
BOARD = """() => { const b = document.querySelector('.wc-board'); if (!b || !b.dataset.grid) return null; const g = b.dataset.grid.split('x').map(Number);
  const cs = [...document.querySelectorAll('.wc-card')].map((e) => { const r = e.getBoundingClientRect(), t = e.querySelector('.wc-txt'), tl = e.querySelector('.wc-tile'); return { cell: +e.dataset.cell, w: e.dataset.w, gone: e.classList.contains('gone') || e.classList.contains('hit'), up: e.classList.contains('up'), r: [r.left, r.top, r.right, r.bottom], clip: t.scrollWidth - t.clientWidth > 1 || tl.scrollHeight - tl.clientHeight > 1, fs: parseFloat(t.style.fontSize), pic: !!e.querySelector('.wc-pic svg') }; });
  const bb = b.getBoundingClientRect(); return { R: g[0], C: g[1], cs, bb: [bb.left, bb.top, bb.right, bb.bottom], vh: innerHeight, vw: innerWidth }; }"""
def check(B, allowed, label, bad):
    cs = B['cs']; ws = [c['w'] for c in cs]; cnt = {w: ws.count(w) for w in set(ws)}
    cells = sorted(c['cell'] for c in cs)
    ov = any(a['r'][0] < c['r'][2] - .5 and c['r'][0] < a['r'][2] - .5 and a['r'][1] < c['r'][3] - .5 and c['r'][1] < a['r'][3] - .5 for i, a in enumerate(cs) for c in cs[i + 1:])
    inside = all(c['r'][0] >= B['bb'][0] - 1 and c['r'][2] <= B['bb'][2] + 1 and c['r'][1] >= B['bb'][1] - 1 and c['r'][3] <= B['bb'][3] + 1 for c in cs) and B['bb'][0] >= 0 and B['bb'][2] <= B['vw'] + 1
    good = (B['R'], B['C']) == (4, 4) and len(cs) == 16 and cells == list(range(16)) and all(n % 2 == 0 for n in cnt.values()) and set(ws) <= set(allowed) and not ov and inside and not any(c['clip'] for c in cs)
    if not good: bad.append((label, (B['R'], B['C']), len(cs), cnt if len(cnt) < 9 else len(cnt), set(ws) - set(allowed), ov, inside, [c['w'] for c in cs if c['clip']]))
    return good
import re as _re
def nocoins(t):
    """drop the coins rows of the end screen (stage 20) from a ' | '-joined text"""
    return _re.sub(r' \| Coins (collected|lost) \| [+\u2212]?\d+', '', t)
async def clear(pg):
    for _ in range(40):
        B = await pg.evaluate(BOARD); live = [c for c in B['cs'] if not c['gone']]
        if not live: return
        w = live[0]['w']; pair = [c for c in live if c['w'] == w][:2]
        for c in pair: await pg.click(f'.wc-card[data-cell="{c["cell"]}"]', force=True); await pg.wait_for_timeout(70)
        await pg.wait_for_timeout(230)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        bad = []
        for (W, H) in [(390, 844), (320, 568), (1280, 800)]:
            ctx = await b.new_context(viewport={'width': W, 'height': H}, has_touch=W < 800, is_mobile=W < 800)
            pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
            await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2500); await pg.mouse.click(5, 300); await adopt(pg, 'cat', 0, 'Mimi')
            sizes = []
            for ui, (uid, words) in enumerate(U.items()):               # SNU Korean+ units
                await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(350)
                await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(250); await pg.click('.hub-card.book'); await pg.wait_for_timeout(250)
                await pg.click(f'.toc-card >> nth={ui}'); await pg.wait_for_timeout(350); await pg.click('.gcard:has-text("Word Connect")'); await pg.wait_for_timeout(1200)
                B = await pg.evaluate(BOARD); check(B, [k for k, e in words], f'snu {uid} {W}', bad)
                sizes.append(f"{uid}:{min(c['r'][2]-c['r'][0] for c in B['cs']):.0f}x{min(c['r'][3]-c['r'][1] for c in B['cs']):.0f} f{min(c['fs'] for c in B['cs']):.0f}")
                if W == 390 and uid == '3-1': await pg.screenshot(path='shots/c4_snu.png')
            for ui, (uid, words) in enumerate(HG.items()):              # Hangul units
                await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(350)
                await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(900)
                await pg.locator('.hg-host').evaluate("(h, i) => { const r = h.shadowRoot; r.querySelectorAll('.card.unit:not(.u-intro):not(.rv-card)')[i].click(); }", ui); await pg.wait_for_timeout(500)
                if W == 390 and ui == 0: await pg.screenshot(path='shots/c4_hg_acts.png', full_page=False)
                await pg.locator('.hg-host').evaluate("(h) => h.shadowRoot.querySelector('.gcard[data-act=\"connect\"]').click()"); await pg.wait_for_timeout(1300)
                B = await pg.evaluate(BOARD); check(B, words, f'hangul {uid} {W}', bad)
                sizes.append(f"hg-{uid}:{len(set(c['w'] for c in B['cs']))}w pic{sum(1 for c in B['cs'] if c['pic'])}")
                if W == 390 and uid == 'vowels': await pg.screenshot(path='shots/c4_hg.png')
            print(W, ' '.join(sizes), errs[:2]); await ctx.close()
        ok(not bad, '1. every SNU unit and every Hangul unit at 390/320/1280 wide: 4×4, 16 tiles, pairs only, words from that range only, no overlap or clipping', bad[:3])
        # ── details at 390 ──
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2500); await pg.mouse.click(5, 300); await adopt(pg, 'dog', 0, 'Bo')
        hg = pg.locator('.hg-host')
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(350); await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(900)
        await hg.evaluate("(h) => h.shadowRoot.querySelectorAll('.card.unit:not(.u-intro):not(.rv-card)')[0].click()"); await pg.wait_for_timeout(500)
        acts = await hg.evaluate("(h) => [...h.shadowRoot.querySelectorAll('.card.act b, .gcard b')].map(e => e.textContent)")
        ok(acts[-2:] == ['Word Connect', 'Say It on the Beat'] and len(acts) == 8, '2. Hangul unit: Word Connect is listed with the other activities', acts)
        await hg.evaluate("(h) => h.shadowRoot.querySelector('.gcard[data-act=\"connect\"]').click()"); await pg.wait_for_timeout(1300)
        B = await pg.evaluate(BOARD); ws = [c['w'] for c in B['cs']]; cnt = {w: ws.count(w) for w in set(ws)}
        ok(len(cnt) == 7 and sorted(cnt.values()) == [2] * 6 + [4] and all(c['pic'] for c in B['cs']), '3. Vowels has 7 words: one word is used for two pairs to fill 16 tiles; pictures shown', cnt)
        await pg.wait_for_timeout(2400)
        four = next(w for w, n in cnt.items() if n == 4); c4 = [c['cell'] for c in B['cs'] if c['w'] == four]
        await pg.click(f'.wc-card[data-cell="{c4[0]}"]'); await pg.wait_for_timeout(100); await pg.click(f'.wc-card[data-cell="{c4[3]}"]'); await pg.wait_for_timeout(1500)
        B2 = await pg.evaluate(BOARD); gone = sorted(c['cell'] for c in B2['cs'] if c['gone'])
        ok(gone == sorted([c4[0], c4[3]]), '   with two pairs of one word, only the two tiles that were picked go away', (gone, c4))
        b0 = await bal(pg) - 1
        await clear(pg); await pg.wait_for_timeout(2400)
        S = await state(pg); done = ' | '.join(x.strip() for x in (await pg.inner_text('.wc-done')).split('\n') if x.strip())
        ok(nocoins(done).startswith('Done! | 0 wrong out of 8 | Play Again') and ' | Coins collected | ' in done and S['games'].get('hg-connect', {}).get('done') == 1 and 'connect' not in S['games'] and await bal(pg) == b0 + 8, '4. Hangul round done: 8 connections, saved as "Hangul · Word Connect", +1 per pair (8 pairs → +8)', (done[:70], S['games'].get('hg-connect'), b0, await bal(pg)))
        ok(S['streak']['n'] == 1 and S['streak']['last'] == S['streak']['days'][0], '   finishing the round fills today in the 7-Day Streak', S['streak'])
        await pg.click('.wc-done [data-a="again"]'); await pg.wait_for_timeout(1200)
        B = await pg.evaluate(BOARD); bad2 = []; check(B, HG['vowels'], 'again', bad2)
        await pg.wait_for_timeout(2300); await pg.click('#tools button'); await pg.wait_for_timeout(1300); B = await pg.evaluate(BOARD); check(B, HG['vowels'], 'shuffle', bad2)
        ok(not bad2 and await pg.locator('.wc-shuf').count() == 0, '5. Play Again and Shuffle (the round arrow at the top) keep 4×4 with the same range\'s words', bad2)
        await pg.click('.wc-hint', force=True) if False else None
        await pg.click('#btnBack'); await pg.wait_for_timeout(900)
        back = await hg.evaluate("(h) => { const r = h.shadowRoot; return [r.querySelector('.app').dataset.screen, (r.querySelector('.h-title') || {}).textContent]; }")
        ok(back[0] == 'acts', '   Back returns to the same Hangul unit', back)
        # Total Review ranges
        await pg.click('#btnBack'); await pg.wait_for_timeout(600)
        await hg.evaluate("(h) => h.shadowRoot.querySelector('.card.rv-card').click()"); await pg.wait_for_timeout(700)
        sets = await hg.evaluate("(h) => [...h.shadowRoot.querySelectorAll('.rv-set')].map(e => e.dataset.set)")
        rid = RV[0]['id']; await hg.evaluate("(h, id) => h.shadowRoot.querySelector(`.rv-set[data-set=\"${id}\"]`).click()", rid); await pg.wait_for_timeout(400)
        await hg.evaluate("(h) => h.shadowRoot.querySelector('.gcard[data-game=\"connect\"]').click()"); await pg.wait_for_timeout(1300)
        B = await pg.evaluate(BOARD); bad3 = []; check(B, [w['ko'] for w in RV[0]['words']], 'review', bad3)
        ok(not bad3 and len(sets) == len(RV) + 1, f'6. Total Review, range {rid}: 4×4 with only that range\'s words', (bad3, sets))
        # SNU: rounds + records + no double reward
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(350)
        await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(250); await pg.click('.hub-card.book'); await pg.wait_for_timeout(250)
        await pg.click('.toc-card >> nth=4'); await pg.wait_for_timeout(350); await pg.click('.gcard:has-text("Word Connect")'); await pg.wait_for_timeout(1200)
        rd = await pg.inner_text('.wc-round'); await pg.wait_for_timeout(2300); b1 = await bal(pg)
        await clear(pg); await pg.wait_for_timeout(2300)
        S = await state(pg); done = (await pg.inner_text('.wc-done')).replace('\n', ' | ')
        ok(rd == 'Round 1 of 3' and done.startswith('Round 1 done! | Next Round') and S['games']['connect']['done'] == 1 and await bal(pg) == b1 + 8 and S['streak']['n'] == 1, '7. SNU 3-1 (23 words): 3 rounds of 8; round saved under SNU Word Connect, +8 coins; streak still 1 day today', (rd, done[-60:], await bal(pg) - b1))
        await pg.click('.wc-done [data-a="next"]'); await pg.wait_for_timeout(1200); B = await pg.evaluate(BOARD); bad4 = []; check(B, [k for k, e in U['3-1']], 'round2', bad4)
        ok(not bad4 and await pg.inner_text('.wc-round') == 'Round 2 of 3', '   Next Round is 4×4 again', bad4)
        print('errors', errs[:3]); await b.close()
if __name__ == "__main__": asyncio.run(main())
