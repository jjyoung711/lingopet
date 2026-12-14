  /* ═════════ 187단계: 휴대폰에 앱으로 설치하기 — 어르신도 따라 할 수 있는 그림 안내 ═════════
     · 웹사이트판을 브라우저로 처음 열면(이미 설치한 앱으로 연 게 아니면) 'iPhone / Other phones'를 고르고, 한 화면에 한 단계씩
     · 그림 = 실제 화면을 본뜬 그림(사파리 · 삼성 인터넷 · 크롬). 누를 곳에 빨간 동그라미와 손가락
     · 안드로이드에서 설치 창을 바로 띄울 수 있으면(beforeinstallprompt) '지금 설치하기' 단추 하나로
     · 카카오톡 같은 앱 안 브라우저에서는 먼저 InApp 안내(사파리/크롬에서 열기)가 뜸 → 이 안내는 그다음에 */
  const InstallGuide = (() => {
    const ICO = 'data:image/webp;base64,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';      // 앱 아이콘 (작게, 파일 없이)
    const ua = navigator.userAgent || '';
    const ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
    const android = /Android/i.test(ua), samsung = /SamsungBrowser/i.test(ua);
    const safariVer = +((/Version\/(\d+)/.exec(ua) || [])[1] || 0);
    const standalone = () => { try { return !!(window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; } catch (e) { return false; } };
    let deferred = null, el = null;
    window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; if (el) render(); });
    window.addEventListener('appinstalled', () => { deferred = null; try { localStorage.setItem('ig-done', '1'); } catch (e) { /* 무시 */ } if (el) { S.k = 'done'; S.i = 0; render(); } });
    const need = () => !!window.__SITE && (!window.__inClaude || !!window.__firstDemo) && !standalone() && !(typeof InApp !== 'undefined' && InApp.is);      // 226단계: Claude 미리보기 안에서는 안 띄움
    /* ── 그림 조각 ── */
    const HL = '<i class="ig-hl" aria-hidden="true"></i><i class="ig-hand" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10l.6-.2a1.5 1.5 0 0 1 1.9 1l.1.3.5-.2a1.5 1.5 0 0 1 1.9.9l.1.4.4-.1a1.5 1.5 0 0 1 1.8 1.2l.7 4.3A5 5 0 0 1 15.1 23H12a5 5 0 0 1-4.1-2.1L4.6 16a1.5 1.5 0 0 1 2.3-1.9L9 16z" fill="#fff" stroke="#222" stroke-width="1.3" stroke-linejoin="round"/></svg></i>';
    const hl = (inner, cls = '') => `<span class="ig-t${cls ? ' ' + cls : ''}">${inner}${HL}</span>`;
    const page = `<div class="ig-page"><img src="${ICO}" alt=""><b>LingoPet</b><i></i><i></i><i class="s"></i></div>`;
    const phone = (inner, cls = '') => `<div class="ig-ph ${cls}" aria-hidden="true"><div class="ig-sc"><div class="ig-sb"><b>9:41</b><span>▮▮▮ ◔</span></div>${inner}</div></div>`;
    const SHARE = '<svg viewBox="0 0 24 24" class="ig-sv"><path d="M12 15V3M7.5 7.5 12 3l4.5 4.5M6 11H5v10h14V11h-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const PLUSBOX = '<svg viewBox="0 0 24 24" class="ig-sv"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    /* 226단계: 먼저 English / 한국어를 고르고, 안내는 고른 말로만 (그림 속 휴대폰 메뉴 글자도 그 말로) */
    const W = {
      ko: { mDl: '휴대폰에 설치하기', mAu: '오디오 개선하기', start: '시작하기', android: '안드로이드', notYet: '아직 없어요',
        galaxy: '갤럭시', reopen: '링고펫을 닫았다가<br>다시 열어요',
        A: { set: '설정', gen: '일반', tts: '글자 읽어주기', eng: '기본 엔진', sam: '삼성 TTS 엔진', inst: '음성 데이터 설치', zh: '중국어', ja: '일본어', sset: '삼성 TTS 엔진 설정',
          acc: '손쉬운 사용', spk: '말하기 콘텐츠', voi: '음성', izh: '중국어 (중국 본토)', ija: '일본어' },
        as: ['<b class="k">설정</b>', '아래로 내려서<br><b class="k">일반</b>', '<b class="k">글자 읽어주기</b>', '기본 엔진 옆 <b class="k">⚙</b>', '<b class="k">음성 데이터 설치</b>', '<b class="k">중국어</b> 옆 <b class="k">⬇</b> → 다운로드<br><small>일본어도 똑같이</small>'],
        ai: ['<b class="k">설정</b>', '<b class="k">손쉬운 사용</b>', '<b class="k">말하기 콘텐츠</b>', '<b class="k">음성</b>', '<b class="k">중국어</b> → 목소리 → <b class="k">⬇</b><br><small>일본어도 똑같이</small>'],
        share: '공유', bm: '북마크 추가', rl: '읽기 목록에 추가', find: '페이지에서 찾기', copy: '복사', fav: '즐겨찾기에 추가', a2h: '홈 화면에 추가', cancel: '취소', add: '추가', webapp: '웹 앱으로 열기',
        sm: ['북마크', '방문 기록', '다운로드', '광고 차단', '설정', '확대/축소'], sAdd: '현재 페이지 추가', sWhere: '다음에 현재 웹페이지 추가', sRows: ['북마크', '빠른 실행', '홈 화면', '저장된 페이지'],
        cm: ['새 탭', '새 시크릿 탭', '방문 기록', '북마크', '공유…', '페이지에서 찾기'], cA2h: '홈 화면에 추가', cDesk: '데스크톱 사이트', inst: '앱 설치', instBtn: '설치',
        title: '링고펫을 휴대폰에<br>설치해요', q: '어떤 휴대폰을 쓰세요?', iphone: '아이폰', other: '다른 휴대폰', otherSub: '갤럭시 등', later: '나중에 할게요', next: '다음 ›', ok: '알겠어요', back: '이전', close: '닫기',
        quick: '아래 <b class="k">초록 단추</b>를 누르고,<br>뜨는 창에서 <b class="k">설치</b>를 누르세요', now: '지금 설치하기', or: '안 되면', manual: '그림으로 따라 하기',
        swI: (old) => (old ? '화면 아래에 ··· 가 있어요' : '화면 아래에 ··· 가 없어요'), swA: (chrome) => (chrome ? '삼성 인터넷이에요' : '크롬(Chrome)이에요'), easy: '‘쉬운 사용 모드’에서는 안 될 수 있어요.',
        st: {
          ios26: ['오른쪽 아래 <b class="k">···</b>', '<b class="k">공유</b>', '아래로 내려서<br><b class="k">홈 화면에 추가</b>', '<b>웹 앱으로 열기</b> 켠 채로<br><b class="k">추가</b>'],
          iosOld: ['아래 가운데 <b class="k">' + SHARE + '</b>', '아래로 내려서<br><b class="k">홈 화면에 추가</b>', '<b class="k">추가</b>'],
          samsung: ['오른쪽 아래 <b class="k">≡</b>', '<b class="k">현재 페이지 추가</b>', '<b class="k">홈 화면</b>', '<b class="k">추가</b>'],
          chrome: ['오른쪽 위 <b class="k">⋮</b>', '<b class="k">홈 화면에 추가</b><br><small>또는 앱 설치</small>', '<b class="k">설치</b>'],
          done: '다 됐어요!<br>새 <b class="k">링고펫</b> 아이콘으로 여세요' } },
      en: { mDl: 'Download to your phone', mAu: 'Improve your audio', start: 'Start', android: 'Android', notYet: 'Not yet',
        galaxy: 'Galaxy', reopen: 'Close LingoPet<br>and open it again',
        A: { set: 'Settings', gen: 'General management', tts: 'Text-to-speech', eng: 'Preferred engine', sam: 'Samsung text-to-speech engine', inst: 'Install voice data', zh: 'Chinese', ja: 'Japanese', sset: 'Samsung text-to-speech engine',
          acc: 'Accessibility', spk: 'Spoken Content', voi: 'Voices', izh: 'Chinese (China mainland)', ija: 'Japanese' },
        as: ['<b class="k">Settings</b>', 'Scroll down<br><b class="k">General management</b>', '<b class="k">Text-to-speech</b>', '<b class="k">⚙</b> next to Preferred engine', '<b class="k">Install voice data</b>', '<b class="k">⬇</b> next to <b class="k">Chinese</b> → Download<br><small>Same for Japanese</small>'],
        ai: ['<b class="k">Settings</b>', '<b class="k">Accessibility</b>', '<b class="k">Spoken Content</b>', '<b class="k">Voices</b>', '<b class="k">Chinese</b> → a voice → <b class="k">⬇</b><br><small>Same for Japanese</small>'],
        share: 'Share', bm: 'Add Bookmark', rl: 'Add to Reading List', find: 'Find on Page', copy: 'Copy', fav: 'Add to Favorites', a2h: 'Add to Home Screen', cancel: 'Cancel', add: 'Add', webapp: 'Open as Web App',
        sm: ['Bookmarks', 'History', 'Downloads', 'Ad blockers', 'Settings', 'Zoom'], sAdd: 'Add page to', sWhere: 'Add current page to', sRows: ['Bookmarks', 'Quick access', 'Home screen', 'Saved pages'],
        cm: ['New tab', 'New Incognito tab', 'History', 'Bookmarks', 'Share…', 'Find in page'], cA2h: 'Add to Home screen', cDesk: 'Desktop site', inst: 'Install app', instBtn: 'Install',
        title: 'Put LingoPet<br>on your phone', q: 'Which phone do you use?', iphone: 'iPhone', other: 'Other phones', otherSub: 'Galaxy etc.', later: 'Later', next: 'Next ›', ok: 'OK', back: 'Back', close: 'Close',
        quick: 'Tap the <b class="k">green button</b>,<br>then tap <b class="k">Install</b>', now: 'Install now', or: "Didn't work?", manual: 'Follow the pictures',
        swI: (old) => (old ? 'I see ··· at the bottom' : 'No ··· at the bottom'), swA: (chrome) => (chrome ? 'I use Samsung Internet' : 'I use Chrome'), easy: 'This may not work in Easy mode.',
        st: {
          ios26: ['Tap <b class="k">···</b><br>at the bottom right', 'Tap <b class="k">Share</b>', 'Scroll down.<br>Tap <b class="k">Add to Home Screen</b>', 'Keep <b>Open as Web App</b> on.<br>Tap <b class="k">Add</b>'],
          iosOld: ['Tap <b class="k">' + SHARE + '</b><br>at the bottom', 'Scroll down.<br>Tap <b class="k">Add to Home Screen</b>', 'Tap <b class="k">Add</b>'],
          samsung: ['Tap <b class="k">≡</b><br>at the bottom right', 'Tap <b class="k">Add page to</b>', 'Tap <b class="k">Home screen</b>', 'Tap <b class="k">Add</b>'],
          chrome: ['Tap <b class="k">⋮</b><br>at the top right', 'Tap <b class="k">Add to Home screen</b><br><small>or Install app</small>', 'Tap <b class="k">Install</b>'],
          done: 'All done!<br>Open <b class="k">LingoPet</b> from the new icon' } },
    };
    let S = { k: 'lang', i: 0, lang: 'en' };
    const w = () => W[S.lang] || W.en;
    const P = () => {
      const t = w(), x = t.st;
      // 아이폰 (iOS 26 사파리: 아래 주소 막대 오른쪽 ··· )
      const iosBar26 = (dots) => `<div class="ig-i26"><span class="b">‹</span><span class="u">lingopet…</span>${dots ? hl('<span class="b">···</span>') : '<span class="b">···</span>'}</div>`;
      const iosBarOld = (sh) => `<div class="ig-iurl">lingopet…</div><div class="ig-iold"><span>‹</span><span>›</span>${sh ? hl(`<span>${SHARE}</span>`) : `<span>${SHARE}</span>`}<span>▭</span><span>⧉</span></div>`;
      const iosMenu = `${page}<div class="ig-pop">${[t.bm, t.rl].map((m) => `<p>${m}</p>`).join('')}${hl(`<p class="on">${SHARE}${t.share}</p>`, 'row')}<p>${t.find}</p></div>${iosBar26(false)}`;
      const iosShare = `<div class="ig-sheet"><div class="ig-shead"><img src="${ICO}" alt=""><b>LingoPet</b></div><p>${t.copy}</p><p>${t.rl}</p><p>${t.bm}</p><p>${t.fav}</p>${hl(`<p class="on">${t.a2h}${PLUSBOX}</p>`, 'row')}</div>`;
      const iosAdd = (webapp) => `<div class="ig-add"><div class="ig-atop"><span>${t.cancel}</span><b>${t.a2h}</b>${hl(`<span class="add">${t.add}</span>`)}</div><div class="ig-arow"><img src="${ICO}" alt=""><span>LingoPet</span></div>${webapp ? `<div class="ig-tog"><span>${t.webapp}</span><i></i></div>` : ''}</div>`;
      // 삼성 인터넷 (아래 막대 오른쪽 ≡)
      const sBar = (menu) => `<div class="ig-surl">🔒 lingopet…</div>${page}<div class="ig-sbar"><span>‹</span><span>›</span><span>⌂</span><span>☆</span><span>▢</span>${menu ? hl('<span>≡</span>') : '<span>≡</span>'}</div>`;
      const sMenu = `<div class="ig-surl">🔒 lingopet…</div><div class="ig-sgrid">${t.sm.map((m) => `<p><i></i>${m}</p>`).join('')}${hl(`<p class="on"><i>＋</i>${t.sAdd}</p>`, 'cell')}<p><i></i>${t.share}</p></div>`;
      const sWhere = `<div class="ig-dlg"><b>${t.sWhere}</b><p>${t.sRows[0]}</p><p>${t.sRows[1]}</p>${hl(`<p class="on">${t.sRows[2]}</p>`, 'row')}<p>${t.sRows[3]}</p></div>`;
      const sAdd = `<div class="ig-dlg"><b>${t.a2h}</b><div class="ig-arow"><img src="${ICO}" alt=""><span>LingoPet</span></div><div class="ig-btn2"><span>${t.cancel}</span>${hl(`<span class="add">${t.add}</span>`)}</div></div>`;
      // 크롬 (위 주소 막대 오른쪽 ⋮)
      const cBar = (dots) => `<div class="ig-curl"><span>🔒 lingopet…</span>${dots ? hl('<b>⋮</b>') : '<b>⋮</b>'}</div>${page}`;
      const cMenu = `<div class="ig-curl"><span>🔒 lingopet…</span><b>⋮</b></div><div class="ig-cmenu">${t.cm.map((m) => `<p>${m}</p>`).join('')}${hl(`<p class="on">${t.cA2h}</p>`, 'row')}<p>${t.cDesk}</p></div>`;
      const cAdd = `<div class="ig-dlg"><b>${t.inst}</b><div class="ig-arow"><img src="${ICO}" alt=""><span>LingoPet</span></div><div class="ig-btn2"><span>${t.cancel}</span>${hl(`<span class="add">${t.instBtn}</span>`)}</div></div>`;
      return {
        ios26: [[phone(page + iosBar26(true)), x.ios26[0]], [phone(iosMenu), x.ios26[1]], [phone(page + iosShare, 'dim'), x.ios26[2]], [phone(iosAdd(true)), x.ios26[3]]],
        iosOld: [[phone(page + iosBarOld(true)), x.iosOld[0]], [phone(page + iosShare, 'dim'), x.iosOld[1]], [phone(iosAdd(false)), x.iosOld[2]]],
        samsung: [[phone(sBar(true)), x.samsung[0]], [phone(sMenu), x.samsung[1]], [phone(page + sWhere, 'dim'), x.samsung[2]], [phone(page + sAdd, 'dim'), x.samsung[3]]],
        chrome: [[phone(cBar(true)), x.chrome[0]], [phone(cMenu), x.chrome[1]], [phone(page + cAdd, 'dim'), x.chrome[2]]],
      };
    };
    const home = `<div class="ig-home">${['#FF9F43', '#54A0FF', '#1DD1A1', '#FF6B6B', '#A29BFE', '#FECA57', '#48DBFB', '#C8D6E5'].map((c) => `<i style="background:${c}"></i>`).join('')}<span class="ig-appc">${hl(`<img src="${ICO}" alt="">`, 'app')}<b>LingoPet</b></span></div>`;
    const DONE = () => [phone(home), w().st.done];
    /* 230단계: 오디오 개선하기 — 갤럭시(삼성 TTS 엔진에 중국어·일본어 음성 데이터 받기) · 아이폰. 한 장에 한 단계 */
    const GEAR = '<svg viewBox="0 0 24 24" class="au-ic"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm8 3.5-.1-1.2 2-1.6-2-3.4-2.4.9a7.6 7.6 0 0 0-2-1.2L15 3h-4l-.5 2.5a7.6 7.6 0 0 0-2 1.2l-2.4-.9-2 3.4 2 1.6L6 12l.1 1.2-2 1.6 2 3.4 2.4-.9a7.6 7.6 0 0 0 2 1.2L11 21h4l.5-2.5a7.6 7.6 0 0 0 2-1.2l2.4.9 2-3.4-2-1.6.1-1.2Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    const DLI = '<svg viewBox="0 0 24 24" class="au-ic"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const PH = (n) => Array.from({ length: n }, (_, k) => `<p class="au-r ph"><i></i><span style="width:${[62, 48, 70, 54, 40][k % 5]}%"></span></p>`).join('');      // 다른 줄은 회색 막대 (정확히 모르는 글자는 그리지 않음)
    const grp = (rows) => `<div class="au-g">${rows}</div>`;
    const scr = (title, body, ios) => `<div class="au-scr${ios ? ' ios' : ''}"><h4 class="au-h">${title}</h4>${body}</div>`;
    const AP = () => {
      const a = w().A, row = (txt, extra = '') => `<p class="au-r on"><i></i><b>${txt}</b>${extra}</p>`;
      const home = (ios) => `<div class="au-home${ios ? ' ios' : ''}">${Array.from({ length: 10 }, (_, k) => `<span class="au-app"><i style="background:${['#FF9F43', '#54A0FF', '#1DD1A1', '#FF6B6B', '#A29BFE', '#FECA57', '#48DBFB', '#C8D6E5', '#FD79A8', '#55EFC4'][k]}"></i><em></em></span>`).join('')}${hl(`<span class="au-app set"><i>${GEAR}</i><em>${a.set}</em></span>`)}</div>`;
      return {
        galaxy: [
          [phone(home(false)), 0],
          [phone(scr(a.set, grp(PH(3)) + grp(PH(3)) + grp(PH(1) + hl(row(a.gen), 'row')))), 1],
          [phone(scr(a.gen, grp(PH(3)) + grp(hl(row(a.tts), 'row') + PH(1)) + grp(PH(2)))), 2],
          [phone(scr(a.tts, grp(`<p class="au-r on"><b>${a.eng}<small>${a.sam}</small></b>${hl(`<span class="g">${GEAR}</span>`)}</p>` + PH(1)) + grp(PH(2)))), 3],
          [phone(scr(a.sset, grp(PH(1) + hl(row(a.inst), 'row')) + grp(PH(2)))), 4],
          [phone(scr(a.inst, grp(PH(2) + `<p class="au-r on"><b>${a.zh}</b>${hl(`<span class="g dl">${DLI}</span>`)}</p>` + PH(1) + `<p class="au-r"><b>${a.ja}</b><span class="g dl">${DLI}</span></p>` + PH(1)))), 5],
        ],
        iphone: [
          [phone(home(true)), 0],
          [phone(scr(a.set, grp(PH(3)) + grp(PH(2) + hl(row(a.acc), 'row')) + grp(PH(2)), true)), 1],
          [phone(scr(a.acc, grp(PH(3)) + grp(PH(1) + hl(row(a.spk), 'row') + PH(1)), true)), 2],
          [phone(scr(a.spk, grp(PH(2)) + grp(hl(row(a.voi), 'row') + PH(1)), true)), 3],
          [phone(scr(a.voi, grp(PH(2) + hl(row(a.izh, `<span class="g dl">${DLI}</span>`), 'row') + PH(1) + `<p class="au-r"><i></i><b>${a.ija}</b></p>` + PH(1)), true)), 4],
        ],
      };
    };
    const AUDONE = () => [`<div class="ig-test"><button type="button" data-l="zh" lang="zh-CN">${AU_IC}<b>中文</b><i class="ig-r"></i></button><button type="button" data-l="ja" lang="ja">${AU_IC}<b>日本語</b><i class="ig-r"></i></button></div>`, w().reopen];
    const isAu = () => S.k === 'audioS' || S.k === 'audioI';
    const path = () => { if (isAu()) { const q = AP()[S.k === 'audioI' ? 'iphone' : 'galaxy'], t = w(); return q.map(([pic, k]) => [pic, (S.k === 'audioI' ? t.ai : t.as)[k]]); } const p = P(); return S.k === 'iphone' ? (S.old ? p.iosOld : p.ios26) : S.k === 'android' ? (S.chrome ? p.chrome : p.samsung) : null; };
    /* 230단계: 처음 여는 사람 공지 — 언어 고르기 → 휴대폰에 설치하기 · 오디오 개선하기(기기에 중국어·일본어 음성 받기) */
    const DL_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M12 7.5v7M9 11.5l3 3 3-3"/></svg>';
    const AU_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>';
    const hasV = (l) => { try { return !!(typeof Speech !== 'undefined' && Speech.voice && Speech.voice(l)); } catch (e) { return false; } };
    const auOk = () => hasV('zh') && hasV('ja');
    const seenNotice = () => { try { return localStorage.getItem('lp-notice') === '1'; } catch (e) { return true; } };
    const lastLang = () => { if (typeof Lang !== 'undefined' && Lang.get()) return Lang.get(); try { const l = localStorage.getItem('ig-lang'); if (l === 'ko' || l === 'en') return l; } catch (e) { /* 무시 */ } return /^ko/i.test(navigator.language || '') ? 'ko' : 'en'; };
    function render() {
      if (!el) return;
      const box = el.querySelector('.ig-card'), t = w();
      box.setAttribute('lang', S.k === 'lang' ? 'en' : S.lang);
      if (S.k === 'lang') {      // 226단계: 맨 처음 — English / 한국어
        const sel = lastLang();
        box.innerHTML = `<button class="ig-x" type="button" aria-label="Close">×</button><img class="ig-logo" src="${ICO}" alt="">
          <div class="ig-pick ig-lang"><button type="button" data-l="en"${sel === 'en' ? ' class="sel"' : ''}><span class="ig-lg" aria-hidden="true">A</span><b>English</b></button>
            <button type="button" data-l="ko" lang="ko"${sel === 'ko' ? ' class="sel"' : ''}><span class="ig-lg" aria-hidden="true">가</span><b>한국어</b></button></div>`;
        box.querySelectorAll('.ig-lang button').forEach((b) => b.addEventListener('click', () => { Sound.tap(); S = { k: 'menu', i: 0, lang: b.dataset.l }; try { localStorage.setItem('ig-lang', S.lang); } catch (e) { /* 무시 */ } render(); }));
      } else if (S.k === 'pick') {
        box.innerHTML = `<button class="ig-x" type="button" aria-label="${t.close}">×</button><button class="ig-back ig-lback" type="button" aria-label="${t.back}">‹</button><img class="ig-logo" src="${ICO}" alt="">
          <h2>${t.title}</h2><p class="ig-q">${t.q}</p>
          <div class="ig-pick ${S.lang}"><button type="button" data-k="iphone"${ios ? ' class="me"' : ''}><span class="ig-pi"></span><b>${t.iphone}</b></button>
            <button type="button" data-k="android"${android ? ' class="me"' : ''}><span class="ig-pi a"></span><b>${t.other}</b><small>${t.otherSub}</small></button></div>
          <button class="ig-later" type="button">${t.later}</button>`;
        box.querySelectorAll('.ig-pick button').forEach((b) => b.addEventListener('click', () => { Sound.tap(); S = { k: b.dataset.k, i: 0, lang: S.lang, old: ios && safariVer > 0 && safariVer < 26, chrome: android && !samsung }; render(); }));
        box.querySelector('.ig-lback').addEventListener('click', () => { Sound.tap(); S = { k: 'menu', i: 0, lang: S.lang }; render(); });
        box.querySelector('.ig-later').addEventListener('click', () => { Sound.tap(); S = { k: 'menu', i: 0, lang: S.lang }; render(); });
      } else if (S.k === 'done') {
        const D = DONE();
        box.innerHTML = `<button class="ig-x" type="button" aria-label="${t.close}">×</button>${D[0]}<p class="ig-say">${D[1]}</p><button class="cta ig-ok" type="button">${t.ok}</button>`;
        box.querySelector('.ig-ok').addEventListener('click', () => { Sound.tap(); S = { k: 'menu', i: 0, lang: S.lang, dl: true }; render(); });
      } else if (S.k === 'menu') {
        const showDl = need(), au = auOk();
        box.innerHTML = `<button class="ig-x" type="button" aria-label="${t.close}">×</button>${typeof Lang !== 'undefined' ? '' : `<button class="ig-back ig-lback" type="button" aria-label="${t.back}">‹</button>`}<img class="ig-logo" src="${ICO}" alt="">
          <div class="ig-menu">${showDl ? `<button type="button" class="ig-mi dl${S.dl ? ' ok' : ''}" data-k="pick"><span class="ig-mic">${DL_IC}</span><b>${t.mDl}</b><span class="ig-go" aria-hidden="true">›</span></button>` : ''}
            <button type="button" class="ig-mi au${au ? ' ok' : ''}" data-k="audio"><span class="ig-mic">${AU_IC}</span><b>${t.mAu}</b><span class="ig-go" aria-hidden="true">›</span></button></div>
          <button class="cta ig-ok ig-start" type="button">${t.start}</button>`;
        box.querySelectorAll('.ig-mi').forEach((b) => b.addEventListener('click', () => { Sound.tap(); S = { k: b.dataset.k, i: 0, lang: S.lang, dl: S.dl }; render(); }));
        const lb = box.querySelector('.ig-lback'); if (lb) lb.addEventListener('click', () => { Sound.tap(); S = { k: 'lang', i: 0, lang: S.lang }; render(); });
        box.querySelector('.ig-start').addEventListener('click', () => { Sound.tap(); close(); });
      } else if (S.k === 'audio') {
        box.innerHTML = `<button class="ig-x" type="button" aria-label="${t.close}">×</button><button class="ig-back ig-lback" type="button" aria-label="${t.back}">‹</button>
          <span class="ig-aui" aria-hidden="true">${AU_IC}</span><h2>${t.mAu}</h2>
          <div class="ig-pick ${S.lang}"><button type="button" data-k="audioS"${!ios ? ' class="me"' : ''}><span class="ig-pi a"></span><b>${t.galaxy}</b></button>
            <button type="button" data-k="audioI"${ios ? ' class="me"' : ''}><span class="ig-pi"></span><b>${t.iphone}</b></button></div>`;
        box.querySelectorAll('.ig-pick button').forEach((b) => b.addEventListener('click', () => { Sound.tap(); S = { k: b.dataset.k, i: 0, lang: S.lang, dl: S.dl }; render(); }));
        box.querySelector('.ig-lback').addEventListener('click', () => { Sound.tap(); S = { k: 'menu', i: 0, lang: S.lang, dl: S.dl }; render(); });
      } else {
        const L = path(), au = isAu(), last = S.i >= L.length, st = last ? (au ? AUDONE() : DONE()) : L[S.i], n = L.length + 1;
        const quick = S.k === 'android' && deferred && S.i === 0;      // 설치 창을 바로 띄울 수 있으면 단추 하나
        box.innerHTML = `<button class="ig-x" type="button" aria-label="${t.close}">×</button>
          <div class="ig-top"><button class="ig-back" type="button" aria-label="${t.back}">‹</button><span class="ig-dots">${Array.from({ length: n }, (_, k) => `<i class="${k === S.i ? 'on' : k < S.i ? 'done' : ''}"></i>`).join('')}</span><b class="ig-num">${S.i + 1} / ${n}</b></div>
          ${quick ? `<div class="ig-quick"><p class="ig-say">${t.quick}</p><button class="cta ig-now" type="button">${t.now}</button><p class="ig-or">${t.or} <button type="button" class="ig-manual">${t.manual}</button></p></div>`
            : `${st[0]}<p class="ig-say">${st[1]}</p>`}
          ${!quick ? `<div class="ig-nav">${last ? `<button class="cta ig-ok" type="button">${t.ok}</button>` : `<button class="cta ig-next" type="button">${t.next}</button>`}</div>` : ''}
          ${!last && !quick && !au ? `<p class="ig-alt"><button type="button" class="ig-sw">${S.k === 'iphone' ? t.swI(S.old) : t.swA(S.chrome)}</button></p>` : ''}
          ${S.k === 'android' && !S.chrome && !last && !quick ? `<p class="ig-note">${t.easy}</p>` : ''}`;
        const q = (s) => box.querySelector(s);
        q('.ig-back').addEventListener('click', () => { Sound.tap(); if (S.i > 0) S.i--; else S = { k: au ? 'audio' : 'pick', i: 0, lang: S.lang, dl: S.dl }; render(); });
        if (q('.ig-next')) q('.ig-next').addEventListener('click', () => { Sound.tap(); S.i++; render(); });
        if (q('.ig-ok')) q('.ig-ok').addEventListener('click', () => { Sound.tap(); S = { k: 'menu', i: 0, lang: S.lang, dl: au ? S.dl : true }; render(); });
        box.querySelectorAll('.ig-test button').forEach((b) => b.addEventListener('click', () => {      // 그 말 음성이 있으면 읽어 주고 ✓, 없으면 '아직 없어요'
          const l = b.dataset.l, ok = hasV(l), r = b.querySelector('.ig-r');
          b.classList.toggle('ok', ok); b.classList.toggle('no', !ok); r.textContent = ok ? '✓' : t.notYet;
          if (ok) { try { Speech.unlock(); Speech.say(l === 'zh' ? '你好' : 'こんにちは', l); } catch (e) { /* 무시 */ } } else Sound.tap();
        }));
        if (q('.ig-sw')) q('.ig-sw').addEventListener('click', () => { Sound.tap(); if (S.k === 'iphone') S.old = !S.old; else S.chrome = !S.chrome; S.i = 0; render(); });
        if (q('.ig-now')) q('.ig-now').addEventListener('click', async () => { Sound.tap(); const d = deferred; if (!d) { render(); return; } try { d.prompt(); const r = await d.userChoice; deferred = null; if (r && r.outcome === 'accepted') { S = { k: 'done', i: 0, lang: S.lang }; } } catch (e) { deferred = null; } render(); });
        if (q('.ig-manual')) q('.ig-manual').addEventListener('click', () => { Sound.tap(); deferred = null; render(); });
      }
      const x = box.querySelector('.ig-x'); if (x) x.addEventListener('click', () => { Sound.tap(); close(); });
      box.scrollTop = 0;
    }
    function open(start) {
      if (el) return;
      S = { k: start === 'audio' ? 'audio' : (typeof Lang !== 'undefined' ? 'menu' : 'lang'), i: 0, lang: lastLang() };      // 메뉴의 '오디오 개선하기'는 바로 그 안내로      // 226단계: 맨 처음은 English / 한국어 고르기
      el = h('div', 'ig', '<div class="ig-card" role="dialog" aria-modal="true" aria-label="Install LingoPet" lang="en" translate="no"></div>');
      document.body.appendChild(el); render();
      requestAnimationFrame(() => el && el.classList.add('on'));
    }
    function close() { if (!el) return; const e0 = el; el = null; e0.classList.remove('on'); setTimeout(() => e0.remove(), 250); try { sessionStorage.setItem('ig-seen', '1'); localStorage.setItem('lp-notice', '1'); } catch (e) { /* 무시 */ } }
    /* 앱을 열 때: 웹사이트판을 브라우저로 열었으면 이번 방문에 한 번 */
    const firstTime = () => !seenNotice() && (!window.__inClaude || !!window.__firstDemo) && !(typeof InApp !== 'undefined' && InApp.is);      // 처음 여는 사람(설치한 앱으로 처음 열어도)
    function maybe() {
      if (!need() && !firstTime()) return;
      try { if (sessionStorage.getItem('ig-seen')) return; } catch (e) { /* 무시 */ }
      setTimeout(() => { if ((need() || firstTime()) && !el && !document.querySelector('.ia-sheet')) open(); }, 1600);
    }
    return { need, open, close, maybe, isOpen: () => !!el };
  })();
  window.__install = InstallGuide;      // 확인용

  /* 195단계: 펫 옮기기 — 아이폰은 사파리와 홈 화면 앱의 저장 공간이 따로라, 홈 화면 앱을 처음 열면 새 계정처럼 보임
     여기(원래 쓰던 곳)에서 Copy my pet → 새 곳에서 Paste my pet. 서버 없이 글자 코드 하나로 */
  const PetMove = (() => {
    let el = null, code = '', making = null;
    const pmEsc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const has = () => !!(Pet.S && Pet.S.profile && Pet.S.dog);
    function close() { if (el) { el.remove(); el = null; } code = ''; making = null; }
    const T = (en, ko) => (typeof Lang !== 'undefined' && Lang.get() === 'ko' ? ko : en);
    function sheet(html) {
      if (!el) { el = document.createElement('div'); el.className = 'pm'; el.setAttribute('translate', 'no'); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', T('Move my pet', '펫 옮기기')); el.addEventListener('click', (e) => { if (e.target === el) close(); }); document.body.appendChild(el); }
      el.innerHTML = `<div class="pm-card"><button class="pm-x" type="button" aria-label="${T('Close', '닫기')}">×</button>${html}</div>`;
      el.querySelector('.pm-x').addEventListener('click', () => { Sound.tap(); close(); });
      return (s) => el.querySelector(s);
    }
    function open() {
      if (has()) { making = Pet.exportCode().then((c) => (code = c)).catch(() => ''); }      // 미리 만들어 둠 → 누르는 순간 바로 복사 (아이폰은 누른 직후에만 복사 허용)
      const D = has() ? Pet.S.dog : null;
      const q = sheet(`<h3>${T('Move my pet', '펫 옮기기')}</h3>
        <ol class="pm-steps">${T('<li><b>Copy my pet</b> on the phone or browser that has your pet.</li><li>Open LingoPet in the new place.</li><li>Tap <b>Paste my pet</b> there.</li>',
          '<li>펫이 있는 폰이나 브라우저에서 <b>펫 복사</b>를 눌러요.</li><li>새 곳에서 링고펫을 열어요.</li><li>거기서 <b>펫 붙여넣기</b>를 눌러요.</li>')}</ol>
        ${D ? `<button class="cta pm-copy" type="button">${T('Copy my pet', '펫 복사')} · ${pmEsc(D.name)}</button>` : ''}
        <button class="${D ? 'pm-sec' : 'cta'} pm-paste" type="button">${T('Paste my pet', '펫 붙여넣기')}</button>
        <p class="pm-msg" role="status" aria-live="polite"></p>`);
      const msg = (t, bad) => { const m = q('.pm-msg'); m.textContent = t; m.classList.toggle('bad', !!bad); };
      if (q('.pm-copy')) q('.pm-copy').addEventListener('click', () => {
        Sound.tap();
        const done = () => { q('.pm-copy').textContent = T('Copied ✓', '복사됐어요 ✓'); msg(T('Now open LingoPet in the new place and tap “Paste my pet”.', '새 곳에서 링고펫을 열고 “펫 붙여넣기”를 누르세요.')); };
        const fail = () => { manualCopy(); };
        if (code && navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(code).then(done, fail); return; }
        if (navigator.clipboard && window.ClipboardItem && making) {
          try { navigator.clipboard.write([new ClipboardItem({ 'text/plain': making.then((c) => new Blob([c], { type: 'text/plain' })) })]).then(done, fail); return; } catch (e) { /* 아래로 */ }
        }
        (making || Promise.resolve(code)).then(() => fail());
      });
      q('.pm-paste').addEventListener('click', async () => {
        Sound.tap();
        let txt = '';
        try { if (navigator.clipboard && navigator.clipboard.readText) txt = await navigator.clipboard.readText(); } catch (e) { txt = ''; }
        if (/LINGOPET1:/.test(txt)) { bring(txt); return; }
        manualPaste(txt ? T('The copied text is not a LingoPet code.', '복사한 글자가 링고펫 코드가 아니에요.') : '');
      });
      function manualCopy() {      // 복사가 막히면: 코드를 보여 주고 직접 길게 눌러 복사
        const q2 = sheet(`<h3>${T('Copy this code', '이 글자를 모두 복사하세요')}</h3><textarea class="pm-code" readonly rows="5"></textarea><button class="cta pm-sel" type="button">${T('Select all', '모두 선택')}</button><p class="pm-msg">${T('Long-press the box → Copy.', '상자를 길게 누르고 복사를 눌러요.')}</p>`);
        const ta = q2('.pm-code'); ta.value = code || ''; q2('.pm-sel').addEventListener('click', () => { ta.focus(); ta.select(); try { document.execCommand('copy'); } catch (e) { /* 무시 */ } });
      }
    }
    function manualPaste(err) {
      const q = sheet(`<h3>${T('Paste my pet', '펫 붙여넣기')}</h3><p class="pm-lead">${T('Long-press the box and tap <b>Paste</b>.', '상자를 길게 누르고 <b>붙여넣기</b>를 눌러요.')}</p>
        <textarea class="pm-code" rows="5" placeholder="LINGOPET1:…"></textarea><button class="cta pm-go" type="button">${T('Bring my pet', '펫 가져오기')}</button><p class="pm-msg bad" role="status" aria-live="polite">${err || ''}</p>`);
      q('.pm-go').addEventListener('click', () => { Sound.tap(); bring(q('.pm-code').value); });
    }
    async function bring(txt) {
      const o = await Pet.readCode(txt);
      if (!o) { manualPaste(T('This is not a LingoPet code. Copy it again.', '링고펫 코드가 아니에요. 다시 복사해 주세요.')); return; }
      const nw = o.S.dog ? o.S.dog.name : (o.S.profile && o.S.profile.nick) || T('your pet', '내 펫');
      const go = async () => {
        const q = sheet(`<h3>${T('Bringing ' + pmEsc(nw) + '…', pmEsc(nw) + ' 데려오는 중…')}</h3>`);
        const ok = await Pet.importData(o);
        if (!ok) { sheet(`<h3>${T('Could not save', '저장하지 못했어요')}</h3><p class="pm-lead">${T('Please try again.', '다시 해 주세요.')}</p>`); return; }
        q('h3').textContent = T(`Welcome back, ${nw}!`, `${nw}, 어서 와요!`); try { Sound.fanfare(); } catch (e) { /* 무시 */ }
        setTimeout(() => { window.__skipExitSave = true; location.reload(); }, 1200);
      };
      if (has() && Pet.S.dog && !(Pet.S.dog.name === nw && Pet.S.dog.id === (o.S.dog || {}).id)) {
        const q = sheet(`<h3>${T('Replace the pet here?', '여기 있는 펫을 바꿀까요?')}</h3><p class="pm-lead">${T('This phone has <b>' + pmEsc(Pet.S.dog.name) + '</b>. Bring <b>' + pmEsc(nw) + '</b> instead?', '이 폰의 펫 <b>' + pmEsc(Pet.S.dog.name) + '</b> 대신 <b>' + pmEsc(nw) + '</b> 데려올까요?')}</p>
          <button class="cta pm-yes" type="button">${T('Bring ' + pmEsc(nw), pmEsc(nw) + ' 데려오기')}</button><button class="pm-sec pm-no" type="button">${T('Cancel', '취소')}</button>`);
        q('.pm-yes').addEventListener('click', () => { Sound.tap(); go(); }); q('.pm-no').addEventListener('click', () => { Sound.tap(); close(); });
      } else go();
    }
    return { open, close };
  })();
  window.__petMove = PetMove;
