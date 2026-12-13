"""오목 BGM — 잔잔하고 서정적인 국악풍 (4/4, ♩=63 · D 계면조 D F G A C). 대금 선율 + 가야금 분산 화음 + 아주 낮은 지속음 + 드문 풍경 소리. 16마디."""
from glib import *
Q = 60 / 63; E = Q / 2; BAR = 4 * Q; BARS = 16; M = Mix(BARS * BAR)
d4, f4, g4, a4, c5, d5, f5 = 62, 65, 67, 69, 72, 74, 77
MEL = [[(a4, 3), (g4, 1)], [(f4, 2), (d4, 2)], [(c5, 2), (a4, 1), (g4, 1)], [(a4, 4)],
       [(d5, 3), (c5, 1)], [(a4, 2), (g4, 1), (f4, 1)], [(g4, 2), (a4, 1), (c5, 1)], [(a4, 4)],
       [(d5, 2), (f5, 2)], [(d5, 2), (c5, 1), (a4, 1)], [(c5, 2), (a4, 1), (g4, 1)], [(a4, 3), (g4, 1)],
       [(f4, 2), (g4, 1), (a4, 1)], [(c5, 2), (a4, 2)], [(g4, 1), (f4, 1), (d4, 2)], [(d4, 4)]]
ROOT = [38, 38, 36, 38, 43, 38, 45, 45, 38, 38, 36, 38, 43, 45, 38, 38]      # D D C D | G D A A | D D C D | G A D D
ARP = {38: [38, 45, 50, 53, 57, 53, 50, 45], 36: [36, 43, 48, 52, 55, 52, 48, 43], 43: [43, 50, 55, 58, 62, 58, 55, 50], 45: [45, 52, 57, 60, 64, 60, 57, 52]}
ARP[36] = [36, 43, 48, 53, 55, 53, 48, 43]; ARP[43] = [43, 50, 55, 57, 62, 57, 55, 50]; ARP[45] = [45, 52, 57, 60, 62, 60, 57, 52]      # 5음 음계 안에서만
for bar in range(BARS):
    t0 = bar * BAR; r = ROOT[bar]; second = bar >= 8
    for i, k in enumerate(ARP[r]):      # 가야금: 8분음표 분산 화음 (첫 음은 길게, 농현)
        gayageum(M, k, t0 + i * E + rng.uniform(0, .008), E * (3 if i == 0 else 1.6), (.5 if i == 0 else .3) * (1 if i % 2 == 0 else .82), .13, shake=18 if i == 0 else 0)
    # 아주 낮은 지속음 (근음 + 5도): 숨 쉬듯 천천히
    n = int((BAR + 1.2) * SR); tt = T(n); dr = (np.sin(TAU * midi(r - 12) * tt) + .5 * np.sin(TAU * midi(r - 5) * tt) + .2 * np.sin(TAU * midi(r) * tt)) * np.clip(tt / 1.2, 0, 1) * (1 - np.clip((tt - BAR) / 1.2, 0, 1))
    M.add(dr, t0, .05)
    s = 0
    for k, ln in MEL[bar]:      # 대금: 길고 부드럽게 (긴 음은 떨림)
        flute(M, k, t0 + s * Q, ln * Q * .96, 1.15 if ln >= 2 else .95, vib=24, breath=.022, att=.16)
        if second and ln >= 2: gayageum(M, k - 12, t0 + s * Q, ln * Q, .26, .12, shake=24)      # 둘째 바퀴: 가야금이 낮게 받쳐 줌
        s += ln
    if bar % 4 == 0: bell(M, 86 if bar % 8 == 0 else 81, t0 + 2.5 * Q, 1.2, .35, ratio=2.76, dec=1.4)      # 풍경 소리 (아주 작게)
    if bar % 8 == 7: bell(M, 89, t0 + 3 * Q, 1.0, .22, ratio=2.76, dec=1.2)
M.finish(os.path.join(OUT, 'game-omok.mp3')); print('len', BARS * BAR)
