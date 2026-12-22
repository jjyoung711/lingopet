"""stage 8 pilot: fill ONLY the neck/shoulder gap between the original panda head and the crouching body with local ComfyUI
(SDXL base inpaint + IP-Adapter Plus, reference = original panda cell 0), then put the original head pixels back on top,
so the face/eyes/ears stay exactly the original. Alpha = candidate body silhouette union head.
Usage: python panda_seam_inpaint.py <trial_root> <dir_with_swap_i.png> <i> <seed> [denoise]"""
import sys, os, json, time, uuid, urllib.request, numpy as np
from PIL import Image
from scipy import ndimage
URL = 'http://127.0.0.1:8188'
T, D, I, SEED = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); DEN = float(sys.argv[5]) if len(sys.argv) > 5 else 1.0
BG = (236, 222, 196)
sw = Image.open(f'{D}/swap_{I}.png').convert('RGBA'); hd = Image.open(f'{D}/head_{I}.png').convert('RGBA'); sil = np.asarray(Image.open(f'{D}/sil_{I}.png')) > 128
A = np.asarray(sw)[..., 3] > 128; HA = np.asarray(hd)[..., 3] > 128
gap = sil & ~A                                                        # inside the body outline but now empty
mask = ndimage.binary_dilation(gap, iterations=10) & ~ndimage.binary_erosion(HA, iterations=4)      # gap + a soft band, never the head core
img = Image.new('RGBA', sw.size, BG + (255,)); img.alpha_composite(sw); img = img.convert('RGB')
img.save(f'{D}/inp_in_{I}.png'); Image.fromarray((mask * 255).astype(np.uint8)).save(f'{D}/inp_mask_{I}.png')
ref = Image.new('RGBA', (512, 512), BG + (255,)); ref.alpha_composite(Image.open(T + '/pets/panda.webp').convert('RGBA').crop((0, 0, 512, 512))); ref.convert('RGB').save(f'{D}/ref.png')

def post(path, data, ctype='application/json'):
    return json.loads(urllib.request.urlopen(urllib.request.Request(URL + path, data=data, headers={'Content-Type': ctype}), timeout=60).read())
def upload(p):
    b = uuid.uuid4().hex; name = 'lp8_' + os.path.basename(p)
    body = (f'--{b}\r\nContent-Disposition: form-data; name="image"; filename="{name}"\r\nContent-Type: image/png\r\n\r\n').encode() + open(p, 'rb').read() + \
           f'\r\n--{b}\r\nContent-Disposition: form-data; name="overwrite"\r\n\r\ntrue\r\n--{b}--\r\n'.encode()
    return post('/upload/image', body, f'multipart/form-data; boundary={b}')['name']
ui, um, ur = upload(f'{D}/inp_in_{I}.png'), upload(f'{D}/inp_mask_{I}.png'), upload(f'{D}/ref.png')
POS = 'cute chibi baby panda, crouching, black shoulders and front legs, cream white body, soft painted texture, kawaii mobile game sprite, soft cel shading, plain flat beige background'
NEG = 'photo, realistic, text, watermark, extra head, extra eyes, extra ears, extra legs, outline, blurry, shadow'
G = {
 '1': {'class_type': 'CheckpointLoaderSimple', 'inputs': {'ckpt_name': 'sd_xl_base_1.0.safetensors'}, '_meta': {'title': 'SDXL base'}},
 '2': {'class_type': 'LoadImage', 'inputs': {'image': ui}, '_meta': {'title': 'Panda with gap'}},
 '3': {'class_type': 'LoadImage', 'inputs': {'image': um}, '_meta': {'title': 'Gap mask (as image)'}},
 '4': {'class_type': 'ImageToMask', 'inputs': {'image': ['3', 0], 'channel': 'red'}, '_meta': {'title': 'Gap mask'}},
 '5': {'class_type': 'LoadImage', 'inputs': {'image': ur}, '_meta': {'title': 'Original panda (reference)'}},
 '6': {'class_type': 'IPAdapterUnifiedLoader', 'inputs': {'model': ['1', 0], 'preset': 'PLUS (high strength)'}, '_meta': {'title': 'IP-Adapter loader'}},
 '7': {'class_type': 'IPAdapterAdvanced', 'inputs': {'model': ['6', 0], 'ipadapter': ['6', 1], 'image': ['5', 0], 'weight': 0.8, 'weight_type': 'style transfer',
       'combine_embeds': 'concat', 'start_at': 0.0, 'end_at': 1.0, 'embeds_scaling': 'V only'}, '_meta': {'title': 'Keep the original look'}},
 '8': {'class_type': 'CLIPTextEncode', 'inputs': {'text': POS, 'clip': ['1', 1]}, '_meta': {'title': 'Prompt'}},
 '9': {'class_type': 'CLIPTextEncode', 'inputs': {'text': NEG, 'clip': ['1', 1]}, '_meta': {'title': 'Negative prompt'}},
 '10': {'class_type': 'VAEEncodeForInpaint', 'inputs': {'pixels': ['2', 0], 'vae': ['1', 2], 'mask': ['4', 0], 'grow_mask_by': 8}, '_meta': {'title': 'Encode for inpaint'}},
 '11': {'class_type': 'KSampler', 'inputs': {'model': ['7', 0], 'positive': ['8', 0], 'negative': ['9', 0], 'latent_image': ['10', 0], 'seed': SEED,
        'steps': 30, 'cfg': 6.0, 'sampler_name': 'dpmpp_2m', 'scheduler': 'karras', 'denoise': DEN}, '_meta': {'title': 'Fill the gap'}},
 '12': {'class_type': 'VAEDecode', 'inputs': {'samples': ['11', 0], 'vae': ['1', 2]}, '_meta': {'title': 'Decode'}},
 '13': {'class_type': 'SaveImage', 'inputs': {'images': ['12', 0], 'filename_prefix': 'lp8_seam'}, '_meta': {'title': 'Save'}},
}
pid = post('/prompt', json.dumps({'prompt': G, 'client_id': 'lp8'}).encode())['prompt_id']; t0 = time.time()
while True:
    time.sleep(3); h = json.loads(urllib.request.urlopen(f'{URL}/history/{pid}', timeout=30).read())
    if pid in h:
        st = h[pid].get('status', {})
        if st.get('status_str') == 'error': print('ERROR', json.dumps(st)[:900]); sys.exit(1)
        o = h[pid]['outputs'].get('13', {}).get('images', [])
        if o:
            q = f"filename={o[0]['filename']}&subfolder={o[0]['subfolder']}&type={o[0]['type']}"; open(f'{D}/inp_raw_{I}_s{SEED}.png', 'wb').write(urllib.request.urlopen(f'{URL}/view?{q}', timeout=60).read()); break
    if time.time() - t0 > 900: print('timeout'); sys.exit(1)
gen = np.asarray(Image.open(f'{D}/inp_raw_{I}_s{SEED}.png').convert('RGB')).astype(float)
base = np.asarray(img).astype(float); m = ndimage.gaussian_filter(mask.astype(float), 3)[..., None]
rgb = gen * m + base * (1 - m)                                        # generated pixels only inside the gap band
alpha = (ndimage.gaussian_filter((sil | HA).astype(float), .8) * 255).astype(np.uint8)
res = Image.fromarray(np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), alpha])); res.alpha_composite(hd)      # original head pixels back on top
res.save(f'{D}/fixed_{I}_s{SEED}.png'); print('done', round(time.time() - t0), 's', f'{D}/fixed_{I}_s{SEED}.png')
