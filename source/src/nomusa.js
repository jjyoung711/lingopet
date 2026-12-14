  /* ═════════ 307단계: 공인노무사 1차 기출 — Exam › 노무사 ═════════
     · 과목 다섯(영역별): 노동법(1) · 노동법(2) · 민법 · 사회보험법 · 경영학개론 — 2022~2026 (제31~35회) 과목마다 170문항
     · 문제은행: nomusa/<과목>.json (+ 표가 있는 문항만 nomusa/tab/<과목>/<연도>-<순번>.webp)
       build/nomusa_tools/extract_text.py + render_tables.py — 사용자가 타이핑해 준 문제 텍스트(.txt)와 텍스트판 해설 PDF에서 뽑음
       문제 = 글자(q 발문 · bx 보기 상자 · op 선택지 다섯) · 표 = 폰 폭에 맞춘 그림(누르면 크게)
       정답 = 큐넷 최종정답(복수정답·전항정답 포함) · 해설·현행 확인·근거 링크 = 같은 자료
     · 흐름은 토익 Part 5와 같음: 과목 → 연도(또는 섞어서 20) → 한 문제씩 · 답하면 정답과 해설 · 틀리면 오답 노트 · 맞히면 코인 */
  const Nomusa = (() => {
    const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
    const X = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const SUBJ = [
      { k: 'l1', name: '노동법(1)', th: 'Ⅰ' },
      { k: 'l2', name: '노동법(2)', th: 'Ⅱ' },
      { k: 'cv', name: '민법', th: '민' },
      { k: 'si', name: '사회보험법', th: '사' },
      { k: 'bz', name: '경영학개론', th: '경' },
    ];
    const ROUND = { 2026: 35, 2025: 34, 2024: 33, 2023: 32, 2022: 31 };
    const CIRC = ['①', '②', '③', '④', '⑤'];
    const MIX = 20;
    const svg = (d, w = '2.6') => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    const IC = {
      chev: svg('<path d="M9 5l7 7-7 7"/>'),
      note: svg('<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4M10 12h6M10 16h6"/>', '2.2'),
      mix: svg('<path d="M4 7h3l10 10h3M4 17h3l3-3M14 10l3-3h3M17 4l3 3-3 3M17 14l3 3-3 3"/>', '2.2'),
      go: svg('<path d="M9 5l7 7-7 7"/>'),
      zoom: svg('<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5M11 8v6M8 11h6"/>', '2.2'),
      x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    };

    /* ───────── 자료 (과목을 열 때만 받음) ───────── */
    const DATA = {}, loading = {};
    function load(k) {
      if (DATA[k]) return Promise.resolve(DATA[k]);
      if (loading[k]) return loading[k];
      loading[k] = fetch(`nomusa/${k}.json`).then((r) => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then((j) => {
        const items = (j && j.items) || []; if (!items.length) throw new Error('empty');
        DATA[k] = { name: j.name, list: items, byId: new Map(items.map((x) => [x.id, x])) };
        return DATA[k];
      }).catch((e) => { loading[k] = null; throw e; });
      return loading[k];
    }
    function loadingBox(v, ks, then) {
      const box = el('div', 'en-load', '<span class="en-dot"></span>'); v.appendChild(box);
      Promise.all(ks.map(load)).then(() => { box.remove(); then(); }).catch(() => {
        box.innerHTML = '<button class="ghost en-retry" type="button">Retry</button>';
        box.querySelector('button').addEventListener('click', () => { Sound.tap(); Shell.reload(); });
      });
    }

    /* ───────── 기록: 푼 문제 · 맞힌 문제 · 오답 노트 (계정과 같이 저장) ───────── */
    const kvGet = (k) => { try { return Pet.kv.get('exam:nomu:' + k); } catch (e) { return null; } };
    const kvSet = (k, v) => { try { Pet.kv.set('exam:nomu:' + k, v); } catch (e) { /* 무시 */ } };
    const Set1 = (name) => ({
      of(k) { const s = kvGet(name + ':' + k); return new Set(s ? s.split(',').filter(Boolean) : []); },
      add(k, id) { const s = this.of(k); if (s.has(id)) return; s.add(id); kvSet(name + ':' + k, [...s].join(',')); },
      del(k, id) { const s = this.of(k); if (!s.delete(id)) return; kvSet(name + ':' + k, [...s].join(',')); },
    });
    const Seen = Set1('seen'), Right = Set1('right');
    const Wrong = {
      all() { try { const v = JSON.parse(kvGet('wrong') || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } },
      put(L) { kvSet('wrong', JSON.stringify(L.slice(0, 600))); },
      add(r) { const L = this.all().filter((x) => x.id !== r.id); L.unshift(Object.assign({ t: Date.now() }, r)); this.put(L); },
      del(id) { const L = this.all(), M = L.filter((x) => x.id !== id); if (M.length !== L.length) this.put(M); },
      count(k) { return this.all().filter((x) => !k || x.k === k).length; },
    };
    const subjOf = (id) => SUBJ.find((s) => id.startsWith(s.k + '-'));

    /* ───────── 코인: 맞힌 문제마다 1 (틀리면 없음) ───────── */
    const sess = Date.now().toString(36) + Math.random().toString(36).slice(2, 5); let seq = 0;
    function pay(ok) {
      const id = `nomu:${sess}:${++seq}`;
      try {
        if (ok) { try { Cheer.hit({ game: 'exam-nomu', app: 'exam' }); } catch (e) { /* 무시 */ } return Pet.judge(id + ':r', 'right', 'exam-nomu', 'Exam · 노무사', 1); }
        return Pet.judge(id + ':p', 'wrong', 'exam-nomu', 'Exam · 노무사');      // 틀리면 코인 없음 (오답 기록만)
      } catch (e) { return null; }
    }

    /* ───────── 화면: 노무사 — 과목 다섯 + 오답 노트(제목 줄 오른쪽) ───────── */
    function noteTool() {
      const n = Wrong.count(), b = el('button', 'icon-btn tc-note-tool', `${IC.note}${n ? `<span class="tc-nn">${n > 99 ? '99+' : n}</span>` : ''}`);
      b.type = 'button'; b.setAttribute('aria-label', 'Wrong answers' + (n ? ', ' + n : '')); b.title = 'Wrong answers';
      b.addEventListener('click', () => { Sound.tap(); Shell.go(Note, {}); });
      Shell.tools(b);
    }
    const Home = {      // (이름 Hub는 앱의 한국어 홈과 겹쳐 설치기가 헷갈림)
      id: 'nomusa',
      mount(v) {
        Shell.title('노무사'); Shell.back(() => Shell.go(Toeic.Exams)); Sound.song('calm');
        v.classList.add('scroll', 'nt'); noteTool();
        const wrap = el('section', 'hk-levels en-lvs nm-hub', '<ul class="hk-rows hk-lvs"></ul>'), ul = wrap.querySelector('ul');
        SUBJ.forEach((s, i) => {
          const n = Seen.of(s.k).size;
          const li = el('li'), b = el('button', 'hk-row hk-lv nm-sub nm-' + s.k, `<span class="hk-lth en-lvn nm-th">${s.th}</span><span class="hk-ll">${s.name}<small class="nm-pg"><i style="width:${(n / 170 * 100).toFixed(1)}%"></i></small></span><i class="hk-mk" aria-hidden="true">${IC.chev}</i>`);
          b.type = 'button'; b.dataset.k = s.k; b.style.setProperty('--i', i); b.setAttribute('aria-label', `${s.name}, ${n} / 170`);
          b.addEventListener('click', () => { Sound.tap(); Shell.go(Subject, { k: s.k }); });
          li.appendChild(b); ul.appendChild(li);
        });
        v.appendChild(wrap);
        v.appendChild(el('p', 'nm-src', '<a href="https://www.q-net.or.kr/cst003.do?id=cst00309&gSite=L&gId=05" target="_blank" rel="noopener">Q-Net 공인노무사 1차 기출 · 공공누리 제1유형</a>'));
      },
    };

    /* ───────── 화면: 과목 — 섞어서 20 · 연도별 (2026 → 2022) ───────── */
    const Subject = {
      id: 'nomusa-subject',
      mount(v, arg) {
        const s = SUBJ.find((x) => x.k === (arg && arg.k)) || SUBJ[0];
        Shell.title(s.name); Shell.back(() => Shell.go(Home)); Sound.song('calm');
        v.classList.add('scroll', 'nt'); noteTool();
        loadingBox(v, [s.k], () => {
          const D = DATA[s.k], seen = Seen.of(s.k), right = Right.of(s.k);
          const wrap = el('section', 'hk-levels en-lvs nm-years', '<ul class="hk-rows hk-lvs"></ul>'), ul = wrap.querySelector('ul');
          const row = (cls, th, name, sub, frac, i, go) => {
            const li = el('li'), b = el('button', 'hk-row hk-lv ' + cls, `<span class="hk-lth en-lvn nm-th">${th}</span><span class="hk-ll">${name}<small>${sub}</small>${frac == null ? '' : `<small class="nm-pg"><i style="width:${(frac * 100).toFixed(1)}%"></i></small>`}</span><i class="hk-mk" aria-hidden="true">${IC.chev}</i>`);
            b.type = 'button'; b.style.setProperty('--i', i); b.addEventListener('click', () => { Sound.tap(); go(); });
            li.appendChild(b); ul.appendChild(li); return b;
          };
          row('nm-mix nm-' + s.k, IC.mix, '섞어서 ' + MIX, '', null, 0, () => Shell.go(Quiz, { k: s.k, set: 'mix' }));
          [2026, 2025, 2024, 2023, 2022].forEach((y, i) => {
            const its = D.list.filter((x) => x.y === y), n = its.filter((x) => seen.has(x.id)).length, ok = its.filter((x) => right.has(x.id)).length;
            const b = row('nm-y nm-' + s.k, String(y).slice(2), `${y} · 제${ROUND[y]}회`, n ? `${ok} / ${its.length}` : `${its.length}`, n / its.length, i + 1, () => Shell.go(Quiz, { k: s.k, set: String(y) }));
            b.setAttribute('aria-label', `${y}년 제${ROUND[y]}회, ${its.length}문항, 푼 문제 ${n}, 맞힌 문제 ${ok}`);
          });
          v.appendChild(wrap);
        });
      },
    };

    /* ───────── 한 문제 그리기 · 해설 ───────── */
    const ansText = (q) => (q.all ? '① ~ ⑤ 모두' : q.ans.map((a) => CIRC[a - 1]).join(' · '));
    function whyHTML(q) {
      const tag = q.kind === 'multi' ? '<em class="nm-tag">복수 정답</em>' : q.kind === 'all' ? '<em class="nm-tag">전항 정답</em>' : '';
      const refs = (q.refs || []).map((r) => (r.u ? `<a href="${X(r.u)}" target="_blank" rel="noopener">${X(r.t)} ↗</a>` : `<span>${X(r.t)}</span>`)).join('');
      return `<div class="nm-ex">
        <p class="nm-ans"><span>공식 정답</span><b>${ansText(q)}</b>${tag}${q.qnet ? `<a href="${X(q.qnet)}" target="_blank" rel="noopener">큐넷 최종정답 ↗</a>` : ''}</p>
        ${q.title ? `<h4>${X(q.title)}</h4>` : ''}
        ${(q.body || []).map((p) => `<p>${X(p)}</p>`).join('')}
        ${q.pts && q.pts.length ? `<ul>${q.pts.map((p) => `<li>${X(p)}</li>`).join('')}</ul>` : ''}
        ${q.now && q.now.length ? `<div class="nm-now"><b>현행 확인 · 2026.12.10.</b><p>${q.now.map(X).join(' ')}</p></div>` : ''}
        ${refs ? `<div class="nm-refs"><b>근거·참고</b>${refs}</div>` : ''}
      </div>`;
    }
    const metaOf = (q) => `${q.y} · 제${q.r}회 · ${q.ses ? q.ses + ' ' : ''}원문 ${q.no}번`;
    /* 문제 글자: 발문 → 보기 상자(이어진 줄끼리 한 상자) · 표 그림(누르면 크게) */
    function stemHTML(q) {
      const tab = (i) => { const t = (q.tab || [])[i]; return t ? `<button class="nm-tab" type="button" data-src="${X(t.img)}" aria-label="표 크게 보기"><img src="${X(t.img)}"${t.w ? ` width="${t.w}" height="${t.h}"` : ''} alt="표"><i>${IC.zoom}</i></button>` : ''; };
      let h = `<p class="nm-stem">${X(q.q)}</p>`, run = [];
      const flush = () => { if (run.length) h += `<div class="nm-box">${run.map((t) => `<p>${X(t)}</p>`).join('')}</div>`; run = []; };
      (q.bx || []).forEach((x) => { if (typeof x === 'string') run.push(x); else { flush(); h += tab(x.tab); } });
      flush();
      return h;
    }
    function bindTabs(root) { root.querySelectorAll('.nm-tab').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); Sound.tap(); zoom(b.dataset.src); })); }
    function zoom(src) {      // 표 크게 (두 손가락으로 더 키우기 · 누르면 더 크게 · X로 닫기)
      const o = el('div', 'nm-zoom', `<button class="nm-zx" type="button" aria-label="닫기">${IC.x}</button><div class="nm-zs"><img src="${X(src)}" alt="표"></div>`);
      const close = () => { o.remove(); document.removeEventListener('keydown', esc); };
      const esc = (e) => { if (e.key === 'Escape') close(); };
      o.querySelector('.nm-zx').addEventListener('click', close);
      o.querySelector('img').addEventListener('click', (e) => { e.currentTarget.classList.toggle('big'); });
      document.addEventListener('keydown', esc); document.body.appendChild(o);
    }
    function waitNext(box, fn) {
      const b = el('button', 'cta tc-next', `Next${IC.go}`); b.type = 'button';
      let done = false; const go = () => { if (done) return; done = true; Sound.tap(); fn(); };
      b.addEventListener('click', go); box.appendChild(b);
      setTimeout(() => { if (!done && b.isConnected) b.focus({ preventScroll: true }); }, 60);
      return { go };
    }

    /* ───────── 화면: 문제 풀기 (연도 순서대로 · 섞어서 · 오답 다시) ───────── */
    const Quiz = (() => {
      let G = null;
      function mount(v, arg) {
        arg = arg || {};
        const retry = !!arg.retry, s = SUBJ.find((x) => x.k === arg.k);
        Shell.title(retry ? 'Wrong Answers' : s ? s.name : '노무사');
        Shell.back(() => Shell.go(retry ? Note : Subject, retry ? {} : { k: arg.k })); Sound.song('calm');
        const ks = retry ? [...new Set(Wrong.all().map((w) => w.k))].filter((k) => SUBJ.some((x) => x.k === k)) : [arg.k];
        loadingBox(v, ks.length ? ks : [SUBJ[0].k], () => start(v, arg));
      }
      function start(v, arg) {
        let items;
        if (arg.retry) items = Wrong.all().filter((w) => !arg.k || w.k === arg.k).slice(0, MIX).map((w) => DATA[w.k] && DATA[w.k].byId.get(w.id)).filter(Boolean);
        else if (arg.set === 'mix') {
          const D = DATA[arg.k], seen = Seen.of(arg.k), pool = D.list.filter((x) => !seen.has(x.id));
          const pick = (L) => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
          items = pick(pool).slice(0, MIX); if (items.length < MIX) items = items.concat(pick(D.list.filter((x) => !items.includes(x))).slice(0, MIX - items.length));
        } else {
          const L = DATA[arg.k].list.filter((x) => String(x.y) === arg.set), seen = Seen.of(arg.k);
          const at = Math.max(0, L.findIndex((x) => !seen.has(x.id)));      // 안 푼 첫 문제부터 (다 풀었으면 처음부터)
          items = L.slice(at).concat(L.slice(0, at));
        }
        if (!items.length) { Shell.go(arg.retry ? Note : Home, {}); return; }
        try { CoinFx.restart(); } catch (e) { /* 무시 */ }
        const prog = progressBar(); Shell.sub(prog.el);
        G = { v, arg, items, i: 0, right: 0, misses: [], prog, lock: false };
        v.classList.add('scroll', 'nt'); v.replaceChildren(el('section', 'nm-q'));
        show();
      }
      function show() {
        const g = G, q = g.items[g.i], box = g.v.querySelector('.nm-q');
        g.lock = false; g.prog.set(g.i + 1, g.items.length, g.i);
        const card = el('div', 'nm-slide', `<p class="nm-meta"><span>${X(metaOf(q))}</span>${g.arg.retry || g.arg.set === 'mix' ? `<em>${X((subjOf(q.id) || {}).name || '')}</em>` : ''}</p>
          ${stemHTML(q)}
          <div class="nm-opts" role="group" aria-label="선택지">${CIRC.map((c, i) => `<button type="button" class="nm-opt" data-i="${i + 1}" style="--i:${i}"><b>${c}</b><span>${X((q.op || [])[i] || '')}</span></button>`).join('')}</div>
          <div class="nm-fb" aria-live="polite"></div>`);
        const old = box.querySelector('.nm-slide');
        if (old) { old.classList.add('out'); setTimeout(() => old.remove(), 260); }
        box.appendChild(card); g.v.scrollTop = 0;
        bindTabs(card);
        card.querySelectorAll('.nm-opt').forEach((b) => b.addEventListener('click', () => answer(+b.dataset.i)));
      }
      function answer(i) {
        const g = G; if (!g || g.lock) return; g.lock = true;
        const q = g.items[g.i], card = g.v.querySelector('.nm-slide:not(.out)'), k = (subjOf(q.id) || {}).k;
        const ok = q.all || q.ans.includes(i);
        const bs = card.querySelectorAll('.nm-opt'); card.classList.add('done');
        bs.forEach((b) => { const n = +b.dataset.i; if (q.all || q.ans.includes(n)) b.classList.add('right'); });
        if (!ok) bs[i - 1].classList.add('wrong');
        Seen.add(k, q.id);
        const fb = card.querySelector('.nm-fb');
        if (ok) {
          g.right++; Right.add(k, q.id); Wrong.del(q.id); try { Sound.success ? Sound.success() : Sound.chime(); } catch (e) { /* 무시 */ }
          fb.innerHTML = '<b class="tc-ok">Correct!</b>' + whyHTML(q); pay(true);
        } else {
          try { Sound.fail ? Sound.fail() : Sound.error(); } catch (e) { /* 무시 */ }
          fb.innerHTML = whyHTML(q); Right.del(k, q.id); Wrong.add({ id: q.id, k, you: i }); g.misses.push(q); pay(false);
        }
        g.nx = waitNext(fb, next);
      }
      function next() {
        const g = G; if (!g) return;
        g.i++;
        if (g.i < g.items.length) { show(); return; }
        G = null; Shell.sub();
        const fin = el('section', 'fin tc-fin', `<h2>Done!</h2><p class="tc-score"><b>${g.right}</b><span>/ ${g.items.length}</span></p>
          ${g.misses.length ? `<ol class="tc-ml nm-ml">${g.misses.map((q, j) => `<li style="--i:${Math.min(j, 10)}"><b>${X(metaOf(q))}</b><span>${X(q.title || '')}</span><em>${ansText(q)}</em></li>`).join('')}</ol>` : ''}
          <div class="btns"><button class="cta" type="button" data-a="again">${g.arg.retry ? 'Retry' : g.arg.set === 'mix' ? 'Next ' + MIX : 'Again'}</button>${Wrong.count() ? `<button class="ghost" type="button" data-a="note">${IC.note}Wrong Answers</button>` : ''}</div>`);
        fin.querySelector('[data-a="again"]').addEventListener('click', () => { Sound.tap(); Shell.go(Quiz, g.arg); });
        const nb = fin.querySelector('[data-a="note"]'); if (nb) nb.addEventListener('click', () => { Sound.tap(); Shell.go(Note, {}); });
        if (g.arg.retry && !Wrong.count()) fin.querySelector('[data-a="again"]').remove();
        g.v.replaceChildren(fin);
        try { CoinFx.attach(fin, fin.querySelector('.tc-score').nextSibling, fin); CoinFx.fanfare(); } catch (e) { try { Sound.fanfare(); } catch (e2) { /* 무시 */ } }
      }
      function key(e) {
        if (!G || e.metaKey || e.ctrlKey || e.altKey) return;
        const i = '12345'.indexOf(e.key);
        if (i >= 0 && !G.lock) { e.preventDefault(); answer(i + 1); } else if ((e.key === 'Enter' || e.key === ' ') && G.lock && G.nx) { e.preventDefault(); G.nx.go(); }
      }
      return {
        id: 'nomusa-quiz',
        mount(v, arg) { document.addEventListener('keydown', key); mount(v, arg); },
        unmount() { document.removeEventListener('keydown', key); G = null; Shell.sub(); document.querySelectorAll('.nm-zoom').forEach((x) => x.remove()); },
      };
    })();

    /* ───────── 화면: 오답 노트 (과목별 · 누르면 해설 · 다시 풀기) ───────── */
    const Note = {
      id: 'nomusa-note',
      mount(v) {
        Shell.title('Wrong Answers'); Shell.back(() => Shell.go(Home)); Sound.song('calm');
        v.classList.add('scroll', 'nt');
        const L = Wrong.all();
        if (!L.length) { v.appendChild(el('p', 'tc-empty', '0')); return; }
        const ks = [...new Set(L.map((w) => w.k))];
        loadingBox(v, ks, () => {
          const top = el('div', 'btns nm-note-go', `<button class="cta" type="button">Retry ${Math.min(MIX, L.length)}</button>`);
          top.querySelector('button').addEventListener('click', () => { Sound.tap(); Shell.go(Quiz, { retry: true }); });
          v.appendChild(top);
          SUBJ.forEach((s) => {
            const mine = L.filter((w) => w.k === s.k); if (!mine.length) return;
            const sec = el('section', 'nm-ng', `<h3>${s.name}<small>${mine.length}</small></h3>`);
            mine.forEach((w) => {
              const q = DATA[s.k].byId.get(w.id); if (!q) return;
              const d = el('details', 'nm-ni', `<summary><b>${X(metaOf(q))}</b><span>${X(q.title || '')}</span><em><s>${CIRC[(w.you || 1) - 1]}</s> ${ansText(q)}</em></summary><div class="nm-nq">${stemHTML(q)}<ol class="nm-nop">${CIRC.map((c, i) => `<li class="${q.all || q.ans.includes(i + 1) ? 'ok' : i + 1 === w.you ? 'no' : ''}"><b>${c}</b><span>${X((q.op || [])[i] || '')}</span></li>`).join('')}</ol></div>${whyHTML(q)}`);
              bindTabs(d); sec.appendChild(d);
            });
            v.appendChild(sec);
          });
        });
      },
    };

    try { window.__nomusa = { load, Wrong, Seen, Right, get D() { return DATA; }, go: (k, set) => Shell.go(Quiz, { k, set }) }; } catch (e) { /* 무시 */ }      // 확인용
    return { SUBJ, Hub: Home, Subject, Quiz, Note, load, Wrong, Seen, get D() { return DATA; } };
  })();
