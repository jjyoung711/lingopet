"""Insert the maltese trial hooks into the trial copy. Each anchor must occur exactly once.
Usage: python apply_trial_hooks.py <trial_root>"""
import sys, io

root = sys.argv[1]
EXPR_OLD = "if (BB) { E.spr.style.backgroundPosition = Baby.pos(Baby.frameOf(e, PID), PID); E.spr.dataset.expr = e; } else PetSheet.apply(E.spr, PID, e, FR);"
EXPR_NEW = "if (!BB && was && window.LPTrial) LPTrial.exprFade(PID, E.spr);      /* trial: maltese expression crossfade */\n      " + EXPR_OLD
TURN_OLD = "if (dir === face) return; face = dir; E.dog.style.setProperty('--face', dir); E.flip.classList.remove('turning'); void E.flip.offsetWidth; E.flip.classList.add('turning'); }"
TURN_NEW = "if (dir === face) return; const old = face; face = dir; if (window.LPTrial && LPTrial.turn(PID, E, dir, old)) return;      /* trial: maltese crossfade turn */\n      E.dog.style.setProperty('--face', dir); E.flip.classList.remove('turning'); void E.flip.offsetWidth; E.flip.classList.add('turning'); }"
CLIP_OLD = '"maltese": {"img": "clips/maltese.webp"'
CLIP_NEW = '"maltese": {"img": "clips/maltese@2x.webp"'
SCRIPT_OLD = '<script src="assets/room-feed/player.js'
SCRIPT_NEW = '<script src="assets/trial/maltese-motion.js"></script>' + SCRIPT_OLD

def patch(path, pairs):
    s = io.open(path, encoding='utf-8').read()
    for old, new in pairs:
        n = s.count(old)
        assert n == 1, (path, old[:50], n)
        s = s.replace(old, new)
    io.open(path, 'w', encoding='utf-8', newline='').write(s)
    print('patched', path, len(pairs))

patch(root + '/index.html', [(EXPR_OLD, EXPR_NEW), (TURN_OLD, TURN_NEW), (CLIP_OLD, CLIP_NEW), (SCRIPT_OLD, SCRIPT_NEW)])
patch(root + '/source/src/pet.js', [(EXPR_OLD, EXPR_NEW), (TURN_OLD, TURN_NEW)])
patch(root + '/source/src/clip_meta.js', [(CLIP_OLD, CLIP_NEW)])
