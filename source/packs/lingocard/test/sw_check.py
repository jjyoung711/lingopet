"""sw.js 의 파일 지문이 실제 파일과 맞는지 전부 확인 (후보 폴더 · 비교용으로 배포판 폴더도). usage: sw_check.py CANDIDATE_ROOT [BASE_ROOT]"""
import hashlib, json, os, re, sys
def scan(root):
    t = open(os.path.join(root, 'sw.js'), encoding='utf-8').read(); bad = {}; n = 0
    for p, h in re.findall(r'"([^"\\]+\.[a-z0-9]+)":"([0-9a-f]{10,12})"', t):
        n += 1; f = os.path.join(root, p)
        if not os.path.isfile(f): bad[p] = 'missing'; continue
        b = open(f, 'rb').read()
        if not any(hashlib.new(a, b).hexdigest()[:len(h)] == h for a in ('md5', 'sha256', 'sha1')): bad[p] = 'mismatch'
    return n, bad, re.search(r"const V = '([^']+)'", t).group(1)
n, bad, v = scan(sys.argv[1]); print('candidate:', n, 'fingerprints ·', len(bad), 'not matching ·', v[:26])
base = scan(sys.argv[2]) if len(sys.argv) > 2 else None
if base: print('base     :', base[0], 'fingerprints ·', len(base[1]), 'not matching ·', base[2][:26]); new = {p: w for p, w in bad.items() if p not in base[1]}; print('new problems vs base:', len(new), list(new.items())[:5])
for p, w in list(bad.items())[:8]: print('  ', w, p)
exp = [p for p in re.findall(r'"(pc/expansion-01/[^"]+)":', open(os.path.join(sys.argv[1], 'sw.js'), encoding='utf-8').read())]
print('expansion art entries:', len(exp), '· all present on disk:', all(os.path.isfile(os.path.join(sys.argv[1], p)) for p in exp))
print('RESULT', 'OK' if not bad or (base and not {p for p in bad if p not in base[1]}) else 'FAIL')
