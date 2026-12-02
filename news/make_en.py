"""LingoPet English — Today's Reading: build en/news.json from news/days/*.json

Usage (run from the repo root):
  python3 news/make_en.py                  # check every day file, then write en/news.json (last KEEP days)
  python3 news/make_en.py --missing DAY    # list words in news/days/DAY.json that still need a dictionary entry

A day file = news/days/YYYY-MM-DD.json:
  {"day": "YYYY-MM-DD", "label": "December 1, 2026", "articles": [ one article per category, 10 in all ]}
An article:
  {"cat", "title", "date", "dateText", "place", "sources": [..], "url", "phrases": [..],
   "sentences": [5-6 sentences], "ko": [one Korean translation per sentence],
   "gloss": {"word": [base form ('' = same), part of speech, meaning in easy English, one easy example, text to speak ('' = same), Korean meaning]},
   "warmup": "1–2 Korean sentences: the gist of the story, read before reading (not a translation of a sentence)"}
Levels: the article itself is Level 3 (TOEFL). Optional "levels": {"1": {...}, "2": {...}} holds the same story rewritten
for Level 1 (middle school) and Level 2 (Korean CSAT / 수능): {"title" (optional), "phrases" (optional), "sentences", "ko", "gloss"}.
They become their own articles (id + "-l1" / "-l2", "lv": 1 / 2); a level word missing from its own gloss may use the article's gloss.
Word keys are lowercase with a straight apostrophe. "word#s2" = only in that article's 3rd sentence.
A word needs no gloss here if news/dict_base.json (+ dict_base.ko.json) or an earlier day already has it.
The app never invents meanings, so the build stops if any word has no entry or no Korean meaning.
"""
import glob, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, 'en', 'news.json')
KEEP = 30                                            # days kept in en/news.json (older days stay in news/days)
CATS = ['entertainment', 'nature', 'culture', 'science', 'sports', 'economy', 'society', 'health', 'politics', 'odd']
WORD = re.compile(r"[$€£]?\d+(?:,\d{3})*(?:\.\d+)?(?:[–-]\d+)?(?:st|nd|rd|th)?|[A-Za-zÀ-ÖØ-öø-ÿ]+(?:[’'][A-Za-zÀ-ÖØ-öø-ÿ]+)*(?:-[A-Za-zÀ-ÖØ-öø-ÿ]+)*")
norm = lambda s: s.lower().replace('’', "'").replace('‘', "'")

def keys(a, si):                                     # same word split as the app (src/en.js toks)
    s = a['sentences'][si]; ws = [norm(m.group(0)) for m in WORD.finditer(s)]
    ph = [norm(p).split() for p in a.get('phrases', [])]; out = []; i = 0
    while i < len(ws):
        n, k = 1, ws[i]
        for p in ph:
            if len(p) > n and ws[i:i + len(p)] == p: n, k = len(p), ' '.join(p)
        out.append(k); i += n
    return out

def six(e):
    e = list(e)
    return (e + [''] * (6 - len(e)))[:6]

def load_base():
    base = {k: v for k, v in json.load(open(os.path.join(HERE, 'dict_base.json'), encoding='utf-8')).items() if not k.startswith('_')}
    kf = os.path.join(HERE, 'dict_base.ko.json'); kob = json.load(open(kf, encoding='utf-8')) if os.path.exists(kf) else {}
    return {k: six(list(v[:5]) + [''] * (5 - len(v[:5])) + [kob.get(k, '')]) for k, v in base.items()}

def day_files():
    return sorted(f for f in glob.glob(os.path.join(HERE, 'days', '*.json')) if re.match(r'\d{4}-\d\d-\d\d\.json$', os.path.basename(f)))

def ok(e): return e and e[1] and e[2] and e[5]

def main():
    base = load_base(); shared = {}; days, seen, problems = [], set(), []
    miss_day = sys.argv[sys.argv.index('--missing') + 1] if '--missing' in sys.argv else None
    missing = {}
    for f in day_files():
        W = json.load(open(f, encoding='utf-8')); day = W.get('day') or os.path.basename(f)[:-5]
        cats = []; extra = []
        for a in W.get('articles', []):
            if a.get('cat') not in CATS: problems.append(f'{day}: unknown category {a.get("cat")}'); continue
            if a['cat'] in cats: problems.append(f'{day}: two {a["cat"]} articles')
            cats.append(a['cat'])
            a.setdefault('id', day + '-' + a['cat'])
            if a['id'] in seen: problems.append('duplicate id ' + a['id'])
            seen.add(a['id'])
            for k in ('title', 'date', 'sources', 'sentences', 'warmup'):
                if not a.get(k): problems.append(f'{a["id"]}: missing {k}')
            if not (5 <= len(a.get('sentences', [])) <= 6): problems.append(f'{a["id"]}: {len(a.get("sentences", []))} sentences (need 5-6)')
            a['gloss'] = {k: six(v) for k, v in (a.get('gloss') or {}).items()}
            if len(a.get('ko') or []) != len(a.get('sentences') or []): problems.append(f'{a["id"]}: {len(a.get("ko") or [])} Korean sentences for {len(a.get("sentences") or [])}')
            for si in range(len(a.get('sentences', []))):
                for k in keys(a, si):
                    e = a['gloss'].get(k + '#s' + str(si)) or a['gloss'].get(k) or base.get(k) or shared.get(k)
                    if not ok(e):
                        if k.endswith("'s"):
                            e2 = a['gloss'].get(k[:-2]) or base.get(k[:-2]) or shared.get(k[:-2])
                            if ok(e2): continue
                        if miss_day and day == miss_day: missing.setdefault(a['cat'], {})[k] = ['', '', '', '', '', '']
                        else: problems.append(f'{a["id"]} s{si}: no entry (or no Korean meaning) for "{k}"')
            for k, e in a['gloss'].items():               # later days may reuse this day's words
                if '#s' not in k and ok(e) and k not in shared: shared[k] = e
            a['lv'] = 3
            for L, lv in sorted((a.get('levels') or {}).items()):      # same story for Level 1 / Level 2
                if L not in ('1', '2'): problems.append(f'{a["id"]}: unknown level {L}'); continue
                v = {k: a.get(k) for k in ('cat', 'date', 'dateText', 'place', 'sources', 'url', 'warmup')}
                if lv.get('warmup'): v['warmup'] = lv['warmup']
                v.update(id=a['id'] + '-l' + L, lv=int(L), title=lv.get('title') or a['title'], phrases=lv.get('phrases', a.get('phrases', [])),
                         sentences=lv.get('sentences') or [], ko=lv.get('ko') or [], gloss={k: six(e) for k, e in (lv.get('gloss') or {}).items()})
                if not (5 <= len(v['sentences']) <= 6): problems.append(f'{v["id"]}: {len(v["sentences"])} sentences (need 5-6)')
                if len(v['ko']) != len(v['sentences']): problems.append(f'{v["id"]}: {len(v["ko"])} Korean sentences for {len(v["sentences"])}')
                for si in range(len(v['sentences'])):
                    for k in keys(v, si):
                        own = v['gloss'].get(k + '#s' + str(si)) or v['gloss'].get(k)
                        if ok(own): continue
                        pa = a['gloss'].get(k)
                        if ok(pa): v['gloss'][k] = pa; continue          # the article's own meaning (same story, same sense)
                        e = base.get(k) or shared.get(k)
                        if not ok(e) and k.endswith("'s"):
                            e = v['gloss'].get(k[:-2]) or a['gloss'].get(k[:-2]) or base.get(k[:-2]) or shared.get(k[:-2])
                            if ok(e) and not ok(v['gloss'].get(k[:-2])): v['gloss'][k[:-2]] = e
                        if ok(e): continue
                        if miss_day and day == miss_day: missing.setdefault(a['cat'] + '@L' + L, {})[k] = ['', '', '', '', '', '']
                        else: problems.append(f'{v["id"]} s{si}: no entry (or no Korean meaning) for "{k}"')
                for k, e in v['gloss'].items():
                    if '#s' not in k and ok(e) and k not in shared: shared[k] = e
                if v['id'] in seen: problems.append('duplicate id ' + v['id'])
                seen.add(v['id']); extra.append(v)
        if len(cats) != len(CATS) and not (miss_day and day == miss_day): problems.append(f'{day}: {len(cats)} categories (need all {len(CATS)})')
        arts = [{k: x for k, x in a.items() if k != 'levels'} for a in W.get('articles', [])]
        days.append({'week': day, 'label': W.get('label', ''), 'articles': arts, 'levels': extra})      # Level 1·2 apart from 'articles' (older app versions read only 'articles')
    if miss_day:
        print(json.dumps(missing, ensure_ascii=False, indent=1)); print(sum(len(v) for v in missing.values()), 'words to fill', file=sys.stderr)
        return
    if problems:
        print('\n'.join(problems)); sys.exit('make_en: fix the day files first')
    keep = days[-KEEP:]
    used = {}                                            # earlier days' words that the kept days need → ship them as base
    for d in keep:
        for a in d['articles'] + d['levels']:
            for si in range(len(a['sentences'])):
                for k in keys(a, si):
                    if not (a['gloss'].get(k + '#s' + str(si)) or a['gloss'].get(k) or base.get(k)):
                        kk = k if shared.get(k) else k[:-2]
                        if shared.get(kk): used[kk] = shared[kk]
    out = {'v': 1, 'base': dict(base, **used), 'weeks': keep}
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    open(OUT, 'w', encoding='utf-8').write(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
    print(f'en/news.json: {len(keep)} day(s), {sum(len(d["articles"]) for d in keep)} articles + {sum(len(d["levels"]) for d in keep)} level versions, {os.path.getsize(OUT)} bytes')

if __name__ == '__main__': main()
