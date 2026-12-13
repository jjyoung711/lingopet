"""윷놀이 BGM — 자진모리장단(12/8, ♩.=100) · 솔 음계(G A B D E) · 소금(선율)·가야금·장구·북 + 작게 꽹과리·징. 신명 나되 시끄럽지 않게. 24마디."""
from glib import *
E = 60 / 100 / 3; BAR = 12 * E; BARS = 24; M = Mix(BARS * BAR)
d4, e4, g4, a4, b4, d5, e5, g5, a5 = 62, 64, 67, 69, 71, 74, 76, 79, 81
A = [[(g4, 2), (a4, 1), (b4, 2), (d5, 1), (e5, 3), (d5, 3)], [(b4, 2), (d5, 1), (b4, 2), (a4, 1), (g4, 3), (a4, 3)],
     [(b4, 2), (a4, 1), (g4, 2), (e4, 1), (d4, 2), (e4, 1), (g4, 3)], [(a4, 3), (b4, 2), (a4, 1), (g4, 6)],
     [(g4, 2), (a4, 1), (b4, 2), (d5, 1), (e5, 2), (g5, 1), (e5, 3)], [(d5, 2), (e5, 1), (d5, 2), (b4, 1), (a4, 3), (b4, 3)],
     [(d5, 2), (b4, 1), (a4, 2), (g4, 1), (e4, 2), (g4, 1), (a4, 3)], [(g4, 3), (a4, 2), (g4, 1), (g4, 6)]]
B = [[(g5, 3), (e5, 2), (d5, 1), (e5, 3), (g5, 3)], [(a5, 2), (g5, 1), (e5, 2), (d5, 1), (e5, 6)],
     [(g5, 3), (e5, 2), (d5, 1), (b4, 3), (d5, 3)], [(e5, 2), (d5, 1), (b4, 2), (a4, 1), (b4, 6)],
     [(d5, 2), (e5, 1), (g5, 2), (e5, 1), (d5, 3), (b4, 3)], [(a4, 2), (b4, 1), (d5, 2), (b4, 1), (a4, 3), (g4, 3)],
     [(e4, 2), (g4, 1), (a4, 2), (b4, 1), (d5, 2), (b4, 1), (a4, 3)], [(g4, 3), (a4, 2), (g4, 1), (g4, 6)]]
SONG = A + B + A
ROOT = [43, 43, 40, 38, 43, 38, 40, 43]      # 가야금 낮은 줄 (G·E·D)
for bar in range(BARS):
    t0 = bar * BAR; sec = bar // 8; ph = bar % 8; full = sec >= 1; r = ROOT[ph]
    # 장구: 기본 자진모리 (덩 – – 쿵 – – 쿵 – 덕 쿵 – –) · 넷째·여덟째 마디는 잔가락
    if ph in (3, 7): pat = {0: 'D', 2: 'd', 3: 'k', 5: 'd', 6: 'k', 7: 'd', 8: 'd', 9: 'k', 10: 'd'}
    elif full: pat = {0: 'D', 2: 'd', 3: 'k', 6: 'k', 8: 'd', 9: 'k', 11: 'd'}
    else: pat = {0: 'D', 3: 'k', 6: 'k', 8: 'd', 9: 'k'}
    for s, h in pat.items():
        t = t0 + s * E + rng.uniform(0, .006)
        if h == 'D': deong(M, t, .72)
        elif h == 'k': kung(M, t, .52)
        else:
            if s in (8,) and full: deok(M, t - .055, .35)      # 기덕 (앞 꾸밈)
            deok(M, t, .8 if s == 8 else .55)
    buk(M, t0, .4); buk(M, t0 + 6 * E, .28 if full else .0001)
    if full:      # 꽹과리는 작게, 뒤 박을 살짝 (막고 치는 소리 위주)
        for s, dm in ((0, False), (2, True), (3, True), (6, False), (8, True), (9, True)): kkwaeng(M, t0 + s * E, .7 if not dm else .5, damp=dm)
    if ph in (0, 4): jing(M, t0, 1.0 if full else .7)
    # 가야금 반주: 점4분음표마다 낮은 줄 + 뒤 박에 가볍게 5도·옥타브
    gayageum(M, r, t0, 3 * E, .55, .2); gayageum(M, r + 7, t0 + 3 * E, 2 * E, .32, .22); gayageum(M, r + 12, t0 + 6 * E, 3 * E, .4, .22); gayageum(M, r + 7, t0 + 9 * E, 2 * E, .3, .22)
    if full and ph not in (3, 7): gayageum(M, r + 12, t0 + 5 * E, E, .22, .3); gayageum(M, r + 19, t0 + 11 * E, E, .2, .3)
    # 선율: 소금(높은 대금풍) · 둘째·셋째 단락은 가야금이 한 옥타브 아래로 함께
    s = 0
    for k, ln in SONG[bar]:
        flute(M, k + 12, t0 + s * E, ln * E * .94, 1.3 if ln >= 3 else 1.1, vib=16, breath=.012, att=.035)
        if full: gayageum(M, k, t0 + s * E, ln * E, .44, .3, shake=22 if ln >= 3 else 0)
        s += ln
M.finish(os.path.join(OUT, 'game-yut.mp3')); print('len', BARS * BAR)
