"""LingoPet Daily News for Chinese · Japanese · Korean reading: build news/kits/<kit>.json from news/<lang>/*.json

Each language day file rewrites that day's English stories (news/days/DAY.json, the Level 3 text) at the top level of
the language: Chinese = HSK 6 (kit "hsk"), Japanese = JLPT N1 (kit "jlpt"), Korean = TOPIK 6 (kit "topik").
See news/GUIDE.md ("Daily News in Chinese, Japanese and Korean").

Usage (run from the repo root):
  python3 news/make_kits.py                       # check every language day file, then write news/kits/hsk.json, jlpt.json, topik.json
  python3 news/make_kits.py --only zh             # check and write one language only (zh | ja | ko)
  python3 news/make_kits.py --missing zh DAY      # list tokens in news/zh/DAY.json that still need a dictionary entry (zh | ja | ko)

A language day file = news/<lang>/DAY.json:
  {"day": "YYYY-MM-DD", "articles": [ {"cat", "title", "warmup", "s": [5-6 sentences], "tr": [one translation per sentence],
                                       "gloss": {"token": ["reading", "meaning"]}} , … one per category, 10 in all ]}
  zh / ja: "s" = the sentence with every word separated by one space, punctuation as its own token ("我 今天 很 忙 。").
           A different sense of the same characters = "长#2" (shown as 长). "tr" and gloss meanings in Korean, warmup in Korean.
           gloss reading: zh = pinyin with tone marks (always); ja = hiragana reading (needed when the token has kanji; '' otherwise).
  ko:      "s" = the sentence written normally (spaces between eojeol); inside an eojeol, tappable pieces are split with '·'
           ("학교·에서 친구·를 만났·습니다."). "tr" and gloss meanings in English, warmup in English. gloss reading = base form ('' if same).
A token needs no gloss if the app's level dictionaries (hsk/*.json, jlpt/*.json, topik/*.json) or an earlier news day already have it.
The app never invents meanings, so the build stops if any token has no entry.
"""
import glob, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
KEEP = 30
CATS = ['entertainment', 'nature', 'culture', 'science', 'sports', 'economy', 'society', 'health', 'politics', 'odd']
LANGS = {'zh': {'kit': 'hsk'}, 'ja': {'kit': 'jlpt'}, 'ko': {'kit': 'topik'}}
PUNCT = re.compile(r'^[^\w぀-ヿ一-鿿가-힣]+$')
KANJI = re.compile(r'[一-鿿]')
HANGUL = re.compile(r'[가-힣]')
EDGE = re.compile(r'^([^\w가-힣]*)(.*?)([^\w가-힣]*)$', re.S)

def ko_tokens(line):                                  # '학교·에서 친구·를 만났·습니다.' → ['학교','에서',' ','친구','를',' ','만났','습니다','.']
    out = []
    for i, ej in enumerate(line.split()):
        if i: out.append(' ')
        m = EDGE.match(ej); pre, core, post = m.group(1), m.group(2), m.group(3)
        if pre: out.append(pre)
        out += [x for x in core.split('·') if x]
        if post: out.append(post)
    return out

def tokens(lang, s): return ko_tokens(s) if lang == 'ko' else s.split()

def base_dict(kit):                                   # every word the app's level files already explain
    D = {}
    for f in sorted(glob.glob(os.path.join(ROOT, kit, '*.json'))):
        if os.path.basename(f) == 'index.json': continue
        try: D.update(json.load(open(f, encoding='utf-8')).get('dict') or {})
        except Exception as e: sys.exit(f'{f}: {e}')
    return D

def english(day):
    f = os.path.join(HERE, 'days', day + '.json')
    if not os.path.exists(f): return {}
    return {a['cat']: a for a in json.load(open(f, encoding='utf-8')).get('articles', [])}

def ok_entry(lang, tok, e):
    if not (isinstance(e, list) and len(e) == 2 and e[1]): return False
    if lang == 'zh' and not e[0]: return False
    if lang == 'ja' and KANJI.search(tok.split('#')[0]) and not e[0]: return False
    return True

def build_lang(lang, miss_day=None):
    kit = LANGS[lang]['kit']; D = base_dict(kit); shared = {}; problems = []; missing = {}; items = []
    files = sorted(glob.glob(os.path.join(HERE, lang, '????-??-??.json')))
    for f in files:
        day = os.path.basename(f)[:-5]
        W = json.load(open(f, encoding='utf-8')); EN = english(day); cats = []
        if not EN: problems.append(f'{lang}/{day}: no English day file news/days/{day}.json')
        for a in W.get('articles', []):
            c = a.get('cat')
            if c not in CATS: problems.append(f'{lang}/{day}: unknown category {c}'); continue
            if c in cats: problems.append(f'{lang}/{day}: two {c} articles')
            cats.append(c)
            aid = f'news-{day}-{c}'
            for k in ('title', 'warmup', 's', 'tr'):
                if not a.get(k): problems.append(f'{aid}: missing {k}')
            S = a.get('s') or []; T = a.get('tr') or []
            if not (5 <= len(S) <= 6): problems.append(f'{aid}: {len(S)} sentences (need 5-6)')
            if len(T) != len(S): problems.append(f'{aid}: {len(T)} translations for {len(S)} sentences')
            if lang == 'ko' and a.get('warmup') and HANGUL.search(a['warmup']): problems.append(f'{aid}: Korean warmup must be English')
            if lang != 'ko' and a.get('warmup') and not HANGUL.search(a['warmup']): problems.append(f'{aid}: warmup must be Korean')
            G = a.get('gloss') or {}; used = {}; toks = []
            for s in S:
                tt = tokens(lang, s); toks.append(tt)
                for t in tt:
                    if PUNCT.match(t): continue
                    e = G.get(t) if ok_entry(lang, t, G.get(t)) else (shared.get(t) or D.get(t))
                    if e and ok_entry(lang, t, e): used[t] = e; continue
                    if miss_day and day == miss_day: missing.setdefault(c, {})[t] = ['', '']
                    else: problems.append(f'{aid}: no entry (reading + meaning) for "{t}"')
            for k, e in G.items():
                if ok_entry(lang, k, e) and k not in shared: shared[k] = e
            en = EN.get(c, {})
            item = {'id': aid, 'title': a.get('title', ''), 's': toks, 'tr': T, 'wu': a.get('warmup', ''), 'cat': c, 'date': en.get('date') or day,
                    'dateText': en.get('dateText', ''), 'place': en.get('place', ''), 'sources': en.get('sources', []), 'url': en.get('url', ''), '_d': used}
            items.append(item)
        if len(cats) != len(CATS) and not (miss_day and day == miss_day): problems.append(f'{lang}/{day}: {len(cats)} categories (need all {len(CATS)})')
    if miss_day: return missing, []
    days = sorted({i['id'][5:15] for i in items}, reverse=True)[:KEEP]
    keep = [i for i in items if i['id'][5:15] in days]
    keep.sort(key=lambda i: (i['id'][5:15], -CATS.index(i['cat'])), reverse=True)      # newest day first, categories in order
    dic = {}
    for n, i in enumerate(keep, 1): i['n'] = n; dic.update(i.pop('_d'))
    out = {'level': 'news', 'list': keep, 'dict': dic}
    return out, problems

def main():
    if '--missing' in sys.argv:
        i = sys.argv.index('--missing'); lang, day = sys.argv[i + 1], sys.argv[i + 2]
        miss, _ = build_lang(lang, day); print(json.dumps(miss, ensure_ascii=False, indent=1)); return
    os.makedirs(os.path.join(HERE, 'kits'), exist_ok=True); bad = []
    only = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else None
    for lang, L in LANGS.items():
        if only and lang != only: continue
        out, problems = build_lang(lang)
        if problems: bad += problems; continue
        p = os.path.join(HERE, 'kits', L['kit'] + '.json')
        json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        print(f'news/kits/{L["kit"]}.json: {len({i["id"][5:15] for i in out["list"]})} day(s), {len(out["list"])} articles, {len(out["dict"])} words, {os.path.getsize(p)} bytes')
    if bad:
        print('\n'.join(bad[:80])); print(f'{len(bad)} problem(s) — nothing written for those languages'); sys.exit(1)

if __name__ == '__main__': main()
