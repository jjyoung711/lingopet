"""126단계: 펫마다 홈 화면 아이콘 (고른·키우는 펫이 앱 아이콘이 됨).
   pets/<id>.webp 의 웃는 얼굴 칸(위 가운데)에서 얼굴(눈·코·입의 진한 선)을 찾아 가운데에 크게, 분홍 배경.
   결과: siteicons/pets/<id>-512.png · -192.png · -180.png (아이폰) + <id>.webmanifest"""
import os, json
import numpy as np
from PIL import Image, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/siteicons/pets/'
IDS = ['pom', 'golden', 'shihtzu', 'maltese', 'greyhound', 'korshort', 'ragdoll', 'siamese', 'british', 'hamster', 'djungarian', 'lop', 'minirex', 'yorkie', 'jrt', 'chihuahua', 'giraffe', 'sloth', 'capybara', 'panda', 'red_panda']
T, B = (255, 206, 222), (255, 160, 192)
ADJ = {'capybara': (1.45, 0.05, 0.02), 'maltese': (1.3, 0, 0.03), 'pom': (0.8, 0, 0.07), 'sloth': (1.6, 0, 0), 'korshort': (1.2, 0, 0), 'siamese': (1.05, -0.02, 0)}      # 펫별 손질: (확대 배율, 가로 밀기, 세로 밀기) — 얼굴 비율이 다른 펫
def src(i):
    p = '/home/claude/hub_originals/pets/' + i + '.webp'
    return Image.open(p if os.path.exists(p) else HERE + '/pets/' + i + '.webp').convert('RGBA')
def face(c):
    a = np.asarray(c).astype(float); al = a[..., 3]; lum = a[..., :3] @ [0.3, 0.59, 0.11]
    ys, xs = np.nonzero((al > 200) & (lum < 48))
    ys0, ys1 = np.nonzero(al > 20)[0].min(), np.nonzero(al > 20)[0].max()
    keep = ys < ys0 + (ys1 - ys0) * 0.62; xs, ys = xs[keep], ys[keep]      # 몸통의 진한 무늬는 빼고 머리 쪽만
    return float(np.median(xs)), float(np.median(ys)), float(np.percentile(xs, 95) - np.percentile(xs, 5))
def grad(S):
    yy, xx = np.mgrid[0:S, 0:S]; t = ((yy * 0.8 + xx * 0.2) / S)[..., None]
    g = (np.array(T) * (1 - t) + np.array(B) * t).astype(np.uint8)
    return Image.fromarray(np.dstack([g, np.full((S, S, 1), 255, np.uint8)]), 'RGBA')
def icon(i, S=1024):
    im = src(i); w, h = im.size; c = im.crop((w // 3, 0, 2 * w // 3, h // 2))
    fx, fy, spread = face(c); k0, dx, dy = ADJ.get(i, (1.0, 0, 0))
    k = S * 0.30 / max(spread, 40) * k0                       # 눈·코·입 폭이 아이콘의 30%쯤
    dw, dh = int(c.width * k), int(c.height * k); d = c.resize((dw, dh), Image.LANCZOS)
    x, y = int(S * (0.5 + dx) - fx * k), int(S * (0.47 + dy) - fy * k)
    bg = grad(S); sa = Image.new('RGBA', d.size, (200, 70, 110, 255)); sa.putalpha(d.getchannel('A').point(lambda v: int(v * 0.22)))
    sh = Image.new('RGBA', (S, S), (0, 0, 0, 0)); sh.paste(sa, (x, y + int(S * 0.018)), sa); sh = sh.filter(ImageFilter.GaussianBlur(S * 0.02))
    out = Image.alpha_composite(bg, sh); out.alpha_composite(d, (x, y)); return out.convert('RGB')
def main():
    os.makedirs(OUT, exist_ok=True)
    base = json.load(open(HERE + '/site_src/manifest.webmanifest'))
    for i in IDS:
        big = icon(i, 1024)
        for S in (512, 192, 180): big.resize((S, S), Image.LANCZOS).save(OUT + f'{i}-{S}.png', optimize=True)
        m = dict(base); m['icons'] = [{'src': f'{i}-192.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': f'{i}-512.png', 'sizes': '512x512', 'type': 'image/png'}]
        m['id'] = '../../'; m['start_url'] = '../../'; m['scope'] = '../../'      # 아이콘 폴더에 있어도 앱은 사이트 첫 화면에서 시작
        json.dump(m, open(OUT + f'{i}.webmanifest', 'w'), indent=1)
    import shutil      # 말티즈는 앱 기본 아이콘과 똑같이
    for a, b in (('icon-512.png', '512'), ('icon-192.png', '192'), ('apple-touch-icon.png', '180')): shutil.copy2(HERE + '/siteicons/' + a, OUT + f'maltese-{b}.png')
    print(len(IDS), 'pets')
if __name__ == '__main__': main()
