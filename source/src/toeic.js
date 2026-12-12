  /* ═════════ 278단계: TOEIC Reading — English › By Exam › TOEIC ═════════
     · 두 갈래: Incomplete Sentences (Part 5, 한 판 30문제) · Reading Comprehension (Part 6 Text Completion + Part 7, 한 판 10지문)
     · 문제은행: toeic/p5.json · toeic/rc.json (build/make_toeic.py — 이 앱을 위해 새로 쓴 문제, 시중 문제를 옮기지 않음). 화면을 열 때만 받음
     · 다음 판에는 아직 안 푼 문제부터 (다 풀면 처음부터 다시 섞음). 푼 기록 = Pet.kv 'en:toeic:seen5' · 'en:toeic:seenR' (계정과 함께 저장)
     · 틀린 문제 → 오답 노트 (Pet.kv 'en:toeic:wrong', 최근 400개). 오답 노트에서 다시 풀어 맞히면 노트에서 빠짐
     · 코인: 푼 문제마다 +1 — 맞아도 틀려도 (다시 풀기도 +1) — Pet.judge (퀘스트·통계·끝 화면 코인 연출과 같은 길)
     · 퀴즈 리듬: 맞으면 Correct! → 0.85초 뒤 다음 · 틀리면 정답과 짧은 해설 → 2.6초 뒤 다음 (화면을 누르면 바로) */
  const Toeic = (() => {
    const N5 = 30, NRC = 10, WRONG_MAX = 400;
    const NEXT_OK = 850;      // 280단계: 틀리면 자동으로 넘어가지 않음 (Next)
    const X = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
    const svg = (p, extra) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra || ''}>${p}</svg>`;
    const IC = {
      exam: svg('<path d="M3 9l9-4.5L21 9l-9 4.5z" fill="currentColor" stroke="none"/><path d="M6.5 11v4.6c1.4 1.5 3.3 2.3 5.5 2.3s4.1-.8 5.5-2.3V11"/><path d="M21 9v5.5"/>', ' stroke-width="2.3"'),
      p5: svg('<path d="M4 7h16M4 12h4M16 12h4M4 17h11"/><rect x="9.5" y="9.6" width="5" height="4.8" rx="1.2" fill="currentColor" stroke="none"/>', ' stroke-width="2.4"'),
      rc: svg('<path d="M6 3.5h8.5L19 8v12.5H6z"/><path d="M14 3.5V8h5"/><path d="M9 12h7M9 15.5h7M9 19h4"/>', ' stroke-width="2.2"'),
      note: svg('<rect x="5" y="3" width="14.5" height="18" rx="2.6" fill="currentColor" stroke="none"/><path d="M3.4 7.5h3.2M3.4 12h3.2M3.4 16.5h3.2" stroke-width="2"/><path d="M10 8.2h6M10 12h6M10 15.8h3.4" stroke="#fff" stroke-width="2"/>'),
      chev: svg('<path d="M9 5l7 7-7 7"/>', ' stroke-width="2.6"'),
      go: svg('<path d="M9 5l7 7-7 7"/>', ' stroke-width="2.6"'),
      x: svg('<path d="M6 6l12 12M18 6L6 18"/>', ' stroke-width="2.6"'),
      check: svg('<path d="M5 12.5l4.2 4.2L19 7"/>', ' stroke-width="3"'),
      again: svg('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/>', ' stroke-width="2.4"'),
      doc: svg('<path d="M6 3.5h8.5L19 8v12.5H6z"/><path d="M14 3.5V8h5"/>'),
    };
    const KIND = { 5: 'p5', r: 'rc' };
    const GAME = { 5: 'toeic-p5', r: 'toeic-rc' };
    const GNAME = { 5: 'English · TOEIC Part 5', r: 'English · TOEIC Part 6–7' };

    /* ───────── 자료 (열 때만 받음) ───────── */
    const DATA = { 5: null, r: null }, loading = {};
    function load(part) {
      if (DATA[part]) return Promise.resolve(DATA[part]);
      if (loading[part]) return loading[part];
      const ac = typeof AbortController !== 'undefined' ? new AbortController() : null, t = ac ? setTimeout(() => ac.abort(), 15000) : 0;
      loading[part] = fetch(`toeic/${KIND[part]}.json`, ac ? { signal: ac.signal } : undefined).then((r) => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
        .then((j) => {
          const items = (j && j.items) || []; if (!items.length) throw new Error('empty');
          DATA[part] = part === '5' ? { list: items.map(([id, s, o, tag, why]) => ({ id, s, o, tag, why })), byId: null } : { list: items, byId: null };
          DATA[part].byId = new Map(DATA[part].list.map((x) => [x.id, x]));
          return DATA[part];
        }).finally(() => clearTimeout(t)).catch((e) => { loading[part] = null; throw e; });
      return loading[part];
    }
    function loadingBox(v, parts, then) {
      const box = el('div', 'en-load', '<span class="en-dot"></span>'); v.appendChild(box);
      Promise.all(parts.map(load)).then(() => { box.remove(); then(); }).catch(() => {
        box.innerHTML = `<button class="ghost en-retry" type="button">${IC.again}Retry</button>`;
        box.querySelector('button').addEventListener('click', () => { Sound.tap(); Shell.reload(); });
      });
    }

    /* ───────── 기록: 푼 문제 · 오답 노트 ───────── */
    const kvGet = (k) => { try { return Pet.kv.get('en:toeic:' + k); } catch (e) { return null; } };
    const kvSet = (k, v) => { try { Pet.kv.set('en:toeic:' + k, v); } catch (e) { /* 무시 */ } };
    const Seen = {
      of(part) { const s = kvGet('seen' + part); return new Set(s ? s.split(',').filter(Boolean) : []); },
      save(part, set) { kvSet('seen' + part, [...set].join(',')); },
    };
    const Wrong = {
      all() { try { const v = JSON.parse(kvGet('wrong') || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } },
      put(L) { kvSet('wrong', JSON.stringify(L.slice(0, WRONG_MAX))); },
      key: (r) => r.p + ':' + r.id + (r.p === 'r' ? ':' + r.q : ''),
      add(r) { const k = this.key(r), L = this.all().filter((x) => this.key(x) !== k); L.unshift(Object.assign({ t: Date.now() }, r)); this.put(L); },
      del(r) { const k = this.key(r), L = this.all(), M = L.filter((x) => this.key(x) !== k); if (M.length !== L.length) { this.put(M); return true; } return false; },
      count(p) { return this.all().filter((x) => !p || x.p === p).length; },
    };
    /* 300단계: 풀던 판 — 30문제(지문 10개)를 다 풀기 전에 나가면 다음에 그 자리부터 (계정과 같이 저장) */
    const Run = {
      get(p) { try { const v = JSON.parse(kvGet('run' + p) || 'null'); return v && typeof v === 'object' && Array.isArray(v.ids) ? v : null; } catch (e) { return null; } },
      put(p, v) { kvSet('run' + p, v ? JSON.stringify(v) : ''); },
    };
    function askResume(v, at, total, label, go, fresh) {
      v.classList.add('scroll');
      const s = el('section', 'fin tc-fin tc-resume', `<h2>Resume?</h2><p class="tc-score"><b>${at}</b><span>/ ${total}</span></p><div class="btns"><button class="cta" type="button" data-a="go">Resume</button><button class="ghost" type="button" data-a="new">${label}</button></div>`);
      s.querySelector('[data-a="go"]').addEventListener('click', () => { Sound.tap(); go(); });
      s.querySelector('[data-a="new"]').addEventListener('click', () => { Sound.tap(); fresh(); });
      v.appendChild(s);
      setTimeout(() => { const b = s.querySelector('[data-a="go"]'); if (b.isConnected) b.focus({ preventScroll: true }); }, 60);
    }
    const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    /* 아직 안 푼 것부터 n개 — 모자라면 새 바퀴(푼 기록을 비우고 이번 판에 나온 것만 남김) */
    function pick(part, n) {
      const list = DATA[part].list, seen = Seen.of(part);
      let fresh = shuffle(list.filter((x) => !seen.has(x.id)));
      if (fresh.length < n) {
        const rest = shuffle(list.filter((x) => seen.has(x.id)));
        fresh = fresh.concat(rest.slice(0, n - fresh.length));
        Seen.save(part, new Set());                               // 새 바퀴
      }
      return fresh.slice(0, n);
    }

    /* ───────── 코인 ───────── */
    const sess = Date.now().toString(36) + Math.random().toString(36).slice(2, 5); let seq = 0;
    function pay(part, ok, retry) {
      const id = `toeic:${GAME[part]}:${sess}:${++seq}`;
      try {
        if (ok) { try { Cheer.hit({ game: GAME[part], app: 'en' }); } catch (e) { /* 무시 */ } return Pet.judge(id + ':r', 'right', GAME[part], GNAME[part], 1); }
        return Pet.judge(id + ':p', 'wrong', GAME[part], GNAME[part]);      // 틀리면 코인 없음 (오답 기록만)
      } catch (e) { return null; }
    }

    /* ───────── 그리기 도우미 ───────── */
    const L4 = ['A', 'B', 'C', 'D'];
    let CUR = -1;                                                  // 확인용: 지금 문제의 정답 자리
    const sentHTML = (s, fill, cls) => X(s).replace('___', `<span class="tc-blank${cls ? ' ' + cls : ''}">${fill ? X(fill) : ''}</span>`);
    const isMeta = (t) => /^(To|From|Date|Subject|Re|Cc|Sent|Attachment|Order number|Invoice number|Invoice|Customer|Name|Apartment|Signature|Phone|E-mail|Position|Department|Location|Account number|Reference):\s/i.test(t);
    const CHAT = /^(.+?) [([](\d{1,2}:\d{2} [AP]\.M\.)[)\]]:\s*(.*)$/;      // 문자 대화 (시각) · 온라인 채팅 [시각]
    function inline(t) {                                         // 빈칸 {n} · 문장 넣기 자리 [n]
      return X(t).replace(/\{(\d)\}/g, '<span class="tc-blank" data-b="$1"><i>$1</i></span>').replace(/\[(\d)\]/g, '<span class="tc-mark" data-m="$1">[$1]</span>');
    }
    function textHTML(t, k, many) {
      const rows = t.b, out = []; let para = [], table = [], list = [], meta = [];
      const flushP = () => { if (para.length) { const one = para.length === 1 && para[0].length < 70 && !/[.?:,)"]$/.test(para[0]) && !out.length && !meta.length; out.push(one ? `<h4 class="tc-dh">${inline(para[0])}</h4>` : `<p>${para.map(inline).join('<br>')}</p>`); para = []; } };
      const flushT = () => { if (table.length) { out.push(`<div class="tc-tbw"><table class="tc-tb">${table.map((r, i) => `<tr>${r.map((c) => (i ? `<td>${inline(c)}</td>` : `<th>${inline(c)}</th>`)).join('')}</tr>`).join('')}</table></div>`); table = []; } };
      const flushL = () => { if (list.length) { out.push(`<ul class="tc-ul">${list.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`); list = []; } };
      const flushM = () => { if (meta.length) { out.push(`<dl class="tc-meta">${meta.map(([a, b]) => `<dt>${X(a)}</dt><dd>${inline(b)}</dd>`).join('')}</dl>`); meta = []; } };
      const flush = () => { flushP(); flushT(); flushL(); flushM(); };
      rows.forEach((r) => {
        const s = r.trim();
        if (!s) { flush(); return; }
        if (s.startsWith('|')) { flushP(); flushL(); flushM(); table.push(s.replace(/^\||\|$/g, '').split('|').map((c) => c.trim())); return; }
        if (/^- /.test(s)) { flushP(); flushT(); flushM(); list.push(s.slice(2)); return; }
        const c = CHAT.exec(s);
        if (c) { flush(); out.push(`<div class="tc-chat"><b>${X(c[1])}<small>${X(c[2])}</small></b><span>${inline(c[3])}</span></div>`); return; }
        if (isMeta(s)) { flushP(); flushT(); flushL(); const i = s.indexOf(':'); meta.push([s.slice(0, i), s.slice(i + 1).trim()]); return; }
        flushT(); flushL(); flushM(); para.push(s);
      });
      flush();
      return `<article class="tc-text"><span class="tc-kind">${many ? `<i>${k + 1}</i>` : ''}${X(t.h || '')}</span>${out.join('')}</article>`;
    }
    const docHTML = (p) => p.texts.map((t, k) => textHTML(t, k, p.texts.length > 1)).join('');
    function optsHTML(opts) {
      return opts.map((o, i) => `<button type="button" class="tc-opt" data-i="${i}" style="--i:${i}"><span class="tc-l">${L4[i]}</span><span class="tc-ot">${X(o)}</span></button>`).join('');
    }
    /* 보기 섞기: 정답 위치를 고르게 (문장 넣기 [1]~[4]는 그대로) */
    function order(q) {
      const idx = q.o.map((_, i) => i);
      if (!q.fix) shuffle(idx);
      return { o: idx.map((i) => q.o[i]), a: idx.indexOf(q.a || 0) };
    }

    /* 끝까지 리듬: 다음으로 넘어가는 타이머 (누르면 바로) */
    function later(fn, ms, host) {
      let done = false; const go = () => { if (done) return; done = true; clearTimeout(t); host.removeEventListener('pointerup', tap, true); fn(); };
      const tap = (e) => { if (e.target.closest && e.target.closest('.tc-opt,.tc-why')) return; go(); };
      const t = setTimeout(go, ms); setTimeout(() => host.addEventListener('pointerup', tap, true), 250);
      return { go, stop() { done = true; clearTimeout(t); host.removeEventListener('pointerup', tap, true); } };
    }
    /* 280단계: 오답 해설 = 해석(Part 7은 근거) · 정답 · 오답 세 줄 (make_toeic.py가 x5_*·xr_* 해설 파일에서 붙임). 예전 한 줄 해설도 그대로 보임 */
    function whyHTML(why, p7, tag) {
      const tg = tag ? `<span class="tc-tag">${X(tag)}</span>` : '';
      if (!Array.isArray(why)) return `<div class="tc-ex one">${tg}${X(why)}</div>`;
      return `<dl class="tc-ex">${tg ? `<div class="tc-exh">${tg}</div>` : ''}<dt>${p7 ? '근거' : '해석'}</dt><dd>${X(why[0])}</dd><dt>정답</dt><dd>${X(why[1])}</dd><dt>오답</dt><dd>${X(why[2])}</dd></dl>`;
    }
    /* 틀리면 기다림: 해설을 다 읽고 Next를 누르면 다음 (맞으면 그대로 0.85초 뒤 자동) */
    function waitNext(box, fn) {
      const b = el('button', 'cta tc-next', `Next${IC.go}`); b.type = 'button';
      let done = false; const go = () => { if (done) return; done = true; Sound.tap(); fn(); };
      b.addEventListener('click', go); box.appendChild(b);
      setTimeout(() => { if (!done && b.isConnected) b.focus({ preventScroll: true }); }, 60);
      return { go, stop() { done = true; } };
    }

    /* ───────── 화면: Exam (307단계 — 공부 첫 화면의 다섯 번째 · 옛 English › By Exam 자리, 같은 id) : 노무사 · 토익 ───────── */
    const Exams = {
      id: 'en-exams',
      mount(v) {
        Shell.title('Exam'); Shell.back(() => Shell.go(LangPick)); Sound.song('calm');
        v.classList.add('scroll');
        const wrap = el('section', 'hk-levels en-lvs', '<ul class="hk-rows hk-lvs"></ul>'), ul = wrap.querySelector('ul');
        const row = (cls, th, name, i, go) => { const li = el('li'), b = el('button', 'hk-row hk-lv ' + cls, `<span class="hk-lth en-lvn tc-lth">${th}</span><span class="hk-ll">${name}</span><i class="hk-mk" aria-hidden="true">${IC.chev}</i>`); b.type = 'button'; b.style.setProperty('--i', i); b.addEventListener('click', () => { Sound.tap(); go(); }); li.appendChild(b); ul.appendChild(li); };
        row('tc-nomu', '노', '노무사', 0, () => Shell.go(Nomusa.Hub));
        row('tc-exam', 'T', '토익', 1, () => Shell.go(Menu));
        v.appendChild(wrap);
        load('5').catch(() => {});                                    // 미리 받아 둠
      },
    };

    /* ───────── 화면: TOEIC — 두 갈래 + 오답 노트(제목 줄 오른쪽) ───────── */
    function noteTool(back) {
      const n = Wrong.count(), b = el('button', 'icon-btn tc-note-tool', `${IC.note}${n ? `<span class="tc-nn">${n > 99 ? '99+' : n}</span>` : ''}`);
      b.type = 'button'; b.setAttribute('aria-label', 'Wrong answers' + (n ? ', ' + n : '')); b.title = 'Wrong answers';
      b.addEventListener('click', () => { Sound.tap(); Shell.go(Note, { back }); });
      Shell.tools(b);
    }
    const Menu = {
      id: 'en-toeic',
      mount(v) {
        Shell.title('TOEIC'); Shell.back(() => Shell.go(Exams)); Sound.song('calm');
        v.classList.add('scroll'); noteTool('menu');
        const card = (k, ic, name, part, i) => `<button class="tile-card hub-card tc-card tc-${k}" type="button" style="--i:${i}" data-k="${k}"><span class="hb-big">${ic}</span><span class="tx"><b>${name}</b><small>${part}</small><span class="tc-pg" aria-hidden="true"><i></i></span></span><span class="go">${IC.go}</span></button>`;
        const wrap = el('section', 'hub en-by tc-menu', card('5', IC.p5, 'Incomplete Sentences', 'Part 5', 0) + card('r', IC.rc, 'Reading Comprehension', 'Part 6 · 7', 1));
        wrap.querySelectorAll('.tc-card').forEach((c) => c.addEventListener('click', () => { Sound.tap(); Shell.go(c.dataset.k === '5' ? Quiz5 : QuizR, {}); }));
        v.appendChild(wrap);
        const paint = () => ['5', 'r'].forEach((p) => {
          if (!DATA[p] || !wrap.isConnected) return;
          const tot = DATA[p].list.length, s = Seen.of(p), n = DATA[p].list.filter((x) => s.has(x.id)).length;
          const c = wrap.querySelector(`.tc-card[data-k="${p}"]`); c.querySelector('.tc-pg i').style.width = (n / tot * 100).toFixed(1) + '%';
          c.setAttribute('aria-label', `${c.querySelector('b').textContent}, ${c.querySelector('small').textContent}`);
        });
        load('5').then(paint).catch(() => {}); load('r').then(paint).catch(() => {});
      },
    };

    /* ───────── 화면: Part 5 퀴즈 (30문제) ───────── */
    function finish(v, o) {
      v.classList.add('scroll'); Shell.sub();
      const { right, total, misses, part, retry, again } = o;
      const fin = el('section', 'fin tc-fin', `<h2>Done!</h2><p class="tc-score"><b>${right}</b><span>/ ${total}</span></p>
        ${misses.length ? `<ol class="tc-ml">${misses.map((m, i) => `<li style="--i:${Math.min(i, 10)}">${m}</li>`).join('')}</ol>` : ''}
        <div class="btns"><button class="cta" type="button" data-a="again">${retry ? 'Retry' : part === '5' ? 'Next 30' : 'Next 10'}</button>${Wrong.count(part) ? `<button class="ghost" type="button" data-a="note">${IC.note}Wrong Answers</button>` : ''}</div>`);
      fin.querySelector('[data-a="again"]').addEventListener('click', () => { Sound.tap(); again(); });
      const nb = fin.querySelector('[data-a="note"]'); if (nb) nb.addEventListener('click', () => { Sound.tap(); Shell.go(Note, { p: part, back: 'menu' }); });
      if (retry && !Wrong.count(part)) fin.querySelector('[data-a="again"]').remove();
      v.replaceChildren(fin);
      try { CoinFx.attach(fin, fin.querySelector('.tc-score').nextSibling, fin); CoinFx.fanfare(); } catch (e) { try { Sound.fanfare(); } catch (e2) { /* 무시 */ } }
    }
    const missP5 = (q, you) => `<div class="tc-mq">${sentHTML(q.s, q.o[0], 'ok')}</div><div class="tc-my"><s>${X(you)}</s></div>${whyHTML(q.why, false, q.tag)}`;

    const Quiz5 = (() => {
      let G = null;
      function mount(v, arg) {
        arg = arg || {};
        const retry = !!arg.retry;
        Shell.title(retry ? 'Wrong Answers' : 'Incomplete Sentences'); Shell.back(() => Shell.go(retry ? Note : Menu, retry ? { p: '5', back: 'menu' } : undefined)); Sound.song('calm');
        loadingBox(v, ['5'], () => start(v, arg));
      }
      function start(v, arg) {
        const retry = !!arg.retry, B = DATA['5'].byId;
        let run = retry ? null : Run.get('5');
        if (run && !(run.ids.length && run.ids.every((id) => B.has(id)) && run.i >= 0 && run.i < run.ids.length)) { Run.put('5', null); run = null; }
        if (run && run.i > 0) { askResume(v, run.i, run.ids.length, 'New ' + N5, () => go(v, retry, run), () => { Run.put('5', null); go(v, retry, null); }); return; }
        go(v, retry, run);
      }
      function go(v, retry, run) {
        const B = DATA['5'].byId;
        const items = retry ? Wrong.all().filter((x) => x.p === '5').slice(0, N5).map((w) => B.get(w.id)).filter(Boolean) : run ? run.ids.map((id) => B.get(id)) : pick('5', N5);
        if (!items.length) { Shell.go(Menu); return; }
        try { CoinFx.restart(); } catch (e) { /* 무시 */ }
        const prog = progressBar(); Shell.sub(prog.el);
        const miss = run && Array.isArray(run.miss) ? run.miss.filter((m) => m && B.has(m.id)) : [];
        G = { v, items, i: run ? run.i : 0, right: run ? +run.right || 0 : 0, misses: miss.map((m) => missP5(B.get(m.id), m.you)), miss, retry, seen: Seen.of('5'), prog, nx: null, lock: false };
        if (!retry) keep(G.i);
        v.classList.add('scroll'); v.replaceChildren(el('section', 'tc-q5'));
        show();
      }
      function keep(at) {                                            // 300: 다음에 이어 풀 자리 (다 풀면 지움)
        const g = G; if (!g || g.retry) return;
        Run.put('5', at < g.items.length ? { ids: g.items.map((x) => x.id), i: at, right: g.right, miss: g.miss } : null);
      }
      function show() {
        const g = G, q = g.items[g.i], o = order({ o: q.o, a: 0 }), box = g.v.querySelector('.tc-q5');
        g.cur = { q, o }; g.lock = false; CUR = o.a;
        g.prog.set(g.i + 1, g.items.length, g.i);
        const card = el('div', 'tc-slide', `<p class="tc-sent" lang="en">${sentHTML(q.s)}</p><div class="tc-opts">${optsHTML(o.o)}</div><div class="tc-fb" aria-live="polite"></div>`);
        const old = box.querySelector('.tc-slide');
        if (old) { old.classList.add('out'); setTimeout(() => old.remove(), 260); }
        box.appendChild(card);
        card.querySelectorAll('.tc-opt').forEach((b) => b.addEventListener('click', () => answer(+b.dataset.i)));
      }
      function answer(i) {
        const g = G; if (!g || g.lock) return; g.lock = true;
        const { q, o } = g.cur, card = g.v.querySelector('.tc-slide:not(.out)'), ok = i === o.a;
        const bs = card.querySelectorAll('.tc-opt'); card.classList.add('done');
        bs[o.a].classList.add('right'); if (!ok) bs[i].classList.add('wrong');
        const blank = card.querySelector('.tc-blank'); blank.textContent = q.o[0]; blank.classList.add('ok');      // 빈칸에는 늘 정답 (초록)
        const fb = card.querySelector('.tc-fb');
        g.seen.add(q.id);
        if (ok) {
          g.right++; Sound.success ? Sound.success() : Sound.chime();
          fb.innerHTML = '<b class="tc-ok">Correct!</b>' + (q.why ? `<div class="tc-why">${whyHTML(q.why, false, q.tag)}</div>` : '');      // 283단계: 맞혀도 해설
          Wrong.del({ p: '5', id: q.id });                          // 맞히면 오답 노트에서 빠짐
          pay('5', true, g.retry);
        } else {
          try { Sound.fail ? Sound.fail() : Sound.error(); } catch (e) { /* 무시 */ }
          fb.innerHTML = `<div class="tc-why">${whyHTML(q.why, false, q.tag)}</div>`;
          g.misses.push(missP5(q, o.o[i])); g.miss.push({ id: q.id, you: o.o[i] });
          Wrong.add({ p: '5', id: q.id, you: o.o[i] });
          pay('5', false, g.retry);
        }
        keep(g.i + 1);
        g.nx = ok && !q.why ? later(next, NEXT_OK, g.v) : waitNext(fb, next);
      }
      function next() {
        const g = G; if (!g) return;
        g.i++;
        if (g.i < g.items.length) { show(); return; }
        if (!g.retry) Seen.save('5', g.seen);
        const misses = g.misses.slice(), right = g.right, total = g.items.length, retry = g.retry;
        G = null;
        finish(g.v, { right, total, misses, part: '5', retry, again: () => Shell.go(Quiz5, retry ? { retry: true } : {}) });
      }
      function key(e) {
        if (!G || e.metaKey || e.ctrlKey || e.altKey) return;
        const k = e.key.toLowerCase(), i = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k);
        if (i >= 0 && !G.lock) { e.preventDefault(); answer(i); } else if ((k === 'enter' || k === ' ') && G.lock && G.nx) { e.preventDefault(); G.nx.go(); }
      }
      return {
        id: 'toeic-p5',
        mount(v, arg) { document.addEventListener('keydown', key); mount(v, arg); },
        unmount() { document.removeEventListener('keydown', key); if (G) { if (G.nx) G.nx.stop(); if (!G.retry) Seen.save('5', G.seen); } G = null; },
      };
    })();

    /* ───────── 화면: Part 6·7 (지문 10개) ───────── */
    const QuizR = (() => {
      let G = null;
      function mount(v, arg) {
        arg = arg || {};
        Shell.title(arg.retry ? 'Wrong Answers' : 'Reading Comprehension'); Shell.back(() => Shell.go(arg.retry ? Note : Menu, arg.retry ? { p: 'r', back: 'menu' } : undefined)); Sound.song('calm');
        loadingBox(v, ['r'], () => start(v, arg));
      }
      function start(v, arg) {
        const retry = !!arg.retry;
        let sets;
        if (retry) {                                                  // 오답 노트: 지문마다 틀린 질문만 (지문 10개까지)
          const by = new Map();
          Wrong.all().filter((x) => x.p === 'r').forEach((w) => { const p = DATA.r.byId.get(w.id); if (!p || !p.qs[w.q]) return; if (!by.has(w.id)) { if (by.size >= NRC) return; by.set(w.id, { p, qi: [] }); } by.get(w.id).qi.push(w.q); });
          sets = [...by.values()].map((x) => ({ p: x.p, qi: x.qi.sort((a, b) => a - b) }));
        } else {
          let run = Run.get('r');
          const B = DATA.r.byId, ok = (r) => r.ids.length && r.ids.every((id) => B.has(id)) && r.si >= 0 && r.si < r.ids.length && r.qk >= 0 && r.qk < B.get(r.ids[r.si]).qs.length;
          if (run && !ok(run)) { Run.put('r', null); run = null; }
          if (run && run.n > 0 && !arg.run) {
            const tot = run.ids.reduce((n, id) => n + B.get(id).qs.length, 0);
            askResume(v, run.n, tot, 'New ' + NRC, () => start(v, { run }), () => { Run.put('r', null); start(v, { run: false }); }); return;
          }
          if (arg.run === false) run = null;
          sets = run ? run.ids.map((id) => ({ p: B.get(id), qi: B.get(id).qs.map((_, i) => i) })) : pick('r', NRC).map((p) => ({ p, qi: p.qs.map((_, i) => i) }));
          arg = { run };
        }
        if (!sets.length) { Shell.go(Menu); return; }
        try { CoinFx.restart(); } catch (e) { /* 무시 */ }
        const total = sets.reduce((n, s) => n + s.qi.length, 0);
        const prog = progressBar(); Shell.sub(prog.el);
        const run = arg.run, miss = run && Array.isArray(run.miss) ? run.miss.filter((m) => m && DATA.r.byId.has(m.id) && DATA.r.byId.get(m.id).qs[m.q]) : [];
        G = { v, sets, si: run ? run.si : 0, qk: run ? run.qk : 0, n: run ? +run.n || 0 : 0, total, right: run ? +run.right || 0 : 0, miss, retry, seen: Seen.of('r'), prog, nx: null, lock: false };
        G.misses = miss.map((m) => { const p = DATA.r.byId.get(m.id); return missR(p, p.qs[m.q], m.you); });
        if (!retry) keep(G.si, G.qk, G.n);
        v.classList.remove('scroll'); v.replaceChildren(el('section', 'tc-rc', '<div class="tc-doc" tabindex="-1"></div><div class="tc-qp"></div>'));
        passage(!!run);
      }
      function keep(si, qk, n) {                                      // 300: 다음에 이어 풀 자리 (다 풀면 지움)
        const g = G; if (!g || g.retry) return;
        Run.put('r', si < g.sets.length ? { ids: g.sets.map((s) => s.p.id), si, qk, n, right: g.right, miss: g.miss } : null);
      }
      function reveal(doc, s, qi, q) {                                // 푼 빈칸·문장 자리에 정답
        const corr = q.o[q.a || 0];
        if (s.p.part === 6) { const b = doc.querySelector(`.tc-blank[data-b="${qi + 1}"]`); if (b) { b.classList.remove('now'); b.classList.add('ok', /\s\S+\s\S+\s/.test(corr) ? 'long' : 'w'); b.textContent = corr; } }
        if (q.fix) { doc.querySelectorAll('.tc-mark').forEach((m) => m.classList.remove('now')); const m = doc.querySelector(`.tc-mark[data-m="${(q.a || 0) + 1}"]`), ins = /"([^"]+)"\s*$/.exec(q.s); if (m && ins) { m.classList.add('put', 'ok'); m.textContent = ins[1]; } }
      }
      function passage(resume) {
        const g = G, s = g.sets[g.si], doc = g.v.querySelector('.tc-doc');
        doc.classList.remove('in'); void doc.offsetWidth;
        doc.innerHTML = `<div class="tc-pp">${docHTML(s.p)}</div>`; doc.scrollTop = 0; doc.classList.add('in');
        doc.dataset.part = s.p.part;
        if (resume) { for (let k = 0; k < g.qk; k++) { const qi = s.qi[k]; reveal(doc, s, qi, s.p.qs[qi]); } } else g.qk = 0;
        question();
      }
      function question() {
        const g = G, s = g.sets[g.si], qi = s.qi[g.qk], q = s.p.qs[qi], o = order(q), qp = g.v.querySelector('.tc-qp'), doc = g.v.querySelector('.tc-doc');
        g.cur = { s, qi, q, o }; g.lock = false; CUR = o.a;
        g.prog.set(g.n + 1, g.total, g.n);
        doc.querySelectorAll('.tc-blank.now,.tc-mark.now').forEach((x) => x.classList.remove('now'));
        let lab = String(g.qk + 1);
        if (s.p.part === 6) {                                         // 지금 풀 빈칸을 빛나게 하고 보이는 곳으로
          const b = doc.querySelector(`.tc-blank[data-b="${qi + 1}"]`); lab = String(qi + 1);
          if (b) { b.classList.add('now'); scrollTo(doc, b); }
        } else if (q.fix) doc.querySelectorAll('.tc-mark').forEach((m) => m.classList.add('now'));
        const card = el('div', 'tc-slide', `<div class="tc-stem"><span class="tc-qn${s.p.part === 6 ? ' b' : ''}">${X(lab)}</span>${q.s ? `<p lang="en">${X(q.s)}</p>` : ''}</div><div class="tc-opts">${optsHTML(o.o)}</div><div class="tc-fb" aria-live="polite"></div>`);
        const old = qp.querySelector('.tc-slide'); if (old) { old.classList.add('out'); setTimeout(() => old.remove(), 260); }
        qp.appendChild(card); qp.scrollTop = 0;
        card.querySelectorAll('.tc-opt').forEach((b) => b.addEventListener('click', () => answer(+b.dataset.i)));
      }
      function scrollTo(doc, x) {
        const r = x.getBoundingClientRect(), d = doc.getBoundingClientRect();
        if (r.top < d.top + 30 || r.bottom > d.bottom - 30) doc.scrollTo({ top: doc.scrollTop + r.top - d.top - d.height * 0.35, behavior: 'smooth' });
      }
      function answer(i) {
        const g = G; if (!g || g.lock) return; g.lock = true;
        const { s, qi, q, o } = g.cur, ok = i === o.a, card = g.v.querySelector('.tc-qp .tc-slide:not(.out)'), doc = g.v.querySelector('.tc-doc');
        const bs = card.querySelectorAll('.tc-opt'); card.classList.add('done');
        bs[o.a].classList.add('right'); if (!ok) bs[i].classList.add('wrong');
        const fb = card.querySelector('.tc-fb');
        reveal(doc, s, qi, q);
        if (!g.retry) g.seen.add(s.p.id);
        if (ok) {
          g.right++; Sound.success ? Sound.success() : Sound.chime();
          fb.innerHTML = '<b class="tc-ok">Correct!</b>' + (q.why ? `<div class="tc-why">${whyHTML(q.why, s.p.part === 7)}</div>` : '');      // 283단계: 맞혀도 해설
          if (q.why) g.v.querySelector('.tc-rc').classList.add('why');
          Wrong.del({ p: 'r', id: s.p.id, q: qi });
          pay('r', true, g.retry);
        } else {
          try { Sound.fail ? Sound.fail() : Sound.error(); } catch (e) { /* 무시 */ }
          fb.innerHTML = `<div class="tc-why">${whyHTML(q.why, s.p.part === 7)}</div>`; g.v.querySelector('.tc-rc').classList.add('why');
          g.misses.push(missR(s.p, q, o.o[i])); g.miss.push({ id: s.p.id, q: qi, you: o.o[i] });
          Wrong.add({ p: 'r', id: s.p.id, q: qi, you: o.o[i] });
          pay('r', false, g.retry);
        }
        if (g.qk + 1 < s.qi.length) keep(g.si, g.qk + 1, g.n + 1); else keep(g.si + 1, 0, g.n + 1);
        g.nx = ok && !q.why ? later(next, NEXT_OK, g.v.querySelector('.tc-qp')) : waitNext(fb, next);
      }
      function next() {
        const g = G; if (!g) return;
        g.n++; g.qk++; g.v.querySelector('.tc-rc').classList.remove('why');
        if (g.qk < g.sets[g.si].qi.length) { question(); return; }
        g.si++;
        if (g.si < g.sets.length) { passage(); return; }
        if (!g.retry) Seen.save('r', g.seen);
        const misses = g.misses.slice(), right = g.right, total = g.total, retry = g.retry;
        G = null;
        finish(g.v, { right, total, misses, part: 'r', retry, again: () => Shell.go(QuizR, retry ? { retry: true } : {}) });
      }
      function key(e) {
        if (!G || e.metaKey || e.ctrlKey || e.altKey) return;
        const k = e.key.toLowerCase(), i = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k);
        if (i >= 0 && !G.lock) { e.preventDefault(); answer(i); } else if ((k === 'enter' || k === ' ') && G.lock && G.nx) { e.preventDefault(); G.nx.go(); }
      }
      return {
        id: 'toeic-rc',
        mount(v, arg) { document.addEventListener('keydown', key); mount(v, arg); },
        unmount() { document.removeEventListener('keydown', key); if (G) { if (G.nx) G.nx.stop(); if (!G.retry) Seen.save('r', G.seen); } G = null; },
      };
    })();
    const KIND_NAME = (p) => (p.part === 6 ? 'Part 6' : 'Part 7') + ' · ' + (p.texts.map((t) => t.h).filter(Boolean).join(' + ') || p.kind);
    function missR(p, q, you) {
      const corr = q.o[q.a || 0];
      return `<div class="tc-mq"><span class="tc-mk">${X(KIND_NAME(p))}</span>${q.s ? X(q.s) : `Blank ${p.qs.indexOf(q) + 1}`}</div><div class="tc-my"><b class="tc-a">${X(corr)}</b><s>${X(you)}</s></div>${whyHTML(q.why, p.part === 7)}`;
    }

    /* ───────── 화면: 오답 노트 ───────── */
    let notePart = '5';
    const Note = {
      id: 'toeic-note',
      mount(v, arg) {
        arg = arg || {}; if (arg.p) notePart = arg.p;
        Shell.title('Wrong Answers'); Shell.back(() => Shell.go(Menu)); Sound.song('calm');
        v.classList.add('scroll');
        loadingBox(v, ['5', 'r'], () => {
          if (!Wrong.count(notePart) && Wrong.count(notePart === '5' ? 'r' : '5')) notePart = notePart === '5' ? 'r' : '5';
          const wrap = el('section', 'tc-note', `<div class="en-jchips tc-chips" role="tablist">${[['5', 'Part 5'], ['r', 'Part 6 · 7']].map(([k, n]) => `<button type="button" class="en-jchip" role="tab" data-p="${k}">${n}<span class="tc-cn"></span></button>`).join('')}</div><ol class="tc-nl"></ol><div class="tc-nbar"><button type="button" class="cta tc-retry">${IC.again}Retry</button></div>`);
          const ol = wrap.querySelector('.tc-nl');
          const paint = () => {
            const all = Wrong.all();
            wrap.querySelectorAll('.en-jchip').forEach((c) => { const n = all.filter((x) => x.p === c.dataset.p).length; c.setAttribute('aria-selected', String(c.dataset.p === notePart)); c.setAttribute('aria-pressed', String(c.dataset.p === notePart)); c.querySelector('.tc-cn').textContent = n ? n : ''; });
            const L = all.filter((x) => x.p === notePart);
            ol.innerHTML = '';
            wrap.querySelector('.tc-nbar').hidden = !L.length;
            if (!L.length) { ol.appendChild(el('li', 'tc-empty', `<span>${IC.check}</span>`)); return; }
            L.forEach((w, i) => {
              let html = '';
              if (w.p === '5') { const q = DATA['5'].byId.get(w.id); if (!q) return; html = missP5(q, w.you); }
              else { const p = DATA.r.byId.get(w.id), q = p && p.qs[w.q]; if (!q) return; html = missR(p, q, w.you) + `<button type="button" class="tc-open" aria-label="Show passage">${IC.doc}</button>`; }
              const li = el('li', 'tc-ni', html + `<button type="button" class="tc-del" aria-label="Remove">${IC.x}</button>`); li.style.setProperty('--i', Math.min(i, 10));
              li.querySelector('.tc-del').addEventListener('click', () => { Sound.tap(); li.classList.add('gone'); setTimeout(() => { Wrong.del(w); paint(); noteTool('menu'); }, 220); });
              const op = li.querySelector('.tc-open'); if (op) op.addEventListener('click', () => { Sound.tap(); sheet(DATA.r.byId.get(w.id), w.q); });
              ol.appendChild(li);
            });
          };
          wrap.querySelectorAll('.en-jchip').forEach((c) => c.addEventListener('click', () => { if (notePart === c.dataset.p) return; Sound.tap(); notePart = c.dataset.p; paint(); }));
          wrap.querySelector('.tc-retry').addEventListener('click', () => { Sound.tap(); Shell.go(notePart === '5' ? Quiz5 : QuizR, { retry: true }); });
          v.appendChild(wrap); paint();
        });
      },
    };
    /* 오답 노트에서 지문 보기 (아래에서 올라오는 판) */
    function sheet(p, qi) {
      if (!p) return;
      const q = p.qs[qi], corr = q.o[q.a || 0];
      const s = el('div', 'tc-sheet', `<div class="tc-shade"></div><section class="tc-sbox" role="dialog" aria-modal="true" aria-label="Passage"><button type="button" class="tc-sx" aria-label="Close">${IC.x}</button><div class="tc-pp">${docHTML(p)}</div></section>`);
      if (p.part === 6) { const b = s.querySelector(`.tc-blank[data-b="${qi + 1}"]`); if (b) { b.classList.add('ok', /\s\S+\s\S+\s/.test(corr) ? 'long' : 'w'); b.textContent = corr; } }
      document.body.appendChild(s); requestAnimationFrame(() => s.classList.add('on'));
      const close = () => { s.classList.remove('on'); setTimeout(() => s.remove(), 240); };
      s.querySelector('.tc-shade').addEventListener('click', close); s.querySelector('.tc-sx').addEventListener('click', () => { Sound.tap(); close(); });
      const b = s.querySelector('.tc-blank.ok'); if (b) setTimeout(() => b.scrollIntoView({ block: 'center' }), 260);
    }

    window.__toeic = { load, get D() { return DATA; }, get ans() { return CUR; }, Wrong, Seen, Run, pick, p5: () => Shell.go(Quiz5, {}) };      // 확인용
    return { Exams, Menu, Quiz5, QuizR, Note, IC };
  })();
