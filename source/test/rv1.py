"""Review your mistakes (stage 20): on the end screen of each game, below the result — what you answered ✗ and the answer ✓,
   word (Korean · English · picture) or letter, ×N for a question missed again, matching = wrong pair + correct pairs;
   tap a card / speaker → that Korean is played (recording first), fast taps → only the last one plays, no coins change;
   no mistakes → no section; Play Again starts empty.   python3 rv1.py [A B C D] [W H]"""
import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import adopt, bal, INIT
from match1 import ok
from fakevoice import FAKE
from done1 import unit, syl_round
import wc5
U = 'http://127.0.0.1:8766/index.html'
SEC = """(root) => { const s = (root || document).querySelector('.mx-sec'); if (!s) return null;
  return { h: s.querySelector('.mx-h').textContent, tip: s.querySelector('.mx-tip').textContent, last: s === s.parentElement.lastElementChild,
    cards: [...s.querySelectorAll('.mx-card')].map(c => ({ pair: c.classList.contains('pair'), ko: c.querySelector('.mx-ko').textContent, en: (c.querySelector('.mx-en') || {}).textContent || '',
      art: !!c.querySelector('.mx-art svg, .mx-art img, .mx-art .emo'), n: (c.querySelector('.mx-n') || {}).textContent || '',
      you: [...c.querySelectorAll('.mx-row.bad .mx-v [lang], .mx-row.bad .mx-v span:not(.mx-or)')].map(e => e.textContent).filter((x, i, a) => x && a.indexOf(x) === i),
      ans: (c.querySelector('.mx-row.good .mx-v') || {}).textContent || '', bad: [...c.querySelectorAll('.mx-p.bad')].map(e => e.textContent.replace(/\\s+/g, ' ').trim()),
      good: [...c.querySelectorAll('.mx-p.good')].map(e => e.textContent.replace(/\\s+/g, ' ').trim()), says: c.querySelectorAll('.mx-say').length })) }; }"""
async def taps(pg, root_js, coins_before):
    """tap the first card, then 5 fast taps on different speakers; return what was played"""
    VL = "() => [__rvLog.slice(), __voiceLog.filter(x => (x.key || '').startsWith('rv:') && (x.ev === 'start' || x.ev === 'q')).map(x => [x.ev, x.text, x.src || '']), __tts.filter(t => t.overlap).length]"
    await pg.evaluate("() => { window.__rvLog = []; __tts.length = 0; __voiceLog.length = 0; }")
    await pg.evaluate(f"() => {{ const r = {root_js}; r.querySelector('.mx-card').click(); }}"); await pg.wait_for_timeout(1600)
    first = await pg.evaluate(VL)
    await pg.evaluate("() => { window.__rvLog = []; __tts.length = 0; __voiceLog.length = 0; }")
    await pg.evaluate(f"() => {{ const r = {root_js}; const b = [...r.querySelectorAll('.mx-say')]; for (let i = 0; i < 5; i++) b[i % b.length].click(); }}"); await pg.wait_for_timeout(2600)
    fast = await pg.evaluate(VL)
    return first, fast, coins_before == await bal(pg)
async def page(b, W, H, sp='dog', nth=1):
    ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=W < 800, is_mobile=W < 800)
    await ctx.add_init_script(FAKE)          # device voice simulated (not switched off) so that playback can be seen
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
    await pg.goto(U); await pg.wait_for_timeout(2600); await adopt(pg, sp, nth, 'Max')
    return ctx, pg, errs
async def part_a(b, W, H):
    """Syllable Game: one word that comes twice missed both times + another word missed once"""
    ctx, pg, errs = await page(b, W, H)
    await unit(pg, 'Picture Game')
    R = await pg.evaluate('() => window.__round'); cnt = {}
    for x in R['deck']: cnt[x] = cnt.get(x, 0) + 1
    twice = next(x for x in R['deck'] if cnt[x] >= 2); once = next(x for x in R['deck'] if cnt[x] == 1)
    await syl_round(pg, {twice, once}); await pg.wait_for_timeout(600)
    F = await pg.evaluate(SEC, None); await pg.locator('.mx-sec').screenshot(path=f'shots/rv_syl_{W}.png'); await pg.screenshot(path=f'shots/rv_syl_top_{W}.png')
    ko = lambda i: i.split(':', 1)[1]
    by = {c['ko']: c for c in (F or {}).get('cards', [])}
    t, o = by.get(ko(twice)), by.get(ko(once))
    ok(F and F['h'] == 'Review your mistakes' and F['tip'] == 'Tap to listen' and F['last'] and len(F['cards']) == 2, f'{W}px A Syllable Game: "Review your mistakes" below the result, "Tap to listen", 2 cards (2 missed words)', F and [c['ko'] for c in F['cards']])
    ok(t and o and t['n'] == f'×{cnt[twice]}' and o['n'] == '' and all(c['en'] and c['art'] and c['ans'] == c['ko'] and c['you'] and all(y != c['ko'] for y in c['you']) for c in (t, o)),
       f'{W}px    each card: Korean · English · picture; You = the wrong built word(s) ✗, Answer = the word ✓; the word missed {cnt[twice]}× is one card "×{cnt[twice]}"', (t, o))
    c0 = await bal(pg); first, fast, same = await taps(pg, 'document', c0)
    st = [x for x in first[1] if x[0] == 'start']
    ok(first[0] == [F['cards'][0]['ko']] and len(st) == 1 and st[0][1] == F['cards'][0]['ko'], f'{W}px    tapping a card plays its Korean once (via {st and st[0][2]}: recording first, device voice only without one)', first)
    st = [x for x in fast[1] if x[0] == 'start']
    ok(len(fast[0]) == 5 and st and st[-1][1] == fast[0][-1] and len(st) <= 5 and fast[2] == 0 and same, f'{W}px    5 fast taps: each tap stops the one before (no queue), the last tapped plays, nothing overlaps, coins unchanged', fast)
    # Play Again with no mistakes → no section
    await pg.click('.fin [data-a="again"]'); await pg.wait_for_timeout(1300)
    ok(await pg.evaluate("() => !document.querySelector('.mx-sec')"), f'{W}px    Play Again: the review is cleared for the new game', '')
    await syl_round(pg, set()); await pg.wait_for_timeout(600)
    F2 = await pg.evaluate(SEC, None)
    ok(F2 is None and await pg.locator('.fin').count() == 1, f'{W}px    no mistakes → no review section', F2)
    ok(not errs, f'{W}px    no page errors', errs[:3]); await ctx.close()
async def part_b(b, W, H):
    """Word Rain: a misspelled word"""
    ctx, pg, errs = await page(b, W, H)
    await unit(pg, 'Word Rain')
    await pg.click('.rn-over.start button'); await pg.wait_for_timeout(900)
    first = await pg.inner_text('.rn-word .ko'); bad = first[:-1] + ('가' if first[-1] != '가' else '나')
    async def typ(w): await pg.fill('.rn-input input', w); await pg.press('.rn-input input', 'Enter'); await pg.wait_for_timeout(450)
    await typ(bad); await typ(bad); await typ(first)
    for _ in range(90):
        if await pg.locator('.fin').count(): break
        ws = await pg.locator('.rn-word:not(.hit):not(.landed) .ko').all_inner_texts()
        for w in ws[:2]: await typ(w)
        if not ws: await pg.wait_for_timeout(700)
    await pg.wait_for_timeout(900); F = await pg.evaluate(SEC, None); await pg.screenshot(path=f'shots/rv_rain_{W}.png', full_page=True)
    c = F and next((x for x in F['cards'] if x['ko'] == first), None)
    ok(F and len(F['cards']) == 1 and c and c['you'] == [bad] and c['ans'] == first and c['en'], f'{W}px B Word Rain: one card "{first}": You "{bad}" ✗ (typed twice → shown once), Answer "{first}" ✓', F and F['cards'])
    ok(not errs, f'{W}px    no page errors', errs[:3]); await ctx.close()
async def part_c(b, W, H):
    """Word Connect: a wrong pair after the pair was seen"""
    ctx, pg, errs = await page(b, W, H)
    await wc5.open_game(pg)
    w, c1, c2 = await wc5.miss(pg)
    print('   review after the miss:', await pg.evaluate("() => (window.__review || []).map(r => [r.ko, r.yous, r.kind])"))
    other = await pg.evaluate(f"() => document.querySelector('.wc-card[data-cell=\"{c2}\"]').dataset.w")
    for _ in range(80):
        if await pg.locator('.wc-done [data-a="again"]').count(): break
        if await pg.locator('.wc-done [data-a="next"]').count(): await pg.click('.wc-done [data-a="next"]'); await pg.wait_for_timeout(2500); continue
        if not await wc5.pair(pg, 380): await pg.wait_for_timeout(900)
    await pg.wait_for_timeout(1500)
    F = await pg.evaluate(SEC, None); await pg.locator('.mx-sec').screenshot(path=f'shots/rv_connect_{W}.png'); await pg.screenshot(path=f'shots/rv_connect_top_{W}.png')
    c = F and F['cards'] and F['cards'][0]
    ok(F and len(F['cards']) == 1 and c['pair'] and c['bad'] and w in c['bad'][0] and other in c['bad'][0] and len(c['good']) == 2 and any(g.lstrip('✓').startswith(w) for g in c['good']) and any(g.lstrip('✓').startswith(other) for g in c['good']) and c['says'] >= 3,
       f'{W}px C Word Connect: one card — You matched "{w} ↔ {other}" ✗, correct pairs for both words ✓, a speaker for each Korean item', F and F['cards'])
    await pg.evaluate("() => { window.__rvLog = []; }")
    await pg.evaluate("() => { const b = [...document.querySelectorAll('.mx-card.pair .mx-p.good .mx-say')]; b[0].click(); }"); await pg.wait_for_timeout(1200)
    await pg.evaluate("() => { const b = [...document.querySelectorAll('.mx-card.pair .mx-p.good .mx-say')]; b[1].click(); }"); await pg.wait_for_timeout(1200)
    lg = await pg.evaluate("() => __rvLog")
    ok(len(lg) == 2 and lg[0] != lg[1] and set(lg) <= {w, other}, f'{W}px    each item of the pair card plays on its own', lg)
    ok(not errs, f'{W}px    no page errors', errs[:3]); await ctx.close()
async def part_d(b, W, H):
    """Hangul letter quiz: wrong choices → letter cards on the Hangul result"""
    ctx, pg, errs = await page(b, W, H, 'hamster', 0)
    await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
    await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1000)
    hg = pg.locator('.hg-host')
    await hg.evaluate("(h) => h.shadowRoot.querySelectorAll('.card.unit:not(.u-intro):not(.rv-card)')[0].click()"); await pg.wait_for_timeout(500)
    await hg.evaluate("(h) => h.shadowRoot.querySelector('.gcard[data-act=\"letter\"]').click()"); await pg.wait_for_timeout(900)
    wrong = {}
    for q in range(40):
        if await pg.evaluate("() => document.querySelector('#app').dataset.hg === 'result'"): break
        for _ in range(60):
            st = await hg.evaluate("(h) => { const c = [...h.shadowRoot.querySelectorAll('.choices .choice')]; return [c.length, c.some(x => x.classList.contains('right')), c.filter(x => !x.disabled).length]; }")
            if (st[0] and not st[1] and st[2]) or await pg.evaluate("() => document.querySelector('#app').dataset.hg === 'result'"): break
            await pg.wait_for_timeout(60)
        for i in range(4):
            r = await hg.evaluate("(h, i) => { const c = [...h.shadowRoot.querySelectorAll('.choices .choice')][i]; if (!c || c.disabled) return null; c.click(); return c.dataset.s; }", i); await pg.wait_for_timeout(90)
            if await hg.evaluate("(h) => !!h.shadowRoot.querySelector('.choice.right')"): break
            if r and q < 3: wrong.setdefault(q, []).append(r)
        if q >= 3:      # later questions: answer right at once (find the right one by trying is not allowed → read the asked sound)
            pass
    await pg.wait_for_timeout(1800)
    F = await hg.evaluate(f"(h) => ({SEC})(h.shadowRoot)")
    await pg.locator('.mx-sec').screenshot(path=f'shots/rv_hg_letter_{W}.png'); await pg.screenshot(path=f'shots/rv_hg_top_{W}.png')
    ok(F and F['h'] == 'Review your mistakes' and len(F['cards']) >= 1 and all(c['you'] and c['ans'] and c['ans'] not in c['you'] for c in F['cards']),
       f'{W}px D Hangul Letter Game: review on the Hangul result — each card: the letter, You ✗ (the wrong letters), Answer ✓', F and F['cards'][:3])
    await pg.evaluate("() => { window.__rvLog = []; }")
    await hg.evaluate("(h) => h.shadowRoot.querySelector('.mx-card').click()"); await pg.wait_for_timeout(1200)
    lg = await pg.evaluate("() => __rvLog")
    ok(lg == [F['cards'][0]['ko']], f'{W}px    tapping a letter card plays that sound', lg)
    ok(not errs, f'{W}px    no page errors', errs[:3]); await ctx.close()
async def part_e(b, W, H):
    """Build the Word (syllable drag, vocab and Hangul words): a wrong syllable on a slot, then finish"""
    from cheerutil import TL, SL, drag, solve, next_ko, idle, syl
    for hg in (False, True):
        ctx, pg, errs = await page(b, W, H)
        words = [('바나나', 'banana'), ('나비', 'butterfly'), ('사과', 'apple')] if not hg else [('나비', 'butterfly'), ('바다', 'sea'), ('하마', 'hippo')]
        await pg.evaluate("() => { __sfx = window.__sfx || []; __cheerLog = window.__cheerLog || []; __chs = window.__chs || []; }")
        js = json.dumps([{'ko': k, 'en': e} for k, e in words], ensure_ascii=False)
        o = "{ id: 'rv' }" if hg else "{ app: 'snu', build: true, game: 'build', id: 'rv', name: 'T' }"
        await pg.evaluate(f"() => {{ __sylTest({js}, {o}); }}"); await pg.wait_for_timeout(1500)
        wrong = None; m = {e: k for k, e in words}
        for q in range(12):
            if await pg.locator('.fin').count(): break
            ko = None
            for _ in range(80):
                cand = await pg.evaluate("() => window.__sdNow")
                fr = await pg.evaluate("() => [...document.querySelectorAll('.sd-tile')].filter(t => !t.classList.contains('in-slot')).map(t => t.dataset.ch)")
                if cand and all(ch in fr for ch in syl(cand)) and not await pg.locator('.sd-tile.in-slot').count(): ko = cand; break
                if await pg.locator('.fin').count(): break
                await pg.wait_for_timeout(100)
            if not ko: break
            if q == 0:
                sl = await pg.evaluate(SL); ss = syl(ko)
                if not hg:
                    t = next(x for x in await pg.evaluate(TL) if x['ch'] != ss[0] and not x['slot'])
                    await drag(pg, t, sl[0], 4, 900); wrong = (ko, t['ch'] + '□' * (len(ss) - 1)); print('   after wrong drop:', await pg.evaluate("() => (window.__review || []).map(r => [r.ko, r.yous])"))
                else:                                                    # whole word judged when full: put the syllables in reverse order
                    used = []
                    for i, ch in enumerate(reversed(ss)):
                        t = next(x for x in await pg.evaluate(TL) if x['ch'] == ch and not x['slot'] and x['id'] not in used); used.append(t['id']); await drag(pg, t, sl[i], 3, 200)
                    wrong = (ko, ''.join(reversed(ss))); await pg.wait_for_timeout(1600)
            await solve(pg, ko); await pg.wait_for_timeout(2600); await idle(pg)
        for _ in range(60):
            if await pg.locator('.fin').count(): break
            await pg.wait_for_timeout(200)
        await pg.wait_for_timeout(600)
        F = await pg.evaluate(SEC, None); print('   at the end:', await pg.evaluate("() => [(window.__review || []).map(r => [r.ko, r.yous]), !!document.querySelector('.fin'), !!document.querySelector('.fin-coins')]"))
        c = F and F['cards'] and F['cards'][0]
        ok(F and len(F['cards']) == 1 and c['ko'] == wrong[0] and c['ans'] == wrong[0] and c['you'] == [wrong[1]],
           f'{W}px E Build the Word ({"Hangul" if hg else "vocab"}): card "{wrong and wrong[0]}" — You "{c and c["you"]}" (the wrong syllable on its slot, □ = still empty), Answer the word', F and F['cards'])
        ok(not errs, f'{W}px    no page errors', errs[:3]); await ctx.close()
async def main():
    args = [a for a in sys.argv[1:] if not a.isdigit()]; nums = [int(a) for a in sys.argv[1:] if a.isdigit()]
    W, H = (nums[0], nums[1]) if len(nums) == 2 else (390, 844)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for k, f in (('A', part_a), ('B', part_b), ('C', part_c), ('D', part_d), ('E', part_e)):
            if not args or k in args: await f(b, W, H)
        await b.close()
asyncio.run(main())
