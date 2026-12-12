"""Expression sheets: the room pet shows one cell of the user's 6-expression sheet, chosen from the current gauges."""
import sys
P = '/home/claude/hub/src/pet.js'
s = open(P, encoding='utf-8').read()
if 'PetExpr.pick' in s: sys.exit('already patched')
def rep(old, new, count=1):
    global s
    n = s.count(old); assert n == count, (n, old[:120]); s = s.replace(old, new)

# ── room: state ──
rep("""    let L, v, E, B, RM, SP = SPECIES.dog, busy = false,""", """    let PID = 'maltese', PM = null, FR = [0, 0, 1, 1], expr = '', happyUntil = 0, happyT = 0, endedOn = false;
    let L, v, E, B, RM, SP = SPECIES.dog, busy = false,""")
rep("""    function setSpd() { const vw = Pet.view(); if (vw) E.svg.style.setProperty('--spd',""", """    function setSpd() { const vw = Pet.view(); if (vw) E.body.style.setProperty('--spd',""")
# ── mood classes → body motions only; the face comes from the sheet ──
i = s.index("    function baseMood() {"); j = s.index("    function feel(c, ms = 1400)")
s = s[:i] + """    /* 몸짓(걷기·먹기·갸웃·쓰다듬을 때 살랑)은 몸 전체를 움직이는 클래스, 표정은 시트의 한 칸 (setExpr) */
    const MOTION = ['walk', 'run', 'eat', 'down', 'tilt', 'perk', 'bliss'];
    let temp = [], tempT = 0, motion = '';
    function paint() {
      if (!E || !E.body) return;
      const t = temp.map((c) => (c === 'happy' ? 'perk' : c)).filter((c) => MOTION.includes(c));
      E.body.setAttribute('class', ['pet-body', ...new Set(t), motion].join(' ').trim());
      E.dog.classList.toggle('collar', !!(Pet.S.owned.collar && Pet.S.wear.collar));
    }
    /* 표정: 지금 능력치(경과 시간 반영)로 고름. 바뀔 때만 칸을 옮기므로 깜빡이지 않음 */
    function setExpr() {
      if (!E || !E.spr) return;
      const e = PetExpr.pick(Pet.view(), Date.now() < happyUntil);
      if (!e) { if (!endedOn) { Pet.settleIfEnded(); ended(); } return; }   // 사망·가출이 먼저
      if (e === expr) return;
      const was = expr; expr = e; E.dog.dataset.expr = e;
      PetSheet.apply(E.spr, PID, e, FR);
      if (e !== 'happy' && was !== '' ) renderChip();
    }
    /* 쓰다듬기·놀이를 실제로 마쳤을 때만: 약 2초 happy → 다시 능력치로 */
    function beHappy() {
      if (D().status !== 'home' || endedOn) return;
      happyUntil = Date.now() + PET_EXPR.happyMs; setExpr();
      clearTimeout(happyT); happyT = setTimeout(() => { happyUntil = 0; if (L && L.alive) setExpr(); }, PET_EXPR.happyMs + 30);
    }
""" + s[j:]
rep("""      setSpd(); paint();
    }""", """      setSpd(); paint(); setExpr();
    }""")
# ── placement: keep ears/tail/paws of every expression inside the room ──
rep("""    function clampX(px) { const W = stageBox().width; return Math.max(W * RM.xr[0], Math.min(W * RM.xr[1], px)); }""",
    """    function reach() { const cx = (PM.box[0] + PM.box[2]) / 2; return Math.max(cx - PM.ext[0], PM.ext[2] - cx) / FR[2] * dogW(); }   // 좌우로 돌아도 안 잘리게
    function clampX(px) { const W = stageBox().width, r = reach() + 4, lo = Math.max(W * RM.xr[0], r), hi = Math.min(W * RM.xr[1], W - r); return lo > hi ? W / 2 : Math.max(lo, Math.min(hi, px)); }""")
rep("""    const faceFrac = () => (B.face - B.box[0]) / B.box[2];
    function headXY() { const b = stageBox(), d = E.dog.getBoundingClientRect(), f = faceFrac(); return { x: d.left - b.left + d.width * (face > 0 ? f : 1 - f), y: d.top - b.top + d.height * 0.28 }; }""",
    """    const faceFrac = () => (PM.head[0] - FR[0]) / FR[2];
    const mouthFrac = () => (PM.head[0] + PM.head[2] * 0.45 - FR[0]) / FR[2];
    function headXY() { const b = stageBox(), d = E.dog.getBoundingClientRect(), f = faceFrac(), fy = Math.max(0.06, (PM.head[1] - PM.head[2] * 0.3 - FR[1]) / FR[3]); return { x: d.left - b.left + d.width * (face > 0 ? f : 1 - f), y: d.top - b.top + d.height * fy }; }""")
rep("""    function bondResult(r, kind) {
""", """    function bondResult(r, kind) {
      if (r && r.ok) beHappy();
""")
rep("""      const mf = (B.mouthAt[0] - B.box[0]) / B.box[2], w = dogW();""", """      const mf = mouthFrac(), w = dogW();""")
rep("""      feel(['happy', 'wag'], 1500); hearts(2); hud(); if (r.ok) say(pick(LINES.done[care]), 2400);""",
    """      if (r.ok) { feel(['happy'], 900); hearts(2); } hud(); if (r.ok) say(pick(LINES.done[care]), 2400);""")
# chew toy: keep the toy in front of the mouth while chewing (no drawn-in mouth any more)
rep("""      const b = stageBox(), bx = x + face * dogW() * ((B.mouthAt[0] - B.box[0]) / B.box[2] - 0.5), fy = b.height * RM.feet - 10;""",
    """      const b = stageBox(), bx = x + face * dogW() * (mouthFrac() - 0.5), fy = b.height * RM.feet - 10;""")
rep("""      bone.animate([{ transform: `translate(${bx}px,-40px) rotate(-40deg)` }, { transform: `translate(${bx}px,${fy}px) rotate(20deg)`, offset: 0.7 }, { transform: `translate(${bx}px,${fy - 14}px)`, offset: 0.85 }, { transform: `translate(${bx}px,${fy}px)` }], { duration: 700, fill: 'forwards' });""",
    """      const drop = bone.animate([{ transform: `translate(${bx}px,-40px) rotate(-40deg)` }, { transform: `translate(${bx}px,${fy}px) rotate(20deg)`, offset: 0.7 }, { transform: `translate(${bx}px,${fy - 14}px)`, offset: 0.85 }, { transform: `translate(${bx}px,${fy}px)` }], { duration: 700, fill: 'forwards' });""")
rep("""      await L.wait(750); bone.remove();
      feel(['down', 'bone', 'wag'], 0); Sound.squeak();
      for (let i = 0; i < 3; i++) { await L.wait(700); Sound.clip('eat', { gain: 0.35, rate: 1.2 }); if (i === 1) Sound.squeak(); }""",
    """      await L.wait(750); drop.cancel();
      const chew = bone.animate([{ transform: `translate(${bx}px,${fy}px) rotate(-10deg)` }, { transform: `translate(${bx}px,${fy - 5}px) rotate(10deg)` }], { duration: 330, iterations: Infinity, direction: 'alternate' });
      feel(['down'], 0); Sound.squeak();
      for (let i = 0; i < 3; i++) { await L.wait(700); Sound.clip('eat', { gain: 0.35, rate: 1.2 }); if (i === 1) Sound.squeak(); }
      chew.cancel(); bone.remove();""")
# ended: once, and the pet image never comes back
rep("""    function ended() {
      const d = D(), dead = d.status === 'dead';""", """    function ended() {
      if (endedOn) return; endedOn = true; clearTimeout(happyT); happyUntil = 0;
      const d = D(), dead = d.status === 'dead';""")
# ── mount: one cell of the sheet inside a frame the size of the normal cell's character ──
rep("""        const d = D(); d.breed = breedOf(d.breed); B = BREEDS[d.breed]; SP = spOf(d.breed); RM = roomOf(d.breed);
        const sec = h('section', 'room pr');""", """        const d = D(); d.breed = breedOf(d.breed); B = BREEDS[d.breed]; SP = spOf(d.breed); RM = roomOf(d.breed);
        PID = petId(d.breed); PM = PET_MANIFEST.pets[PID]; FR = frameOf(PID, true); expr = ''; happyUntil = 0; endedOn = false; PetSheet.ensureCSS();
        const sec = h('section', 'room pr');""")
k = s.index('            <div class="rm-dog" style="bottom:${((1 - RM.feet) * 100).toFixed(2)}%;height:${(RM.petH * B.size * 100).toFixed(2)}%;aspect-ratio:${B.box[2]}/${B.box[3]}">')
e = s.index('\n', k)
s = s[:k] + """            <div class="rm-dog" data-expr="normal" style="bottom:${((1 - RM.feet) * 100).toFixed(2)}%;height:${(RM.petH * B.size * 100).toFixed(2)}%;aspect-ratio:${FR[2]}/${FR[3]}"><div class="rm-flip"><div class="rm-hop"><div class="pet-body"><span class="pet-spr big" data-sheet="${PID}" style="${sprStyle(PID, 'normal', FR)}"></span>${petAccSVG(PID, FR)}</div><div class="rm-foam"></div></div></div><div class="bubble"></div></div>""" + s[e:]
rep("""hop: q('.rm-hop'), svg: q('.rm-dog .dog'),""", """hop: q('.rm-hop'), body: q('.pet-body'), spr: q('.pet-spr'),""")
rep("""        wirePointer(); wireSponge(); wireVac();""", """        wirePointer(); wireSponge(); wireVac(); PetSheet.loadFull(PID, E.spr);""")
rep("""        x = W * 0.5; face = 1;""", """        E.lastW = W; x = W * 0.5; face = 1;""")
rep("""        L.on(window, 'resize', () => { const W2 = stageBox().width; x = clampX(x * 1); E.dog.style.transitionDuration = '0ms'; E.dog.style.left = Math.min(x, W2 * RM.xr[1]) + 'px'; });""",
    """        L.on(window, 'resize', () => { const W2 = stageBox().width; if (!W2) return; x = clampX(x * W2 / (E.lastW || W2)); E.lastW = W2; E.dog.style.transitionDuration = '0ms'; E.dog.style.left = x + 'px'; });   // 화면 크기가 바뀌어도 같은 비율 위치""")
rep("""    function unmount() { vacOn(false); if (L) L.end(); if (Room.off) Room.off(); clearTimeout(tempT);""",
    """    function unmount() { vacOn(false); if (L) L.end(); if (Room.off) Room.off(); clearTimeout(tempT); clearTimeout(happyT); happyUntil = 0;""")

# ── avatars elsewhere: the same sheet, face chosen from the current gauges ──
rep("""${home ? dogHead(D.breed, 'face') : IC.paw}</span>${coinIc('me-coin')}""", """${home ? dogHead(D.breed, PetExpr.pick(Pet.view()) || 'lonely') : IC.paw}</span>${coinIc('me-coin')}""")
rep("""${D ? dogHead(D.breed, D.status === 'home' ? 'face' : 'sad') : IC.paw}</span>""", """${D ? dogHead(D.breed, D.status === 'home' ? (PetExpr.pick(Pet.view()) || 'lonely') : D.status === 'gone' ? 'lonely' : 'sleep') : IC.paw}</span>""")
rep(""".map(([b, hgt]) => dogSVG(b, 'happy wag').replace('<svg ', `<svg style="height:${hgt}%" `)).join('')""", """.map(([b, hgt]) => dogSVG(b, 'happy', `height:${hgt}%`)).join('')""")
open(P, 'w', encoding='utf-8').write(s)

H = '/home/claude/hub/src/hub.js'
t = open(H, encoding='utf-8').read()
o = """${D.status === 'home' ? dogHead(D.breed, 'face') : IC.paw}"""
assert t.count(o) == 1
t = t.replace(o, """${D.status === 'home' ? dogHead(D.breed, PetExpr.pick(vw) || 'lonely') : IC.paw}""")
open(H, 'w', encoding='utf-8').write(t)
print('ok')
