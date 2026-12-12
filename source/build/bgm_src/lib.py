import numpy as np, wave, subprocess
from scipy.signal import lfilter, butter
SR = 44100
rng = np.random.default_rng(11)
def midi(n): return 440 * 2 ** ((n - 69) / 12)
class Mix:
    def __init__(s, secs): s.L = secs; s.N = int(secs * SR); s.buf = np.zeros(s.N + SR * 4)
    def add(s, sig, t, gain=1.0):
        a = int(round(t * SR)); s.buf[a:a + len(sig)] += gain * sig
    def finish(s, path, target_rms=0.089):
        body = s.buf[:s.N].copy(); body[:len(s.buf) - s.N] += s.buf[s.N:]
        body = body / (np.max(np.abs(body)) + 1e-9)
        body = np.tanh(body * 1.2) / np.tanh(1.2)
        body *= target_rms / np.sqrt(np.mean(body ** 2))
        pad = int(0.5 * SR); out = np.concatenate([body[-pad:], body, body[:pad]])
        pcm = (np.clip(out, -1, 1) * 32767).astype(np.int16)
        with wave.open('/tmp/bgm_tmp.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/bgm_tmp.wav', '-b:a', '96k', path], check=True)
        print(path, 'peak', round(float(np.max(np.abs(out))), 3), 'len', s.L)
def env(n, a=0.005, d=0.3, s=0.0, r=0.05, dur=None):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * (s + (1 - s) * np.exp(-t / d))
    if dur is not None: e *= 1 - np.clip((t - dur) / r, 0, 1)
    return e
def lp(x, fc, order=2): b, a = butter(order, fc / (SR / 2)); return lfilter(b, a, x)
def hp(x, fc, order=2): b, a = butter(order, fc / (SR / 2), 'high'); return lfilter(b, a, x)
def bp(x, lo, hi, order=2): b, a = butter(order, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)
def saw(f, n, detune=0.0):
    t = np.arange(n) / SR; ph = (f * (1 + detune)) * t; return 2 * (ph - np.floor(ph + 0.5))
def ks(f, dur, bright=0.5, decay=0.996):
    """Karplus-Strong pluck"""
    n = int(dur * SR); P = max(2, int(round(SR / f)))
    x = np.zeros(n); burst = rng.uniform(-1, 1, P); burst = lp(burst, 1500 + 6000 * bright, 1); x[:P] = burst
    a = np.zeros(P + 2); a[0] = 1; a[P] = -decay * 0.5; a[P + 1] = -decay * 0.5
    return lfilter([1], a, x)
def bend(sig, curve):
    """curve: per-sample pitch ratio; resample by integrating phase"""
    pos = np.cumsum(curve); pos = pos[pos < len(sig) - 1]
    return np.interp(pos, np.arange(len(sig)), sig)
