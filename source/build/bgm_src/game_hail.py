"""한글 우박 BGM — 통통 튀는 오락실풍 (4/4, ♩=138, E단조 → G장조). 칩튠 리드 · 얼음 종소리(우박) · 옥타브 베이스 · 아르페지오 · 가벼운 드럼. 32마디."""
from glib import *
Q = 60 / 138; E = Q / 2; S = Q / 4; BAR = 4 * Q; BARS = 32; M = Mix(BARS * BAR)
CH = {'Em': (40, [64, 67, 71]), 'C': (36, [64, 67, 72]), 'D': (38, [62, 66, 69]), 'B7': (35, [63, 66, 69, 71]), 'G': (43, [62, 67, 71]), 'Bm': (35, [62, 66, 71])}
PA = ['Em', 'C', 'D', 'B7', 'Em', 'C', 'D', 'B7']; PB = ['G', 'D', 'Em', 'C', 'G', 'D', 'C', 'B7']
PROG = PA + PB + PA + PB
b4, c5, d5, ds5, e5, fs5, g5, a5, b5, d6, e6 = 71, 72, 74, 75, 76, 78, 79, 81, 83, 86, 88
MA = [[(e5, 1), (g5, 1), (b5, 2), (a5, 1), (g5, 1), (e5, 2)], [(c5, 1), (e5, 1), (g5, 2), (e5, 2), (c5, 2)], [(d5, 1), (fs5, 1), (a5, 2), (g5, 1), (fs5, 1), (d5, 2)], [(b4, 2), (ds5, 2), (fs5, 2), (b5, 2)],
      [(e5, 1), (g5, 1), (b5, 2), (a5, 1), (g5, 1), (e5, 2)], [(g5, 2), (e5, 1), (c5, 1), (e5, 2), (g5, 2)], [(a5, 2), (fs5, 2), (d5, 2), (fs5, 2)], [(b5, 3), (a5, 1), (fs5, 2), (ds5, 2)]]
MB = [[(d5, 2), (g5, 2), (b5, 2), (d6, 2)], [(a5, 3), (fs5, 1), (d5, 2), (a5, 2)], [(g5, 2), (b5, 2), (e6, 2), (b5, 2)], [(g5, 3), (e5, 1), (c5, 2), (e5, 2)],
      [(d5, 2), (g5, 2), (b5, 2), (d6, 2)], [(e6, 2), (d6, 1), (a5, 1), (fs5, 2), (a5, 2)], [(g5, 2), (e5, 2), (c5, 2), (e5, 2)], [(fs5, 2), (ds5, 2), (b4, 2), (b4, 2)]]
MEL = MA + MB + MA + MB
for bar in range(BARS):
    t0 = bar * BAR; sec = bar // 8; name = PROG[bar]; root, voic = CH[name]; full = sec >= 2; major = sec % 2 == 1
    for b in range(4):      # 드럼: 1·3박 킥(+3박 뒤) · 2·4박 스네어 · 8분 하이햇
        tb = t0 + b * Q
        if b % 2 == 0: kick(M, tb, .6)
        else: snare(M, tb, .62, dec=.06)
        if b == 2: kick(M, tb + E, .6)
        hat(M, tb, .5); hat(M, tb + E, .8, open_=(b == 3 and bar % 2 == 1))
        if full:
            for q in (1, 3): hat(M, tb + q * S, .28)
    if bar % 8 == 7:
        for q in range(8): snare(M, t0 + 2 * Q + q * S, .25 + .06 * q, dec=.04)      # 단락 끝: 스네어 굴림
    for i in range(8):      # 옥타브로 통통 튀는 베이스
        subtri(M, root + (12 if i % 2 else 0) + (7 if i == 6 and name != 'B7' else 0) - (12 if i == 6 and name != 'B7' else 0) + 0, t0 + i * E, E * .7, .7 if i % 2 == 0 else .52)
    for i in range(16):      # 16분 아르페지오 (작게)
        k = voic[(i + (i // 4)) % len(voic)] + (12 if (i // len(voic)) % 2 else 0); chip(M, k + 12, t0 + i * S, S * .8, 0.42 if full or major else .3, pw=.5, cut=3600)
    # 얼음 종소리: 우박이 톡톡 떨어지는 느낌 (높은 음, 불규칙한 자리)
    drops = [(1, 2), (3, 0), (6, 1), (9, 2), (11, 0), (14, 1)] if bar % 2 == 0 else [(0, 1), (2, 2), (5, 0), (8, 1), (10, 2), (13, 0), (15, 1)]
    for st, vi in drops: bell(M, voic[vi % len(voic)] + 24 + (12 if (st + bar) % 3 == 0 else 0), t0 + st * S, .08, .55 if st % 2 else .8, ratio=3.5, dec=.16)
    s = 0
    for k, ln in MEL[bar]:
        chip(M, k, t0 + s * E, ln * E * .88, 1.55, pw=.25)
        if full: chip(M, k + 12, t0 + s * E, ln * E * .88, .38, pw=.125); chip(M, k - (3 if major else 4) if False else k - 12, t0 + s * E, ln * E * .88, .3, pw=.5, cut=2600)
        s += ln
M.finish(os.path.join(OUT, 'game-hail.mp3')); print('len', BARS * BAR)
