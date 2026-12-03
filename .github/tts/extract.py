"""LingoPet: 소리로 만들 글 목록 — 앱이 AudioHub.say에 넘기는 글과 똑같이 (읽기 문장 · 낱말 · 영어 뉴스)"""
import json, glob, os, re, sys, unicodedata
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
ZH_SAY = {'地|de': '的', '只|zhī': '织', '还|huán': '环', '种|zhòng': '众', '重|chóng': '虫', '得|dé': '德', '差|chà': '岔', '和|huó': '活'}
HAN = re.compile(r'[\u3400-\u9fff\u3005]')
def punct(t): return all(unicodedata.category(c)[0] not in 'LN' for c in t)
shown = lambda t: str(t).split('#')[0]
VOICE = {'topik': 'ko', 'jlpt': 'ja', 'hsk': 'zh'}
def kit_items(path, lang, out):
    try: d = json.load(open(path, encoding='utf-8'))
    except Exception: return
    D = d.get('dict') or {}
    for a in d.get('list', []):
        for s in a.get('s', []):
            if not isinstance(s, list): continue
            out.add((lang, ''.join(shown(t) for t in s).strip(), 's'))
            toks = [{'t': t} if punct(t) else {'t': shown(t), 'k': t} for t in s]
            if lang == 'ko':
                run = []
                for x in toks + [{'t': ' '}]:
                    if 'k' in x: run.append(x['t'])
                    elif run: out.add((lang, ''.join(run).strip(), 'w')); run = []
            else:
                for x in toks:
                    if 'k' not in x: continue
                    w = x['t'].strip()
                    if lang == 'ja':      # 일본어 낱말 = 그 자리의 읽기(사전의 가나) — 앱(reading.js kanaOf)과 같게
                        rd = (D.get(x['k']) or [''])[0]
                        if rd and HAN.search(w): w = rd
                    elif lang == 'zh':      # 한 글자 다음자 — 앱(reading.js ZH_SAY)과 같은 표
                        rd = (D.get(x['k']) or [''])[0]
                        w = ZH_SAY.get(w + '|' + rd, w)
                    out.add((lang, w, 'w'))
L_ = 'A-Za-zÀ-ÖØ-öø-ÿ'
WORD = re.compile(r"[$€£]?[0-9]+(?:,[0-9]{3})*(?:\.[0-9]+)?(?:[–-][0-9]+)?(?:st|nd|rd|th)?|[" + L_ + r"]+(?:[’'][" + L_ + r"]+)*(?:-[" + L_ + r"]+)*")
def norm(w): return w.lower().replace('’', "'").replace('‘', "'")
def en_items(path, base, out, data=None):
    try: d = data or json.load(open(path, encoding='utf-8'))
    except Exception: return
    for wk in d.get('weeks', []):
        for a in (wk.get('articles') or []) + (wk.get('levels') or []):
            if not isinstance(a, dict) or not a.get('id'): continue
            G = a.get('gloss') or {}
            def look(k, si):
                pick = lambda x: G.get(x + '#s' + str(si)) or G.get(x) or base.get(x + '#s' + str(si)) or base.get(x)
                e = pick(k)
                if not e and k.endswith("'s"): e = pick(k[:-2])
                return e if e and len(e) > 1 and e[1] else None
            ph = [norm(p).split() for p in a.get('phrases', [])]
            for si, s in enumerate(a.get('sentences', [])):
                ws = [(m.start(), m.end(), norm(m.group())) for m in WORD.finditer(s)]
                out_t, last, i = [], 0, 0
                while i < len(ws):
                    n, key = 1, ws[i][2]
                    for p in ph:
                        if len(p) > n and all(i + q < len(ws) and ws[i + q][2] == x for q, x in enumerate(p)): n, key = len(p), ' '.join(p)
                    gi, gj = ws[i][0], ws[i + n - 1][1]
                    if gi > last: out_t.append((s[last:gi], None))
                    out_t.append((s[gi:gj], key)); last = gj; i += n
                if last < len(s): out_t.append((s[last:], None))
                sp = ''.join(t if not k else ((look(k, si) or [None] * 5)[4] if len(look(k, si) or []) > 4 and (look(k, si) or [])[4] else t) for t, k in out_t)
                out.add(('en', sp.strip(), 's'))
def collect(root):
    out = set()
    for kit, lang in VOICE.items():
        for f in sorted(glob.glob(os.path.join(root, kit, '*.json'))):
            if not f.endswith('index.json'): kit_items(f, lang, out)
        kit_items(os.path.join(root, 'news', 'kits', kit + '.json'), lang, out)
    base = {}
    try: base = json.load(open(os.path.join(root, 'news', 'dict_base.json'), encoding='utf-8'))
    except Exception: pass
    if isinstance(base, dict) and 'base' in base: base = base['base']
    try: en_base = json.load(open(os.path.join(root, 'en', 'news.json'), encoding='utf-8')).get('base') or {}
    except Exception: en_base = {}
    en_items(os.path.join(root, 'en', 'news.json'), en_base or base, out)
    try:      # Daily Journal (en/journal.json · 낱말 뜻은 글마다 gloss에 다 들어 있음)
        J = json.load(open(os.path.join(root, 'en', 'journal.json'), encoding='utf-8'))
        en_items(None, {}, out, {'weeks': [{'articles': d.get('articles', [])} for d in J.get('days', [])]})
    except Exception: pass
    try:      # 활용 연습 (conj/say.json · 사이트를 만들 때 생김)
        for t in json.load(open(os.path.join(root, 'conj', 'say.json'), encoding='utf-8')).get('ko', []): out.add(('ko', t.strip(), 'w'))
    except Exception: pass
    return sorted(x for x in out if x[1])
if __name__ == '__main__':
    items = collect(ROOT)
    from collections import Counter
    c = Counter((l, k) for l, _, k in items); ch = Counter()
    for l, t, k in items: ch[(l, k)] += len(t)
    for key in sorted(c): print(key, c[key], 'chars', ch[key])
