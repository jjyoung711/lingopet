// node deck_core_test.js — the deck of one game round
const fs = require('fs');
const src = fs.readFileSync('/home/claude/hub/src/deck_core.js', 'utf8');
const { DeckCore, DECK_CONFIG } = new Function(src + '\nreturn { DeckCore, DECK_CONFIG };')();
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL', m, x === undefined ? '' : JSON.stringify(x)); } };
const words = (n) => Array.from({ length: n }, (_, i) => 'w' + i);
// sizes
ok(DeckCore.size(10) === 13, '10 words → 13 questions', DeckCore.size(10));
ok([1, 2, 3, 4, 5, 7, 8, 11, 12, 14, 16].map(DeckCore.size).join() === '1,3,4,5,7,9,10,14,16,18,21', 'sizes', [1, 2, 3, 4, 5, 7, 8, 11, 12, 14, 16].map(DeckCore.size));
ok(DeckCore.make([]).length === 0 && DeckCore.make(['a']).join() === 'a', 'empty / one word');
// every deck: all words at least once, total = size, max 3 per word, no word twice in a row
const seenOrders = new Set(), seenCounts = new Set(); let threeTimes = 0, twoTimes = 0;
for (let k = 0; k < 3000; k++) {
  const n = 2 + (k % 15), W = words(n), d = DeckCore.make(W);
  const c = {}; d.forEach((x) => { c[x] = (c[x] || 0) + 1; });
  const good = d.length === DeckCore.size(n) && W.every((w) => c[w] >= 1) && Object.values(c).every((v) => v <= DECK_CONFIG.maxPerWord) && d.every((x, i) => i === 0 || d[i - 1] !== x);
  if (!good) { ok(false, 'deck rule broken', { n, d }); break; }
  if (n === 10) { seenOrders.add(d.join()); seenCounts.add(W.map((w) => c[w]).join('')); if (Object.values(c).includes(3)) threeTimes++; if (Object.values(c).includes(2)) twoTimes++; }
}
ok(true, 'deck rules hold for 2..16 words');
ok(seenOrders.size >= 195, 'order differs every time (10 words, 200 games)', seenOrders.size);
ok(seenCounts.size >= 60, 'which words repeat differs between games', seenCounts.size);
ok(threeTimes > 10 && twoTimes > 150, 'sometimes one word comes 3 times, usually some come twice', [threeTimes, twoTimes]);
// cap: only that many different words in a round
{ const d = DeckCore.make(words(60), 12); const u = new Set(d); ok(u.size === 12 && d.length === 16, 'cap 12 of 60 words → 12 different words, 16 questions', [u.size, d.length]); }
{ const picks = new Set(); for (let k = 0; k < 50; k++) DeckCore.make(words(60), 12).forEach((x) => picks.add(x)); ok(picks.size > 50, 'different words are chosen each round', picks.size); }
// objects keep identity
{ const W = [{ ko: '가' }, { ko: '나' }, { ko: '다' }]; const d = DeckCore.make(W); ok(d.every((x) => W.includes(x)) && d.length === 4, 'objects are reused, not copied'); }
// hardest case for "not twice in a row": 2 words
for (let k = 0; k < 300; k++) { const d = DeckCore.make(['a', 'b']); if (!(d.length === 3 && d[0] !== d[1] && d[1] !== d[2])) { ok(false, '2 words', d); break; } }
ok(true, '2 words → A B A');
// nearest word for a misspelling
ok(DeckCore.distance('냉장고', '냉중고') === 1 && DeckCore.distance('냉장고', '냉장고') === 0, 'jamo distance: 냉장고 / 냉중고 = 1', DeckCore.distance('냉장고', '냉중고'));
ok(['텔레비전', '냉장고', '침대'][DeckCore.nearest('냉중고', ['텔레비전', '냉장고', '침대'])] === '냉장고', 'misspelling 냉중고 → 냉장고');
ok(['의자', '책상', '책'][DeckCore.nearest('챙상', ['의자', '책상', '책'])] === '책상', 'misspelling 챙상 → 책상');
ok(DeckCore.nearest('ㅁㄴㅇ', []) === -1, 'no falling words → nothing');
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
