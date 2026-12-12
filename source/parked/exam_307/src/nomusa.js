  /* ═════════ 307단계: 공인노무사 1차 — Exam › 노무사 ═════════
     · 과목 여섯: 노동법Ⅰ · 노동법Ⅱ · 민법 · 사회보험법 · 경제학원론 · 경영학개론 (선택 두 과목도 누구나 연습)
     · 문제은행: nomusa/<과목>.json (build/make_nomusa.py — Q-Net 공식 문제지·최종정답, 공공누리 제1유형 · 해설은 링고펫 해설). 화면을 열 때만 받음 */
  const Nomusa = (() => {
    const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
    const SUBJ = [
      { k: 'l1', name: '노동법Ⅰ', th: 'Ⅰ' },
      { k: 'l2', name: '노동법Ⅱ', th: 'Ⅱ' },
      { k: 'cv', name: '민법', th: '민' },
      { k: 'si', name: '사회보험법', th: '사' },
      { k: 'ec', name: '경제학원론', th: '경' },
      { k: 'bz', name: '경영학개론', th: '영' },
    ];
    const chev = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    const Home = {      // (이름 Hub는 앱의 한국어 홈과 겹쳐 설치기가 헷갈림)
      id: 'nomusa',
      mount(v) {
        Shell.title('노무사'); Shell.back(() => Shell.go(Toeic.Exams)); Sound.song('calm');
        v.classList.add('scroll');
        const wrap = el('section', 'hk-levels en-lvs nm-hub', '<ul class="hk-rows hk-lvs"></ul>'), ul = wrap.querySelector('ul');
        SUBJ.forEach((s, i) => {
          const li = el('li'), b = el('button', 'hk-row hk-lv nm-sub nm-' + s.k, `<span class="hk-lth en-lvn nm-th">${s.th}</span><span class="hk-ll">${s.name}</span><i class="hk-mk" aria-hidden="true">${chev}</i>`);
          b.type = 'button'; b.dataset.k = s.k; b.style.setProperty('--i', i);
          b.addEventListener('click', () => { Sound.tap(); Shell.go(Subject, { k: s.k }); });
          li.appendChild(b); ul.appendChild(li);
        });
        v.appendChild(wrap);
      },
    };

    /* 과목 화면 — 문제은행을 받은 뒤 채움 (지금은 받기만) */
    const Subject = {
      id: 'nomusa-subject',
      mount(v, arg) {
        const s = SUBJ.find((x) => x.k === (arg && arg.k)) || SUBJ[0];
        Shell.title(s.name); Shell.back(() => Shell.go(Home)); Sound.song('calm');
        v.classList.add('scroll');
        const box = el('div', 'en-load', '<span class="en-dot"></span>'); v.appendChild(box);
        fetch(`nomusa/${s.k}.json`).then((r) => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then((j) => {
          box.remove(); v.appendChild(el('p', 'nm-count', String((j && j.items && j.items.length) || 0)));
        }).catch(() => {
          box.innerHTML = '<button class="ghost en-retry" type="button">Retry</button>';
          box.querySelector('button').addEventListener('click', () => { Sound.tap(); Shell.reload(); });
        });
      },
    };

    return { SUBJ, Hub: Home, Subject };
  })();
