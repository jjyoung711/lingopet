"""고스톱 BGM — 흥겨운 뽕짝풍 (4/4, ♩=128, A단조 · 라시도미파 음계). 아코디언 선율 · 쿵짝 베이스와 뒷박 화음 · 가벼운 드럼·탬버린·우드블록. 32마디."""
from glib import *
Q = 60 / 128; E = Q / 2; S = Q / 4; BAR = 4 * Q; BARS = 32; M = Mix(BARS * BAR)
CH = {'Am': (45, [57, 60, 64]), 'Dm': (38, [57, 62, 65]), 'E7': (40, [56, 59, 62, 64]), 'F': (41, [57, 60, 65]), 'G': (43, [55, 59, 62]), 'C': (36, [55, 60, 64])}
PA = ['Am', 'Am', 'Dm', 'Dm', 'E7', 'E7', 'Am', 'Am']; PB = ['F', 'G', 'C', 'Am', 'Dm', 'E7', 'Am', 'E7']
PROG = PA + PB + PA + PB
e4, f4, gs4, a4, b4, c5, d5, e5, f5, g5, gs5, a5 = 64, 65, 68, 69, 71, 72, 74, 76, 77, 79, 80, 81
MA = [[(e5, 3), (e5, 1), (c5, 2), (a4, 2)], [(b4, 1), (c5, 1), (e5, 2), (c5, 4)], [(f5, 3), (f5, 1), (e5, 2), (c5, 2)], [(f5, 2), (e5, 1), (c5, 1), (a4, 4)],
      [(b4, 3), (c5, 1), (b4, 2), (gs4, 2)], [(e4, 2), (gs4, 2), (b4, 2), (e5, 2)], [(c5, 3), (b4, 1), (a4, 2), (e4, 2)], [(a4, 6), (None, 2)]]
MB = [[(a5, 3), (f5, 1), (c5, 2), (f5, 2)], [(g5, 3), (d5, 1), (b4, 2), (d5, 2)], [(e5, 2), (g5, 2), (e5, 2), (c5, 2)], [(e5, 3), (c5, 1), (a4, 4)],
      [(f5, 2), (a5, 2), (f5, 2), (d5, 2)], [(e5, 3), (d5, 1), (b4, 2), (gs4, 2)], [(a4, 2), (c5, 2), (e5, 2), (a5, 2)], [(gs5, 2), (e5, 2), (b4, 4)]]
MEL = MA + MB + MA + MB
for bar in range(BARS):
    t0 = bar * BAR; sec = bar // 8; name = PROG[bar]; root, voic = CH[name]; full = sec >= 2
    # 쿵짝: 1·3박 베이스(근음·5도), 2·4박 화음 + 뒤 8분에 가볍게 '짝'
    for b in range(4):
        tb = t0 + b * Q
        if b % 2 == 0: subtri(M, root + (0 if b == 0 else 7), tb, Q * .8, .78); bass(M, root + (0 if b == 0 else 7), tb, Q * .7, .45, cut=420); kick(M, tb, .52)
        else:
            for k in voic: pluck(M, k, tb, .12, .8, cut=2400)
            rim(M, tb, .9); snare(M, tb, .28, dec=.05)
        for k in voic[:3]: pluck(M, k + 12, tb + E, .06, .34, cut=3000)      # 뒤 8분: 짝
        hat(M, tb, .5); hat(M, tb + E, .75)
        if full:
            for q in range(4): shaker(M, tb + q * S, .9 if q % 2 == 0 else .6)      # 탬버린
    if bar % 4 == 3: wood(M, t0 + 3 * Q, .8); wood(M, t0 + 3.5 * Q, .6, f=1500); wood(M, t0 + 3.75 * Q, .6, f=1500)
    if bar % 8 == 7: kick(M, t0 + 3.5 * Q, .6); snare(M, t0 + 3.5 * Q, .5); snare(M, t0 + 3.75 * Q, .6)
    # 선율: 아코디언 (긴 음 앞에 짧은 꾸밈음) · 뒤 두 단락은 3도 위/옥타브로 도톰하게
    s = 0
    for k, ln in MEL[bar]:
        if k is not None:
            tt0 = t0 + s * E
            if ln >= 3: accordion(M, k - 1, tt0 - .045 if tt0 > .05 else tt0, .04, .5)
            accordion(M, k, tt0, ln * E * .9, 1.3)
            if full: accordion(M, k + 12, tt0, ln * E * .9, .28)
        s += ln
    if full and name in ('Am', 'Dm', 'F', 'C'):      # 대답하는 짧은 가락 (긴 음 뒤 빈자리)
        if MEL[bar][-1][1] >= 4 or MEL[bar][-1][0] is None:
            for i, k in enumerate((voic[0] + 12, voic[1] + 12, voic[2] + 12)): bell(M, k + 12, t0 + (2.5 + i * .5) * Q, .1, .7, ratio=3.0, dec=.18)
M.finish(os.path.join(OUT, 'game-gostop.mp3')); print('len', BARS * BAR)
