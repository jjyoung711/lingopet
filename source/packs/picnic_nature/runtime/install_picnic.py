#!/usr/bin/env python3
"""Install the LingoPet beach and mountain campsite collection into a local web checkout."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import tempfile

ROOT = Path(__file__).resolve().parents[1]
PREFIX = 'assets/picnic-nature'
MARK = '/* LingoPet picnic nature catalog v1 */'
CACHE_START = '/* LingoPet picnic nature cache */'
CACHE_END = '/* end LingoPet picnic nature cache */'
FAMILIES = {'beach': ('parasol', 'mat', 'chair', 'sandcastle'), 'camp': ('chair', 'rack', 'tent')}
EXTRAS = {'beach': ('volleyball', 'mat-set'), 'camp': ('chair-front', 'tent-front')}
SCRIPTS = ('effects/picnic-fx.js', 'runtime/ambience.js', 'runtime/picnic-session.js',
           'runtime/lingopet-host.js', 'runtime/picnic-catalog.js', 'runtime/catalog-data.js')


def replace_once(source, old, new):
    if source.count(old) != 1:
        raise ValueError('Integration point changed in this checkout: ' + old[:110])
    return source.replace(old, new, 1)


def update_html(source):
    links = '<link rel="stylesheet" href="' + PREFIX + '/runtime/picnic-note.css">\n'
    links += '\n'.join('<script src="' + PREFIX + '/' + path + '"></script>' for path in SCRIPTS)
    links += '\n<style>.pk-pick .pk-picked-name{position:absolute;z-index:3;top:calc(14px + env(safe-area-inset-top));left:calc(14px + env(safe-area-inset-left));margin:0;padding:.55em .9em;border-radius:20px;background:#173934e6;color:#fff;font:700 16px/1.25 var(--font-ui);pointer-events:none}.pk-picked-name[hidden]{display:none}</style>'
    if MARK in source:
        if not all(PREFIX + '/' + path in source for path in SCRIPTS):
            raise ValueError('Partially installed picnic scripts. Check the current index.html.')
        return source
    anchor = '<script src="assets/club/picnic-club.js"></script>'
    source = replace_once(source, anchor, anchor + '\n' + links)
    anchor = '  const PicnicCore = (() => {'
    source = replace_once(source, anchor, '  ' + MARK + '\n  const PICNIC_COLLECTION = window.LingoPetPicnicCollections.install(PICNIC_DATA,window.LingoPetPicnicCatalogData);\n' + anchor)
    edits = [
        ("else setPet(st.W * 0.5, st.H * Math.min(0.92, st.g.top + 0.42));",
         "else { const footY = st.H * Math.min(0.92,st.g.top + 0.42); setPet(PICNIC_COLLECTION.arrivalX(st,baseH(),footY),footY); }"),
        ("const NAME = { yard: 'Yard', beach: 'Beach', camp: 'Campground', club: 'Club' };",
         "const NAME = { yard: 'Yard', beach: PICNIC_COLLECTION.placeName('beach'), camp: PICNIC_COLLECTION.placeName('camp'), club: 'Club' };"),
        ("['yard', 'Yard'], ['beach', 'Beach'], ['camp', 'Camp'], ['club','Club']",
         "['yard', 'Yard'], ['beach', NAME.beach], ['camp', NAME.camp], ['club','Club']"),
        ('<div class="pk-view-w"><div class="pk-track"></div></div>',
         '<div class="pk-view-w"><div class="pk-track"></div></div><p class="pk-picked-name" aria-live="polite" hidden></p>'),
        ("root.querySelector('.pk-go').setAttribute('aria-label', 'Go: ' + destName(dk));",
         "const label = root.querySelector('.pk-picked-name'); label.hidden = !PICNIC_COLLECTION.applies(dk); label.textContent = label.hidden ? '' : destName(dk); root.querySelector('.pk-go').setAttribute('aria-label', 'Go: ' + destName(dk));"),
        ("const famOf = (v) => (v.prop ? null : D.dest[v.dest].fam[v.fam]);",
         "const famOf = (v) => PICNIC_COLLECTION.family(D, v);"),
        ("return !!v && (v.prop || !!ensure(S).own[id]);",
         "return !!v && (v.prop || PICNIC_COLLECTION.projectedOwnership(ensure(S),v));"),
        ("return v ? ensure(S).scene[v.dest].items[id] || null : null;",
         "return v ? PICNIC_COLLECTION.placed(ensure(S),v) : null;"),
        ("const v = ITEM[id]; if (!v || v.prop) return { ok: false, why: 'unknown' };\n      const P = ensure(S); if (P.own[id])",
         "const v = ITEM[id]; if (!v || v.prop || v.legacyColor) return { ok: false, why: 'unknown' };\n      const P = ensure(S); if (owns(S,id))"),
        ("v.dest === st.dest && C.owns(S, v.id) && !items[v.id]",
         "v.dest === st.dest && !v.legacyColor && C.owns(S,v.id) && !C.placedAt(S,v.id)"),
        ("const own = !!P.own[v.id], at = P.scene[dest].items[v.id], cost = C.price(v.id)",
         "const own = C.owns(S,v.id), at = C.placedAt(S,v.id), cost = C.price(v.id)"),
        ("const key = [Shop.tab, Shop.place || 'room', Shop.style || 'all'].join('|')",
         "const key = [Shop.tab, Shop.place || 'room', PICNIC_COLLECTION.applies(Shop.place) ? PICNIC_COLLECTION.selected(Shop.place) : Shop.style || 'all'].join('|')"),
        ("if (Picnic.hasThemes(Shop.place)) body.appendChild(styleChips()); Picnic.shopBody",
         "if (PICNIC_COLLECTION.applies(Shop.place)) body.appendChild(PICNIC_COLLECTION.filterBar(Shop.place,render,() => Sound.tap())); else if (Picnic.hasThemes(Shop.place)) body.appendChild(styleChips()); Picnic.shopBody"),
        ("const base = mk('div', 'pk-it', img(v.img));",
         "const base = mk('div', 'pk-it', img(v.id === 'camp.default.campfire' ? PICNIC_COLLECTION.hearth(Pet.S.picnic.scene.camp.items,C.ITEM) : v.img));"),
        ("            ball.appendChild(bh); ball.dataset.of = id; st.layer.appendChild(ball); bx.ball = ball;\n          }\n        });",
         "            ball.appendChild(bh); ball.dataset.of = id; st.layer.appendChild(ball); bx.ball = ball;\n          }\n        });\n        if (st.picnicNature) st.picnicNature.sync();"),
        ("          start();\n          st.layer.parentNode.appendChild(st.pet.el);",
         "          start();\n          st.picnicNature = window.LingoPetPicnicNature.mount({st, Pet, AudioHub, Sound});\n          st.layer.parentNode.appendChild(st.pet.el);"),
        ("if (!st) return; if (st.pick) { st.pick.destroy(); st.pick = null; } stopYardAction();",
         "if (!st) return; if (st.picnicNature) st.picnicNature.destroy(); if (st.pick) { st.pick.destroy(); st.pick = null; } stopYardAction();")
    ]
    for old, new in edits:
        source = replace_once(source, old, new)
    # Friends see the same themed hearth; the friend scene has no claim handlers.
    old_friend = "const e = mk('div', 'pk-it', img(v.img)); e.style.cssText"
    source = replace_once(source, old_friend, """const e = mk('div', 'pk-it', img(v.id === 'camp.default.campfire' ? PICNIC_COLLECTION.hearth(fv.pk.camp,C.ITEM) : v.img)); e.style.cssText""")
    section = """      if (PICNIC_COLLECTION.applies(dest)) {
        const chosen = PICNIC_COLLECTION.selected(dest);
        for (const theme of PICNIC_COLLECTION.groups(chosen)) {
          const row = mk('section','sh-line'), title = document.createElement('h4'), grid = mk('div','sh-tiers sh-one');
          title.textContent = PICNIC_COLLECTION.themeLabel(theme);
          row.append(title,grid);
          d.items.filter(item => PICNIC_COLLECTION.matches(item,theme.id)).forEach((item,i) => {
            grid.appendChild(card(C.ITEM[item.id],i,''));
          });
          wrap.appendChild(row);
        }
        body.appendChild(wrap); return;
      }
"""
    anchor = "      const pick = (fk) => d.items.filter((v) => v.fam === fk"
    return replace_once(source, anchor, section + anchor)


def make_catalog(pack, old, requested):
    by_id = {t['id']:t for t in pack['themes'] if t['id'] != 'red'}
    if not by_id or any(not re.fullmatch(r'[a-z][a-z0-9_]*', k) for k in by_id):
        raise ValueError('Invalid theme definitions in catalog.json')
    active = set(by_id) if requested is None else set(requested) - {'red'}
    if active - by_id.keys():
        raise ValueError('Unknown theme IDs: ' + ', '.join(sorted(active - by_id.keys())))
    # Re-importing one more collection retains those already installed.
    old_ids = {t['id'] for t in old.get('themes', []) if t['id'] != 'red'}
    if old_ids - by_id.keys():
        raise ValueError('The checkout contains additional picnic themes; merge their catalog before installing.')
    active.update(old_ids)
    themes = [v for k,v in by_id.items() if k in active]
    selected = [v for v in pack['items'] if v['theme'] in active]
    keys = [(r['destination'],r['theme'],r['family']) for r in selected]
    expected = {(p,t,f) for p,families in FAMILIES.items() for t in active for f in families}
    if len(keys) != len(set(keys)) or set(keys) != expected:
        raise ValueError('Missing or duplicate catalog rows for one or more chosen collections.')
    for t in themes:
        if not all(isinstance(t.get(k), str) and t[k] for k in ('en','ko')):
            raise ValueError('Missing localized name for ' + t['id'])
    return {'themes':themes, 'items':selected}


def collect(catalog):
    files = {}
    def get(rel):
        files[rel] = (ROOT / rel).read_bytes()
    for dest, families in FAMILIES.items():
        for theme in ['red', *[t['id'] for t in catalog['themes']]]:
            names = families + EXTRAS[dest]
            if dest == 'camp' and theme != 'red':
                names += ('hearth',)
            for name in names:
                get(f'furniture/{dest}/{theme}/{name}.png')
    for folder in ('audio','backgrounds','effects'):
        for path in sorted((ROOT / folder).rglob('*')):
            if path.suffix.lower() in {'.mp3','.wav','.webp','.png','.js','.ogg','.json'}:
                get(path.relative_to(ROOT).as_posix())
    for rel in (*SCRIPTS, 'runtime/picnic-note.css'):
        if rel != 'runtime/catalog-data.js':
            get(rel)
    encoded = json.dumps(catalog, ensure_ascii=False, separators=(',',':'))
    files['catalog.json'] = encoded.encode()
    files['runtime/catalog-data.js'] = ('window.LingoPetPicnicCatalogData=' + encoded + ';\n').encode()
    return files


def update_worker(source, files):
    start, end = source.count(CACHE_START), source.count(CACHE_END)
    if start != end or start > 1:
        raise ValueError('Partially installed cache block.')
    if start:
        source = re.sub(re.escape(CACHE_START) + r'.*?' + re.escape(CACHE_END) + '\n', '', source, flags=re.S)
    hashes = {PREFIX+'/'+k:hashlib.sha256(v).hexdigest()[:12] for k,v in sorted(files.items())}
    preload = [PREFIX+'/'+p for p in (*SCRIPTS, 'runtime/picnic-note.css')]
    block = (CACHE_START + '\nObject.assign(H,' + json.dumps(hashes, separators=(',',':')) +
             ');\nPRE.push(...' + json.dumps(preload, separators=(',',':')) + ');\n' + CACHE_END + '\n')
    anchor = 'const BASE = new URL(self.registration.scope).pathname;'
    source = replace_once(source, anchor, block + anchor)
    version = hashlib.sha256(block.encode()).hexdigest()[:12]
    pat = re.compile(r"(const V = ')([^']+)(')")
    if len(pat.findall(source)) != 1:
        raise ValueError('Service-worker cache version format has changed.')
    return pat.sub(lambda m: m[1]+re.sub(r'-picnicnature-[a-f0-9]{12}', '', m[2])+'-picnicnature-'+version+m[3], source)


def write_file(path, data):
    if path.exists() and path.read_bytes() == data:
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as tmp:
        tmp.write(data)
        name = tmp.name
    os.chmod(name, path.stat().st_mode & 0o777 if path.exists() else 0o644)
    os.replace(name, path)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('checkout', type=Path, help='Directory containing LingoPet index.html and sw.js')
    parser.add_argument('--themes', help='Comma-separated theme IDs. Red is always retained. Default: all.')
    parser.add_argument('--check', action='store_true', help='Validate inputs, assets and integration points without writing')
    args = parser.parse_args()
    repo = args.checkout.resolve()
    target = repo/PREFIX
    pack = json.loads((ROOT/'catalog.json').read_text(encoding='utf-8'))
    prior = target/'catalog.json'
    if target.exists() and not prior.is_file() and any(target.iterdir()):
        raise ValueError(f'Unrecognized existing directory: {target}')
    old = json.loads(prior.read_text(encoding='utf-8')) if prior.exists() else {}
    selected = [s.strip() for s in args.themes.split(',') if s.strip()] if args.themes else None
    catalog = make_catalog(pack, old, selected)
    files = collect(catalog)
    html = update_html((repo/'index.html').read_text(encoding='utf-8'))
    sw = update_worker((repo/'sw.js').read_text(encoding='utf-8'), files)
    if not args.check:
        for rel, data in files.items():
            write_file(target/rel, data)
        write_file(repo/'index.html', html.encode())
        write_file(repo/'sw.js', sw.encode())
    print(('Checked' if args.check else 'Installed'), len(catalog['themes']), 'themes + original red,',
          len(catalog['items']) + 7, 'shop items, one shared campfire,', len(files), 'resources.')


if __name__ == '__main__':
    try:
        main()
    except (OSError, ValueError, KeyError) as exc:
        raise SystemExit(str(exc))
