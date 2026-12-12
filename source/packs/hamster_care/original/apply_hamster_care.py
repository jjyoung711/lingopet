#!/usr/bin/env python3
"""Install the hamster sprites and care integration into a LingoPet site checkout."""
from pathlib import Path
import argparse, hashlib, json, re, shutil, tempfile
assets = Path(__file__).resolve().parent / 'assets' / 'hamster-care'
room = """    let hamsterController = null;
    async function hamsterCare(kind) {
      const kit = window.LingoPetHamsterCare, life = L, room = E;
      if (!kit) { note('The hamster care artwork is still loading. Please try again.'); return; }
      const slot = kind === 'water' ? 'bottle' : 'dish';
      const home = Pet.home('hamster'), id = kit.itemFor(home, FURN, slot);
      if (!id) { note(kind === 'water' ? 'A water bottle is needed.' : 'A food bowl is needed.'); return; }
      if (home.items[id].slot !== slot && !Pet.placeFurn(id, slot).ok) return;
      renderHome();
      const target = room.stage.querySelector('[data-slot="' + slot + '"][data-id="' + id + '"]');
      if (!target) { note('The hamster furniture is still loading. Please try again.'); return; }
      const controller = new AbortController(); hamsterController = controller;
      const alive = () => life.alive && E === room && !controller.signal.aborted;
      const operation = opId(kind);
      lock(true); rubFlush(); palm(null); stopWalk(); sleepFrame(false);
      try {
        const complete = await kit.play({
          stage: room.stage, pet: room.dog, target, breed: PID, age: BB ? 'baby' : 'young', kind,
          style: FURN[id].style, bottleKey: FURN[id].bowl2, signal: controller.signal, alive,
          petHeight: () => room.dog.getBoundingClientRect().height * (BB ? (BABY_META.pets[PID]?.K || .7) : 1),
          approach: async (cx, feet, direction) => {
            if (!alive()) return;
            await goDepth(feet - homeFeet()); if (!alive()) return;
            await moveTo(cx, false, 1); if (alive()) turn(direction);
          },
          sound: key => key === 'kibble' ? Sound.kibble() : Sound.clip(key, {gain:.85}),
          onPhase: phase => { window.__feed = {kind, phase, target:id, at:Date.now()}; }
        });
        if (!alive()) return;
        if (!complete) { note('The care animation could not finish. Please try again.'); return; }
        const result = Pet.care(kind, operation);
        if (result.ok) {
          plus('+' + result.gain + (kind === 'water' ? ' Water' : ' Food'), kind);
          feel(['happy'], 900); hearts(2); hud(); say(pick(LINES.done[kind]), 2400);
        } else refuse(result, kind, kind === 'water' ? 'Water' : SP.food);
        if (Math.abs(room.dy || 0) > 1) await goDepth(0);
      } catch (error) {
        if (alive()) note('The hamster care artwork could not load. Please try again.');
      } finally {
        if (hamsterController === controller) hamsterController = null;
        if (life.alive && E === room) lock(false);
      }
    }
"""
def unique(s, old, new):
    if s.count(old)!=1:
        raise SystemExit('Integration point changed: '+old[:88]+'. Apply the matching change in Claude_KO.txt.')
    return s.replace(old,new,1)
def prepare_index(s):
    if 'let hamsterController = null;' in s:
        if not all(t in s for t in ('assets/hamster-care/care.js','hamsterController?.abort()', "return hamsterCare(kind)", 'kitStarter', 'HamsterCare?.register')): raise SystemExit('Partially installed hamster changes.')
        return s
    s=unique(s, '<head><meta', '<head><script src="assets/hamster-care/geometry.js"></script><script src="assets/hamster-care/care.js"></script><meta')
    s=unique(s, '  const FURN = Object.fromEntries(FURN_LIST.map', '  window.LingoPetHamsterCare?.register(FURN_LIST, BOWL2);\n  const FURN = Object.fromEntries(FURN_LIST.map')
    s=unique(s,'      return { h, created, upgraded: upgraded || gifts, starter };',
      "      const kitStarter = sp === 'hamster' && window.LingoPetHamsterCare?.starter(h, FURN, now);\n      return { h, created, upgraded: upgraded || gifts || kitStarter, starter };")
    s=unique(s,'    async function feedOrWater(kind) {',room+'    async function feedOrWater(kind) {')
    marker="      if (!c0.ok) return refuse(c0, care, food ? SP.food : 'Water');"
    s=unique(s,marker,marker+"\n      if (SP.id === 'hamster') return hamsterCare(kind);")
    s=unique(s,'    function unmount() { E?.discFetch?.close();','    function unmount() { hamsterController?.abort(); E?.discFetch?.close();')
    return s
def prepare_sw(s, root):
    start='/* hamster care assets */';end='/* end hamster care assets */'
    s=re.sub(re.escape(start)+'.*?'+re.escape(end)+'\n','',s,flags=re.S)
    hashes={ 'assets/hamster-care/'+p.relative_to(assets).as_posix():hashlib.sha256(p.read_bytes()).hexdigest()[:12] for p in sorted(assets.rglob('*')) if p.is_file()}
    version=hashlib.sha256(json.dumps(hashes,sort_keys=True).encode()).hexdigest()[:10]
    current=re.search(r"const V = '([^']+)'",s)
    if not current:raise SystemExit('Could not find the site cache version')
    s=s[:current.start(1)]+re.sub(r'-hamcare-[0-9a-f]{10}','',current.group(1))+'-hamcare-'+version+s[current.end(1):]
    known=['bowl2/sb-'+k+'-bottle.webp' for k in ['natural','antique','princess','space']]
    block=start+'\nObject.assign(H,'+json.dumps(hashes,separators=(',',':'))+');\nPRE.push(...'+json.dumps(list(hashes)+known,separators=(',',':'))+');\n'+end+'\n'
    return unique(s,'const keyOf = ',block+'const keyOf = ')
def atomic(path, data):
    with tempfile.NamedTemporaryFile(dir=path.parent,delete=False) as file:
        fn=Path(file.name);file.write(data)
    fn.chmod(path.stat().st_mode & 0o777 if path.exists() else 0o644);fn.replace(path)
if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('site',type=Path);args=parser.parse_args();root=args.site.resolve()
    index=root/'index.html';worker=root/'sw.js'
    patched=prepare_index(index.read_text());cached=prepare_sw(worker.read_text(),root)
    # Validate both integration points before writing. The worker changes last.
    dest=root/'assets/hamster-care'
    if assets.resolve()!=dest.resolve():shutil.copytree(assets,dest,dirs_exist_ok=True)
    if index.read_text()!=patched:atomic(index,patched.encode())
    if worker.read_text()!=cached:atomic(worker,cached.encode())
    print('Hamster care is installed in',root)
