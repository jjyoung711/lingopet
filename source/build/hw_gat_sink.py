"""186단계: 미니 갓이 머리 위에 떠 보임 → 모든 동물에서 갓을 머리 쪽으로 내림 (원본 좌표 + 머리 폭 × SINK)
   원본 패키지 data.js의 칸 위치(top)에서 다시 계산하므로 몇 번을 돌려도 같은 결과. 머리 폭 = head-landmarks.json의 왼쪽–오른쪽 귀 시작점 거리(그 종류 칸들의 중앙값)"""
import json, statistics, sys
SINK = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
PK = '/home/claude/hw_fit/'
raw = open(PK + 'acc/fit-v3/data.js', encoding='utf-8').read(); O = json.loads(raw[raw.index('{'):raw.rindex('}') + 1])
L = json.load(open(PK + 'fit/head-landmarks.json'))['pets']
p = '/home/claude/hub/build/acc/fit-v3/data.js'; raw = open(p, encoding='utf-8').read(); N = json.loads(raw[raw.index('{'):raw.rindex('}') + 1])
G = O['items'].index('kr-gat'); out = {}
for pet, P in N['pets'].items():
    for k in ('e', 'f', 'w'):
        if not (P.get(k) and P[k][G]): continue
        lm = (L.get(pet, {}).get(k) or {}).get('poses') or L[pet]['e']['poses']
        hw = statistics.median(abs(v[4] - v[0]) for v in lm.values())
        dy = round(SINK * hw, 1); out[pet + '.' + k] = dy
        for r, r0 in zip(P[k][G]['f'], O['pets'][pet][k][G]['f']):
            if r is not None: r[6] = round(r0[6] + dy, 1)
open(p, 'w', encoding='utf-8').write('window.LingoHeadFitData=' + json.dumps(N, separators=(',', ':')) + ';\n')
print('SINK', SINK, {k: v for k, v in out.items() if k.endswith('.e')})
