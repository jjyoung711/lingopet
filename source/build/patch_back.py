"""Short screens: the room shrinks to fit and mode panels scroll into view.  Back: closes panels first,
   My Page returns to where you came from, and the phone's back key does what the app's back button does."""
import sys
def patch(path, pairs):
    s = open(path, encoding='utf-8').read()
    for old, new in pairs:
        n = s.count(old); assert n == 1, (path, n, old[:100]); s = s.replace(old, new)
    open(path, 'w', encoding='utf-8').write(s)

# ── hub.js: menu can say if it is open; Hangul can resume where it was ──
if 'isOpen' not in open('/home/claude/hub/src/hub.js').read(): patch('/home/claude/hub/src/hub.js', [
  ("    return { open, close };", "    return { open, close, isOpen: () => !!el };"),
  ("      waitReady(v, () => { HG.ensure(); v.replaceChildren(HG.host); HG.api.enter(where); });",
   "      waitReady(v, () => { HG.ensure(); v.replaceChildren(HG.host); HG.api.enter(where); });   // where = 'resume' → 마지막 한글 화면으로"),
])

P = '/home/claude/hub/src/pet.js'
patch(P, [
  ("    return { open, close };", "    return { open, close, isOpen: () => !!el };"),
  # My Page back: to the screen you were on before opening My Page (Home only if you came from Home)
  ("  /* ───────── My Page 위쪽 탭 ───────── */\n  function myTabs(v, active) {\n    const S = Pet.S, D = S.dog;\n    Shell.title('My Page'); Shell.back(() => Shell.go(Hub)); Sound.song('calm');",
   """  /* ───────── My Page의 뒤로: My Page를 열기 전 화면으로 (홈에서 왔으면 홈) ───────── */
  let myFrom = null;
  const MY_IDS = ['room', 'shop', 'progress', 'join', 'quest'];
  function noteFrom() { const p = Shell.prev(); if (p && !MY_IDS.includes(p[0].id)) myFrom = p; }
  function myBack() {
    const f = myFrom; myFrom = null;
    if (!f || f[0] === Hub) Shell.go(Hub);
    else if (f[0] === HangulScreen) Shell.go(HangulScreen, 'resume');
    else Shell.go(f[0], ...f[1]);
  }
  /* ───────── My Page 위쪽 탭 ───────── */
  function myTabs(v, active) {
    const S = Pet.S, D = S.dog;
    noteFrom(); Shell.title('My Page'); Shell.back(myBack); Sound.song('calm');"""),
  ("      Shell.title('My Page'); Shell.back(() => Shell.go(Hub)); Sound.song('calm');",
   "      noteFrom(); Shell.title('My Page'); Shell.back(myBack); Sound.song('calm');"),
  # room: panels fit on short screens
  ("    function panel(html) { E.panel.innerHTML = html; E.panel.hidden = !html; E.bar.hidden = !!html; }",
   """    function panel(html) { E.panel.innerHTML = html; E.panel.hidden = !html; E.bar.hidden = !!html; if (html) reveal(); }
    /* 아래 패널(목욕·청소)이 화면 밖이면 그만큼만 올려서 버튼이 다 보이게 */
    function reveal() { requestAnimationFrame(() => { if (!E || E.panel.hidden) return; const r = E.panel.getBoundingClientRect(), vr = v.getBoundingClientRect(); if (r.bottom > vr.bottom - 6) v.scrollBy({ top: r.bottom - vr.bottom + 10, behavior: 'smooth' }); }); }
    /* 화면이 짧으면 방(4:3)을 조금 줄여서 게이지·방·아래 버튼이 한 화면에 들어가게 (70%까지) */
    function fit() {
      if (!E || !E.stage || mode || !v.isConnected) return;
      const vh = v.clientHeight, full = E.stage.parentElement.clientWidth; if (!vh || !full) return;
      E.stage.style.width = '';
      const over = v.scrollHeight - vh, h0 = E.stage.getBoundingClientRect().height;
      const w = over > 0 ? Math.max(full * 0.7, (h0 - over - 2) * 4 / 3) : full;
      E.stage.style.width = w < full - 1 ? Math.round(w) + 'px' : '';
    }"""),
  ("    function closePanel() { E.panel.innerHTML = ''; E.panel.hidden = true; E.bar.hidden = false; }",
   "    function closePanel() { E.panel.innerHTML = ''; E.panel.hidden = true; E.bar.hidden = false; requestAnimationFrame(fit); }"),
  ("      panel(`<span class=\"msg\">Move the vacuum over the dust.</span><span class=\"pp-bar room\"><i></i></span>",
   "      panel(`<span class=\"msg\">Drag the vacuum over the dust.</span><span class=\"pp-bar room\"><i></i></span>"),
  ("E.panel.querySelector('.msg').textContent = vw.dust ? `Room cleanliness ${Math.round(vw.roomClean)}. Move the vacuum over the dust.` : 'All clean! Tap Done.'; }",
   "E.panel.querySelector('.msg').textContent = vw.dust ? `Room ${Math.round(vw.roomClean)} · Drag the vacuum over the dust.` : 'All clean! Tap Done.'; }"),
  # the pet keeps its place (as a share of the width) when the room changes size
  ("        L.on(window, 'resize', () => { const W2 = stageBox().width; if (!W2) return; x = clampX(x * W2 / (E.lastW || W2)); E.lastW = W2; E.dog.style.transitionDuration = '0ms'; E.dog.style.left = x + 'px'; });   // 화면 크기가 바뀌어도 같은 비율 위치",
   """        const onSize = () => { const W2 = stageBox().width; if (!W2 || Math.abs(W2 - (E.lastW || 0)) < 0.5) return; x = clampX(x * W2 / (E.lastW || W2)); E.lastW = W2; E.dog.style.transitionDuration = '0ms'; E.dog.style.left = x + 'px'; };   // 크기가 바뀌어도 같은 비율 위치
        if (window.ResizeObserver) { E.ro = new ResizeObserver(() => { fit(); onSize(); }); E.ro.observe(E.stage); E.ro.observe(v); } else L.on(window, 'resize', () => { fit(); onSize(); });
        fit(); onSize();
        /* 뒤로(화면 버튼·휴대폰 뒤로): 열린 창 → 청소 → 목욕 순서로 먼저 닫음 */
        Shell.esc(() => {
          if (E.pop && !E.pop.hidden) { E.pop.hidden = true; return true; }
          if (mode === 'clean') { if (!(vac && vac.auto)) endClean(); return true; }
          if (mode === 'bath') { cancelBath(); return true; }
          return false;
        });"""),
  ("    function unmount() { vacOn(false); if (L) L.end();", "    function unmount() { vacOn(false); if (E && E.ro) { E.ro.disconnect(); E.ro = null; } if (L) L.end();"),
])

# ── the app shell: remember the previous screen; back runs the screen's 'escape' first; phone back = app back ──
B = '/home/claude/hub/build/build.py'
patch(B, [
  ("""    let backFn = null, current = null, currentArgs = [];
    $('btnBack').addEventListener('click', () => { if (backFn) backFn(); });
    return {
      go(screen, ...args) {
        if (current && current.unmount) current.unmount();""",
   """    let backFn = null, current = null, currentArgs = [], escFn = null, prev = null;
    $('btnBack').addEventListener('click', () => { if (escFn && escFn()) return; if (backFn) backFn(); });
    return {
      go(screen, ...args) {
        if (current && current !== screen) prev = [current, currentArgs];
        escFn = null;
        if (current && current.unmount) current.unmount();"""),
  ("""      reload() { if (current) this.go(current, ...currentArgs); },""",
   """      reload() { if (current) this.go(current, ...currentArgs); },
      prev() { return prev; },
      esc(fn) { escFn = fn; },
      canBack() { return !!(escFn || backFn); },"""),
  ("""# every Korean pronunciation goes through the shared audio manager""",
   """# the phone's back key (Android, browser back) = the app's back button, instead of leaving the app
rep(\"\"\"  /* ───────── 첫 화면 ───────── */\"\"\", \"\"\"  /* ───────── 휴대폰 '뒤로' = 화면 왼쪽 위 뒤로 버튼 ─────────
     화면을 누를 때 방문 기록 한 칸을 넣어 두고, 휴대폰 뒤로를 누르면 앱 안에서 한 단계만 돌아감.
     홈 화면(돌아갈 곳 없음)에서 누르면 원래대로 앱에서 나감 */
  const BackKey = (() => {
    let armed = false;
    const menuOpen = () => (typeof MainMenu !== 'undefined' && MainMenu.isOpen()) || (typeof Settings !== 'undefined' && Settings.isOpen());
    const canBack = () => menuOpen() || !$('btnBack').hidden;
    function arm() { if (armed || !canBack()) return; try { history.pushState({ kb: 1 }, ''); armed = true; } catch (e) { /* 기록을 못 쓰는 곳 */ } }
    window.addEventListener('popstate', () => {
      if (!armed) return;
      armed = false;
      if (typeof MainMenu !== 'undefined' && MainMenu.isOpen()) MainMenu.close();
      else if (typeof Settings !== 'undefined' && Settings.isOpen()) Settings.close();
      else if (!$('btnBack').hidden) $('btnBack').click();
      else { try { history.back(); } catch (e) { /* 무시 */ } return; }      // 돌아갈 곳이 없으면 그대로 나감
      setTimeout(arm, 0);
    });
    document.addEventListener('pointerdown', arm, true);
    document.addEventListener('keydown', arm, true);
    return { arm };
  })();

  /* ───────── 첫 화면 ───────── */\"\"\")
# every Korean pronunciation goes through the shared audio manager"""),
])

# ── Hangul: leaving remembers the screen, 'resume' goes back to it ──
H = '/home/claude/hub/build/build_hangul.py'
s = open(H, encoding='utf-8').read()
old = "      leave() { if (current && current.unmount) current.unmount(); current = null;"
assert s.count(old) == 1
s = s.replace(old, "      resume(fallback) { const l = last; last = null; if (l) this.go(l[0], ...l[1]); else this.go(fallback); },\n      leave() { if (current && current.unmount) current.unmount(); if (current) last = [current, currentArgs]; current = null;")
k = s.index(old.split('leave()')[0] + 'resume(')   # inside new_shell: find its 'let backFn' line
j = s.rindex("    let backFn = null, current = null, currentArgs = [];", 0, k)
s = s[:j] + "    let backFn = null, current = null, currentArgs = [], last = null;" + s[j + len("    let backFn = null, current = null, currentArgs = [];"):]
old = "    enter(where) { Sound.setActive(true); Shell.go(where === 'review' ? Review.Home : Units); },"
assert s.count(old) == 1
s = s.replace(old, "    enter(where) { Sound.setActive(true); if (where === 'resume') Shell.resume(Units); else Shell.go(where === 'review' ? Review.Home : Units); },")
open(H, 'w', encoding='utf-8').write(s)
print('ok')
