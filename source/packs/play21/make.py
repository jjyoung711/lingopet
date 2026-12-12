"""245단계: 놀이 동작 시트 21장 (GPT, 흰 바탕 3열×2행·512칸) → 투명 배경 · 384칸 webp + 칸마다 몸 범위(가운데 x · 발 y · 위 y · 너비)
   결과: build/play/{품종}-{b|y}.webp 와 build/play/meta.json"""
import os, json, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = HERE + '/src'; OUT = '/home/claude/hub/build/play'
import importlib.util
sp = importlib.util.spec_from_file_location('seg', HERE + '/seg.py')
MAP = {
  'adult/cats/british_shorthair': ('british', 'y'), 'adult/cats/korean_shorthair': ('korshort', 'y'), 'adult/cats/ragdoll': ('ragdoll', 'y'), 'adult/cats/siamese': ('siamese', 'y'),
  'adult/dogs/golden_retriever': ('golden', 'y'), 'adult/dogs/italian_greyhound': ('greyhound', 'y'), 'adult/dogs/jack_russell_terrier': ('jrt', 'y'), 'adult/dogs/maltese': ('maltese', 'y'),
  'adult/dogs/pomeranian': ('pom', 'y'), 'adult/dogs/shih_tzu': ('shihtzu', 'y'), 'adult/dogs/yorkshire_terrier': ('yorkie', 'y'),
  'adult/hamsters/dwarf_hamster': ('djungarian', 'y'), 'adult/hamsters/golden_hamster': ('hamster', 'y'),
  'adult/rabbits/lop_eared_rabbit': ('lop', 'y'), 'adult/rabbits/mini_rex': ('minirex', 'y'),
  'baby/capybara': ('capybara', 'b'), 'baby/giant_panda': ('panda', 'b'), 'baby/red_panda': ('red_panda', 'b'),
  'young/capybara': ('capybara', 'y'), 'young/giant_panda': ('panda', 'y'), 'young/red_panda': ('red_panda', 'y'),
}
CELL = 384
REF = {'lop@y': 2}      # 크기 기준 자세: 보통은 5(기쁘게 앉음). 롭이어는 5가 엎드림이라 2(앉음)
def main():
    os.makedirs(OUT, exist_ok=True)
    # the cutter from seg.py
    import seg as SEG
    meta = {}
    for rel, (pid, st) in MAP.items():
        im = SEG.cut(SRC + '/' + rel + '.png')            # RGBA 1536×1024
        im = im.resize((CELL * 3, CELL * 2), Image.LANCZOS)
        a = np.asarray(im)[:, :, 3]
        poses = []; areas = []
        for k in range(6):
            c, r = k % 3, k // 3
            m = a[r * CELL:(r + 1) * CELL, c * CELL:(c + 1) * CELL] > 110
            ys, xs = np.where(m)
            x0, x1, y0, y1 = int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())
            poses.append([round((x0 + x1) / 2, 1), y1 + 1, y0, x1 - x0 + 1])      # 가운데 x · 발 y · 위 y · 너비 (칸 좌표)
            areas.append(int(m.sum()))
        f = f'play/{pid}-{st}.webp'
        im.save('/home/claude/hub/build/' + f, 'WEBP', quality=86, method=6)
        meta[pid + '@' + st] = {'f': f, 'c': CELL, 'p': poses, 'r': REF.get(pid + '@' + st, 5)}      # m = 자세 6개 몸 넓이의 가운데 값 (크기 맞춤용)
        print(pid, st, os.path.getsize('/home/claude/hub/build/' + f) // 1024, 'KB')
    json.dump(meta, open(OUT + '/meta.json', 'w'), separators=(',', ':'))
    # 방에서 보이는 몸 = rm-dog 상자 (청년), 아기 시트(카피바라·판다·레서판다 아기)는 상자의 70%쯤 — 깨어 있는 펫을 화면에서 재어 확인한 값
    cal = {'y': [0.5, 1.0, 1.0, 1.0], 'b': [0.49, 1.0, 0.705, 0.68]}
    open('/home/claude/hub/src/play_meta.js', 'w').write(
        "  /* 245단계: 놀이 동작 시트 (packs/play21/make.py가 만듦) — 품종@단계 → 그림 · 칸 크기 · 자세 6개의 [가운데 x, 발 y, 위 y, 너비] (칸 좌표) · r = 크기 기준 자세\n"
        "     0 놀 준비 · 1 뛰어오름 · 2 웅크림·잡기 · 3 앞발·놀이 · 4 뒹굴기 · 5 기쁨\n"
        "     PLAY_CAL: 방에서 보이는 몸의 [가운데 x, 발 y, 키, 너비] (rm-dog 상자 비율) */\n"
        "  const PLAY_ART = " + json.dumps(meta, separators=(',', ':')) + ";\n"
        "  const PLAY_CAL = " + json.dumps(cal, separators=(',', ':')) + ";\n")
if __name__ == '__main__': main()
