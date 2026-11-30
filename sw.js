/* 89단계: 웹사이트판 오프라인·빠른 열기. 앱 본문(index.html)은 인터넷 먼저(새 버전 바로), 그림·소리는 한 번 받으면 저장본 */
const V = 'kt-11.99.1-202611301124';
const CORE = ['./', './index.html', './manifest.webmanifest', './acc/fit-v3/data.js', './acc/fit-v3/render.js', './icons/icon-192.png', './icons/icon-512.png',
  './pinyin/course.js', './pinyin/style.css', './pinyin/recordings.json',
  './wordart/b01.webp', './wordart/b03.webp', './wordart/b04.webp', './wordart/b06.webp', './wordart/b07.webp', './wordart/b09.webp', './wordart/b10.webp', './wordart/b12.webp'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('kt-') && k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  if (r.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('.html') || u.pathname.endsWith('.webmanifest')) {      // 149단계: 앱 이름·아이콘 설명서도 인터넷 먼저
    const man = u.pathname.endsWith('.webmanifest');
    e.respondWith(fetch(r).then((res) => { if (res.ok) { const c = res.clone(); caches.open(V).then((ca) => ca.put(man ? r : './index.html', c)); } return res; }).catch(() => caches.match(man ? r : './index.html')));
    return;
  }
  e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then((res) => { if (res.ok && res.status === 200) { const c = res.clone(); caches.open(V).then((ca) => ca.put(r, c)); } return res; })));
});
