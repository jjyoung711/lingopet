// Listening-choice rule: ㅐ/ㅔ and ㅙ/ㅞ/ㅚ never together (jamo, syllables with the same onset/coda, words)
const fs = require('fs');
const s = fs.readFileSync('/home/claude/hub/build/hangul_module.js', 'utf8');
const grab = (a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('missing ' + a); return s.slice(i, j); };
const code = grab("  const CHO = '", "  /* 소리: 호스트의 Sound 엔진") + grab("  const SAME_SOUND = ", "  const BASIC_V = ");
const { soundKey, listenSafe } = new Function(code + '; return { soundKey, listenSafe };')();
let fails = 0; const ok = (c, l, i = '') => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + l + (i !== '' ? '  ' + JSON.stringify(i) : '')); };
const clash = (a, b) => soundKey(a) === soundKey(b);
ok(clash('ㅐ', 'ㅔ') && clash('ㅙ', 'ㅞ') && clash('ㅞ', 'ㅚ') && clash('ㅙ', 'ㅚ'), 'jamo: ㅐ/ㅔ and ㅙ/ㅞ/ㅚ count as the same sound');
ok(clash('애', '에') && clash('왜', '웨') && clash('웨', '외'), 'syllables: 애/에, 왜/웨/외');
ok(clash('ㅒ', 'ㅖ') && clash('얘', '예') && clash('걔', '계') && !clash('애', '얘') && !clash('에', '예'), '얘/예 are one group too (ㅒ/ㅖ), separate from 애/에');
ok(clash('개', '게') && clash('대', '데') && clash('돼', '되') && clash('되', '뒈') && clash('캣', '켓'), 'same onset and final, only that vowel differs: 개/게, 대/데, 돼/되/뒈, 캣/켓');
ok(clash('모래', '모레') && clash('새우', '세우'), 'words that differ only by that vowel: 모래/모레');
ok(!clash('ㅐ', 'ㅒ') && !clash('ㅔ', 'ㅖ') && !clash('ㅏ', 'ㅓ') && !clash('ㅘ', 'ㅝ') && !clash('ㅚ', 'ㅟ') && !clash('개', '내') && !clash('개', '갯') && !clash('ㄱ', 'ㅋ'), 'other letters stay separate (ㅐ/ㅒ, ㅏ/ㅓ, 개/내, ㄱ/ㅋ …)');
ok(JSON.stringify(listenSafe(['ㅔ', 'ㅒ', 'ㅖ', 'ㅏ'], ['ㅐ'])) === JSON.stringify(['ㅒ', 'ㅏ']), 'answer ㅐ: ㅔ is removed, and only one of ㅒ/ㅖ stays', listenSafe(['ㅔ', 'ㅒ', 'ㅖ', 'ㅏ'], ['ㅐ']));
ok(JSON.stringify(listenSafe(['ㅙ', 'ㅞ', 'ㅚ', 'ㅟ'], ['ㅘ'])) === JSON.stringify(['ㅙ', 'ㅟ']), 'wrong choices are checked against each other too: only one of ㅙ/ㅞ/ㅚ stays', listenSafe(['ㅙ', 'ㅞ', 'ㅚ', 'ㅟ'], ['ㅘ']));
ok(JSON.stringify(listenSafe(['게', '내', '데'], ['개', '대'])) === JSON.stringify(['내']), 'syllable blocks: 게 and 데 are removed when 개 and 대 are answers');
ok(listenSafe(['ㅔ'], ['ㅐ']).length === 0, 'when nothing else is left, the similar choice is not put back');
// every jamo pool: after the filter no forbidden pair is left
const V = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'.split(''); let bad = 0;
for (let n = 0; n < 2000; n++) { const a = V[Math.floor(Math.random() * V.length)], pool = V.filter((x) => x !== a).sort(() => Math.random() - 0.5), ch = [a].concat(listenSafe(pool, [a]).slice(0, 3));
  for (let i = 0; i < ch.length; i++) for (let j = i + 1; j < ch.length; j++) if (clash(ch[i], ch[j])) bad++; if (ch.length !== 4) bad++; }
ok(bad === 0, '2000 random vowel questions: 4 choices each, never two from the same group');
process.exit(fails ? 1 : 0);
