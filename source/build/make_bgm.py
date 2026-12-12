"""Background music for the app — three original instrumental tracks, written and synthesised here (no samples, no outside audio).
   Each track is rendered as a loop of exactly `bars` bars; tails (reverb, long notes) are folded back onto the start, so the loop has no seam.
   File layout: [last 0.5 s of the loop] + [the loop] + [first 0.5 s]  →  any window of one loop length inside the file loops cleanly
   (so encoder delay does not matter).  python3 make_bgm.py [citypop|lofi|adventure ...]"""
import sys, os, json, subprocess, wave
import numpy as np
import scipy.signal as sg
SR = 44100
OUT = '/home/claude/hub/build/bgm/'
os.makedirs(OUT, exist_ok=True)
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12.0)

# ───────── instruments (all return mono float arrays) ─────────
_cache = {}
def memo(f):
    def g(*a):
        k = (f.__name__,) + tuple(round(x, 4) if isinstance(x, float) else x for x in a)
        if k not in _cache: _cache[k] = f(*a)
        return _cache[k]
    return g
def tail(y, dur, rel):                      # release after `dur` seconds
    n0 = int(dur * SR)
    if n0 < len(y): y[n0:] *= np.exp(-np.arange(len(y) - n0) / SR * rel)
    return y
@memo
def epiano(m, dur, vel):                    # FM electric piano (tine + warm body)
    f = mtof(m); n = int((dur + 0.5) * SR); t = np.arange(n) / SR
    idx = (1.1 + 1.5 * vel) * np.exp(-t * 5.5) + 0.22
    y = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t))
    y += 0.22 * vel * np.exp(-t * 16) * np.sin(2 * np.pi * f * 7.0 * t + 0.4 * np.sin(2 * np.pi * f * t))
    y *= np.exp(-t * (1.1 + f / 520.0)) * np.minimum(1, t / 0.003)
    y *= 1 + 0.05 * np.sin(2 * np.pi * 4.6 * t)
    return tail(y, dur, 15) * (0.55 + 0.45 * vel)
@memo
def piano_soft(m, dur, vel):                # felt piano: few harmonics, soft hammer
    f = mtof(m); n = int((dur + 0.9) * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for k, a in enumerate([1, 0.5, 0.28, 0.14, 0.08, 0.04], 1):
        fk = f * k * np.sqrt(1 + 0.0004 * k * k)
        if fk > 6500: break
        y += a * np.exp(-t * (0.9 + 0.55 * k + f / 900.0)) * np.sin(2 * np.pi * fk * t + 0.3 * k)
    y *= np.minimum(1, t / 0.012)
    y += 0.05 * vel * np.exp(-t * 60) * np.random.RandomState(m).randn(n)       # hammer felt
    return tail(y, dur, 7) * (0.45 + 0.55 * vel)
@memo
def pluck(m, dur, bright):                  # Karplus-Strong string (guitar / ukulele / pizzicato)
    f = mtof(m); N = int(round(SR / f)); n = int((dur + 0.25) * SR)
    rs = np.random.RandomState(m * 7 + int(bright * 10)); x = np.zeros(n); x[:N] = rs.uniform(-1, 1, N)
    b, a = sg.butter(1, min(0.99, (1200 + 9000 * bright) / (SR / 2))); x[:N] = sg.lfilter(b, a, x[:N])
    g = 0.996 - 0.0035 * (1 - bright)
    den = np.zeros(N + 2); den[0] = 1; den[N] = -0.5 * g; den[N + 1] = -0.5 * g
    y = sg.lfilter([1.0], den, x)
    return tail(y, dur, 22) * 0.9
@memo
def marimba(m, dur, vel):
    f = mtof(m); n = int((dur + 0.5) * SR); t = np.arange(n) / SR
    d = 3.2 + f / 160.0
    y = np.exp(-t * d) * np.sin(2 * np.pi * f * t) + 0.32 * np.exp(-t * d * 2.6) * np.sin(2 * np.pi * f * 3.93 * t) + 0.1 * np.exp(-t * d * 5) * np.sin(2 * np.pi * f * 9.6 * t)
    y += 0.25 * vel * np.exp(-t * 180) * np.sin(2 * np.pi * 1900 * t)            # mallet knock
    return y * np.minimum(1, t / 0.002) * (0.5 + 0.5 * vel)
@memo
def glock(m, dur, vel):
    f = mtof(m); n = int((dur + 1.4) * SR); t = np.arange(n) / SR
    y = np.exp(-t * 2.6) * np.sin(2 * np.pi * f * t) + 0.28 * np.exp(-t * 4.5) * np.sin(2 * np.pi * f * 2.76 * t) + 0.1 * np.exp(-t * 8) * np.sin(2 * np.pi * f * 5.4 * t)
    return y * np.minimum(1, t / 0.0015) * (0.5 + 0.5 * vel)
@memo
def bass_e(m, dur, vel):                    # round electric bass
    f = mtof(m); n = int((dur + 0.15) * SR); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t + 0.6 * np.exp(-t * 9) * np.sin(2 * np.pi * 2 * f * t))
    y += 0.3 * np.exp(-t * 5) * np.sin(2 * np.pi * 2 * f * t) + 0.12 * np.exp(-t * 9) * np.sin(2 * np.pi * 3 * f * t)
    y *= np.exp(-t * 1.6) * np.minimum(1, t / 0.004)
    return tail(y, dur, 40) * (0.6 + 0.4 * vel)
@memo
def bass_up(m, dur, vel):                   # soft upright / pizz bass
    f = mtof(m); n = int((dur + 0.3) * SR); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) + 0.35 * np.exp(-t * 7) * np.sin(2 * np.pi * 2 * f * t) + 0.08 * np.exp(-t * 14) * np.sin(2 * np.pi * 3 * f * t)
    y *= np.exp(-t * 2.8) * np.minimum(1, t / 0.008)
    return tail(y, dur, 18) * (0.6 + 0.4 * vel)
@memo
def lead(m, dur, vel):                      # soft synth lead with vibrato
    f = mtof(m); n = int((dur + 0.25) * SR); t = np.arange(n) / SR
    vib = 1 + 0.004 * np.minimum(1, t / 0.25) * np.sin(2 * np.pi * 5.4 * t)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    y = np.sin(ph) + 0.3 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)
    y *= np.minimum(1, t / 0.02) * (0.75 + 0.25 * np.exp(-t * 3))
    return tail(y, dur, 22) * (0.55 + 0.45 * vel)
@memo
def whistle(m, dur, vel):                   # breathy flute / ocarina
    f = mtof(m); n = int((dur + 0.3) * SR); t = np.arange(n) / SR
    vib = 1 + 0.005 * np.minimum(1, t / 0.3) * np.sin(2 * np.pi * 5 * t)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    y = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.05 * np.sin(3 * ph)
    b, a = sg.butter(2, [f * 0.9 / (SR / 2), min(0.98, f * 1.6 / (SR / 2))], 'band')
    y += 0.5 * sg.lfilter(b, a, np.random.RandomState(m).randn(n)) * np.exp(-t * 6)
    y *= np.minimum(1, t / 0.05)
    return tail(y, dur, 12) * (0.55 + 0.45 * vel)
def pad(ms, dur):                           # warm sustained chord
    n = int((dur + 1.2) * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for m in ms:
        f = mtof(m)
        for det in (-0.006, 0.0, 0.007):
            ph = 2 * np.pi * f * (1 + det) * t
            y += np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.18 * np.sin(3 * ph) + 0.08 * np.sin(4 * ph)
    y *= np.minimum(1, t / 0.35) / (3 * len(ms))
    return tail(y, dur, 3.2)
_rs = np.random.RandomState(11)
def _noise(n): return _rs.randn(n)
def _bp(x, lo, hi, order=2):
    sos = sg.butter(order, [lo / (SR / 2), min(0.99, hi / (SR / 2))], 'band', output='sos'); return sg.sosfilt(sos, x)
def _hp(x, f, order=2): return sg.sosfilt(sg.butter(order, f / (SR / 2), 'high', output='sos'), x)
def _lp(x, f, order=2): return sg.sosfilt(sg.butter(order, min(0.99, f / (SR / 2)), 'low', output='sos'), x)
def kick(soft=0.0):
    n = int(0.36 * SR); t = np.arange(n) / SR
    f = 46 + (118 - 60 * soft) * np.exp(-t * 28)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * (9 + 5 * soft))
    y += (0.35 - 0.3 * soft) * np.exp(-t * 300) * _noise(n)
    return y
def snare(soft=0.0):
    n = int(0.3 * SR); t = np.arange(n) / SR
    y = 0.5 * np.sin(2 * np.pi * (185 + 60 * np.exp(-t * 40)) * t) * np.exp(-t * 22)
    y += _bp(_noise(n), 900 if soft else 1400, 5200 if soft else 9000) * np.exp(-t * (20 if soft else 15)) * (0.55 if soft else 0.85)
    return y
def rim():
    n = int(0.09 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 820 * t) + 0.6 * np.sin(2 * np.pi * 1740 * t)) * np.exp(-t * 70) + 0.3 * _hp(_noise(n), 3000) * np.exp(-t * 160)
def hat(opened=False, soft=0.0):
    n = int((0.26 if opened else 0.06) * SR); t = np.arange(n) / SR
    y = _hp(_noise(n), 7000 - 2500 * soft, 3) * np.exp(-t * (11 if opened else 70))
    return y * (0.8 - 0.3 * soft)
def shaker():
    n = int(0.07 * SR); t = np.arange(n) / SR
    return _bp(_noise(n), 4500, 11000) * np.minimum(1, t / 0.012) * np.exp(-t * 55)
def clap():
    n = int(0.22 * SR); t = np.arange(n) / SR; e = np.exp(-t * 26)
    for d in (0.0, 0.011, 0.023): e += (t > d) * np.exp(-np.maximum(0, t - d) * 110) * 0.6
    return _bp(_noise(n), 1000, 3600) * e * 0.5
def wood(hi=True):
    n = int(0.08 * SR); t = np.arange(n) / SR; f = 1180 if hi else 760
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.4 * t)) * np.exp(-t * 75)
def tom(m):
    n = int(0.35 * SR); t = np.arange(n) / SR; f = mtof(m)
    return np.sin(2 * np.pi * np.cumsum(f * (1 + 0.5 * np.exp(-t * 30))) / SR) * np.exp(-t * 11) + 0.1 * np.exp(-t * 200) * _noise(n)
def tamb():
    n = int(0.16 * SR); t = np.arange(n) / SR
    return _hp(_noise(n), 6000, 3) * (np.exp(-t * 30) + 0.4 * np.exp(-np.abs(t - 0.03) * 120)) * 0.7

# ───────── timeline ─────────
class Song:
    def __init__(s, bpm, bars, seed):
        s.bpm = bpm; s.spb = 60.0 / bpm; s.bars = bars; s.L = int(round(bars * 4 * s.spb * SR)); s.b = {}; s.rs = np.random.RandomState(seed)
    def bus(s, name):
        if name not in s.b: s.b[name] = np.zeros((2, s.L + SR * 8))
        return s.b[name]
    def add(s, name, y, beat, gain=1.0, pan=0.0, human=0.0):
        t = beat * s.spb + (s.rs.uniform(-human, human) if human else 0.0)
        i = int(round(t * SR)) % s.L
        b = s.bus(name); n = min(len(y), b.shape[1] - i)
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        b[0, i:i + n] += y[:n] * gain * l; b[1, i:i + n] += y[:n] * gain * r
    def fold(s, x):                         # wrap everything after the loop end back onto the start
        out = x[:, :s.L].copy(); k = s.L
        while k < x.shape[1]:
            seg = x[:, k:k + s.L]; out[:, :seg.shape[1]] += seg; k += s.L
        return out
def reverb(x, secs, wet, seed, lo=250, hi=6500):
    n = int(secs * SR); rs = np.random.RandomState(seed); t = np.arange(n) / SR
    out = x.copy()
    for c in range(2):
        ir = rs.randn(n) * np.exp(-t * (6.9 / secs)); ir[:int(0.012 * SR)] *= 0.2
        ir = _bp(ir, lo, hi); ir /= np.sqrt(np.sum(ir ** 2))
        out[c] = x[c] + wet * sg.fftconvolve(x[c], ir)[:x.shape[1]]
    return out
def master(song, mix, name, target_rms=0.085, top=None):
    y = song.fold(mix)
    print('  buses', {k: round(float(20 * np.log10(np.sqrt(np.mean(song.fold(v) ** 2)) + 1e-9)), 1) for k, v in song.b.items()})
    if top: y = np.stack([_lp(np.tile(y[c], 3), top, 4)[song.L:2 * song.L] for c in range(2)])      # filtered on a tripled copy → still periodic
    y = y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * target_rms
    y = np.tanh(y * 2.2) / 2.2 * 1.05                                # gentle limiter (memoryless → the loop stays seamless)
    y = y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * target_rms
    pk = np.max(np.abs(y));  y = y * min(1.0, 0.89 / pk)
    pre = int(0.5 * SR); full = np.concatenate([y[:, -pre:], y, y[:, :pre]], axis=1)
    k8 = int(round(8 * 4 * song.spb * SR)); print('  8-bar sections (dB)', [round(float(20 * np.log10(np.sqrt(np.mean(y[:, i:i + k8] ** 2)) + 1e-9)), 1) for i in range(0, song.L - 10, k8)])
    seam = float(np.max(np.abs(y[:, 0] - y[:, -1])))
    wav = OUT + name + '.wav'
    with wave.open(wav, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(full.T, -1, 1) * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-codec:a', 'libmp3lame', '-b:a', '128k', '-ar', '44100', OUT + name + '.mp3'], check=True)
    os.remove(wav)
    info = { 'len': round(song.L / SR, 4), 'bars': song.bars, 'bpm': song.bpm, 'rms_db': round(float(20 * np.log10(np.sqrt(np.mean(y ** 2)))), 1), 'peak': round(float(np.max(np.abs(y))), 3), 'seam': round(seam, 4), 'kb': os.path.getsize(OUT + name + '.mp3') // 1024 }
    print(name, info); return info
def notes(song, bus, fn, bar, items, gain=1.0, pan=0.0, vel=0.8, human=0.004, up=0):
    for (bt, du, m) in items: song.add(bus, fn(m + up, du * song.spb, vel), bar * 4 + bt, gain, pan, human)

# ───────── 1. Modern City Pop — 108 BPM, F major, 48 bars ─────────
def citypop():
    S = Song(108, 48, 3)
    CH = { 'Bbmaj7': (34, [62, 65, 69, 72]), 'A7': (33, [61, 64, 67, 70]), 'Dm9': (38, [60, 64, 65, 69]), 'Cm7': (36, [58, 62, 63, 67]), 'F9': (29, [57, 63, 67, 72]),
           'Gm9': (31, [58, 62, 65, 69]), 'C9': (36, [58, 62, 64, 69]), 'Csus': (36, [58, 62, 65, 67]), 'Fmaj9': (29, [57, 60, 64, 67]), 'Ebmaj7': (39, [55, 58, 62, 65]),
           'Bbm6': (34, [58, 61, 65, 67]), 'Am7': (33, [55, 60, 64, 67]) }
    A = [['Bbmaj7'], ['A7'], ['Dm9'], ['Cm7', 'F9'], ['Bbmaj7'], ['A7'], ['Dm9'], ['Gm9', 'C9']]
    B = [['Gm9'], ['C9'], ['Fmaj9'], ['Dm9'], ['Gm9'], ['C9'], ['Ebmaj7'], ['Csus', 'C9']]
    C = [['Bbmaj7'], ['Bbm6'], ['Am7'], ['Dm9'], ['Gm9'], ['C9'], ['Fmaj9'], ['A7']]
    form = [('A', A, 0), ('A', A, 1), ('B', B, 1), ('A', A, 2), ('B', B, 2), ('C', C, 3)]
    MA = [[(0.5, .5, 77), (1, .75, 81), (2, .5, 79), (2.5, 1.25, 77)], [(0.5, .5, 76), (1, .5, 77), (1.5, 1, 76), (3, .5, 73), (3.5, .5, 76)], [(0, 1.5, 77), (2, .5, 74), (2.5, .5, 77), (3, 1, 81)], [(0.5, .5, 79), (1, .5, 75), (1.5, 1, 74), (3, .75, 72)],
          [(0.5, .5, 74), (1, .5, 77), (1.5, .5, 81), (2, 1.5, 84)], [(0, .5, 82), (0.5, .5, 81), (1, .5, 79), (1.5, 1.5, 76), (3.5, .5, 77)], [(0, 2, 81), (2.5, .5, 79), (3, .5, 77), (3.5, .5, 74)], [(0, 1.5, 74), (2, .5, 72), (2.5, .5, 74), (3, 1, 76)]]
    MB = [[(0, .75, 74), (1, .5, 77), (1.5, .5, 79), (2, 1.5, 82)], [(0, .5, 81), (0.5, .5, 79), (1, 1, 76), (2.5, .5, 74), (3, .5, 76), (3.5, .5, 79)], [(0, 1.5, 81), (2, .5, 79), (2.5, 1.5, 76)], [(0.5, .5, 77), (1, .5, 76), (1.5, .5, 74), (2, 2, 72)],
          [(0, .75, 74), (1, .5, 77), (1.5, .5, 79), (2, 1, 82), (3, .5, 84), (3.5, .5, 82)], [(0, 1, 81), (1.5, .5, 79), (2, .5, 76), (2.5, 1.5, 79)], [(0, .5, 79), (0.5, .5, 82), (1, 1.5, 86), (3, .5, 84), (3.5, .5, 82)], [(0, 2, 79), (2.5, .5, 76), (3, 1, 77)]]
    MC = [[(0, 2.5, 81), (3, 1, 77)], [(0, 2.5, 80), (3, 1, 77)], [(0, 1.5, 79), (2, 1, 76), (3, 1, 72)], [(0, 3, 77)], [(1, .5, 74), (1.5, .5, 77), (2, 1, 81), (3, 1, 82)], [(0, 1.5, 81), (2, .5, 79), (2.5, 1.5, 76)], [(0, 3, 79), (3.5, .5, 81)], [(0, 1, 82), (1, 1, 81), (2, 2, 85)]]
    seq = [(sec, lvl, i, chs) for (sec, prog, lvl) in form for i, chs in enumerate(prog)]
    roots = [CH[c][0] for (_, _, _, chs) in seq for c in chs]; ri = 0
    for bar, (sec, lvl, i, chs) in enumerate(seq):
        if True:
            fill = i == 7; half = 4.0 / len(chs)
            for ci, c in enumerate(chs):
                root, v = CH[c]; b0 = bar * 4 + ci * half; nroot = roots[(ri + 1) % len(roots)]; ri += 1
                # e-piano comping (syncopated)
                hits = [(0, 1.2), (1.5, .45), (2.5, .9), (3.5, .45)] if len(chs) == 1 else [(0, 1.1), (1.5, .4)]
                if sec == 'C' and i < 4: hits = [(0, 3.4)]
                for (bt, du) in hits:
                    for k, m in enumerate(v): S.add('ep', epiano(m, du * S.spb, 0.62 if bt else 0.8), b0 + bt + k * 0.004, 0.2, -0.3, 0.004)
                S.add('pad', pad(v[1:], half * S.spb), b0, 0.5 if lvl else 0.3, 0.1)
                # bass
                if sec == 'C' and i < 4: pat = [(0, 2.6, 0), (3, .8, 12 if i % 2 else 7)]
                elif len(chs) == 1: pat = [(0, .7, 0), (0.75, .22, 12), (1.5, .45, 0), (2, .45, 7), (2.75, .22, 0), (3, .45, 12), (3.5, .45, None)]
                else: pat = [(0, .7, 0), (0.75, .22, 12), (1.5, .45, None)]
                for (bt, du, iv) in pat:
                    m = root + iv if iv is not None else (nroot - 1 if nroot > root else nroot + 1)
                    S.add('bass', bass_e(m, du * S.spb, 0.9 if bt == 0 else 0.7), b0 + bt, 0.34, 0, 0.003)
                # muted guitar 16ths (from the 2nd section on)
                if lvl >= 1 and not (sec == 'C' and i < 4):
                    for st in range(int(half * 4)):
                        if '1011011010110110'[st % 16] == '1':
                            m = v[(st * 3) % 3 + 1] + 12
                            S.add('gtr', pluck(m, 0.07, 0.75), b0 + st * 0.25, 0.4 if st % 4 else 0.52, 0.45, 0.003)
            # drums
            b0 = bar * 4; light = sec == 'C' and i < 4
            for bt in ([0, 2.5] if light else [0, 1.75, 2, 2.75] if (i % 2) else [0, 2, 2.75]): S.add('kick', kick(), b0 + bt, 0.75)
            if not light:
                for bt in (1, 3): S.add('snare', snare(), b0 + bt, 0.66, 0.05); (lvl >= 2 and S.add('snare', clap(), b0 + bt, 0.45, -0.1))
            for st in range(16):
                if light and st % 2: continue
                op = st == 14 and not fill
                S.add('hat', hat(op), b0 + st * 0.25 + (0.012 if st % 2 else 0), (0.3 if st % 4 == 2 else 0.19 if st % 2 == 0 else 0.11) * (1.3 if op else 1), 0.25, 0.002)
            if fill and not light:
                for k, bt in enumerate([3, 3.25, 3.5, 3.75]): S.add('snare', tom(50 - k * 3) if k < 3 else snare(), b0 + bt, 0.4, -0.3 + k * 0.2)
            # melody
            mel = None
            if sec == 'A' and lvl == 1: mel = (MA[i], lead, 0.26, 0)
            elif sec == 'B': mel = (MB[i], lead, 0.26, 0)
            elif sec == 'A' and lvl == 2: mel = (MA[i], epiano, 0.26, -12)
            elif sec == 'C': mel = (MC[i], lead, 0.17, 0)
            if mel:
                notes(S, 'lead', mel[1], bar, mel[0], mel[2], 0.12 if mel[1] is lead else -0.15, 0.8, 0.006, mel[3])
                if sec == 'B' and lvl == 2: notes(S, 'lead', glock, bar, [x for x in MB[i] if x[1] >= 1], 0.07, -0.35, 0.6, 0.004, 12)
    # sidechain: pad and bass breathe with the kick
    env = np.ones(S.bus('kick').shape[1]); kk = np.abs(S.bus('kick')[0]); kk = sg.lfilter([1], [1, -0.9992], kk); env = 1 - 0.35 * np.clip(kk / (kk.max() + 1e-9) * 3, 0, 1)
    mix = S.bus('kick') * 1.0 + S.bus('bass') * env * 0.95 + reverb(S.bus('snare'), 0.9, 0.22, 1) + S.bus('hat') * 0.9
    mix = mix + reverb(S.bus('ep'), 1.4, 0.3, 2) * 1.0 + reverb(np.stack([_lp(c, 1500) for c in S.bus('pad')]) * env, 2.0, 0.45, 3) * 0.4
    mix = mix + reverb(np.stack([_hp(c, 500) for c in S.bus('gtr')]), 0.7, 0.15, 4) + reverb(S.bus('lead'), 1.6, 0.4, 5)
    return master(S, mix, 'citypop', 0.09)

# ───────── 2. Cozy Lo-fi — 78 BPM, E-flat major, 32 bars ─────────
def lofi():
    S = Song(78, 32, 5)
    CH = { 'Abmaj9': (32, [55, 58, 60, 63]), 'G7': (31, [53, 59, 63, 67]), 'Cm9': (36, [58, 62, 63, 67]), 'Bbm7': (34, [56, 61, 65, 68]), 'Eb9': (39, [55, 61, 65, 67]), 'Gm7': (31, [53, 58, 62, 65]),
           'Fm9': (29, [56, 60, 63, 67]), 'Bbsus': (34, [56, 60, 63, 67]), 'Bb7': (34, [56, 62, 65, 67]), 'Ebmaj9': (27, [55, 58, 62, 65]), 'C7': (36, [52, 58, 61, 64]) }
    A = [['Abmaj9'], ['G7'], ['Cm9'], ['Bbm7', 'Eb9'], ['Abmaj9'], ['Gm7'], ['Fm9'], ['Bbsus', 'Bb7']]
    B = [['Fm9'], ['Bbsus'], ['Ebmaj9'], ['Cm9'], ['Fm9'], ['Bb7'], ['Gm7', 'C7'], ['Fm9', 'Bb7']]
    form = [(A, 0), (A, 1), (B, 2), (A, 3)]
    MA = [[(1, .75, 79), (2, .5, 77), (2.5, 1.5, 75)], [(1.5, .5, 74), (2, .5, 75), (2.5, 1.5, 77)], [(0.5, .5, 79), (1, 1, 82), (2.5, .5, 79), (3, 1, 77)], [(0.5, 1, 75), (2, .5, 73), (2.5, 1.5, 70)],
          [(1, .5, 72), (1.5, .5, 75), (2, 2, 79)], [(0.5, .5, 77), (1, .5, 74), (1.5, 1.5, 70), (3.5, .5, 72)], [(0, 1.5, 75), (2, .5, 72), (2.5, 1.5, 68)], [(1, .5, 67), (1.5, .5, 70), (2, 2, 74)]]
    MB = [[(0.5, .5, 72), (1, .5, 75), (1.5, 2, 79)], [(0, .5, 77), (0.5, 1, 75), (2, .5, 72), (2.5, 1.5, 70)], [(0.5, .5, 74), (1, .5, 77), (1.5, 2, 82)], [(0, 1, 79), (1.5, .5, 77), (2, 2, 75)],
          [(0.5, .5, 72), (1, .5, 75), (1.5, 1, 79), (3, 1, 84)], [(0, 1.5, 82), (2, .5, 80), (2.5, 1.5, 77)], [(0, 1, 74), (1, 1, 77), (2, 1, 76), (3, 1, 73)], [(0, 2, 75), (2.5, .5, 72), (3, 1, 74)]]
    sw = 0.085                                                       # swing: off-beat 16ths arrive late
    bar = 0
    for (prog, lvl) in form:
        for i, chs in enumerate(prog):
            half = 4.0 / len(chs)
            for ci, c in enumerate(chs):
                root, v = CH[c]; b0 = bar * 4 + ci * half
                for (bt, du, vv) in ([(0, 2.6, 0.7), (2.5 + sw, 1.3, 0.5)] if len(chs) == 1 else [(0, 1.8, 0.7)]):
                    for k, m in enumerate(v): S.add('pno', piano_soft(m, du * S.spb, vv - 0.06 * k), b0 + bt + k * 0.035 + 0.02, 0.3, -0.12 + 0.08 * k, 0.012)
                S.add('bass', bass_up(root + 12 if root < 30 else root, (half - 0.4) * S.spb, 0.8), b0 + 0.02, 0.6)
                if len(chs) == 1: S.add('bass', bass_up((root + 12 if root < 30 else root) + (7 if i % 2 else 12), 0.7 * S.spb, 0.6), b0 + 3 + (sw if i % 4 == 3 else 0), 0.45)
            b0 = bar * 4
            if lvl >= 1 or i >= 4:
                for bt in ([0, 1.5 + sw, 2.5] if i % 2 == 0 else [0, 2.25 + sw, 2.5]): S.add('kick', kick(0.8), b0 + bt + 0.01, 0.95)
                for bt in (1, 3): S.add('snare', snare(1.0), b0 + bt + 0.028, 0.75, 0.08); S.add('snare', rim(), b0 + bt + 0.028, 0.34, -0.15)
                for st in range(8):
                    S.add('hat', hat(False, 0.7), b0 + st * 0.5 + (0.01 if st % 2 else 0), 0.42 if st % 2 else 0.26, 0.3, 0.006)
                    if st in (1, 5) and lvl >= 2: S.add('hat', hat(False, 0.9), b0 + st * 0.5 + 0.25 + sw, 0.16, 0.3, 0.006)
            mel = MA[i] if prog is A and lvl in (1, 3) else MB[i] if prog is B else None
            if mel:
                notes(S, 'mel', piano_soft, bar, [(bt + 0.03, du, m) for (bt, du, m) in mel], 0.42, 0.18, 0.75, 0.014, 0 if lvl != 3 else 0)
                if lvl == 3: notes(S, 'bell', glock, bar, [x for x in mel if x[1] >= 1], 0.14, -0.3, 0.5, 0.01, 12)
            bar += 1
    # tape wow on the keys (periodic over the loop), vinyl crackle, soft noise floor
    def wow(x, cycles, depth):
        n = x.shape[1]; t = np.arange(n); w = t + depth * SR * np.sin(2 * np.pi * cycles * t / S.L)
        return np.stack([np.interp(w, t, c) for c in x])
    keys = wow(S.bus('pno') + S.bus('mel') * 1.0, 37, 0.0011)
    n = S.L + SR * 8; rs = np.random.RandomState(9)
    cr = np.zeros(n); idx = rs.randint(0, n, int(n / SR * 9)); cr[idx] = rs.uniform(-1, 1, len(idx)) * rs.uniform(0.2, 1, len(idx)) ** 3
    cr = _bp(cr, 1200, 7000) * 0.5 + _bp(rs.randn(n), 300, 5000) * 0.006
    mix = S.bus('kick') * 1.0 + S.bus('bass') * 0.95 + reverb(S.bus('snare'), 0.8, 0.25, 6) * 0.9 + S.bus('hat') * 0.8
    mix = mix + reverb(np.stack([_lp(c, 3200) for c in keys]), 1.8, 0.35, 7) * 1.25 + reverb(S.bus('bell') if 'bell' in S.b else np.zeros((2, n)), 2.0, 0.5, 8)
    mix = mix + np.stack([cr, np.roll(cr, 977)]) * 0.5
    return master(S, mix, 'lofi', 0.085, top=7500)

# ───────── 3. Playful Adventure — 104 BPM, C major, 40 bars ─────────
def adventure():
    S = Song(104, 40, 7)
    CH = { 'C': (36, [60, 64, 67]), 'Am': (33, [57, 60, 64]), 'F': (29, [57, 60, 65]), 'G': (31, [55, 59, 62]), 'Em': (28, [55, 59, 64]), 'G/B': (35, [55, 59, 62]), 'Dm': (38, [57, 62, 65]), 'Gsus': (31, [55, 60, 62]) }
    A = ['C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G']
    B = ['F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'Gsus']
    C = ['Am', 'F', 'C', 'G/B', 'Am', 'F', 'Dm', 'G']
    form = [('A', A, 0), ('A', A, 1), ('B', B, 2), ('C', C, 3), ('A', A, 4)]
    MA = [[(0, .5, 76), (0.5, .5, 79), (1, 1, 84), (2, .5, 83), (2.5, .5, 79), (3, 1, 81)], [(0, .5, 79), (0.5, .5, 76), (1, 1, 72), (2.5, .5, 74), (3, .5, 76), (3.5, .5, 79)], [(0, 1, 81), (1, .5, 84), (1.5, .5, 81), (2, 1, 77), (3, .5, 79), (3.5, .5, 81)], [(0, 1.5, 79), (2, .5, 74), (2.5, .5, 77), (3, 1, 74)],
          [(0, .5, 76), (0.5, .5, 79), (1, 1, 84), (2, .5, 86), (2.5, .5, 84), (3, 1, 88)], [(0, .5, 84), (0.5, .5, 81), (1, 1, 76), (2.5, .5, 79), (3, .5, 81), (3.5, .5, 84)], [(0, .75, 81), (1, .5, 77), (1.5, .5, 81), (2, 1.5, 84), (3.5, .5, 81)], [(0, 1, 79), (1, .5, 83), (1.5, .5, 86), (2, 2, 86)]]
    MB = [[(0, 1, 77), (1, .5, 81), (1.5, .5, 84), (2, 1.5, 81), (3.5, .5, 79)], [(0, 1, 79), (1, .5, 83), (1.5, .5, 86), (2, 2, 83)], [(0, .5, 76), (0.5, .5, 79), (1, .5, 83), (1.5, .5, 79), (2, 1, 76), (3, 1, 71)], [(0, 1.5, 72), (2, .5, 76), (2.5, .5, 81), (3, 1, 84)],
          [(0, .5, 84), (0.5, .5, 81), (1, .5, 77), (1.5, .5, 81), (2, 1, 84), (3, .5, 86), (3.5, .5, 84)], [(0, 1, 83), (1, 1, 79), (2, .5, 74), (2.5, .5, 79), (3, 1, 83)], [(0, 2, 84), (2, .5, 79), (2.5, .5, 76), (3, 1, 72)], [(0, 1, 74), (1, .5, 79), (1.5, .5, 84), (2, 2, 86)]]
    MC = [[(0, 2, 76), (2, 1, 72), (3, 1, 74)], [(0, 3, 69), (3, 1, 72)], [(0, 2, 76), (2, 1, 79), (3, 1, 76)], [(0, 3, 74), (3, 1, 71)], [(0, 1, 72), (1, 1, 76), (2, 2, 81)], [(0, 1, 79), (1, 1, 77), (2, 2, 72)], [(0, 1, 74), (1, 1, 77), (2, 1, 81), (3, 1, 86)], [(0, 3, 83), (3, 1, 79)]]
    OST = [0, 2, 1, 2, 3, 2, 1, 2]                                   # marimba figure over chord tones (3 = octave)
    bar = 0
    for (sec, prog, lvl) in form:
        for i, c in enumerate(prog):
            root, v = CH[c]; b0 = bar * 4; tones = v + [v[0] + 12]; quiet = sec == 'C'
            # marimba ostinato (8ths; the C section thins it to quarter notes an octave lower)
            for st in range(8):
                if quiet and st % 2: continue
                k = OST[(st + (i % 2) * 2) % 8] if not quiet else [0, 1, 2, 1][st // 2]
                S.add('mar', marimba(tones[k] + (0 if quiet else 12), 0.4, 0.9 if st % 4 == 0 else 0.6), b0 + st * 0.5, 0.36 if st % 2 == 0 else 0.27, -0.35 + 0.1 * (st % 3), 0.005)
            # pizzicato strings: bass on 1 and 3, chord answers
            for bt, iv in ((0, 0), (2, 7 if c != 'G/B' else 5)): S.add('bass', bass_up(root + iv + (12 if root + iv < 31 else 0), 0.5 * S.spb, 0.85), b0 + bt, 0.4)
            if not quiet or i >= 4:
                for bt in ((1, 3) if lvl < 2 else (1, 1.5, 3, 3.5)):
                    for k, m in enumerate(v): S.add('pizz', pluck(m + 12, 0.22, 0.35), b0 + bt + k * 0.006, 0.52, 0.25 - 0.2 * k, 0.004)
            # ukulele strum in the fuller sections
            if lvl in (2, 4):
                for bt, dn in ((0, 1), (1, 1), (1.5, 0), (2.5, 0), (3, 1), (3.5, 0)):
                    seq = (v + [v[0] + 12]) if dn else (v + [v[0] + 12])[::-1]
                    for k, m in enumerate(seq): S.add('uke', pluck(m + 12, 0.5 if dn else 0.25, 0.6), b0 + bt + k * 0.012, 0.28 if dn else 0.18, 0.4, 0.004)
            # percussion
            for st in range(8): S.add('perc', shaker(), b0 + st * 0.5, (0.32 if st % 2 else 0.18) * (0.6 if quiet else 1), 0.5, 0.004)
            if not quiet:
                for bt in ((0, 2.5) if lvl == 0 else (0, 1.75, 2.5) if i % 2 else (0, 2, 2.75)): S.add('kick', kick(0.5), b0 + bt, 0.6)
                for bt, hi in ((0.75, 1), (1.5, 0), (2.75, 1), (3.5, 1)) if i % 2 == 0 else ((0.5, 0), (1.5, 1), (3, 0), (3.5, 1)): S.add('perc', wood(bool(hi)), b0 + bt, 0.2, -0.5, 0.003)
                if lvl >= 1:
                    for bt in (1, 3): S.add('snare', clap() if lvl >= 2 else rim(), b0 + bt, 0.6 if lvl >= 2 else 0.5, 0.1)
                if lvl in (2, 4):
                    for st in (2, 6, 10, 14): S.add('perc', tamb(), b0 + st * 0.25, 0.12, -0.2, 0.003)
            else:
                S.add('kick', kick(0.7), b0, 0.5)
                if i == 7:
                    for k in range(8): S.add('snare', tom(45 + k), b0 + 2 + k * 0.25, 0.16 + 0.03 * k, -0.4 + 0.1 * k)
            if i == 7 and not quiet:                                  # a little run into the next section
                for k, m in enumerate([67, 71, 74, 79, 83, 86]): S.add('mar', marimba(m, 0.3, 0.8), b0 + 3 + k * (1 / 6.0), 0.2, -0.2 + 0.08 * k)
            # melody
            if sec == 'A' and lvl >= 1: notes(S, 'bell', glock, bar, MA[i], 0.26, 0.1, 0.8, 0.005)
            if sec == 'A' and lvl == 4: notes(S, 'lead', whistle, bar, [x for x in MA[i] if x[1] >= 1], 0.12, -0.2, 0.7, 0.008, -12)
            if sec == 'B': notes(S, 'bell', glock, bar, MB[i], 0.25, 0.1, 0.8, 0.005); notes(S, 'lead', whistle, bar, [(bt, max(du, 1), m) for (bt, du, m) in MB[i] if bt in (0, 2)], 0.11, -0.25, 0.7, 0.008, -12)
            if sec == 'C': notes(S, 'lead', whistle, bar, MC[i], 0.2, 0.0, 0.8, 0.01); S.add('pad', pad([m + 12 for m in v], 4 * S.spb), b0, 0.3, 0)
            bar += 1
    z = np.zeros((2, S.L + SR * 8))
    mix = S.bus('kick') * 0.9 + S.bus('bass') * 0.9 + reverb(S.b.get('snare', z), 0.9, 0.3, 11) + reverb(np.stack([_hp(c, 1500) for c in S.bus('perc')]), 0.6, 0.15, 12)
    mix = mix + reverb(S.bus('mar'), 1.2, 0.3, 13) * 1.05 + reverb(S.bus('pizz'), 1.3, 0.35, 14) + reverb(np.stack([_hp(c, 250) for c in S.b.get('uke', z)]), 1.0, 0.25, 15)
    mix = mix + reverb(S.bus('bell'), 2.0, 0.45, 16) + reverb(S.b.get('lead', z), 1.8, 0.45, 17) + reverb(np.stack([_lp(c, 1800) for c in S.b.get('pad', z)]), 2.2, 0.5, 18) * 0.5
    return master(S, mix, 'adventure', 0.085)

if __name__ == '__main__':
    todo = sys.argv[1:] or ['citypop', 'lofi', 'adventure']
    meta = json.load(open(OUT + 'meta.json')) if os.path.exists(OUT + 'meta.json') else {}
    for t in todo: meta[t] = { 'citypop': citypop, 'lofi': lofi, 'adventure': adventure }[t]()
    json.dump(meta, open(OUT + 'meta.json', 'w'), indent=1)
