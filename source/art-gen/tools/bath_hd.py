"""round-04: sharper bathroom sheet for the trial pet. Local ComfyUI only (127.0.0.1:8188), the approved
RealESRGAN anime6B model. Colour = ESRGAN x4 of the colour-bled sheet, Lanczos down to x2.
Alpha = the original alpha, Lanczos x2 then re-steepened so edges stay as crisp as the original.
The source sheet is only read; the result is written to a NEW file (<name>@2x.webp).
Usage: python bath_hd.py <in.webp> <out.webp>"""
import sys, os, io, json, time, uuid, urllib.request
import numpy as np
from PIL import Image
from scipy import ndimage

src, out = sys.argv[1:3]
assert not os.path.exists(out), 'never overwrite: ' + out
API = 'http://127.0.0.1:8188'
im = Image.open(src).convert('RGBA'); a = np.asarray(im)
valid = a[..., 3] > 8
idx = ndimage.distance_transform_edt(~valid, return_distances=False, return_indices=True)
bled = Image.fromarray(a[..., :3][idx[0], idx[1]])

def post(path, data, ctype):
    req = urllib.request.Request(API + path, data=data, headers={'Content-Type': ctype})
    return json.loads(urllib.request.urlopen(req, timeout=60).read())

buf = io.BytesIO(); bled.save(buf, 'PNG'); b = uuid.uuid4().hex
name = 'lp_bath_' + b[:8] + '.png'
body = (f'--{b}\r\nContent-Disposition: form-data; name="image"; filename="{name}"\r\nContent-Type: image/png\r\n\r\n').encode() + buf.getvalue() + \
       (f'\r\n--{b}\r\nContent-Disposition: form-data; name="overwrite"\r\n\r\ntrue\r\n--{b}--\r\n').encode()
up = post('/upload/image', body, 'multipart/form-data; boundary=' + b)
wf = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'workflows', 'sheet_esrgan_x4.json')))
wf['2']['inputs']['image'] = up['name']; wf['6']['inputs']['filename_prefix'] = 'lingopet/bath_esr'
pid = post('/prompt', json.dumps({'prompt': wf}).encode(), 'application/json')['prompt_id']
for _ in range(600):
    h = json.loads(urllib.request.urlopen(f'{API}/history/{pid}', timeout=30).read())
    if pid in h and h[pid].get('outputs'): break
    time.sleep(1)
img = h[pid]['outputs']['6']['images'][0]
q = urllib.parse.urlencode({'filename': img['filename'], 'subfolder': img['subfolder'], 'type': img['type']})
x4 = Image.open(io.BytesIO(urllib.request.urlopen(f'{API}/view?{q}', timeout=60).read())).convert('RGB')
W, H = im.size
rgb = x4.resize((W * 2, H * 2), Image.LANCZOS)
al = np.asarray(Image.fromarray(a[..., 3]).resize((W * 2, H * 2), Image.LANCZOS)).astype(np.float32) / 255
al = np.clip((al - .5) * 1.6 + .5, 0, 1)            # steepen the doubled edge back to the original width
al[al < .02] = 0
res = np.dstack([np.asarray(rgb), (al * 255 + .5).astype(np.uint8)])
Image.fromarray(res, 'RGBA').save(out, 'WEBP', quality=92, method=6)
print(out, (W * 2, H * 2), os.path.getsize(out))
