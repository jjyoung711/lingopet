"""링고카드 BGM — 스페이스 팝 · 시티팝 (4/4, ♩=118, C장조). 일렉 피아노 스탭 · 펑키 베이스 · 디스코 드럼 · 반짝이는 아르페지오(에코) · 신스 리드. 32마디."""
from glib import *
Q = 60 / 118; S = Q / 4; E = Q / 2; BAR = 4 * Q; BARS = 32; M = Mix(BARS * BAR)
CH = {'F': (41, [53, 57, 60, 64]), 'G': (43, [53, 59, 64]), 'Em': (40, [52, 55, 59, 62]), 'Am': (45, [55, 57, 60, 64]), 'Dm': (38, [53, 57, 60, 64]), 'C': (36, [52, 55, 59, 62]), 'C7': (36, [52, 58, 62]),
      'E7': (40, [52, 56, 62]), 'D9': (38, [54, 60, 64]), 'Gs': (43, [53, 57, 60, 62])}
PA = ['F', 'G', 'Em', 'Am', 'Dm', 'G', 'C', 'C7']; PB = ['F', 'Em', ('Dm', 'G'), 'C', 'F', 'E7', 'Am', ('D9', 'Gs')]
PROG = PA + PA + PB + PA
e4, g4, a4, bb4, b4, c5, d5, e5, f5, fs5, g5, gs5, a5 = 64, 67, 69, 70, 71, 72, 74, 76, 77, 78, 79, 80, 81
MA = [[(None, 1), (a4, 1), (c5, 1), (e5, 2), (d5, 1), (c5, 2)], [(d5, 3), (b4, 1), (g4, 2), (a4, 1), (b4, 1)], [(None, 1), (g4, 1), (b4, 1), (d5, 2), (c5, 1), (b4, 2)], [(c5, 3), (a4, 1), (e4, 2), (g4, 2)],
      [(None, 1), (a4, 1), (d5, 1), (f5, 2), (e5, 1), (d5, 2)], [(e5, 2), (d5, 1), (b4, 1), (d5, 2), (g5, 2)], [(e5, 4), (None, 1), (e5, 1), (d5, 1), (c5, 1)], [(d5, 2), (c5, 1), (bb4, 1), (c5, 4)]]
MB = [[(a5, 2), (g5, 1), (e5, 1), (f5, 2), (e5, 1), (c5, 1)], [(d5, 3), (b4, 1), (g4, 2), (b4, 2)], [(f5, 2), (e5, 1), (d5, 1), (b4, 2), (d5, 2)], [(e5, 4), (g5, 2), (e5, 2)],
      [(a5, 2), (g5, 1), (e5, 1), (f5, 2), (a5, 2)], [(gs5, 3), (e5, 1), (d5, 2), (b4, 2)], [(c5, 2), (e5, 2), (a5, 3), (g5, 1)], [(fs5, 2), (e5, 2), (d5, 2), (g5, 2)]]
MEL = [None] * 8 + MA + MB + MA
for bar in range(BARS):
    t0 = bar * BAR; sec = bar // 8; c = PROG[bar]; halves = c if isinstance(c, tuple) else (c, c)
    # 드럼: 네 박 킥 · 2·4박 스네어+박수 · 16분 하이햇(뒤 8분은 열어서) · 셰이커
    for b in range(4):
        kick(M, t0 + b * Q, .68)
        if b in (1, 3): snare(M, t0 + b * Q, .8); clap(M, t0 + b * Q, .6 if sec else .35)
    if bar % 8 == 7: kick(M, t0 + 3.5 * Q, .7); snare(M, t0 + 3.75 * Q, .55)
    for s in range(16):
        sw = S * .12 if s % 2 else 0
        hat(M, t0 + s * S + sw, (.95 if s % 4 == 2 else .5 if s % 2 == 0 else .32), open_=(s % 4 == 2 and sec >= 1))
        if sec >= 1 and s % 2: shaker(M, t0 + s * S + sw, .6)
    for h, name in enumerate(halves):
        root, voic = CH[name]; th = t0 + h * 2 * Q; half = (0, 1) if halves[0] != halves[1] else (0,)
        if h == 1 and halves[0] == halves[1]: break
        span = 2 * Q if halves[0] != halves[1] else BAR
        # 일렉 피아노: 당김음 스탭
        for st, ln in (((0, 2.5), (3, 1.5), (6, 2)) if span < BAR else ((0, 2.5), (3, 2), (6, 3), (10, 2.5), (14, 1.5))):
            for k in voic: epiano(M, k + 12 if k < 55 else k, th + st * S, ln * S, 1.3 if st == 0 else 1.05)
        pad(M, [k + 12 for k in voic[:3]], th, span, 1.1 if sec else .8, cut=1300 if sec != 2 else 1700)
        # 베이스: 근음·옥타브 펑크
        line = ((0, 0, 1.5), (3, 0, .8), (4, 12, 1.2), (6, 0, 1.2)) if span < BAR else ((0, 0, 2.2), (3, 0, .8), (4, 12, 1.2), (6, 0, 1.4), (8, 0, 1.6), (10, 7, 1.2), (12, 12, 1.4), (14, 10 if name in ('G', 'Em', 'Am', 'Dm', 'C7', 'E7') else 11, .9), (15, 12, .8))
        for st, iv, ln in line: bass(M, root + iv, th + st * S, ln * S, .72 if st % 4 == 0 else .58, cut=620)
        # 반짝이는 아르페지오 (점8분 에코) — 우주 느낌
        tones = [k + 24 for k in voic] + [voic[0] + 36]
        for i, st in enumerate(range(0, 8 if span < BAR else 16, 2)):
            k = tones[(i * 3 + bar) % len(tones)]
            echo(M, bell, k, th + st * S, .12, .5 if sec else .62, 3 * S, n=2, fb=.42, ratio=2.0, dec=.22)
        if sec >= 1:
            for st in (2, 5, 7, 11, 13): chick(M, th + st * S, .5) if st * S < span else None
    if MEL[bar]:
        s = 0
        for k, ln in MEL[bar]:
            if k is not None:
                lead(M, k + 12, t0 + s * E, ln * E * .92, 1.7, cut=2800, pw=.35)
                if sec == 3: lead(M, k, t0 + s * E, ln * E * .92, .8, cut=1800)      # 마지막 바퀴: 옥타브 아래 겹침
            s += ln
    if bar % 8 == 7:      # 다음 단락으로 올라가는 바람 소리
        n = int(BAR * SR); tt = T(n); M.add(bp(rng.standard_normal(n), 800, 6000) * (tt / BAR) ** 2.5, t0, .05)
M.finish(os.path.join(OUT, 'game-lingocard.mp3')); print('len', BARS * BAR)
