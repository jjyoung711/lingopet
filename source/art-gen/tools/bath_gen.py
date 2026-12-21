"""round-05: bathroom sheet with generated detail for the trial pet. Local ComfyUI only (127.0.0.1:8188),
models already installed (RealESRGAN anime6B, SDXL base, IP-Adapter Plus, ControlNet Union). No download.
Per cell: ESRGAN x4 base -> SDXL img2img at 1024 (low denoise, canny ControlNet on the original cell, IP-Adapter
reference = the original idle cell) so fur shading is redrawn at full size, not only enlarged.
Shape stays the original: alpha = the original cell alpha (Lanczos + re-steepened); a 6px rim keeps the ESRGAN colour.
Also writes the towel alone (orange towel pixels of the towel cell) as its own layer.
Sources are only read; outputs are NEW files (assert).
Usage: python bath_gen.py <in.webp> <out_sheet.webp> <out_towel.webp> <cell_out> <work_dir>"""
import sys, os, io, json, time, uuid, urllib.request, urllib.parse
import numpy as np
from PIL import Image
from scipy import ndimage

src, out, out_towel, CO, work = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), sys.argv[5]
for p in (out, out_towel): assert not os.path.exists(p), 'never overwrite: ' + p
os.makedirs(work, exist_ok=True)
API = 'http://127.0.0.1:8188'
COLS, ROWS, CELL = 4, 3, 224
POS = ('cute chibi white maltese puppy, same character, fluffy white fur with soft grey-blue shading and fine fur strands, '
       'big round glossy black eyes, small black nose, small pink tongue, kawaii mobile game sprite, clean soft cel shading, '
       'smooth edges, plain flat beige background')
NEG = 'photo, realistic, text, watermark, extra legs, extra eyes, two heads, blurry, jpeg artifacts, thick black outline, grey fur, cropped'

def post(path, data, ctype='application/json'):
    req = urllib.request.Request(API + path, data=data, headers={'Content-Type': ctype})
    return json.loads(urllib.request.urlopen(req, timeout=60).read())
def upload(img, name):
    buf = io.BytesIO(); img.save(buf, 'PNG'); b = uuid.uuid4().hex
    body = (f'--{b}\r\nContent-Disposition: form-data; name="image"; filename="{name}"\r\nContent-Type: image/png\r\n\r\n').encode() + buf.getvalue() + \
           f'\r\n--{b}\r\nContent-Disposition: form-data; name="overwrite"\r\n\r\ntrue\r\n--{b}--\r\n'.encode()
    return post('/upload/image', body, f'multipart/form-data; boundary={b}')['name']
def run(wf, node):
    pid = post('/prompt', json.dumps({'prompt': wf, 'client_id': 'lp'}).encode())['prompt_id']; t0 = time.time()
    while time.time() - t0 < 900:
        time.sleep(2)
        h = json.loads(urllib.request.urlopen(f'{API}/history/{pid}', timeout=30).read())
        if pid in h:
            if h[pid].get('status', {}).get('status_str') == 'error': raise SystemExit('ERROR ' + json.dumps(h[pid]['status'])[:600])
            ims = h[pid]['outputs'].get(node, {}).get('images', [])
            if ims:
                q = urllib.parse.urlencode({k: ims[0][k] for k in ('filename', 'subfolder', 'type')})
                return Image.open(io.BytesIO(urllib.request.urlopen(f'{API}/view?{q}', timeout=60).read()))
    raise SystemExit('timeout')

sheet = Image.open(src).convert('RGBA'); A = np.asarray(sheet)
valid = A[..., 3] > 8
idx = ndimage.distance_transform_edt(~valid, return_distances=False, return_indices=True)
bled = Image.fromarray(A[..., :3][idx[0], idx[1]])
esr_wf = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'workflows', 'sheet_esrgan_x4.json'), encoding='utf-8'))
esr_wf['2']['inputs']['image'] = upload(bled, 'lp_bathgen_sheet.png'); esr_wf['6']['inputs']['filename_prefix'] = 'lingopet/bathgen_esr'
x4 = run(esr_wf, '6').convert('RGB'); x4.save(os.path.join(work, 'esr_x4.png'))
BG = np.array([239, 230, 214], np.float32)
ref_cell = Image.fromarray(np.uint8(A[0:CELL, 0:CELL, :3] * (A[0:CELL, 0:CELL, 3:] / 255) + BG * (1 - A[0:CELL, 0:CELL, 3:] / 255))).resize((1024, 1024), Image.LANCZOS)
ref = upload(ref_cell, 'lp_bathgen_ref.png')

def graph(guide, edge, seed, den):
    return {
      '1': {'class_type': 'CheckpointLoaderSimple', 'inputs': {'ckpt_name': 'sd_xl_base_1.0.safetensors'}, '_meta': {'title': 'SDXL base'}},
      '2': {'class_type': 'LoadImage', 'inputs': {'image': guide}, '_meta': {'title': 'Upscaled cell'}},
      '3': {'class_type': 'LoadImage', 'inputs': {'image': ref}, '_meta': {'title': 'Original idle (reference)'}},
      '16': {'class_type': 'LoadImage', 'inputs': {'image': edge}, '_meta': {'title': 'Original cell (edges)'}},
      '4': {'class_type': 'IPAdapterUnifiedLoader', 'inputs': {'model': ['1', 0], 'preset': 'PLUS (high strength)'}, '_meta': {'title': 'IP-Adapter loader'}},
      '5': {'class_type': 'IPAdapterAdvanced', 'inputs': {'model': ['4', 0], 'ipadapter': ['4', 1], 'image': ['3', 0], 'weight': 0.5, 'weight_type': 'style transfer',
            'combine_embeds': 'concat', 'start_at': 0.0, 'end_at': 1.0, 'embeds_scaling': 'V only'}, '_meta': {'title': 'Keep the original look'}},
      '6': {'class_type': 'CLIPTextEncode', 'inputs': {'text': POS, 'clip': ['1', 1]}, '_meta': {'title': 'Prompt'}},
      '7': {'class_type': 'CLIPTextEncode', 'inputs': {'text': NEG, 'clip': ['1', 1]}, '_meta': {'title': 'Negative prompt'}},
      '8': {'class_type': 'ControlNetLoader', 'inputs': {'control_net_name': 'controlnet-union-sdxl-promax.safetensors'}, '_meta': {'title': 'ControlNet union'}},
      '9': {'class_type': 'SetUnionControlNetType', 'inputs': {'control_net': ['8', 0], 'type': 'canny/lineart/anime_lineart/mlsd'}, '_meta': {'title': 'Edges mode'}},
      '10': {'class_type': 'Canny', 'inputs': {'image': ['16', 0], 'low_threshold': 0.05, 'high_threshold': 0.18}, '_meta': {'title': 'Cell edges'}},
      '11': {'class_type': 'ControlNetApplyAdvanced', 'inputs': {'positive': ['6', 0], 'negative': ['7', 0], 'control_net': ['9', 0], 'image': ['10', 0],
             'strength': 0.75, 'start_percent': 0.0, 'end_percent': 0.9}, '_meta': {'title': 'Keep every line'}},
      '12': {'class_type': 'VAEEncode', 'inputs': {'pixels': ['2', 0], 'vae': ['1', 2]}, '_meta': {'title': 'Start from the cell'}},
      '13': {'class_type': 'KSampler', 'inputs': {'model': ['5', 0], 'positive': ['11', 0], 'negative': ['11', 1], 'latent_image': ['12', 0], 'seed': seed,
             'steps': 30, 'cfg': 5.0, 'sampler_name': 'dpmpp_2m', 'scheduler': 'karras', 'denoise': den}, '_meta': {'title': 'Redraw detail'}},
      '14': {'class_type': 'VAEDecode', 'inputs': {'samples': ['13', 0], 'vae': ['1', 2]}, '_meta': {'title': 'Decode'}},
      '15': {'class_type': 'SaveImage', 'inputs': {'images': ['14', 0], 'filename_prefix': 'lingopet/bathgen'}, '_meta': {'title': 'Save'}},
    }

DEN = float(os.environ.get('LP_DEN', '0.32'))
ONLY = [int(x) for x in os.environ.get('LP_ONLY', '').split(',') if x]      # test a few cells only (no sheet written)
res = np.zeros((ROWS * CO, COLS * CO, 4), np.uint8)
towel = None
for i in range(COLS * ROWS):
    r, c = divmod(i, COLS)
    cell = A[r * CELL:(r + 1) * CELL, c * CELL:(c + 1) * CELL]
    al0 = cell[..., 3].astype(np.float32) / 255
    if al0.max() == 0 or (ONLY and i not in ONLY): continue
    big = np.asarray(x4.crop((c * CELL * 4, r * CELL * 4, (c + 1) * CELL * 4, (r + 1) * CELL * 4)).resize((1024, 1024), Image.LANCZOS)).astype(np.float32)
    alb = np.asarray(Image.fromarray(cell[..., 3]).resize((1024, 1024), Image.LANCZOS)).astype(np.float32)[..., None] / 255
    guide = Image.fromarray(np.uint8(big * alb + BG * (1 - alb)))
    edge = Image.fromarray(np.uint8(cell[..., :3] * al0[..., None] + BG * (1 - al0[..., None]))).resize((1024, 1024), Image.LANCZOS)
    gen = run(graph(upload(guide, f'lp_bathgen_g{i}.png'), upload(edge, f'lp_bathgen_e{i}.png'), 500 + i, DEN), '15').convert('RGB')
    gen.save(os.path.join(work, f'gen_{i:02d}_d{DEN}.png')); guide.save(os.path.join(work, f'guide_{i:02d}.png'))
    g = np.asarray(gen.resize((CO, CO), Image.LANCZOS)).astype(np.float32)
    e = np.asarray(Image.fromarray(np.uint8(big)).resize((CO, CO), Image.LANCZOS)).astype(np.float32)
    al = np.asarray(Image.fromarray(cell[..., 3]).resize((CO, CO), Image.LANCZOS)).astype(np.float32) / 255
    al = np.clip((al - .5) * 1.6 + .5, 0, 1); al[al < .02] = 0
    inner = ndimage.distance_transform_edt(al > .5)
    m = np.clip((inner - 3) / 6, 0, 1)[..., None]      # generated colour inside, ESRGAN colour on the 6px rim (no beige halo)
    rgb = g * m + e * (1 - m)
    res[r * CO:(r + 1) * CO, c * CO:(c + 1) * CO] = np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), (al * 255 + .5).astype(np.uint8)])
    print('cell', i, 'done', flush=True)
    if i == 10:      # towel cell: keep only the orange towel as its own layer
        rr, gg, bb = [rgb[..., k] for k in range(3)]
        t = ((rr - bb) > 38) & (al > .02)
        t = ndimage.binary_opening(t, iterations=2); t = ndimage.binary_fill_holes(t)
        ta = (ndimage.gaussian_filter(t.astype(np.float32), 1.0) * al)
        towel = np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), (ta * 255 + .5).astype(np.uint8)])
if ONLY: raise SystemExit('test cells only')
Image.fromarray(res, 'RGBA').save(out, 'WEBP', quality=90, method=6)
Image.fromarray(towel, 'RGBA').save(out_towel, 'WEBP', quality=90, method=6)
print(out, res.shape, os.path.getsize(out), out_towel, os.path.getsize(out_towel))
