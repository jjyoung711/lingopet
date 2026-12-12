/* 검사용 가짜 서버: 앱이 부르는 farm 함수와 같은 요청·응답 모양, 규칙은 앱에 들어간 같은 모델(farm_model.js).
   서버의 SQL·인증은 여기서 검사하지 않음(그건 PGlite 검사에서 이미 함). 앱의 화면·재시도·대기 처리를 확인하려는 용도.
   사용: node mock_farm.cjs [포트=8770]
   제어: POST /__time {offset} · POST /__wallet {uid,balance} · POST /__drop {n} (확정 후 응답 끊기) · POST /__fail {n} (확정 전 끊기) · GET /__acct?uid= · POST /__reset */
const http = require('http');
const F = require('/home/claude/hub/src/farm_model.js');
const DAY = F.DAY, PORT = +process.argv[2] || 8770;
let offset = 0, dropNext = 0, failNext = 0, calls = 0, offline = false, delayMs = 0, stateMs = -1;
const accts = {}, receipts = {}, wallets = {}, market = {};
const nowMs = () => Date.now() + offset;
const dayKey = (t) => new Date(t).toISOString().slice(0, 10);
function priceOf(t) {
  const d = Math.floor(t / DAY); if (market[d]) return market[d];
  let slot = 11; for (let i = 0; i <= d % 3000; i++) slot = F.advanceSlot(slot, 10 + (i * 31) % 21);
  return (market[d] = F.priceForSlot(slot));
}
const quote = (t) => ({ dayKey: dayKey(t), price: priceOf(t), nextAt: (Math.floor(t / DAY) + 1) * DAY });
const hist = (t) => { const o = []; for (let i = 6; i >= 1; i--) o.push({ dayKey: dayKey(t - i * DAY), price: priceOf(t - i * DAY) }); return o; };
function acct(uid) { return accts[uid] || (accts[uid] = { version: 1, net: 0, state: Object.assign(F.create({ coins: 0 }), { coins: 0 }), sales: 0, spent: 0 }); }
function view(uid, ms) {
  const a = acct(uid), st = a.state, sales = st.marketSales.filter((s) => s.at > ms - F.WINDOW);
  return { ok: true, version: a.version, net: a.net, now: ms, state: { seeds: st.seeds, potatoes: st.potatoes, tools: st.tools, cells: st.cells, marketSales: sales, lastActionAt: st.lastActionAt }, quote: quote(ms), history: hist(ms), quota: F.quota({ marketSales: sales }, ms), totals: { sales: a.sales, spent: a.spent } };
}
function handle(b, uid) {
  const ms = nowMs(), a = acct(uid);
  if (b.action === 'cmd') { const r = receipts[uid + ':' + b.opId]; if (r) return { status: 200, body: Object.assign({}, r, { replay: true }) }; }
  if (b.action === 'state') return { status: 200, body: view(uid, ms) };
  if (b.action !== 'cmd') return { status: 400, body: { error: 'bad_cmd' } };
  const fail = (status, error) => ({ status, body: { error, view: view(uid, ms) } });
  if (b.ver !== a.version) return fail(409, 'stale');
  const q = quote(ms), cmd = b.cmd || {};
  if (cmd.type === 'sell' && cmd.channel === 'market' && !(b.quote && b.quote.dayKey === q.dayKey && b.quote.price === q.price)) return fail(409, 'quote');
  const base = cmd.type === 'buy' ? Math.max(0, wallets[uid] == null ? 0 : wallets[uid]) : 0;
  let next;
  try { next = F.apply(Object.assign({}, a.state, { coins: base }), cmd, { now: ms, dayKey: q.dayKey, price: q.price }); } catch (e) { return fail(409, /^[a-z_]{3,24}$/.test(e.message) ? e.message : 'bad_cmd'); }
  const delta = next.coins - base; a.state = Object.assign({}, next, { coins: 0 }); a.version++; a.net += delta;
  if (delta > 0) a.sales += delta; else a.spent -= delta;
  wallets[uid] = (wallets[uid] || 0) + delta;
  const res = Object.assign(view(uid, ms), { delta, cmd });
  receipts[uid + ':' + b.opId] = res;
  return { status: 200, body: res };
}
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST,GET,OPTIONS' };
http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
  let raw = ''; req.on('data', (c) => { raw += c; });
  req.on('end', () => {
    let b = {}; try { b = raw ? JSON.parse(raw) : {}; } catch (e) { /* 무시 */ }
    const out = (status, body) => { res.writeHead(status, Object.assign({ 'content-type': 'application/json' }, cors)); res.end(JSON.stringify(body)); };
    if (url.pathname === '/__time') { offset = +b.offset || 0; return out(200, { offset }); }
    if (url.pathname === '/__wallet') { wallets[b.uid] = +b.balance || 0; return out(200, { ok: true }); }
    if (url.pathname === '/__set') { const a = acct(b.uid); const p = b.patch || {}; for (const k of ['potatoes', 'seeds', 'tools', 'marketSales']) if (p[k] !== undefined) a.state[k] = p[k]; for (const [i, c] of Object.entries(p.cells || {})) a.state.cells[+i] = c; if (b.bump) a.version++; return out(200, { ok: true, version: a.version }); }
    if (url.pathname === '/__delay') { delayMs = +b.ms || 0; stateMs = b.stateMs == null ? -1 : +b.stateMs; return out(200, { delayMs, stateMs }); }
    if (url.pathname === '/__offline') { offline = !!b.on; return out(200, { offline }); }
    if (url.pathname === '/__drop') { dropNext = +b.n || 0; return out(200, { ok: true }); }
    if (url.pathname === '/__fail') { failNext = +b.n || 0; return out(200, { ok: true }); }
    if (url.pathname === '/__reset') { for (const k of Object.keys(accts)) delete accts[k]; delayMs = 0; for (const k of Object.keys(receipts)) delete receipts[k]; for (const k of Object.keys(wallets)) delete wallets[k]; offset = 0; dropNext = 0; failNext = 0; calls = 0; offline = false; return out(200, { ok: true }); }
    if (url.pathname === '/__acct') { const u = url.searchParams.get('uid'); return out(200, { acct: accts[u] || null, wallet: wallets[u], calls }); }
    if (url.pathname !== '/farm') return out(404, { error: 'nf' });
    const tok = String(req.headers.authorization || '').replace(/^Bearer /, '');
    if (!tok) return out(401, { error: 'login' });
    if (offline) return req.socket.destroy();
    calls++;
    if (b.action === 'cmd' && failNext > 0) { failNext--; return req.socket.destroy(); }
    const r = handle(b, tok);
    if (b.action === 'cmd' && dropNext > 0 && r.status === 200) { dropNext--; return req.socket.destroy(); }
    const dl = b.action === 'state' && stateMs >= 0 ? stateMs : delayMs;
    if (dl > 0) setTimeout(() => out(r.status, r.body), dl); else out(r.status, r.body);      // 느린 서버 흉내 (상태는 바로 바뀌고 응답만 늦음)
  });
}).listen(PORT, '127.0.0.1', () => console.log('mock farm on', PORT));
