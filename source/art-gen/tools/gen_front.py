"""stage 8 turn pilot: the one missing key pose of a turn (facing the viewer, standing, same feet line) for any pet, from the
pet's ORIGINAL room idle cell. Local ComfyUI only (127.0.0.1:8188), existing models only (same graph as gen_pose.py:
SDXL base + IP-Adapter Plus on the original cell + ControlNet union canny of the guide + img2img of the guide).
Guide = the idle cell blended with its own mirror about the body centre (a symmetric ghost of the same colours/size).
Usage: python gen_front.py <trial_root> <breed> <cell_index> <out_dir> <denoise> <ip_weight> <cn_strength> <prompt> <seed> [<seed> ...]"""
import sys, json, time, uuid, urllib.request, os, numpy as np
from PIL import Image
URL = 'http://127.0.0.1:8188'
T, BREED, CELL, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]; den, ipw, cns = map(float, sys.argv[5:8]); WHO = sys.argv[8]; seeds = [int(s) for s in sys.argv[9:]]
os.makedirs(OUT, exist_ok=True); BG = (236, 222, 196)
sheet = Image.open(os.environ.get('LP_SHEET') or f'{T}/pets/{BREED}.webp').convert('RGBA'); NC = int(os.environ.get('LP_COLS', '3')); cs = sheet.width // NC      # LP_SHEET/LP_COLS: baby sheets (baby/<pet>.webp, 7 columns)
cell = sheet.crop(((CELL % NC) * cs, (CELL // NC) * cs, (CELL % NC + 1) * cs, (CELL // NC + 1) * cs)).resize((1024, 1024), Image.LANCZOS)
a = np.asarray(cell).astype(float); ys, xs = np.nonzero(a[..., 3] > 128); cx = int((xs.min() + xs.max()) / 2)
top, bot = ys.min(), ys.max(); neck = int(top + float(os.environ.get('LP_NECK', '.52')) * (bot - top)); fx = int(np.percentile(xs[ys > neck], 72))      # chest = front of the 3/4 body
body = a.copy(); body[:neck] = 0; w = min(fx, 1024 - fx); fb = np.zeros_like(a); fb[:, fx:fx + w] = body[:, fx:fx + w]; fb[:, fx - w:fx] = body[:, fx:fx + w][:, ::-1]      # front half mirrored: chest + both forelegs
head = a.copy(); head[neck + 40:] = 0
from scipy import ndimage
lab, _ = ndimage.label(head[..., 3] > 60); L = a[..., :3] @ [.299, .587, .114]; eye = (L < 70) & (lab > 0); ids = np.unique(lab[eye]); head[..., 3] *= np.isin(lab, ids[ids > 0])      # only the part holding the eyes
ey, ex = np.nonzero(eye & (np.arange(1024)[:, None] < neck)); ec, ed = (ex.min() + ex.max()) / 2, ex.max() - ex.min(); R = float(os.environ.get('LP_HEADR', '1.3')) * ed
head[:, :int(max(0, ec - R))] = 0; head[:, int(min(1024, ec + R)):] = 0      # a tail touching the head stays out
hy, hx = np.nonzero(head[..., 3] > 128); hc = int((hx.min() + hx.max()) / 2) if not os.environ.get('LP_GSYM') else int(ec)      # LP_GSYM: centre on the eyes
g = np.roll(fb, 512 - fx, axis=1); hh = np.roll(head, 512 - hc, axis=1); m = hh[..., 3:] / 255.; g = hh * m + g * (1 - m); g[..., 3] = np.maximum(hh[..., 3], np.roll(fb, 512 - fx, axis=1)[..., 3])      # head centred over the chest
if os.environ.get('LP_GSYM'): g[:, 512:] = g[:, 511::-1]      # LP_GSYM=1: guide made exactly symmetric from its left half (near eye), so the face turns to the viewer
gi = Image.fromarray(np.clip(g, 0, 255).astype(np.uint8)); guide = Image.new('RGBA', (1024, 1024), tuple(int(v) for v in os.environ.get('LP_GBG', '236,222,196').split(',')) + (255,)); guide.alpha_composite(gi)      # LP_GBG: guide backdrop
ref = Image.new('RGBA', (1024, 1024), BG + (255,)); ref.alpha_composite(cell)
gp, rp = f'{OUT}/guide_{BREED}.png', f'{OUT}/ref_{BREED}.png'; guide.convert('RGB').save(gp); ref.convert('RGB').save(rp)
POS = (f'cute chibi {WHO}, same character, front view facing the viewer, {os.environ.get('LP_STANCE', 'standing on four legs')}, symmetrical, both eyes visible, '
       'kawaii mobile game sprite, clean soft cel shading, smooth edges, plain flat beige background, full body, centered')
NEG = 'photo, realistic, text, watermark, extra legs, extra eyes, two heads, side view, blurry, jpeg artifacts, thick black outline, shadow on ground, cropped'
def post(path, data, ctype='application/json'):
    return json.loads(urllib.request.urlopen(urllib.request.Request(URL + path, data=data, headers={'Content-Type': ctype}), timeout=60).read())
def upload(p):
    b = uuid.uuid4().hex; name = 'lp8f_' + os.path.basename(p)
    body = (f'--{b}\r\nContent-Disposition: form-data; name="image"; filename="{name}"\r\nContent-Type: image/png\r\n\r\n').encode() + open(p, 'rb').read() + \
           f'\r\n--{b}\r\nContent-Disposition: form-data; name="overwrite"\r\n\r\ntrue\r\n--{b}--\r\n'.encode()
    return post('/upload/image', body, f'multipart/form-data; boundary={b}')['name']
G0, R0 = upload(gp), upload(rp)
def graph(seed):
    return {
      '1': {'class_type': 'CheckpointLoaderSimple', 'inputs': {'ckpt_name': 'sd_xl_base_1.0.safetensors'}, '_meta': {'title': 'SDXL base'}},
      '2': {'class_type': 'LoadImage', 'inputs': {'image': G0}, '_meta': {'title': 'Symmetric guide'}},
      '3': {'class_type': 'LoadImage', 'inputs': {'image': R0}, '_meta': {'title': 'Original idle cell (reference)'}},
      '4': {'class_type': 'IPAdapterUnifiedLoader', 'inputs': {'model': ['1', 0], 'preset': 'PLUS (high strength)'}, '_meta': {'title': 'IP-Adapter loader'}},
      '5': {'class_type': 'IPAdapterAdvanced', 'inputs': {'model': ['4', 0], 'ipadapter': ['4', 1], 'image': ['3', 0], 'weight': ipw, 'weight_type': 'style transfer',
            'combine_embeds': 'concat', 'start_at': 0.0, 'end_at': 1.0, 'embeds_scaling': 'V only'}, '_meta': {'title': 'Keep the original look'}},
      '6': {'class_type': 'CLIPTextEncode', 'inputs': {'text': POS, 'clip': ['1', 1]}, '_meta': {'title': 'Prompt'}},
      '7': {'class_type': 'CLIPTextEncode', 'inputs': {'text': NEG, 'clip': ['1', 1]}, '_meta': {'title': 'Negative prompt'}},
      '8': {'class_type': 'ControlNetLoader', 'inputs': {'control_net_name': 'controlnet-union-sdxl-promax.safetensors'}, '_meta': {'title': 'ControlNet union'}},
      '9': {'class_type': 'SetUnionControlNetType', 'inputs': {'control_net': ['8', 0], 'type': 'canny/lineart/anime_lineart/mlsd'}, '_meta': {'title': 'Edges mode'}},
      '10': {'class_type': 'Canny', 'inputs': {'image': ['2', 0], 'low_threshold': 0.05, 'high_threshold': 0.18}, '_meta': {'title': 'Guide edges'}},
      '11': {'class_type': 'ControlNetApplyAdvanced', 'inputs': {'positive': ['6', 0], 'negative': ['7', 0], 'control_net': ['9', 0], 'image': ['10', 0],
             'strength': cns, 'start_percent': 0.0, 'end_percent': 0.6}, '_meta': {'title': 'Follow the guide outline'}},
      '12': {'class_type': 'VAEEncode', 'inputs': {'pixels': ['2', 0], 'vae': ['1', 2]}, '_meta': {'title': 'Start from the guide'}},
      '13': {'class_type': 'KSampler', 'inputs': {'model': ['5', 0], 'positive': ['11', 0], 'negative': ['11', 1], 'latent_image': ['12', 0], 'seed': seed,
             'steps': 30, 'cfg': 6.0, 'sampler_name': 'dpmpp_2m', 'scheduler': 'karras', 'denoise': den}, '_meta': {'title': 'Draw the front pose'}},
      '14': {'class_type': 'VAEDecode', 'inputs': {'samples': ['13', 0], 'vae': ['1', 2]}, '_meta': {'title': 'Decode'}},
      '15': {'class_type': 'SaveImage', 'inputs': {'images': ['14', 0], 'filename_prefix': 'lp8_front'}, '_meta': {'title': 'Save'}},
    }
for sd in seeds:
    pid = post('/prompt', json.dumps({'prompt': graph(sd), 'client_id': 'lp8f'}).encode())['prompt_id']; t0 = time.time()
    while True:
        time.sleep(3); h = json.loads(urllib.request.urlopen(f'{URL}/history/{pid}', timeout=30).read())
        if pid in h:
            st = h[pid].get('status', {})
            if st.get('status_str') == 'error': print('ERROR', json.dumps(st)[:800]); sys.exit(1)
            o = h[pid]['outputs'].get('15', {}).get('images', [])
            if o:
                q = f"filename={o[0]['filename']}&subfolder={o[0]['subfolder']}&type={o[0]['type']}"
                p = f'{OUT}/front_{BREED}_d{den}_s{sd}.png'; assert not os.path.exists(p); open(p, 'wb').write(urllib.request.urlopen(f'{URL}/view?{q}', timeout=60).read())
                print('seed', sd, round(time.time() - t0), 's', flush=True); break
        if time.time() - t0 > 900: print('timeout', sd); break
