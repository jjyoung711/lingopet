"""Settings (stage 18): Home menu → Settings, one Settings screen with four volume bars, Build the Word text.
   python3 set1.py"""
import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt
from match1 import ok
from fakevoice import FAKE
U = 'http://127.0.0.1:8766/index.html'
BW = 'Match the word with the meaning.'
ST = "() => __audio.bgmState()"
RMS = """async (ms) => { let s = 0, n = 0; const t0 = performance.now(); while (performance.now() - t0 < ms) { const r = __audio.bgmRms(); s += r * r; n++; await new Promise(r => setTimeout(r, 50)); } return Math.sqrt(s / n); }"""
SHEET = """() => { const m = document.querySelector('.ms'); if (!m) return null; const r = m.getBoundingClientRect();
  return { title: m.querySelector('h3').textContent, rows: [...m.querySelectorAll('.ms-set.vol .ms-row')].map(l => [l.querySelector('span').textContent, l.querySelector('input').type, l.querySelector('output').textContent, Math.round(l.getBoundingClientRect().height)]),
    ranges: m.querySelectorAll('input[type=range]').length, checks: m.querySelectorAll('input[type=checkbox]').length, tracks: [...m.querySelectorAll('.ms-tr')].map(b => b.innerText.trim()),
    buttons: [...m.querySelectorAll('button')].map(b => (b.getAttribute('aria-label') || b.innerText).trim()), text: m.innerText.replace(/\\n+/g, ' | '),
    fits: r.left >= 0 && r.right <= innerWidth + 0.5 && r.top >= 0 && r.bottom <= innerHeight + 0.5, wide: document.documentElement.scrollWidth <= innerWidth, x: (() => { const b = m.querySelector('.ms-x').getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; })() }; }"""
SLIDE = "([k, v]) => { const i = document.querySelector('.ms input[data-k=\"' + k + '\"]'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); }"
DROP = "(k) => document.querySelector('.ms input[data-k=\"' + k + '\"]').dispatchEvent(new Event('change', { bubbles: true }))"
LV = "() => ({ bgm: +__audio.bgmState().level.toFixed(4), fx: +__audio.fxLevel().toFixed(4), voice: +__audio.voiceLevel().toFixed(4), beat: +__audio.beatLevel().toFixed(4), cfg: __audio.cfg })"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto(U); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 1, 'Bo')
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(500)
        # 1. the menu
        await pg.click('#btnMenu'); await pg.wait_for_timeout(300)
        rows = await pg.evaluate("() => [...document.querySelectorAll('.mm .mm-row')].map(r => { const b = r.getBoundingClientRect(); return [r.dataset.k, r.innerText.trim(), !!r.querySelector('svg'), Math.round(b.height), b.right <= innerWidth && b.left >= 0]; })")
        ok([r[0] for r in rows] == ['pet', 'home', 'stats', 'settings'] and rows[3][1] == 'Settings' and rows[3][2] and all(r[3] >= 44 and r[4] for r in rows), 'S1. (stage 26) menu (top right): My Pet, Study, Statistics, Settings — Settings has a gear icon and its name, every row is at least 44 px high', rows)
        gear = await pg.evaluate("() => { const a = document.querySelector('.mm-row[data-k=\"settings\"] svg'), g = document.querySelector('.hub-set svg'); return [!!a, !!g, a && g && a.innerHTML === g.innerHTML]; }")
        await pg.click('.mm-row[data-k="settings"]'); await pg.wait_for_timeout(450); await pg.screenshot(path='shots/set1_sheet.png')
        s = await pg.evaluate(SHEET); menu_open = await pg.evaluate("() => { const m = document.querySelector('.mm'); return !!m && !m.hidden && m.getBoundingClientRect().height > 0; }")
        ok(s and s['title'] == 'Settings' and not menu_open, 'S2. tapping it opens the real Settings screen (the menu closes)', s and s['title'])
        ok([r[0] for r in s['rows']] == ['Master Volume', 'Background Music', 'Sound Effects', 'Word Audio'] and all(r[1] == 'range' for r in s['rows']) and [r[2] for r in s['rows']] == ['100', '80', '80', '100'] and s['ranges'] == 4 and s['checks'] == 0,
           'S3. exactly four volume bars — Master Volume, Background Music, Sound Effects, Word Audio — each with its name, a bar and the current value (100 / 80 / 80 / 100); no on/off switches', s['rows'])
        bad = [x for x in s['buttons'] if any(k in x.lower() for k in ('test', 'engine', 'debug', 'sound file', 'tts')) or ('reset' in x.lower() and x not in ('Reset all', 'Reset'))]      # 31단계: 빨간 Reset all(확인 Reset)만 있음
        ok(not bad and 'Volume' not in ' '.join(s['tracks']) and all(k not in s['text'] for k in ('Sound Effects Volume', 'Music Volume', 'Voice Volume', 'Engine', 'Debug', 'Developer', 'Test sound')), 'S4. no per-effect bars, test buttons, engine options or developer items in it', (bad, s['text'][:200]))
        ok(s['fits'] and s['wide'] and all(r[3] >= 44 for r in s['rows']) and min(s['x']) >= 40, f"S5. 390 px phone: the sheet is inside the screen, rows {s['rows'][0][3]} px high, close button {s['x'][0]}x{s['x'][1]} px", (s['fits'], s['x']))
        # closing: ✕, Escape, outside tap, Back → same screen
        await pg.click('.ms-x'); await pg.wait_for_timeout(350)
        c1 = await pg.evaluate("() => [!!document.querySelector('.ms'), document.querySelector('#app').dataset.screen, !!document.querySelector('.hub-card.vocab')]")
        await pg.click('.hub-set'); await pg.wait_for_timeout(350); s2 = await pg.evaluate(SHEET); n_sheets = await pg.evaluate("() => document.querySelectorAll('.ms').length")
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(350); c2 = await pg.evaluate("() => !!document.querySelector('.ms')")
        ok(c1 == [False, 'hub', True] and s2 and s2['title'] == 'Settings' and [r[0] for r in s2['rows']] == [r[0] for r in s['rows']] and n_sheets == 1 and not c2 and gear == [True, True, True],
           'S6. ✕ closes it and Home is still there; the gear on Home opens the very same screen (same icon); Escape closes it too', (c1, n_sheets, c2, gear))
        other = await pg.evaluate("() => ({ snd: !!document.querySelector('.hub-snd'), old: !!document.querySelector('.sheet-bg, .snd-open'), labels: [...document.querySelectorAll('button, a')].filter(b => b.getClientRects().length).map(b => (b.getAttribute('aria-label') || '') + ' ' + (b.innerText || '')).filter(t => /\\b(sound|audio|music)\\b/i.test(t)) })")
        ok(not other['snd'] and not other['old'] and not other['labels'], 'S7. no second Sound / Audio / Music button or screen is left on Home', other)
        await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1000)
        hgb = await pg.locator('.hg-host').evaluate("(h) => [...h.shadowRoot.querySelectorAll('button, a')].filter(b => b.getClientRects().length).map(b => (b.getAttribute('aria-label') || '') + ' ' + (b.innerText || '')).filter(t => /\\b(sound|audio|music|menu|settings)\\b/i.test(t))")
        await pg.click('#btnMenu'); await pg.wait_for_timeout(300)
        hgm = await pg.evaluate("() => [[...document.querySelectorAll('.mm .mm-row')].map(r => r.dataset.k), !!document.querySelector('.hg-host').shadowRoot.querySelector('.sheet-wrap')]")
        await pg.click('.mm-row[data-k="settings"]'); await pg.wait_for_timeout(400); hgs = await pg.evaluate(SHEET); await pg.click('.ms-x'); await pg.wait_for_timeout(300)
        hgback = await pg.evaluate("() => [document.querySelector('#app').dataset.screen, !!document.querySelector('.ms')]")
        ok(not hgb and hgm == [['pet', 'home', 'stats', 'settings'], False] and hgs and hgs['title'] == 'Settings' and hgback == ['hangul', False], '    Hangul has no sound switches of its own either: the same menu and the same Settings screen; closing returns to Hangul', (hgb, hgm, hgback))
        await pg.click('#btnBack'); await pg.wait_for_timeout(500)
        # from inside a study screen: closing returns to exactly that screen
        await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(300); await pg.click('.toc-card >> nth=1'); await pg.wait_for_timeout(500)
        cards = await pg.evaluate("() => [...document.querySelectorAll('.gcard')].map(c => [c.dataset.game, c.querySelector('b').textContent, c.querySelector('.gd').textContent])")
        bw = [c for c in cards if c[0] == 'build']
        ok(len(bw) == 1 and bw[0][1] == 'Check the Meaning' and bw[0][2] == BW, 'S8. (stage 25) the English-meaning game card: "Check the Meaning — Match the word with the meaning."', bw)
        await pg.click('.gcard[data-game="build"]'); await pg.wait_for_timeout(900)
        how = await pg.evaluate("() => ({ how: [...document.querySelectorAll('.sd-how')].map(e => e.textContent), title: document.querySelector('#titleText').textContent, n: (document.querySelector('#view').innerText.match(/Look at the English meaning/g) || []).length, q: (document.querySelector('.sd-en, .sd-q, .sd-prompt') || {}).textContent })")
        ok(how['how'] == [] and how['n'] == 0 and 'Check the Meaning' in how['title'], 'S9. (stage 23) inside the game there is no English instruction (the card keeps its description)', how)
        q0 = await pg.evaluate("() => document.querySelector('#view').innerText")
        await pg.click('#btnMenu'); await pg.wait_for_timeout(250); await pg.click('.mm-row[data-k="settings"]'); await pg.wait_for_timeout(400)
        in_game = await pg.evaluate(SHEET)
        await pg.evaluate('history.back()'); await pg.wait_for_timeout(500)
        q1 = await pg.evaluate("() => ({ ms: !!document.querySelector('.ms'), screen: document.querySelector('#app').dataset.screen, same: document.querySelector('#view').innerText })")
        ok(in_game and in_game['title'] == 'Settings' and not q1['ms'] and q1['screen'] == 'build' and q1['same'] == q0, 'S10. opened from the menu inside a game: Back (or ✕) closes Settings and the same question is still on screen', (q1['screen'], q1['ms']))
        # the whole app's text
        src = await pg.evaluate("async () => (await (await fetch(location.href)).text())")
        import re
        descs = re.findall(r"Check the Meaning', desc: '([^']*)'", src)
        ok(src.count(BW) == 3 and descs == [BW, BW, BW] and 'Match the word with the picture.' in src, f'S11. in the app file the sentence is used in the {src.count(BW)} card descriptions of Build the Word (not in the game screen any more, stage 23); other cards keep their own text', descs)
        # ── volumes: immediate, saved, master ──
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(1500)
        await pg.click('.hub-set'); await pg.wait_for_timeout(400); l0 = await pg.evaluate(LV)
        await pg.evaluate(SLIDE, ['bgmVol', 40]); await pg.wait_for_timeout(350); l1 = await pg.evaluate(LV); o1 = await pg.evaluate("() => document.querySelector('.ms output[data-o=\"bgmVol\"]').textContent")
        saved_mid = await pg.evaluate("() => JSON.parse(localStorage.getItem('hub-audio') || '{}').bgmVol")
        ok(abs(l0['bgm'] - 0.8) < 0.01 and abs(l1['bgm'] - 0.4) < 0.01 and o1 == '40' and saved_mid == 0.8 and l1['fx'] == l0['fx'] and l1['voice'] == l0['voice'], f"S12. Background Music 80 → 40: the playing music follows at once while the bar is moving ({l0['bgm']} → {l1['bgm']}), the number shows 40, the other two are untouched (it is saved when the finger lifts)", (l0, l1, saved_mid))
        await pg.evaluate(DROP, 'bgmVol'); await pg.evaluate(SLIDE, ['sfxVol', 30]); await pg.evaluate(DROP, 'sfxVol'); await pg.evaluate(SLIDE, ['voiceVol', 60]); await pg.evaluate(DROP, 'voiceVol'); await pg.wait_for_timeout(700)
        for _ in range(40):
            if not (await pg.evaluate("() => __audio.voiceState()"))['running']: break
            await pg.wait_for_timeout(100)
        await pg.wait_for_timeout(700); l2 = await pg.evaluate(LV)
        ok(abs(l2['fx'] / l0['fx'] - 0.3 / 0.8) < 0.02 and abs(l2['voice'] - 0.6) < 0.001 and abs(l2['bgm'] - 0.4) < 0.01, f"S13. Sound Effects 30 and Word Audio 60 apply at once (effects gain x{l2['fx'] / l0['fx']:.3f}, word audio {l2['voice']})", l2)
        await pg.evaluate(SLIDE, ['master', 50]); await pg.wait_for_timeout(350); l3 = await pg.evaluate(LV)
        ok(abs(l3['bgm'] - l2['bgm'] * 0.5) < 0.005 and abs(l3['fx'] - l2['fx'] * 0.5) < 0.005 and abs(l3['voice'] - 0.3) < 0.001 and abs(l3['beat'] - 0.4 * 0.5) < 0.001, 'S14. Master Volume 50: music, sound effects, word audio and the rhythm track are all halved together', l3)
        await pg.evaluate(DROP, 'master'); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(500)
        await pg.evaluate("() => { __tts.length = 0; __audio.say({ text: '가방', lang: 'ko' }); }"); await pg.wait_for_timeout(900)
        tts = await pg.evaluate("() => __tts.map(u => [u.text, +(+u.vol).toFixed(3)])")
        ok((tts and tts[0][0] == '가방' and abs(tts[0][1] - 0.3) < 0.005) or (not tts and await pg.evaluate("() => window.__recOf('가방')")), f'S15. (stage 28: 가방 now plays the teacher recording)  a word is then spoken at Word Audio x Master = 0.3 ({tts})', tts)
        await pg.wait_for_timeout(900); await pg.reload(); await pg.wait_for_timeout(2600); await pg.mouse.click(5, 300); await pg.wait_for_timeout(600)
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(1200)
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="settings"]'); await pg.wait_for_timeout(500)
        s3 = await pg.evaluate(SHEET); l4 = await pg.evaluate(LV); prof = await pg.evaluate("() => JSON.parse(localStorage.getItem('korean-study-guest-v1')).settings.audio")
        want = {'master': 0.5, 'bgmVol': 0.4, 'sfxVol': 0.3, 'voiceVol': 0.6}
        ok([r[2] for r in s3['rows']] == ['50', '40', '30', '60'] and all(abs(l4['cfg'][k] - v) < 1e-6 and abs(prof[k] - v) < 1e-6 for k, v in want.items()) and abs(l4['bgm'] - 0.4 * 0.5) < 0.01,
           'S16. after reloading the app the four values are still 50 / 40 / 30 / 60 (kept on the device and in the saved profile) and the music plays at that level', ([r[2] for r in s3['rows']], prof))
        # master 0
        await pg.evaluate(SLIDE, ['master', 0]); await pg.evaluate(DROP, 'master'); await pg.wait_for_timeout(900)
        l5 = await pg.evaluate(LV); st = await pg.evaluate(ST); rms = await pg.evaluate(RMS, 600)
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        await pg.evaluate("() => { __tts.length = 0; window.__sfxN = 0; __audio.say({ text: '가방', lang: 'ko' }); }"); await pg.wait_for_timeout(700)
        tts0 = await pg.evaluate("() => __tts.filter(u => +u.vol > 0).length")
        ok(l5['bgm'] == 0 and l5['fx'] == 0 and l5['voice'] == 0 and l5['beat'] == 0 and tts0 == 0 and rms < 0.0005 and st['nodes'] + (1 if st['proc'] else 0) <= 1, f'S17. Master Volume 0: music, sound effects, word audio and the rhythm track are all silent (levels 0, nothing spoken, output rms {rms:.5f})', (l5, tts0, rms))
        await pg.click('.hub-set'); await pg.wait_for_timeout(300); await pg.evaluate(SLIDE, ['master', 100]); await pg.evaluate(DROP, 'master'); await pg.evaluate(SLIDE, ['bgmVol', 0]); await pg.evaluate(DROP, 'bgmVol'); await pg.wait_for_timeout(900)
        l6 = await pg.evaluate(LV); st6 = await pg.evaluate(ST)
        await pg.evaluate(SLIDE, ['bgmVol', 80]); await pg.evaluate(DROP, 'bgmVol'); await pg.wait_for_timeout(1800); st7 = await pg.evaluate(ST)
        ok(l6['bgm'] == 0 and st6['playing'] == '' and l6['fx'] > 0 and l6['voice'] > 0 and st7['playing'] and st7['nodes'] + (1 if st7['proc'] else 0) == 1, 'S18. Background Music 0 stops only the music (effects and word audio stay); raising it again starts one music player, not two', (st6, st7))
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        # moving between screens with Settings opened and closed: still a single music player
        for sel in ['.hub-card.vocab', '#btnBack', '.hub-card.hangul', '#btnBack']:
            await pg.click(sel); await pg.wait_for_timeout(700)
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="pet"]'); await pg.wait_for_timeout(900); await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="settings"]'); await pg.wait_for_timeout(400)
        room = await pg.evaluate("() => [!!document.querySelector('.ms'), document.querySelector('#app').dataset.screen]"); await pg.click('.ms-x'); await pg.wait_for_timeout(1500)
        st8 = await pg.evaluate(ST); room2 = await pg.evaluate("() => [!!document.querySelector('.ms'), document.querySelector('#app').dataset.screen]")
        ok(room[0] and room2 == [False, room[1]] and st8['nodes'] + (1 if st8['proc'] else 0) == 1, f"S19. opened from My Pet it closes back to My Pet; after moving through the screens there is still exactly one music player ({st8['playing']})", (room, room2, st8))
        ok(not errs, '     no page errors', errs[:2])
        await ctx.close()
        # small phone
        ctx = await b.new_context(viewport={'width': 320, 'height': 568}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto(U); await pg.wait_for_timeout(2600); await adopt(pg, 'cat', 0, 'Mi')
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
        await pg.click('#btnMenu'); await pg.wait_for_timeout(250)
        m = await pg.evaluate("() => [...document.querySelectorAll('.mm .mm-row')].map(r => { const b = r.getBoundingClientRect(); return [r.innerText.trim(), Math.round(b.height), b.left >= 0 && b.right <= innerWidth && b.bottom <= innerHeight]; })")
        await pg.click('.mm-row[data-k="settings"]'); await pg.wait_for_timeout(450); await pg.screenshot(path='shots/set1_320.png')
        s = await pg.evaluate(SHEET)
        sc = await pg.evaluate("() => { const m = document.querySelector('.ms'); const last = m.querySelector('.ms-tr:last-of-type') || m.lastElementChild; last.scrollIntoView({ block: 'end' }); const r = last.getBoundingClientRect(); return [m.scrollHeight > m.clientHeight, r.bottom <= innerHeight + 1, document.documentElement.scrollWidth <= innerWidth]; }")
        ok(all(x[1] >= 44 and x[2] for x in m) and s['fits'] and s['wide'] and [r[0] for r in s['rows']] == ['Master Volume', 'Background Music', 'Sound Effects', 'Word Audio'] and sc[1] and sc[2] and not errs,
           f"S20. 320x568: the menu rows and the Settings sheet fit the screen, no sideways scrolling; the last item can be reached{' by scrolling the sheet' if sc[0] else ''}", (m, s['fits'], sc))
        await b.close()
asyncio.run(main())
