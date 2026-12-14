/* 윷놀이 — 대조표. 앱 언어가 English 일 때 한국어 → English, 한국어 일 때 규칙 창의 영어 → 한국어.
   [한국어, English] = 한국어를 영어로만 · [English, 한국어] = 영어를 한국어로만 · {0} {*0} = 이름·숫자 자리 */
if (window.Lang) Lang.add([
  ['나가기', 'Exit'], ['닫기', 'Close'], ['계속', 'Continue'], ['다시', 'Again'], ['연결', 'Connect'], ['수락', 'Accept'], ['거절', 'Decline'], ['친구', 'Friend'],
  ['규칙', 'Rules'], ['게임 종료', 'End game'], ['소리 끄기', 'Turn sound off'], ['소리 켜기', 'Turn sound on'], ['초대', 'Invite'], ['시작', 'Start'],
  ['지금 확인해!', 'Check now!'], ['로그인이 필요해요.', 'Please sign in.'], ['인터넷 연결을 확인해 주세요.', 'Please check your internet connection.'],
  ['잠시 뒤에 다시 해 주세요.', 'Please try again in a moment.'], ['먼저 연결해 주세요.', 'Please connect first.'], ['초대를 다시 확인해 주세요.', 'Please check the invitation again.'],
  ['윷놀이', 'Yutnori'], ['한 판?', 'Play?'], ['윷놀이 한 판?', 'Play Yutnori?'], ['친구와 하기', 'Play with a friend'], ['AI와 하기', 'Play the AI'], ['한 기기에서', 'On this device'],
  ['참가자 {0}', 'Player {0}'], ['참가자', 'Player'], ['띵!', 'Ding!'], ['윷 던지기', 'Throw the yut sticks'], ['연결됨', 'Connected'], ['접속됨', 'Online'], ['연결 중…', 'Connecting…'],
  ['온라인', 'Online'], ['오프라인', 'Offline'], ['상태 확인 중', 'Checking status'], ['다시 해 주세요.', 'Please try again.'], ['대신 두기', 'Auto-play'],
  ['링고펫 윷놀이', 'LingoPet Yutnori'], ['윷놀이 규칙', 'Yutnori rules'], ['윷놀이 초대', 'Yutnori invitation'], ['{*0}님의 윷놀이 초대', '{0}’s Yutnori invitation'], ['초대 상태를 다시 확인해 주세요.', 'Please check the invitation status again.'],
  ['링고펫에 다시 로그인해 주세요.', 'Please sign in to LingoPet again.'], ['윷놀이 서버에 연결할 수 없어요. 인터넷 연결을 확인해 주세요.', 'Can’t connect to the Yutnori server. Please check your internet connection.'],
  ['윷놀이 서버가 요청을 처리하지 못했어요.', 'The Yutnori server couldn’t handle the request.'], ['링고펫 계정 서버 연결을 확인해 주세요.', 'Please check the connection to the LingoPet account server.'],
  ['먼저 윷놀이에 접속해 주세요.', 'Please connect to Yutnori first.'],
  ['도', 'Do'], ['개', 'Gae'], ['걸', 'Geol'], ['윷', 'Yut'], ['모', 'Mo'], ['백도', 'Back-Do'], ['빽도', 'Back-Do'], ['도 → 빽도', 'Do → Back-Do'], ['낙방', 'Miss'], ['도·개·걸…', 'Do·Gae·Geol…'],
  ['킬킬', 'Hehe'], ['아놔', 'Ugh'], ['대박', 'Wow'], ['ㄷㄷ', 'Yikes'], ['제발', 'Please'], ['빨리', 'Hurry'],
  /* 규칙 창 (영어로 쓰여 있음) → 한국어 앱에서 한국어로 */
  ['1 step', '1칸'], ['2 steps', '2칸'], ['3 steps', '3칸'], ['4 steps', '4칸'], ['5 steps', '5칸'], ['1 step back', '뒤로 1칸'],
  ['one more throw', '한 번 더 던지기'], ['+ one more throw', '+ 한 번 더 던지기'], ['Catch', '잡기'], ['Finish right away', '바로 도착'],
  ['Corner', '모서리'], ['Take the shortcut', '지름길로 가요'], ['Finish', '도착'], ['Land exactly', '딱 맞게 도착해요'],
]);
