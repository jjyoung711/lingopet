"""게임 전용 BGM(윷놀이·오목·고스톱·링고카드·한글 우박)에 함께 쓰는 악기들 — lib.py(Mix·env·필터·ks) 위에 얹음. 모두 직접 합성한 소리(샘플 없음)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
TAU = 2 * np.pi
def T(n): return np.arange(n) / SR
def seq(M, inst, notes, t0, unit, gain=1.0, gate=0.95, **kw):
    """notes: [(midi 또는 None, 길이(unit 배수)), …] 를 t0부터 차례로"""
    t = t0
    for k, ln in notes:
        if k is not None: inst(M, k, t, ln * unit * gate, gain, **kw)
        t += ln * unit
    return t
# ── 타악 ──
def kick(M, t, g=1.0, f0=48, drop=110, dec=.13):
    n = int(.4 * SR); tt = T(n); f = f0 + drop * np.exp(-tt / .032); x = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-tt / dec)
    x += hp(rng.standard_normal(n), 2500) * np.exp(-tt / .004) * .12; M.add(x, t, .9 * g)
def snare(M, t, g=1.0, tone=190, dec=.075):
    n = int(.3 * SR); tt = T(n); x = bp(rng.standard_normal(n), 220, 7500) * np.exp(-tt / dec) * .7 + np.sin(TAU * tone * tt) * np.exp(-tt / .045) * .45; M.add(x, t, .5 * g)
def rim(M, t, g=1.0):
    n = int(.08 * SR); tt = T(n); x = (np.sin(TAU * 820 * tt) + .6 * np.sin(TAU * 1730 * tt)) * np.exp(-tt / .012) + bp(rng.standard_normal(n), 1500, 5000) * np.exp(-tt / .006) * .5; M.add(x, t, .3 * g)
def hat(M, t, g=1.0, open_=False):
    n = int((.28 if open_ else .06) * SR); tt = T(n); x = hp(rng.standard_normal(n), 7200) * np.exp(-tt / (.085 if open_ else .016)); M.add(x, t, .16 * g)
def clap(M, t, g=1.0):
    n = int(.22 * SR); tt = T(n); e = sum(np.exp(-np.clip(tt - d, 0, None) / .012) * (tt >= d) for d in (0, .011, .023)) + np.exp(-tt / .07) * .5
    M.add(bp(rng.standard_normal(n), 900, 3600) * e, t, .22 * g)
def shaker(M, t, g=1.0):
    n = int(.07 * SR); tt = T(n); x = hp(rng.standard_normal(n), 5200) * np.clip(tt / .012, 0, 1) * np.exp(-tt / .022); M.add(x, t, .09 * g)
def wood(M, t, g=1.0, f=1150):
    n = int(.1 * SR); tt = T(n); x = (np.sin(TAU * f * tt) + .45 * np.sin(TAU * f * 2.71 * tt)) * np.exp(-tt / .022); M.add(x, t, .22 * g)
# ── 국악 타악: 장구(쿵·덕), 북, 꽹과리, 징 ──
def kung(M, t, g=1.0):
    n = int(.5 * SR); tt = T(n); f = 78 + 46 * np.exp(-tt / .03); x = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-tt / .2) + lp(rng.standard_normal(n), 320) * np.exp(-tt / .03) * .5; M.add(x, t, .8 * g)
def deok(M, t, g=1.0):
    n = int(.12 * SR); tt = T(n); x = bp(rng.standard_normal(n), 900, 3400) * np.exp(-tt / .022) + np.sin(TAU * 430 * tt) * np.exp(-tt / .03) * .7; M.add(lp(x, 5200), t, .34 * g)
def deong(M, t, g=1.0): kung(M, t, g); deok(M, t, g * .9)
def buk(M, t, g=1.0):
    n = int(.7 * SR); tt = T(n); f = 56 + 34 * np.exp(-tt / .04); x = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-tt / .32) + lp(rng.standard_normal(n), 240) * np.exp(-tt / .05) * .6; M.add(x, t, .75 * g)
def kkwaeng(M, t, g=1.0, damp=False, f0=820):
    n = int((.16 if damp else .5) * SR); tt = T(n); x = np.zeros(n)
    for r, a in ((1, 1), (1.47, .7), (2.09, .6), (2.56, .45), (3.39, .3), (4.12, .2)): x += a * np.sin(TAU * f0 * r * tt + rng.uniform(0, TAU)) * np.exp(-tt / ((.03 if damp else .16) / r ** .5))
    M.add(lp(x, 4600) * np.clip(tt / .002, 0, 1), t, .055 * g)
def jing(M, t, g=1.0, f0=147):
    n = int(3.2 * SR); tt = T(n); x = np.zeros(n); dr = 1 - .012 * (1 - np.exp(-tt / .5))
    for r, a in ((1, 1), (1.5, .55), (2.02, .5), (2.74, .3), (3.01, .25), (4.07, .15)): x += a * np.sin(TAU * np.cumsum(f0 * r * dr) / SR + rng.uniform(0, TAU)) * np.exp(-tt / (1.5 / r ** .7))
    M.add(lp(x, 2400) * np.clip(tt / .03, 0, 1), t, .1 * g)
# ── 가락 악기 ──
def gayageum(M, k, t, dur, g=1.0, bright=.16, shake=0.0):
    sig = ks(midi(k), dur + 1.0, bright, .9978); n = len(sig); tt = T(n); curve = np.ones(n)
    if shake: curve *= 2 ** ((shake / 1200) * np.sin(TAU * 4.8 * tt) * np.clip((tt - .2) / .35, 0, 1))
    y = bend(sig, curve) if shake else sig; n = len(y); tt = T(n)
    y = y * np.clip(tt / .008, 0, 1) * env(n, .002, 1.1, .0, .4, dur + .35); M.add(lp(lp(y, 2600), 3600), t, .6 * g)
def flute(M, k, t, dur, g=1.0, vib=20, breath=.02, att=.07):
    n = int((dur + .35) * SR); tt = T(n); v = 2 ** ((vib / 1200) * np.sin(TAU * 4.6 * tt) * np.clip((tt - .3) / .6, 0, 1)); ph = np.cumsum(midi(k) * v) / SR
    x = np.sin(TAU * ph) + .26 * np.sin(2 * TAU * ph) + .09 * np.sin(3 * TAU * ph) + .04 * np.sin(5 * TAU * ph)
    br = lp(bp(rng.standard_normal(n), 600, 2200), 1700) * breath; e = np.clip(tt / att, 0, 1) ** 1.4 * (1 - np.clip((tt - dur) / .28, 0, 1))
    M.add(lp((x + br) * e, 5000), t, .16 * g)
def epiano(M, k, t, dur, g=1.0):
    n = int((dur + .5) * SR); tt = T(n); f = midi(k); mod = np.sin(TAU * f * tt) * (1.6 * np.exp(-tt / .18) + .25); x = np.sin(TAU * f * tt + mod) + .12 * np.sin(TAU * f * 4 * tt) * np.exp(-tt / .05)
    x *= np.clip(tt / .004, 0, 1) * np.exp(-tt / .9) * (1 - np.clip((tt - dur) / .12, 0, 1)); M.add(lp(x, 3800), t, .11 * g)
def bass(M, k, t, dur, g=1.0, cut=620, punch=.12):
    n = int((dur + .08) * SR); tt = T(n); f = midi(k); x = saw(f, n) * .6 + np.sign(np.sin(TAU * f * tt)) * .25 + np.sin(TAU * f * tt) * .5
    x = lp(x, cut + 900 * punch / .12 * 0 + cut * .0) ; x = lp(x, cut) * (np.clip(tt / .004, 0, 1) * (.55 + .45 * np.exp(-tt / punch)) * (1 - np.clip((tt - dur) / .05, 0, 1))); M.add(x, t, .42 * g)
def subtri(M, k, t, dur, g=1.0):
    n = int((dur + .05) * SR); tt = T(n); f = midi(k); ph = f * tt; x = 2 * np.abs(2 * (ph - np.floor(ph + .5))) - 1; x *= np.clip(tt / .003, 0, 1) * (1 - np.clip((tt - dur) / .03, 0, 1)); M.add(lp(x, 1800), t, .34 * g)
def pad(M, ks_, t, dur, g=1.0, cut=1100):
    n = int((dur + .9) * SR); tt = T(n); x = np.zeros(n)
    for k in ks_:
        for d in (-.004, .0, .0045): x += saw(midi(k), n, d)
    e = np.clip(tt / .35, 0, 1) * (1 - np.clip((tt - dur) / .8, 0, 1)); lfo = cut * (1 + .25 * np.sin(TAU * .11 * (t + tt)))
    y = lp(x, cut) * .6 + lp(x, cut * 1.8) * .25 * (.5 + .5 * np.sin(TAU * .17 * (t + tt))); M.add(y * e, t, .028 * g)
def lead(M, k, t, dur, g=1.0, cut=3000, vib=14, pw=None):
    n = int((dur + .12) * SR); tt = T(n); v = 2 ** ((vib / 1200) * np.sin(TAU * 5.4 * tt) * np.clip((tt - .16) / .25, 0, 1)); ph = np.cumsum(midi(k) * v) / SR
    x = (2 * (ph - np.floor(ph + .5))) * .7 + (np.where((ph % 1) < (pw or .5), 1.0, -1.0)) * .35
    e = np.clip(tt / .008, 0, 1) * (.78 + .22 * np.exp(-tt / .12)) * (1 - np.clip((tt - dur) / .07, 0, 1)); M.add(lp(lp(x, cut), cut * 1.5) * e, t, .1 * g)
def chip(M, k, t, dur, g=1.0, pw=.25, cut=5200):
    n = int((dur + .04) * SR); tt = T(n); ph = midi(k) * tt; x = np.where((ph % 1) < pw, 1.0, -1.0); e = np.clip(tt / .003, 0, 1) * (.75 + .25 * np.exp(-tt / .08)) * (1 - np.clip((tt - dur) / .025, 0, 1)); M.add(lp(x, cut) * e, t, .075 * g)
def bell(M, k, t, dur, g=1.0, ratio=3.5, dec=.7):
    n = int((dur + dec * 2) * SR); tt = T(n); f = midi(k); x = np.sin(TAU * f * tt + 1.4 * np.exp(-tt / .12) * np.sin(TAU * f * ratio * tt)) * np.exp(-tt / dec) * np.clip(tt / .002, 0, 1); M.add(x, t, .07 * g)
def pluck(M, k, t, dur, g=1.0, cut=2600):
    n = int((dur + .25) * SR); tt = T(n); f = midi(k); x = saw(f, n) + .5 * np.sin(TAU * f * tt); c = np.exp(-tt / .09); y = lp(x, cut) * c + lp(x, 700) * (1 - c) * .5
    M.add(y * np.clip(tt / .002, 0, 1) * np.exp(-tt / .22) * (1 - np.clip((tt - dur) / .2, 0, 1)), t, .1 * g)
def accordion(M, k, t, dur, g=1.0):
    n = int((dur + .1) * SR); tt = T(n); v = 2 ** ((9 / 1200) * np.sin(TAU * 5.6 * tt) * np.clip((tt - .12) / .2, 0, 1)); x = np.zeros(n)
    for d in (-.0035, .004): ph = np.cumsum(midi(k) * v * (1 + d)) / SR; x += 2 * (ph - np.floor(ph + .5)) + .5 * np.where((ph % 1) < .5, 1.0, -1.0)
    ph2 = np.cumsum(midi(k + 12) * v) / SR; x += .35 * np.where((ph2 % 1) < .5, 1.0, -1.0)
    e = np.clip(tt / .028, 0, 1) * (1 - np.clip((tt - dur) / .06, 0, 1)) * (.9 + .1 * np.sin(TAU * 5.6 * tt)); M.add(bp(x, 280, 3600) * e, t, .075 * g)
def chick(M, t, g=1.0):
    n = int(.05 * SR); tt = T(n); M.add(bp(rng.standard_normal(n), 1300, 4200) * np.exp(-tt / .012), t, .1 * g)
def echo(M, inst, k, t, dur, g, delay, n=2, fb=.45, **kw):
    for i in range(n + 1): inst(M, k, t + i * delay, dur, g * fb ** i, **kw)
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'bgm')
