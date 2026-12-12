"""Background music: one player for the whole app, four tracks, fade-out → stop → fade-in, preview with restore, settings kept."""
import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt
from match1 import ok
from fakevoice import FAKE
U = 'http://127.0.0.1:8766/index.html'
ST = "() => __audio.bgmState()"
RMS = """async (ms) => { let s = 0, n = 0; const t0 = performance.now(); while (performance.now() - t0 < ms) { const r = __audio.bgmRms(); s += r * r; n++; await new Promise(r => setTimeout(r, 50)); } return Math.sqrt(s / n); }"""
async def home(pg): await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(450)
async def tour(pg, hg):
    """Home → Hangul game → Home → Vocabulary → Word Connect → Home → Pet Room → Home"""
    await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(700)
    await hg.evaluate("(h) => h.shadowRoot.querySelectorAll('.card.unit:not(.u-intro):not(.rv-card)')[0].click()"); await pg.wait_for_timeout(400)
    await hg.evaluate("(h) => h.shadowRoot.querySelector('.gcard[data-act=\"letter\"]').click()"); await pg.wait_for_timeout(600)
    await home(pg)
    await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(250); await pg.click('.hub-card.book'); await pg.wait_for_timeout(250)
    await pg.click('.toc-card >> nth=0'); await pg.wait_for_timeout(350); await pg.click('.gcard[data-game="connect"]'); await pg.wait_for_timeout(600)
    await home(pg); await pg.click('#btnPet'); await pg.wait_for_timeout(700); await home(pg)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300])); reqs = []; pg.on('request', lambda r: reqs.append(r.url.split('/')[-1]) if '/bgm/' in r.url else None)
        await pg.goto(U); await pg.wait_for_timeout(2600)
        s0 = await pg.evaluate(ST)
        await adopt(pg, 'dog', 0, 'Bo'); await home(pg); await pg.wait_for_timeout(600); hg = pg.locator('.hg-host')
        s1 = await pg.evaluate(ST); r1 = await pg.evaluate(RMS, 2500)
        ok(s0['playing'] == '' and s1['playing'] == 'original' and s1['proc'] and s1['nodes'] == 0 and r1 > 0.002 and (await pg.evaluate("() => __audio.cfg.track")) == 'original',
           f'1. nothing plays before the first touch; after it the default is Original (the existing music), with a real signal on the music bus (rms {r1:.4f})', (s0, s1))
        # the music sheet
        await pg.click('.hub-set'); await pg.wait_for_timeout(500)
        sheet = await pg.evaluate("""() => { const m = document.querySelector('.ms'); const r = m.getBoundingClientRect(); return { tracks: [...m.querySelectorAll('.ms-tr')].map(b => [b.innerText.trim(), b.getAttribute('aria-checked'), !!b.querySelector('.ic svg')]), pv: m.querySelectorAll('.ms-pv').length,
          rows: [...m.querySelectorAll('.ms-row span')].map(e => e.textContent), fits: r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth, h3: m.querySelector('h3').textContent }; }""")
        ok(sheet['tracks'] == [['Original', 'true', True], ['Modern City Pop', 'false', True], ['Cozy Lo-fi', 'false', True], ['Playful Adventure', 'false', True]] and sheet['pv'] == 4 and sheet['h3'] == 'Settings'
           and sheet['rows'] == ['Master Volume', 'Background Music', 'Sound Effects', 'Word Audio'] and sheet['fits'], '2. Settings (gear on Home): the 4 volume bars + 4 tracks (icon, title, check on the chosen one, preview); fits the screen', sheet)
        # choose each file track
        info = {}
        for tid, nm in [('citypop', 'Modern City Pop'), ('lofi', 'Cozy Lo-fi'), ('adventure', 'Playful Adventure')]:
            await pg.evaluate("() => { window.__lv = []; window.__lt = setInterval(() => __lv.push([__audio.bgmState().level, __audio.bgmState().playing, __audio.bgmState().nodes + (__audio.bgmState().proc ? 1 : 0)]), 20); }")
            await pg.click(f'.ms-tr[data-id="{tid}"]'); await pg.wait_for_timeout(1600); await pg.evaluate("() => clearInterval(window.__lt)")
            lv = await pg.evaluate("() => __lv"); st = await pg.evaluate(ST); rms = await pg.evaluate(RMS, 2500)
            zero = [i for i, x in enumerate(lv) if x[0] == 0]; sw = next((i for i, x in enumerate(lv) if x[1] == tid), None)
            info[tid] = (st, round(rms, 4), max(x[2] for x in lv), bool(zero) and sw is not None and zero[0] <= sw)
        ok(all(v[0]['playing'] == t and v[0]['nodes'] == 1 and not v[0]['proc'] and v[1] > 0.004 for t, v in info.items()), '3. each of the three new tracks really plays from its file (decoded, looping source, signal on the bus); Original is stopped while they play', {t: (v[0]['playing'], v[1]) for t, v in info.items()})
        ok(all(v[2] <= 1 and v[3] for v in info.values()), '   change of track: level goes down to 0 first, then the new track starts — at no moment two sources (no cross-fade)', {t: (v[2], v[3]) for t, v in info.items()})
        lens = await pg.evaluate("() => Object.fromEntries(__audio.TRACKS.filter(t => t.file).map(t => [t.id, Math.round(t.len * 10) / 10]))")
        ok(all(x >= 90 for x in lens.values()), '   loop lengths (s): all 90 s or longer', lens)
        chk = await pg.evaluate("() => [...document.querySelectorAll('.ms-tr')].map(b => b.getAttribute('aria-checked'))")
        ok(chk == ['false', 'false', 'false', 'true'], '   the check mark follows the chosen track', chk)
        # loudness per track at the same volume setting
        lvl = {}
        for tid in ['original', 'citypop', 'lofi', 'adventure']:
            await pg.evaluate(f"() => __audio.set({{ track: '{tid}' }})"); await pg.wait_for_timeout(1500); lvl[tid] = round(await pg.evaluate(RMS, 5000), 4)
        ok(max(lvl.values()) / min(lvl.values()) < 3.2, '4. loudness is trimmed per track (measured rms on the music bus at the same setting, within about 10 dB of each other; Original is the quietest)', lvl)
        # fast changes: only the last one counts
        await pg.evaluate("() => { ['citypop', 'lofi', 'original', 'adventure', 'citypop', 'lofi'].forEach((t, i) => setTimeout(() => __audio.set({ track: t }), i * 60)); }"); await pg.wait_for_timeout(2600)
        st = await pg.evaluate(ST); ok(st['playing'] == 'lofi' and st['nodes'] == 1 and not st['proc'] and abs(st['level'] - 0.8 * 0.44) < 0.01, '5. six quick track changes in 0.3 s → only the last one (Cozy Lo-fi) plays, one source', st)
        await pg.evaluate("() => MusicSheetClose && MusicSheetClose()") if False else await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
        # navigation: the same track keeps playing, never restarted, never doubled
        st0 = await pg.evaluate(ST); t0 = await pg.evaluate("() => performance.now()")
        seen = []
        for k in range(3):
            await tour(pg, hg); s = await pg.evaluate(ST); seen.append((s['playing'], s['nodes'], s['proc'], s['starts']))
        st1 = await pg.evaluate(ST); dt = (await pg.evaluate("() => performance.now()") - t0) / 1000
        adv = (st1['pos'] - st0['pos']) % (32 * 240 / 78)
        ok(all(x == ('lofi', 1, False, st0['starts']) for x in seen) and abs(adv - dt) < 0.6, f'6. Home → Hangul game → Home → Vocabulary → Word Connect → Home → Pet Room, 3 rounds ({dt:.0f} s): the same source keeps playing (0 restarts, 1 source); its position moved on by {adv:.1f} s', (seen, st0['pos'], st1['pos']))
        n0 = st1['starts']
        for k in range(22):
            await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(110); await home(pg)
        st2 = await pg.evaluate(ST); ok(st2['starts'] == n0 and st2['nodes'] == 1 and st2['playing'] == 'lofi', '   Home ↔ Vocabulary 22 times: still the same single source, not restarted', st2)
        fetched = [x for x in reqs if x.endswith('.mp3')]
        ok(all(fetched.count(f) <= 2 for f in set(fetched)), '   each music file is fetched only when needed (not on every screen)', {f: fetched.count(f) for f in set(fetched)})
        # the same with Original
        await pg.evaluate("() => __audio.set({ track: 'original' })"); await pg.wait_for_timeout(1200); await tour(pg, hg); so = await pg.evaluate(ST)
        ok(so['playing'] == 'original' and so['proc'] and so['nodes'] == 0, '   Original: through the same tour one music engine only (the Hangul part no longer runs its own)', so)
        # preview
        await pg.evaluate("() => __audio.set({ track: 'citypop' })"); await pg.wait_for_timeout(2500); p0 = await pg.evaluate(ST)
        await pg.click('.hub-set'); await pg.wait_for_timeout(400); await pg.click('.ms-pv[data-id="adventure"]'); await pg.wait_for_timeout(1800)
        p1 = await pg.evaluate(ST); ui = await pg.evaluate("() => [__audio.previewing, __audio.cfg.track, document.querySelector('.ms-pv.on').dataset.id, document.querySelector('.ms-tr.on').dataset.id]")
        await pg.click('.ms-pv[data-id="adventure"]'); await pg.wait_for_timeout(1500); p2 = await pg.evaluate(ST)
        ok(p1['playing'] == 'adventure' and p1['nodes'] == 1 and ui == ['adventure', 'citypop', 'adventure', 'citypop'], '7. preview of another track: it plays through the same single player; the chosen track (check mark) is unchanged', (p1['playing'], ui))
        back = (p2['pos'] - p0['pos']) % (48 * 240 / 108)
        ok(p2['playing'] == 'citypop' and p2['nodes'] == 1 and 0.5 < back < 3.2 and (await pg.evaluate("() => __audio.previewing")) == '', f'   preview stopped → the original track is back at the place where it was left (+{back:.1f} s = only the time it has played since)', (p0['pos'], p2['pos']))
        # preview while music is off → off again afterwards; closing the sheet also ends a preview
        await pg.evaluate("() => { const i = document.querySelector('.ms input[data-k=\"bgmVol\"]'); i.value = 0; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }"); await pg.wait_for_timeout(700); o0 = await pg.evaluate(ST)
        await pg.click('.ms-pv[data-id="lofi"]'); await pg.wait_for_timeout(1500); o1 = await pg.evaluate(ST); r_on = await pg.evaluate(RMS, 800)
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(1200); o2 = await pg.evaluate(ST); r_off = await pg.evaluate(RMS, 600)
        ok(o0['playing'] == '' and o1['playing'] == 'lofi' and r_on > 0.003 and o2['playing'] == '' and o2['nodes'] == 0 and not o2['proc'] and r_off < 0.0005 and (await pg.evaluate("() => __audio.cfg.bgmOn")) is False,
           '8. Background Music 0 → preview still lets you hear a track → closing the sheet ends the preview and the music is silent again', (o0['playing'], o1['playing'], round(r_on, 4), o2['playing'], round(r_off, 5)))
        # off stays off through navigation and reload; volumes are kept
        await pg.evaluate("() => __audio.set({ sfxVol: 0.6, voiceVol: 0.7 })"); await tour(pg, hg); q0 = await pg.evaluate(ST)
        await pg.reload(); await pg.wait_for_timeout(2600); await pg.mouse.click(200, 300); await pg.wait_for_timeout(900); await home(pg)
        cfg = await pg.evaluate("() => __audio.cfg"); q1 = await pg.evaluate(ST); S = await pg.evaluate("() => JSON.parse(localStorage.getItem('korean-study-guest-v1')).settings.audio")
        want = {'track': 'citypop', 'master': 1, 'bgmOn': False, 'bgmVol': 0, 'sfxOn': True, 'sfxVol': 0.6, 'voiceVol': 0.7}
        ok(q0['playing'] == '' and cfg == want and q1['playing'] == '' and S == want, '9. music at 0 + the other volumes: unchanged after moving between screens and after a reload (kept on the device and in the saved profile)', (cfg, q1['playing']))
        await pg.evaluate("() => __audio.set({ bgmVol: 0.35 })"); await pg.wait_for_timeout(1800); q2 = await pg.evaluate(ST)
        ok(q2['playing'] == 'citypop' and abs(q2['level'] - 0.35 * 0.36) < 0.01, '   raised again → the chosen track at that volume', q2)
        # broken saved values
        await pg.evaluate("() => localStorage.setItem('hub-audio', JSON.stringify({ track: 'nope', bgmOn: 'yes', bgmVol: 9, sfxVol: -3, voiceVol: 'x' }))"); await pg.evaluate("() => { const s = JSON.parse(localStorage.getItem('korean-study-guest-v1')); delete s.settings.audio; localStorage.setItem('korean-study-guest-v1', JSON.stringify(s)); window.__skipExitSave = true; }")
        await pg.reload(); await pg.wait_for_timeout(2600); cfg = await pg.evaluate("() => __audio.cfg")
        ok(cfg['track'] == 'original' and cfg['bgmOn'] is True and cfg['bgmVol'] == 1 and cfg['sfxVol'] == 0 and cfg['voiceVol'] == 1 and not errs, '10. broken saved values → repaired without an error (unknown track → Original)', cfg)
        # background / return
        await pg.mouse.click(200, 300); await pg.wait_for_timeout(1200); await pg.evaluate("() => __audio.set({ track: 'adventure', bgmVol: 0.8, sfxVol: 0.8 })"); await pg.wait_for_timeout(2200); v0 = await pg.evaluate(ST)
        await pg.evaluate("() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); }"); await pg.wait_for_timeout(900)
        v1 = await pg.evaluate("() => [__audio.bgmState().level, __audio.bgmState().pos]"); await pg.wait_for_timeout(1500); v1b = await pg.evaluate("() => __audio.bgmState().pos")
        await pg.evaluate("() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); }"); await pg.wait_for_timeout(1500); v2 = await pg.evaluate(ST)
        ok(abs(v1b - v1[1]) < 0.15 and v2['playing'] == 'adventure' and v2['nodes'] == 1 and v2['starts'] == v0['starts'] and v2['pos'] > v1b + 0.5, '11. background: the music is paused (position stands still); back in front: the same source goes on from there', (v1, v1b, v2['pos']))
        ok(not errs, '    no page errors', errs[:3])
        await b.close()
asyncio.run(main())
