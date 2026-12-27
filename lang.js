  /* ───────── Lang: 앱 언어 (English / 한국어) ─────────
     · 고른 언어는 이 기기에 저장 (localStorage 'lp-lang'). 처음 열면 "언어 고르기" 화면이 한 번 뜸. 고르기 전에는 English.
     · 방식: 화면 글자는 소스에 쓰인 그대로 만들어지고, 사전(Lang.add)에 있는 글자만 고른 언어로 바꿔 보여 줌 (영어로 쓴 글자 → 한국어 · 한국어로 쓴 글자 → 영어).
       공부 내용(단어·예문·읽기 본문)은 사전에 없으니 그대로 — 그래도 겹칠 수 있는 곳은 translate="no" (또는 class="nt")로 막음.
     · 언어를 바꾸면 화면을 다시 불러 처음부터 새 언어로 만듦 (바꾼 글자를 되돌리는 일이 없음).
     · 게임 창(iframe)도 같은 파일을 읽어 같은 언어로 보임 (lang.js 를 따로 불러 씀). */
  const Lang = (() => {
    const KEY = 'lp-lang';
    const BASE = (() => { try { const c = document.currentScript; return c && c.src ? new URL('.', c.src).href : ''; } catch (e) { return ''; } })();      // 게임 창은 lang.js 를 ../../ 에서 읽으므로 글꼴 주소의 기준
    const okL = (v) => (v === 'en' || v === 'ko' ? v : '');
    let cur = '';
    try { cur = okL(localStorage.getItem(KEY)); } catch (e) { cur = ''; }
    const chosen = !!cur;
    if (!cur) cur = 'en';
    const plain = { en: new Map(), ko: new Map() };      // plain[언어] = Map(원래 글자 → 그 언어 글자)
    const pats = { en: [], ko: [] };                       // 숫자·이름이 끼는 글자: { re, to, head }
    const norm = (s) => String(s).replace(/\s+/g, ' ').trim();
    const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const hasPh = (s) => /\{[*!]?\d+\}/.test(s);
    /* 자리표시 {0} {1} … 가 든 글: 앞뒤 글자는 고정하고 자리에는 글자가 들어감.
       한국어 쪽 글은 자리가 띄어쓰기 없는 한 덩어리 (이름·숫자), 영어 쪽 글은 아무 글자나. {*n} = 아무 글자나, {!n} = 한 덩어리로 못 박기 */
    function compile(from, to) {
      const fromKo = /[가-힣]/.test(from), parts = from.split(/(\{[*!]?\d+\})/), idx = [];
      const src = parts.map((p) => {
        const m = /^\{([*!]?)(\d+)\}$/.exec(p);
        if (m) { idx.push(+m[2]); const loose = m[1] === '*' || (m[1] === '' && !fromKo); return loose ? '(.+?)' : '(\\S+?)'; }
        return esc(p).replace(/ /g, '\\s+');
      }).join('');
      return { re: new RegExp('^' + src + '$'), idx, to: to.replace(/\{[*!]?(\d+)\}/g, '{$1}') };
    }
    /* 대조표 쓰는 법: [영어, 한국어] → 영어를 한국어로만 / [한국어, 영어] → 한국어를 영어로만 / [영어, 한국어, 'both'] → 양쪽 다.
       (한국어 단어가 공부 내용으로 나올 수 있어서, 한국어를 영어로 바꾸는 건 한국어가 앞에 적힌 줄만) */
    function add(pairs, opt) {
      const front = !!(opt && opt.front), fk = [], fe = [];      // front: 이미 있는 비슷한 모양보다 먼저 맞춰 보게 맨 앞에 둠
      for (const pr of pairs) {
        if (!pr || pr.length < 2) continue;
        let a = norm(pr[0]), b = norm(pr[1]); if (!a || !b || (a === b && !hasPh(a))) continue;      // 같은 글이어도 자리표시가 있으면 안쪽만 번역하는 용도로 둠 (예: 'Lv.{0} {1}')
        const edge = (x) => x.replace(/^␣/, ' ').replace(/␣$/, ' ');      // 값 앞뒤의 ␣ 는 띄어쓰기 한 칸 (한국어 조사 조각을 영어로 바꿀 때)
        const both = pr[2] === 'both', koFirst = /[가-힣]/.test(a) && !/[가-힣]/.test(b);
        const en = koFirst ? edge(b) : a, ko = koFirst ? a : edge(b);
        const toKo = both || !koFirst, toEn = both || koFirst;
        if (hasPh(en) || hasPh(ko)) { if (toKo) (front ? fk : pats.ko).push(compile(en, ko)); if (toEn) (front ? fe : pats.en).push(compile(ko, en)); }
        else { if (toKo && !plain.ko.has(en)) plain.ko.set(en, ko); if (toEn && !plain.en.has(ko)) plain.en.set(ko, en); }
      }
      if (fk.length) pats.ko.unshift(...fk); if (fe.length) pats.en.unshift(...fe);
    }
    /* "English text · 한국어 글" 처럼 두 나라 말을 한 줄에 같이 쓴 글은 고른 언어 쪽만 */
    function bi(k) {
      const m = /^(.*?) · (.*)$/.exec(k); if (!m) return null;
      const a = m[1], b = m[2], ha = /[가-힣]/.test(a), hb = /[가-힣]/.test(b), la = /[A-Za-z]{2}/.test(a), lb = /[A-Za-z]{2}/.test(b);
      if (ha && !la && lb && !hb) return cur === 'ko' ? a : b;
      if (hb && !lb && la && !ha) return cur === 'ko' ? b : a;
      return null;
    }
    /* 숫자와 단위("3 pts", "5 coins", "2 turns")는 줄이 사이에서 끊기지 않게 붙임 */
    const glue = (r) => (cur === 'en' ? r.replace(/(\d) (pts?|cards?|turns?|sec|coins?|stars?|XP|days?|words?|players?|units?)\b/g, '$1\u00A0$2') : r);
    /* 한 조각 번역 (없으면 그대로): 정확히 같은 글 → 자리표시 글 → 여러 문장이면 문장마다 (전부 번역될 때만) */
    function t1(x, d) {
      d = d || 0;
      const hit = plain[cur].get(x); if (hit !== undefined) return hit;
      const list = pats[cur];
      for (let i = 0; i < list.length; i++) {
        const p = list[i], m = p.re.exec(x);
        if (m) return p.to.replace(/\{(\d+)\}/g, (_, n) => { const j = p.idx.indexOf(+n); return j >= 0 ? (d < 3 ? t1(m[j + 1], d + 1) : m[j + 1]) : ''; });
      }
      if (d < 3 && x.length > 12) {
        const sn = x.match(/[^.!?。]+[.!?。]+(?:\s|$)|[^.!?。]+$/g);
        if (sn && sn.length > 1) {
          const out = []; let ok = true;
          for (const q of sn) {
            const k = q.trim(); let r = k ? t1(k, d + 1) : k;
            if (k && r === k && /[?!]\.$/.test(k)) { const r3 = t1(k.slice(0, -1), d + 1); if (r3 !== k.slice(0, -1)) r = r3 + '.'; }
            if (k && r === k) { const m2 = /^(.*?)([.!?。]+)$/.exec(k); if (m2) { const r2 = t1(m2[1], d + 1); if (r2 !== m2[1]) r = r2 + (cur === 'ko' && m2[2] === '。' ? '.' : m2[2]); } }
            if (k && r === k) { ok = false; break; }
            out.push(r);
          }
          if (ok) return out.join(' ');
        }
      }
      return x;
    }
    /* 한국어 조사 자동 고르기: 이름 뒤의 "을(를)" "이(가)" "은(는)" "와(과)" "으로(로)" 를 받침에 맞게 하나로 */
    const JOSA = /([가-힣A-Za-z0-9])(을\(를\)|를\(을\)|이\(가\)|가\(이\)|은\(는\)|는\(은\)|와\(과\)|과\(와\)|으로\(로\)|로\(으로\))/g;
    const NUMB = { 0: 1, 1: 1, 2: 0, 3: 1, 4: 0, 5: 0, 6: 1, 7: 1, 8: 1, 9: 0 };      // 영·일·이·삼·사·오·육·칠·팔·구 의 받침
    function batchim(ch) {
      const c = ch.charCodeAt(0);
      if (c >= 0xAC00 && c <= 0xD7A3) { const j = (c - 0xAC00) % 28; return j === 0 ? 0 : (j === 8 ? 2 : 1); }      // 2 = ㄹ 받침
      if (/[0-9]/.test(ch)) { const b = NUMB[ch]; return b ? ([ '1', '7', '8' ].indexOf(ch) >= 0 ? 2 : 1) : 0; }
      return /[lLmMnN]/.test(ch) ? (/[lL]/.test(ch) ? 2 : 1) : 0;      // 영문 이름: l·m·n 으로 끝나면 받침 있는 소리
    }
    function josa(x) {
      if (typeof x !== 'string' || x.indexOf('(') < 0) return x;
      return x.replace(JOSA, (m, ch, j) => {
        const b = batchim(ch);
        switch (j) {
          case '을(를)': case '를(을)': return ch + (b ? '을' : '를');
          case '이(가)': case '가(이)': return ch + (b ? '이' : '가');
          case '은(는)': case '는(은)': return ch + (b ? '은' : '는');
          case '와(과)': case '과(와)': return ch + (b ? '과' : '와');
          default: return ch + (b === 1 ? '으로' : '로');
        }
      });
    }
    /* 글자 하나를 지금 언어로 — 사전에 없으면 그대로 */
    function t(s) {
      if (typeof s !== 'string' || s.length < 1 || s.length > 240) return s;
      const k = norm(s); if (!k) return s;
      const two = bi(k); if (two !== null) { const a = s.match(/^\s*/)[0], z = s.match(/\s*$/)[0]; return a + two + z; }
      if (k.indexOf(' · ') > 0) {                 // "Hangul · Say the Word" 처럼 · 로 이은 글은 조각마다 따로
        const ps = k.split(' · '); let any = false;
        const exact = plain[cur].get(k);
        if (exact !== undefined) { const a = s.match(/^\s*/)[0], z = s.match(/\s*$/)[0]; return a + exact + z; }
        const out = ps.map((x) => { const r = t1(x); if (r !== x) any = true; return r; });
        if (any) { const a = s.match(/^\s*/)[0], z = s.match(/\s*$/)[0]; return a + out.join(' · ') + z; }
        const whole = t1(k); if (whole !== k) { const a = s.match(/^\s*/)[0], z = s.match(/\s*$/)[0]; return a + whole + z; }
        return s;
      }
      let r = t1(k); if (cur === 'ko') r = josa(r);
      if (r === k) return s;
      const a = s.match(/^\s*/)[0], z = s.match(/\s*$/)[0]; return a + glue(r) + z;
    }
    const pick = (o) => (o && (o[cur] !== undefined ? o[cur] : o.en));      // Lang.pick({ en: 'Back', ko: '뒤로' })
    /* 게임 시작 화면 제목 (링고카드·오목·윷놀이·고스톱·한글 우박): '승리·패배' 그림(yut/game/assets/victory.webp)과 같은 모양 — 테두리 없이 통통한 단색, 앞은 산호색 · 뒤는 주황, 글자마다 연한 빛 점. 모양은 css()의 .ask-title
       SHINE = 빛이 획 안에 온전히 들어가는 자리 (가로·세로 1/100em, 기울기). 글꼴(LPFat)에서 재서 적은 값이라, 제목에 새 글자를 쓰면 글꼴과 여기에 같이 더함 (없으면 빛만 빠짐) */
    const SHINE = { 'L': '11 41 -75', 'i': '11 61 -75', 'n': '11 62 -75', 'g': '16 58 -32', 'o': '18 57 -32', 'C': '24 37 -32', 'a': '20 55 -20', 'r': '11 62 -75', 'd': '44 37 -75', 'O': '22 37 -32', 'm': '10 62 -75', 'k': '11 37 -75', 'Y': '14 42 -90', 'u': '11 62 -75', 't': '20 45 -60', '-': '21 60 -8', 'G': '23 36 -32', 'S': '18 37 -32', 'p': '12 62 -75', 'H': '11 41 -75', 'l': '10 37 -75', '링': '20 28 -8', '고': '24 34 -20', '카': '15 35 -20', '드': '24 34 -20', '오': '29 34 -20', '목': '27 26 -8', '윷': '33 25 -8', '놀': '20 35 -90', '이': '21 35 -20', '스': '41 37 -32', '톱': '25 26 0', '한': '19 32 -32', '글': '25 26 -8', '우': '29 29 -8', '박': '19 39 0' };
    const title = (s) => {
      const w = t(s), cap = w.slice(1).search(/[A-Z]| /), cut = cap >= 0 ? cap + 1 : w.length >> 1;      // 색이 바뀌는 곳: 둘째 낱말부터 (Lingo|Card · 한글|우박), 한 낱말이면 가운데
      const one = (c, n) => { const p = (SHINE[c] || '').split(' '); return `<i class="${n < cut ? '' : 'b'}${p[1] ? ' s' : ''}"${p[1] ? ` style="--x:${p[0]};--t:${p[1]};--a:${p[2]}"` : ''}>${c === ' ' ? '&nbsp;' : c}</i>`; };
      return `<h1 class="ask-title" aria-label="${w}"><span class="nt" translate="no" aria-hidden="true">${[...w].map(one).join('')}</span></h1>`;
    };

    /* ── 화면 글자 바꾸기 ── */
    const ATTRS = ['placeholder', 'title', 'aria-label', 'alt', 'data-tag'];
    const NOSCAN = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, CODE: 1, PRE: 1, NOSCRIPT: 1, TITLE: 1, SVG: 1, svg: 1 };
    let skipSel = '[translate="no"],.nt,[data-nt],.ch-msgs,.en-body,.hk-tt,.hb-big,.ql-ic,.ko-hub .hub-card .tx b';      // 채팅 글 · 영어 읽기 본문 · 한글 연습 제목은 공부/대화 내용이라 번역하지 않음
    const skip = (sel) => { skipSel += ',' + sel; };                      // 번역하면 안 되는 곳(공부 내용·친구 글 등)을 CSS 선택자로 더함
    const blocked = (el) => { try { return !!(el && el.closest && el.closest(skipSel)); } catch (e) { return false; } };
    function fixText(n) {
      const v = n.nodeValue; if (!v) return;
      const p = n.parentNode; if (!p || p.nodeType !== 1 || NOSCAN[p.nodeName] || blocked(p)) return;
      const r = t(v); if (r !== v) n.nodeValue = r;
    }
    function fixAttrs(el) {
      if (!el || el.nodeType !== 1 || blocked(el)) return;
      for (let i = 0; i < ATTRS.length; i++) { const v = el.getAttribute(ATTRS[i]); if (v) { const r = t(v); if (r !== v) el.setAttribute(ATTRS[i], r); } }
      if (el.nodeName === 'INPUT' && (el.type === 'button' || el.type === 'submit') && el.value) { const r = t(el.value); if (r !== el.value) el.value = r; }
    }
    function walk(root) {
      if (!root) return;
      if (root.nodeType === 3) { fixText(root); return; }
      if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
      if (root.nodeType === 1) { if (NOSCAN[root.nodeName] || blocked(root)) return; fixAttrs(root); }
      const w = document.createTreeWalker(root, 1 | 4, { acceptNode: (n) => (n.nodeType === 1 && (NOSCAN[n.nodeName] || n.matches(skipSel)) ? 2 : 1) });
      let n = w.nextNode();
      while (n) { if (n.nodeType === 3) fixText(n); else fixAttrs(n); n = w.nextNode(); }
    }
    let mo = null;
    function watch() {
      if (mo || !document.documentElement) return;
      mo = new MutationObserver((recs) => {
        for (let i = 0; i < recs.length; i++) {
          const r = recs[i];
          if (r.type === 'characterData') fixText(r.target);
          else if (r.type === 'attributes') fixAttrs(r.target);
          else for (let j = 0; j < r.addedNodes.length; j++) walk(r.addedNodes[j]);
        }
      });
      mo.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    }
    /* 브라우저 기본 대화상자 (alert · confirm · prompt)도 같은 사전으로 */
    try {
      ['alert', 'confirm', 'prompt'].forEach((k) => { const f = window[k]; if (typeof f === 'function') window[k] = function (m, d) { return f.call(window, typeof m === 'string' ? t(m) : m, d); }; });
    } catch (e) { /* 무시 */ }

    /* 줄바꿈 — 한국어는 낱말 중간에서 끊지 않고(keep-all), 영어는 긴 낱말만 끊음. 짧은 제목·단추는 양쪽 줄 길이를 비슷하게 */
    function css() {
      if (document.getElementById('lang-css')) return;
      const s = document.createElement('style'); s.id = 'lang-css';
      s.textContent = `html[data-lang="ko"] body,html[data-lang="ko"] button,html[data-lang="ko"] input{word-break:keep-all;line-break:strict;overflow-wrap:break-word}
html[data-lang="en"] body{overflow-wrap:break-word}
h1,h2,h3,h4,button,.btn,label{text-wrap:balance}
.lg-pick{position:fixed;inset:0;z-index:100000;display:grid;place-items:center;background:#FBF8F0;padding:max(20px,env(safe-area-inset-top)) 20px max(20px,env(safe-area-inset-bottom));font-family:var(--font-ui,system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans KR","Apple SD Gothic Neo",sans-serif)}
.lg-pick>div{width:min(100%,340px);display:grid;gap:14px;justify-items:center}
.lg-pick h2{margin:0 0 6px;display:grid;gap:4px;text-align:center;font-weight:900;font-size:22px;line-height:1.25;color:#3d3b34;letter-spacing:-.02em}
.lg-pick h2 small{font-weight:800;font-size:17px;line-height:1.25;color:#8b8575}
.lg-pick button{width:100%;min-height:68px;border:0;border-radius:22px;background:#fff;color:#3d3b34;font-family:inherit;font-weight:900;font-size:24px;line-height:1;letter-spacing:-.01em;box-shadow:0 6px 18px #5b4a2a1f;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:transform .12s,background .15s,color .15s}
.lg-pick button:active{transform:scale(.97);background:#2FC09A;color:#fff}
.lg-seg{display:inline-grid;grid-auto-flow:column;gap:4px;padding:3px;border-radius:14px;background:#EEF1F3}
.lg-seg button{min-width:76px;min-height:34px;padding:0 12px;border:0;border-radius:11px;background:transparent;color:#6c7480;font-family:inherit;font-weight:900;font-size:14px;line-height:1;cursor:pointer;transition:background .15s,color .15s,box-shadow .15s}
.lg-seg button[aria-checked="true"]{background:#fff;color:#2b2f33;box-shadow:0 1px 4px #0002}
@font-face{font-family:"LPFat";src:url(${BASE}fonts/lp-fat.woff2) format("woff2");font-display:block}
.ask-title{position:relative;width:max-content;margin:0 auto;font:400 clamp(50px,16.4vw,82px)/1.12 "LPFat","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif;font-synthesis:none;letter-spacing:0;white-space:nowrap;color:#ff625b}
.ask-title::before,.ask-title::after{content:"";position:absolute;width:20px;height:20px;background:#fad80c;clip-path:path("M10 0Q11 9 20 10Q11 11 10 20Q9 11 0 10Q9 9 10 0Z")}
.ask-title::before{left:-23px;top:32%}
.ask-title::after{right:-23px;top:58%}
.ask-title span{display:block;font-size:inherit}
.ask-title i{position:relative;display:inline-block;margin:0 .006em;font-style:normal;transform:translateY(var(--y,0)) rotate(var(--r,0))}
html[data-lang="ko"] .ask-title i{margin:0 -.016em}
.ask-title i.b{color:#f99b22}
.ask-title i.s::after{content:"";position:absolute;left:calc(var(--x)*.01em);top:calc(var(--t)*.01em);width:.25em;height:.085em;margin:-.0425em 0 0 -.125em;transform:rotate(calc(var(--a)*1deg));background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 50 17'%3E%3Cg fill='none' stroke='%23fff' stroke-opacity='.45' stroke-linecap='round'%3E%3Cpath stroke-width='13' d='M7 9Q17 5 28 8'/%3E%3Cpath stroke-width='9' d='M45 9h.01'/%3E%3C/g%3E%3C/svg%3E") center/100% 100% no-repeat}
.ask-title i:nth-child(4n+1){--r:-3deg;--y:.01em}
.ask-title i:nth-child(4n+2){--r:2deg;--y:-.02em}
.ask-title i:nth-child(4n+3){--r:-2deg;--y:.02em}
.ask-title i:nth-child(4n){--r:3deg;--y:-.01em}`;
      (document.head || document.documentElement).appendChild(s);
    }
    function mark() { try { document.documentElement.setAttribute('data-lang', cur); document.documentElement.lang = cur; } catch (e) { /* 무시 */ } }

    function set(l, noReload) {
      const v = okL(l); if (!v) return;
      try { localStorage.setItem(KEY, v); } catch (e) { /* 무시 */ }
      if (noReload) { cur = v; mark(); return; }
      setTimeout(() => { try { location.reload(); } catch (e) { /* 무시 */ } }, 60);      // 저장(pagehide)이 끝난 뒤 새 언어로 처음부터
    }
    /* 처음 열 때 "언어 고르기" — 두 나라 말로 같이 적고, 고르면 바로 */
    function ask() {
      if (document.querySelector('.lg-pick')) return;
      const o = document.createElement('div'); o.className = 'lg-pick nt'; o.setAttribute('translate', 'no'); o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Language');
      o.innerHTML = '<div><h2><span>Choose your language</span><small>언어를 선택하세요</small></h2><button type="button" data-l="en">English</button><button type="button" data-l="ko">한국어</button></div>';
      o.addEventListener('click', (e) => {
        const b = e.target.closest && e.target.closest('button[data-l]'); if (!b) return;
        const l = b.dataset.l; try { Sound && Sound.tap && Sound.tap(); } catch (x) { /* 무시 */ }
        if (l === cur) { try { localStorage.setItem(KEY, l); } catch (x) { /* 무시 */ } o.remove(); try { document.dispatchEvent(new CustomEvent('lang-chosen', { detail: l })); } catch (x) { /* 무시 */ } return; }
        o.style.opacity = '0'; o.style.transition = 'opacity .12s'; set(l);
      });
      document.body.appendChild(o);
    }
    /* 점검용: 지금 화면에서 사전에 없는 글자 (한국어 설정이면 영어 글자, 영어 설정이면 한국어 글자) */
    function leftovers(root) {
      const bad = cur === 'ko' ? /[A-Za-z]{3,}/ : /[가-힣]/, out = [], seen = new Set();
      const w = document.createTreeWalker(root || document.body, 1 | 4, { acceptNode: (n) => (n.nodeType === 1 && (NOSCAN[n.nodeName] || blocked(n)) ? 2 : 1) });
      let n = w.nextNode();
      while (n) {
        let s = '';
        if (n.nodeType === 3) s = n.nodeValue; else for (const a of ATTRS) { const v = n.getAttribute && n.getAttribute(a); if (v) { const k = norm(v); if (bad.test(k) && !seen.has(k)) { seen.add(k); out.push(k); } } }
        s = norm(s);
        if (s && bad.test(s) && !seen.has(s)) { const p = n.nodeType === 3 ? n.parentNode : null; if (!p || (p.offsetWidth || p.offsetHeight || p.getClientRects().length)) { seen.add(s); out.push(s); } }
        n = w.nextNode();
      }
      return out;
    }
    function boot() {
      mark(); css(); watch();
      const top = (() => { try { return window.top === window; } catch (e) { return false; } })();      // 게임 창(iframe)에서는 고르기를 띄우지 않음
      const go = () => { walk(document.body); if (!chosen && top && !window.__langNoAsk) ask(); };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go, { once: true }); else go();      // 대조표(lang_dict_*)가 다 불러진 뒤에 처음 훑어야 정적 글자(단추 이름 등)도 바뀜
    }
    const api = { skip, get: () => cur, is: (l) => cur === l, get chosen() { return chosen; }, set, ask, t, title, pick, add, walk, leftovers, css, mark, boot, KEY };
    try { window.Lang = api; } catch (e) { /* 무시 */ }
    if (typeof document !== 'undefined') boot();
    return api;
  })();

  /* 대조표 1 — 홈 · 펫 방 · 상점 · 설정 · 퀘스트 (영어 | 한국어). 같은 줄의 두 글은 서로 바뀌어 보임. {0} {1} … 은 숫자·이름 자리 */
  Lang.add([
    /* 공통 단추·낱말 */
    ['Close', '닫기'], ['Cancel', '취소'], ['Next', '다음'], ['Back', '뒤로'], ['Start', '시작'], ['Done', '완료'], ['More', '더 보기'], ['Skip', '건너뛰기'], ['OK', '확인'], ['Later', '나중에'], ['Not yet', '아직'],
    ['Save', '저장'], ['Confirm', '확인'], ['Reset', '초기화'], ['Redeem', '받기'], ['Apply', '적용'], ['Move', '이동'], ['Store', '보관'], ['Got it', '알겠어요'], ['Try again', '다시 하기'], ['Please try again.', '다시 시도해 주세요.'],
    ['Settings', '설정'], ['Study', '공부'], ['Menu', '메뉴'], ['Loading...', '불러오는 중…'], ['Loading…', '불러오는 중…'], ['Version', '버전'], ['Level', '레벨'], ['Date', '날짜'], ['Today', '오늘'], ['Review', '복습'], ['Units', '단원'], ['All units', '전체 단원'],
    ['Album', '앨범'], ['Wallpaper', '벽지'], ['Floor', '바닥'], ['Basic', '기본'], ['Style', '스타일'], ['Tip', '팁'], ['Tip:', '팁:'], ['Good', '좋음'], ['Critical', '위험'], ['Premium', '프리미엄'], ['Mid', '보통'], ['Owned', '보유'], ['Equipped', '적용 중'], ['Wearing', '착용 중'],
    ['Bought', '구매함'], ['Changed', '바뀜'], ['Needs care', '돌봄 필요'], ['Revive', '살리기'], ['Adopt', '입양'], ['Walk', '산책'], ['Picnic', '피크닉'], ['Farm', '농장'], ['Storage', '보관함'], ['Care', '돌봄'], ['Wear', '꾸미기'], ['Decor', '꾸미기'], ['Furniture', '가구'],
    ['Cleanliness', '청결'], ['Active time', '활동 시간'], ['Food', '먹이'], ['Water', '물'], ['Toys', '장난감'], ['Toy', '장난감'], ['Pet', '펫'], ['My Pet', '내 펫'], ['My Page', '내 페이지'], ['Animal', '동물'],
    /* 방 꾸미기 · 상점 */
    ['Modern City', '모던 시티'], ['Gothic', '고딕'], ['Baroque', '바로크'], ['Hanok Palace', '한옥 궁궐'], ['Classic Royal', '클래식 로열'], ['Princess', '프린세스'], ['Space', '우주'], ['Brick Pop', '브릭 팝'], ['Cozy Cabin', '통나무집'], ['Pure White', '퓨어 화이트'],
    ['Jungle Haven', '정글 헤이븐'], ['Old Room', '낡은 방'], ['Cozy Oak', '오크'], ['Ribbon Palace', '리본 궁전'], ['Lavender Dream', '라벤더 드림'], ['Forest Cottage', '머쉬룸'], ['Moon Station', '달 기지'],
    ['Scrub', '문지르기'], ['Rinse', '헹구기'], ['Dry', '말리기'], ['Bathroom', '욕실'], ['Pet Shop', '펫 샵'], ['PET SHOP', '펫 샵'], ['Pet Food', '펫 사료'], ['Collar', '목걸이'], ['Pet Bed', '펫 침대'], ['Pet Shampoo', '펫 샴푸'], ['Shampoo', '샴푸'], ['Cat Bed', '고양이 침대'], ['Dog Bed', '강아지 침대'], ['Hamster Bed', '햄스터 침대'], ['Bunny Bed', '토끼 침대'], ['Chew Toy', '씹는 장난감'],
    ['Doors', '문'], ['Wallpapers', '벽지'], ['Floors', '바닥'], ['Wallpaper · Floor', '벽지 · 바닥'], ['Revival Bible', '부활의 성경'], ['Daily Photocard', '오늘의 포토카드'], ['Not enough coins.', '코인이 부족해요.'], ['Buy {2} for {3} coins', '{2} {3}코인에 사기'], ['Buy · {0}', '구매 · {0}'],
    ['You already have this.', '이미 가지고 있어요.'], ['No coins left. Practice to earn more.', '코인이 없어요. 연습하고 더 모아요.'], ['You have {0}', '{0} 보유'], ['Revive for {0} coins', '{0}코인으로 살리기'], ['Earn coins', '코인 벌기'], ['Take off', '벗기'], ['Put on', '입히기'],
    ['Wear is for puppies for now. More friends are coming soon!', '꾸미기는 아직 강아지만 가능해요. 다른 친구들도 곧 만나요!'], ['Try on {0}', '{0} 입어 보기'], ['Took off the {0}.', '{0} 벗었어요.'], ['See my room', '내 방 보기'], ['Need {0} more coins.', '{0}코인이 더 필요해요.'], ['Preview {3}', '{3} 미리 보기'],
    ['That spot does not fit this item.', '이 자리에는 놓을 수 없어요.'], ['In Room', '방에 있음'], ['No items yet.', '아직 아이템이 없어요.'], ['Edit shelves', '선반 편집'], ['Adopt a pet first. Then its own shop opens here.', '먼저 펫을 입양하세요. 그러면 펫 전용 상점이 열려요.'],
    ['No {0} furniture for your {1} yet.', '{1}에게 맞는 {0} 가구가 아직 없어요.'], ['No {0} wallpaper or floor yet.', '{0} 벽지나 바닥이 아직 없어요.'], ['No {0} {1} yet.', '{0} {1}이(가) 아직 없어요.'], ['Where should the {0} go?', '{0}을(를) 어디에 둘까요?'], ['Choose a spot', '자리 고르기'],
    /* 처음 시작 · 입양 */
    ['Welcome to LingoPet!', '링고펫에 오신 걸 환영해요!'], ["Let's start", '시작하기'], ['What should we call you?', '이름이 뭐예요?'], ['Choose your pet', '펫 고르기'], ['Choose a breed', '품종 고르기'], ['Choose this pet', '이 펫 고르기'], ['Pick a pet', '펫 고르기'],
    ['Tap an animal first.', '먼저 동물을 눌러 주세요.'], ['Tap a breed first.', '먼저 품종을 눌러 주세요.'], ['Please type a name first.', '먼저 이름을 적어 주세요.'], ['Please use letters for the name.', '이름은 글자로 적어 주세요.'], ['Name your {3}', '{3} 이름 짓기'], ['Korean or English names are both OK.', '한국어 이름도 영어 이름도 좋아요.'],
    ['Meet {3}', '{3} 만나기'], ['Loading your pet…', '펫을 불러오는 중…'], ['Adopt a pet', '펫 입양'], ['Tap the pet shop to choose your first pet.', '펫 샵을 눌러 첫 펫을 골라요.'], ['Pet Shop: adopt a pet', '펫 샵: 펫 입양하기'],
    /* 홈 안내 */
    ["Your pet's mood", '펫의 기분'], ['Graduates study in Seoul', '졸업하면 서울에서 공부해요'], ['Village: buy & move houses', '마을: 집 사고 이사하기'], ['Study streak & stats', '연속 공부 · 통계'], ['Your coins', '내 코인'], ['Settings & music', '설정 · 음악'], ['Clean: bath + room', '청결: 목욕 + 방 청소'],
    ['Love: play & rub', '사랑: 놀기 · 쓰다듬기'], ['XP: grow up & graduate', '경험치: 자라서 졸업하기'], ['Leaderboard & friends', '순위 · 친구'], ['Potato farm: plant & dig', '감자 농장: 심기 · 캐기'], ['Dug potatoes? Sell them here! Food, toys & furniture too', '캔 감자는 여기서 팔아요! 먹이 · 장난감 · 가구도 있어요'],
    ['Photocards: 1 a day', '포토카드: 하루 1장'], ['Study to earn coins', '공부하고 코인 모으기'], ['Walks & picnics', '산책 · 피크닉'], ['Bathroom: wash your pet', '욕실: 펫 씻기기'], ['Rub your pet ♥', '펫 쓰다듬기 ♥'], ['Feed', '밥 주기'], ['Give water', '물 주기'], ['Clean the room', '방 청소'], ['Toys ♥', '장난감 ♥'],
    ['Go to study home', '공부 홈으로'], ['Study home', '공부 홈'], ['Coins: {0}', '코인: {0}'], ['My Pet: {0}', '내 펫: {0}'], ['Streak and statistics', '연속 기록과 통계'], ['Streak: {0} days. Statistics', '{0}일 연속. 통계'], ['Streak: {0} day. Statistics', '{0}일 연속. 통계'],
    ['Work for', '일하러 가기'], ['Work for {1}', '{1} 일하러 가기'], ["Let's go work for {1}!", '{1}을(를) 위해 일하러 가요!'], ['Work for {0}', '{0} 일하러 가기'], ['Open your gift!', '선물을 열어 보세요!'], ['Open gift', '선물 열기'], ['Graduation gift! New photocard', '졸업 선물! 새 포토카드'],
    ['Listen to the whole text', '전체 듣기'], ['Warm-up: read this first', '준비: 먼저 읽어 보세요'], ['Tap a sentence to hear it', '문장을 누르면 들려요'], ['Translation', '번역'], ['Shadowing: listen & say it aloud', '쉐도잉: 듣고 소리 내어 따라 하기'],
    ['Sleeping', '자는 중'], ['Active time {0}', '활동 시간 {0}'], ['Sleeping until', '일어나는 시간'], ['Sleeping until {1}', '{1}까지 자는 중'], ['Sleeping until {0}', '{0}까지 자는 중'], ['Tip: hold furniture for 1 second to move it.', '팁: 가구를 1초 동안 누르면 옮길 수 있어요.'],
    ['Clean up the poop', '똥 치우기'], ['Clean up the pee', '쉬 치우기'], ['Done moving furniture', '가구 옮기기 끝'], ['Move furniture', '가구 옮기기'], ['Drag furniture to a new spot. Tap', '가구를 끌어서 새 자리에 놓아요. 누르세요'],
    ['{0} is so happy! Affection is already full.', '{0}, 정말 행복해요! 애정이 이미 가득해요.'], ['Food is already full.', '먹이가 이미 가득해요.'], ['Water is already full.', '물이 이미 가득해요.'], ['No item was used.', '사용한 아이템이 없어요.'], ['You can {0} again at {1} (every 6 hours).', '{1}에 다시 {0} 수 있어요 (6시간마다).'],
    ['Feeding player is unavailable', '밥 주기 화면을 열 수 없어요'], ['The hamster care artwork is still loading. Please try again.', '햄스터 돌봄 그림을 아직 불러오는 중이에요. 다시 시도해 주세요.'], ['A water bottle is needed.', '물병이 필요해요.'], ['A food bowl is needed.', '밥그릇이 필요해요.'],
    ['The hamster furniture is still loading. Please try again.', '햄스터 가구를 아직 불러오는 중이에요. 다시 시도해 주세요.'], ['Move the bowl or bottle a little so your hamster can reach it.', '햄스터가 닿을 수 있게 그릇이나 물병을 조금 옮겨 주세요.'], ['The care animation could not finish. Please try again.', '돌봄 동작을 끝내지 못했어요. 다시 시도해 주세요.'],
    ['The hamster care artwork could not load. Please try again.', '햄스터 돌봄 그림을 불러오지 못했어요. 다시 시도해 주세요.'], ['Get free bowls', '무료 그릇 받기'], ['Move the bowl a little so your pet can stand beside it.', '펫이 옆에 설 수 있게 그릇을 조금 옮겨 주세요.'], ['Move the furniture or bowl a little so your pet can reach it.', '펫이 닿을 수 있도록 가구나 그릇을 조금 옮겨 주세요.'], ['Move the furniture a little so your hamster can reach the sand bath.', '햄스터가 모래 욕조에 갈 수 있도록 가구를 조금 옮겨 주세요.'], ['Move furniture to make space for the tunnel.', '터널을 놓을 공간이 생기도록 가구를 옮겨 주세요.'], ['The food and drink poses could not load. Please try again.', '먹고 마시는 동작을 불러오지 못했어요. 다시 시도해 주세요.'],
    ['Clean Room', '방 청소'], ['Your room still needs cleaning.', '방을 더 청소해야 해요.'], ['Bath steps', '목욕 순서'], ['Cancel bath', '목욕 취소'], ['The room is already clean.', '방이 이미 깨끗해요.'], ["That's the cleaning limit for now (+35 every 6 hours). More at {0}.", '지금은 청소를 더 할 수 없어요 (6시간마다 +35). {0}에 다시 할 수 있어요.'],
    ['Room {0} · Drag the vacuum over the dust.', '방 {0} · 청소기를 끌어 먼지를 빨아들이세요.'], ['All clean! Tap Done.', '다 깨끗해졌어요! 완료를 누르세요.'], ['Cleaning steps', '청소 순서'], ['Cancel cleaning', '청소 취소'], ['Cleaning canceled. The room is back the way it was.', '청소를 취소했어요. 방이 원래대로 돌아왔어요.'], ['Cleaning canceled.', '청소를 취소했어요.'],
    ['No toys yet.', '아직 장난감이 없어요.'], ['Drag a toy into the room.', '장난감을 던져 주세요.'], ['Drag it up into the room.', '위쪽 방으로 끌어다 놓으세요.'], ['Pet me again tomorrow.', '내일 또 쓰다듬어 주세요.'], ['Your pet has passed away.', '펫이 세상을 떠났어요.'], ['Revive your pet with a Revival Bible.', '부활의 성경으로 펫을 살려요.'],
    ['Answer {1} review questions to find {2}.', '복습 문제 {1}개를 풀어 {2}을(를) 찾아요.'], ['Find {0}', '{0} 찾기'], ['Find {2}', '{2} 찾기'], ['You found {2}!', '{2}을(를) 찾았어요!'], ['Find my pet', '내 펫 찾기'], ['Pick up', '줍기'], ['Buy a bag ·', '봉투 사기 ·'], ['Pick up my poop on walks: +20 coins!', '산책할 때 내 똥을 주우면 +20코인!'],
    ['Leave me alone for 2 days and I’ll die… ㅠㅠ', '2일 동안 혼자 두면 나 죽어요… ㅠㅠ'], ['Visit every day for a photo card!', '매일 오면 포토카드를 줘요!'], ['Finish quests to earn XP!', '퀘스트를 끝내면 경험치를 받아요!'], ['Visit at 9am, noon, 6pm, 9pm or midnight for 30 coins!', '오전 9시, 낮 12시, 오후 6시, 9시, 자정에 오면 30코인!'],
    ['Visit friends’ rooms from the Leaderboard!', '순위표에서 친구 방을 놀러 가요!'], ['Food, Water, Cleanliness and Affection go down 12.5 points every hour.', '먹이 · 물 · 청결 · 애정이 한 시간마다 12.5점씩 줄어요.'], ['Feeding, water and cleaning fill the gauge to 100.', '밥 · 물 · 청소로 게이지를 100까지 채워요.'],
    ['Go outside', '밖으로 나가기'], ['Visit bonus: 30 coins. Tap to collect.', '방문 보너스: 30코인. 눌러서 받으세요.'], ['Drag over your pet', '펫 위로 끌어 놓으세요'], ['Your pet is already back.', '펫이 이미 돌아왔어요.'], ['Your pet is back!', '펫이 돌아왔어요!'],
    ['3-day streak complete!', '3일 연속 완료!'], ['3-day streak complete! +100 coins', '3일 연속 완료! +100코인'], ["Let's go!", '가자!'], ['Let’s go!', '가자!'], ['You can do it!', '할 수 있어요!'], ['Go for it!', '도전!'], ['Day {0}', '{0}일째'], ['Day {1}', '{1}일째'], ['DAY', '일째'], ['Day {0}. {1}', '{0}일째. {1}'], ['Go home', '집으로'],
    ['Hi!', '안녕!'], ['Test coins', '테스트 코인'], ['Potato sales', '감자 판매'], ['Farm shop', '농장 상점'], ['Daily study', '매일 공부'],
    ['This account cannot save here, so you are in Guest demo on this device.', '이 계정은 여기에 저장할 수 없어서 이 기기에서 체험(게스트) 모드로 열렸어요.'], ['Your account could not be reached, so this is a Guest demo on this device for now.', '계정에 연결할 수 없어서 지금은 이 기기에서 체험(게스트) 모드예요.'], ['Guest demo: progress is saved only in this browser on this device.', '체험(게스트) 모드: 진행은 이 기기의 이 브라우저에만 저장돼요.'],
    /* 학습 이름 (언어 · 활동) — '·'로 이은 글은 조각마다 번역됨 */
    ['Korean', '한국어'], ['Chinese', '중국어'], ['Japanese', '일본어'], ['English', '영어'], ['Hangul', '한글'], ['SNU Korean+', '서울대 한국어+'],
    ['Conjugation', '활용'], ['Four tones', '4성'], ['Vowels', '모음'], ['Initials', '성모'], ['More finals', '운모 더 배우기'], ['Build syllables', '음절 만들기'], ['Read words', '단어 읽기'], ['Listen & Choose', '듣고 고르기'], ['Learn sounds', '소리 배우기'], ['Learn Sounds', '소리 배우기'],
    ['Basic Expressions', '기본 표현'], ['Picture Match', '그림 맞추기'], ['Say the Word', '단어 말하기'], ['Write', '쓰기'], ['Jamo Game', '자모 게임'], ['Picture Game', '그림 게임'], ['Check the Meaning', '뜻 확인'], ['Word Rain', '단어 소나기'], ['Word Connect', '단어 잇기'], ['Say It on the Beat', '박자에 맞춰 말하기'],
    ['Word Match', '단어 맞추기'], ['Word Swipe', '단어 스와이프'], ['Learn Words', '단어 배우기'], ['Letter Game', '글자 게임'], ['Total Review', '전체 복습'], ['Final Consonants', '받침'], ['Sort', '분류'], ['Listen', '듣기'], ['Build & Read', '만들고 읽기'], ['Word Cards', '단어 카드'], ['Write Letters', '글자 쓰기'], ['Introduction', '소개'], ['Learn', '배우기'],
    ['TOEIC Part 5', '토익 Part 5'], ['TOEIC Part 6–7', '토익 Part 6–7'], ['Vocabulary', '어휘'], ['Reading', '읽기'], ['Review by Game', '게임별 복습'], ['Conjugation Practice', '활용 연습'], ['Improve audio', '오디오 개선'], ['Words from your SNU Korean+ textbook', '서울대 한국어+ 교재에 나오는 단어'], ['Level {0}, {1} units, {2} words', '레벨 {0} · {1}단원 · 단어 {2}개'],
    ['Missed! Catch the next one.', '놓쳤어요! 다음 걸 잡아요.'], ["Time's up! Keep going.", '시간 끝! 계속 가요.'], ['Not quite. Try again!', '아쉬워요. 다시 해 봐요!'], ['Keep trying. You can do it!', '계속 해 봐요. 할 수 있어요!'],
    /* 설정 */
    ['Language', '언어'], ['Master Volume', '전체 볼륨'], ['Background Music', '배경 음악'], ['Sound Effects', '효과음'], ['Word Audio', '단어 소리'], ['Volume', '볼륨'], ['Mix with other apps', '다른 앱과 함께 재생'], ['Music', '음악'], ['Pet Alarm', '펫 알람'], ['Reward Code', '보상 코드'], ['Reward code', '보상 코드'],
    ['Special Thanks to', '도와주신 분들'], ['Enter a code', '코드를 입력하세요'], ['Reset all', '모두 초기화'], ['Delete your pet, coins and all progress?', '펫, 코인, 모든 진행을 지울까요?'], ['You already used this code.', '이미 사용한 코드예요.'], ['Type a code first.', '먼저 코드를 입력하세요.'], ['That code does not work.', '사용할 수 없는 코드예요.'],
    ['A gift has arrived!', '선물이 도착했어요!'], ['Already in your room', '이미 방에 있어요'], ['Notifications are blocked in your phone settings.', '휴대폰 설정에서 알림이 꺼져 있어요.'], ['Stop preview:', '미리듣기 멈춤:'], ['Preview:', '미리듣기:'], ['Saved on this device.', '이 기기에 저장됐어요.'], ['Change nickname', '닉네임 바꾸기'], ['Nickname', '닉네임'],
    /* 퀘스트 */
    ['Quest:', '퀘스트:'], ['Quest complete!', '퀘스트 완료!'], ['Quests', '퀘스트'], ["Today's quests: {0}, {1} left", '오늘의 퀘스트: {0}, {1}개 남음'], ['New quests in {0}', '새 퀘스트까지 {0}'], ['New quests in', '새 퀘스트까지'], ["Today's Quests", '오늘의 퀘스트'], ['Back to languages', '언어 선택으로'], ['Pick {1}', '{1} 고르기'], ['Done, +1 XP', '완료, +1 경험치'], ['Go: {1}', '가기: {1}'],
    ['My Vocabulary', '내 단어장'], ['Shadowing', '쉐도잉'], ['Learn 3 Basic Expressions', '기본 표현 3개 배우기'], ['Get 3 right in Picture Match', '그림 맞추기에서 3개 맞히기'], ['Say 3 Basic Expressions', '기본 표현 3개 말하기'], ['Get 5 right in Conjugation', '활용에서 5개 맞히기'], ['Finish a Conjugation round', '활용 한 판 끝내기'],
    ['Get 5 right in any word game', '아무 단어 게임에서 5개 맞히기'], ['Vocabulary · any unit', '어휘 · 아무 단원'], ['Finish a word game', '단어 게임 한 판 끝내기'], ['Learn 3 hiragana letters', '히라가나 3글자 배우기'], ['Japanese Letters · ひらがな cards', '일본어 글자 · ひらがな 카드'], ['Learn 3 katakana letters', '가타카나 3글자 배우기'], ['Japanese Letters · カタカナ cards', '일본어 글자 · カタカナ 카드'],
    ['Hiragana: 5 right in Listen & Choose', '히라가나: 듣고 고르기에서 5개 맞히기'], ['Japanese Letters · ひらがな', '일본어 글자 · ひらがな'], ['Katakana: 5 right in Listen & Choose', '가타카나: 듣고 고르기에서 5개 맞히기'], ['Japanese Letters · カタカナ', '일본어 글자 · カタカナ'], ['Write 3 Japanese letters', '일본어 글자 3개 쓰기'], ['Japanese Letters · Write', '일본어 글자 · 쓰기'],
    ['Finish a Japanese letter game', '일본어 글자 게임 한 판 끝내기'], ['Listen & Choose or Write, to the end', '듣고 고르기나 쓰기를 끝까지'], ['Learn 3 Japanese expressions', '일본어 표현 3개 배우기'], ['Japanese · Basic Expressions', '일본어 · 기본 표현'], ['Say 3 Japanese expressions', '일본어 표현 3개 말하기'], ['Japanese · Say It', '일본어 · 말하기'],
    ['Get 5 right in any Japanese word game', '아무 일본어 단어 게임에서 5개 맞히기'], ['Japanese · Vocabulary', '일본어 · 어휘'], ['Finish a Japanese word game', '일본어 단어 게임 한 판 끝내기'], ['Read words: 5 right', '단어 읽기: 5개 맞히기'], ['Pinyin 5 · Read words', '병음 5 · 단어 읽기'], ['Learn 3 Chinese expressions', '중국어 표현 3개 배우기'],
    ['Say 3 Chinese expressions', '중국어 표현 3개 말하기'], ['Chinese · Say It', '중국어 · 말하기'], ['Get 5 right in Pinyin practice', '병음 연습에서 5개 맞히기'], ['Pinyin · Practice', '병음 · 연습'], ['Listen to 3 Pinyin sounds', '병음 소리 3개 듣기'], ['Pinyin · tap the sounds', '병음 · 소리 누르기'], ['Finish a Pinyin practice', '병음 연습 한 판 끝내기'], ['Any Pinyin step, to the end', '병음 단계 아무거나 끝까지'],
    ['Read a story to the end', '이야기 한 편 끝까지 읽기'], ["Today's Reading · hear every sentence", '오늘의 읽기 · 모든 문장 듣기'], ['Read 2 stories to the end', '이야기 2편 끝까지 읽기'], ['Listen to a whole story', '이야기 한 편 전체 듣기'], ["Today's Reading · Listen", '오늘의 읽기 · 듣기'], ['Listen to 5 sentences', '문장 5개 듣기'], ['Check 3 Korean translations', '한국어 번역 3개 확인하기'],
    ['Look up 5 words', '단어 5개 찾아보기'], ["Today's Reading · tap a word", '오늘의 읽기 · 단어 누르기'], ['Save 3 words', '단어 3개 저장하기'], ['Listen to 3 saved words', '저장한 단어 3개 듣기'], ['Shadow 5 sentences', '문장 5개 쉐도잉하기'], ['Finish a Shadowing', '쉐도잉 한 번 끝내기'], ['Shadowing · every sentence', '쉐도잉 · 모든 문장'],
    ['Picture Game, 5 right', '그림 게임 5개 맞히기'], ['Jamo Game, 5 right', '자모 게임 5개 맞히기'], ['Check the Meaning, 5 right', '뜻 확인 5개 맞히기'], ['Play a Picture Game', '그림 게임 하기'], ['Play Check the Meaning', '뜻 확인 하기'], ['Play a Jamo Game', '자모 게임 하기'], ['Play Word Connect', '단어 잇기 하기'], ['Play Word Rain', '단어 소나기 하기'], ['Play Say It on the Beat', '박자에 맞춰 말하기 하기'],
    ['Say 3 words right', '단어 3개 바르게 말하기'], ['Learn words with Swipe to Learn', '스와이프로 단어 배우기'], ['Chinese · Vocabulary', '중국어 · 어휘'], ['Unit {0}: {1}', '{0}단원: {1}'], ['Chinese · Basic Expressions', '중국어 · 기본 표현'], ['Basic Expressions · Picture Match', '기본 표현 · 그림 맞추기'], ['Basic Expressions · Learn', '기본 표현 · 배우기'], ['Basic Expressions · Say It', '기본 표현 · 말하기'],
    /* 펫이 하는 말 (한국어 → 영어) */
    ['파이팅!', 'Go go!'], ['할 수 있어!', 'You can do it!'], ['멍멍!', 'Woof!'], ['야옹!', 'Meow!'], ['찍찍!', 'Squeak!'], ['기분 좋아!', 'Feeling good!'], ['연습용 복사본', 'Practice copy'], ['보유', 'Owned'], ['아직 없음', 'None yet'], ['함께 살 펫이 아직 없어요', "You don't have a pet yet"], ['지금은 이사할 수 없어요', "You can't move right now"],
    ['저장하지 못했어요. 다시 눌러 주세요.', "Couldn't save. Please tap again."], ['이사하지 못했어요', "Couldn't move"], ['이사하기', 'Move house'], ['왼쪽으로 밀면 뒤로', 'Swipe left to go back'], ['여기에', 'Here'], ['여기에 넣을 수 있어요', 'You can put it here'], ['배불러!', "I'm full!"], ['괜찮아!', "It's okay!"], ['깨끗해!', 'So clean!'], ['배고파…', "I'm hungry…"], ['목말라…', "I'm thirsty…"],
    ['샤워하고 싶어…', 'I want a shower…'], ['맛있어!', 'Yummy!'], ['시원해!', 'Refreshing!'], ['아이 깨끗해!', 'Squeaky clean!'], ['청소해 줘…', 'Please clean up…'], ['돌봐주세요…', 'Please take care of me…'], ['안녕, {0}!', 'Hi, {0}!'], ['행복해!', "I'm happy!"], ['신난다!', 'So exciting!'], ['더 놀아줘!', 'Play with me more!'], ['좋은 아침, {0}!', 'Good morning, {0}!'],
    ['잘 잤어?', 'Did you sleep well?'], ['아침이다! 기지개 쭉~', "It's morning! Stretch~"], ['오늘도 같이 공부하자!', "Let's study together today!"], ['햇살이 좋아!', 'The sunshine is nice!'], ['아침밥 먹었어?', 'Did you have breakfast?'], ['나도 방금 일어났어!', 'I just woke up too!'], ['오늘 하루도 화이팅!', 'Have a great day!'], ['상쾌한 아침이야!', 'What a fresh morning!'],
    ['{0}, 점심 먹었어?', '{0}, did you have lunch?'], ['배꼽시계가 울려!', 'My tummy is rumbling!'], ['점심 맛있게 먹어!', 'Enjoy your lunch!'], ['오늘 점심은 뭐야?', "What's for lunch today?"], ['밥 먹고 단어 하나 어때?', 'How about a word after eating?'], ['햇볕이 따뜻해!', 'The sun is warm!'], ['꼭꼭 씹어 먹어!', 'Chew well!'], ['{0}, 오후도 힘내!', '{0}, keep it up this afternoon!'],
    ['낮잠 자고 싶다…', 'I want a nap…'], ['간식 시간이야!', 'Snack time!'], ['같이 산책 갈까?', 'Shall we go for a walk?'], ['조금만 더 공부하자!', "Let's study a little more!"], ['오후엔 졸려…', "I'm sleepy in the afternoon…"], ['놀아 줘서 고마워!', 'Thanks for playing with me!'], ['{0}, 오늘 하루 어땠어?', '{0}, how was your day?'], ['저녁 먹을 시간이야!', 'Time for dinner!'],
    ['오늘도 수고했어!', 'Good work today!'], ['노을이 예뻐!', 'The sunset is pretty!'], ['저녁엔 복습 어때?', 'How about a review tonight?'], ['보고 싶었어!', 'I missed you!'], ['같이 쉬자~', "Let's rest together~"], ['{0}, 잘 자!', 'Good night, {0}!'], ['졸려… 하암~', 'Sleepy… yawn~'], ['좋은 꿈 꿔!', 'Sweet dreams!'], ['오늘 공부 최고였어!', 'You did great today!'],
    ['별이 반짝반짝!', 'The stars are twinkling!'], ['내일 또 만나!', 'See you tomorrow!'], ['이불 덮고 자야지~', 'Time to get under the covers~'], ['밤에는 푹 쉬어야 해!', 'You need good rest at night!'], ['데굴데굴!', 'Roll roll!'], ['보송보송!', 'Fluffy and dry!'], ['보글보글!', 'Bubble bubble!'], ['완전히 마른', 'Fully dry'], ['고마워!', 'Thank you!'],
    ['펫이 사는 집에서 할 수 있어요', 'You can do this at your pet’s home'], ['피크닉은 펫이 사는 집에서 갈 수 있어요', 'You can go on a picnic from your pet’s home'], ['안녕…', 'Hi…'], ['가자! 할 수 있어! 파이팅!', "Let's go! You can do it! Go go!"], ['가자!', "Let's go!"], ['따단~', 'Ta-da~'],
    ['펫 이름', 'Pet name'], ['안녕하세요', 'Hello'], ['한국어', 'Korean'],
  ]);

  /* 대조표 2 — 순위 · 채팅 · 졸업 · 앱 안 브라우저 · 욕실 · 농장 · 박자 · 읽기 · 말하기 */
  Lang.add([
    /* 순위 · 친구 */
    ['Player', '플레이어'], ['Classroom', '교실'], ['No', '아니요'], ['Yes', '네'], ['Potato market', '감자 시장'], ['Request sent', '요청을 보냈어요'], ['Leaderboard', '순위표'], ['My rank', '내 순위'], ['Ranking', '랭킹'], ['Chats', '채팅'], ['Friends', '친구'], ['Friend', '친구'], ['Accept', '수락'], ['Visit a room to add a friend', '방을 방문해서 친구를 추가해요'], ['Collection', '컬렉션'], ['Village', '마을'],
    ['Leaderboard · Lv.{0} {1}', '순위표 · Lv.{0} {1}'], ['Pebble', '조약돌'], ['Stone', '돌'], ['Bronze', '브론즈'], ['Silver', '실버'], ['Gold', '골드'], ['Platinum', '플래티넘'], ['Crystal', '크리스털'], ['Amber', '호박'], ['Jade', '비취'], ['Pearl', '진주'], ['Garnet', '석류석'], ['Amethyst', '자수정'], ['Topaz', '토파즈'], ['Opal', '오팔'], ['Aquamarine', '아쿠아마린'], ['Sapphire', '사파이어'], ['Emerald', '에메랄드'], ['Ruby', '루비'], ['Onyx', '오닉스'], ['Diamond', '다이아몬드'],
    /* 채팅 */
    ['Pause', '일시정지'], ['Group', '그룹'], ['Hello!', '안녕!'], ['Good!', '좋아!'], ['Goodbye!', '잘 가!'], ['Good night', '잘 자'], ['Love you', '사랑해'], ['Yay!', '야호!'], ['Fighting!', '파이팅!'], ['Huh?', '응?'], ['Yum!', '냠냠!'], ['Bath time', '목욕 시간'], ['So fresh', '개운해'], ['Sorry…', '미안…'], ['I’m hungry', '배고파'], ['Thirsty', '목말라'], ['Oops!', '앗!'],
    ['Yesterday', '어제'], ['You:', '나:'], ['Photo', '사진'], ['Voice', '음성'], ['Sticker', '스티커'], ['New group chat', '새 그룹 채팅'], ['You', '나'], ['Chat with {1}{2}', '{1}{2}님과 채팅'], ['No chats yet', '아직 채팅이 없어요'], ['Choose friends', '친구 고르기'], ['No friends to add', '추가할 친구가 없어요'], ['Chat', '채팅'], ['Typing', '입력 중'], ['New messages', '새 메시지'], ['Cancel reply', '답장 취소'],
    ['Message', '메시지'], ['Voice message', '음성 메시지'], ['Send', '보내기'], ['Send voice message', '음성 메시지 보내기'], ['Emoticons', '이모티콘'], ['Play voice message', '음성 메시지 재생'], ['Send again', '다시 보내기'], ['Friends only', '친구만'], ['Reply', '답장'], ['Send {1}', '{1} 보내기'], ['People', '사람'], ['Invite friends', '친구 초대'], ['Leave chat', '채팅 나가기'], ['Notifications on', '알림 켜짐'], ['Notifications off', '알림 꺼짐'],
    /* 졸업 */
    ['Graduate', '졸업'], ['Exit', '나가기'], ['Navy', '네이비'], ['Pink', '핑크'], ['All black', '올 블랙'], ['White & navy', '화이트 & 네이비'], ['White & pink', '화이트 & 핑크'], ['XP', '경험치'], ['N XP to graduation', '졸업까지 N 경험치'], ['Korea: your graduates', '한국: 내 졸업생들'], ['Young adult', '청년'], ['Baby', '아기'], ['Young', '어린'], ['Ready to graduate', '졸업 준비 완료'],
    ['Graduate: send {0} to study in Seoul', '졸업: {0}을(를) 서울로 유학 보내기'], ['Graduation photos: {0}. Open the photo gallery', '졸업 사진: {0}. 사진 갤러리 열기'], ['Graduation photos: {0}. Open the classroom', '졸업 사진: {0}. 교실 열기'], ['Graduation Photos', '졸업 사진'], ['Graduation photos', '졸업 사진'], ['Change frame', '액자 바꾸기'], ['Frames', '액자'], ['Apply {0} {1}', '{0} {1} 적용'],
    ['Class jacket', '학급 점퍼'], ['Plane ticket: {5} coins', '비행기 표: {5}코인'], ['Class jacket color', '학급 점퍼 색'], ['Buy ticket fly · 200 coins', '표 사서 날아가기 · 200코인'], ['You need {0} more coins.', '{0}코인이 더 필요해요.'], ['Buying…', '구매하는 중…'], ['Could not save. Your coins were not used. Please try again.', '저장하지 못했어요. 코인은 쓰이지 않았어요. 다시 시도해 주세요.'],
    ['Arrived in Seoul, Korea!', '한국 서울에 도착했어요!'], ['Previous class', '이전 학급'], ['Next class', '다음 학급'], ['The flight was not finished.', '비행이 끝나지 않았어요.'], ['Watch the flight', '비행 보기'], ['Skip to Seoul', '서울로 바로 가기'], ['Visit the classroom any time, or adopt a new pet.', '언제든 교실에 놀러 오거나 새 펫을 입양하세요.'], ['Adopt a new pet', '새 펫 입양'], ['Start over', '다시 시작'],
    ['Developer Mode', '개발자 모드'], ['Developer Mode: options', '개발자 모드: 옵션'],
    /* 앱 안 브라우저 안내 */
    ['Open in other browser', '다른 브라우저로 열기'], ['Open in Safari', 'Safari로 열기'], ['Please open this in {0}', '{0}에서 열어 주세요'], ['You are inside {1}. Sound and speaking may not work here.', '지금 {1} 안에서 열려 있어요. 여기서는 소리와 말하기가 안 될 수 있어요.'], ['Copy link', '링크 복사'], ['Paste this into {7}:', '이 주소를 {7}에 붙여넣으세요:'], ['Continue here anyway', '그냥 여기서 할게요'],
    ['Link to this page', '이 페이지 링크'], ['Copied! Open {0} and paste it.', '복사했어요! {0}을(를) 열고 붙여넣으세요.'], ['Copy the link below', '아래 링크를 복사하세요'], ['Sound and speaking work best in {0}.', '소리와 말하기는 {0}에서 가장 잘 돼요.'], ['How to open in {1} ›', '{1}에서 여는 방법 ›'],
    /* 욕실 */
    ['Toilet', '변기'], ['Sink', '세면대'], ['Bathtub', '욕조'], ['Shower Head', '샤워기'], ['Jump in', '들어가기'], ['Splash!', '첨벙!'], ['Hop out', '나오기'], ['All clean!', '다 깨끗해요!'], ['Cannot load', '불러올 수 없어요'], ['Shower', '샤워'], ['Already clean!', '이미 깨끗해요!'], ['Not now.', '지금은 안 돼요.'], ['Shop', '상점'], ['Not yet.', '아직이에요.'], ['Retry', '다시 시도'], ['Decorate', '꾸미기'], ['Nothing here yet.', '아직 아무것도 없어요.'],
    /* 농장 */
    ['Practice', '연습'], ['Till', '갈기'], ['Plant', '심기'], ['Harvest', '수확'], ['Hoe used up.', '호미를 다 썼어요.'], ['Can is empty.', '물뿌리개가 비었어요.'], ['Nothing to till here.', '여기는 갈 게 없어요.'], ['Nothing to water now.', '지금 물 줄 게 없어요.'], ['Till the soil first.', '먼저 땅을 갈아요.'], ['Already planted.', '이미 심었어요.'], ['No seeds left.', '씨앗이 없어요.'], ['Not ready yet.', '아직 안 자랐어요.'], ['Storage is full.', '창고가 가득 찼어요.'],
    ['Market limit reached.', '시장 한도에 도달했어요.'], ['Price changed.', '가격이 바뀌었어요.'], ['Updated from another device.', '다른 기기에서 업데이트됐어요.'], ['Try again in a moment.', '잠시 후 다시 해 주세요.'], ['Sign in to save.', '저장하려면 로그인하세요.'], ['No connection. Will confirm when online.', '연결이 없어요. 온라인이 되면 확인해요.'], ['Waiting to confirm.', '확인을 기다리는 중.'], ['Saved. Tap again.', '저장됐어요. 다시 눌러 주세요.'], ['Try again.', '다시 해 주세요.'],
    ['Untilled', '안 간 땅'], ['Tilled', '간 땅'], ['Seeded', '씨앗 심음'], ['Sprout', '새싹'], ['Growing', '자라는 중'], ['Ready', '수확 가능'], ['Rotten', '썩음'], ['Till it with a hoe', '호미로 갈아요'], ['Ready for a seed', '씨앗을 심을 수 있어요'], ['Harvest it', '수확하기'], ['Clear it', '치우기'], ['Water it now', '지금 물 주기'], ['Water it', '물 주기'], ['Potato farm', '감자 농장'], ['Potato farm,', '감자 농장,'], ['Potato Farm', '감자 농장'],
    ['Hoe', '호미'], ['Can', '물뿌리개'], ['Seeds', '씨앗'], ['You have', '보유'], ['Wallet', '지갑'], ['Waiting to confirm', '확인 대기 중'], ['Offline', '오프라인'], ['Potatoes in storage', '창고의 감자'], ['Potato field', '감자밭'], ['Tool', '도구'], ['Zone {!0}, cell {!1}: {2}, needs water', '구역 {0}, 칸 {1}: {2}, 물이 필요해요'], ['Zone {!0}, cell {!1}: {2}', '구역 {0}, 칸 {1}: {2}'],
    ['All', '전체'], ['Max', '최대'], ['Price changed. Check and tap again.', '가격이 바뀌었어요. 확인하고 다시 눌러 주세요.'], ['Pick how many.', '몇 개인지 고르세요.'], ['Saved. Check and tap again.', '저장됐어요. 확인하고 다시 눌러 주세요.'], ['Limit {0}', '한도 {0}'], ['Price per potato', '감자 1개 가격'], ['Recent prices', '최근 가격'], ['Fewer', '적게'], ['How many potatoes', '감자 몇 개'], ['No potatoes', '감자 없음'], ['Limit reached', '한도 도달'], ['Price updated. Check and tap again.', '가격이 업데이트됐어요. 확인하고 다시 눌러 주세요.'], ['Received', '받음'], ['Tab', '탭'],
    /* 박자 게임 */
    ['Go!', '시작!'], ['Look at the pictures and say the Korean words on the beat.', '그림을 보고 박자에 맞춰 한국어 단어를 말하세요.'], ['Normal speed', '보통 속도'], ['1.5 times speed', '1.5배 속도'], ['Double speed', '2배 속도'], ['At least 4 words are needed.', '단어가 4개 이상 필요해요.'], ['Finish: {3} coins', '끝내면 {3}코인'], ['Get {4}% right', '{4}% 맞히기'], ['Finish to earn {0} coins. Get {1} percent right.', '끝까지 하면 {0}코인. {1}% 맞혀 보세요.'], ['Speed', '속도'], ['Start without scoring', '점수 없이 시작'], ['Practice!', '연습!'],
    ['Feel the beat. Start on “Go!”', '박자를 느껴 보세요. “시작!”에 맞춰 시작해요'], ['The sound stopped.', '소리가 멈췄어요.'], ['Turn sound on', '소리 켜기'], ['Paused', '멈춤'], ['Resume', '계속하기'], ['Continue without scoring', '점수 없이 계속'], ['Quit', '그만하기'], ['Still checking the microphone. You can start now without scoring.', '마이크를 확인하는 중이에요. 지금은 점수 없이 시작할 수 있어요.'], ['Speech scoring is not available in this browser. Say the words out loud with the beat.', '이 브라우저에서는 말하기 점수를 낼 수 없어요. 박자에 맞춰 소리 내어 말해 보세요.'],
    ['Waiting for the microphone…', '마이크를 기다리는 중…'], ['The microphone is not allowed, so answers cannot be checked. You can play without scoring.', '마이크가 허용되지 않아 답을 확인할 수 없어요. 점수 없이 할 수 있어요.'], ['The microphone question was closed. Press Start to try again.', '마이크 허용 창이 닫혔어요. 시작을 눌러 다시 해 보세요.'], ['Speech recognition is busy. Try again in a moment, or play without scoring.', '음성 인식이 바빠요. 잠시 후 다시 하거나 점수 없이 해 보세요.'], ['Speech recognition is not working right now. Try again, or play without scoring.', '지금은 음성 인식이 안 돼요. 다시 하거나 점수 없이 해 보세요.'],
    ['The microphone did not answer. Try again, or start without scoring.', '마이크가 응답하지 않아요. 다시 하거나 점수 없이 시작하세요.'], ['Not checked', '확인 못 함'], ['Keep going! Words said while listening restarts show as “Not checked”.', '계속해 봐요! 듣기가 다시 시작될 때 말한 단어는 “확인 못 함”으로 나와요.'], ['Words', '단어'], ['Ready?', '준비됐나요?'], ['Start on “Go!”', '“시작!”에 맞춰 시작해요'], ['Get ready', '준비하세요'], ['Listening', '듣는 중'],
    ['The sound stopped. Press Resume to turn it back on and play this round again.', '소리가 멈췄어요. 계속하기를 눌러 다시 켜고 이 판을 다시 해요.'], ['Listening was stopped.', '듣기가 멈췄어요.'], ['Listening reached its time limit.', '듣기 제한 시간이 끝났어요.'], ['Speech recognition is busy.', '음성 인식이 바빠요.'], ['The microphone is no longer allowed.', '마이크가 더 이상 허용되지 않아요.'], ['Speech recognition stopped working.', '음성 인식이 멈췄어요.'], ['Coins collected', '모은 코인'], ['Checking your answers…', '답을 확인하는 중…'], ['Words to review', '복습할 단어'],
    ['Incorrect: {0} out of {1}', '틀림: {1}개 중 {0}개'], ['Not heard', '안 들림'], ['Not clear', '불분명'], ['Get {0}% right to earn {1} coins.', '{0}%를 맞히면 {1}코인을 받아요.'], ['Test', '테스트'],
    ['기다리는 중', 'Waiting'], ['확인 못 함', 'Not checked'],
    /* 읽기 */
    ['Done!', '완료!'], ['Listen to this sentence', '이 문장 듣기'], ['No saved words', '저장한 단어가 없어요'], ['Remove', '삭제'], ['No speech', '말소리가 없어요'], ['Only noise', '소음만 들려요'], ['Say the whole sentence', '문장 전체를 말하세요'], ['Try this sentence', '이 문장 해 보기'], ['Some words were missing', '빠진 단어가 있어요'], ['Allow the microphone', '마이크를 허용하세요'], ['No microphone', '마이크가 없어요'], ['Check the connection', '연결을 확인하세요'],
    ['Listen again', '다시 듣기'], ['Microphone', '마이크'], ['Next sentence', '다음 문장'], ['Your turn', '내 차례'], ['Accuracy', '정확도'], ['Again', '다시'], ['Listen to the whole text', '전체 듣기'], ['Daily News', '오늘의 뉴스'], ['Folktales', '옛이야기'], ['My Vocabulary{1}', '내 단어장{1}'], ['Pages', '페이지'], ['Page {!0} of {!1}', '{1}페이지 중 {0}페이지'], ['Page {2}', '{2}페이지'], ['Go shadowing {2}', '쉐도잉 하러 가기 {2}'], ['Heard', '들림'], ['Last', '마지막'],
    ['January {!0}', '1월 {0}일'], ['February {!0}', '2월 {0}일'], ['March {!0}', '3월 {0}일'], ['April {!0}', '4월 {0}일'], ['May {!0}', '5월 {0}일'], ['June {!0}', '6월 {0}일'], ['July {!0}', '7월 {0}일'], ['August {!0}', '8월 {0}일'], ['September {!0}', '9월 {0}일'], ['October {!0}', '10월 {0}일'], ['November {!0}', '11월 {0}일'], ['December {!0}', '12월 {0}일'],
    /* 단어 말하기 */
    ['Play Again', '다시 하기'], ['Answer', '정답'], ['Listen, then tap the microphone and say it.', '듣고, 마이크를 눌러 말해 보세요.'], ['No speech detected. Please try again!', '말소리가 들리지 않았어요. 다시 해 보세요!'], ["We couldn't recognize your speech. Please try again.", '말을 알아듣지 못했어요. 다시 해 보세요.'], ['Please allow microphone access.', '마이크 접근을 허용해 주세요.'], ['Speech recognition is unavailable. Please try again later.', '음성 인식을 쓸 수 없어요. 나중에 다시 해 보세요.'],
    ["That didn't sound like Japanese. Say the Japanese expression.", '일본어처럼 들리지 않아요. 일본어 표현을 말해 보세요.'], ["That didn't sound like Korean. Say the Korean word.", '한국어처럼 들리지 않아요. 한국어 단어를 말해 보세요.'], ['This does not match the target. Listen and try again.', '목표와 달라요. 듣고 다시 해 보세요.'], ['Every sound matches. Perfect!', '모든 소리가 맞아요. 완벽해요!'], ['Every syllable matches. Perfect!', '모든 음절이 맞아요. 완벽해요!'], ['Missing:', '빠짐:'], ['Extra:', '더함:'], ['Close! Try once more.', '거의 다 왔어요! 한 번 더 해 보세요.'],
    ['Perfect!', '완벽해요!'], ['Great!', '훌륭해요!'], ['Good try', '좋은 시도예요'], ['Keep practicing', '계속 연습해요'], ['Not a match', '맞지 않아요'], ['Practice without scoring', '점수 없이 연습'], ['Tap to speak', '눌러서 말하기'], ['Next word', '다음 단어'], ['No words here yet.', '아직 단어가 없어요.'], ['Practice aloud', '소리 내어 연습'], ['Listen & choose', '듣고 고르기'], ['Audio unavailable. Tap the speaker to retry.', '소리를 낼 수 없어요. 스피커를 눌러 다시 해 보세요.'],
    ['Say it out loud, then tap Next', '소리 내어 말하고 다음을 누르세요'], ['Try again: tap to record', '다시 해 보세요: 눌러서 녹음'], ['Tap the microphone to record', '마이크를 눌러 녹음하세요'], ['Starting the microphone…', '마이크를 켜는 중…'], ['Listening… say it now', '듣는 중… 지금 말하세요'], ['Stop recording', '녹음 멈추기'], ['Checking…', '확인하는 중…'], ['Tap the lock icon next to the address, then allow the microphone.', '주소 옆 자물쇠 아이콘을 누르고 마이크를 허용하세요.'],
    ['Check the internet connection.', '인터넷 연결을 확인하세요.'], ['Hold the phone close and speak clearly.', '휴대폰을 가까이 대고 또렷하게 말하세요.'], ['Response', '응답'], ['최고야!', 'Awesome!'], ['잘했어!', 'Well done!'], ['거의 다 왔어!', 'Almost there!'], ['다시 해 보자!', "Let's try again!"], ['소리 나는 대로', 'As it sounds'],
  ]);

  /* 대조표 3 — 상점 아이템 · 동물 · 꾸미기 · 기본 표현 · 일본어/중국어 안내 · 음악 이름 · 복습 */
  Lang.add([
    /* 아이템 (core.js) */
    ['Food +35', '먹이 +35'], ['Water +35', '물 +35'], ['Bath: pet cleanliness +35', '목욕: 펫 청결 +35'], ['Ball', '공'], ['Yours to keep.', '계속 가질 수 있어요.'], ['Bone Toy', '뼈다귀 장난감'], ['Tug Rope', '줄다리기 밧줄'], ['Laser Pointer', '레이저 포인터'], ['Butterfly Spinner', '나비 팽이'], ['Maze Tunnel', '미로 터널'], ['Seed Puzzle', '씨앗 퍼즐'], ['Carrot Mat', '당근 매트'], ['Willow Ball', '버드나무 공'], ['Rubber Duck', '고무 오리'], ['Donut Squeaker', '도넛 삑삑이'], ['Crinkle Bungeoppang', '바스락 붕어빵'],
    ['Just for looks.', '꾸미기용이에요.'], ['Room decoration. Just for looks.', '방 장식이에요. 꾸미기용이에요.'], ['Gingham Bow Clip', '깅엄 리본 핀'], ['Daisy Clip', '데이지 핀'], ['Cherry Clip', '체리 핀'], ['Star Snap Clip', '별 똑딱핀'], ['Polka Dot Headband', '물방울 머리띠'], ['Side Bow Headband', '사이드 리본 머리띠'], ['Flower Headband', '꽃 머리띠'], ['Sprout Headband', '새싹 머리띠'], ['Fedora', '페도라'], ['Flat Cap', '플랫 캡'], ['Beret', '베레모'], ['Mini Top Hat', '미니 모자'], ['Velvet Bow Tie', '벨벳 나비넥타이'], ['Check Bow Tie', '체크 나비넥타이'], ['Red Bandana', '빨간 반다나'], ['Mugunghwa Clip', '무궁화 핀'], ['Daenggi Ribbon', '댕기 리본'], ['Mini Gat', '미니 갓'],
    ['Mandarin', '귤'], ['Avocado', '아보카도'], ['Apple', '사과'], ['Banana', '바나나'], ['Hats', '모자'], ['Hair Clips', '머리핀'], ['Headbands', '머리띠'], ['Korean Style', '한국 스타일'], ['Fruit', '과일'], ['Neckwear', '목 장식'], ['Refund:', '환불:'], ['Refund: Mini Flying Disc', '환불: 미니 원반'], ['Welcome gift', '환영 선물'], ['Visit bonus', '방문 보너스'], ['Bought a leash', '목줄을 샀어요'], ['Bought a poop bag', '똥 봉투를 샀어요'], ['Picked up poop on a walk', '산책에서 똥을 주웠어요'], ['Cleaned up a friend’s pet poop', '친구 펫의 똥을 치웠어요'], ['Flight ticket to Seoul (', '서울행 비행기 표 ('], ["'s frame", '의 액자'],
    /* 집 아이템 (home_items.js) */
    ['Small Rug', '작은 러그'], ['A soft round rug for the middle of the floor.', '바닥 가운데에 까는 포근한 둥근 러그예요.'], ['Toy Basket', '장난감 바구니'], ['A wicker basket full of toys.', '장난감이 가득한 등나무 바구니예요.'], ['Pretty Bowl Set', '예쁜 그릇 세트'], ['Mint and pink bowls on a wooden stand.', '나무 받침 위의 민트색과 분홍색 그릇이에요.'], ['Fluffy Bed', '폭신한 침대'], ['A plush round bed for naps.', '낮잠 자기 좋은 폭신한 둥근 침대예요.'], ['Wall Frame', '벽 액자'], ['A little picture for the wall.', '벽에 거는 작은 그림이에요.'],
    ['Indoor Dog House', '실내 강아지 집'], ['A cozy wooden house with a roof.', '지붕이 있는 아늑한 나무집이에요.'], ['Small Toy', '작은 장난감'], ['A yarn ball and a toy mouse.', '털실 공과 장난감 쥐예요.'], ['Scratcher', '스크래처'], ['A rope post for happy claws.', '발톱이 신나는 밧줄 기둥이에요.'], ['A round bed with a soft pillow.', '부드러운 베개가 있는 둥근 침대예요.'], ['Wall Shelves', '벽 선반'], ['Step shelves for climbing up high.', '높이 올라갈 수 있는 계단 선반이에요.'], ['Window Cushion', '창가 쿠션'], ['A comfy seat on the windowsill.', '창틀 위의 편안한 자리예요.'],
    ['Cat Tower', '캣타워'], ['A tall tower with a hideaway and a top perch.', '숨는 곳과 꼭대기 자리가 있는 높은 타워예요.'], ['Cork Tunnel', '코르크 터널'], ['A bark tunnel to run through.', '달려 지나가는 나무껍질 터널이에요.'], ['Wooden Hideout', '나무 은신처'], ['A little wooden house to sleep in.', '잠자는 작은 나무집이에요.'], ['Wooden Bridge', '나무 다리'], ['An arched bridge of wooden slats.', '나무판으로 만든 아치형 다리예요.'], ['Pretty Food Bowl', '예쁜 밥그릇'], ['A strawberry bowl and a blue water dish.', '딸기 밥그릇과 파란 물그릇이에요.'],
    ['Sand Bath', '모래 목욕'], ['A little tub for rolling in sand. Bathing Sand is sold in Care.', '모래에서 구르는 작은 욕조예요. 목욕 모래는 돌봄에서 팔아요.'], ['Deluxe Wheel', '디럭스 쳇바퀴'], ['A big quiet wheel for running.', '조용하고 큰 쳇바퀴예요.'], ['Small Floor Mat', '작은 바닥 매트'], ['A woven grass mat for soft paws.', '부드러운 발을 위한 풀 매트예요.'], ['Hay Feeder', '건초 먹이통'], ['A wooden rack that hangs on the pen. Just for looks.', '우리에 거는 나무 선반이에요. 꾸미기용이에요.'], ['Wide Tunnel', '넓은 터널'], ['A crinkly tunnel to hop through.', '폴짝 지나가는 바스락 터널이에요.'],
    ['An arched wooden hide with two doors.', '문이 두 개인 아치형 나무 은신처예요.'], ['Litter Tray', '배변 판'], ['A tidy corner tray. Just for looks.', '구석에 놓는 깔끔한 판이에요. 꾸미기용이에요.'], ['Rest Cushion', '쉼 쿠션'], ['A soft round cushion for lazy afternoons.', '나른한 오후를 위한 부드럽고 둥근 쿠션이에요.'], ['Classic', '클래식'], ['Lovely', '러블리'], ['Galaxy', '갤럭시'], ['Dog House', '강아지 집'], ['Bed', '침대'], ['Bowl Set', '그릇 세트'], ['Toy Box', '장난감 상자'], ['Rug', '러그'], ['Lamp', '램프'], ['Cat House', '고양이 집'], ['House', '집'], ['Wheel', '쳇바퀴'], ['Water Bottle', '물병'], ['Food Bowl', '밥그릇'], ['Tunnel', '터널'], ['Litter Box', '화장실'], ['Plain Bowls', '기본 그릇'],
    ['Friends Statue', '친구 동상'], ['Puppy Pals Statue', '강아지 친구 동상'], ['Display Cabinet', '전시장'], ['Wall, middle left', '벽, 가운데 왼쪽'], ['Wall, middle right', '벽, 가운데 오른쪽'], ['Back, left of middle', '뒤쪽, 가운데 왼쪽'], ['Back center', '뒤쪽 가운데'], ['Back, right of middle', '뒤쪽, 가운데 오른쪽'], ['Middle row, left', '가운데 줄, 왼쪽'], ['Middle row, center left', '가운데 줄, 중앙 왼쪽'], ['Middle row, center right', '가운데 줄, 중앙 오른쪽'], ['Middle row, right', '가운데 줄, 오른쪽'], ['Floor, left of middle', '바닥, 가운데 왼쪽'], ['Floor center', '바닥 가운데'], ['Floor, right of middle', '바닥, 가운데 오른쪽'],
    ['Left wall', '왼쪽 벽'], ['Right wall', '오른쪽 벽'], ['Windowsill', '창틀'], ['Back left', '뒤쪽 왼쪽'], ['Back middle', '뒤쪽 가운데'], ['Bottle spot', '물병 자리'], ['Back right', '뒤쪽 오른쪽'], ['Floor left', '바닥 왼쪽'], ['Floor right', '바닥 오른쪽'], ['Front of the room', '방 앞쪽'], ['Front corner', '앞쪽 구석'], ['Bowl spot', '그릇 자리'], ['Middle of the floor', '바닥 가운데'], ['By the wall', '벽 옆'],
    ['Bathe', '목욕'], ['Drag the sponge over', '스펀지를 끌어 문질러요:'], ['So bubbly! Now rinse.', '거품이 보글보글! 이제 헹궈요.'], ['Bath canceled.', '목욕을 취소했어요.'], ['Pet Clean', '펫 청결'], ['Groom', '손질'], ['Grooming time', '손질 시간'], ['Wipe off', '닦아내기'], ['Brush the foam over', '솔로 거품을 문질러요:'], ['All fluffy! Now wipe it off.', '뽀송뽀송! 이제 닦아내요.'], ['Grooming canceled.', '손질을 취소했어요.'], ['Brush off', '털어내기'], ['Pat the powder onto', '파우더를 톡톡 발라요:'], ['So soft! Now brush it off.', '아주 부드러워요! 이제 털어내요.'],
    /* 동물 (dogs.js) */
    ['Pomeranian', '포메라니안'], ['Fluffy coat, fox-like face', '풍성한 털, 여우 같은 얼굴'], ['Golden Retriever', '골든 리트리버'], ['Friendly, golden coat', '다정하고 황금빛 털'], ['Shih Tzu', '시츄'], ['Round face, silky coat', '둥근 얼굴, 부드러운 털'], ['Maltese', '말티즈'], ['Tiny, fluffy, all white', '작고 폭신한 새하얀 털'], ['Italian Greyhound', '이탈리안 그레이하운드'], ['Slim body, long legs', '날씬한 몸, 긴 다리'], ['Cheese Tabby', '치즈 태비'], ['Orange stripes, the cat next door', '주황 줄무늬, 이웃집 고양이'], ['Ragdoll', '래그돌'], ['Fluffy coat, calm and gentle', '풍성한 털, 차분하고 순해요'],
    ['Siamese', '샴'], ['Dark face, sky-blue eyes', '짙은 얼굴, 하늘색 눈'], ['British Shorthair', '브리티시 쇼트헤어'], ['Round face, blue-gray coat', '둥근 얼굴, 푸른 회색 털'], ['Golden Hamster', '골든 햄스터'], ['Chubby cheeks, golden coat', '통통한 볼, 황금빛 털'], ['Djungarian Hamster', '정글리안 햄스터'], ['Gray stripe, round and tiny', '회색 줄무늬, 동글고 작아요'], ['Lop-eared Rabbit', '롭이어 토끼'], ['Floppy ears, sweet face', '늘어진 귀, 귀여운 얼굴'], ['Pointy-eared Rabbit', '뾰족귀 토끼'], ['Soft white fur, tall ears', '부드러운 흰 털, 키 큰 귀'],
    ['Yorkshire Terrier', '요크셔테리어'], ['Silver-gray coat, big upright ears', '은회색 털, 쫑긋한 큰 귀'], ['Jack Russell Terrier', '잭 러셀 테리어'], ['White coat with brown patches', '갈색 얼룩이 있는 흰 털'], ['Chihuahua', '치와와'], ['Big ears, tiny body', '큰 귀, 작은 몸'], ['Giraffe', '기린'], ['Long neck, gentle eyes', '긴 목, 순한 눈'], ['Sloth', '나무늘보'], ['Slow, sleepy and cuddly', '느리고 졸려 보이고 포근해요'], ['Capybara', '카피바라'], ['Calm, friendly and chill', '차분하고 다정하고 느긋해요'], ['Giant Panda', '판다'], ['Round, sleepy, loves bamboo', '동글동글, 졸려 보이고 대나무를 좋아해요'], ['Red Panda', '레서판다'], ['Fluffy tail, curious eyes', '폭신한 꼬리, 호기심 많은 눈'],
    ['Dog', '강아지'], ['Puppy', '강아지'], ['Dog Food', '강아지 사료'], ['Dog Shampoo', '강아지 샴푸'], ['Bone', '뼈다귀'], ['Cat', '고양이'], ['Kitten', '새끼 고양이'], ['Cat Food', '고양이 사료'], ['Cat Grooming Foam', '고양이 거품 클렌저'], ['Fish Toy', '물고기 장난감'], ['Fish', '물고기'], ['Hamster', '햄스터'], ['Hamster Food', '햄스터 사료'], ['Hamster Shampoo', '햄스터 샴푸'], ['Chew Stick', '씹는 막대'], ['Stick', '막대'], ['Rabbit', '토끼'], ['Bunny', '토끼'], ['Rabbit Food', '토끼 사료'], ['Bunny Dry Shampoo', '토끼 드라이 샴푸'], ['Carrot Toy', '당근 장난감'], ['Carrot', '당근'], ['Hop hop!', '깡총깡총!'], ['Other Animals', '다른 동물'],
    /* 기본 표현 · 일본어 · 중국어 안내 (뜻풀이) */
    ['Hello.', '안녕하세요.'], ['When you meet someone.', '사람을 만날 때 해요.'], ['Nice to meet you.', '만나서 반갑습니다.'], ['When you meet someone for the first time.', '처음 만났을 때 해요.'], ['How have you been?', '잘 지냈어요?'], ['Asking someone you know how they are.', '아는 사람에게 안부를 물을 때 해요.'], ['Thank you.', '고맙습니다.'], ['When someone helps you.', '누가 도와줬을 때 해요.'], ['Answering “Thank you.”', '“고맙습니다”에 대답할 때 해요.'], ["I'm sorry.", '미안합니다.'], ['After you make a mistake.', '실수한 뒤에 해요.'],
    ['Excuse me.', '실례합니다.'], ['Passing by someone, or starting to talk to them.', '지나가거나 말을 걸 때 해요.'], ['Passing by someone, or entering a room.', '지나가거나 방에 들어갈 때 해요.'], ['Goodbye. — said to someone leaving.', '안녕히 가세요. — 떠나는 사람에게'], ['You stay. The other person leaves.', '내가 남고 상대가 떠나요.'], ['Goodbye. — said by the person leaving.', '안녕히 계세요. — 떠나는 사람이'], ['You leave. The other person stays.', '내가 떠나고 상대가 남아요.'], ['Hello? — on the phone.', '여보세요? — 전화에서'], ['Answering or starting a phone call.', '전화를 받거나 걸 때 해요.'],
    ['Excuse me! — to get a server\'s attention.', '저기요! — 점원을 부를 때'], ["Excuse me! — to get a server's attention.", '저기요! — 점원을 부를 때'], ['Calling a server at a restaurant.', '식당에서 점원을 부를 때 해요.'], ['Listen to the whole expression', '표현 전체 듣기'], ['Learn Expressions', '배우기'], ['Test Yourself', '테스트하기'], ['Games', '게임'], ['Round {0} of {1}', '{1}라운드 중 {0}라운드'], ['Round {0}', '{0}라운드'], ['Round 2', '2라운드'], ['Hiragana', '히라가나'], ['The basic Japanese letters, for Japanese words.', '일본어 단어에 쓰는 기본 글자예요.'], ['Katakana', '가타카나'], ['For words from other languages, like コーヒー (coffee).', 'コーヒー(커피)처럼 외래어에 쓰는 글자예요.'],
    ['When you meet someone during the day.', '낮에 사람을 만날 때 해요.'], ["You're welcome.", '천만에요.'], ['Take care. — said to someone leaving.', '조심히 가세요. — 떠나는 사람에게'], ['See you. — said by the person leaving.', '또 봐요. — 떠나는 사람이'], ['This browser cannot play Japanese sounds.', '이 브라우저는 일본어 소리를 재생할 수 없어요.'], ['Exam', '시험'], ['Japanese Letters', '일본어 글자'], ['Hear a sound and pick the letter.', '소리를 듣고 글자를 고르세요.'], ['Follow the stroke order.', '획순을 따라 쓰세요.'], ['Stroke order data: KanjiVG by Ulrich Apel (CC BY-SA 3.0)', '획순 자료: Ulrich Apel의 KanjiVG (CC BY-SA 3.0)'],
    ['Start again', '다시 시작'], ['Cards', '카드'], ['Listen: {0}', '듣기: {0}'], ['Listen: {1}', '듣기: {1}'], ['Listen:', '듣기:'], ['Next:', '다음:'], ['That is {0} ({1}). Listen again!', '그건 {0}({1})이에요. 다시 들어 보세요!'], ['Audio unavailable. Tap Listen to retry.', '소리를 낼 수 없어요. 듣기를 눌러 다시 해 보세요.'], ['Show the order', '순서 보기'], ['Next letter', '다음 글자'], ['Writing area', '쓰기 영역'], ['Stroke 1 of {0}', '{0}획 중 1획'], ['Great writing!', '글씨가 멋져요!'], ['Stroke {0} of {1}', '{1}획 중 {0}획'],
    ['Start at the beginning of the stroke (watch the order).', '획의 시작점에서 시작하세요 (순서를 보세요).'], ['Follow the gray line, then try again.', '회색 선을 따라가 보고 다시 해 보세요.'], ['All {0} expressions!', '표현 {0}개 모두!'], ['That one is “{0}”. Listen again!', '그건 “{0}”이에요. 다시 들어 보세요!'], ['Previous', '이전'], ['Swipe', '스와이프'],
    /* 음악 이름 */
    ['Omok', '오목'], ['Yut', '윷놀이'], ['Original', '오리지널'], ['Kalimba', '칼림바'], ['City Pop', '시티 팝'], ['City pop', '시티 팝'], ['Cozy Lo-fi', '아늑한 로파이'], ['Lo-fi', '로파이'], ['Adventure', '모험'], ['Marimba', '마림바'], ['Jazz', '재즈'], ['Swing', '스윙'], ['K-Pop', '케이팝'], ['Dance pop', '댄스 팝'], ['K-Folk', '전통'], ['Arirang', '아리랑'], ['Jajinmori', '자진모리'], ['Daegeum', '대금'], ['Space pop', '스페이스 팝'], ['Go-Stop', '고스톱'], ['Ppongjjak', '뽕짝'], ['Hangul Hail', '한글 우박'], ['Arcade', '아케이드'], ['Mix with Other Apps', '다른 앱과 함께 재생'],
    /* 복습 · 통계 */
    ['Practiced today', '오늘 연습함'], ['Started', '시작함'], ['New', '새로'], ['Practice 2 of 3', '연습 3회 중 2회'], ['Question {0} of {1}', '{1}문제 중 {0}번'], ['Review N', '복습 N'], ['N review due', '복습 N개 남음'], ['Word review', '단어 복습'], ['Words learned', '배운 단어'], ['Review due', '복습할 차례'],
    /* 읽기 · 뉴스 분류 */
    ['Entertainment', '연예'], ['Nature', '자연'], ['Culture', '문화'], ['Science', '과학'], ['Sports', '스포츠'], ['Economy', '경제'], ['Society', '사회'], ['Health', '건강'], ['Politics', '정치'], ['Odd News', '이색 뉴스'], ['Economics', '경제학'], ['Humanities', '인문학'], ['Arts', '예술'], ['Korean translation', '한국어 번역'], ['Journal', '일지'], ['Level 1', '1단계'], ['Level 2', '2단계'], ['Level 3', '3단계'], ['Level 4', '4단계'], ['Middle School', '중학교'], ['By Level', '단계별'], ['By Genre', '분야별'], ['Field', '분야'], ['Coming soon', '곧 만나요'], ['Listen to the whole story', '이야기 전체 듣기'], ['Success', '성공'], ['Insertion', '끼어든 소리'], ['Omission', '빠진 소리'], ['Mispronunciation', '잘못된 발음'], ['Pronunciation', '발음'], ['Fluency', '유창성'], ['Average Accuracy', '평균 정확도'], ['Average Pronunciation', '평균 발음'], ['Average Fluency', '평균 유창성'],
  ]);

  /* 대조표 4 — 달력·날짜·통계·사진첩·친구·산책·피크닉·클라우드·게임 안내문 등 남은 화면 (영어 → 한국어) */
  Lang.add([
    /* 날짜 */
    ['January', '1월'], ['Jan', '1월'], ['Jan {!0}', '1월 {0}일'], ['January {!0}, {!1}', '{1}년 1월 {0}일'], ['Sun, Jan {0}', '일, 1월 {0}일'], ['Mon, Jan {0}', '월, 1월 {0}일'], ['Tue, Jan {0}', '화, 1월 {0}일'], ['Wed, Jan {0}', '수, 1월 {0}일'], ['Thu, Jan {0}', '목, 1월 {0}일'], ['Fri, Jan {0}', '금, 1월 {0}일'], ['Sat, Jan {0}', '토, 1월 {0}일'], ['February', '2월'], ['Feb', '2월'], ['Feb {!0}', '2월 {0}일'], ['February {!0}, {!1}', '{1}년 2월 {0}일'], ['Sun, Feb {0}', '일, 2월 {0}일'], ['Mon, Feb {0}', '월, 2월 {0}일'], ['Tue, Feb {0}', '화, 2월 {0}일'], ['Wed, Feb {0}', '수, 2월 {0}일'], ['Thu, Feb {0}', '목, 2월 {0}일'], ['Fri, Feb {0}', '금, 2월 {0}일'], ['Sat, Feb {0}', '토, 2월 {0}일'], ['March', '3월'], ['Mar', '3월'], ['Mar {!0}', '3월 {0}일'], ['March {!0}, {!1}', '{1}년 3월 {0}일'], ['Sun, Mar {0}', '일, 3월 {0}일'], ['Mon, Mar {0}', '월, 3월 {0}일'], ['Tue, Mar {0}', '화, 3월 {0}일'], ['Wed, Mar {0}', '수, 3월 {0}일'], ['Thu, Mar {0}', '목, 3월 {0}일'], ['Fri, Mar {0}', '금, 3월 {0}일'], ['Sat, Mar {0}', '토, 3월 {0}일'], ['April', '4월'], ['Apr', '4월'], ['Apr {!0}', '4월 {0}일'], ['April {!0}, {!1}', '{1}년 4월 {0}일'], ['Sun, Apr {0}', '일, 4월 {0}일'], ['Mon, Apr {0}', '월, 4월 {0}일'], ['Tue, Apr {0}', '화, 4월 {0}일'], ['Wed, Apr {0}', '수, 4월 {0}일'], ['Thu, Apr {0}', '목, 4월 {0}일'], ['Fri, Apr {0}', '금, 4월 {0}일'], ['Sat, Apr {0}', '토, 4월 {0}일'], ['May', '5월'], ['May {!0}, {!1}', '{1}년 5월 {0}일'], ['Sun, May {0}', '일, 5월 {0}일'], ['Mon, May {0}', '월, 5월 {0}일'], ['Tue, May {0}', '화, 5월 {0}일'], ['Wed, May {0}', '수, 5월 {0}일'], ['Thu, May {0}', '목, 5월 {0}일'], ['Fri, May {0}', '금, 5월 {0}일'], ['Sat, May {0}', '토, 5월 {0}일'], ['June', '6월'], ['Jun', '6월'], ['Jun {!0}', '6월 {0}일'], ['June {!0}, {!1}', '{1}년 6월 {0}일'], ['Sun, Jun {0}', '일, 6월 {0}일'], ['Mon, Jun {0}', '월, 6월 {0}일'], ['Tue, Jun {0}', '화, 6월 {0}일'], ['Wed, Jun {0}', '수, 6월 {0}일'], ['Thu, Jun {0}', '목, 6월 {0}일'], ['Fri, Jun {0}', '금, 6월 {0}일'], ['Sat, Jun {0}', '토, 6월 {0}일'], ['July', '7월'], ['Jul', '7월'], ['Jul {!0}', '7월 {0}일'], ['July {!0}, {!1}', '{1}년 7월 {0}일'], ['Sun, Jul {0}', '일, 7월 {0}일'], ['Mon, Jul {0}', '월, 7월 {0}일'], ['Tue, Jul {0}', '화, 7월 {0}일'], ['Wed, Jul {0}', '수, 7월 {0}일'], ['Thu, Jul {0}', '목, 7월 {0}일'], ['Fri, Jul {0}', '금, 7월 {0}일'], ['Sat, Jul {0}', '토, 7월 {0}일'], ['August', '8월'], ['Aug', '8월'], ['Aug {!0}', '8월 {0}일'], ['August {!0}, {!1}', '{1}년 8월 {0}일'], ['Sun, Aug {0}', '일, 8월 {0}일'], ['Mon, Aug {0}', '월, 8월 {0}일'], ['Tue, Aug {0}', '화, 8월 {0}일'], ['Wed, Aug {0}', '수, 8월 {0}일'], ['Thu, Aug {0}', '목, 8월 {0}일'], ['Fri, Aug {0}', '금, 8월 {0}일'], ['Sat, Aug {0}', '토, 8월 {0}일'], ['September', '9월'], ['Sep', '9월'], ['Sep {!0}', '9월 {0}일'], ['September {!0}, {!1}', '{1}년 9월 {0}일'], ['Sun, Sep {0}', '일, 9월 {0}일'], ['Mon, Sep {0}', '월, 9월 {0}일'], ['Tue, Sep {0}', '화, 9월 {0}일'], ['Wed, Sep {0}', '수, 9월 {0}일'], ['Thu, Sep {0}', '목, 9월 {0}일'], ['Fri, Sep {0}', '금, 9월 {0}일'], ['Sat, Sep {0}', '토, 9월 {0}일'], ['October', '10월'], ['Oct', '10월'], ['Oct {!0}', '10월 {0}일'], ['October {!0}, {!1}', '{1}년 10월 {0}일'], ['Sun, Oct {0}', '일, 10월 {0}일'], ['Mon, Oct {0}', '월, 10월 {0}일'], ['Tue, Oct {0}', '화, 10월 {0}일'], ['Wed, Oct {0}', '수, 10월 {0}일'], ['Thu, Oct {0}', '목, 10월 {0}일'], ['Fri, Oct {0}', '금, 10월 {0}일'], ['Sat, Oct {0}', '토, 10월 {0}일'], ['November', '11월'], ['Nov', '11월'], ['Nov {!0}', '11월 {0}일'], ['November {!0}, {!1}', '{1}년 11월 {0}일'], ['Sun, Nov {0}', '일, 11월 {0}일'], ['Mon, Nov {0}', '월, 11월 {0}일'], ['Tue, Nov {0}', '화, 11월 {0}일'], ['Wed, Nov {0}', '수, 11월 {0}일'], ['Thu, Nov {0}', '목, 11월 {0}일'], ['Fri, Nov {0}', '금, 11월 {0}일'], ['Sat, Nov {0}', '토, 11월 {0}일'], ['December', '12월'], ['Dec', '12월'], ['Dec {!0}', '12월 {0}일'], ['December {!0}, {!1}', '{1}년 12월 {0}일'], ['Sun, Dec {0}', '일, 12월 {0}일'], ['Mon, Dec {0}', '월, 12월 {0}일'], ['Tue, Dec {0}', '화, 12월 {0}일'], ['Wed, Dec {0}', '수, 12월 {0}일'], ['Thu, Dec {0}', '목, 12월 {0}일'], ['Fri, Dec {0}', '금, 12월 {0}일'], ['Sat, Dec {0}', '토, 12월 {0}일'], ['December {!0}', '12월 {0}일'],
    ['Sun', '일'], ['Sunday', '일요일'], ['Mon', '월'], ['Monday', '월요일'], ['Tue', '화'], ['Tuesday', '화요일'], ['Wed', '수'], ['Wednesday', '수요일'], ['Thu', '목'], ['Thursday', '목요일'], ['Fri', '금'], ['Friday', '금요일'], ['Sat', '토'], ['Saturday', '토요일'],
    /* 통계 */
    ['Statistics', '통계'], ['Previous month', '이전 달'], ['Next month', '다음 달'], ['Calendar', '달력'], ['Time in the app', '앱 사용 시간'], ['Coins earned', '번 코인'], ['Games finished', '끝낸 게임'], ['0 minutes', '0분'],
    ['Streak: {0} day{1}. Statistics', '{0}일 연속 · 통계'],
    /* 사진첩 */
    ['Image unavailable', '이미지를 불러올 수 없어요'], ['Photocard album: {0} new card{1}', '포토카드 앨범 · 새 카드 {0}장'], ['Photocard album', '포토카드 앨범'], ['Photocard Album', '포토카드 앨범'], ['Card rarity', '카드 등급'], ['Previous page', '이전 쪽'], ['Next page', '다음 쪽'], ['Holographic', '홀로그램'], ['Collected', '모은 카드'], ['Save to phone', '폰에 저장'], ['New photocard!', '새 포토카드!'],
    /* 펫 소리 */
    ['Woof!', '멍!'], ['Meow!', '야옹!'], ['Squeak!', '찍찍!'],
    /* 게임 안내 (game_art.js) */
    ['Drag letters together to build the word.', '글자를 끌어 모아 낱말을 만들어요.'], ['Match the word with the picture.', '낱말과 그림을 짝지어요.'], ['Match the word with the meaning.', '낱말과 뜻을 짝지어요.'], ['Listen, then say the word.', '듣고 낱말을 말해요.'], ['Drag each sentence to its picture.', '문장을 알맞은 그림으로 끌어다 놓아요.'], ['Match identical Korean words.', '같은 한국어 낱말끼리 짝지어요.'], ['Type the falling words before they land.', '떨어지는 낱말이 땅에 닿기 전에 입력해요.'], ['Hear a sound. Pick the block.', '소리를 듣고 알맞은 블록을 골라요.'], ['Which final sound do you hear?', '어떤 받침 소리가 들리나요?'], ['Drag each letter to its sound group.', '글자를 소리 묶음으로 끌어다 놓아요.'], ['Complete the word. Then listen.', '낱말을 완성하고 들어 봐요.'],
    ['Kana Game', '가나 게임'], ['Drag kana together to build the word.', '가나를 끌어 모아 낱말을 만들어요.'], ['Match identical Japanese words.', '같은 일본어 낱말끼리 짝지어요.'], ['Match identical Chinese words.', '같은 중국어 낱말끼리 짝지어요.'],
    ['Look at the pictures and say the Japanese words on the beat.', '그림을 보고 박자에 맞춰 일본어 낱말을 말해요.'], ['Look at the pictures and say the Chinese words on the beat.', '그림을 보고 박자에 맞춰 중국어 낱말을 말해요.'],
    ['Topic {0}, {1}', '주제 {0}, {1}'],
    /* 클라우드 */
    ['Sign in with Google', 'Google로 로그인'], ['Could not sign in. Try again.', '로그인하지 못했어요. 다시 해 주세요.'], ['Signed in. Your pet is saved.', '로그인했어요. 펫이 저장됐어요.'], ['Which pet?', '어느 펫인가요?'], ['Saved to your account.', '계정에 저장했어요.'], ['Could not open Google. Try again.', 'Google을 열지 못했어요. 다시 해 주세요.'], ['Sign out', '로그아웃'], ['Signed out. Your pet stays on this phone.', '로그아웃했어요. 펫은 이 폰에 그대로 있어요.'], ['Google account', 'Google 계정'],
    /* 토익 */
    ['Resume?', '이어서 할까요?'], ['Next 30', '다음 30'], ['Next 10', '다음 10'], ['Blank {0}', '빈칸 {0}'], ['Part 5', '파트 5'], ['Part 6 · 7', '파트 6 · 7'], ['Show passage', '지문 보기'], ['Passage', '지문'],
    /* 친구 */
    ['Full', '가득'], ['Send: once a day', '보내기: 하루 한 번'], ['Accept friend', '친구 수락'], ['Add friend', '친구 추가'], ['How long', '시간'], ['Visit', '놀러 가기'], ['Call back', '불러오기'], ['Petted', '쓰다듬음'],
    /* 인앱 브라우저 안내 */
    ['Tap', '누르기'],
    /* 스와이프 */
    ['Tap to play', '눌러서 재생'], ['No sound on this device', '이 기기에서는 소리가 안 나요'], ['All {0} {1}!', '{0}개 모두 {1}!'], ["Don't know", '몰라요'], ['Know', '알아요'], ['Tap to start', '눌러서 시작'], ["Swipe left if you don't know it. Swipe right if you know it.", '모르면 왼쪽, 알면 오른쪽으로 밀어요.'], ['Play the whole word: {0}', '낱말 전체 듣기: {0}'],
    /* 키보드 · 글자 블록 */
    ['Voiced mark', '탁점'], ['Half-voiced mark', '반탁점'], ['Small kana', '작은 가나'], ['Long vowel mark', '장음 기호'], ['Delete', '지우기'], ['Backspace', '지우기'],
    ['Word picture', '낱말 그림'], ['Boxes', '칸'], ['Box {0}, empty', '{0}번 칸, 비어 있음'], ['Character', '글자'], ['Syllable', '음절'], ['Box {0}, {1}', '{0}번 칸, {1}'],
    /* 알람 · 알림 */
    ['Notification', '알림'], ['Your pet', '내 펫'], ['Not now', '나중에'], ['Turn on', '켜기'],
    /* 친구 대결 */
    ['This round already started.', '이 라운드는 이미 시작했어요.'], ['Invite', '초대'], ['Waiting for results…', '결과를 기다리는 중…'], ['Friend Battle', '친구 대결'], ['Friend battle', '친구 대결'],
    /* 오답 노트 · 코인 */
    ['Wrong answers', '오답'], ['Wrong Answers', '오답 노트'], ['Correct!', '정답!'], ['Retry {0}', '다시 {0}'], ['Next{0}', '다음{0}'], ['Coins lost', '잃은 코인'], ['Coins collected: {0}', '모은 코인: {0}'], ['Coins lost: {0}', '잃은 코인: {0}'], ['Review your mistakes', '틀린 것 다시 보기'],
    ['You matched', '맞힌 짝'], ['Correct pairs', '맞힌 짝'], ['No answer', '답 없음'], ['Tap to listen', '눌러서 듣기'],
    /* 마을 */
    ['Map', '지도'], ['Previous plot', '이전 땅'], ['Next plot', '다음 땅'], ['Home', '집'], ['Bought a house', '집을 샀어요'],
    /* 기타 */
    ['Type', '입력'], ['Continue', '계속'], ['Your pets are happy to see you.', '펫들이 반가워해요.'], ['Move the red dot.', '빨간 점을 움직여요.'], ['Unknown yard play equipment', '알 수 없는 마당 놀이기구'], ['Vocabulary ·', '어휘 ·'], ['Hangul ·', '한글 ·'], ['Review ·', '복습 ·'], ['Japanese ·', '일본어 ·'], ['Chinese ·', '중국어 ·'],
    ['Basic Expressions Say the Word', '기본 표현 말해 보기'],
    ['Japanese Basic Expressions Say the Word', '일본어 기본 표현 말해 보기'], ['Chinese Basic Expressions Say the Word', '중국어 기본 표현 말해 보기'],
    ['Japanese Basic Expressions Picture Match', '일본어 기본 표현 그림 짝맞추기'], ['Chinese Basic Expressions Picture Match', '중국어 기본 표현 그림 짝맞추기'], ['Basic Expressions Learn', '기본 표현 배우기'], ['Basic Expressions Picture Match', '기본 표현 그림 짝맞추기'],
    /* 산책 */
    ['Walked today.', '오늘 산책했어요.'], ["Your pet can't go for a walk right now.", '지금은 펫이 산책할 수 없어요.'], ['Go for a walk', '산책 가기'], ['Affection +{!0}', '애정 +{0}'], ['Poop Bag', '똥 봉투'], ['Poop bags', '똥 봉투'], ['Buy a bag · {1}{2}', '봉투 사기 · {1}{2}'], ['Not enough coins for a bag.', '봉투를 살 코인이 부족해요.'], ['Walk complete!', '산책 끝!'], ['Back to my pet', '내 펫에게 돌아가기'], ['Welcome home!', '집에 왔어요!'], ['This walk was already counted.', '이 산책은 이미 기록됐어요.'],
    /* 피크닉 */
    ['Red', '빨강'], ['Blue', '파랑'], ['Green', '초록'], ['Black', '검정'], ['Inflatable Pool', '튜브 수영장'], ['Sandbox', '모래놀이터'], ['Garden Statue', '정원 조각상'], ['Birdhouse', '새집'], ['Trampoline', '트램펄린'], ['Slide', '미끄럼틀'], ['Beach Parasol', '해변 파라솔'], ['Beach Volleyball & Mat', '비치발리볼과 매트'], ['Folding Beach Chair', '접이식 해변 의자'], ['Sandcastle Set', '모래성 세트'], ['Camp Chair', '캠핑 의자'], ['Camp Kitchen Rack', '캠핑 주방 선반'], ['Nap Tent', '낮잠 텐트'], ['Campfire', '캠프파이어'],
    ['Places', '장소'], ['Yard', '마당'], ['Beach', '해변'], ['Campground', '캠핑장'], ['View Picnic', '피크닉 보기'], ['View', '보기'], ['Bring Home', '집으로 가져가기'], ['Previous place', '이전 장소'], ['Next place', '다음 장소'], ['Go:', '가기:'], ['Volleyball', '배구'], ['Sparrow, 20 coins', '참새, 20코인'], ['Sparrow', '참새'], ['Place', '설치'], ['Time left', '남은 시간'], ['Room', '방'], ['Camp', '캠핑'],
    /* 졸업 사진 장면 설명 */
    ['Typing on a laptop', '노트북으로 타자 치는 중'], ['Raising a paw to ask a question', '발을 들어 질문하는 중'], ['Reading a book', '책 읽는 중'], ['Taking notes with a pencil', '연필로 필기하는 중'], ['Passing a handout to a friend', '친구에게 유인물을 건네는 중'], ['Looking out the window, ears up', '귀를 쫑긋 세우고 창밖을 보는 중'], ['Nodding along with headphones', '헤드폰을 끼고 고개를 끄덕이는 중'], ['Eating a piece of gimbap', '김밥 한 줄 먹는 중'], ['Following the chalk on the board', '칠판 글씨를 따라가는 중'], ['Studying a chart with a magnifier', '돋보기로 도표를 살펴보는 중'], ['Practicing a presentation', '발표 연습 중'], ['Organizing notes with sticky tabs', '인덱스 스티커로 필기 정리하는 중'], ['Writing with a carrot pen', '당근 펜으로 쓰는 중'], ['Lifting a floppy ear and nodding', '처진 귀를 들고 고개를 끄덕이는 중'], ['Snacking on sunflower seeds', '해바라기씨 간식 먹는 중'], ['Reviewing seed word cards', '씨앗 단어 카드 복습하는 중'], ['Checking the horns in a hand mirror', '손거울로 뿔을 살펴보는 중'], ['Dozing off, then waking up', '꾸벅꾸벅 졸다 깨는 중'],
    /* 연결·카드 맞추기 */
    ['Shuffle the cards', '카드 섞기'], ['Pairs left', '남은 짝'], ['Hint (2)', '힌트 (2)'], ['Time', '시간'], ['Word cards', '낱말 카드'], ['Card, face down', '카드, 뒷면'], ['Remember the cards!', '카드를 기억해요!'], ['{0} wrong out of {1}', '{1}개 중 {0}개 틀림'], ['Combo ×{0}', '콤보 ×{0}'], ['Hint ({0})', '힌트 ({0})'], ['Shuffling…', '섞는 중…'], ['Other Games', '다른 게임'], ['Next Round', '다음 라운드'],
  ]);
  /* 한국어 → 영어 (화면에 보이는 한국어 안내문; 한국어가 앞에 적힌 줄은 영어 모드에서만 바뀜) */
  Lang.add([
    /* 마을 */
    ['내 섬마을', 'My Island Village'], ['의 섬마을', "'s Island Village"], ['이사하기', 'Move in'], ['함께 살 펫이 아직 없어요', 'No pet to live there yet'], ['이사는 곧 열려요', 'Moving opens soon'], ['이사하지 못했어요', "Couldn't move"],
    ['이 집으로 이사할까요?', 'Move into this house?'], ['{0} 함께 이 집으로 이사할까요?', 'Move into this house with {0}?'],
    ['집 분양받기', 'Get a house'], ['집 분양받기{0}', 'Get a house{0}'], ['여기에 분양받기 · 50코인', 'Get it here · 50 coins'], ['비어 있는 집터가 없어요', 'No empty lots left'], ['낡은 집을 분양받았어요.', 'You got an old house.'], ['코인이 모자라요', 'Not enough coins'],
    ['여기에는 집을 지을 수 없어요', "You can't build here"], ['다른 집과 너무 가까워요', 'Too close to another house'], ['그 집을 찾을 수 없어요', "Can't find that house"], ['친구 집에 가 있는 동안은 이사할 수 없어요', "You can't move while visiting a friend"],
    /* 한글 우박 · 대결 · 기타 */
    ['한글 우박', 'Hangul Hail'], ['게임 종료', 'Quit game'],
    ['승리', 'Victory'], ['패배', 'Defeat'], ['휴대폰에 설치하기', 'Install on your phone'],
    ['앱 안 브라우저', 'In-app browser'], ['링크 복사', 'Copy link'], ['그냥 여기서 할게요', 'Continue here'],
    ['일본어 음성 없음', 'No Japanese voice'], ['음성 없음', 'No voice'], ['뒤로 가기', 'Back'], ['단어 넘기기', 'Skip word'],
    ['새 카드', 'New card'], ['밥·물그릇', 'Food & water bowl'], ['간지러워!', 'That tickles!'],
    ['섞어서', 'Mixed'], ['표 크게 보기', 'Enlarge table'], ['복수 정답', 'Multiple answers'], ['전항 정답', 'All answers correct'], ['공식 정답', 'Official answer'], ['① ~ ⑤ 모두', 'All of ① – ⑤'],
    ['{0} · 제{1}회', '{0} · Exam {1}'], ['{0}년 제{1}회, {2}문항, 푼 문제 {3}, 맞힌 문제 {4}', '{0}, Exam {1}: {2} questions, {3} done, {4} correct'],
    ['여기로 가기', 'Go here'], ['확인 중', 'Checking'], ['연결 없음', 'Not connected'], ['상태 확인', 'Check status'],
    ['먼저 갈기', 'Plow first'], ['이미 심었어요', 'Already planted'],
      ['윷놀이', 'Yut'], ['고스톱', 'Go-Stop'], ['오목', 'Omok'], ['링고카드', 'LingoCard'],
  ]);

  /* 대조표 5 — 보석함 · 클럽 · 옷장 · 피크닉 · 햄스터 돌봄 · 퀘스트 · 순위 · 말풍선 · 상태 알림 등 (영어 → 한국어) */
  Lang.add([
    /* 공통 */
    ['Buy', '사기'], ['Sign in', '로그인'], ['Affection', '애정'], ['coins', '코인'], ['Play Games', '게임하기'], ['Korean games', '한국 게임'], ['+ FRIEND +', '+ 친구 +'], ['I have a pet', '이미 펫이 있어요'],
    ['Music off', '음악 끄기'], ['Music on', '음악 켜기'],
    ['Tip: {0}', '팁: {0}'], ['Food {0}%', '먹이 {0}%'], ['Water {0}%', '물 {0}%'], ['Cleanliness {0}%', '청결 {0}%'], ['Affection {0}%', '애정 {0}%'],
    ['Bathe {0}', '목욕 {0}'], ['Clean Room {0}', '방 청소 {0}'],
    ["Korea: your graduates' classroom in Seoul", '한국: 졸업한 펫들의 서울 교실'],
    ['Paw Up photocard', '포토카드 Paw Up'], ['Collected {0}', '{0} 모음'], ['Add to Album', '앨범에 넣기'],
    /* 퀘스트 · 순위 */
    ["Today's quests", '오늘의 퀘스트'], ['{0}: {1} of {2} done', '{0}: {2}개 중 {1}개 완료'], ['{0} Quests', '{0} 퀘스트'], ['+{0} XP', '+{0} 경험치'], ['{0} of {1} XP', '{0} / {1} 경험치'], ['{0} / {1} XP', '{0} / {1} XP'], ['Sign in to join', '로그인하고 참여하기'],
    ['Preview: {0}', '미리 듣기: {0}'],
    /* 보석함 */
    ['Jewel box', '보석함'], ['Close jewel box', '보석함 닫기'], ['Paw gem collection', '발바닥 보석 모음'], ['Box layout unavailable', '보석함 배치를 불러올 수 없어요'],
    ['Open {0} Jewel Box', '{0} 보석함 열기'], ['{0} of {1} gems collected', '보석 {1}개 중 {0}개 모음'], ['Unlocks at level {0}', '레벨 {0}에 열려요'],
    ['Level {0}, {1}, collected', '레벨 {0}, {1}, 모음'], ['Level {0}, {1}, not collected yet', '레벨 {0}, {1}, 아직 못 모음'],
    ['Pebble', '조약돌'], ['Stone', '돌'], ['Bronze', '청동'], ['Silver', '은'], ['Gold', '금'], ['Platinum', '백금'], ['Crystal', '크리스털'], ['Amber', '호박'], ['Jade', '옥'], ['Pearl', '진주'], ['Garnet', '석류석'], ['Amethyst', '자수정'], ['Topaz', '토파즈'], ['Opal', '오팔'], ['Aquamarine', '아쿠아마린'], ['Sapphire', '사파이어'], ['Emerald', '에메랄드'], ['Ruby', '루비'], ['Onyx', '오닉스'], ['Diamond', '다이아몬드'],
    /* 클럽 */
    ['Club', '클럽'], ['LingoPet Club', '링고펫 클럽'], ['Club music', '클럽 음악'], ['Mute club music', '클럽 음악 끄기'], ['Play club music', '클럽 음악 켜기'], ['Club music could not be loaded.', '클럽 음악을 불러오지 못했어요.'], ['Club storage', '클럽 보관함'], ['Club daily bonus', '클럽 출석 보너스'], ['Club Jackpot', '클럽 잭팟'],
    ['Hold and drag to move your pet', '길게 눌러 끌어서 펫을 옮겨요'], ['Move or store', '옮기기 · 보관'], ['Finish moving furniture', '가구 옮기기 끝내기'], ['The club could not be opened.', '클럽을 열 수 없어요.'], ['Could not store this item.', '이 아이템을 보관하지 못했어요.'], ['Could not place this item.', '이 아이템을 놓지 못했어요.'], ['Could not move this item.', '이 아이템을 옮기지 못했어요.'], ['Could not move your pet.', '펫을 옮기지 못했어요.'], ['Mirror setting not saved', '거울 설정을 저장하지 못했어요'], ['Could not sync the club. Try again when connected.', '클럽을 동기화하지 못했어요. 연결되면 다시 해 주세요.'], ['Could not load roulette art', '룰렛 그림을 불러오지 못했어요'], ['Could not load', '불러오지 못했어요'],
    ['Prize Wheel', '행운의 룰렛'], ['Mirror Ball', '미러볼'], ['Dance Stage', '댄스 무대'], ['Slot Machine', '슬롯머신'], ['Dance Pole', '댄스 폴'], ['+{!0} coins', '+{0}코인'], ['{!0} coins', '{0}코인'],
    /* 옷장 */
    ['Accessories', '액세서리'], ['Outfits', '의상'], ['Try on', '입어 보기'], ['Reload outfits', '의상 다시 불러오기'], ['Outfits are unavailable', '의상을 쓸 수 없어요'], ['Outfit image failed to load', '의상 그림을 불러오지 못했어요'],
    /* 피크닉 */
    ['Open the bottle letter', '유리병 편지 열기'], ['Catch the shooting star', '별똥별 잡기'], ['Campsite', '캠핑장'], ['Furniture theme', '가구 테마'], ['Crab', '게'], ['Crab, 10 coins', '게, 10코인'], ['Goose gift', '거위 선물'], ['Original Red', '베이직'],
    /* 햄스터 돌봄 */
    ['Plain Food Bowl', '기본 먹이 그릇'], ['A single dish for dry hamster food.', '마른 햄스터 먹이를 담는 접시예요.'], ['Plain Water Bottle', '기본 물병'], ['Could not load care artwork', '돌봄 그림을 불러오지 못했어요'],
      /* 날짜 (짧은 달 이름 + 연도) */
    ['Jan {!0}, {!1}', '{1}년 1월 {0}일'], ['Feb {!0}, {!1}', '{1}년 2월 {0}일'], ['Mar {!0}, {!1}', '{1}년 3월 {0}일'], ['Apr {!0}, {!1}', '{1}년 4월 {0}일'], ['May {!0}, {!1}', '{1}년 5월 {0}일'], ['Jun {!0}, {!1}', '{1}년 6월 {0}일'], ['Jul {!0}, {!1}', '{1}년 7월 {0}일'], ['Aug {!0}, {!1}', '{1}년 8월 {0}일'], ['Sep {!0}, {!1}', '{1}년 9월 {0}일'], ['Oct {!0}, {!1}', '{1}년 10월 {0}일'], ['Nov {!0}, {!1}', '{1}년 11월 {0}일'], ['Dec {!0}, {!1}', '{1}년 12월 {0}일'],
    ['Lv.{0} {1}', 'Lv.{0} {1}'], ['Lv.{0}', 'Lv.{0}'],
      ['Pinyin', '병음'],
    ]);
  /* 한국어 → 영어: 품종 이름 (게임 창의 선택지·그림 설명) */
  Lang.add([
    ['말티즈', 'Maltese'], ['랙돌', 'Ragdoll'], ['롭이어 토끼', 'Lop-eared Rabbit'], ['이탈리안 그레이하운드', 'Italian Greyhound'], ['시추', 'Shih Tzu'], ['시츄', 'Shih Tzu'], ['포메라니안', 'Pomeranian'], ['골든 리트리버', 'Golden Retriever'], ['요크셔테리어', 'Yorkshire Terrier'], ['잭 러셀 테리어', 'Jack Russell Terrier'], ['치와와', 'Chihuahua'], ['화이트 푸들', 'White Poodle'], ['코리안 쇼트헤어', 'Korean Shorthair'], ['브리티시 쇼트헤어', 'British Shorthair'], ['샴', 'Siamese'], ['미니렉스 토끼', 'Mini Rex Rabbit'], ['골든햄스터', 'Golden Hamster'], ['골든 햄스터', 'Golden Hamster'], ['정글리안 햄스터', 'Djungarian Hamster'], ['기린', 'Giraffe'], ['나무늘보', 'Sloth'], ['카피바라', 'Capybara'], ['판다', 'Panda'], ['레서판다', 'Red Panda'], ['뾰족귀 토끼', 'Pointy-eared Rabbit'], ['치즈 태비', 'Cheese Tabby'],
    ['Choose my pet, {0}', '내 펫 고르기, {0}'], ['Choose my pet, {0}', 'Choose my pet, {0}', 'both'],
      /* 상점 상품 이름 (테마 이름 + 종류) */
    ['{0} Dog House', '{0} 강아지 집'], ['{0} Cat House', '{0} 고양이 집'], ['{0} Water Bottle', '{0} 물병'], ['{0} Sand Bath', '{0} 모래 목욕'], ['{0} Display Cabinet', '{0} 전시장'], ['{0} Jewel Box', '{0} 보석함'], ['{0} Toy Box', '{0} 장난감 상자'], ['{0} Bowl Set', '{0} 그릇 세트'], ['{0} Food Bowl', '{0} 밥그릇'], ['{0} Hay Feeder', '{0} 건초 먹이통'], ['{0} Litter Box', '{0} 화장실'], ['{0} Cat Tower', '{0} 캣타워'], ['{0} House', '{0} 집'], ['{0} Bed', '{0} 침대'], ['{0} Tunnel', '{0} 터널'], ['{0} Wheel', '{0} 쳇바퀴'], ['{0} Scratcher', '{0} 스크래처'], ['{0} Rug', '{0} 러그'], ['{0} Lamp', '{0} 램프'], ['{0} Toy', '{0} 장난감'],
    ['Free', '무료'], ['Get', '받기'], ['Get {0} for free', '{0} 무료로 받기'], ['{0} is in your room. Move it', '{0}, 방에 있어요. 눌러서 옮겨요'], ['Affection +{!0} each play', '놀 때마다 애정 +{0}'],
    ['Big Stretch photocard', '포토카드 Big Stretch'], ['{0} photocard', '포토카드 {0}'],
      ['Paw Jewel Box', '발바닥 보석함'],
  ]);

  /* 대조표 6 — 꾸미기 상점(벽지·바닥·문·마당 놀이기구 이름) · 앨범 · 통계 달력 · 용언 활용 연습 · 중국어·일본어 주제 이름 등 (영어 → 한국어) */
  Lang.add([
    /* 테마 이름이 앞에 붙은 상품 이름 ("Gothic Swing", "Old Room Wallpaper", "Cozy Oak doors") — 앞 테마만 한국어로, 뒤는 다시 사전에서 */
    ...[['Old Room', '낡은 방'], ['Cozy Oak', '오크'], ['Ribbon Palace', '리본 궁전'], ['Lavender Dream', '라벤더 드림'], ['Forest Cottage', '머쉬룸'], ['Moon Station', '달 기지'],
      ['Modern City', '모던 시티'], ['Gothic', '고딕'], ['Baroque', '바로크'], ['Hanok Palace', '한옥 궁궐'], ['Classic Royal', '클래식 로열'], ['Brick Pop', '브릭 팝'],
      ['Cozy Cabin', '통나무집'], ['Pure White', '퓨어 화이트'], ['Jungle Haven', '정글 헤이븐'], ['Basic', '기본'], ['Princess', '프린세스'], ['Space', '우주']
    ].map(([en, ko]) => [en + ' {0}', ko + ' {0}']),
    ['doors', '문'], ['Wallpaper', '벽지'], ['Floor', '바닥'],
    ['{0} is out at your {1}', '{0}, {1}에 나와 있어요'],
    ['Stop preview: {0}', '미리 듣기 중지: {0}'],
    ['{0} needs a bowl first.', '{0}에게 먼저 그릇이 필요해요.'],
    ['Paw', '발바닥'], ['Wear {0}', '{0} 꾸미기'], ['Take off {0}', '{0} 벗기'], ['Enter', '엔터'], ['Finish to earn {!0} coins', '끝까지 하면 {0}코인'], ['Completed', '완료'], ['In progress', '진행 중'], ['Character {0}', '글자 {0}'], ['Loading', '불러오는 중'], ['Vacuum', '청소기'], ['Dust', '먼지'], ['Cleaning steps', '청소 단계'], ['Cancel cleaning', '청소 취소'],

    /* 앨범 */
    ['All cards', '전체 카드'], ['{!0} star', '별 {0}개'], ['No cards of this rarity yet.', '이 등급 카드가 아직 없어요.'], ['{0}, {!1} star', '{0}, 별 {1}개'],


    /* 용언 활용 연습 */
    ['Choose Words + Ending', '단어 + 어미 고르기'], ['Endings', '어미'],
    ['Countries', '나라'], ['Jobs', '직업'], ['Basic Verbs', '기본 동사'], ['Advanced Verbs', '심화 동사'], ['Adjectives', '형용사'], ['ㅂ Adjectives', 'ㅂ 형용사'],
    ['To Be', '이다'], ['Not To Be', '아니다'], ['There Is / Isn’t', '있다 / 없다'], ['Present', '현재'], ['Go / Come', '가다 / 오다'], ['At a Place', '장소에서'],
    ['Future', '미래'], ['Past', '과거'], ['ㅂ Irregular', 'ㅂ 불규칙'],
    ['After Vowel', '모음 뒤'], ['After Consonant', '자음 뒤'], ['Choose the action that fits best.', '어울리는 행동을 골라요.'],
    ['{0} / {1} right on the first try', '한 번에 맞힌 문제 {0} / {1}'],

    /* 중국어 단어 목차 */
    ['{0}, {1} words', '{0}, 단어 {1}개'], ['{0}, {1} topics', '{0}, 주제 {1}개'],
  ]);

  /* 먼저 맞춰 봐야 하는 모양 (앞에서 이미 비슷한 모양이 있어도 이쪽이 이김) */
  Lang.add([
    /* 통계 달력 (칸마다 읽어 주는 글) */
    ['{0}, streak', '{0}, 연속 달성'], ['{0}: no study', '{0}: 공부 안 함'], ['{0}: {1} in the app, {2} coins earned', '{0}: 앱 사용 {1}, 코인 {2}개 획득'], ['{0}, today', '{0}, 오늘'],
    ['Move {0} Jewel Box', '{0} 보석함 이동'], ['Store {0} Jewel Box', '{0} 보석함 보관'],
    ['Place {0}', '{0} 설치'], ['Move {0}', '{0} 이동'],
  ], { front: true });

