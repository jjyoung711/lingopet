#!/usr/bin/env python3
"""Install the Paw Jewel Box artwork and native furniture hooks in a LingoPet site."""
import argparse
import hashlib
import json
import math
import os
from pathlib import Path
import re
import sys
import tempfile

ASSET_DIR = Path("assets/paw-jewel-box")
THEMES = ("basic", "modern", "gothic", "baroque", "dancheong", "royal",
          "princess", "space", "brick_pop", "cozy_cabin", "pure_white", "jungle_haven",
          "default", "oak", "forest", "ribbon", "lavender", "moon")

CATALOG = """  // The six room editions share the matching furniture-shop filter.
  const jewelEditions = [
    ['default', 'Old Room', 'basic'], ['oak', 'Cozy Oak', 'basic'], ['forest', 'Forest Cottage', 'basic'],
    ['ribbon', 'Ribbon Palace', 'princess'], ['lavender', 'Lavender Dream', 'princess'], ['moon', 'Moon Station', 'space']
  ];
  const jewelThemes = FURN_STYLES.filter(([id]) => id !== 'all').map(([id, name]) => [id, name, id]).concat(jewelEditions);
  for (const [sp, prefix] of Object.entries(FURN_PRE)) {
    const line = { line: 'jewelbox', name: 'Paw Jewel Box', price: 120, slots: ['deco', 'deco2', 'floorL', 'floorR'], w: 0.235, solo: 1 };
    FURN_LINES[sp].push(line);
    for (const [theme, label, style] of jewelThemes) {
      const basic = theme === 'basic';
      FURN_LIST.push({ ...line, id: prefix + '.jewelbox.' + theme, sp, style, jewelTheme: theme, jewelLabel: label,
        tier: STYLE_TIER[style] || (1 + STYLE_OF_TIER.indexOf(style)), name: label + ' Jewel Box',
        price: basic ? 0 : line.price, free: basic, cat: 'Furniture', vb: jewelArtworkSizes[theme],
        img: 'assets/paw-jewel-box/art/' + theme + '-closed.webp' });
    }
  }
"""
STARTER = """    function syncJewelStarter(h, sp, now) {
      const item = FURN[FURN_PRE[sp] + '.jewelbox.basic'];
      if (!item) return false;
      const boxes = Object.keys(h.items).filter((id) => FURN[id] && FURN[id].line === 'jewelbox');
      if (!boxes.length) { h.items[item.id] = { sp, at: now, slot: freeSlot(h, item), auto: 1 }; return true; }      // auto = 자동 제공 (외관 투표에 세지 않음)
      if (boxes.length < 2) return false;
      // One jewel box per home: keep the newest bought one where a box already stood.
      boxes.sort((a, b) => (FURN[a].free ? 1 : 0) - (FURN[b].free ? 1 : 0) || (h.items[b].at || 0) - (h.items[a].at || 0));
      const keep = h.items[boxes[0]], spot = boxes.map((id) => h.items[id]).find((r) => r.slot);
      boxes.slice(1).forEach((id) => { delete h.items[id]; });
      if (!keep.slot && spot) { keep.slot = spot.slot; if (spot.pos) keep.pos = spot.pos.slice(); }
      return true;
    }
"""
HOME_OLD = """      const M = HM(S);
      if (M[sp]) { const up = upgrade(M[sp]), gv = syncGifts(S, M[sp], sp); return { h: M[sp], created: false, upgraded: up || gv }; }      // 선물 가구는 첫 집에만 (새 집마다 되풀이해 받지 않음)
      M[sp] = { created: now, items: {} }; syncGifts(S, M[sp], sp);
      return { h: M[sp], created: true };"""
HOME_NEW = """      const M = HM(S);
      const created = !M[sp];
      const h = M[sp] || (M[sp] = { created: now, items: {} });
      const upgraded = upgrade(h), gifts = syncGifts(S, h, sp), starter = syncJewelStarter(h, sp, now);
      return { h, created, upgraded: upgraded || gifts, starter };"""
KEYBOARD = """        if (it.jewelTheme) {
          el.tabIndex = 0;
          el.setAttribute('role', 'button');
          el.setAttribute('aria-label', 'Open ' + it.name);
          el.setAttribute('aria-haspopup', 'dialog');
          el.addEventListener('keydown', (event) => {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            event.preventDefault();
            event.stopPropagation();
            if (!event.repeat) tapFurn1(el);
          });
          // Assistive technology can synthesize a click without any pointer events.
          el.addEventListener('click', (event) => { if (event.detail === 0 && !event.pointerType) tapFurn1(el); });
        }
"""
OPEN = """      if (ln === 'jewelbox') {
        if (!furnOK() || E.arr || window.LingoPetPawBox.isOpen()) return;
        const item = FURN[el.dataset.id], state = Pet.S;
        window.LingoPetPawBox.open({
          theme: item.jewelTheme, tiers: RANK_TIERS, level: syncPawJewelLevel(), trigger: el,
          click: (opening) => Sound.click(opening),
          previousLevel: boundedPawLevel(state.pawJewelViewed) || undefined,
          onViewed(level) {
            if (Pet.S !== state) return;
            const viewed = Math.min(state.pawJewelLevel, boundedPawLevel(level));
            if (viewed > boundedPawLevel(state.pawJewelViewed)) {
              state.pawJewelViewed = viewed;
              Pet.save('paw-jewel-viewed');
            }
          }
        });
        return;
      }
"""
LEVELS = """  function boundedPawLevel(value) {
    return Number.isFinite(value) ? Math.max(0, Math.min(Rank.MAX, Math.floor(value))) : 0;
  }
  // A transferred/remote copy of the same save keeps its earned stones. An unrelated save starts its own collection.
  function mergePawJewelRecord(target, source) {
    if (!target.created || target.created !== source.created) return false;
    let changed = false;
    for (const key of ['pawJewelLevel', 'pawJewelViewed']) {
      const previous = boundedPawLevel(source[key]);
      if (previous > boundedPawLevel(target[key])) { target[key] = previous; changed = true; }
    }
    return changed;
  }
  function syncPawJewelLevel() {
    const state = Pet.S;
    const level = Math.max(boundedPawLevel(state.pawJewelLevel), boundedPawLevel(state.pawJewelViewed), Rank.lvOf(Pet.xpTotal()));
    state.pawJewelLevel = level;
    return level;
  }
  Pet.on((type) => {
    if (!Pet.ready) return;
    if (type === 'change' || type === 'mode' || type === 'xp' || type === 'grad' || type === 'dog') {
      const level = syncPawJewelLevel();
      if (window.LingoPetPawBox?.isOpen()) window.LingoPetPawBox.update(level);
    }
  });
"""
# Each pair has a unique site anchor. Re-installation checks the complete inserted code.
def edits(dimensions, native_turn=False):
    sizes = json.dumps(dimensions, separators=(',', ':'), sort_keys=True)
    catalog = f"  const jewelArtworkSizes = {sizes};\n" + CATALOG
    head = '</head>'
    rank_end = '    return { lvOf, nameOf, paw, laurel, mine, btnHTML, paintBtn, Board, Visit, STEP, MAX, petFig, roomPet };\n  })();'
    catalog_start = '  const FURN = Object.fromEntries(FURN_LIST.map((x) => [x.id, x]));'
    starter_start = '    function home(S, sp, now) {'
    back = "    const canBack = () => menuOpen() || !$('btnBack').hidden;"
    back_step = "    function step() {\n      try { const Y = window.LingoPetYut;"
    back_event = "    return { get pos() { return pos; } };"
    render_item = "        el.dataset.slot = slot; el.dataset.k = g.k; el.dataset.y = gy;"
    tap = "    function tapFurn1(el) {\n      const ln = lineOf(el);\n"
    unmount = ("    function unmount() { window.LPGPTArtTurn?.stop('unmount'); stopClip(); if (E) {"
               if native_turn else "    function unmount() { stopClip(); if (E) { if (E.accOff)")
    commit = "    function commit(type, data) {\n      if (!ready) return;\n"
    shop_all = 'fs.forEach((f, t) => g.appendChild(tierCard(f, li * 2 + t)));'
    # Assembly preserves native slot placement, dragging, prices, audio controls, backups and purchases.
    return [
        (head, '<!-- LingoPet paw jewel box v1 -->\n<link rel="stylesheet" href="assets/paw-jewel-box/viewer.css">\n<script src="assets/paw-jewel-box/viewer.js"></script>\n' + head),
        (catalog_start, catalog + catalog_start),
        (starter_start, STARTER + starter_start),
        (HOME_OLD, HOME_NEW),
        (render_item, KEYBOARD + render_item),
        (tap, tap + OPEN),
        (unmount, unmount.replace('stopClip();', 'window.LingoPetPawBox?.close({ silent: true }); stopClip();')),
        (back, "    const jewelsOpen = () => !!window.LingoPetPawBox?.isOpen();\n" + back.replace('menuOpen() ||', 'jewelsOpen() || menuOpen() ||')),
        (back_step, back_step.replace('      try', '      if (jewelsOpen()) { window.LingoPetPawBox.close(); return true; }\n      try')),
        (back_event, "    window.addEventListener('pawbox:toggle', () => { topUp(); unwind(); });\n" + back_event),
        (commit, commit + "      if (!S.pawJewelLevel || type === 'xp' || type === 'dog' || type === 'grad') syncPawJewelLevel();\n"),
        ("    function adoptRemote(o) { if (o && o.v === 3 && (o.rev || 0) > (S.rev || 0)) { S = PetCore.upgrade(o); emit('change', 'remote'); } }",
         '''    function adoptRemote(o) {
      if (!o || o.v !== 3) return;
      if ((o.rev || 0) > (S.rev || 0)) {
        const next = PetCore.upgrade(o);
        const merged = mergePawJewelRecord(next, S);
        S = next;
        if (merged) commit('paw-jewel-merge');
        emit('change', 'remote');
      } else if (mergePawJewelRecord(S, o)) {
        commit('paw-jewel-merge');
        emit('change', 'remote');
      }
    }'''),
        ("const o = await withTimeout(Promise.resolve(st.load()), 5000); if (o && o.v === 3 && (o.rev || 0) > (S.rev || 0)) { S = PetCore.upgrade(o); emit('change', 'remote'); }", "const o = await withTimeout(Promise.resolve(st.load()), 5000); adoptRemote(o);"),
        ("const N = PetCore.upgrade(JSON.parse(JSON.stringify(o.S))); N.mode = mode;", "const N = PetCore.upgrade(JSON.parse(JSON.stringify(o.S))); mergePawJewelRecord(N, S); N.mode = mode;"),
        ("if (r.created || r.upgraded || m) commit('home'); return r.h; },", "if (r.created || r.upgraded || m) commit('home'); else if (r.starter && ready) st.save(S); return r.h; },"),
        (rank_end, rank_end + '\n' + LEVELS),
        ('${esc(L.name)}</b>`); g.appendChild(c);', '${esc(f.jewelTheme || f.cabTheme ? f.name : L.name)}</b>`); g.appendChild(c);'),
        (shop_all, """fs.forEach((f, t) => {
                const card = tierCard(f, li * 2 + t);
                if (f.jewelTheme || f.cabTheme) card.insertAdjacentHTML('afterbegin', `<b class="sh-nm">${esc(f.jewelLabel || f.cabLabel)}</b>`);
                g.appendChild(card);
              });"""),
    ]


class Incompatible(ValueError):
    pass


def patch_page(source, dimensions=None):
    installed = '<!-- LingoPet paw jewel box v1 -->' in source
    native_turn = "function unmount() { window.LPGPTArtTurn?.stop('unmount');" in source
    existing = re.search(r"^  const jewelArtworkSizes = (\{[^\n]*\});$", source, re.M)
    installed_sizes = json.loads(existing.group(1)) if existing else {}
    if installed:
        anchors = edits(installed_sizes, native_turn)
        for i, (old, new) in enumerate(reversed(anchors), 1):
            if source.count(new) != 1:
                raise Incompatible(f"Existing Paw Jewel Box integration is different (hook {len(anchors)-i+1}).")
            source = source.replace(new, old, 1)
    # This feature supplies art only for the verified themes. Do not register assets for future themes.
    style_list = re.search(r"const FURN_STYLES = \[(.*?)\];", source, re.S)
    if not style_list or set(re.findall(r"\['([^']+)',", style_list.group(1))) != set(THEMES[:12]) | {"all"}:
        raise Incompatible("The furniture theme catalog changed. A matching artwork set is required.")
    editions = re.search(r"const DECO_THEMES = \[(.*?)\];", source, re.S)
    ranks = re.search(r"const RANK_TIERS = \[(.*?)\];", source, re.S)
    if not editions or set(re.findall(r"\['([^']+)',", editions.group(1))) != set(THEMES[12:]):
        raise Incompatible("The room decoration themes changed.")
    if not ranks or len(re.findall("'[^']+'", ranks.group(1))) != 20:
        raise Incompatible("The original twenty-rank catalog is missing.")
    anchors = edits(dimensions or installed_sizes or {t: [4, 3] for t in THEMES}, native_turn)
    for i, (old, new) in enumerate(anchors, 1):
        if source.count(old) != 1:
            raise Incompatible(f"Expected one native app hook {i}. Target site has a different structure.")
        source = source.replace(old, new, 1)
    return source


def sha(data):
    return hashlib.sha256(data).hexdigest()


def patch_worker(source, files, page_digest=""):
    start = "/* LingoPet paw jewel box cache v1 */"
    end = "/* end paw jewel box cache */"
    if start in source or end in source:
        pattern = (r"^" + re.escape(start) + r"\nconst pawBoxHashes = (\{[^\n]*\});\n"
                   + re.escape("Object.assign(H, pawBoxHashes);") + r"\n"
                   + re.escape("PRE.push(...Object.keys(pawBoxHashes));") + r"\n"
                   + re.escape(end) + r"\n")
        matches = list(re.finditer(pattern, source, re.M))
        if len(matches) != 1:
            raise Incompatible("Existing service-worker integration differs.")
        source = source[:matches[0].start()] + source[matches[0].end():]
    anchor = 'const BASE = new URL(self.registration.scope).pathname;'
    if source.count(anchor) != 1:
        raise Incompatible("Unrecognized service worker asset cache.")
    hashes = json.dumps({k: sha(v)[:12] for k, v in sorted(files.items())}, separators=(',', ':'))
    block = f"{start}\nconst pawBoxHashes = {hashes};\nObject.assign(H, pawBoxHashes);\nPRE.push(...Object.keys(pawBoxHashes));\n{end}\n"
    tag = sha((block + page_digest).encode())[:12]
    source, n = re.subn(r"const V = '(kt-[^']+?)(?:-pawbox1-[a-f0-9]{12})?', A = 'kt-assets'", lambda m: f"const V = '{m.group(1)}-pawbox1-{tag}', A = 'kt-assets'", source, count=1)
    if not n:
        raise Incompatible("Unrecognized service worker version.")
    return source.replace(anchor, block + anchor, 1)

def webp_size(data):
    if data[:4] != b'RIFF' or data[8:12] != b'WEBP':
        raise Incompatible("Invalid WebP artwork.")
    offset = 12
    while offset + 8 <= len(data):
        kind = data[offset:offset+4]
        size = int.from_bytes(data[offset+4:offset+8], 'little')
        chunk = data[offset+8:offset+8+size]
        if len(chunk) != size:
            raise Incompatible("Truncated WebP artwork.")
        if kind == b'VP8X' and size >= 10:
            return [1 + int.from_bytes(chunk[i:i+3], 'little') for i in (4, 7)]
        if kind == b'VP8L' and size >= 5 and chunk[0] == 47:
            bits = int.from_bytes(chunk[1:5], 'little')
            return [1 + (bits & 16383), 1 + ((bits >> 14) & 16383)]
        if kind == b'VP8 ' and size >= 10 and chunk[3:6] == b'\x9d\x01\x2a':
            return [int.from_bytes(chunk[i:i+2], 'little') & 16383 for i in (6, 8)]
        offset += 8 + size + size % 2
    raise Incompatible("Unsupported WebP artwork header.")


def install(package, site, check):
    index, sw = site / 'index.html', site / 'sw.js'
    rank = Path('rank/paws.webp')
    reads = [ASSET_DIR / f for f in ('viewer.js', 'viewer.css', 'art/layout.json')]
    reads += [ASSET_DIR / 'art' / (theme + '-' + state + '.webp') for theme in THEMES for state in ('open', 'closed')]
    # Viewer may ship extra geometry metadata or use a separate preview-only file. Cache all of its runtime files.
    extras = sorted(p.relative_to(package) for p in (package / ASSET_DIR).rglob('*') if p.is_file() and p.suffix in ('.json', '.webp', '.js', '.css', '.woff2', '.wav', '.mp3', '.ogg', '.png'))
    files = {r.as_posix(): (package / r).read_bytes() for r in dict.fromkeys(reads + extras)}
    layouts = json.loads(files[(ASSET_DIR / 'art/layout.json').as_posix()])
    if not isinstance(layouts, dict):
        raise Incompatible("Invalid tray layout file.")
    layouts = layouts.get('themes', layouts)
    if not isinstance(layouts, dict):
        raise Incompatible("Invalid collection of tray layouts.")
    for theme in THEMES:
        entry = layouts.get(theme)
        points = entry.get('tray') if isinstance(entry, dict) else entry
        if not isinstance(points, list) or len(points) != 4 or not all(
                isinstance(point, list) and len(point) == 2 and all(
                    isinstance(n, (float, int)) and math.isfinite(n) and 0 <= n <= 100
                    for n in point) for point in points):
            raise Incompatible(f"Missing or invalid tray coordinates for {theme}.")
    sizes = {t: webp_size(files[(ASSET_DIR / 'art' / (t + '-closed.webp')).as_posix()]) for t in THEMES}
    runtime = dict(files)
    runtime[rank.as_posix()] = (site / rank).read_bytes()
    before = {index: index.read_bytes(), sw: sw.read_bytes()}
    page = patch_page(before[index].decode(), sizes).encode()
    worker = patch_worker(before[sw].decode(), runtime, sha(page)).encode()
    changes = {}
    for name, data in files.items():
        target = site / name
        existing = target.read_bytes() if target.exists() else None
        if existing == data:
            continue
        if existing is not None:
            raise Incompatible(f"An existing file differs from the package: {name}")
        changes[target] = data
    # Install assets first, then the entry point, and expose the new cache version last.
    changes.update({p: data for p, data in ((index, page), (sw, worker)) if before[p] != data})
    if check:
        return "Compatible. " + (f"{len(changes)} file(s) would change." if changes else "Already installed.")
    for path, data in changes.items():
        path.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile(dir=path.parent, prefix='.' + path.name + '.', delete=False) as handle:
            tmp = Path(handle.name)
            try:
                handle.write(data)
            except BaseException:
                handle.close()
                tmp.unlink(missing_ok=True)
                raise
        try:
            tmp.chmod((path.stat().st_mode & 0o777) if path.exists() else 0o644)
            os.replace(tmp, path)
        finally:
            tmp.unlink(missing_ok=True)
    return f"Installed ({len(changes)} file(s) changed)." if changes else "Already installed."


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('site', type=Path, help='Existing LingoPet website directory containing index.html, sw.js and rank/paws.webp.')
    ap.add_argument('--check', action='store_true', help='Verify package completeness and target compatibility without writing any files.')
    args = ap.parse_args()
    try:
        print(install(Path(__file__).resolve().parent, args.site.resolve(), args.check))
    except (OSError, ValueError) as e:
        sys.exit(f"Paw Jewel Box: {e}")


if __name__ == '__main__':
    main()
