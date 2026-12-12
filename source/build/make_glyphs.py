"""103단계: 발음 규칙 애니메이션용 한글 글리프 자료 (Gothic A1 Bold 실제 글꼴에서 뽑음)
   Gothic A1의 완성형 음절은 초성·중성·종성 부품 3개(겹받침은 부품 하나 안에 자음 둘)를 겹쳐 만든 합성 글리프 →
   부품을 그대로 SVG 경로로 꺼내서, 애니메이션에서 자모 하나하나가 실제 글꼴 모양·자리 그대로 움직이게 함.
   결과: build/pron_glyphs.json  { P: {부품: 경로}, B: {부품: [x0,y0,x1,y1]}, S: {음절: [초, 중, 종, [겹받침 앞, 뒤]]}, box: [...] }"""
import json, os, re
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

B_DIR = os.path.dirname(os.path.abspath(__file__)) + '/'
FONT = '/home/claude/fonts/GothicA1-Bold.ttf'
TOP = 880                       # y-down 좌표의 0 = 글꼴 y 880 (음절 잉크 위 끝 863보다 조금 위)
CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'
JONG = [''] + list('ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ')
SPLIT = {'ㄳ': 'ㄱㅅ', 'ㄵ': 'ㄴㅈ', 'ㄶ': 'ㄴㅎ', 'ㄺ': 'ㄹㄱ', 'ㄻ': 'ㄹㅁ', 'ㄼ': 'ㄹㅂ', 'ㄽ': 'ㄹㅅ', 'ㄾ': 'ㄹㅌ', 'ㄿ': 'ㄹㅍ', 'ㅀ': 'ㄹㅎ', 'ㅄ': 'ㅂㅅ'}
TENSE = {'ㄱ': 'ㄲ', 'ㄷ': 'ㄸ', 'ㅂ': 'ㅃ', 'ㅅ': 'ㅆ', 'ㅈ': 'ㅉ'}
ASP = {'ㄱ': 'ㅋ', 'ㄷ': 'ㅌ', 'ㅂ': 'ㅍ', 'ㅈ': 'ㅊ'}


def dec(ch):
    k = ord(ch) - 0xAC00
    return CHO[k // 588], JUNG[(k % 588) // 28], JONG[k % 28]


def com(c, v, j=''):
    if c not in CHO or v not in JUNG or j not in JONG: return None
    return chr(0xAC00 + (CHO.index(c) * 21 + JUNG.index(v)) * 28 + JONG.index(j))


def parts(j):
    return list(SPLIT[j]) if j in SPLIT else ([j] if j else [])


# ── 필요한 음절: 발음 규칙 모듈에 나오는 모든 한글 + 애니메이션 중간 모양(받침이 빠진 음절, 넘어간 자음이 초성이 된 음절, 된소리·거센소리)
src = open(B_DIR + 'hangul_pron.js', encoding='utf-8').read()
words = re.findall(r'[가-힣]+', src)
morph = set(re.findall(r"\['morph',\s*\d+,\s*'([ㄱ-ㅎ])'\]", src))
need = set()
for w in words:
    for i, ch in enumerate(w):
        c, v, j = dec(ch)
        need.add(ch)
        for jj in [''] + parts(j) + list(morph) + ([j] if j else []):
            x = com(c, v, jj)
            if x: need.add(x)
        if i + 1 < len(w):
            c2, v2, j2 = dec(w[i + 1])
            movers = set(parts(j)) | {c2}
            more = set()
            for m in movers: more |= {TENSE.get(m, m), ASP.get(m, m)}
            for m in movers | more:
                for jj in {j2, ''} | set(parts(j2)):
                    x = com(m, v2, jj)
                    if x: need.add(x)

f = TTFont(FONT)
cmap, gs, glyf = f.getBestCmap(), f.getGlyphSet(), f['glyf']


def bounds(name):
    g = glyf[name]
    return g.xMin, g.yMin, g.xMax, g.yMax


def svg_of(rec_ops):
    p = SVGPathPen(gs, ntos=lambda v: str(int(round(v))))
    tp = TransformPen(p, (1, 0, 0, -1, 0, TOP))
    for op, args in rec_ops:
        getattr(tp, op)(*args)
    return p.getCommands()


def contours(name):
    r = RecordingPen(); gs[name].draw(r)
    out, cur = [], []
    for op, args in r.value:
        cur.append((op, args))
        if op in ('closePath', 'endPath'): out.append(cur); cur = []
    if cur: out.append(cur)
    return out


def cbox(ops):
    xs, ys = [], []
    for op, args in ops:
        for pt in args:
            xs.append(pt[0]); ys.append(pt[1])
    return min(xs), min(ys), max(xs), max(ys)


def ydown(b):
    x0, y0, x1, y1 = b
    return [int(x0), int(TOP - y1), int(x1), int(TOP - y0)]


P, BB, S = {}, {}, {}
def add(key, ops):
    if key not in P:
        P[key] = svg_of(ops)
        BB[key] = ydown(cbox(ops))
    return key


def split_jong(name):
    """겹받침 부품을 앞 자음 · 뒤 자음 윤곽선으로 나눔 (구멍 윤곽선은 감싸는 윤곽선 쪽으로)"""
    cs = contours(name); bx = [cbox(c) for c in cs]
    inside = lambda a, b: a[0] >= b[0] and a[1] >= b[1] and a[2] <= b[2] and a[3] <= b[3] and a != b
    outer = [i for i, b in enumerate(bx) if not any(inside(b, bx[k]) for k in range(len(bx)) if k != i)]
    iv = sorted(outer, key=lambda i: bx[i][0])
    clusters, end = [], None
    for i in iv:
        if clusters and bx[i][0] <= end + 2: clusters[-1].append(i); end = max(end, bx[i][2])
        else: clusters.append([i]); end = bx[i][2]
    left = set(clusters[0]) if len(clusters) > 1 else {i for i in outer if (bx[i][0] + bx[i][2]) / 2 < (min(b[0] for b in bx) + max(b[2] for b in bx)) / 2}
    L, R = [], []
    for i, b in enumerate(bx):
        host = i if i in outer else next(k for k in outer if inside(b, bx[k]))
        (L if host in left else R).append(i)
    flat = lambda ids: [op for i in ids for op in cs[i]]
    return flat(L), flat(R)


bad = []
for ch in sorted(need):
    gname = cmap.get(ord(ch))
    g = glyf[gname]
    c, v, j = dec(ch)
    comps = [x.glyphName for x in g.components] if g.isComposite() else []
    if len(comps) != (3 if j else 2) or any(x.x or x.y for x in g.components):
        bad.append(ch); continue
    bs = {n: bounds(n) for n in comps}
    rest = comps[:]
    jn = None
    if j:
        jn = min(rest, key=lambda n: bs[n][3]); rest.remove(jn)
    cn = max(rest, key=lambda n: (bs[n][1] + bs[n][3]) / 2 - (bs[n][0] + bs[n][2]) / 2)
    vn = [n for n in rest if n != cn][0]
    whole = lambda n: [op for cc in contours(n) for op in cc]
    row = [add(cn, whole(cn)), add(vn, whole(vn)), add(jn, whole(jn)) if jn else 0, 0]
    if j in SPLIT:
        a, z = split_jong(jn)
        row[3] = [add(jn + 'a', a), add(jn + 'z', z)]
    S[ch] = row

out = {'box': [0, 0, 1020, 980], 'P': P, 'B': BB, 'S': S}
s = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
open(B_DIR + 'pron_glyphs.json', 'w', encoding='utf-8').write(s)
print(len(S), 'syllables,', len(P), 'parts,', len(s) // 1024, 'KB', 'bad:', ''.join(bad))
