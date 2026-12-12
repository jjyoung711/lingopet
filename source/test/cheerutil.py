"""helpers for the cheer tests: solve a syllable-drag question, wait for the voice queue, sample the cheer overlay."""
TL = "() => [...document.querySelectorAll('.sd-tile')].map(t => { const r = t.getBoundingClientRect(); return { id: +t.dataset.id, ch: t.dataset.ch, slot: t.classList.contains('in-slot'), ok: t.classList.contains('ok'), x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; })"
SL = "() => [...document.querySelectorAll('.sy-slot')].map(s => { const r = s.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; })"
INIT2 = """(() => { window.__cheerLog = []; window.__sfx = []; window.__chs = [];
  /* sample the overlay every frame: where the group is, what is under the middle of it, what it shows */
  const tick = () => { const l = document.getElementById('cheerLayer');
    if (l) { const g = l.querySelector('.ch-hop'), a = l.getBoundingClientRect(), b = g.getBoundingClientRect(), on = l.classList.contains('on'), pet = l.querySelector('.ch-pet'), say = l.querySelector('.ch-say');
      const ap = document.getElementById('app').getBoundingClientRect(), vw = document.getElementById('view').getBoundingClientRect();
      const cx = Math.min(innerWidth - 2, Math.max(2, b.left + b.width / 2)), cy = b.top + b.height / 2, u = document.elementFromPoint(cx, cy);
      window.__chs.push({ t: Math.round(performance.now()), on, l: Math.round(b.left - a.left), r: Math.round(b.right - a.left), top: Math.round(b.top - a.top), bot: Math.round(b.bottom - a.top), W: Math.round(a.width), H: Math.round(a.height),
        fits: Math.abs(a.left - ap.left) < 1.5 && Math.abs(a.width - ap.width) < 1.5 && Math.abs(a.top - vw.top) < 1.5, pe: getComputedStyle(l).pointerEvents, bg: getComputedStyle(l).backgroundColor,
        under: !!(u && u.closest && u.closest('#cheerLayer')), src: pet.tagName === 'IMG' ? pet.getAttribute('src') : pet.style.backgroundImage, nat: pet.tagName === 'IMG' ? pet.naturalWidth : -1, pw: Math.round(pet.getBoundingClientRect().width), ph: Math.round(pet.getBoundingClientRect().height),
        say: say.textContent, kids: l.querySelectorAll('.ch-pet').length }); }
    requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  new MutationObserver(() => { if (!window.__finAt && document.querySelector('#view .fin')) window.__finAt = Math.round(performance.now()); }).observe(document, { childList: true, subtree: true }); })();"""
async def drag(pg, t, s, steps=4, wait=120):
    await pg.mouse.move(t['x'], t['y']); await pg.mouse.down(); await pg.mouse.move(s['x'], s['y'], steps=steps); await pg.mouse.up(); await pg.wait_for_timeout(wait)
async def free(pg, ch, used): return [x for x in await pg.evaluate(TL) if x['ch'] == ch and not x['slot'] and x['id'] not in used][0]
async def idle(pg, ms=9000):
    for _ in range(ms // 100):
        if not (await pg.evaluate("() => __audio.voiceState()"))['running']: return
        await pg.wait_for_timeout(100)
def syl(ko): return [c for c in ko if '가' <= c <= '힣']
async def solve(pg, ko, fast=True):
    used = []; sl = await pg.evaluate(SL)
    for i, ch in enumerate(syl(ko)):
        t = await free(pg, ch, used); used.append(t['id']); await drag(pg, t, sl[i], 3, 60 if fast else 500)
async def cur_word(pg):
    """the word of the question on screen (drag games publish their round in window.__round)"""
    return await pg.evaluate("() => { const R = window.__round; return R && R.now ? R.now : null; }")
async def wait_log(pg, ev, count=1, ms=9000):
    for _ in range(ms // 50):
        if await pg.evaluate(f"() => __cheerLog.filter(x => x.ev === '{ev}').length") >= count: return True
        await pg.wait_for_timeout(50)
    return False

async def next_ko(pg, en2ko, prev=None, ms=9000):
    """wait for a fresh, unlocked Build-the-Word question and return its Korean answer (looked up from the English meaning on screen)"""
    for _ in range(ms // 80):
        st = await pg.evaluate("() => { const e = document.querySelector('.bw-en'), t = [...document.querySelectorAll('.sd-tile')]; return { en: e ? e.textContent.trim() : '', free: t.filter(x => !x.classList.contains('in-slot')).map(x => x.dataset.ch), n: t.length, out: !!document.querySelector('.sd.out, .out'), fin: !!document.querySelector('.fin') }; }")
        if st['fin']: return None
        ko = en2ko.get(st['en'])
        if ko and len(st['free']) == st['n'] and all(st['free'].count(c) >= syl(ko).count(c) for c in syl(ko)) and not st['out']: return ko      # stage 23: + 2 extra syllables
        await pg.wait_for_timeout(80)
    raise RuntimeError('no fresh question: ' + str(st))

def passes(log):
    """cheer log → one record per pass: { t, end, cut, mark, pose, word, sound }"""
    out = []; cur = None
    for e in log:
        if e['ev'] == 'pass': cur = dict(e); cur['end'] = None; cur['cut'] = False; cur['sound'] = None; out.append(cur)
        elif e['ev'] in ('end', 'cut') and cur and cur['end'] is None: cur['end'] = e['t']; cur['cut'] = e['ev'] == 'cut'
        elif e['ev'] == 'sound' and cur and cur['sound'] is None: cur['sound'] = e
    return out
def geom(P, chs):
    """how one pass moved, from the per-frame samples"""
    S = [s for s in chs if s['on'] and P['t'] - 40 <= s['t'] <= (P['end'] or 10 ** 12) + 40]
    if len(S) < 8: return { 'n': len(S), 'ok': False }
    W, gw = S[0]['W'], S[0]['r'] - S[0]['l']
    mid = [s for s in S if P['t'] + 390 <= s['t'] <= P['t'] + 910]      # stage 20: 1.3 s pass, middle 30–70 %
    sp = [(a['l'] - b['l']) / max(1, b['t'] - a['t']) for a, b in zip(mid, mid[1:]) if b['t'] - a['t'] >= 5]      # px per ms, leftwards
    mean = (W + gw) / 1300
    g = { 'n': len(S), 'W': W, 'gw': gw, 'dur': (P['end'] or 0) - P['t'], 'first_l': S[0]['l'], 'last_r': S[-1]['r'],
          'from_right': P['x0'] >= W and S[0]['l'] >= 0.86 * W, 'to_left': S[-1]['r'] <= 0.3 * gw, 'mono': all(b['l'] <= a['l'] + 1 for a, b in zip(S, S[1:])),
          'centre': any(a['l'] > (W - gw) / 2 >= b['l'] for a, b in zip(S, S[1:])), 'slowest': round(min(sp) / mean, 2) if sp else 0, 'fastest': round(max(sp) / mean, 2) if sp else 0,
          'inside_v': all(s['top'] >= -16 and s['bot'] <= s['H'] + 1 for s in S), 'fits': all(s['fits'] for s in S), 'pe': {s['pe'] for s in S} == {'none'}, 'clear': all(not s['under'] for s in S),
          'bg': {s['bg'] for s in S}, 'src': S[0]['src'], 'nat': S[0]['nat'], 'say': {s['say'] for s in S}, 'kids': {s['kids'] for s in S}, 'pw': S[0]['pw'], 'ph': S[0]['ph'], 'srcs': {s['src'] for s in S} }
    g['ok'] = bool(g['from_right'] and g['to_left'] and g['mono'] and g['centre'] and g['inside_v'] and g['fits'] and g['pe'] and g['clear'] and g['slowest'] >= 0.15 and 1150 <= g['dur'] <= 1500)      # stage 20: slower in the middle (sinh path), never stops
    return g
def tts_clean(tts):
    """no two device-voice utterances at the same time"""
    r = sorted([x for x in tts if x['t1']], key=lambda x: x['t0'])
    return all(not x['overlap'] for x in tts) and all(a['t1'] <= b['t0'] + 6 for a, b in zip(r, r[1:]))
