/* 89단계 → 209단계: 웹사이트판 오프라인·빠른 열기
   · 앱 본문(index.html)·설명서: 인터넷 먼저 — 2.5초 안에 안 오면 저장본으로 바로 열고, 늦게 온 새 본문은 저장해 둠 (느린 망에서도 바로 열림)
   · 그림·소리·자료: 파일 내용 지문(H, make_site.py가 넣음)으로 따로 저장(kt-assets) — 새 버전이 나와도 바뀐 파일만 다시 받음
     (예전: 업데이트마다 저장본을 통째로 지워서 그림·소리를 전부 다시 받느라 늦게 뜨고 소리가 밀렸음) */
const V = 'kt-__VER__', A = 'kt-assets', H = __HASHES__;
const SHELL = ['./', './index.html', './manifest.webmanifest'];
const PRE = ['acc/fit-v3/data.js', 'acc/fit-v3/render.js', 'icons/icon-192.png', 'icons/icon-512.png', 'pinyin/course.js', 'pinyin/style.css', 'voice/rec.json', 'pets/small.json'];
const BASE = new URL(self.registration.scope).pathname;
const rel = (u) => { try { return decodeURIComponent(u.pathname.startsWith(BASE) ? u.pathname.slice(BASE.length) : u.pathname.replace(/^\//, '')); } catch (e) { return ''; } };
const keyOf = (p) => (H[p] ? new Request(BASE + p + '?h=' + H[p]) : null);
function putAsset(p, res) { const k = keyOf(p); if (!k || !res || !res.ok || res.status !== 200) return; const c = res.clone(); caches.open(A).then((ca) => ca.put(k, c)).catch(() => {}); }
self.addEventListener('install', (e) => {
  e.waitUntil(Promise.all([
    caches.open(V).then((c) => c.addAll(SHELL)),
    caches.open(A).then(async (c) => {      // 미리 받기: 340개를 한꺼번에 요청하면 방금 연 앱이 쓰는 그림·소리와 대역을 다투므로 6개씩 차례로 받음. 숨겨 둔 옷(wardrobe)은 미리 받지 않음(쓸 때 받아 저장)
      const todo = PRE.filter((p) => H[p] && !p.startsWith('assets/wardrobe/')), one = (p) => c.match(keyOf(p)).then((hit) => hit || fetch(BASE + p).then((res) => { if (res.ok) return c.put(keyOf(p), res); }).catch(() => {}));
      for (let i = 0; i < todo.length; i += 6) await Promise.all(todo.slice(i, i + 6).map(one));
    }),
  ]).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('kt-') && k !== V && k !== A).map((k) => caches.delete(k))))
    .then(() => caches.open(A)).then((ca) => ca.keys().then((reqs) => Promise.all(reqs.map((q) => { const u = new URL(q.url), p = rel(u), h = u.searchParams.get('h'); return H[p] === h ? null : ca.delete(q); }))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  const p = rel(u);
  if (p === 'version.txt' || p === 'sw.js') return;                                  // 새 버전 확인은 늘 인터넷으로
  if (/\.html$/.test(u.pathname) && !/(^|\/)index\.html$/.test(u.pathname)) return;      // 226단계: privacy.html 같은 다른 쪽은 그대로 (앱 본문 저장본을 덮지 않게)
  if (r.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('.html') || u.pathname.endsWith('.webmanifest')) {
    const man = u.pathname.endsWith('.webmanifest'), key = man ? r : './index.html';
    const net = fetch(r).then((res) => { if (res.ok) { const c = res.clone(); caches.open(V).then((ca) => ca.put(key, c)); } return res; });
    e.respondWith(new Promise((resolve) => {
      let done = false; const give = (x) => { if (!done && x) { done = true; resolve(x); return true; } return false; };
      const t = setTimeout(() => { caches.match(key).then(give); }, 2500);                 // 느린 망: 저장본으로 먼저 열기
      net.then((res) => { clearTimeout(t); give(res); }, () => { clearTimeout(t); caches.match(key).then((c) => give(c || Response.error())); });
    }));
    return;
  }
  const k = keyOf(p);
  if (k) {      // 지문이 있는 자료: 같은 지문의 저장본이 있으면 그것, 없으면 받아서 저장
    e.respondWith(caches.open(A).then((ca) => ca.match(k)).then((hit) => hit || fetch(r.mode === 'navigate' ? r : new Request(r, { cache: 'no-cache' })).catch(() => fetch(r)).then((res) => { putAsset(p, res); return res; })));      // 바뀐 파일을 브라우저 옛 저장본으로 받지 않게
    return;
  }
  e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then((res) => { if (res.ok && res.status === 200) { const c = res.clone(); caches.open(V).then((ca) => ca.put(r, c)); } return res; })));
});
/* 273단계: 펫 돌봄 알림 (서버 'push'가 보냄) — 누르면 앱을 열거나 열려 있는 앱으로 */
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  const icon = BASE + (/^icons\/[\w\/-]+\.(png|webp)$/.test(d.icon || '') ? d.icon : 'icons/icon-192.png');
  const uid = (x) => (/^[0-9a-f-]{36}$/i.test(x || '') ? x : ''), room = uid(d.chat), from = room ? uid(d.from) : '';      // 305·306단계: 채팅 알림 — 누르면 그 방으로 (1:1 · 단톡)
  e.waitUntil(self.registration.showNotification(d.title || 'LingoPet', { body: d.body || '', icon, tag: d.tag || 'pet-care', renotify: !!room, data: { url: BASE + (room ? '#chat=' + from + '&room=' + room : ''), from, room } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ws) => {
    const d = e.notification.data || {};
    for (const w of ws) if (new URL(w.url).pathname.startsWith(BASE) && 'focus' in w) { if (d.room || d.from) { try { w.postMessage({ lpChat: d.from, lpRoom: d.room }); } catch (x) { /* 무시 */ } } return w.focus(); }
    return self.clients.openWindow((d.room || d.from) && d.url ? d.url : BASE);
  }));
});
