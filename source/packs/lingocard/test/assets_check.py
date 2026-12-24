"""새 그림 352장 검사: MANIFEST(sha256·크기·바이트)와 두 위치(pc/expansion-01, source/build/pc/expansion-01)를 하나씩 대조, 전부 디코드, 남는 파일·겹치는 그림 확인.
usage: assets_check.py REPO MANIFEST.json [OUT.json]"""
import sys, os, json, hashlib, collections
from PIL import Image
repo, man = sys.argv[1], json.load(open(sys.argv[2])); files = man['files']; out = {'locations': {}}
for loc in ('pc/expansion-01', 'source/build/pc/expansion-01'):
    root = os.path.join(repo, loc); seen = set(); bad = []; sizes = collections.Counter(); shas = collections.Counter(); total = 0
    for rel, m in files.items():
        p = os.path.join(root, rel)
        if not os.path.isfile(p): bad.append(('missing', rel)); continue
        b = open(p, 'rb').read(); seen.add(rel); total += len(b); h = hashlib.sha256(b).hexdigest(); shas[h] += 1
        if h != m['sha256'] or len(b) != m['bytes']: bad.append(('changed', rel)); continue
        im = Image.open(p); im.load(); sizes[im.size] += 1
        if im.size != (m['width'], m['height']) or im.format != 'WEBP': bad.append(('size/format', rel, im.size, im.format))
    extra = [os.path.relpath(os.path.join(d, f), root) for d, _, fs in os.walk(root) for f in fs if os.path.relpath(os.path.join(d, f), root) not in files]
    out['locations'][loc] = {'expected': len(files), 'matched_sha256': len(seen) - len([b for b in bad if b[0] != 'missing']), 'bad': bad[:5], 'extra_files': extra[:5], 'unique_sha256': len(shas), 'bytes': total, 'sizes': {f'{w}x{h}': n for (w, h), n in sizes.items()}}
breeds = sorted({r.split('/')[0] for r in files}); stages = sorted({r.split('/')[1] for r in files}); names = sorted({r.split('/')[2] for r in files})
out['matrix'] = {'breeds': len(breeds), 'stages': stages, 'themes': len(names), 'complete': all(f'{b}/{s}/{n}' in files for b in breeds for s in stages for n in names), 'total': len(breeds) * len(stages) * len(names)}
out['manifest_asset_count'] = man.get('asset_count')
print(json.dumps(out, ensure_ascii=False, indent=1))
if len(sys.argv) > 3: json.dump(out, open(sys.argv[3], 'w'), ensure_ascii=False, indent=1)
ok = all(v['matched_sha256'] == 352 and not v['bad'] and not v['extra_files'] and v['unique_sha256'] == 352 for v in out['locations'].values()) and out['matrix']['complete'] and out['matrix']['total'] == 352
print('ASSETS', 'OK' if ok else 'FAIL'); sys.exit(0 if ok else 1)
