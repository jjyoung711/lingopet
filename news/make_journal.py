"""LingoPet English — Daily Journal: build en/journal.json from news/journal/*.json

Usage (run from the repo root):
  python3 news/make_journal.py                  # check every journal day file, then write en/journal.json (last KEEP days)
  python3 news/make_journal.py --missing DAY    # list words in news/journal/DAY.json that still need a dictionary entry

A day file = news/journal/YYYY-MM-DD.json:
  {"day": "YYYY-MM-DD", "label": "December 3, 2026", "articles": [ one per field, 8 in all ]}
An article (see news/GUIDE.md, "Daily Journal"):
  {"field", "title" (the paper's own title), "journal", "authors", "published" (YYYY-MM-DD), "doi", "url", "type",
   "warmup" (1–2 Korean sentences), "phrases": [..], "sentences": [15 sentences], "ko": [15 Korean sentences],
   "gloss": {"word": [base form, part of speech, meaning in English, example, text to speak, Korean meaning]}}
Words already in news/dict_base.json, in any Daily News day or in an earlier journal day need no gloss here.
The build copies every entry an article needs into that article's own gloss, so the app needs only this file.
"""
import glob, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from make_en import keys, six, load_base, ok
OUT = os.path.join(ROOT, 'en', 'journal.json')
KEEP = 30
FIELDS = ['politics', 'economics', 'society', 'science', 'health', 'humanities', 'arts', 'language']
NS = 15                                              # sentences per summary

def files(sub):
    return sorted(f for f in glob.glob(os.path.join(HERE, sub, '*.json')) if re.match(r'\d{4}-\d\d-\d\d\.json$', os.path.basename(f)))

def news_shared():                                    # words already glossed in Daily News (any day)
    sh = {}
    for f in files('days'):
        for a in json.load(open(f, encoding='utf-8')).get('articles', []):
            for G in [a.get('gloss') or {}] + [lv.get('gloss') or {} for lv in (a.get('levels') or {}).values()]:
                for k, e in G.items():
                    e = six(e)
                    if '#s' not in k and ok(e) and k not in sh: sh[k] = e
    return sh

def main():
    base = load_base(); shared = news_shared(); days, seen, dois, problems = [], set(), {}, []
    miss_day = sys.argv[sys.argv.index('--missing') + 1] if '--missing' in sys.argv else None
    missing = {}
    for f in files('journal'):
        W = json.load(open(f, encoding='utf-8')); day = W.get('day') or os.path.basename(f)[:-5]
        fields = []
        for a in W.get('articles', []):
            if a.get('field') not in FIELDS: problems.append(f'{day}: unknown field {a.get("field")}'); continue
            if a['field'] in fields: problems.append(f'{day}: two {a["field"]} articles')
            fields.append(a['field'])
            a['id'] = 'j-' + day + '-' + a['field']
            if a['id'] in seen: problems.append('duplicate id ' + a['id'])
            seen.add(a['id'])
            for k in ('title', 'journal', 'authors', 'published', 'url', 'sentences', 'ko', 'warmup'):
                if not a.get(k): problems.append(f'{a["id"]}: missing {k}')
            d = (a.get('doi') or a.get('url') or '').lower().strip()
            if d in dois and dois[d] != day: problems.append(f'{a["id"]}: same paper as {dois[d]} ({d})')
            dois.setdefault(d, day)
            n = len(a.get('sentences') or [])
            if n != NS: problems.append(f'{a["id"]}: {n} sentences (need {NS})')
            if len(a.get('ko') or []) != n: problems.append(f'{a["id"]}: {len(a.get("ko") or [])} Korean sentences for {n}')
            a['gloss'] = {k: six(v) for k, v in (a.get('gloss') or {}).items()}
            need = {}
            for si in range(n):
                for k in keys(a, si):
                    own = a['gloss'].get(k + '#s' + str(si)) or a['gloss'].get(k)
                    if ok(own): continue
                    e = base.get(k) or shared.get(k)
                    if not ok(e) and k.endswith("'s"):
                        k2 = k[:-2]; e = a['gloss'].get(k2) or base.get(k2) or shared.get(k2)
                        if ok(e): need[k2] = e; continue
                    if ok(e): need[k] = e; continue
                    if miss_day and day == miss_day: missing.setdefault(a['field'], {})[k] = ['', '', '', '', '', '']
                    else: problems.append(f'{a["id"]} s{si}: no entry (or no Korean meaning) for "{k}"')
            for k, e in a['gloss'].items():           # later days may reuse this day's words
                if '#s' not in k and ok(e) and k not in shared: shared[k] = e
            a['gloss'] = dict(need, **a['gloss'])        # the app looks up only this article's gloss
            a['kind'] = 'journal'; a['date'] = a.get('published') or day
        if len(fields) != len(FIELDS) and not (miss_day and day == miss_day): problems.append(f'{day}: {len(fields)} fields (need all {len(FIELDS)})')
        days.append({'day': day, 'label': W.get('label', ''), 'articles': W.get('articles', [])})
    if miss_day:
        print(json.dumps(missing, ensure_ascii=False, indent=1)); print(sum(len(v) for v in missing.values()), 'words to fill', file=sys.stderr)
        return
    if problems:
        print('\n'.join(problems)); sys.exit('make_journal: fix the journal day files first')
    keep = days[-KEEP:]
    out = {'v': 1, 'fields': FIELDS, 'days': keep}
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    open(OUT, 'w', encoding='utf-8').write(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
    print(f'en/journal.json: {len(keep)} day(s), {sum(len(d["articles"]) for d in keep)} articles, {os.path.getsize(OUT)} bytes')

if __name__ == '__main__': main()
