"""Original club loop (dark electro-funk, 117 BPM, E minor). Pure numpy/scipy synthesis → club-loop.ogg / Club_Music.mp3.
Usage: python3 make_club_loop.py OUT_DIR   (writes club_loop.wav then encodes with ffmpeg)"""
import sys, json, subprocess, numpy as np
from scipy import signal
SR = 48000; BPM = 117.0; BARS = 16
BEAT = 60.0 / BPM; STEP = BEAT / 4; BAR = BEAT * 4
N = int(round(BARS * BAR * SR)); TAIL = int(2.5 * SR)
rng = np.random.default_rng(7)
L = np.zeros(N + TAIL); R = np.zeros(N + TAIL)
def hz(semi_from_e1): return 41.2034 * 2 ** (semi_from_e1 / 12)
def add(buf, x, t, gain=1.0):
    i = int(round(t * SR)); j = min(len(buf), i + len(x))
    if i < len(buf): buf[i:j] += x[:j - i] * gain
def stereo(x, t, g=1.0, pan=0.0):
    a = np.sqrt(0.5 * (1 - pan)); b = np.sqrt(0.5 * (1 + pan)); add(L, x, t, g * a); add(R, x, t, g * b)
def lp(x, f, order=2): return signal.sosfilt(signal.butter(order, min(f, SR * .45), 'low', fs=SR, output='sos'), x)
def hp(x, f, order=2): return signal.sosfilt(signal.butter(order, f, 'high', fs=SR, output='sos'), x)
def bp(x, f1, f2, order=2): return signal.sosfilt(signal.butter(order, [f1, f2], 'band', fs=SR, output='sos'), x)
def env(n, a, d, curve=5.0):
    t = np.arange(n) / SR; e = np.exp(-t * curve / max(d, 1e-3)); k = int(a * SR)
    if k > 0: e[:k] *= np.linspace(0, 1, k)
    return e
def saw(f, n, ph=0.0, over=2):
    f = np.repeat(f, over) if np.ndim(f) else np.full(n * over, f)
    p = (np.cumsum(f) / (SR * over) + ph) % 1.0
    return signal.resample_poly(2 * p - 1, 1, over)[:n]
def square(f, n, pw=.5, over=2):
    f = np.repeat(f, over) if np.ndim(f) else np.full(n * over, f)
    p = (np.cumsum(f) / (SR * over)) % 1.0
    return signal.resample_poly(np.where(p < pw, 1.0, -1.0), 1, over)[:n]

# ── drums ──
def kick():
    n = int(.42 * SR); t = np.arange(n) / SR
    f = 46 + 130 * np.exp(-t * 38); ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t * 7.5)
    click = hp(rng.standard_normal(n), 2500) * np.exp(-t * 380) * .35
    return np.tanh((body * 1.15 + click) * 1.4) * .95
def clap():
    n = int(.34 * SR); out = np.zeros(n)
    for k, d in enumerate((0, .011, .023)):
        i = int(d * SR); m = n - i
        out[i:] += bp(rng.standard_normal(m), 900, 3800) * env(m, .001, .03 if k < 2 else .16, 6) * (.7 if k < 2 else 1.0)
    return out * .8
def snare():
    n = int(.28 * SR); t = np.arange(n) / SR
    return (bp(rng.standard_normal(n), 1500, 7000) * np.exp(-t * 22) + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * .5) * .7
def hat(open_=False):
    n = int((.30 if open_ else .06) * SR)
    x = hp(rng.standard_normal(n), 7200, 3) * env(n, .0005, .22 if open_ else .035, 6)
    return x * (.5 if open_ else .38)

# ── bass (gritty saw + sub, filter envelope) ──
def bass(semi, dur):
    n = int((dur + .05) * SR); f = hz(semi)
    x = saw(f, n) * .9 + square(f, n, .5) * .5
    e = np.exp(-np.arange(n) / SR * 9)
    y = lp(x, 260) * (1 - e) + lp(x, 2400, 2) * e
    y = np.tanh(y * 2.6) * .55 + np.sin(2 * np.pi * f * np.arange(n) / SR) * .55
    g = env(n, .003, dur, 4) if False else np.minimum(1, np.minimum(np.arange(n) / (.004 * SR), (n - np.arange(n)) / (.03 * SR)))
    return y * g
BASS_A = [(0, 0, 2), (3, 0, 1), (6, 12, 1), (8, 0, 2), (10, 3, 1), (12, 5, 2), (14, 3, 1)]
BASS_B = [(0, 0, 2), (3, 0, 1), (6, 7, 1), (8, 0, 2), (10, 10, 1), (12, 7, 2), (14, 5, 1), (15, 3, 1)]

# ── synth stab (detuned saw chord, Em9) ──
def stab(dur=.2, chord=(24, 27, 31, 34)):
    n = int((dur + .25) * SR); yL = np.zeros(n); yR = np.zeros(n)
    for k, s in enumerate(chord):
        for d, side in ((-9, 0), (9, 1)):
            f = hz(s) * 2 ** (d / 1200); x = saw(f, n, ph=rng.random())
            (yR if side else yL).__iadd__(x * (.5 + .1 * (k % 2)))
    e = np.exp(-np.arange(n) / SR * 11)
    cut = 600 + 3400 * e
    outs = []
    for y in (yL, yR):
        a = lp(y, 900) * (1 - e) + lp(y, 4200) * e
        outs.append(a * env(n, .002, dur, 6))
    return outs[0] * .22, outs[1] * .22
STAB_A = [2, 7, 10, 14]; STAB_B = [2, 7, 11, 14]

# ── lead hook ──
def lead(semi, dur):
    n = int((dur + .1) * SR); t = np.arange(n) / SR; f = hz(semi) * (1 + .003 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t * 4))
    x = saw(f, n) + saw(f * 1.006, n) * .8 + square(f * .5, n, .5) * .4
    y = lp(x, 2600) * env(n, .006, dur * 1.2, 4)
    return y * .22
LEAD_A = [(0, 43, 2), (3, 43, 1), (4, 46, 2), (7, 43, 1), (8, 41, 2), (11, 39, 1), (12, 41, 4)]
LEAD_B = [(0, 39, 2), (3, 39, 1), (4, 43, 2), (7, 41, 1), (8, 39, 2), (10, 36, 2), (12, 39, 2), (14, 41, 1), (15, 43, 1)]

K = kick(); C = clap(); S = snare(); H = hat(); HO = hat(True)
duck = np.ones(N + TAIL)           # kick sidechain, applied to bass/stab/lead
dk = 1 - .72 * np.exp(-np.arange(int(BEAT * SR)) / SR * 9)
for b in range(BARS * 4):
    i = int(round(b * BEAT * SR)); j = min(len(duck), i + len(dk)); duck[i:j] = np.minimum(duck[i:j], dk[:j - i])
mixB = np.zeros(N + TAIL); sL = np.zeros(N + TAIL); sR = np.zeros(N + TAIL); ldL = np.zeros(N + TAIL); ldR = np.zeros(N + TAIL)

def section(b):   # bar index → active layers
    return dict(kick=True, hat=True, bass=True,
                clap=b >= 4, stab=b >= 4, hat16=b >= 4, lead=b >= 8 and b < 15, fill=b == 15, nokick=False)
for b in range(BARS):
    sec = section(b); t0 = b * BAR; A = (b % 2 == 0)
    for beat in range(4):
        t = t0 + beat * BEAT
        if sec['fill'] and beat == 3: continue
        stereo(K, t, .8)
        if sec['clap'] and beat in (1, 3) and not (sec['fill'] and beat == 3): stereo(C, t, .7)
    for s in range(16):
        t = t0 + s * STEP
        if s % 4 == 2: stereo(HO, t, .8, pan=.12)
        elif sec['hat16'] and s % 2 == 1: stereo(H, t, .55 * (1 if s % 4 == 3 else .7), pan=-.15)
        elif s % 4 == 0 and sec['hat16'] and rng.random() < .0: pass
    for (s, semi, ln) in (BASS_A if A else BASS_B):
        x = bass(semi, ln * STEP * .92); add(mixB, x, t0 + s * STEP, .9)
    if sec['stab']:
        for s in (STAB_A if A else STAB_B):
            l, r = stab(); add(sL, l, t0 + s * STEP); add(sR, r, t0 + s * STEP)
    if sec['lead']:
        for (s, semi, ln) in (LEAD_A if A else LEAD_B):
            y = lead(semi, ln * STEP * .95); add(ldL, y, t0 + s * STEP); add(ldR, y, t0 + s * STEP + .0004)
    if sec['fill']:
        for k in range(8):                       # snare roll over the last beat, building
            t = t0 + 3 * BEAT + k * (BEAT / 8); stereo(S, t, .35 + .08 * k)
        n = int(BEAT * 3 * SR); r = bp(rng.standard_normal(n), 400, 9000) * np.linspace(0, 1, n) ** 2 * .3
        stereo(r, t0 + BEAT, 1.0)               # riser

# ping-pong echo on the lead (dotted 8th)
def echo(x, delay, fb, n=4, flip=False):
    out = np.zeros_like(x); d = int(delay * SR)
    for k in range(1, n + 1):
        out[d * k:] += x[:len(x) - d * k] * (fb ** k)
    return out
dly = BEAT * .75
leadL = ldL + echo(ldR, dly, .45); leadR = ldR + echo(ldL, dly, .45)
sL *= duck; sR *= duck; leadL *= duck; leadR *= duck; mixB *= duck
L += mixB * .62 + sL * 1.35 + leadL * 1.25; R += mixB * .62 + sR * 1.35 + leadR * 1.25

# light room reverb (noise tail) on the whole mix for glue
ir = rng.standard_normal(int(.45 * SR)) * np.exp(-np.arange(int(.45 * SR)) / SR * 7); ir = lp(ir, 5000)
wetL = signal.fftconvolve(hp(L, 300), ir)[:N + TAIL] * .02; wetR = signal.fftconvolve(hp(R, 300), ir[::-1])[:N + TAIL] * .02
L += wetL; R += wetR

# wrap tail onto start → seamless loop
L[:TAIL] += L[N:N + TAIL]; R[:TAIL] += R[N:N + TAIL]; L = L[:N]; R = R[:N]
out = np.stack([L, R], 1)
out = hp(out.T, 28, 2).T                      # remove sub rumble
out *= 1.6 * .95 / np.max(np.abs(out)) * 0.9
knee = .72                                     # transparent soft clip: linear below the knee, rounded above
a = np.abs(out); over = a > knee
out = np.where(over, np.sign(out) * (knee + (1 - knee) * np.tanh((a - knee) / (1 - knee))), out)
out *= .93 / np.max(np.abs(out))
if __name__ == '__main__':
    d = sys.argv[1] if len(sys.argv) > 1 else '.'
    import wave
    w = wave.open(d + '/club_loop.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((out * 32767).astype('<i2').tobytes()); w.close()
    print(json.dumps({'samples': N, 'seconds': N / SR, 'bpm': BPM}))
