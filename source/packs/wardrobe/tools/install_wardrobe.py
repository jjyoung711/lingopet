#!/usr/bin/env python3
"""Connect the included wardrobe files to an existing LingoPet web root."""
from argparse import ArgumentParser
from pathlib import Path
import hashlib
import json
import re
import sys
import tempfile
import os

MARK = '<!-- LingoPet wardrobe integration v1 -->'
BRIDGE = """  window.PetWardrobe.connect({
    read() {
      const pet = Pet.ready && Pet.S && Pet.S.dog;
      if (!pet) return null;
      const growth = Pet.xp();
      return {id:pet.id, breed:breedOf(pet.breed), stage:growth && growth.stage === 'baby' ? 'baby' : 'young', theme:pet.outfit || ''};
    },
    on(callback) { return Pet.on(callback); },
    preview() { const d = Pet.S && Pet.S.dog; return d ? dogSVG(d.breed, 'happy') : ''; },
    price: 300,      /* 274단계: 테마 옷 한 벌 300코인 (한 번 사면 모든 펫) */
    owns(theme) { return Pet.outfitOwn(theme); },
    buy(theme, name) { return Pet.outfitBuy(theme, 300, name, 'outfit:' + theme + ':' + Date.now()); },
    coins() { return Pet.S && Pet.S.coins ? Pet.S.coins.balance : 0; },
    coinIcon() { return coinIc(); },
    fx(kind) { try { if (kind === 'cash') Sound.cash(); else if (kind === 'error') Sound.error(); else Sound.tap(); } catch (e) { /* 무시 */ } },
    set(expectedId, theme) {
      const pet = Pet.ready && Pet.S && Pet.S.dog;
      if (!pet || pet.id !== expectedId || !window.PetWardrobe.isTheme(theme)) return false;
      if (theme && !Pet.outfitOwn(theme)) return false;
      if ((pet.outfit || '') !== theme) {
        if (theme) pet.outfit = theme; else delete pet.outfit;
        Pet.save('wardrobe');
      }
      return true;
    }
  });
"""
JS = 'window.PetWardrobe'
ATTR_G = '${window.PetWardrobe.snapshotAttrs(g,"young")}'
ATTR_P = '${window.PetWardrobe.snapshotAttrs(p,p.k && !String(p.k).endsWith("@y") ? "baby" : "young")}'

def patch_page(text):
    if MARK in text:
        # Another optional action pack can have been applied after the wardrobe.
        return text.replace('await window.LingoPetActions.play(host, data, key, {','await window.PetWardrobe.playAction(window.LingoPetActions,host,data,key,{').replace('await player.play(host, data, key, {','await window.PetWardrobe.playAction(player,host,data,key,{')
    def swap(before, after, count=1):
        nonlocal text
        found = text.count(before)
        if found != count:
            raise ValueError(f"App structure differs near {before[:84]!r} (expected {count}, found {found}).")
        text = text.replace(before, after)
    anchor = '<script src="acc/fit-v3/render.js"></script>'
    swap(anchor,anchor + '\n' + MARK + '\n<link rel="stylesheet" href="assets/wardrobe/app.css">\n<script src="assets/wardrobe/renderer.js"></script>\n<script src="assets/wardrobe/app.js"></script>')
    anchor = '  window.__petSkip = (h) => Pet.skip(h);'
    swap(anchor,BRIDGE + anchor)
    swap("body.appendChild(wearTab()); return;", "window.PetWardrobe.mount(body, wearTab); return;")
    anchor = 'v.replaceChildren(HG.host); HG.api.enter(where);'
    swap(anchor,'v.replaceChildren(HG.host); window.PetWardrobe.observe(HG.host.shadowRoot); HG.api.enter(where);')
    anchor = "const sheet = W2.baby ? img : WalkTint.get(W2.img, img, col), CELL = W2.cell, M = W2.m;"
    swap(anchor, "const originalSheet = W2.baby ? img : WalkTint.get(W2.img, img, col), CELL = W2.cell, M = W2.m;\n      let sheet = originalSheet;\n      window.PetWardrobe.watchWalk(cv, W2.img, originalSheet, dressed => { sheet = dressed; });")
    # Native enrichment is built into 12.34.0 and optionally installed on 12.33.0.
    if 'window.LingoPetActions.play(host, data, key, {' in text:
        swap('await window.LingoPetActions.play(host, data, key, {','await window.PetWardrobe.playAction(window.LingoPetActions,host,data,key,{')
    if 'await player.play(host, data, key, {' in text:
        swap('await player.play(host, data, key, {','await window.PetWardrobe.playAction(player,host,data,key,{')
    swap("pic.className = 'ch-pet';", "pic.className = 'ch-pet';\n      if (pose === 'muscle') pic.dataset.outfitOff = '';")
    swap("return { el, pose, breed: w.id, sp: w.sp, ready, say };", "if (pose === 'muscle') el.dataset.outfitOff = '';\n      return { el, pose, breed: w.id, sp: w.sp, ready, say };")
    # Preserve the outfit at the time a collectible or graduation record is made.
    swap("G.list.push({ gid, pid: D.id,", "G.list.push({ gid, outfit: D.outfit || '', pid: D.id,")
    if "const c = { n, m: mo.id, breed: D ?" in text: swap("const c = { n, m: mo.id, breed: D ?", "const c = { n, outfit: D && D.outfit || '', m: mo.id, breed: D ?")      # 300: 포토카드 시리즈(그린 카드)에서는 앨범 카드에 옷을 덧입히지 않음
    if 'data-n="${c.n}" style="--g1:' in text: swap('data-n="${c.n}" style="--g1:', 'data-n="${c.n}" ${window.PetWardrobe.snapshotAttrs(c,c.st)} ${c.m === "muscle" ? "data-outfit-off" : ""} style="--g1:')      # 300: 포토카드 시리즈(그린 카드)에서는 앨범 카드에 옷을 덧입히지 않음
    if 'class="gp-pic" style="${framed(g.breed)}"' in text: swap('class="gp-pic" style="${framed(g.breed)}"', 'class="gp-pic" ' + ATTR_G + ' style="${framed(g.breed)}"',2)      # 300: 졸업 액자(Grad.photo)가 의상 스냅샷을 직접 붙이면 없음
    swap('class="gc-seat" type="button" data-i="${i}"', 'class="gc-seat" ' + ATTR_G + ' type="button" data-i="${i}"')
    swap('class="gf-st" role="img"', 'class="gf-st" ' + ATTR_G + ' role="img"')
    # Public pet, guest, album and class views use their own saved costume.
    if "k: c.k, st: c.st, name: c.name" in text: swap("k: c.k, st: c.st, name: c.name", "k: c.k, st: c.st, name: c.name, outfit: c.outfit || ''")      # 300: 포토카드 시리즈(그린 카드)에서는 앨범 카드에 옷을 덧입히지 않음
    swap("color: g.color, t: g.done || g.t", "color: g.color, outfit: g.outfit || '', t: g.done || g.t")
    swap("pet: D ? { breed: D.breed,", "pet: D ? { outfit: D.outfit || '', breed: D.breed,")
    swap("return { breed: D.breed, name: D.name, k: k || '' };", "return { outfit:D.outfit || '', breed: D.breed, name: D.name, k: k || '' };")
    swap("roomPet({ breed: D.breed, name: D.name, k }, feet)", "roomPet({ outfit:D.outfit || '', breed: D.breed, name: D.name, k }, feet)")
    if 'class="vs-gpic" style="${capPic' in text: swap('class="vs-gpic" style="${capPic', 'class="vs-gpic" ' + ATTR_G + ' style="${capPic')      # 300: Grad.photo가 직접 붙임
    swap('class="rm-dog vs-dog${baby ? \' baby\' : \'\'}" style="${bottom}', 'class="rm-dog vs-dog${baby ? \' baby\' : \'\'}" ' + ATTR_P + ' style="${bottom}')
    swap('class="vs-dog svg" style="${bottom}', 'class="vs-dog svg" ' + ATTR_P + ' style="${bottom}',2)
    # Apply scope inside SVG rather than inserting a layout wrapper.
    for figure in ["Baby.svg(p.breed, 'happy', cls, '', p.k)", "dogSVG(p.breed, 'happy ' + cls, '', true)"]:
        swap('return ' + figure + ';', 'return ' + figure + '.replace("<svg ", "<svg " + ' + JS + '.snapshotAttrs(p,p.k && !String(p.k).endsWith("@y") ? "baby" : "young") + " ");')
    return text

def patch_worker(text, paths, root):
    checksum = {}
    for path in paths:
        checksum[path.relative_to(root).as_posix()] = hashlib.sha256(path.read_bytes()).hexdigest()[:12]
    catalog_hash = hashlib.sha256(json.dumps(checksum,sort_keys=True).encode()).hexdigest()[:10]
    m = re.search(r"const V = '([^']+)'",text)
    if not m:
        raise ValueError("Missing service worker cache version.")
    version = re.sub(r'-wardrobe1-[a-f0-9]+$','',m.group(1)) + '-wardrobe1-' + catalog_hash
    text = text[:m.start(1)] + version + text[m.end(1):]
    label = '/* LingoPet wardrobe cache v1 */'
    end = '/* end wardrobe cache */'
    if label in text:
        a = text.index(label); b = text.index(end,a) + len(end)
        text = text[:a] + text[b:].lstrip('\n')
    anchor = 'const BASE = new URL(self.registration.scope).pathname;'
    if text.count(anchor) != 1:
        raise ValueError("Missing service worker cache-manifest hook.")
    # The wardrobe is small enough to select a previously unworn theme offline.
    preload = [p for p in checksum if '/garments/' in p or p.rsplit('/',1)[-1] in {'app.js','app.css','catalog.json','renderer.js','fit.json'}]
    block = label + '\nObject.assign(H,' + json.dumps(checksum,separators=(',',':')) + ');\nPRE.push(...' + json.dumps(preload,separators=(',',':')) + ');\n' + end + '\n'
    return text.replace(anchor,block+anchor)

def install(root, check):
    root = root.resolve()
    folder = root/'assets/wardrobe'
    needed = ['app.css','app.js','renderer.js','catalog.json','fit.json']
    missing = [name for name in needed if not (folder/name).is_file()]
    if missing: raise ValueError('Extract all wardrobe assets first. Missing ' + ', '.join(missing))
    data = json.loads((folder/'catalog.json').read_text(encoding='utf8'))
    themes = data.get('themes') if isinstance(data,dict) else None
    if not isinstance(themes,list) or not themes:
        raise ValueError('Missing theme definitions in catalog.json.')
    for item in themes:
        for key in ['icon','front','back','frontFabric','backFabric','frontWrap','backWrap']:
            relative = item.get(key) if isinstance(item,dict) else None
            path = (folder/relative).resolve() if isinstance(relative,str) else None
            if not path or folder not in path.parents or not path.is_file():
                raise ValueError(f'Missing or invalid {key} garment image: {relative!r}')
    pages = [root/'index.html',root/'sw.js']
    files = sorted(p for p in folder.rglob('*') if p.is_file())
    originals = [p.read_text(encoding='utf8') for p in pages]
    next_text = [patch_page(originals[0]),patch_worker(originals[1],files,root)]
    pending = []
    try:
        for path,old,new in zip(pages,originals,next_text):
            if old == new: continue
            print(('would update ' if check else 'updating ') + path.name)
            if check: continue
            with tempfile.NamedTemporaryFile(mode='w',dir=path.parent,prefix='.wardrobe-',encoding='utf8',delete=False) as tmp:
                tmp.write(new)
            p = Path(tmp.name); p.chmod(path.stat().st_mode & 0o777)
            pending.append((p,path))
        for tmp,path in pending: os.replace(tmp,path)
    finally:
        for tmp,_ in pending: tmp.unlink(missing_ok=True)
    if originals == next_text: print('Wardrobe hooks and cache are up to date.')

if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('root',nargs='?',default='.')
    parser.add_argument('--check',action='store_true')
    args = parser.parse_args()
    try: install(Path(args.root),args.check)
    except (ValueError,OSError) as ex: sys.exit(str(ex))
