"""TOEIC Reading 문제은행 만들기 (278단계)
원본: build/toeic_src/*.txt — 모두 이 앱을 위해 새로 쓴 문제 (시중 문제를 옮기지 않음)
  · p5_*.txt  Part 5 Incomplete Sentences — 한 줄 한 문제:  문장(빈칸 ___) | 정답 | 오답 | 오답 | 오답 | 유형 | 해설
  · rc_*.txt  Part 6 Text Completion · Part 7 Reading Comprehension — 지문 묶음
        === 6 | email                 (파트 | 글 종류, 여러 글이면 email+form)
        ~~~ E-mail                    (글 하나의 머리말 — 두 번째 글부터는 꼭)
        본문 줄 … (빈 줄 = 문단, '| a | b |' = 표, Part 6 빈칸 = {1}…{4}, 문장 넣기 자리 = [1]…[4])
        Q: 질문 (Part 6 빈칸 문제는 'Q:'만)        Q!: 보기 순서를 섞지 않음 (문장 넣기 [1]~[4])
        + 정답   - 오답 ×3   # 해설
결과: build/toeic/p5.json · build/toeic/rc.json (앱이 TOEIC 화면을 열 때만 받음)"""
import json, re, glob, os, sys, hashlib
HERE = os.path.dirname(os.path.abspath(__file__))
SRC, OUT = HERE + '/toeic_src', HERE + '/toeic'
TAGS = {'품사', '동사', '대명사', '전치사', '접속사', '관계사', '어휘', '준동사', '비교'}
err = []

def p5():
    # 307단계: 기본 문제(basic/p5_*.txt · 600~700점대)는 번호·오답 노트·푼 기록을 지키려고 그대로 싣되 lv 1,
    #          고득점용(p5h_*.txt · 한 줄 = 문장|정답|오답×3|유형|해석|정답 설명|오답 설명)은 lv 2 — 앱은 lv 2부터 냄
    out, seen = [], {}
    for f in sorted(glob.glob(SRC + '/basic/p5_*.txt')) + sorted(glob.glob(SRC + '/p5h_*.txt')):
        hard = os.path.basename(f).startswith('p5h_')
        for n, line in enumerate(open(f, encoding='utf-8'), 1):
            line = line.strip()
            if not line or line.startswith('//'): continue
            c = [x.strip() for x in line.split('|')]
            where = f'{os.path.basename(f)}:{n}'
            if hard:
                if len(c) != 9 or not all(c): err.append(f'{where} 칸 수 {len(c)} (고득점: 9칸)'); continue
                miss = [w for w in c[2:5] if w.lower() not in c[8].lower()]
                if miss: err.append(f'{where} 오답 설명에 빠진 보기 {miss}')
                c = c[:6] + [c[6:9]]
            elif len(c) != 7: err.append(f'{where} 칸 수 {len(c)}'); continue
            s, a, w1, w2, w3, tag, why = c
            if s.count('___') != 1: err.append(f'{where} 빈칸이 하나가 아님')
            opts = [a, w1, w2, w3]
            if len({o.lower() for o in opts}) != 4 or not all(opts): err.append(f'{where} 보기 겹침/빈 보기 {opts}')
            if tag not in TAGS: err.append(f'{where} 유형 {tag}')
            if not why: err.append(f'{where} 해설 없음')
            k = re.sub(r'\W+', ' ', s.lower()).strip()
            if k in seen: err.append(f'{where} 같은 문장 ({seen[k]})')
            seen[k] = where
            out.append([s, opts, tag, why, f, 2 if hard else 1])
    # 280단계: 자세한 해설 x5_NN.txt (p5_NN.txt와 같은 순서, 한 줄 = 정답|해석|정답 설명|오답 설명)
    by = {}
    for it in out: by.setdefault(it[4], []).append(it)
    for f, items in by.items():
        xf = f.replace('/p5_', '/x5_')
        if not os.path.exists(xf): continue
        rows = [l.rstrip('\n') for l in open(xf, encoding='utf-8') if l.strip() and not l.startswith('//')]
        name = os.path.basename(xf)
        if len(rows) > len(items): err.append(f'{name}: 해설 {len(rows)}줄 > 문제 {len(items)}개'); continue      # 앞에서부터 쓴 만큼만 붙음 (나머지는 예전 한 줄 해설)
        for k, (row, it) in enumerate(zip(rows, items), 1):
            c = [x.strip() for x in row.split('|')]
            if len(c) != 4 or not all(c): err.append(f'{name}:{k} 칸 수/빈 칸'); continue
            if c[0].lower() != it[1][0].lower(): err.append(f'{name}:{k} 정답 불일치 {c[0]!r} ≠ {it[1][0]!r}'); continue
            miss = [w for w in it[1][1:] if w.lower() not in c[3].lower()]
            if miss: err.append(f'{name}:{k} 오답 설명에 빠진 보기 {miss}')
            it[3] = c[1:]
    return [x[:4] + [x[5]] for x in out]

def rc():
    out = []
    for f in sorted(glob.glob(SRC + '/rc_*.txt')):
        cur = None; q = None
        def close():
            nonlocal cur
            if cur: out.append(cur)
            cur = None
        for n, raw in enumerate(open(f, encoding='utf-8'), 1):
            line = raw.rstrip('\n'); s = line.strip(); where = f'{os.path.basename(f)}:{n}'
            if s.startswith('//'): continue
            if s.startswith('==='):
                close(); part, kind = [x.strip() for x in s[3:].split('|')]
                cur = {'part': int(part), 'kind': kind, 'texts': [{'h': '', 'b': []}], 'qs': [], 'at': where, 'f': f}; q = None; continue
            if cur is None:
                if s: err.append(f'{where} 지문 밖의 줄'); continue
                continue
            if s.startswith('~~~'):
                h = s[3:].strip()
                if cur['texts'][-1]['b'] or cur['texts'][-1]['h']: cur['texts'].append({'h': h, 'b': []})
                else: cur['texts'][-1]['h'] = h
                continue
            m = re.match(r'^Q(!?):\s*(.*)$', s)
            if m:
                q = {'s': m.group(2), 'o': [], 'why': '', 'fix': m.group(1) == '!'}; cur['qs'].append(q); continue
            if q is not None and re.match(r'^[+\-#] ', s):
                if s[0] == '#': q['why'] = s[2:].strip()
                elif s[0] == '+': q['o'].insert(0, s[2:].strip()) if not q.get('fix') else q['o'].append(s[2:].strip()); q.setdefault('ans', s[2:].strip())
                else: q['o'].append(s[2:].strip())
                continue
            if q is not None and s: err.append(f'{where} 질문 뒤 본문 줄: {s[:40]}'); continue
            cur['texts'][-1]['b'].append(s)
        close()
    res = []
    for k, p in enumerate(out):
        w = p['at']
        for t in p['texts']:
            while t['b'] and not t['b'][-1]: t['b'].pop()
            while t['b'] and not t['b'][0]: t['b'].pop(0)
            if not t['b']: err.append(f'{w} 빈 글')
        body = '\n'.join('\n'.join(t['b']) for t in p['texts'])
        blanks = re.findall(r'\{(\d)\}', body); marks = re.findall(r'\[(\d)\]', body)
        if p['part'] == 6:
            if blanks != ['1', '2', '3', '4'] or len(p['qs']) != 4: err.append(f'{w} Part 6 빈칸 {blanks} 질문 {len(p["qs"])}')
        elif blanks: err.append(f'{w} Part 7에 빈칸')
        if p['part'] == 7 and not (2 <= len(p['qs']) <= 5): err.append(f'{w} 질문 수 {len(p["qs"])}')
        if len(p['texts']) > 1 and len(p['qs']) != 5: err.append(f'{w} 여러 글은 질문 5개')
        qs = []
        for i, q in enumerate(p['qs']):
            if len(q['o']) != 4 or len({o.lower() for o in q['o']}) != 4: err.append(f'{w} 질문 {i + 1} 보기 {q["o"]}')
            if not q['why']: err.append(f'{w} 질문 {i + 1} 해설 없음')
            if 'ans' not in q: err.append(f'{w} 질문 {i + 1} 정답 없음'); continue
            if q['fix']:
                if marks != ['1', '2', '3', '4']: err.append(f'{w} 문장 넣기 자리 {marks}')
                qs.append({'s': q['s'], 'o': q['o'], 'a': q['o'].index(q['ans']), 'why': q['why'], 'fix': 1})
            else: qs.append({'s': q['s'], 'o': q['o'], 'a': 0, 'why': q['why']})
        if marks and not any(q.get('fix') for q in qs): err.append(f'{w} [1]~[4] 자리가 있는데 문장 넣기 질문이 없음')
        res.append({'part': p['part'], 'kind': p['kind'], 'texts': p['texts'], 'qs': qs, '_f': p['f']})
    # 280단계: 자세한 해설 xr_NN.txt (rc_NN.txt의 질문 순서대로, 한 줄 = 정답 앞부분|해석·근거|정답 설명|오답 설명)
    by = {}
    for p in res:
        for q in p['qs']: by.setdefault(p['_f'], []).append(q)
    for f, qs in by.items():
        xf = f.replace('/rc_', '/xr_')
        if not os.path.exists(xf): continue
        rows = [l.rstrip('\n') for l in open(xf, encoding='utf-8') if l.strip() and not l.startswith('//')]
        name = os.path.basename(xf)
        if len(rows) > len(qs): err.append(f'{name}: 해설 {len(rows)}줄 > 질문 {len(qs)}개'); continue
        for k, (row, q) in enumerate(zip(rows, qs), 1):
            c = [x.strip() for x in row.split('|')]
            if len(c) != 4 or not all(c): err.append(f'{name}:{k} 칸 수/빈 칸'); continue
            corr = q['o'][q['a']].lower()
            if not corr.startswith(c[0].lower()[:24]): err.append(f'{name}:{k} 정답 불일치 {c[0]!r} ≠ {q["o"][q["a"]]!r}'); continue
            q['why'] = c[1:]
    for p in res: p.pop('_f', None)
    return res

if __name__ == '__main__':
    P5, RC = p5(), rc()
    if err:
        print('\n'.join(err[:80])); print(len(err), 'errors'); sys.exit(1)
    os.makedirs(OUT, exist_ok=True)
    # 문제 번호: 원본 내용의 해시 (파일 순서·위치가 바뀌어도 같은 문제는 같은 번호 → 푼 기록·오답 노트가 그대로)
    hid = lambda s: hashlib.sha1(s.encode('utf-8')).hexdigest()[:8]
    p5j = [[hid('p5|' + x[0]), x[0], x[1], x[2], x[3]] + ([2] if x[4] == 2 else []) for x in P5]      # 6번째 칸 2 = 고득점 (없으면 기본)
    rcj = [dict(id=hid('rc|' + json.dumps(p['texts'], ensure_ascii=False)), **p) for p in RC]
    assert len({x[0] for x in p5j}) == len(p5j) and len({x['id'] for x in rcj}) == len(rcj), 'id 겹침'
    json.dump({'v': 1, 'items': p5j}, open(OUT + '/p5.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    json.dump({'v': 1, 'items': rcj}, open(OUT + '/rc.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    nq6 = sum(len(p['qs']) for p in RC if p['part'] == 6); nq7 = sum(len(p['qs']) for p in RC if p['part'] == 7)
    multi = sum(1 for p in RC if len(p['texts']) > 1)
    print(json.dumps({'part5': len(P5), 'part6_passages': sum(1 for p in RC if p['part'] == 6), 'part6_q': nq6,
                      'part7_passages': sum(1 for p in RC if p['part'] == 7), 'part7_multi': multi, 'part7_q': nq7,
                      'total_q': len(P5) + nq6 + nq7, 'detailed': sum(1 for x in P5 if isinstance(x[3], list)) + sum(1 for p in RC for q in p['qs'] if isinstance(q['why'], list)), 'KB': round((os.path.getsize(OUT + '/p5.json') + os.path.getsize(OUT + '/rc.json')) / 1024)}, ensure_ascii=False))
