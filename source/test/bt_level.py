"""Say It on the Beat: how loud the rhythm track really is at the output (after the app's own compressor), by part of the game.
   An analyser is tapped on the last node before the speakers. 'phone' = only what a phone speaker can play (high-pass 250 Hz).
   Reports RMS (dBFS) and the highest peak; peaks ≥ 1.0 would clip.   python3 bt_level.py [label] [bpm]"""
import asyncio, json, sys, math
from playwright.async_api import async_playwright
from coins import adopt
from fakevoice import FAKE
from beatutil import DICT, wait_phase
U = 'http://127.0.0.1:8766/index.html'
W4 = [{'ko': '볼펜', 'en': 'pen'}, {'ko': '연필', 'en': 'pencil'}, {'ko': '지우개', 'en': 'eraser'}, {'ko': '모자', 'en': 'hat'}]
TAP = """(() => { const C = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (d, ...r) { const out = C.call(this, d, ...r);
    try { if (d instanceof AudioDestinationNode && this instanceof DynamicsCompressorNode && !this.__tap) { this.__tap = 1; const x = this.context;
      const hp = x.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 250; hp.Q.value = 0.7; const a1 = x.createAnalyser(), a2 = x.createAnalyser(); a1.fftSize = a2.fftSize = 2048;
      C.call(this, hp); C.call(hp, a1); C.call(this, a2); window.__meter = { phone: a1, full: a2, sr: x.sampleRate }; } } catch (e) {} return out; };
  window.__lv = []; const buf = new Float32Array(2048), buf2 = new Float32Array(2048);
  setInterval(() => { const m = window.__meter, G = window.__beat && __beat.G; if (!m || !G || G.phase !== 'play') return;
    m.phone.getFloatTimeDomainData(buf); m.full.getFloatTimeDomainData(buf2); let s = 0, s2 = 0, pk = 0;
    for (let i = 0; i < 2048; i++) { s += buf[i] * buf[i]; s2 += buf2[i] * buf2[i]; pk = Math.max(pk, Math.abs(buf2[i])); }
    window.__lv.push([document.querySelector('.bt').dataset.seg, s / 2048, s2 / 2048, pk]); }, 40); })();"""
async def main():
    label = sys.argv[1] if len(sys.argv) > 1 else 'now'; bpm = sys.argv[2] if len(sys.argv) > 2 else '60'
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844})
        await ctx.add_init_script(FAKE); await ctx.add_init_script(DICT); await ctx.add_init_script(TAP); await ctx.add_init_script(f"window.__beatBpm = {bpm};")
        pg = await ctx.new_page(); await pg.goto(U); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 1, 'Bo')
        await pg.evaluate(f"() => __beatTest({json.dumps(W4, ensure_ascii=False)})"); await pg.wait_for_timeout(1200)
        await pg.click('.bt-start'); await wait_phase(pg, 'play', 8000)
        await pg.wait_for_function("() => __beat.G && (__beat.G.shown >= 2 || __beat.G.phase === 'done')", timeout=200000)
        lv = await pg.evaluate("() => __lv")
        # a learning voice during the music: the rhythm dips a little (not silenced)
        await pg.evaluate("() => { __lv.length = 0; }"); await pg.wait_for_timeout(2000)
        pre = await pg.evaluate("() => __lv.slice()")
        await pg.evaluate("() => { __lv.length = 0; __audio.say({ text: '한국어 단어를 들어 보세요', lang: 'ko', key: 'lv' }); }"); await pg.wait_for_timeout(300)
        g1 = await pg.evaluate("() => __soundTest.duckNow()"); await pg.wait_for_timeout(1300)
        g2 = await pg.evaluate("() => __soundTest.duckNow()")
        print('   duck gain during voice', g1, 'later', g2)
        dur = await pg.evaluate("() => __lv.slice()")
        bg = await pg.evaluate("() => ({ solo: !!(window.__audio && __audio.state && __audio.state().solo), proc: !!(window.__audio && __audio.state && __audio.state().procOn) })")
        await b.close()
        dbv = lambda xs: 10 * math.log10(max(sum(x[1] for x in xs) / max(1, len(xs)), 1e-12))
        print('   voice playing: rhythm', round(dbv(dur) - dbv(pre), 1), 'dB (phone band)', bg)
    db = lambda x: 10 * math.log10(max(x, 1e-12))
    out = {}
    for seg in sorted({x[0] for x in lv}):
        xs = [x for x in lv if x[0] == seg]
        out[seg] = {'phone_dB': round(db(sum(x[1] for x in xs) / len(xs)), 1), 'full_dB': round(db(sum(x[2] for x in xs) / len(xs)), 1), 'peak': round(max(x[3] for x in xs), 3), 'n': len(xs)}
    allp = [x for x in lv]
    out['ALL'] = {'phone_dB': round(db(sum(x[1] for x in allp) / len(allp)), 1), 'full_dB': round(db(sum(x[2] for x in allp) / len(allp)), 1), 'peak': round(max(x[3] for x in allp), 3)}
    print(label, json.dumps(out))
    json.dump(out, open(f'/tmp/bt_level_{label}.json', 'w'))
asyncio.run(main())
