"""List every clip sheet: grid, cell size, alpha. Usage: python clip_survey.py <root>"""
import re, sys, json
from PIL import Image
t = sys.argv[1]
s = open(t + '/source/src/clip_meta.js', encoding='utf-8').read()
out = {}
for m in re.finditer(r'"(\w+)": \{"img": "([^"]+)", "cols": (\d+), "rows": (\d+)', s):
    k, img, c, r = m.groups()
    im = Image.open(t + '/' + img)
    out[k] = dict(img=img, cols=int(c), rows=int(r), size=im.size, cell=im.size[0] // int(c), mode=im.mode)
    print(k, img, c, r, im.size, im.size[0] // int(c), im.mode)
json.dump(out, open(t + '/source/art-gen/hd-trial/clip_survey.json', 'w'), indent=1)
