"""Verify the LingoPet wardrobe against the actual site's registered source artwork."""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
import json
import sys

def read(path):
    return json.loads(path.read_text(encoding='utf-8'))

def audit(root):
    folder = root / 'assets' / 'wardrobe'
    audit_file = Path(__file__).with_name('source-frames.json')
    inventory = read(audit_file)
    fitted = read(folder / 'fit.json')['sheets']
    themes = read(folder / 'catalog.json')['themes']
    if len({theme['id'] for theme in themes}) != 18:
        raise ValueError('Expected 18 distinct outfit themes.')
    for theme in themes:
        for field in ('icon','front','back','frontWrap','backWrap','frontFabric','backFabric'):
            if not (folder / theme[field]).is_file():
                raise ValueError('Missing wardrobe asset: ' + theme[field])
    sources = inventory['sheets']
    if set(sources) != set(fitted):
        raise ValueError('Source and fit index use different sets of files.')
    failures = []
    total = 0
    dressed = 0
    muscle = 0
    for key, source in sources.items():
        file = root / key
        if not file.is_file():
            failures.append(key + ' — original is missing')
            continue
        if sha256(file.read_bytes()).hexdigest() != source['sha256']:
            failures.append(key + ' — artwork changed; review frame alignment')
        sheet = fitted[key]
        frames = source['frames']
        if sheet['size'] != source['size'] or sheet['rects'] != [frame['r'] for frame in frames] or len(sheet['frames']) != len(frames):
            failures.append(key + ' — frame rectangles differ')
            continue
        for frame, fit in zip(frames, sheet['frames']):
            total += 1
            if frame['visibility'] == 'muscle':
                muscle += 1
            if fit is None:
                continue
            dressed += 1
            if frame['visibility'] not in ('body','partial'):
                failures.append(f"{key} frame {frame['i']} — clothing on a hidden frame")
            if len(fit) not in (7,8) or min(fit[2:4]) <= 0 or len(fit[5]) < 6 or len(fit[5]) % 2 or fit[6] not in ('front','back'):
                failures.append(f"{key} frame {frame['i']} — invalid geometry")
    if failures:
        raise ValueError('\n'.join(failures))
    for name, mark in [('index.html','LingoPet wardrobe integration v1'),('sw.js','LingoPet wardrobe cache v1')]:
        if mark not in (root/name).read_text(encoding='utf-8'):
            raise ValueError(name + ' — wardrobe connection missing')
    print(f"OK: {len(inventory['roster'])} breeds, {len(themes)} themes, {len(sources)} source images, "
          f"{total} frames checked, {dressed} visible fits, {muscle} unclothed muscle frames.")
    return 0

if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('app_root',nargs='?',default='.')
    try:
        sys.exit(audit(Path(parser.parse_args().app_root).resolve()))
    except (OSError, ValueError, KeyError, TypeError) as err:
        sys.exit(str(err))
