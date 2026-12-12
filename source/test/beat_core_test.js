// Say It on the Beat — rules: round layout, choosing the next four words, matching dictated text to the cards
const fs = require('fs');
const B = new Function(fs.readFileSync('/home/claude/hub/src/beat_core.js', 'utf8') + '; return BeatCore;')();
let fails = 0;
const ok = (c, label, info = '') => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + label + (info !== '' ? '  ' + JSON.stringify(info) : '')); };
const rng = (seed) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const W = ['볼펜', '연필', '지우개', '모자'];
// 1. the eight rounds exactly as specified
const spec = [
  '볼펜 볼펜 볼펜 볼펜 볼펜 볼펜 볼펜 볼펜', '볼펜 볼펜 연필 연필 연필 연필 볼펜 볼펜', '볼펜 연필 볼펜 연필 연필 볼펜 연필 볼펜', '볼펜 연필 지우개 지우개 볼펜 연필 모자 모자',
  '볼펜 연필 지우개 모자 볼펜 연필 지우개 모자', '모자 지우개 연필 볼펜 지우개 모자 볼펜 연필', '연필 지우개 모자 볼펜 모자 볼펜 연필 지우개', '지우개 볼펜 모자 연필 볼펜 모자 연필 지우개'];
const L = B.layout(false);
ok(L.length === 8 && L.every((r) => r.length === 8) && L.map((r) => r.map((i) => W[i]).join(' ')).every((s, i) => s === spec[i]) && L.flat().length === 64, '1. layout: 8 rounds x 8 cards = 64 chances, each round exactly as in the table (A=볼펜 B=연필 C=지우개 D=모자)');
// 2. variant layouts for a repeated set
let good = true, diff = 0;
for (let s = 1; s <= 200; s++) {
  const V = B.layout(true, rng(s)), late = V.slice(5);
  if (!V.slice(0, 5).every((r, i) => r.join() === B.FIXED[i].join())) good = false;
  if (!late.every((r) => [0, 1, 2, 3].every((w) => r.filter((x) => x === w).length === 2))) good = false;
  if (new Set(late.map((r) => r.join(''))).size !== 3) good = false;
  if (late.some((r) => B.FIXED.slice(5).some((f) => f.join() === r.join()))) good = false;
  if (late.some((r, i) => r.join() !== B.FIXED[5 + i].join())) diff++;
}
ok(good && diff === 200, '2. replay layout (200 seeds): rounds 1-5 unchanged; rounds 6-8 reshuffled, every word twice per round, the three rounds differ from each other and from last time');
// 3. choosing words
const mk = (n) => Array.from({ length: n }, (_, i) => ({ ko: 'w' + i }));
ok(B.pick(mk(3), null).error === 'few' && B.pick([{ ko: 'a' }, { ko: 'a' }, { ko: 'b' }, { ko: 'c' }, { ko: 'c' }], null).error === 'few' && !B.pick(mk(4), null).error, '3. fewer than four different words → no game (duplicates do not count); four is enough');
{
  let h = null; const games = []; const r = rng(7);
  for (let g = 0; g < 7; g++) { const p = B.pick(mk(14), h, r); games.push(p.words.map((w) => w.ko)); h = JSON.parse(JSON.stringify(p.hist)); }
  const ov = (a, b) => a.filter((x) => b.includes(x)).length;
  ok(games.every((g) => new Set(g).size === 4) && ov(games[0], games[1]) === 0 && ov(games[1], games[2]) === 0 && ov(games[0], games[2]) === 0, '   14 words: the first three games use 12 different words (no overlap with the game before)', games.slice(0, 3));
  const first3 = new Set(games.slice(0, 3).flat()), left = mk(14).map((w) => w.ko).filter((k) => !first3.has(k));
  ok(left.length === 2 && left.every((k) => games[3].includes(k)) && ov(games[3], games[2]) === 0, '   4th game: the two words not used yet come first, plus only two reused ones — none from the game just before', [left, games[3]]);
  ok(games.slice(1).every((g, i) => ov(g, games[i]) === 0), '   7 games in a row: never a word from the immediately preceding game', games);
  const cnt = {}; games.flat().forEach((k) => { cnt[k] = (cnt[k] || 0) + 1; }); const v = Object.values(cnt);
  ok(Object.keys(cnt).length === 14 && Math.max(...v) - Math.min(...v) <= 1, '   28 picks over 14 words: every word used, evenly (2 each)', v);
}
{
  let h = null; const g = []; const r = rng(3);
  for (let i = 0; i < 6; i++) { const p = B.pick(mk(4), h, r); g.push([p.words.map((w) => w.ko).join(' '), p.variant]); h = p.hist; }
  ok(g.every((x) => new Set(x[0].split(' ')).size === 4) && g[0][1] === false && g.slice(1).every((x) => x[1] === true) && g.slice(1).every((x, i) => x[0] !== g[i][0]), '   exactly four words: the same four again, but the A·B·C·D roles change every time and the late rounds are reshuffled', g);
}
{
  let h = null; const r = rng(11); const p1 = B.pick(mk(6), h, r); const p2 = B.pick(mk(6), p1.hist, r);
  const a = p1.words.map((w) => w.ko), b = p2.words.map((w) => w.ko), left = mk(6).map((w) => w.ko).filter((k) => !a.includes(k));
  ok(left.every((k) => b.includes(k)) && b.filter((k) => a.includes(k)).length === 2, '   6 words: the 2nd game takes the 2 unused words and reuses only 2', [a, b]);
}
// 4. text clean-up
ok(B.hangul(' 볼펜, 볼펜!  yes 연필. ', W) === '볼펜볼펜연필' && B.hangul('1 2 3', ['하나', '둘', '셋', '넷']) === '하나둘셋' && B.hangul('5', ['오', '이', '아이', '우유']) === '오', '4. dictated text → Hangul syllables only; digits become the number word that is among the four words');
// 5. is this piece the target word?
const k = (p, t, v) => B.judge(p, t, v || W).kind;
ok(k('볼펜', '볼펜') === 'ok' && k('볼팬', '볼펜') === 'ok' && k('볼페', '볼펜') === 'ok' && k('뽈펜', '볼펜') === 'ok' && k('지우게', '지우개') === 'ok' && k('연피', '연필') === 'ok', '5. small differences (final consonant, ㅐ/ㅔ, tense consonant) still count as the word');
ok(k('볼', '볼펜') === 'ok' && k('지우', '지우개') === 'ok' && k('연', '연필') === 'ok', '   only the beginning heard ("볼…") counts when no other of the four words starts the same way');
const W2 = ['볼펜', '볼링', '모자', '모래'];
ok(k('볼', '볼펜', W2) !== 'ok' && k('모', '모자', W2) !== 'ok' && k('볼펜', '볼펜', W2) === 'ok' && k('볼링', '볼펜', W2) === 'wrong' && B.need('볼펜', W2) === 2 && B.need('볼펜', W) === 1, '   two words with the same first syllable: the first syllable alone is not enough, the next one is needed');
ok(k('연필', '볼펜') === 'wrong' && B.judge('연필', '볼펜', W).said === 1 && k('모자', '지우개') === 'wrong', '   another of the four words = wrong word');
ok(k('안녕', '볼펜') === 'unclear' && k('하세요', '지우개') === 'unclear' && k('네', '모자') === 'unclear', '   unrelated speech is neither correct nor "another target word"');
ok(k('게', '개', ['개', '게', '새', '곰']) === 'ok' && k('새', '개', ['개', '게', '새', '곰']) === 'wrong', '   homophones (개 / 게) cannot be told apart by text → accepted; 새 for 개 is a different word');
// 6. matching text to the cards
const cardsOf = (rows, t0 = 0) => rows.flat().map((w, i) => ({ w, t: t0 + i * 0.5 }));
const txt = (s, t) => [...B.hangul(s, W)].map((ch, i) => ({ ch, t: typeof t === 'function' ? t(i) : t }));
const say = (words, at) => words.flatMap((w, i) => (w ? [...w].map((ch) => ({ ch, t: at(i) })) : []));
const st = (res) => res.map((r) => r.st[0]).join('');
{
  const c = cardsOf([B.FIXED[0]]);
  ok(st(B.align(c, say(Array(8).fill('볼펜'), (i) => i * 0.5 + 0.6), W)) === 'oooooooo', '6a. the same word eight times, text arriving 0.6 s after each beat → 8 separate correct cards');
  ok(st(B.align(c, txt('볼펜볼펜볼펜볼펜볼펜볼펜볼펜볼펜', 4.4), W)) === 'oooooooo', '6b. everything arrives late as one unspaced lump (4.4 s) → still 8 correct, in order');
  const t6 = B.tally(B.align(c, say(Array(6).fill('볼펜'), (i) => i * 0.5 + 0.6), W));
  ok(t6.ok === 6 && t6.none === 2 && t6.wrong + t6.unclear === 0, '6c. only six heard (recognizer merged or the learner skipped) → 6 correct + 2 not heard, never "wrong"', t6);
  const t1 = B.tally(B.align(c, txt('볼펜', 0.7), W));
  ok(t1.ok === 1 && t1.none === 7, '6d. one long "볼펜" counts for one card only', t1);
  ok(st(B.align(c, [], W)) === 'nnnnnnnn', '6e. silence → nothing correct (all "not heard")');
  const r = B.align(c, txt('안녕하세요 반갑습니다', (i) => 0.5 + i * 0.3), W);
  ok(!r.some((x) => x.st === 'ok') && B.tally(r).ok === 0, '6f. unrelated talking → no card is correct', st(r));
}
{
  const c = cardsOf([B.FIXED[2]]), heard = ['볼펜', '볼펜', '볼펜', '연필', '연필', '볼펜', '연필', '볼펜'];      // 2nd card: said A instead of B
  const r = B.align(c, say(heard, (i) => i * 0.5 + 0.5), W);
  ok(st(r) === 'owoooooo' && r[1].said === 0, '6g. a different target word on one card → that card is wrong (said 볼펜), the others stay correct', st(r));
}
{
  const c = cardsOf([B.FIXED[0]]).concat(cardsOf([B.FIXED[1]], 6));       // round 1, 2 s gap, round 2
  const words = B.FIXED[0].concat(B.FIXED[1]).map((i) => W[i]);
  const r = B.align(c, say(words, (i) => (i < 8 ? i * 0.5 : 6 + (i - 8) * 0.5) + 2.5), W);      // every word arrives 2.5 s late: the end of round 1 lands inside round 2
  ok(st(r) === 'oooooooooooooooo', '6h. slow recognition (2.5 s behind): late text goes to the earlier cards it belongs to, round 2 is still matched correctly', st(r));
  const r2 = B.align(c, say(words.slice(8), (i) => 6 + i * 0.5 + 0.5), W);           // silent in round 1, speaks in round 2
  ok(st(r2) === 'nnnnnnnnoooooooo', '6i. text cannot be pulled back to cards that came long before it → round 1 stays "not heard"', st(r2));
  const r3 = B.align(c, say(words.slice(0, 8), (i) => i * 0.5 + 0.5), W);
  ok(st(r3) === 'oooooooonnnnnnnn', '    and words spoken in round 1 are not used for round 2', st(r3));
}
{
  const c = cardsOf([B.FIXED[4]]); c[2].off = c[3].off = true;
  const r = B.align(c, say(['볼펜', '연필', null, null, '볼펜', '연필', '지우개', '모자'], (i) => i * 0.5 + 0.5), W);
  ok(st(r) === 'oottoooo', '6j. cards during which the recognizer was not listening are "not checked", not wrong', st(r));
  const n = ['하나', '둘', '셋', '넷'], cn = cardsOf([B.FIXED[4]]);
  ok(st(B.align(cn, say(B.hangul('1 2 3 4', n).match(/하나|둘|셋|넷/g).concat(['하나', '둘', '셋', '넷']), (i) => i * 0.5 + 0.5), n)) === 'oooooooo', '6k. number words written as digits by the recognizer are still matched');
  const r4 = B.align(cardsOf([B.FIXED[4]]), say(['볼', '연', '지우', '모'].concat(['볼펜', '연필', '지우개', '모자']), (i) => i * 0.5 + 0.4), W);
  ok(st(r4) === 'oooooooo' && r4[0].part === true && r4[4].part === false, '6l. clipped starts ("볼", "연", "지우", "모") are accepted here because the four words all begin differently');
}
// 7. the text stream
{
  const s = B.stream(W);
  s.partial('볼', 1.0); s.partial('볼펜', 1.2); s.partial('볼펜 볼', 1.7); s.final('볼펜 볼펜', 2.4); s.partial('연', 3.0);
  const a = s.all();
  ok(a.map((x) => x.ch).join('') === '볼펜볼펜연' && a.map((x) => x.t).join() === '1,1.2,1.7,2.4,3' && s.settled().length === 4, '7. stream: a new guess replaces the last one, a settled piece is appended; each syllable keeps the time it first appeared', a.map((x) => x.t));
  s.drop(1.1, 2.0); ok(s.all().map((x) => x.ch).join('') === '볼펜연', '   text from a section that is being replayed can be dropped by time');
}
// 8. coins per round
const R = (s) => [...s].map((ch) => ({ st: { o: 'ok', w: 'wrong', u: 'unclear', n: 'none', t: 'tech', p: 'wait' }[ch] }));
ok(B.roundKind(R('oooooonn')) === 'right' && B.roundKind(R('ooooonnn')) === null && B.roundKind(R('ooowwwnn')) === 'wrong' && B.roundKind(R('nnnnnnnn')) === null && B.roundKind(R('ooooottt')) === null && B.roundKind(R('oooooopp')) === null,
  '8. coins: a round with 6+ correct earns one; 3+ wrong words loses one; not heard / not checked / still waiting never costs a coin');
{ const V = ['볼펜', '볼링', '모자', '우산'];
  ok(B.judge('볼볼', '볼펜', V).kind !== 'ok' && B.judge('볼', '볼펜', V).kind === 'unclear' && B.judge('볼팬', '볼펜', V).kind === 'ok' && B.judge('볼리', '볼링', V).kind === 'ok', "9. same-start words: '볼' twice in a row ('볼볼') is not 볼펜; the syllable that tells the two apart has to be heard");
  const cards = [3, 3, 1, 1].map((w, i) => ({ w: [0, 1, 2, 3][w === 3 ? 0 : 1], t: 10 + i * 0.5 })), text = [...'볼볼볼볼'].map((ch, i) => ({ ch, t: 10.6 + i * 0.5 }));
  const r = B.align(cards, text, V); ok(r.every((x) => x.st !== 'ok'), "   and four '볼' for 볼펜 볼펜 볼링 볼링 gives no correct card (" + r.map((x) => x.st).join(' ') + ')'); }


{ const V = ['책', '책상', '의자', '가방'], st = B.stream(V);
  const cards = [0, 0, 0, 0].map((w, i) => ({ w, t: 10 + i }));
  ['책상', '책상', '책상', '책상'].forEach((w, i) => { st.partial(w, 10.5 + i); st.final(w, 10.6 + i); });
  const r = B.align(cards, st.all(), V); ok(r.every((x) => x.st === 'wrong'), "10. '책' and '책상' in one game: saying 책상 on a 책 card is wrong — the recognized word 책상 is not cut into 책 + 상 (" + r.map((x) => x.st).join(' ') + ')');
  const st2 = B.stream(V); st2.partial('책', 10.6); st2.partial('책책', 11.1); st2.partial('책책책', 11.6); st2.final('책책책', 12.8);
  const r2 = B.align([0, 0, 0].map((w, i) => ({ w, t: 10 + i * 0.5 })), st2.all(), V); ok(r2.every((x) => x.st === 'ok'), "    but a run of repeats written without spaces ('책책책') is still split into three correct turns (" + r2.map((x) => x.st).join(' ') + ')');
  const st3 = B.stream(V); st3.partial('책', 10.6); st3.partial('책 책', 11.1); st3.partial('책 책 책', 11.6); st3.final('책 책 책', 12.8);
  const r3 = B.align([0, 0, 0].map((w, i) => ({ w, t: 10 + i * 0.5 })), st3.all(), V); ok(r3.every((x) => x.st === 'ok'), "    and '책 책 책' gives three correct turns (" + r3.map((x) => x.st).join(' ') + ')');
  const st4 = B.stream(['볼펜', '연필', '모자', '우산']); st4.partial('볼펜', 10.6); st4.partial('볼펜볼펜', 11.1); st4.final('볼펜볼펜', 11.8);
  const r4 = B.align([0, 0].map((w, i) => ({ w, t: 10 + i * 0.5 })), st4.all(), ['볼펜', '연필', '모자', '우산']); ok(r4.every((x) => x.st === 'ok'), "    '볼펜볼펜' run together still counts for two 볼펜 cards (" + r4.map((x) => x.st).join(' ') + ')'); }
// 22. what was said during practice is dropped even when the recognizer settles that phrase later
{
  const st = B.stream(W);
  st.partial('볼펜', 10.1); st.drop(0, 10.3); st.partial('볼펜', 10.5); st.final('볼펜', 10.8); st.partial('연필', 11.2); st.final(' 연필', 11.4);
  const a = st.all().map((x) => x.ch).join('');
  ok(a === '연필', '22. a word heard before the end of practice stays dropped when its final text arrives after it (only the later 연필 is kept)', a);
  const s2 = B.stream(W); s2.final('볼펜', 9.0); s2.drop(0, 10.3); s2.partial('모자', 10.5); s2.final('모자', 10.9);
  ok(s2.all().map((x) => x.ch).join('') === '모자', '    settled text inside the dropped time is removed, later text is kept', s2.all().map((x) => x.ch).join(''));
}
console.log(fails ? `${fails} FAILED` : 'all passed');
