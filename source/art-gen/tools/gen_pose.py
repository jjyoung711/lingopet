"""Local ComfyUI (127.0.0.1:8188 only): refine a pose guide into a clean maltese pose that keeps the original look.
SDXL base + IP-Adapter Plus (reference = original idle cel) + ControlNet Union (canny of the guide) + img2img of the guide.
Usage: python gen_pose.py <guide.png> <ref.png> <out_prefix> <denoise> <ip_weight> <cn_strength> <seed> [<seed> ...]"""
import sys, json, time, uuid, urllib.request, os
URL = 'http://127.0.0.1:8188'
guide, ref, prefix = sys.argv[1:4]; den, ipw, cns = map(float, sys.argv[4:7]); seeds = [int(s) for s in sys.argv[7:]]
POS = (os.environ.get('LP_POSE', '') + 'cute chibi white maltese puppy, same character, standing on four legs, fluffy white fur with soft grey shading, '
       'big round glossy black eyes, small black nose, small pink tongue, kawaii mobile game sprite, clean soft cel shading, '
       'smooth edges, plain flat beige background, full body, centered')
NEG = 'photo, realistic, text, watermark, extra legs, extra eyes, two heads, blurry, jpeg artifacts, thick black outline, grey fur, shadow on ground, cropped'

def post(path, data, ctype='application/json'):
    req = urllib.request.Request(URL + path, data=data, headers={'Content-Type': ctype})
    return json.loads(urllib.request.urlopen(req, timeout=60).read())
def upload(p):
    b = uuid.uuid4().hex; name = 'lp_' + os.path.basename(p)
    body = (f'--{b}\r\nContent-Disposition: form-data; name="image"; filename="{name}"\r\nContent-Type: image/png\r\n\r\n').encode() + open(p, 'rb').read() + \
           f'\r\n--{b}\r\nContent-Disposition: form-data; name="overwrite"\r\n\r\ntrue\r\n--{b}--\r\n'.encode()
    return post('/upload/image', body, f'multipart/form-data; boundary={b}')['name']
g, r = upload(guide), upload(ref)
def graph(seed):
    return {
      '1': {'class_type': 'CheckpointLoaderSimple', 'inputs': {'ckpt_name': 'sd_xl_base_1.0.safetensors'}, '_meta': {'title': 'SDXL base'}},
      '2': {'class_type': 'LoadImage', 'inputs': {'image': g}, '_meta': {'title': 'Pose guide'}},
      '3': {'class_type': 'LoadImage', 'inputs': {'image': r}, '_meta': {'title': 'Original maltese (reference)'}},
      '4': {'class_type': 'IPAdapterUnifiedLoader', 'inputs': {'model': ['1', 0], 'preset': 'PLUS (high strength)'}, '_meta': {'title': 'IP-Adapter loader'}},
      '5': {'class_type': 'IPAdapterAdvanced', 'inputs': {'model': ['4', 0], 'ipadapter': ['4', 1], 'image': ['3', 0], 'weight': ipw, 'weight_type': 'style transfer',
            'combine_embeds': 'concat', 'start_at': 0.0, 'end_at': 1.0, 'embeds_scaling': 'V only'}, '_meta': {'title': 'Keep the original look'}},
      '6': {'class_type': 'CLIPTextEncode', 'inputs': {'text': POS, 'clip': ['1', 1]}, '_meta': {'title': 'Prompt'}},
      '7': {'class_type': 'CLIPTextEncode', 'inputs': {'text': NEG, 'clip': ['1', 1]}, '_meta': {'title': 'Negative prompt'}},
      '8': {'class_type': 'ControlNetLoader', 'inputs': {'control_net_name': 'controlnet-union-sdxl-promax.safetensors'}, '_meta': {'title': 'ControlNet union'}},
      '9': {'class_type': 'SetUnionControlNetType', 'inputs': {'control_net': ['8', 0], 'type': 'canny/lineart/anime_lineart/mlsd'}, '_meta': {'title': 'Edges mode'}},
      '10': {'class_type': 'Canny', 'inputs': {'image': ['2', 0], 'low_threshold': 0.05, 'high_threshold': 0.18}, '_meta': {'title': 'Guide edges'}},
      '11': {'class_type': 'ControlNetApplyAdvanced', 'inputs': {'positive': ['6', 0], 'negative': ['7', 0], 'control_net': ['9', 0], 'image': ['10', 0],
             'strength': cns, 'start_percent': 0.0, 'end_percent': 0.8}, '_meta': {'title': 'Follow the guide shape'}},
      '12': {'class_type': 'VAEEncode', 'inputs': {'pixels': ['2', 0], 'vae': ['1', 2]}, '_meta': {'title': 'Start from the guide'}},
      '13': {'class_type': 'KSampler', 'inputs': {'model': ['5', 0], 'positive': ['11', 0], 'negative': ['11', 1], 'latent_image': ['12', 0], 'seed': seed,
             'steps': 30, 'cfg': 6.0, 'sampler_name': 'dpmpp_2m', 'scheduler': 'karras', 'denoise': den}, '_meta': {'title': 'Refine'}},
      '14': {'class_type': 'VAEDecode', 'inputs': {'samples': ['13', 0], 'vae': ['1', 2]}, '_meta': {'title': 'Decode'}},
      '15': {'class_type': 'SaveImage', 'inputs': {'images': ['14', 0], 'filename_prefix': 'lp_pose'}, '_meta': {'title': 'Save'}},
    }
for sd in seeds:
    pid = post('/prompt', json.dumps({'prompt': graph(sd), 'client_id': 'lp'}).encode())['prompt_id']
    t0 = time.time()
    while True:
        time.sleep(3)
        h = json.loads(urllib.request.urlopen(f'{URL}/history/{pid}', timeout=30).read())
        if pid in h:
            st = h[pid].get('status', {})
            if st.get('status_str') == 'error': print('ERROR', json.dumps(st)[:800]); sys.exit(1)
            outs = h[pid]['outputs'].get('15', {}).get('images', [])
            if outs:
                im = outs[0]; q = f"filename={im['filename']}&subfolder={im['subfolder']}&type={im['type']}"
                open(f'{prefix}_s{sd}.png', 'wb').write(urllib.request.urlopen(f'{URL}/view?{q}', timeout=60).read())
                print('seed', sd, 'done', round(time.time() - t0), 's', flush=True); break
        if time.time() - t0 > 900: print('timeout', sd); break
