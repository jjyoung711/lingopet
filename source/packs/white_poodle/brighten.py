"""246단계: 흰 푸들이 말티즈보다 어둡고 회색빛(흰 털 가운데 값 241,236,237 vs 말티즈 253,252,251) → 밝은 부분만 들어 올림.
   어두운 색(눈·코·옷 남색)은 그대로, 170보다 밝은 부분만 비율대로 올려 흰 털 ≈ 254,253,253. 원본은 _attic/white_poodle_orig/"""
import glob, os, io, json, base64
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ORIG = '/home/claude/hub/_attic/white_poodle_orig'
LO = 170.0; HI = np.array([245.0, 241.0, 242.0]); TGT = np.array([254.0, 253.0, 253.0])
def lift(im):
    a = np.asarray(im.convert('RGBA')).astype(np.float32); rgb = a[:, :, :3]
    t = np.clip((rgb - LO) / (HI - LO), 0, 1)
    out = np.clip(rgb + t * (TGT - HI), 0, 255)
    a[:, :, :3] = out
    return Image.fromarray(a.round().astype(np.uint8), 'RGBA')
def save(im, path, src_mode):
    if path.endswith('.png'): (im if src_mode == 'RGBA' else im.convert(src_mode)).save(path, optimize=True)
    else: im.save(path, 'WEBP', quality=92, method=6)
def main():
    files = sorted(glob.glob(ORIG + '/app-assets/**/*.*', recursive=True)) + [ORIG + '/registration/small.webp']
    for f in files:
        if not f.endswith(('.webp', '.png')): continue
        rel = os.path.relpath(f, ORIG); dst = HERE + '/' + rel
        src = Image.open(f); mode = src.mode
        save(lift(src), dst, mode)
        print(rel, os.path.getsize(f) // 1024, '->', os.path.getsize(dst) // 1024, 'KB')
if __name__ == '__main__': main()
