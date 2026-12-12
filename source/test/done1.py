"""Finish screens (4th request): "Done!" + "N wrong out of M" + the missed Korean words once each + buttons. Nothing else; no progress bar on top."""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, bal, INIT
from match1 import ok
U = 'http://127.0.0.1:8766/index.html'
TL = "() => [...document.querySelectorAll('.sd-tile')].map(t => { const r = t.getBoundingClientRect(); return { id: +t.dataset.id, ch: t.dataset.ch, slot: t.classList.contains('in-slot'), x: r.left + r.width / 2, y: r.top + r.height / 2 }; })"
SLT = "() => [...document.querySelectorAll('.sy-slot')].map(s => { const r = s.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })"
import re
def nocoin(F):
    """the coins rows (stage 20) are checked in coin1.py; here they are set aside, but they must be there"""
    if not F: return F
    rows = [x for x in F['lines'] if x.startswith('Coins ') or re.fullmatch(r'[+−]?\d+', x)]
    F['lines'] = [x for x in F['lines'] if x not in rows]; F['coins'] = rows
    assert rows[:1] == ['Coins collected'], rows
    return F
FIN = """() => { const f = document.querySelector('.fin'); if (!f) return null; const sb = document.querySelector('#subbar');
  const rv = f.querySelector('.mx-sec'); if (rv) rv.style.display = 'none'; const lines = f.innerText.split('\\n').map(s => s.trim()).filter(Boolean); if (rv) rv.style.display = '';      // stage 20: the missed words are in 'Review your mistakes'
  return { lines, miss: [...f.querySelectorAll('.mx-sec .mx-card .mx-ko')].map(e => e.textContent), lists: f.querySelectorAll('.mx-sec').length,
    sub: sb.innerText.trim(), bar: !!sb.querySelector('.progress'), cards: f.querySelectorAll('.fin-cards, .pg-cards, .sr-sum, .sr-next, .wcard').length, h: Math.round(f.getBoundingClientRect().height) }; }"""
GONE = ['questions ·', 'Words practiced today', 'Right', 'Wrong', 'Practice again', 'Next review', 'come back for review', 'tomorrow', ' / ', 'words typed in time']
async def unit(pg, game, nth=0):
    await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
    await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(300)
    await pg.click(f'.toc-card >> nth={nth}'); await pg.wait_for_timeout(500)
    await pg.click(f'.gcard:has-text("{game}")'); await pg.wait_for_timeout(1300)
async def put(pg, ch, k):
    t = [x for x in await pg.evaluate(TL) if x['ch'] == ch and not x['slot']][0]; sl = await pg.evaluate(SLT)
    await pg.mouse.move(t['x'], t['y']); await pg.mouse.down(); await pg.mouse.move(sl[k]['x'], sl[k]['y'], steps=4); await pg.mouse.up(); await pg.wait_for_timeout(380)
async def syl_round(pg, wrong_ids):
    """play one Syllable Game round; every question whose word id is in wrong_ids gets one wrong syllable first"""
    R = await pg.evaluate('() => window.__round'); bars = []
    for k in range(R['total']):
        wid = R['deck'][k]; ko = wid.split(':', 1)[1]; chars = [ch for ch in ko if ch.strip()]
        bars.append((await pg.inner_text('#subbar .progress .pnum')).replace('\n', ''))
        if wid in wrong_ids:
            bad = [t['ch'] for t in await pg.evaluate(TL) if t['ch'] not in ko][0]
            for i, ch in enumerate(chars[:-1]): await put(pg, ch, i)
            await put(pg, bad, len(chars) - 1); await pg.wait_for_timeout(1300)
            await put(pg, chars[-1], len(chars) - 1)
        else:
            for i, ch in enumerate(chars): await put(pg, ch, i)
        await pg.wait_for_timeout(4300)
    return R, bars
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto(U); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 1, 'Max')
        # ── Syllable Game: a word that comes twice is missed both times + another word missed once ──
        await unit(pg, 'Picture Game')
        R = await pg.evaluate('() => window.__round'); cnt = {}
        for x in R['deck']: cnt[x] = cnt.get(x, 0) + 1
        twice = next(x for x in R['deck'] if cnt[x] >= 2); once = next(x for x in R['deck'] if cnt[x] == 1)
        R, bars = await syl_round(pg, {twice, once})
        F = nocoin(await pg.evaluate(FIN)); await pg.screenshot(path='shots/done_syl.png')
        nq = cnt[twice] + 1; ko = lambda i: i.split(':', 1)[1]
        S = await pg.evaluate("() => JSON.parse(localStorage.getItem('korean-study-guest-v1'))"); order = [w for w in S['srs']['words'] if w in (twice, once)]
        ok(bars[0] == f"1/{R['total']}" and bars[-1] == f"{R['total']}/{R['total']}", f"1. during the game the progress on top still counts 1/{R['total']} … {R['total']}/{R['total']}", (bars[0], bars[-1]))
        ok(F and F['lines'][:2] == ['Done!', f"{nq} wrong out of {R['total']}"] and F['lines'][-2:] == ['Play Again', 'Other Games'] and len(F['lines']) == 4,
           f'2. Syllable Game result: "Done!", "{nq} wrong out of {R["total"]}" (questions of this round, not words), 2 buttons; the missed words below in "Review your mistakes"', F and F['lines'])
        ok(F and sorted(F['miss']) == sorted([ko(twice), ko(once)]) and F['lists'] == 1, f'   the word missed {cnt[twice]} times ("{ko(twice)}") is one review card (stage 20: with English, picture, ×{cnt[twice]})', F and F['miss'])
        junk = [g for g in GONE if g in ' | '.join(F['lines'])]
        ok(not junk and F['cards'] == 0 and F['sub'] == '' and not F['bar'], f'   removed: question/word counts, statistic cards, "Practice again", "Next review", notes; the top "{R["total"]}/{R["total"]}" and bar are hidden on this screen', (junk, F['cards'], F['sub']))
        W = S['srs']['words']
        ok(W[twice]['wrong'] == cnt[twice] and W[once]['wrong'] == 1 and all(W[i].get('next') for i in set(R['deck'])) and W[twice]['stage'] >= 1,
           '   review records are still saved (wrong counts and next review dates), only not shown', (W[twice], W[once]))
        # ── again, no mistakes ──
        await pg.click('.fin [data-a="again"]'); await pg.wait_for_timeout(1300)
        R2, _ = await syl_round(pg, set())
        F2 = nocoin(await pg.evaluate(FIN)); await pg.screenshot(path='shots/done_syl0.png')
        ok(F2 and F2['lines'] == ['Done!', f"0 wrong out of {R2['total']}", 'Play Again', 'Other Games'] and F2['lists'] == 0 and F2['sub'] == '', '3. no mistakes → "0 wrong out of N" and the buttons only (no empty list, no extra sentence)', F2 and F2['lines'])
        await pg.click('.fin [data-a="other"]'); await pg.wait_for_timeout(700)
        ok(await pg.locator('.gcard').count() > 0, '   "Other Games" goes back to the game list', '')
        # ── Word Rain: one word misspelled ──
        await pg.click('.gcard:has-text("Word Rain")'); await pg.wait_for_timeout(900)
        await pg.click('.rn-over.start button'); await pg.wait_for_timeout(900)
        r = await pg.evaluate('() => window.__round'); first = await pg.inner_text('.rn-word .ko')
        bad = first[:-1] + ('가' if first[-1] != '가' else '나')
        async def typ(w): await pg.fill('.rn-input input', w); await pg.press('.rn-input input', 'Enter'); await pg.wait_for_timeout(450)
        await typ(bad); await typ(bad); await typ(first)
        for _ in range(90):
            if await pg.locator('.fin').count(): break
            ws = await pg.locator('.rn-word:not(.hit):not(.landed) .ko').all_inner_texts()
            for w in ws[:2]: await typ(w)
            if not ws: await pg.wait_for_timeout(700)
        await pg.wait_for_timeout(900); F3 = nocoin(await pg.evaluate(FIN)); await pg.screenshot(path='shots/done_rain.png')
        ok(F3 and F3['lines'] == ['Done!', f"1 wrong out of {r['total']}", 'Play Again', 'Other Games'] and F3['miss'] == [first] and F3['sub'] == '' and F3['cards'] == 0,
           f'4. Word Rain result: "Done!", "1 wrong out of {r["total"]}", "{first}" (misspelled twice, listed once), buttons; the "Words n/m" counter on top is hidden', F3 and (F3['lines'], F3['sub']))
        ok(not errs, '   no page errors', errs[:3])
        await b.close()
if __name__ == '__main__': asyncio.run(main())
