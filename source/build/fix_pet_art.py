"""126단계: 펫 그림 손질
   1) 목욕 '헹구기' 칸에 그려져 있던 샤워기를 지움 (앱이 따로 샤워기를 그리므로 두 개가 되던 것). 물방울은 그대로
   2) 말티즈·포메라니안·랙돌의 응원 그림: 네 발로 선 채 팔이 따로 튀어나온 그림(cheer·win·jump)을 빼고,
      선생님이 보내 준 두 발로 서서 폼폼을 든 그림을 'cheer'로 넣음
   3) 방에서 손 흔들기(wave): 네 발로 선 채 가슴에서 앞발이 하나 더 나오던 펫은 웃기(smile)로
   make_clips.py · make_cheer.py 를 다시 돌린 뒤에는 이것도 다시 돌리기"""
import os, json, re, io
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = HERE + '/../src/'; KEEP = '/home/claude/hub_originals/'
NEW_ART = '/mnt/user-data/uploads/c9cbb6c0-image.png'          # 선생님 그림 시트 (맨 아래 줄 오른쪽 셋 = 응원)
CHEER_NEW = {'maltese': (755, 878), 'pom': (908, 1020), 'ragdoll': (1050, 1168)}
WAVE_FIX = ['maltese', 'pom', 'shihtzu', 'chihuahua']

def meta(path, name):
    s = open(path, encoding='utf-8').read(); i = s.index(name + ' = ') + len(name) + 3
    d, n = json.JSONDecoder().raw_decode(s[i:]); return s, i, i + n, d
def put_meta(path, s, a, b, d): open(path, 'w', encoding='utf-8').write(s[:a] + json.dumps(d, ensure_ascii=False) + s[b:])
def pristine(rel):
    return Image.open(KEEP + rel if os.path.exists(KEEP + rel) else HERE + '/' + rel).convert('RGBA')
def save(rel, im):
    im.save(HERE + '/' + rel, 'WEBP', quality=92, method=5, alpha_quality=100, exact=False)
    if os.path.exists(KEEP + rel): os.remove(KEEP + rel)              # 새 원본 → optimize_assets.py가 다시 압축
    man = HERE + '/optimized.json'
    if os.path.exists(man): m = json.load(open(man)); m.pop(rel, None); json.dump(m, open(man, 'w'), indent=0, sort_keys=True)

def no_shower(cell, glued=False):
    a = np.asarray(cell).copy(); H, W = a.shape[:2]; al = a[..., 3] > 16
    blue = a[..., 2].astype(int) - a[..., 0].astype(int)
    lab, n = ndimage.label(al); box = None
    for k in range(1, n + 1):
        ys, xs = np.nonzero(lab == k)
        if len(xs) > 700 and xs.mean() > W * 0.6 and ys.mean() < H * 0.4 and blue[ys, xs].mean() > 45:
            box = (xs.min(), ys.min(), xs.max(), ys.max()); a[lab == k] = 0
    if box is None and not glued: return cell, False                    # 샤워기 없는 펫(나무늘보·치와와 등의 빗줄기는 그대로)
    if box is None:                                                    # 샤워기가 펫 몸에 붙어 있는 경우(햄스터): 오른쪽 위의 파란 픽셀만
        reg = np.zeros_like(al); reg[:int(H * 0.45), int(W * 0.55):] = True
        m = reg & al & (blue > 40)
        if m.sum() < 400: return cell, False
        ys, xs = np.nonzero(m); box = (xs.min(), ys.min(), xs.max(), ys.max()); a[m] = 0
    x0, y0, x1, y1 = box; lab, n = ndimage.label(a[..., 3] > 16)        # 샤워기에서 나오던 물줄기(작은 파란 조각)도
    for k in range(1, n + 1):
        ys, xs = np.nonzero(lab == k)
        if len(xs) < 450 and blue[ys, xs].mean() > 25 and xs.mean() > x0 - 45 and ys.mean() < y1 + 30: a[lab == k] = 0
    return Image.fromarray(a), True

def main():
    log = {}
    # 1) 헹구기 칸
    cs, ca, cb, CL = meta(SRC + 'clip_meta.js', 'PET_CLIPS')
    for pid, m in CL.items():
        rel = m['img']; im = pristine(rel); cw, ch = im.width // m['cols'], im.height // m['rows']
        f = m['seq']['rinse'][0]; bx = ((f % m['cols']) * cw, (f // m['cols']) * ch); cell = im.crop((bx[0], bx[1], bx[0] + cw, bx[1] + ch))
        new, ok = no_shower(cell, glued=(pid == 'hamster'))
        if ok: im.paste(Image.new('RGBA', (cw, ch), (0, 0, 0, 0)), bx); im.alpha_composite(new, bx); save(rel, im)
        log[pid] = {'shower_removed': ok}
    # 3) 손 흔들기
    for pid in WAVE_FIX:
        CL[pid]['seq']['wave'] = list(CL[pid]['seq']['smile']); log.setdefault(pid, {})['wave'] = 'smile'
    put_meta(SRC + 'clip_meta.js', cs, ca, cb, CL)
    # 2) 응원 그림
    ss, sa, sb, CH = meta(SRC + 'cheer_meta.js', 'CHEER_IMG')
    sheet = Image.open(NEW_ART).convert('RGBA')
    for pid, (x0, x1) in CHEER_NEW.items():
        m = CH[pid]; pack = pristine(m['_pack'])
        fig = sheet.crop((x0 - 4, 1224, x1 + 5, 1330)); fig = fig.crop(fig.getbbox())
        mw, mh, mx, my = m['muscle']; mus = pack.crop((mx, my, mx + mw, my + mh))
        k = 360 / fig.height; big = fig.resize((round(fig.width * k), 360), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
        W = 8 + mw + 8 + big.width + 8; H = max(mh, big.height) + 16
        np_ = Image.new('RGBA', (W, H), (0, 0, 0, 0)); np_.alpha_composite(mus, (8, 8)); np_.alpha_composite(big, (8 + mw + 8, 8))
        save(m['_pack'], np_)
        CH[pid] = {'muscle': [mw, mh, 8, 8], 'cheer': [big.width, big.height, 8 + mw + 8, 8], '_pack': m['_pack'], '_size': [W, H]}
        log.setdefault(pid, {})['cheer'] = 'new art, win/jump removed'
    put_meta(SRC + 'cheer_meta.js', ss, sa, sb, CH)
    print(json.dumps(log, ensure_ascii=False))
if __name__ == '__main__': main()
