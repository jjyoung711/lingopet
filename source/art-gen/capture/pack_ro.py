"""rollout round-01: pack the DPR3 pair crops (real pixels, not scaled) into JPG sheets <= 480 KB, plus scaled evidence sheets.
Usage: python pack_ro.py <ro1_dir> <out_dir>   (never overwrites)"""
import sys, os, json, io
from PIL import Image
R, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)

def save(im, name):
    p = os.path.join(OUT, name); assert not os.path.exists(p), 'never overwrite'
    for q in (85, 78, 70, 62, 55):
        b = io.BytesIO(); im.save(b, 'JPEG', quality=q)
        if b.tell() <= 480 * 1024: open(p, 'wb').write(b.getvalue()); return p, b.tell(), q
    raise SystemExit('too big ' + name)

crops = json.load(open(os.path.join(R, 'crops', 'crops.json'), encoding='utf-8'))
files = [c['file'] for c in crops if c.get('file')]
for s in range(0, len(files), 4):                     # 4 pairs per sheet, stacked, native pixels
    ims = [Image.open(os.path.join(R, 'crops', f)).convert('RGB') for f in files[s:s + 4]]
    W = Image.new('RGB', (max(i.width for i in ims), sum(i.height for i in ims) + 8 * len(ims)), 'white'); y = 0
    for i in ims: W.paste(i, (0, y)); y += i.height + 8
    print(save(W, f'dpr3_orig_vs_new_{s // 4 + 1:02d}.jpg'))
