"""Word Match: order in the unit, layout, flip audio, matching by ID, line, coins, wrong pairs, results."""
import asyncio, re, json
from playwright.async_api import async_playwright
from coins import adopt, bal
src = open('/home/claude/hub/build/index.html', encoding='utf-8').read()
t = src[src.index('  const TOPICS = ['):]; t = t[:t.index('\n  ];')]
U = {}
for m in re.finditer(r'\{ id: "([^"]+)", name: "[^"]+", theme: "[^"]+", en: "[^"]+".*?words: \[(.*?)\]\s*\}', t, re.S):
    U[m.group(1)] = re.findall(r'ko: "([^"]+)", en: "([^"]+)"', m.group(2))
FAKE = """(() => { window.__spoken = []; window.__cancel = 0; let cur = null, tm = 0;
  const S = { speaking: false, pending: false, paused: false, onvoiceschanged: null,
    getVoices: () => [{ lang: 'ko-KR', name: 'Fake Korean', localService: true }, { lang: 'en-US', name: 'Fake English', localService: true }],
    speak(u) { window.__spoken.push(u.text); cur = u; S.speaking = true; setTimeout(() => u.onstart && u.onstart(), 5); tm = setTimeout(() => { S.speaking = false; cur = null; u.onend && u.onend(); }, 700); },
    cancel() { window.__cancel++; clearTimeout(tm); if (cur) { const u = cur; cur = null; S.speaking = false; u.onerror && u.onerror({ error: 'interrupted' }); } },
    resume() {}, pause() {}, addEventListener() {} };
  Object.defineProperty(window, 'speechSynthesis', { value: S, configurable: true });
  window.SpeechSynthesisUtterance = function (t) { this.text = t; }; })();"""
def ok(c, label, info=''): print(('PASS ' if c else 'FAIL ') + label + ('  ' + str(info) if info != '' else ''))
CARDS = """() => [...document.querySelectorAll('.wm-card')].map((e) => { const r = e.getBoundingClientRect(), f = e.querySelector('.wm-front'), t = e.querySelector('.wm-txt');
  return { k: +e.dataset.k, side: f.classList.contains('ko') ? 'ko' : 'en', text: t.textContent, up: e.classList.contains('up'), gone: e.classList.contains('gone'),
    x: e.style.left, y: e.style.top, r: [r.left, r.top, r.right, r.bottom], ow: t.scrollWidth - t.clientWidth, oh: t.scrollHeight - f.clientHeight + 16, back: getComputedStyle(e.querySelector('.wm-back')).backgroundImage.length }; })"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 393, 'height': 760}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 0, 'Coco')
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(500)
        await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(400); await pg.click('.hub-card.book'); await pg.wait_for_timeout(400)
        await pg.click('.toc-card >> nth=0'); await pg.wait_for_timeout(600)
        order = await pg.eval_on_selector_all('.modes .mode:not(.sw-mode) b', 'els => els.map(e => e.textContent)')
        ok(order[:4] == ['Jamo Game', 'Syllable Game', 'Word Connect', 'Word Match'], '1. unit games: Jamo → Syllable → Word Connect → Word Match', order)
        await pg.click('.mode:has-text("Word Match")'); await pg.wait_for_timeout(1400)
        words = dict(U['1-1']); en2ko = {e: k for k, e in U['1-1']}
        C = await pg.evaluate(CARDS)
        ok(len(C) == 10 and await pg.inner_text('.wm-round') == 'Round 1 of 2', '2. 10 words → round of 5 pairs (10 cards), Round 1 of 2', (len(C), await pg.inner_text('.wm-round')))
        ok(sorted(c['text'] for c in C if c['side'] == 'ko') and all(en2ko.get(c['text']) for c in C if c['side'] == 'en'), '   cards use this unit\'s real words', [c['text'] for c in C][:6])
        bd = await pg.eval_on_selector('.wm-board', 'e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }')
        overl = [(a['k'], c['k']) for i, a in enumerate(C) for c in C[i + 1:] if a['r'][0] < c['r'][2] - 1 and c['r'][0] < a['r'][2] - 1 and a['r'][1] < c['r'][3] - 1 and c['r'][1] < a['r'][3] - 1]
        inside = all(bd[0] - 1 <= c['r'][0] and c['r'][2] <= bd[2] + 1 and bd[1] - 1 <= c['r'][1] and c['r'][3] <= bd[3] + 1 for c in C)
        ok(not overl and inside, '3. scattered cards: no overlap, all inside the board', (overl, inside))
        ok(len(set(c['back'] for c in C)) == 1 and not any(c['up'] for c in C), '   all face down with the same back design')
        ok(all(c['ow'] <= 1 for c in C), '   text fits on every card', [(c['text'], c['ow']) for c in C if c['ow'] > 1])
        pos0 = {c['k']: (c['x'], c['y']) for c in C}
        bal0 = await bal(pg)
        el = lambda k: pg.locator(f'.wm-card[data-k="{k}"]')
        ko = [c for c in C if c['side'] == 'ko']; en = [c for c in C if c['side'] == 'en']
        # flip a Korean card → its word is spoken once
        a = ko[0]; n0 = len(await pg.evaluate('window.__spoken'))
        await el(a['k']).click(); await pg.wait_for_timeout(250); await el(a['k']).click(); await pg.wait_for_timeout(150)
        sp = await pg.evaluate('window.__spoken'); opened = await pg.locator('.wm-card.up').count()
        ok(sp[n0:] == [a['text']] and opened == 1, '4. Korean card: says the word once; tapping it again does not count as a 2nd card', (sp[n0:], opened))
        # wrong (blind): an English card that is not its meaning and was never seen
        wrongE = next(c for c in en if en2ko[c['text']] != a['text'])
        c0 = await pg.evaluate('window.__cancel'); await el(wrongE['k']).click(); await pg.wait_for_timeout(120)
        sp2 = await pg.evaluate('window.__spoken'); c1 = await pg.evaluate('window.__cancel')
        third = ko[1]; await el(third['k']).click(); await pg.wait_for_timeout(100)
        ok(sp2[n0:] == [a['text']] and c1 == c0 and await pg.locator('.wm-card.up').count() == 2, '   English card: no voice, the Korean word plays to the end; a 3rd card cannot open while judging', (sp2[n0:], c1 - c0))
        await pg.wait_for_timeout(450); shake = await pg.locator('.wm-card.shake').count(); msg = await pg.inner_text('.wm-msg')
        await pg.wait_for_timeout(1300)
        C2 = await pg.evaluate(CARDS)
        ok(shake == 2 and msg == 'Try again!' and not any(c['up'] for c in C2) and {c['k']: (c['x'], c['y']) for c in C2} == pos0, '5. wrong: shake + "Try again!", flipped back, same places', (shake, msg))
        ok(await bal(pg) == bal0, '   a blind guess (meaning card never seen) costs no coin', (bal0, await bal(pg)))
        # informed wrong: a's meaning card has now been ... not seen yet; open a again, then a seen wrong English card
        # first reveal a's meaning card in a separate pair so it is "seen"
        partner = next(c for c in en if en2ko[c['text']] == a['text'])
        other_ko = next(c for c in ko if c['text'] != a['text'] and words[c['text']] != partner['text'])
        await el(other_ko['k']).click(); await pg.wait_for_timeout(200); await el(partner['k']).click(); await pg.wait_for_timeout(2200)
        balA = await bal(pg)
        await el(a['k']).click(); await pg.wait_for_timeout(200); await el(wrongE['k']).click(); await pg.wait_for_timeout(1700)
        cm = await pg.evaluate("() => (document.querySelector('.coin-msg.show') || {}).textContent || ''")
        ok(await bal(pg) == max(0, balA - 1), '   known card ignored → −1 coin (Incorrect. −1 coin)', (balA, await bal(pg), cm))
        await pg.wait_for_timeout(600)
        # correct pair: line, pairs left right away, pop, gone, coin once even with fast double taps
        b0 = await bal(pg); left0 = int(await pg.inner_text('.wm-left b'))
        k2 = next(c for c in ko if c['text'] not in (a['text'],)); e2 = next(c for c in en if en2ko[c['text']] == k2['text'])
        await el(k2['k']).click(); await pg.wait_for_timeout(150); await el(e2['k']).click(); await el(e2['k']).click(force=True); await pg.wait_for_timeout(450)
        line = await pg.evaluate("() => { const p = document.querySelector('.wm-lines .ln'); return p ? p.getAttribute('d') : ''; }")
        left1 = int(await pg.inner_text('.wm-left b')); msg = await pg.inner_text('.wm-msg')
        await pg.wait_for_timeout(1600)
        gone = await pg.evaluate("() => [...document.querySelectorAll('.wm-card.gone')].length")
        turns = line.count('L') - 1
        ok(line and left1 == left0 - 1 and msg == 'Great match!' and gone == 2, '6. right pair: line drawn, "Great match!", pairs left at once, both cards pop away', (line[:60], turns, left0, left1))
        ok(await bal(pg) == b0 + 1, '   +1 coin once', (b0, await bal(pg)))
        C3 = await pg.evaluate(CARDS); ok({c['k']: (c['x'], c['y']) for c in C3 if not c['gone']} == {k: v for k, v in pos0.items() if not next(c for c in C3 if c['k'] == k)['gone']}, '   other cards stay where they were')
        # a's word: already −1, matching it now gives no coin
        b1 = await bal(pg)
        await el(a['k']).click(); await pg.wait_for_timeout(150); await el(partner['k']).click(); await pg.wait_for_timeout(2300)
        ok(await bal(pg) == b1, '   a word already charged −1 gives no +1 later', (b1, await bal(pg)))
        # finish the round with keyboard: Enter flips
        C4 = [c for c in await pg.evaluate(CARDS) if not c['gone']]
        for c in [c for c in C4 if c['side'] == 'ko']:
            e = next(x for x in C4 if x['side'] == 'en' and en2ko[x['text']] == c['text'])
            await el(c['k']).focus(); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(150)
            await el(e['k']).focus(); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(2200)
        await pg.wait_for_timeout(500)
        done = await pg.inner_text('.wm-done') if await pg.locator('.wm-done').count() else ''
        print('   results:', done.replace('\n', ' | ')[:260])
        ok('Round 1 done!' in done and 'Accuracy' in done and 'Next Round' in done, '7. round results: time, tries, accuracy, coins, Next Round')
        await pg.screenshot(path='shots/m3_done.png')
        await pg.click('.wm-done [data-a="next"]'); await pg.wait_for_timeout(1400)
        ok(await pg.inner_text('.wm-round') == 'Round 2 of 2' and await pg.locator('.wm-card').count() == 10, '   Next Round: the other 5 words', await pg.inner_text('.wm-round'))
        r2 = {c['text'] for c in await pg.evaluate(CARDS) if c['side'] == 'ko'}; r1 = {c['text'] for c in C if c['side'] == 'ko'}
        ok(not (r1 & r2) and len(r1 | r2) == 10, '   round 2 has only words not practiced yet')
        await pg.screenshot(path='shots/m4_round2.png')
        # leaving stops the voice
        k = next(c for c in await pg.evaluate(CARDS) if c['side'] == 'ko'); await el(k['k']).click(); await pg.wait_for_timeout(100)
        cc = await pg.evaluate('window.__cancel'); await pg.click('#btnBack'); await pg.wait_for_timeout(300)
        ok(await pg.evaluate('window.__cancel') > cc, '8. leaving the game stops the voice right away')
        S = await pg.evaluate("() => JSON.parse(localStorage.getItem('korean-study-guest-v1'))")
        ok(S['games'].get('match', {}).get('done') == 1, '   records: Word Match in game stats', S['games'].get('match'))
        print('errors', errs[:3]); await b.close()
if __name__ == '__main__': asyncio.run(main())
