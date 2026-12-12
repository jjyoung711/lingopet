"""172단계: 머리띠·미니 갓 착용 보정(LingoPet_Headwear_Fit.zip의 acc/fit-v3) → 앱의 acc/fit-v3

   원본 패키지는 품종 × 종류(e 표정 · f 방 동작 · w 공원 산책) × 장식 5개마다 그림 한 장(모두 255장)이라
   아티팩트 한 버전에 담을 수 있는 파일 수(512)를 넘음 → 품종마다 두 장으로 다시 묶음 (그림 내용·좌표는 그대로)
     <품종>-ef.webp : 표정(e) + 방 동작(f) 칸 (방·상점·돌봄)
     <품종>-w.webp  : 공원 산책(w) 칸 (산책할 때만)
   data.js의 칸 좌표 [page, sx, sy, w, h, left, top, nw, nh]는 묶은 장 안의 위치로 바꿔 씀 (page=0, sy += 그 장이 시작하는 높이)
   render.js는 패키지 것을 그대로 씀
"""
import json, os, shutil, subprocess
from PIL import Image

SRC = '/home/claude/hw_fit/acc/fit-v3/'
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = HERE + '/acc/fit-v3/'
if os.path.isdir(OUT): shutil.rmtree(OUT)
os.makedirs(OUT)
raw = open(SRC + 'data.js', encoding='utf-8').read()
D = json.loads(raw[raw.index('{'):raw.rindex('}') + 1])
GAP = 2
n_in = n_out = 0
for pet, P in D['pets'].items():
    for group, kinds in (('ef', ('e', 'f')), ('w', ('w',))):
        pages, place = [], {}                    # (파일 이름) → 묶은 장의 y
        for k in kinds:
            for sh in P.get(k) or []:
                if not sh: continue
                for name, w, h in sh['p']:
                    if name in place: continue
                    place[name] = sum(p[2] for p in pages) + GAP * len(pages); pages.append((name, w, h))
        if not pages: continue
        W = max(p[1] for p in pages); H = sum(p[2] for p in pages) + GAP * (len(pages) - 1)
        assert H < 16000, (pet, group, H)
        sheet = Image.new('RGBA', (W, H))
        for name, w, h in pages:
            im = Image.open(SRC + name).convert('RGBA'); assert im.size == (w, h), (name, im.size, w, h)
            sheet.alpha_composite(im, (0, place[name])); n_in += 1
        fname = f'{pet}-{group}.webp'
        sheet.save(OUT + fname, 'WEBP', quality=90, alpha_quality=100, method=6); n_out += 1
        for k in kinds:
            for sh in P.get(k) or []:
                if not sh: continue
                old = sh['p']
                sh['f'] = [None if r is None else [0, r[1], r[2] + place[old[r[0]][0]]] + r[3:] for r in sh['f']]
                sh['p'] = [[fname, W, H]]
shutil.copy(SRC + 'render.js', OUT + 'render.js'); shutil.copy(SRC + 'gat-icon.webp', OUT + 'gat-icon.webp')
open(OUT + 'data.js', 'w', encoding='utf-8').write('window.LingoHeadFitData=' + json.dumps(D, separators=(',', ':')) + ';\n')
print('pages in', n_in, '→ sheets', n_out, '| files', len(os.listdir(OUT)), '| MB', round(sum(os.path.getsize(OUT + f) for f in os.listdir(OUT)) / 1e6, 1))
