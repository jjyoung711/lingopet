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
