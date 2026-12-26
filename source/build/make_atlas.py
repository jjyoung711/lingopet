"""81단계: 가구 그림을 동물별 스프라이트 시트로 묶기 (게시 파일 수 한도 512 여유 확보)
   · 입력: 코드가 실제로 쓰는 가구 그림 목록 (/tmp/refimgs.json 의 furn — 앱의 window.__furnImgs())
   · 출력: sprites/furn-<동물>-<n>.webp (한 변 2048 이하) + src/furn_atlas.js (그림 경로 → 시트 번호·자리·크기)
   · 그림은 크기를 바꾸지 않고 그대로 옮김. 그림 사이 6px 빈칸 (확대·축소할 때 옆 그림이 비치지 않게)
   · 새 가구를 추가하면: 그림을 furn2/ 또는 furn3/ 에 두고 이 스크립트를 다시 돌린 뒤 build.py
   · --add: 목록의 그림만 새 시트(furn-<동물>-<다음 번호>)로 덧붙임 — 기존 시트와 자리는 그대로 (옛 낱장 원본이 없어도 됨). 낱장 폴더는 FURN_SRC 로 바꿀 수 있음"""
import json, os, re, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = HERE + '/../src/'
MAXW, GAP, Q = 2048, 6, 90
ADD, IN = '--add' in sys.argv, os.environ.get('FURN_SRC', HERE)
refs = sorted(set(json.load(open(sys.argv[1] if len(sys.argv) > 1 else '/tmp/refimgs.json'))['furn']))
old = open(SRC + 'furn_atlas.js', encoding='utf-8').read() if ADD else ''
files0 = json.loads(re.search(r'FURN_SHEETS = (\[.*?\]);', old).group(1)) if ADD else []
meta0 = json.loads(re.search(r'FURN_ATLAS = (\{.*?\});', old).group(1)) if ADD else {}
assert not set(refs) & set(meta0), 'already in a sheet'
groups = {}
for p in refs:
    sp = p.split('/')[1]                                    # furn2/<sp>/... · furn3/<sp>/...
    groups.setdefault(sp, []).append(p)

def shelf(items, width):
    """높이 큰 순서로 줄 채우기 → [(path, x, y, w, h)], 전체 높이"""
    out, x, y, row = [], GAP, GAP, 0
    for p, w, h in sorted(items, key=lambda t: (-t[2], -t[1], t[0])):
        if x + w + GAP > width: x, y, row = GAP, y + row + GAP, 0
        out.append((p, x, y, w, h)); x += w + GAP; row = max(row, h)
    return out, y + row + GAP

def pack(items):
    """한 변 2048 이하 시트 여러 장. 정사각형에 가깝게 폭을 고름"""
    sheets, rest = [], list(items)
    while rest:
        area = sum((w + GAP) * (h + GAP) for _, w, h in rest)
        width = min(MAXW, max(max(w for _, w, _ in rest) + 2 * GAP, int(area ** 0.5 * 1.08)))
        pl, H = shelf(rest, width)
        if H <= MAXW: sheets.append((width, H, pl)); break
        # 너무 길면 2048 높이에 들어가는 만큼만 이 시트에
        keep = [t for t in pl if t[2] + t[4] + GAP <= MAXW]; names = {t[0] for t in keep}
        width2 = width
        pl2, H2 = shelf([r for r in rest if r[0] in names], width2)
        sheets.append((width2, H2, pl2)); rest = [r for r in rest if r[0] not in names]
    return sheets

os.makedirs(HERE + '/sprites', exist_ok=True)
meta, files, n_in = dict(meta0), list(files0), 0
for sp in sorted(groups):
    items = []
    for p in groups[sp]:
        im = Image.open(IN + '/' + p); items.append((p, im.width, im.height)); n_in += 1
    for k, (W, H, pl) in enumerate(pack(items), 1 + sum(f[0].startswith(f'sprites/furn-{sp}-') for f in files0)):
        sheet = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        for p, x, y, w, h in pl: sheet.paste(Image.open(IN + '/' + p).convert('RGBA'), (x, y))
        name = f'sprites/furn-{sp}-{k}.webp'
        sheet.save(HERE + '/' + name, 'WEBP', quality=Q, alpha_quality=100, method=6)
        files.append([name, W, H])
        for p, x, y, w, h in pl: meta[p] = [len(files) - 1, x, y, w, h]
js = ('  /* make_atlas.py: 가구 그림 → 동물별 스프라이트 시트. FURN_SHEETS[i] = [파일, 폭, 높이] · FURN_ATLAS[원래 경로] = [시트 번호, x, y, 폭, 높이] */\n'
      f'  const FURN_SHEETS = {json.dumps(files, separators=(",", ":"))};\n'
      f'  const FURN_ATLAS = {json.dumps(meta, separators=(",", ":"))};\n')
open(SRC + 'furn_atlas.js', 'w', encoding='utf-8').write(js)
new = files[len(files0):]; tot = sum(os.path.getsize(HERE + '/' + f[0]) for f in new)
print(f'{n_in} pictures → {len(new)} sheets, {tot / 1e6:.2f} MB')
for f in new: print('  ', f, round(os.path.getsize(HERE + '/' + f[0]) / 1e3), 'KB')
