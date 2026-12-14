  /* ═════════ Statistics: 달력에서 날짜별 앱 사용 시간과 얻은 코인 (☰ 메뉴 → Statistics) ═════════
     · 사용 시간 = 앱을 켜 두고 쓰고 있던 시간 (어느 화면이든, 탭이 보이고 60초 안에 입력이 있을 때)
     · 코인 = 그날 얻은 코인 (정답 +1, 7-Day Streak +100, 가입 선물). 날짜를 누르면 잃은 코인·마친 게임 수도 보임
     · 기록은 사용자 문서의 days 칸 (계정마다) */
  const KO = () => typeof Lang !== 'undefined' && Lang.get() === 'ko';      // 한국어 설정이면 분·시간
  const StatsCore = (() => {
    const pad = (n) => String(n).padStart(2, '0');
    const key = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
    /* 0 → '' · 1분 미만 → 1m · 59분 → 59m · 65분 → 1h 5m · 120분 → 2h */
    function fmt(ms) {
      if (!(ms > 0)) return '';
      const m = Math.max(1, Math.round(ms / 60000)), k = KO(), U = k ? ['분', '시간'] : ['m', 'h'];
      return m < 60 ? m + U[0] : Math.floor(m / 60) + U[1] + (m % 60 ? ' ' + (m % 60) + U[0] : '');
    }
    /* 한 달: 1일의 요일(0 = 일요일), 날짜 칸, 합계 */
    function month(dayOf, y, m, todayKey) {
      const first = new Date(y, m, 1).getDay(), n = new Date(y, m + 1, 0).getDate(), cells = [];
      const total = { ms: 0, earn: 0, lost: 0, done: 0, days: 0 };
      for (let d = 1; d <= n; d++) {
        const k = key(y, m, d), v = dayOf(k), on = v.ms > 0 || v.earn > 0 || v.lost > 0 || v.done > 0;
        cells.push({ d, key: k, today: k === todayKey, future: k > todayKey, on, ms: v.ms, earn: v.earn, lost: v.lost, done: v.done });
        total.ms += v.ms; total.earn += v.earn; total.lost += v.lost; total.done += v.done; if (on) total.days++;
      }
      return { y, m, first, cells, total };
    }
    return { key, fmt, month };
  })();

  const ICON_CAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
  const ICON_CLOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
  const Stats = (() => {
    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const CH_L = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
    const CH_R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
    let off = null, from = null;
    function mount(v) {
      { const p = Shell.prev(); if (!p || p[0].id !== 'progress') from = p && p[0].id !== 'start' && p[0].id !== 'stats' ? p : null; }      // 163단계: 메뉴를 연 그 화면 (7-Day Streak에서 돌아온 때는 그대로)
      myHead('Statistics'); v.classList.add('scroll');
      Shell.back(() => { const f = from; from = null; if (!f) Shell.go(Pet.S && Pet.S.dog ? Room : Hub); else if (f[0] === HangulScreen) Shell.go(HangulScreen, 'resume'); else Shell.go(f[0], ...f[1]); });      // 뒤로(화면 버튼·휴대폰) = 그 화면으로
      waitReady(v, () => {
        Pet.flushStudy(true);                                  // 방금까지 쓴 시간도 넣음
        const now = new Date(Pet.now()), todayKey = PetCore.dayKey(Pet.now());
        let y = now.getFullYear(), m = now.getMonth(), sel = todayKey;
        /* 가장 이른 달: 기록이 있는 첫 날 (없으면 이번 달) */
        const firstKey = Object.keys(Pet.S.days || {}).sort()[0] || todayKey, minYM = firstKey.slice(0, 7), maxYM = todayKey.slice(0, 7);
        const ym = () => `${y}-${String(m + 1).padStart(2, '0')}`;
        const sec = h('section', 'stats', `
          <div class="st-nav"><button class="icon-btn st-prev" type="button" aria-label="Previous month">${CH_L}</button><h2 class="st-month" aria-live="polite"></h2><button class="icon-btn st-next" type="button" aria-label="Next month">${CH_R}</button></div>
          <div class="st-sum"></div>
          <div class="st-cal" role="grid" aria-label="Calendar"><div class="st-wd" role="row">${WD.map((d) => `<span role="columnheader" aria-label="${d}">${d[0]}</span>`).join('')}</div><div class="st-grid"></div></div>
          `);
        v.appendChild(sec);
        const q = (s) => sec.querySelector(s);
        function dayCard(c) {
          if (!q('.st-day')) return;      // 28단계: 아래 하루 요약 카드는 뺌 (달력 칸에 시간·코인이 이미 있음)
          const dt = new Date(c.key + 'T12:00:00'), title = `${WD[dt.getDay()]}, ${MONTHS[dt.getMonth()].slice(0, 3)} ${dt.getDate()}`;
          q('.st-day').innerHTML = `<h3>${title}${c.today ? ' <small>Today</small>' : ''}</h3>` + (c.on
            ? `<ul><li><span class="ic tm">${ICON_CLOCK}</span><span>Time in the app</span><b>${StatsCore.fmt(c.ms) || (KO() ? '0분' : '0m')}</b></li>
               <li><span class="ic">${coinIc()}</span><span>Coins earned</span><b class="pos">+${c.earn}</b></li>
               ${c.lost ? `<li><span class="ic">${coinIc()}</span><span>Coins lost</span><b class="neg">−${c.lost}</b></li>` : ''}      <!-- 205단계: 이제 코인은 깎이지 않음 (예전 기록이 있을 때만) -->
               <li><span class="ic done">${CHECK_IC}</span><span>Games finished</span><b>${c.done}</b></li></ul>`
            : `<p class="st-empty">${c.future ? 'Not yet.' : 'No study on this day.'}</p>`);
        }
        function render() {
          const M = StatsCore.month((k) => Pet.day(k), y, m, PetCore.dayKey(Pet.now()));
          q('.st-month').textContent = `${MONTHS[m]} ${y}`;
          q('.st-prev').disabled = ym() <= minYM; q('.st-next').disabled = ym() >= maxYM;
          q('.st-sum').innerHTML = `<div><span class="ic tm">${ICON_CLOCK}</span><b>${StatsCore.fmt(M.total.ms) || (KO() ? '0분' : '0m')}</b></div>
            <div><span class="ic">${coinIc()}</span><b>${M.total.earn}</b></div>
            <div><span class="ic cal">${ICON_CAL}</span><b>${M.total.days}</b></div>`;
          const grid = q('.st-grid'); grid.replaceChildren();
          for (let k = 0; k < M.first; k++) grid.appendChild(h('span', 'st-pad'));
          if (!M.cells.some((c) => c.key === sel)) sel = (M.cells.find((c) => c.today) || M.cells.filter((c) => c.on).pop() || M.cells[0]).key;
          const sdays = new Set((Pet.S && Pet.S.streak && Pet.S.streak.days) || []);      // 공부를 마친(Streak 칸을 채운) 날 — 오른쪽 위 모서리에 불꽃
          M.cells.forEach((c) => {
            const t = StatsCore.fmt(c.ms), fl = !c.future && (sdays.has(c.key) || c.done > 0);
            const b = h('button', 'st-cell' + (c.on ? ' on' : '') + (c.today ? ' today' : '') + (c.future ? ' future' : '') + (c.key === sel ? ' sel' : ''),
              `<b>${c.d}</b>${t ? `<span class="tm">${t}</span>` : ''}${c.earn ? `<span class="cn">${coinIc()}${c.earn}</span>` : ''}${fl ? `<i class="fl" aria-hidden="true">${TAB_IC.progress}</i>` : ''}`);
            b.type = 'button'; b.dataset.k = c.key; b.setAttribute('role', 'gridcell');
            b.setAttribute('aria-label', `${MONTHS[m]} ${c.d}${c.today ? ', today' : ''}: ${c.on ? `${t || (KO() ? '0분' : '0 minutes')} in the app, ${c.earn} coins earned` : 'no study'}${fl ? ', streak' : ''}`);
            b.setAttribute('aria-pressed', String(c.key === sel));
            b.addEventListener('click', () => { if (sel === c.key) return; Sound.tap(); sel = c.key; render(); });
            grid.appendChild(b);
          });
          dayCard(M.cells.find((c) => c.key === sel));
        }
        q('.st-prev').addEventListener('click', () => { Sound.tap(); if (--m < 0) { m = 11; y--; } sel = ''; render(); });
        q('.st-next').addEventListener('click', () => { Sound.tap(); if (++m > 11) { m = 0; y++; } sel = ''; render(); });
        render();
        off = Pet.on((t) => { if (!sec.isConnected) { if (off) { off(); off = null; } return; } if (t === 'study' || t === 'coins' || t === 'stats' || t === 'change') render(); });
      });
    }
    return { id: 'stats', mount, unmount() { if (off) { off(); off = null; } } };
  })();
