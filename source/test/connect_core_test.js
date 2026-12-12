// Word Connect path rules: straight, 1 turn, 2 turns, outer channel, blocked, needs 3 turns, adjacent, stuck/shuffle, deal
const fs = require('fs');
const CC = new Function(fs.readFileSync('/home/claude/hub/src/connect_core.js', 'utf8') + '; return ConnectCore;')();
let fails = 0;
const ok = (c, label, info = '') => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + label + (info !== '' ? '  ' + JSON.stringify(info) : '')); };
/* board from rows of text: '.' empty, 'A' the pair to test, other letters/digits = blocking cards (all different) */
function board(rows) {
  const R = rows.length, C = rows[0].length, cells = []; let a = null, b = null, n = 0;
  rows.forEach((row, r) => [...row].forEach((ch, c) => { const i = r * C + c; if (ch === '.') cells.push(null); else if (ch === 'A') { cells.push('A'); if (a == null) a = i; else b = i; } else cells.push(ch === '#' ? 'x' + (n++) : ch); }));
  return { R, C, cells, a, b };
}
/* the route must be real: axis-aligned, ≤ 3 segments, every cell between ends empty or outside */
function valid(B, p) {
  if (!p) return false;
  if (p.length - 1 > 3) return false;
  const [s, e] = [p[0], p[p.length - 1]];
  if (s[0] * B.C + s[1] !== B.a || e[0] * B.C + e[1] !== B.b) return false;
  for (let i = 0; i < p.length - 1; i++) {
    const [r0, c0] = p[i], [r1, c1] = p[i + 1];
    if (r0 !== r1 && c0 !== c1) return false;            // no diagonal
    const n = Math.abs(r1 - r0) + Math.abs(c1 - c0), dr = Math.sign(r1 - r0), dc = Math.sign(c1 - c0);
    for (let k = 1; k <= n; k++) {
      const r = r0 + dr * k, c = c0 + dc * k;
      if (i === p.length - 2 && k === n) continue;         // the end card
      if (r < -1 || c < -1 || r > B.R || c > B.C) return false;
      if (r >= 0 && c >= 0 && r < B.R && c < B.C && B.cells[r * B.C + c] != null) return false;
    }
  }
  return true;
}
const turns = (p) => p.length - 2;
function t(label, rows, want) {
  const B = board(rows), p = CC.path(B.R, B.C, B.cells, B.a, B.b);
  if (want === null) ok(p === null, label, p);
  else ok(valid(B, p) && turns(p) === want, label, p);
  return p;
}
t('straight line across empty cells (0 turns)', ['####', 'A..A', '####'], 0);
t('cards next to each other (0 turns)', ['####', '#AA#', '####'], 0);
t('one turn (ㄱ shape)', ['A..#', '##.#', '##A#'], 1);
t('two turns inside the board', ['A.##', '#.##', '#..A'], 2);
const ring = t('around the outside channel', ['A##A', '####', '####'], 2);
ok(ring && ring.some(([r]) => r === -1), '   …and the route really uses the top channel', ring);
t('outside channel on the left side (U shape)', ['A###', '####', 'A###'], 2);
t('passes through cleared (empty) cells', ['#A###', '#.###', '#...A', '#####'], 1);
t('blocked by other cards', ['#####', '#A#A#', '#####'], null);
t('same word, but it needs 3 turns → no', ['#.A#', '#.##', '#..#', '##A#', '####'].map((x) => x), null);
t('3-turn only route rejected (S shape)', ['A.###', '###.#', '#.A.#', '#####'], null);
t('different cards are never a pair', ['A#', '##'], null);
// checkerboard deadlock: no pair can connect; reshuffle fixes it and keeps the same words
const cb = { R: 2, C: 2, cells: ['A', 'B', 'B', 'A'] };
ok(CC.findAny(cb.R, cb.C, cb.cells) === null && !CC.solvable(cb.R, cb.C, cb.cells), 'stuck board: no connectable pair');
const re = CC.reshuffle(cb.R, cb.C, cb.cells);
ok(re && CC.solvable(2, 2, re) && re.filter((k) => k === 'A').length === 2 && re.filter((k) => k === 'B').length === 2 && re.every((k) => k != null), 'reshuffle: same cards, same places, now solvable', re);
// the forced test board in the game: one pair (X) is open, removing it leaves a stuck board
const fb = ['X', 'A', 'B', 'X', 'B', 'A'];
ok(CC.findAny(2, 3, fb) && CC.findAny(2, 3, fb).a === 0, 'test board: only X can be connected first');
const fb2 = fb.slice(); fb2[0] = fb2[3] = null;
ok(CC.findAny(2, 3, fb2) === null, '   after X is removed nothing can connect (auto shuffle needed)');
// deals are always solvable
let bad = 0, t0 = Date.now();
for (let i = 0; i < 400; i++) { const keys = Array.from({ length: 12 }, (_, k) => 'w' + k); const c = CC.deal(keys, 6, 4); if (!c || !CC.solvable(6, 4, c) || c.filter(Boolean).length !== 24) bad++; }
for (let i = 0; i < 200; i++) { const keys = Array.from({ length: 7 }, (_, k) => 'w' + k); const c = CC.deal(keys, 4, 4); if (!c || !CC.solvable(4, 4, c) || c.filter(Boolean).length !== 14) bad++; }
ok(bad === 0, `600 new boards (4×6 full, 4×4 with gaps) are all solvable (${((Date.now() - t0) / 600).toFixed(1)} ms each)`, bad);
// every found route in random boards is a real ≤2-turn route
let wrongRoute = 0;
for (let i = 0; i < 300; i++) {
  const keys = Array.from({ length: 12 }, (_, k) => 'w' + k), c = CC.deal(keys, 6, 4);
  const f = CC.findAny(6, 4, c); if (!f) { wrongRoute++; continue; }
  const B = { R: 6, C: 4, cells: c, a: f.a, b: f.b }; if (!valid(B, f.path)) wrongRoute++;
}
ok(wrongRoute === 0, 'hint routes on 300 random boards are all real routes');
process.exit(fails ? 1 : 0);
