"""197단계: 유아기 그림 (LingoPet_BABY21) → baby/<품종>.webp + src/baby_meta.js
   · 원본 2048: 7열×6행, 왼쪽 16 · 위 160 · 한 칸 288. 40컷 (마지막 2칸 빔). 발 기준선 y=272
   · 원화는 거의 왼쪽을 봄 → 칸마다 좌우를 뒤집어 '오른쪽을 보는' 방(청년기 그림)과 같은 방향으로 맞춤
   · 앱에 있는 18종만 (카피바라·판다·레서판다는 레지스트리에 없음)"""
import json, os, sys
from PIL import Image
SRC = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/baby2/assets/baby/'
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/baby/'
os.makedirs(OUT, exist_ok=True)
M = json.load(open(SRC + 'manifest.json'))
L = M['layout']; C, R, X0, Y0, S, FL = L['columns'], L['rows'], L['left'], L['top'], M['frameSize'][0], L['floorInTile']
APP = ['maltese', 'greyhound', 'shihtzu', 'pom', 'golden', 'yorkie', 'jrt', 'chihuahua', 'korshort', 'british', 'siamese', 'ragdoll', 'minirex', 'lop', 'hamster', 'djungarian', 'giraffe', 'sloth']
meta = {}
for b in APP:
    sp = M['species'][b]; im = Image.open(SRC + sp['file']).convert('RGBA')
    out = Image.new('RGBA', (C * S, R * S))
    ink = []
    for i in range(40):
        c, r = i % C, i // C
        cell = im.crop((X0 + c * S, Y0 + r * S, X0 + (c + 1) * S, Y0 + (r + 1) * S)).transpose(Image.FLIP_LEFT_RIGHT)
        out.alpha_composite(cell, (c * S, r * S))
        bb = cell.getchannel('A').point(lambda a: 255 if a > 24 else 0).getbbox() or (0, 0, S, S)
        ink.append(list(bb))
    out.save(OUT + b + '.webp', 'WEBP', quality=84, alpha_quality=90, method=6)
    # 산책 시트 (산책 화면은 6×6칸 순서가 정해져 있음: 0 서기 · 1~4 걷기 · 5 기쁨 · 6~11 냄새 · 12~17 대변 · 18~23 소변 · 24~29 깡충 · 30~35 빙글)
    WMAP = [0, 16, 17, 16, 17, 1] + [16, 18, 18, 18, 18, 16] + [16, 20, 20, 20, 20, 20] + [16, 21, 21, 21, 21, 16] + [16, 19, 19, 19, 19, 16] + [16, 22, 22, 22, 22, 16]
    wk = Image.new('RGBA', (6 * S, 6 * S))
    for k, f in enumerate(WMAP): wk.alpha_composite(out.crop(((f % C) * S, (f // C) * S, (f % C + 1) * S, (f // C + 1) * S)), ((k % 6) * S, (k // 6) * S))
    wk.save(OUT + b + '-w.webp', 'WEBP', quality=84, alpha_quality=90, method=6)
    ref = [min(ink[i][0] for i in range(8)), min(ink[i][1] for i in range(8)), max(ink[i][2] for i in range(8)), FL]
    wi = [ink[f] for f in WMAP]
    walk = {'cell': S, 'm': 0, 'ax': [round((q[0] + q[2]) / 2, 1) for q in wi], 'gy': [FL] * 6, 'bw': ink[16][2] - ink[16][0], 'fh': round((FL - ink[0][1]) / 0.72, 1),
            'tip': [[round(q[0] + (q[2] - q[0]) * 0.62, 1), round(q[1] + (FL - q[1]) * 0.42, 1), -0.45, -0.89, 9, 0] for q in wi], 'pee': [round(ink[21][0] + 20, 1), FL]}
    meta[b] = {'ink': ink, 'ref': ref, 'water': sp.get('hydration', 'bowl'), 'bath': sp.get('bath', 'water'), 'walk': walk}
    print(b, os.path.getsize(OUT + b + '.webp') // 1024, 'KB', 'ref', ref)
acts = {k: {'f': v['frames'], 'ms': v['ms'], 'loop': bool(v.get('loop')), 'still': v.get('still', v['frames'][0])} for k, v in M['actions'].items()}
BM = {'cols': C, 'rows': R, 'cell': S, 'floor': FL, 'ids': [f['id'] for f in M['frames']], 'acts': acts, 'pets': meta}
open(HERE + '/../src/baby_meta.js', 'w', encoding='utf-8').write('  /* 197단계: 유아기 그림 자리표 (build/make_baby.py가 만듦) — baby/<품종>.webp 7×6칸(288), 칸마다 좌우 뒤집어 오른쪽을 봄 */\n  const BABY_META = ' + json.dumps(BM, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('meta', os.path.getsize(HERE + '/../src/baby_meta.js') // 1024, 'KB')
