(() => {
  // Close start-up layers in the test copy: daily photocard (keeps it in the album), tutorial, install sheet, "펫 알람".
  const vis = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';      // fixed layers have no offsetParent
  const byText = (t) => [...document.querySelectorAll('button,[role=button],a,span,div')].filter((e) => vis(e) && e.textContent.trim() === t);
  let n = 0;
  for (const t of ['앨범에 넣기', '시작하기', '건너뛰기', '닫기']) for (const e of byText(t).slice(-1)) { e.click(); n++; }
  for (const b of document.querySelectorAll('button[aria-label="닫기"], .tour-skip')) if (vis(b)) { b.click(); n++; }
  const al = [...document.querySelectorAll('div,section,dialog')].filter((e) => vis(e) && /펫 알람/.test(e.innerText) && e.querySelectorAll('button').length >= 2 && e.querySelectorAll('button').length <= 3)
    .sort((a, b) => a.innerText.length - b.innerText.length)[0];
  if (al) { al.querySelectorAll('button')[0].click(); n++; }
  const covered = vis(document.querySelector('.tour')) || [...document.querySelectorAll('*')].some((e) => vis(e) && e.childElementCount === 0 &&
    /^(오늘의 포토카드|펫의 기분|펫 알람|휴대폰에 설치하기|건너뛰기|파이팅!!)$/.test(e.textContent.trim()));
  return { clicked: n, covered };
})()
