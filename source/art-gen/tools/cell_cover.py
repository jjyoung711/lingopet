"""Alpha coverage of every clip cell: original vs @2x, and which clip sequences use empty cells.
Usage: python cell_cover.py <root>"""
import sys, re, json
import numpy as np
from PIL import Image
t = sys.argv[1]
a = np.asarray(Image.open(t + '/clips/maltese.webp').convert('RGBA'))[..., 3]
b = np.asarray(Image.open(t + '/clips/maltese@2x.webp').convert('RGBA'))[..., 3]
C, R = 6, 8
ca = a.shape[1] // C; cb = b.shape[1] // C
cov = []
for i in range(C * R):
    x, y = i % C, i // C
    pa = (a[y * ca:(y + 1) * ca, x * ca:(x + 1) * ca] > 8).mean(); pb = (b[y * cb:(y + 1) * cb, x * cb:(x + 1) * cb] > 8).mean()
    cov.append((i, round(float(pa), 3), round(float(pb), 3)))
print('cells (i, orig, 2x):', cov)
s = open(t + '/source/src/clip_meta.js', encoding='utf-8').read()
m = re.search(r'"maltese": (\{.*?\}\}?\}?)\s*,\s*"', s, re.S)
i0 = s.index('"maltese": {'); depth = 0
for j in range(i0 + len('"maltese": '), len(s)):
    if s[j] == '{': depth += 1
    elif s[j] == '}':
        depth -= 1
        if depth == 0: break
meta = json.loads(s[i0 + len('"maltese": '):j + 1])
print('seq', meta['seq']); print('ms', meta['ms'])
empty = {i for i, pa, pb in cov if pa < 0.01}
for k, q in meta['seq'].items():
    bad = [f for f in q if f in empty]
    if bad: print('EMPTY cells in', k, bad)
