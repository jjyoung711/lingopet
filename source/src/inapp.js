  /* ═════════ 82단계: 카카오톡·인스타 같은 '앱 안 브라우저'에서 열었을 때 ═════════
     앱 안 브라우저는 소리·마이크·구글 로그인을 막는 일이 많음 → 처음 한 번, 큰 단추 하나로 크롬/사파리에서 열도록 도와줌
     · 단추: 앱별로 바깥 브라우저를 여는 주소를 먼저 시도 (카카오톡 openExternal · 안드로이드 크롬 intent · 아이폰 사파리)
       아티팩트 화면이 이런 주소를 막을 수 있어서, 같은 화면에 '⋯ → 다른 브라우저로 열기' 그림 안내와 '링크 복사'를 함께 둠
     · '그냥 여기서 할게요'로 닫으면 이번 방문 동안 다시 안 띄움. 말하기 게임 시작 화면에는 작은 단추로 한 번 더 */
  const InApp = (() => {
    const SHARE_URL = window.__SITE ? location.origin + location.pathname : 'https://claude.ai/artifact/N8eSA7fD2uh7APCuS3qAhQ';      // 공유 링크 (최신 게시본 · 89단계: 웹사이트판은 그 사이트 주소)
    const ua = navigator.userAgent || '';
    const APPS = [[/KAKAOTALK/i, '카카오톡', 'kakao'], [/KAKAOSTORY/i, '카카오스토리', 'kakao'], [/NAVER\(inapp|NAVER\//i, '네이버 앱', ''], [/DaumApps/i, '다음 앱', ''],
      [/Instagram/i, '인스타그램', ''], [/FBAN|FBAV|FB_IAB|FBIOS/i, '페이스북', ''], [/\bLine\//i, '라인', ''], [/BAND\//i, '밴드', ''], [/everytimeApp/i, '에브리타임', ''],
      [/Barcelona/i, '스레드', ''], [/musical_ly|BytedanceWebview|TikTok/i, '틱톡', ''], [/Snapchat/i, '스냅챗', ''], [/MicroMessenger/i, '위챗', '']];
    const hit = APPS.find(([re]) => re.test(ua));
    const android = /Android/i.test(ua), ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
    const is = !!hit;
    const appName = hit ? hit[1] : '';
    const browser = ios ? 'Safari' : 'Chrome';
    /* 83단계: Claude 화면 안에서는 '바깥 브라우저로 여는 주소'가 막힘("이 링크는 여기에서 열 수 없습니다") → 그 단추는 빼고,
       앱이 뜨기 전에 화면 가득 영어 안내: 오른쪽 아래 ⋮ → 'Open in other browser'. 링크 복사도 함께 */
    const appEn = { 카카오톡: 'KakaoTalk', 카카오스토리: 'KakaoStory', '네이버 앱': 'the NAVER app', '다음 앱': 'the Daum app', 인스타그램: 'Instagram', 페이스북: 'Facebook', 라인: 'LINE', 밴드: 'BAND', 에브리타임: 'Everytime', 스레드: 'Threads', 틱톡: 'TikTok', 스냅챗: 'Snapchat', 위챗: 'WeChat' }[appName] || 'another app';
    const kakao = !!(hit && hit[2] === 'kakao');
    const MENU = ios ? '⋯' : '⋮';
    const KO = () => !!(window.Lang && Lang.get() === 'ko');
    const OPT = ios ? ['Open in Safari', 'Safari로 열기'] : ['Open in other browser', '다른 브라우저로 열기'];
    const appKo = hit ? appName : '다른 앱';
    const open = (onDone) => {
      if (document.querySelector('.ia-sheet')) return;
      const wrap = document.createElement('div'); wrap.className = 'ia-sheet'; wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-labelledby', 'iaTitle');
      const ko = KO();
      wrap.innerHTML = ko ? `<div class="ia-card" lang="ko" translate="no">
          <p class="ia-k" id="iaTitle">${browser}에서 열어 주세요</p>
          <p class="ia-why">지금 ${appKo} 안에서 열려 있어요. 소리와 말하기가 안 될 수 있어요.</p>
          <ol class="ia-steps">
            <li><span class="ia-n">1</span><span class="ia-dot"><b>${MENU}</b></span><span>화면 <b>오른쪽 아래</b>${kakao ? '' : '(또는 오른쪽 위)'}의 <b>${MENU}</b>를 눌러요.</span></li>
            <li><span class="ia-n">2</span><span class="ia-dot out">↗</span><span><b>“${OPT[1]}”</b>를 눌러요.</span></li></ol>
          <button class="ghost ia-copy" type="button">링크 복사</button>
          <p class="ia-url" hidden><span>${browser}에 붙여넣어요:</span><input type="text" readonly value="${SHARE_URL}" aria-label="링크"></p>
          <button class="ia-stay" type="button">그냥 여기서 할게요</button></div>
        <span class="ia-arrow" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M8 6c14 4 22 12 24 26" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M22 28l10 6 4-11" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>` : `<div class="ia-card" lang="en" translate="no">
          <p class="ia-k" id="iaTitle">Please open this in ${browser}</p>
          <p class="ia-why">You are inside ${appEn}. Sound and speaking may not work here.</p>
          <ol class="ia-steps">
            <li><span class="ia-n">1</span><span class="ia-dot"><b>${MENU}</b></span><span>Tap <b>${MENU}</b> at the <b>bottom right</b> of the screen${kakao ? '' : ' (or at the top right)'}.</span></li>
            <li><span class="ia-n">2</span><span class="ia-dot out">↗</span><span>Tap <b>“${OPT[0]}”</b></span></li></ol>
          <button class="ghost ia-copy" type="button">Copy link</button>
          <p class="ia-url" hidden><span>Paste this into ${browser}:</span><input type="text" readonly value="${SHARE_URL}" aria-label="Link to this page"></p>
          <button class="ia-stay" type="button">Continue here anyway</button></div>
        <span class="ia-arrow" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M8 6c14 4 22 12 24 26" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M22 28l10 6 4-11" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;
      document.body.appendChild(wrap);
      const close = () => { wrap.classList.remove('on'); setTimeout(() => wrap.remove(), 250); if (onDone) onDone(); };
      wrap.querySelector('.ia-copy').addEventListener('click', (e) => {
        const b = e.currentTarget, box = wrap.querySelector('.ia-url'), inp = box.querySelector('input');
        const done = (ok) => { b.textContent = ok ? (KO() ? `복사됐어요! ${browser}를 열어 붙여넣어요.` : `Copied! Open ${browser} and paste it.`) : (KO() ? '아래 링크를 복사해요' : 'Copy the link below'); b.classList.add('done'); box.hidden = ok; if (!ok) { inp.focus(); inp.select(); } };
        try { navigator.clipboard.writeText(SHARE_URL).then(() => done(true), () => done(false)); } catch (err) { done(false); }
      });
      wrap.querySelector('.ia-stay').addEventListener('click', () => { try { sessionStorage.setItem('ia-seen', '1'); } catch (e) { /* 무시 */ } close(); });
      requestAnimationFrame(() => wrap.classList.add('on'));
    };
    function check() {                                                    // 앱을 열자마자 (시작 그림보다 먼저, 그 위에)
      if (!is) return;
      let seen = null; try { seen = sessionStorage.getItem('ia-seen'); } catch (e) { seen = null; }
      if (seen) return;
      open();
    }
    if (is) { if (document.body) check(); else document.addEventListener('DOMContentLoaded', check); }      // 앱 코드가 다 뜨기 전에 바로
    /* 말하기 게임 시작 화면에 넣는 작은 단추 */
    const chip = () => (is ? (KO() ? `<button class="ia-chip" type="button" lang="ko" translate="no"><span>소리와 말하기는 ${browser}에서 가장 잘 돼요.</span><b>${browser}에서 여는 방법 ›</b></button>` : `<button class="ia-chip" type="button" lang="en" translate="no"><span>Sound and speaking work best in ${browser}.</span><b>How to open in ${browser} ›</b></button>`) : '');
    function wire(root) { const b = root && root.querySelector('.ia-chip'); if (b) b.addEventListener('click', () => { Sound.tap && Sound.tap(); open(); }); }
    window.__inapp = { is, app: appName };      // 확인용
    return { is, check, open, chip, wire };
  })();
