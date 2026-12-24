// 배포할 때만: index.html 안의 개발용 주석을 빼서 처음 받는 양을 줄임 (저장소의 파일은 그대로)
// 뺀 뒤의 코드가 원래와 낱말 하나까지 같은지 확인하고, 다르면 원본을 그대로 둠
const fs = require('fs'), acorn = require('./acorn/acorn.js'), F = process.argv[2] || 'index.html', src = fs.readFileSync(F, 'utf8'), O = { ecmaVersion: 'latest' };
const words = (s) => [...acorn.tokenizer(s, O)].map((t) => s.slice(t.start, t.end)).join('\u0001');
function js(s) {
  const cut = []; acorn.parse(s, { ...O, onComment: (b, x, a, z) => cut.push([a, z]) });
  let out = '', p = 0; for (const [a, z] of cut) { out += s.slice(p, a) + (s.slice(a, z).includes('\n') ? '\n' : ' '); p = z; }
  out += s.slice(p); if (words(out) !== words(s)) throw new Error('code changed'); acorn.parse(out, O); return out;
}
try {
  const out = src.replace(/(<script(?![^>]*\bsrc=)(?![^>]*json)[^>]*>)([\s\S]*?)(<\/script>)/g, (m, a, s, z) => a + js(s) + z)
    .replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g, (m, a, s, z) => a + s.replace(/\/\*[\s\S]*?\*\//g, '') + z);
  fs.writeFileSync(F, out); console.log(`index.html ${Buffer.byteLength(src)} -> ${Buffer.byteLength(out)}`);
} catch (e) { console.log('kept original:', e.message); }
