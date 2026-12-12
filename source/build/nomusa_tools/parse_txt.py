"""사용자가 타이핑해 준 문제 텍스트(공인노무사_1차_2022-2026_문제만_850문항.txt) → 문항별 {key: (과목, 연도, 원문번호), stem, lines, opts}"""
import re, sys, json
SUBJ = {'노동법(1)': 'l1', '노동법(2)': 'l2', '민법': 'cv', '사회보험법': 'si', '경영학개론': 'bz'}
CIRC = '①②③④⑤'
HEAD = re.compile(r'^\[(\d{4})년 제(\d+)회 · (.+?) · (?:(\d)교시 )?(\S+형) 원문 (\d+)번\]$')
def parse(path):
    raw = open(path, encoding='utf-8-sig').read().replace('\r\n', '\n')
    blocks, cur = [], None
    for ln in raw.split('\n'):
        m = HEAD.match(ln.strip())
        if m:
            cur = {'y': int(m[1]), 'r': int(m[2]), 'sname': m[3], 'k': SUBJ[m[3]], 'ses': m[4] and f'{m[4]}교시' or '', 'book': m[5], 'no': int(m[6]), 'raw': []}
            blocks.append(cur); continue
        if cur is not None: cur['raw'].append(ln.rstrip())
    out, probs = [], []
    for b in blocks:
        L = [x for x in b['raw']]
        while L and not L[-1].strip(): L.pop()
        while L and not L[0].strip(): L.pop(0)
        first = L[0]; m = re.match(r'^(\d+)\.\s*(.*)$', first)
        if not m or int(m[1]) != b['no']: probs.append((b['k'], b['y'], b['no'], 'stem', first[:40]))
        stem = m[2] if m else first
        rest = [x.strip() for x in L[1:]]
        starts = [i for i, x in enumerate(rest) if x.startswith('①')]
        cut = starts[-1] if starts else len(rest)          # 법조문 인용 속 ①·③ 항 표시는 본문 — 마지막 ①부터가 선택지
        body = [x for x in rest[:cut]]
        opts = []
        for s in rest[cut:]:
            if s and s[0] in CIRC:
                for p in [p.strip() for p in re.split(r'(?=[①②③④⑤])', s) if p.strip()]: opts.append(p)
            elif opts and s: opts[-1] += '\n' + s
        nums = [CIRC.index(o[0]) + 1 for o in opts]
        if nums != [1, 2, 3, 4, 5]: probs.append((b['k'], b['y'], b['no'], 'opts', nums))
        b2 = {k: b[k] for k in ('k', 'y', 'r', 'ses', 'book', 'no', 'sname')}
        b2.update(stem=stem, body=body, opts=[o[1:].strip() for o in opts])
        out.append(b2)
    return out, probs
if __name__ == '__main__':
    items, probs = parse(sys.argv[1])
    print(len(items), 'items'); print(len(probs), 'problems')
    for p in probs[:50]: print(p)
    if len(sys.argv) > 2: json.dump(items, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
