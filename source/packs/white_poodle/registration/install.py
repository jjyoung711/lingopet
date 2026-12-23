"""Add the supplied white-poodle art to the single-page LingoPet source. Python 3, no third-party modules."""
import argparse
import base64
import hashlib
import json
import os
from pathlib import Path
import re
import tempfile

KIT = Path(__file__).resolve().parents[1]
BEGIN = '/* LingoPet white_poodle registration v2 */'
END = '/* End white_poodle registration */'
PREVIOUS = '/* LingoPet white_poodle registration v1 */'
def js(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':'))
def replace_once(source, before, after):
    if source.count(before) != 1:
        raise ValueError(f'Expected one application hook: {before[:70]}. Use the supplied art and data to merge into the current renderer.')
    return source.replace(before, after, 1)
def atomic_write(path, data):
    if path.exists() and path.read_bytes() == data:
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as tmp:
        tmp.write(data)
        tmp_path = tmp.name
    os.chmod(tmp_path, path.stat().st_mode & 0o777 if path.exists() else 0o644)
    os.replace(tmp_path,path)
def register(page, data):
    breed_id = js(data['id'])
    block = '\n'.join([
        BEGIN, f'  BREEDS[{breed_id}] = '+js(data['breed'])+';',
        f'  BREED_IDS.push({breed_id});',
        f'  PET_MANIFEST.pets[{breed_id}] = '+js(data['petManifest'])+';',
        '  Object.assign(OTHER_META, '+js(data['stageMeta'])+');',
        '  Object.assign(OTHER_ANC, '+js(data['accessoryAnchors'])+');',
        '  ' + END
    ])
    old_header = next((marker for marker in (BEGIN, PREVIOUS) if marker in page), None)
    if old_header:
        if page.count(old_header) != 1 or page.count(END) != 1:
            raise ValueError('Multiple white_poodle registration blocks. Merge the current registration with white_poodle.json.')
        start = page.index(old_header)
        stop = page.index(END, start) + len(END)
        return update_idle(page[:start] + block + page[stop:])
    if re.search(r"""["']white_poodle["']""",page):
        raise ValueError('This source contains a custom white_poodle registration. Merge its existing key with white_poodle.json.')
    page=replace_once(page,'  const Baby = (() => {',block+'\n\n  const Baby = (() => {')
    page=replace_once(page,'  function adopted() {','  PETS.push("white_poodle");\n  function adopted() {')
    # White poodle uses its native front turn cel; keep NO_FLIP aligned with the source room renderer.
    for anchor in ['const PC_PETS = new Set([','const WALK3 = [']:
        if anchor == 'const PC_PETS = new Set([' and anchor not in page and 'window.LingoPhotocards' in page: continue      # 300: 포토카드 시리즈(pc/photocards.js)에 이미 들어 있음
        page=replace_once(page,anchor,anchor+'"white_poodle", ')
    page=replace_once(page,'    const RIDE = T.ride;','    T.ride.white_poodle = '+js(data['trainRide'])+';\n    const RIDE = T.ride;')
    page=replace_once(page,'    const FIT = { hamster:', '    const FIT = { white_poodle: '+js(data['trainFit'])+', hamster:')
    # This renderer already supports live per-stage reward atlases. Key its image cache by the chosen file.
    page=replace_once(page,'function packImg(w) { if (!PACKS[w.id]) { const im = new Image(); im.decoding = \'async\'; im.src = w.sheet._pack; PACKS[w.id] = im; } return PACKS[w.id]; }',
        "function packImg(w) { const key = w.sheet._pack; if (!PACKS[key]) { const im = new Image(); im.decoding = 'async'; im.src = key; PACKS[key] = im; } return PACKS[key]; }")
    page=replace_once(page,"const kit = !W2.baby && typeof PetAcc !== 'undefined' ? PetAcc.walkKit(id, Pet.accOf()) : null;",
        "const kit = id === 'white_poodle' && W2.baby ? PetAcc.walkKit(Baby.accKey(id), Pet.accOf()) : !W2.baby && typeof PetAcc !== 'undefined' ? PetAcc.walkKit(id, Pet.accOf()) : null;")
    # 12.61: 장난감 놀이는 22종 공통 방 모션(room-motion)이 맡음 — 흰 푸들 전용 클립 놀이(toy-action.js)는 더 이상 끼워 넣지 않음
    return update_idle(page)
def update_idle(page):
    original = "idlePick(['smile', 'tilt', 'seed'])"
    updated = "idlePick(PID === 'white_poodle' ? ['smile', 'tilt', 'crouch', 'wait'] : ['smile', 'tilt', 'seed'])"
    return page if updated in page else replace_once(page, original, updated)
def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('repository',type=Path)
    parser.add_argument('--check', action='store_true',help='Validate hooks and show changed paths without writing')
    args=parser.parse_args();repo=args.repository.resolve()
    data=json.loads((KIT/'registration/white_poodle.json').read_text())
    html=(repo/'index.html').read_text(); small=json.loads((repo/'pets/small.json').read_text())
    page=register(html,data)
    small[data['id']]=base64.b64encode((KIT/'registration/small.webp').read_bytes()).decode('ascii')
    assets=KIT/'app-assets'
    changes={f.relative_to(assets).as_posix():f.read_bytes() for f in sorted(assets.rglob('*')) if f.is_file()}
    changes['pets/small.json']=(js(small)+'\n').encode()
    sw=(repo/'sw.js').read_text()
    m=re.search(r'\bH = (\{[^\n]*?\});',sw)
    if not m:raise ValueError('Service worker does not have the expected asset fingerprint table.')
    hashes=json.loads(m[1])
    for path,content in changes.items():hashes[path]=hashlib.md5(content).hexdigest()[:10]
    changes['sw.js']=(sw[:m.start(1)]+js(hashes)+sw[m.end(1):]).encode()
    changes['index.html']=page.encode()
    pending=[p for p,v in changes.items() if not (repo/p).is_file() or (repo/p).read_bytes()!=v]
    if args.check:
        print('Validated. Pending paths:',len(pending))
    else:
        for p in pending:atomic_write(repo/p,changes[p])
        print('Registered white_poodle. Changed paths:',len(pending))
if __name__=='__main__':main()
