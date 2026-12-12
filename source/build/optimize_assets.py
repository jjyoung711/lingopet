"""124단계: 앱에 실리는 그림·음악을 한 번 더 압축 (화질은 눈으로 구별되지 않는 수준).
   - 그림(.webp): 같은 크기 그대로, 품질 80 · 투명 가장자리는 무손실 → 보통 20~30% 작아짐
   - 배경음악(.mp3): 128 → 96 kbps
   - 원본은 /home/claude/hub_originals/ 에 한 번만 보관, 이미 압축한 파일은 optimized.json 에 기록해 다시 압축하지 않음
   사용: python3 optimize_assets.py   (make_site.py 전에)"""
import os, sys, io, json, shutil, hashlib, subprocess
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); KEEP = '/home/claude/hub_originals/'; MAN = HERE + '/optimized.json'
sys.path.insert(0, HERE)
def shipped():
    src = open(HERE + '/make_site.py', encoding='utf-8').read()
    ns = {'__file__': HERE + '/make_site.py'}; exec(src[:src.index('def main():')], ns)
    return ns['files']()
def sha(p): return hashlib.sha1(open(p, 'rb').read()).hexdigest()[:16]
def one(rel):
    p = HERE + '/' + rel; src = KEEP + rel if os.path.exists(KEEP + rel) else p      # 늘 원본에서 (두 번 압축해 화질이 떨어지지 않게)
    o = os.path.getsize(src)
    if rel.endswith('.webp'):
        im = Image.open(src); im.load()
        b = io.BytesIO(); im.save(b, 'WEBP', quality=80, method=5, alpha_quality=100, exact=False); n = b.tell()
        if n > o * 0.92:
            if src != p: shutil.copy2(src, p)      # 원본으로 되돌림
            return rel, o, o, False
        data = b.getvalue()
    elif rel.endswith('.mp3'):
        tmp = '/tmp/opt_' + os.path.basename(rel)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-codec:a', 'libmp3lame', '-b:a', '96k', '-ar', '44100', tmp], check=True)
        data = open(tmp, 'rb').read(); n = len(data)
        if n > o * 0.92: return rel, o, o, False
    else: return rel, o, o, False
    os.makedirs(os.path.dirname(KEEP + rel), exist_ok=True)
    if not os.path.exists(KEEP + rel): shutil.copy2(p, KEEP + rel)
    open(p, 'wb').write(data); return rel, o, n, True
def main():
    man = json.load(open(MAN)) if os.path.exists(MAN) else {}
    todo = [r for r in shipped() if (r.endswith('.webp') or r.endswith('.mp3')) and man.get(r) != sha(HERE + '/' + r)]
    before = after = 0; changed = 0
    with ProcessPoolExecutor(max(1, os.cpu_count() or 2)) as ex:
        for rel, o, n, ch in ex.map(one, todo):
            before += o; after += n; changed += ch; man[rel] = sha(HERE + '/' + rel)
    json.dump(man, open(MAN, 'w'), indent=0, sort_keys=True)
    print(json.dumps({'checked': len(todo), 'changed': changed, 'MB_before': round(before / 1e6, 2), 'MB_after': round(after / 1e6, 2)}))
if __name__ == '__main__': main()
