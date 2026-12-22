"""stage 7e (Dot 0c9acae): source / served alignment for the candidate vs origin/main.
1) every line the candidate ADDS to a source/src file (vs main) is present in the served index.html (the bundle);
2) source/packs copies vs served asset copies: identical on main? identical on the candidate?;
3) source/build/index.html vs root index.html: number of differing lines, main vs candidate (same relation expected).
Usage: python consistency.py <trial_root> <git.exe>"""
import difflib, subprocess, sys
T, G = sys.argv[1:3]
def git(*a): return subprocess.run([G, '-C', T, *a], capture_output=True).stdout.decode('utf-8', 'replace')
def show(rev, p): return git('show', f'{rev}:{p}').replace('\r\n', '\n')
out = {}
idx = show('HEAD', 'index.html')
miss = {}
for f in git('diff', '--name-only', 'origin/main', 'HEAD', '--', 'source/src').split():
    if not f.endswith(('.js', '.css')): continue
    add = [l[1:].strip() for l in git('diff', '-U0', 'origin/main', 'HEAD', '--', f).replace('\r\n', '\n').split('\n') if l.startswith('+') and not l.startswith('+++') and l[1:].strip()]
    m = [l for l in add if l not in idx]; miss[f] = [len(add), len(m), m[:3]]
out['src_lines_in_index'] = miss
pairs = [('assets/room-feed/frames.json', 'source/packs/room_feed/assets/room-feed/frames.json'), ('assets/room-motion/feeding-placement.js', 'source/packs/room_motion/assets/room-motion/feeding-placement.js'),
         ('assets/hamster-care/care.js', 'source/packs/hamster_care/assets/hamster-care/care.js'), ('assets/bathroom/bathroom-scene.js', 'source/packs/bathroom/assets/bathroom/bathroom-scene.js'),
         ('assets/room-feed/player.js', 'source/packs/room_feed/assets/room-feed/player.js')]
out['packs_equal_main_vs_cand'] = {a: [show('origin/main', a) == show('origin/main', b), show('HEAD', a) == show('HEAD', b)] for a, b in pairs}
def nd(rev): return sum(1 for l in difflib.unified_diff(show(rev, 'source/build/index.html').split('\n'), show(rev, 'index.html').split('\n'), n=0) if l[:1] in '+-' and l[:3] not in ('+++', '---'))
out['build_vs_root_difflines_main_cand'] = [nd('origin/main'), nd('HEAD')]
import json; print(json.dumps(out, ensure_ascii=False, indent=1))
