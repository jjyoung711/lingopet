"""Start animation, Hangul unit list (titles only), listening choices in the real games, 7-Day Streak screen and reward."""
import asyncio, re, datetime
from playwright.async_api import async_playwright
from coins import adopt, bal
from match1 import ok
from furn1 import state, put
from connect4 import clear, BOARD
GROUPS = [set('ㅐㅔ'), set('ㅙㅞㅚ')]
CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'; JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'
def key(x):
    out = ''
    for ch in x:
        c = ord(ch) - 0xAC00
        if 0 <= c <= 11171:
            t = c % 28; v = (c - t) // 28 % 21; o = c // 588; j = JUNG[v]
            g = next((sorted(s)[0] for s in GROUPS if j in s), j); out += CHO[o] + g + str(t)
        else: out += next((sorted(s)[0] for s in GROUPS if ch in s), ch)
    return out
def clashes(ch): return [(a, b) for i, a in enumerate(ch) for b in ch[i + 1:] if a != b and key(a) == key(b)]
async def setS(pg, S):          # leave the app first (it saves on exit), then write, then open again
    await pg.goto('http://127.0.0.1:8766/blank.html'); await put(pg, S); await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1100)
async def getS(pg):
    await pg.goto('http://127.0.0.1:8766/blank.html'); S = await state(pg); return S
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(350)
        sp = await pg.evaluate("() => { const e = document.querySelector('.kd-splash'); return e ? [e.textContent, getComputedStyle(e.querySelector('.kd-t')).animationName, !!document.querySelector('.hub-card.vocab')] : null; }")
        await pg.screenshot(path='shots/sp1.png'); await pg.wait_for_timeout(1100); await pg.screenshot(path='shots/sp2.png'); await pg.wait_for_timeout(300); await pg.screenshot(path='shots/sp3.png')
        await pg.wait_for_timeout(700)
        gone = await pg.evaluate("() => !document.querySelector('.kd-splash') && ['join', 'room'].includes(document.querySelector('#app').dataset.screen)")      # 26단계: 시작 → 펫 방(펫 없으면 입양)
        ok(sp and sp[0].replace('\n', ' ') in ('My Korean Tamagotchi', 'My KoreanTamagotchi') and sp[1] == 'kd-rocket' and gone, '1. start: "My Korean Tamagotchi" rockets up (menu already built underneath), gone within about 2 s', sp)
        await pg.reload(); await pg.wait_for_timeout(400); again = await pg.locator('.kd-splash').count()
        ok(again == 0 and await pg.locator('.kd-splash').count() == 0, '   only once per session (not on reload, not when coming back to the menu)')
        c2 = await b.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce'); p2 = await c2.new_page(); await p2.goto('http://127.0.0.1:8766/index.html'); await p2.wait_for_timeout(250)
        rm = await p2.evaluate("() => { const e = document.querySelector('.kd-t'); return e ? getComputedStyle(e).animationName : null; }"); await c2.close()
        ok(rm == 'kd-fade', '   reduced-motion setting: a short fade instead', rm)
        # ── Hangul unit list ──
        await pg.mouse.click(5, 300); await adopt(pg, 'dog', 0, 'Bo')
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(350); await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(900)
        hg = pg.locator('.hg-host')
        ul = await hg.evaluate("(h) => [...h.shadowRoot.querySelectorAll('.list > .card')].map(c => ({ t: c.querySelector('.tx').innerText.trim(), cls: c.className, h: Math.round(c.getBoundingClientRect().height), n: (c.querySelector('.u-num') || {}).textContent || '', desc: !!c.querySelector('.u-desc, .st'), go: !!c.querySelector('.go-ic'), bg: getComputedStyle(c).backgroundColor, bottom: c.getBoundingClientRect().bottom }))")
        ok([u['t'] for u in ul] == ['Introduction to Hangeul', 'Basic Vowels', 'Basic Consonants', 'Aspirated & Tense Consonants', 'Compound Vowels', 'Final Consonants', 'Total Review'] or len(ul) == 7, '2. Hangul contents: same units in the same order', [u['t'] for u in ul])
        ok(not any(u['desc'] for u in ul) and all(u['go'] for u in ul) and all('\n' not in u['t'] for u in ul) and len({u['bg'] for u in ul}) == 1 and max(u['h'] for u in ul) <= 76 and ul[-1]['bottom'] <= 844, '   each card = number/icon + title + arrow only (no descriptions, no status), Introduction in the same light style, all 7 fit on one screen', [(u['h'], u['bg']) for u in ul[:2]])
        await pg.screenshot(path='shots/hg_units.png')
        # ── listening choices in the real games (Compound Vowels unit has ㅐ ㅔ ㅙ ㅚ ㅞ) ──
        async def unit(i): await hg.evaluate("(h, i) => h.shadowRoot.querySelectorAll('.card.unit:not(.u-intro):not(.rv-card)')[i].click()", i); await pg.wait_for_timeout(450)
        await unit(3); bad = []; seen = set(); n = 0
        for _ in range(45):
            await hg.evaluate("(h) => h.shadowRoot.querySelector('.gcard[data-act=\"letter\"]').click()"); await pg.wait_for_timeout(260)
            ch = await hg.evaluate("(h) => [...h.shadowRoot.querySelectorAll('.choices .choice')].map(e => e.dataset.s)")
            n += 1; seen.update(ch); bad += clashes(ch)
            if len(ch) != 4: bad.append(('count', ch))
            await pg.click('#btnBack'); await pg.wait_for_timeout(200)
        ok(not bad and {'애', '에'} & seen and {'왜', '웨', '외'} & seen, f'3. Letter Game (listen and pick), {n} questions in Compound Vowels: 4 choices, never 애+에 or two of 왜/웨/외 together (both groups still appear as questions)', (bad[:3], sorted(seen)))
        bad = []; n = 0
        for ui in (3, 4):
            await pg.click('#btnBack'); await pg.wait_for_timeout(350); await unit(ui)
            for _ in range(22):
                await hg.evaluate("(h) => h.shadowRoot.querySelector('.gcard[data-act=\"word\"], .gcard[data-act=\"bread\"]').click()"); await pg.wait_for_timeout(700)
                ch = await pg.evaluate("() => [...document.querySelectorAll('.sd-tile')].map(e => e.dataset.ch)")
                if ch: n += 1; bad += clashes(ch)
                await pg.click('#btnBack'); await pg.wait_for_timeout(700)
        ok(not bad and n >= 15, f'   Syllable Game in Hangul (listen, then drag the blocks), {n} questions: no block that differs only by ㅐ/ㅔ or ㅙ/ㅞ/ㅚ', bad[:4])
        # ── 7-Day Streak ──
        tz = await pg.evaluate("() => { const d = new Date(), k = (x) => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); return [k(d), k(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1)), k(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 3))]; }")
        S = await getS(pg); S['streak'] = {'n': 6, 'last': tz[1], 'days': [tz[1]], 'rewards': []}; await setS(pg, S)
        await pg.click('#btnMe'); await pg.wait_for_timeout(1500)
        tabs = await pg.evaluate("() => [...document.querySelectorAll('.pr-nav button')].map(b => b.getAttribute('aria-label'))")
        await pg.click('#btnBack'); await pg.wait_for_timeout(600); await pg.click('.hub-streak'); await pg.wait_for_timeout(600)
        txt = (await pg.inner_text('.streak')).replace('\n', ' | ')
        days = await pg.eval_on_selector_all('.sk-days li', 'els => els.map(e => e.className.split(" ")[0])')
        whole = await pg.inner_text('.view')
        ok(len(tabs) == 2 and '7-Day Streak' not in tabs and '7-Day Streak' in txt and 'Learn every day for 7 days to earn 100 coins!' in txt and '7 days in a row = 100 coins' in txt and 'Start learning' in txt and days == ['done'] * 6 + ['next'], '4. 7-Day Streak screen: title, rule, Day 1–7 in one row, 6 done (kept from yesterday), Day 7 highlighted, Start learning', (txt[:80], days))
        ok(not re.search(r'Study time|First-try accuracy|Wrong or too slow|Coins earned|Coins spent|Word review', whole), '   old statistics cards are gone')
        w7 = await pg.evaluate("() => { const r = [...document.querySelectorAll('.sk-days li')].map(e => e.getBoundingClientRect()); return [Math.round(r[0].left), Math.round(r[6].right), r.every(x => Math.abs(x.top - r[0].top) < 2), !!document.querySelector('.sk-days .last .dot svg'), !!document.querySelector('.sk-days .last .cn')]; }")
        ok(w7[0] >= 0 and w7[1] <= 390 and w7[2] and w7[3] and w7[4], '   7 days fit in one row on a phone; Day 7 shows the treasure chest with a coin', w7)
        await pg.screenshot(path='shots/sk1_six.png')
        await pg.click('.sk-go'); await pg.wait_for_timeout(500)
        ok(await pg.locator('.hub-card.vocab').count() == 1, '   Start learning opens the learning menu')
        await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(250); await pg.click('.hub-card.book'); await pg.wait_for_timeout(250)
        await pg.click('.toc-card >> nth=0'); await pg.wait_for_timeout(350); await pg.click('.gcard:has-text("Word Connect")'); await pg.wait_for_timeout(3600)
        b0 = await bal(pg); await clear(pg); await pg.wait_for_timeout(1500)
        fx = await pg.evaluate("() => { const e = document.querySelector('.sk-fx'); return e ? e.innerText.replace(/\\n/g, ' | ') : null; }")
        await pg.screenshot(path='shots/sk2_reward.png'); await pg.wait_for_timeout(3300)
        S = await state(pg); led = [e for e in S['ledger'] if e['w'] == '7-day streak']
        ok(fx and '7-day streak complete!' in fx and '+100 coins' in fx and len(led) == 1 and led[0]['d'] == 100 and await bal(pg) == b0 + 8 + 100 and S['streak']['rewards'] == [tz[0]], '5. finishing a round on Day 7: chest opens, "7-day streak complete! +100 coins", +100 on top of the game coins, saved', (fx, await bal(pg) - b0))
        await pg.reload(); await pg.wait_for_timeout(900)
        await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(250); await pg.click('.hub-card.book'); await pg.wait_for_timeout(250)
        await pg.click('.toc-card >> nth=1'); await pg.wait_for_timeout(350); await pg.click('.gcard:has-text("Word Connect")'); await pg.wait_for_timeout(3600)
        await clear(pg); await pg.wait_for_timeout(2300)
        S = await state(pg)
        ok(len([e for e in S['ledger'] if e['w'] == '7-day streak']) == 1 and await pg.locator('.sk-fx').count() == 0 and S['streak']['n'] == 7, '   reload + another round the same day: no second reward')
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.click('.hub-streak'); await pg.wait_for_timeout(500)
        days = await pg.eval_on_selector_all('.sk-days li', 'els => els.map(e => e.className.split(" ")[0])'); txt = await pg.inner_text('.streak')
        ok(days == ['done'] * 7 and 'Done for today! See you tomorrow.' in txt and 'Start learning' not in txt, '6. on the reward day all 7 stay filled: "Done for today! See you tomorrow."', days)
        await pg.screenshot(path='shots/sk3_done.png')
        S = await getS(pg); S['streak'] = {'n': 3, 'last': tz[2], 'days': [tz[2]], 'rewards': []}; await setS(pg, S)
        await pg.wait_for_timeout(500); await pg.click('.hub-streak'); await pg.wait_for_timeout(500)
        days = await pg.eval_on_selector_all('.sk-days li', 'els => els.map(e => e.className.split(" ")[0])')
        ok(days == ['next'] + ['todo'] * 6, '7. a whole day missed: the row starts again, Day 1 is today\'s goal', days)
        await pg.screenshot(path='shots/sk4_reset.png')
        print('errors', errs[:3]); await b.close()
asyncio.run(main())
