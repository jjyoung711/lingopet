"""247단계: K-Folk (본조 아리랑) — 대금(선율) + 가야금(반주)만. 쉭쉭거리던 소리(장구 덕 잡음·대금 숨소리 잡음)와 띵띵거리던 뜯는 소리를 뺌
   3/4, ♩=81, G 평조, 32마디 (앱의 len = 32 * 180 / 81 초 그대로)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
E8 = 60 / 81 / 2; BAR = 6 * E8; BARS = 32; M = Mix(BARS * BAR)
def gayageum(k, t, dur, g=1, shake=0.0):
    """부드럽게 뜯는 가야금: 어두운 줄(밝기 낮음) · 느린 손끝 · 낮은 거름 → 띵띵하지 않게. 긴 음은 농현(살짝 떨기)"""
    f = midi(k); sig = ks(f, dur + 1.2, .12, .9982)
    n = len(sig); tt = np.arange(n) / SR; curve = np.ones(n)
    if shake: curve *= 2 ** ((shake / 1200) * np.sin(2 * np.pi * 4.8 * tt) * np.clip((tt - .25) / .4, 0, 1))
    y = bend(sig, curve); n = len(y); tt = np.arange(n) / SR
    y = y * np.clip(tt / .012, 0, 1) * env(n, .002, 1.4, .0, .45, dur + .5)
    M.add(lp(lp(y, 2200), 3200), t, .62 * g)
def daegeum(k, t, dur, g=1):
    """대금: 부드러운 바람 소리 몸통(1·2·3배음) + 약한 '청' 울림(홀수 배음) · 천천히 들어오는 떨림. 숨소리 잡음은 아주 작게, 낮게 거름"""
    n = int((dur + .6) * SR); tt = np.arange(n) / SR
    vib = 2 ** ((22 / 1200) * np.sin(2 * np.pi * 4.4 * tt) * np.clip((tt - .45) / 1.0, 0, 1))
    ph = np.cumsum(midi(k) * vib) / SR
    x = np.sin(2 * np.pi * ph) + .28 * np.sin(4 * np.pi * ph) + .1 * np.sin(6 * np.pi * ph) + .05 * np.sin(10 * np.pi * ph)
    br = lp(bp(rng.standard_normal(n), 500, 1800), 1400) * .025
    e = np.clip(tt / .18, 0, 1) ** 1.5 * (1 - np.clip((tt - dur) / .45, 0, 1)) * (.9 + .1 * np.sin(2 * np.pi * .6 * tt))
    M.add(lp((x + br) * e, 4200), t, .15 * g)
D, E, G, A, B, d = 62, 64, 67, 69, 71, 74
T3 = 2 / 3
A_PART = [
    [(D, 3), (E, 1), (D, 1), (E, 1)], [(G, 3), (A, 1), (G, 1), (A, 1)], [(B, 2), (A, T3), (B, T3), (A, T3), (G, 1), (E, 1)], [(D, 3), (E, 1), (D, 1), (E, 1)],
    [(G, 3), (A, 1), (G, 1), (A, 1)], [(B, 1), (A, 1), (G, 1), (E, 1), (D, 1), (E, 1)], [(G, 3), (A, 1), (G, 2)], [(G, 6)],
]
B_PART = [
    [(d, 4), (d, 2)], [(d, 2), (B, 2), (A, 2)], [(B, 2), (A, T3), (B, T3), (A, T3), (G, 1), (E, 1)], [(D, 3), (E, 1), (D, 1), (E, 1)],
    [(G, 3), (A, 1), (G, 1), (A, 1)], [(B, 1), (A, 1), (G, 1), (E, 1), (D, 1), (E, 1)], [(G, 3), (A, 1), (G, 2)], [(G, 6)],
]
SONG = A_PART + B_PART
ROOT = [G, G, E, D, G, E, D, G, B, B, E, D, G, E, D, G]
FIFTH = {G: D, E: B - 12, D: A - 12, B: E}
for bar in range(BARS):
    t0 = bar * BAR; ph = bar % 16; second = bar >= 16
    r = ROOT[ph]
    gayageum(r - 12, t0, 3 * E8, .55, shake=25)                                  # 마디 첫 박: 낮은 줄
    if ph not in (7, 15): gayageum(FIFTH.get(r, r - 5), t0 + 3 * E8, 2 * E8, .35)  # 넷째 칸: 5도
    if second and ph not in (7, 15): gayageum(r, t0 + 5 * E8, E8, .25)            # 둘째 바퀴: 가볍게 한 음 더
    s = 0.0
    for k, ln in SONG[ph]:
        dur = ln * E8; long_ = ln >= 3
        daegeum(k + 12, t0 + s * E8, dur * .97, 1.0 if long_ else .8)              # 선율은 대금
        if second: gayageum(k, t0 + s * E8, dur, .4, shake=30 if long_ else 0)       # 둘째 바퀴: 가야금이 선율을 낮게 받쳐 줌
        s += ln
M.finish(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'bgm', 'kfolk.mp3'))
print('len', BARS * BAR)
