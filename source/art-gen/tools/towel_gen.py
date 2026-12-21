"""round-06: a towel layer that WRAPS the body (back, shoulders, flank), for one bath stage, as its own transparent layer.
Local ComfyUI only (127.0.0.1:8188), installed models only (SDXL base, IP-Adapter Plus). No download.
SDXL inpaint of the dry cell: mask = the body from the neck down (face left out, paws left out), a little wider than
the coat so the towel can drape. The towel pixels are then cut out (towel colour, inside the mask) -> RGBA layer the
same size as one cell, drawn over the bare dry cell. The pet itself is never replaced.
Usage: python towel_gen.py <sheet@hd.webp> <cell_index> <out_towel.webp> <work_dir> [seed]"""
import sys, os, io, json, time, uuid, urllib.request, urllib.parse
import numpy as np
from PIL import Image
from scipy import ndimage

src, IDX, out, work = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
SEED = int(sys.argv[5]) if len(sys.argv) > 5 else 77
assert not os.path.exists(out), 'never overwrite: ' + out
os.makedirs(work, exist_ok=True)
API = 'http://127.0.0.1:8188'; COLS = 4; G = 1024
POS = ('cute chibi white maltese puppy wrapped in a soft fluffy peach bath towel, the towel is draped over its back and shoulders '
       'and wrapped around its body like a cape, terry cloth texture, folds, head and face uncovered, kawaii mobile game sprite, '
       'clean soft cel shading, plain flat beige background')
NEG = 'photo, realistic, text, watermark, extra legs, extra eyes, two heads, skirt, dress, clothes, blurry, cropped, towel on head'

def post(path, data, ctype='application/json'):
    return json.loads(urllib.request.urlopen(urllib.request.Request(API + path, data=data, headers={'Content-Type': ctype}), timeout=60).read())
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

sheet = Image.open(src).convert('RGBA'); CO = sheet.width // COLS
r, c = divmod(IDX, COLS)
cell = sheet.crop((c * CO, r * CO, (c + 1) * CO, (r + 1) * CO)).resize((G, G), Image.LANCZOS)
A = np.asarray(cell).astype(np.float32); al = A[..., 3] / 255
BG = np.array([239, 230, 214], np.float32)
comp = A[..., :3] * al[..., None] + BG * (1 - al[..., None])
body = al > .5
dark = body & (A[..., :3].sum(-1) < 200)
ys, xs = np.nonzero(dark)
fx0, fx1, fy0, fy1 = xs.min(), xs.max(), ys.min(), ys.max()
fw, fh = fx1 - fx0, fy1 - fy0
yy = np.arange(G)[:, None] * np.ones((1, G)); xx = np.ones((G, 1)) * np.arange(G)[None, :]
bys = np.nonzero(body.any(1))[0]; top, bot = bys.min(), bys.max()
neck = max(fy1 + fh * .25, fy1 + .06 * G);      # below the mouth (baby: pacifier and mouth stay free)
hem =bot - (bot - top) * .2
# round-06 v2: paint a rough towel first (a cape over the back and shoulders, wavy hem), then let SDXL only add
# cloth texture and folds there (img2img inside the mask). Pure inpaint drew flat boxes.
reg = ndimage.binary_dilation(body, iterations=16) & (yy > neck - 25 * np.sin(xx / G * np.pi)) & (yy < hem + 18 * np.sin(xx / 37.0))
reg = ndimage.gaussian_filter(reg.astype(np.float32), 9) > .5
mask = ndimage.binary_dilation(reg, iterations=10)
guide = comp.copy()
shade = np.clip((yy - neck) / max(1, hem - neck), 0, 1)[..., None]
peach = np.array([244, 192, 156], np.float32) * (1 - .12 * shade) + np.array([0, 0, 0], np.float32)
guide[reg] = peach[reg]
cx = (fx0 + fx1) / 2      # soft curved folds hanging from the shoulders (darker bands, not lines)
for k in range(-3, 4):
    xc = cx + k * fw * .55 + (yy - neck) * .18 * k
    band = np.exp(-((xx - xc) / 9.0) ** 2) * reg
    guide = guide * (1 - .13 * band[..., None])
edge = reg & ~ndimage.binary_erosion(reg, iterations=4)      # hem / top edge a little darker
guide[edge] = guide[edge] * .9
Image.fromarray(np.uint8(guide)).save(os.path.join(work, f'guide_{IDX}.png'))
comp_guide = Image.fromarray(np.uint8(guide))
Image.fromarray(np.uint8(comp)).save(os.path.join(work, f'cell_{IDX}.png')); Image.fromarray(np.uint8(mask) * 255).save(os.path.join(work, f'mask_{IDX}.png'))
ref = upload(Image.fromarray(np.uint8(comp)), f'lp_towel_ref{IDX}.png'); gid = upload(comp_guide, f'lp_towel_guide{IDX}.png')
wf = {
  '1': {'class_type': 'CheckpointLoaderSimple', 'inputs': {'ckpt_name': 'sd_xl_base_1.0.safetensors'}, '_meta': {'title': 'SDXL base'}},
  '2': {'class_type': 'LoadImage', 'inputs': {'image': ref}, '_meta': {'title': 'Dry cell'}},
  '3': {'class_type': 'LoadImage', 'inputs': {'image': upload(Image.fromarray(np.uint8(mask) * 255).convert('RGB'), f'lp_towel_mask{IDX}.png')}, '_meta': {'title': 'Towel area'}},
  '4': {'class_type': 'ImageToMask', 'inputs': {'image': ['3', 0], 'channel': 'red'}, '_meta': {'title': 'Mask'}},
  '5': {'class_type': 'IPAdapterUnifiedLoader', 'inputs': {'model': ['1', 0], 'preset': 'PLUS (high strength)'}, '_meta': {'title': 'IP-Adapter loader'}},
  '6': {'class_type': 'IPAdapterAdvanced', 'inputs': {'model': ['5', 0], 'ipadapter': ['5', 1], 'image': ['2', 0], 'weight': 0.45, 'weight_type': 'style transfer',
        'combine_embeds': 'concat', 'start_at': 0.0, 'end_at': 1.0, 'embeds_scaling': 'V only'}, '_meta': {'title': 'Same art style'}},
  '7': {'class_type': 'CLIPTextEncode', 'inputs': {'text': POS, 'clip': ['1', 1]}, '_meta': {'title': 'Prompt'}},
  '8': {'class_type': 'CLIPTextEncode', 'inputs': {'text': NEG, 'clip': ['1', 1]}, '_meta': {'title': 'Negative prompt'}},
  '13': {'class_type': 'LoadImage', 'inputs': {'image': gid}, '_meta': {'title': 'Painted towel guide'}},
  '14': {'class_type': 'VAEEncode', 'inputs': {'pixels': ['13', 0], 'vae': ['1', 2]}, '_meta': {'title': 'Start from the guide'}},
  '9': {'class_type': 'SetLatentNoiseMask', 'inputs': {'samples': ['14', 0], 'mask': ['4', 0]}, '_meta': {'title': 'Only the towel area'}},
  '10': {'class_type': 'KSampler', 'inputs': {'model': ['6', 0], 'positive': ['7', 0], 'negative': ['8', 0], 'latent_image': ['9', 0], 'seed': SEED,
         'steps': 30, 'cfg': 6.0, 'sampler_name': 'dpmpp_2m', 'scheduler': 'karras', 'denoise': float(os.environ.get('LP_DEN', '0.55'))}, '_meta': {'title': 'Draw the towel'}},
  '11': {'class_type': 'VAEDecode', 'inputs': {'samples': ['10', 0], 'vae': ['1', 2]}, '_meta': {'title': 'Decode'}},
  '12': {'class_type': 'SaveImage', 'inputs': {'images': ['11', 0], 'filename_prefix': 'lingopet/towelgen'}, '_meta': {'title': 'Save'}},
}
gen = run(wf, '12').convert('RGB'); gen.save(os.path.join(work, f'gen_{IDX}_s{SEED}.png'))
g = np.asarray(gen).astype(np.float32)
t = mask & ((g[..., 0] - g[..., 2]) > 30) & (np.abs(g - comp).sum(-1) > 30)      # towel colour, where the picture changed
t = ndimage.binary_opening(t, iterations=2); lab, n = ndimage.label(t)
if n: t = lab == (np.argmax(ndimage.sum(t, lab, range(1, n + 1))) + 1)      # the towel = the largest piece
t = ndimage.binary_fill_holes(t)
ta = ndimage.gaussian_filter(t.astype(np.float32), 1.2)
lay = Image.fromarray(np.dstack([np.clip(g, 0, 255).astype(np.uint8), (np.clip(ta, 0, 1) * 255 + .5).astype(np.uint8)]), 'RGBA').resize((CO, CO), Image.LANCZOS)
prev = Image.alpha_composite(cell.resize((CO, CO), Image.LANCZOS), lay); bgp = Image.new('RGBA', prev.size, (239, 230, 214, 255)); bgp.alpha_composite(prev)
bgp.convert('RGB').save(os.path.join(work, f'preview_{IDX}_s{SEED}.png'))
# the layer is drawn over the whole sheet-cell box: one cell, same size as the sheet cell
lay.save(out, 'WEBP', quality=90, method=6)
print(out, lay.size, os.path.getsize(out), 'towel px', int(t.sum()))
