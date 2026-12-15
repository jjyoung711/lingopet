  /* ═════════ 12.78: 폰에서 난 오류·느린 로딩·느린 서버를 서버에 모아 보기 (익명) ═════════
     · 모으는 것: ① 자바스크립트 오류·깨진 그림/소리 파일 ② 첫 화면까지 걸린 시간(FCP·LCP·load)과 망 종류 ③ 서버(supabase) 요청의 평균·최대 시간과 실패 수
     · 안 모으는 것: 이름·이메일·계정·펫 기록·입력한 글. 기기마다 임의로 만든 번호(lp-did) 하나만 붙음
     · 보내는 곳: 서버 함수 diag_report (표 diag_private.events, 30일 뒤 자동 삭제). 앱을 내릴 때·오류가 난 15초 뒤에 묶어서 보냄 (한 번 열 때 최대 4번, 한 번에 25건)
     · 끄기: localStorage 'lp-diag' = '0'. 어떤 경우에도 앱 동작을 바꾸거나 막지 않음 (모든 코드가 try/catch) */
  (() => {
    if (window.__diag) return;
    const SB = 'https://adswurfrdfyvkktdxgoo.supabase.co', KEY = 'sb_publishable_IHh7-T02JcP-I2s1k5eP8w_FK9Oo_Zl';
    const MAX_EV = 20, MAX_SEND = 4;
    const LS = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* 무시 */ } } };
    const off = () => LS.get('lp-diag') === '0' || window.__inClaude;
    const live = () => window.__diagForce || (location.protocol === 'https:' && !/^(localhost|127\.|\[::1\])/.test(location.hostname));
    const did = (() => { let d = LS.get('lp-did'); if (!d) { try { d = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join(''); } catch (e) { d = Math.random().toString(16).slice(2, 18); } LS.set('lp-did', d); } return d; })();
    const ev = new Map();      // 같은 오류는 한 줄로 묶고 횟수(n)만 올림
    const net = new Map();     // 서버 요청 경로별 합계
    const perf = { sent: false, x: null };
    let sends = 0, timer = 0, lt = 0, lcp = 0, fcp = 0;
    const cut = (s, n) => String(s == null ? '' : s).replace(/\s+/g, ' ').slice(0, n);
    const add = (k, m, s, x) => {
      try {
        const key = k + '|' + cut(m, 120) + '|' + cut(s, 60), hit = ev.get(key);
        if (hit) { hit.n++; return; }
        if (ev.size >= MAX_EV) return;
        ev.set(key, { k, m: cut(m, 300), s: cut(s, 160), x: x || null, n: 1 });
        if (!timer) timer = setTimeout(() => { timer = 0; flush(); }, 15000);
      } catch (e) { /* 무시 */ }
    };
    const stackHead = (er) => { try { return er && er.stack ? cut(String(er.stack).split('\n').slice(0, 4).join(' | '), 300) : ''; } catch (e) { return ''; } };
    const urlPath = (u) => { try { return new URL(u, location.href).pathname.replace(/[0-9a-f]{8}-[0-9a-f-]{27}/gi, ':id').replace(/\d{4,}/g, ':n'); } catch (e) { return cut(u, 80); } };

    /* ① 오류 */
    window.addEventListener('error', (e) => {
      try {
        const t = e.target;
        if (t && t !== window && t.tagName) { add('res', t.tagName + ' ' + urlPath(t.currentSrc || t.src || t.href || ''), '', null); return; }      // 깨진 그림·소리·스크립트 파일
        add('err', e.message || 'error', (e.filename ? String(e.filename).split('/').pop() : '') + ':' + (e.lineno || 0) + ':' + (e.colno || 0), { st: stackHead(e.error) });
      } catch (x) { /* 무시 */ }
    }, true);
    window.addEventListener('unhandledrejection', (e) => {
      try { const r = e.reason; add('rej', (r && r.message) || r || 'rejection', '', { st: stackHead(r) }); } catch (x) { /* 무시 */ }
    });

    /* ③ 서버 요청 시간 (supabase 주소만, 결과·내용은 건드리지 않음) */
    try {
      const of = window.fetch;
      if (typeof of === 'function') {
        const rec = (u, ms, st) => {
          try {
            const k = urlPath(u); let a = net.get(k);
            if (!a) { if (net.size >= 30) return; a = { n: 0, ms: 0, max: 0, slow: 0, err: 0 }; net.set(k, a); }
            a.n++; a.ms += ms; if (ms > a.max) a.max = ms; if (ms > 3000) a.slow++; if (st === 0 || st >= 500) a.err++;
          } catch (e) { /* 무시 */ }
        };
        window.fetch = function (inp) {
          let u = '';
          try { u = typeof inp === 'string' ? inp : (inp && inp.url) || String(inp || ''); } catch (e) { u = ''; }
          if (u.indexOf('supabase.co') < 0 || u.indexOf('diag_report') >= 0) return of.apply(this, arguments);
          const t0 = performance.now();
          return of.apply(this, arguments).then((r) => { rec(u, performance.now() - t0, r.status); return r; }, (er) => { rec(u, performance.now() - t0, 0); throw er; });
        };
      }
    } catch (e) { /* 무시 */ }

    /* ② 첫 화면까지 */
    try {
      if (window.PerformanceObserver) {
        try { new PerformanceObserver((l) => { for (const e of l.getEntries()) lt += e.duration; }).observe({ type: 'longtask', buffered: true }); } catch (e) { /* 일부 브라우저 없음 */ }
        try { new PerformanceObserver((l) => { const a = l.getEntries(); if (a.length) lcp = a[a.length - 1].startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch (e) { /* 일부 브라우저 없음 */ }
        try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === 'first-contentful-paint') fcp = e.startTime; }).observe({ type: 'paint', buffered: true }); } catch (e) { /* 일부 브라우저 없음 */ }
      }
    } catch (e) { /* 무시 */ }
    const collectPerf = () => {
      try {
        if (perf.x) return;
        const n = performance.getEntriesByType('navigation')[0], c = navigator.connection || {}, r = (v) => Math.round(v || 0);
        perf.x = { ttfb: n ? r(n.responseStart) : 0, dcl: n ? r(n.domContentLoadedEventEnd) : 0, load: n ? r(n.loadEventEnd) : 0, fcp: r(fcp), lcp: r(lcp), lt: r(lt), eff: c.effectiveType || '', rtt: c.rtt || 0, dl: c.downlink || 0, mem: navigator.deviceMemory || 0, sw: navigator.serviceWorker && navigator.serviceWorker.controller ? 1 : 0, bytes: n ? r(n.transferSize) : 0 };
      } catch (e) { /* 무시 */ }
    };
    window.addEventListener('load', () => setTimeout(collectPerf, 3000));

    /* 보내기 */
    function payload() {
      collectPerf();
      const list = Array.from(ev.values());
      if (perf.x && !perf.sent) list.push({ k: 'perf', m: '', s: '', x: perf.x, n: 1 });
      if (net.size) { const o = {}; net.forEach((a, k) => { o[k] = { n: a.n, avg: Math.round(a.ms / a.n), max: Math.round(a.max), slow: a.slow, err: a.err }; }); list.push({ k: 'net', m: '', s: '', x: o, n: 1 }); }
      return list;
    }
    function flush(final) {
      try {
        if (off() || !live() || sends >= MAX_SEND) return false;
        const list = payload(); if (!list.length) return false;
        const body = JSON.stringify({ did, ver: window.__APP_VER || '', scr: innerWidth + 'x' + innerHeight + '@' + (window.devicePixelRatio || 1), ua: cut(navigator.userAgent, 180), net: (navigator.connection && navigator.connection.effectiveType) || '', ev: list.slice(0, 25) });
        if (body.length > 18000) return false;
        sends++;
        if (perf.x) perf.sent = true;
        ev.clear(); net.clear();
        (window.__diagFetch || fetch.bind(window))(SB + '/rest/v1/rpc/diag_report', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + KEY }, body: JSON.stringify({ p: JSON.parse(body) }) }).catch(() => {});
        return true;
      } catch (e) { return false; }
    }
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(true); });
    window.addEventListener('pagehide', () => flush(true));
    window.__diag = { ev, net, perf, flush, did, collectPerf };
  })();
