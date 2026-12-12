"""247단계: English — Today's Reading 자료 묶기
   weeks/<주>.json (기사: cat·title·date·dateText·place·sources·url·phrases·sentences) + weeks/<주>.gloss.json (그 주 기사의 낱말 뜻) + dict_base.json (공통 사전)
   → en/news.json 한 파일 (앱이 English를 열 때 받음).
   새 주 추가 = weeks/에 두 파일을 넣고 다시 만들기. 화면 코드는 고치지 않음.
   확인: 같은 낱말 나누기 규칙(en.js의 WORD)으로 모든 문장의 모든 낱말이 사전에 있는지 · 같은 분야에 같은 주 기사가 둘이 아닌지 · id가 겹치지 않는지.
   사전에 없는 낱말이 있으면 멈춤 (앱은 없는 뜻을 지어내지 않으므로, 빠진 뜻은 여기서 채워야 함)"""
import glob, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
CATS = ['entertainment', 'nature', 'culture', 'science', 'sports', 'economy', 'society', 'health', 'politics', 'odd']
WORD = re.compile(r"[$€£]?\d+(?:,\d{3})*(?:\.\d+)?(?:[–-]\d+)?(?:st|nd|rd|th)?|[A-Za-zÀ-ÖØ-öø-ÿ]+(?:[’'][A-Za-zÀ-ÖØ-öø-ÿ]+)*(?:-[A-Za-zÀ-ÖØ-öø-ÿ]+)*")
norm = lambda s: s.lower().replace('’', "'").replace('‘', "'")

def keys(a, si):
    s = a['sentences'][si]; ws = [norm(m.group(0)) for m in WORD.finditer(s)]
    ph = [norm(p).split() for p in a.get('phrases', [])]; out = []; i = 0
    while i < len(ws):
        n, k = 1, ws[i]
        for p in ph:
            if len(p) > n and ws[i:i + len(p)] == p: n, k = len(p), ' '.join(p)
        out.append(k); i += n
    return out

def look(a, base, k, si):
    G = a.get('gloss', {})
    for x in (k + '#s' + str(si), k):
        if x in G: return G[x]
        if x in base: return base[x]
    if k.endswith("'s"): return look(a, base, k[:-2], si)
    return None

def main():
    base = {k: v for k, v in json.load(open(HERE + '/dict_base.json', encoding='utf-8')).items() if not k.startswith('_')}
    kob = json.load(open(HERE + '/dict_base.ko.json', encoding='utf-8')) if os.path.exists(HERE + '/dict_base.ko.json') else {}
    def withKo(e, ko):                                    # 248단계: [원형, 품사, 영어 뜻, 예문, 읽을 말, 한국어 뜻]
        e = list(e) + [''] * (5 - len(e)) if len(e) < 5 else list(e[:5])
        return e + [ko or '']
    base = {k: withKo(v, kob.get(k)) for k, v in base.items()}
    weeks, seen, problems = [], set(), []
    for f in sorted(glob.glob(HERE + '/weeks/*.json')):
        if f.endswith('.gloss.json') or f.endswith('.ko.json'): continue
        W = json.load(open(f, encoding='utf-8')); g = f[:-5] + '.gloss.json'
        G = {k: v for k, v in (json.load(open(g, encoding='utf-8')) if os.path.exists(g) else {}).items() if not k.startswith('_')}
        kf = f[:-5] + '.ko.json'; KO = json.load(open(kf, encoding='utf-8')) if os.path.exists(kf) else {'sentences': {}, 'gloss': {}}
        cats = set()
        for a in W['articles']:
            assert a['cat'] in CATS, (f, a['cat'])
            if a['cat'] in cats: problems.append(f'{W["week"]}: two {a["cat"]} articles')
            cats.add(a['cat'])
            a.setdefault('id', W['week'] + '-' + a['cat'])
            if a['id'] in seen: problems.append('duplicate id ' + a['id'])
            seen.add(a['id'])
            for k in ('title', 'date', 'sources', 'sentences'): assert a.get(k), (a['id'], k)
            kg = KO.get('gloss', {}).get(a['cat'], {})
            a['gloss'] = {k: withKo(v, kg.get(k)) for k, v in G.get(a['cat'], {}).items()}
            a['ko'] = KO.get('sentences', {}).get(a['cat'], [])
            if len(a['ko']) != len(a['sentences']): problems.append(f'{a["id"]}: {len(a["ko"])} Korean sentences for {len(a["sentences"])}')
            for k in kg:
                if k not in a['gloss']: problems.append(f'{a["id"]}: Korean meaning for unknown word "{k}"')
            for e in list(a['gloss'].values()) + []:
                assert isinstance(e, list) and len(e) >= 3, (a['id'], e)
            for si in range(len(a['sentences'])):
                for k in keys(a, si):
                    e = look(a, base, k, si)
                    if not e or not e[1] or not e[2]: problems.append(f'{a["id"]} s{si}: no entry for "{k}"')
                    elif len(e) < 6 or not e[5]: problems.append(f'{a["id"]} s{si}: no Korean meaning for "{k}"')
        weeks.append({'week': W['week'], 'label': W.get('label', ''), 'articles': W['articles']})
    if problems:
        print('\n'.join(problems)); sys.exit('make_en: fix the dictionary first')
    out = {'v': 1, 'base': base, 'weeks': weeks}
    open(HERE + '/news.json', 'w', encoding='utf-8').write(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
    n = sum(len(w['articles']) for w in weeks)
    print(f'en/news.json: {len(weeks)} week(s), {n} articles, {os.path.getsize(HERE + "/news.json")} bytes')

if __name__ == '__main__': main()
