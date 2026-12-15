/* 고스톱 — 영어 대조표 (한국어 → English). 앱 언어가 English 일 때 이 게임 창의 한국어가 영어로 보임.
   [한국어, English] 순서 = 한국어를 영어로만 바꿈. {0} = 숫자·한 낱말 자리 · {*0} = 공백이 든 말도 가능 */
if (window.Lang) Lang.add([
  ['나가기', 'Exit'], ['닫기', 'Close'], ['규칙', 'Rules'], ['시작', 'Start'], ['초대', 'Invite'], ['수락', 'Accept'], ['거절', 'Decline'], ['이전', 'Previous'], ['다음', 'Next'], ['끝', 'Done'],
  ['지금 확인해!', 'Check now!'], ['로그인이 필요해요.', 'Please sign in.'], ['인터넷 연결을 확인해 주세요.', 'Please check your internet connection.'],
  ['잠시 뒤에 다시 해 주세요.', 'Please try again in a moment.'], ['먼저 연결해 주세요.', 'Please connect first.'], ['다시 보기', 'Replay'], ['스와이프', 'Swipe'],
  ['소리 끄기', 'Turn sound off'], ['소리 켜기', 'Turn sound on'], ['게임 종료', 'End game'], ['계속', 'Continue'], ['한 판 더', 'Play again'],
  ['고스톱 판', 'Go-Stop table'], ['고스톱', 'Go-Stop'], ['한 판?', 'Play?'], ['고스톱 한 판?', 'Play Go-Stop?'], ['친구와 하기', 'Play with a friend'], ['AI와 하기', 'Play the AI'],
  ['내가 먼저 시작해요', 'I go first'], ['상대가 먼저 시작해요', 'The opponent goes first'], ['나갔어요', 'Left'], ['상대가 나갔어요', 'The opponent left'],
  /* 용어 */
  ['광', 'Bright'], ['열끗', 'Animal'], ['띠', 'Ribbon'], ['피', 'Junk'], ['쌍피', 'Double Junk'], ['국진', 'Gukjin'], ['비광', 'Rain Bright'], ['비띠', 'Rain Ribbon'],
  ['홍단', 'Red Ribbons'], ['초단', 'Grass Ribbons'], ['청단', 'Blue Ribbons'], ['고도리', 'Godori'], ['고', 'Go'], ['스톱', 'Stop'], ['점', 'pts'], ['{0}점', '{0} pts'], ['1점', '1 pt'], ['{0}고', '{0} Go'], ['{0}장', '{0} cards'],
  ['송학', 'Pine'], ['매조', 'Plum'], ['벚꽃', 'Cherry'], ['흑싸리', 'Black clover'], ['난초', 'Iris'], ['모란', 'Peony'], ['홍싸리', 'Red clover'], ['공산', 'Moon'], ['국화', 'Chrysanthemum'], ['단풍', 'Maple'], ['오동', 'Paulownia'], ['비', 'Rain'],
  ['{0}월 {1}, {2}', '{1} (month {0}), {2}'],
  /* 특별한 일 */
  ['쪽', 'Jjok'], ['따닥', 'Ttadak'], ['싹쓸이', 'Sweep'], ['뻑', 'Ppeok'], ['폭탄', 'Bomb'], ['흔들기', 'Shake'], ['자뻑', 'Self-Ppeok'], ['뻑 가져오기', 'Take Ppeok'], ['내기', 'Play'], ['가져오기', 'Take'],
  /* 판이 끝났을 때 */
  ['이겼어요', 'You won!'], ['졌어요', 'You lost'], ['나가리', 'No winner'], ['총통', 'Chongtong'], ['흔들기·폭탄', 'Shake·Bomb'], ['3고 이상', '3+ Go'], ['광박', 'Gwang-bak'], ['피박', 'Pi-bak'], ['열끗 7장', '7 Animals'], ['고박', 'Go-bak'],
  ['이겼어요, {0}점', 'You won, {0} pts'], ['졌어요, {0}점', 'You lost, {0} pts'], ['{0}, {1}점', '{0}, {1} pts'],
  /* 읽어 주는 말 (화면 낭독) */
  ['내 차례', 'My turn'], ['{0}점, 고 또는 스톱', '{0} pts — Go or Stop'], ['{*0} 가져오기', 'Take {0}'], ['{0}월 패 두 장 중 가져올 패를 골라요', 'Choose which of the two month-{0} cards to take'],
  ['국진을 열끗 또는 쌍피로 정해요', 'Choose whether Gukjin counts as an Animal or a Double Junk'], ['국진은 {0}', 'Gukjin counts as {0}'],
  ['상대가 {*0}을 냈어요', 'The opponent played {0}'], ['상대가 {*0}를 냈어요', 'The opponent played {0}'], ['뒤집은 패 {*0}', 'Flipped card: {0}'], ['{0}월 뻑', 'Ppeok on month {0}'],
  ['내가 {*0} 획득', 'I took {0}'], ['상대가 {*0} 획득', 'The opponent took {0}'], ['{0}월 패 한 장', 'one month-{0} card'], ['{0} 장', '{0} cards'],
  ['상대 피 한 장을 가져왔어요', 'I took one of the opponent’s junk cards'], ['상대가 내 피 한 장을 가져갔어요', 'The opponent took one of my junk cards'], ['상대 {0}고', 'Opponent {0} Go'],
  ['내 점수 {0}점', 'My score {0}'], ['상대 점수 {0}점', 'Opponent’s score {0}'], ['내 점수 {0}점, {1}고', 'My score {0}, {1} Go'], ['상대 점수 {0}점, {1}고', 'Opponent’s score {0}, {1} Go'],
  ['더미 한 장 뒤집기', 'Flip a card from the deck'], ['더미 한 장 뒤집기, {0} 번 남음', 'Flip a card from the deck, {0} left'],
  ['{0} 장, {1}점', '{0} cards, {1} pts'], ['{0} {1}장', '{0} ×{1}'],
  ['내 {0} {*1}', 'My {0} {1}'], ['상대 {0} {*1}', 'Opponent’s {0} {1}'],
  ['영', '0'], ['한', '1'], ['두', '2'], ['세', '3'], ['네', '4'], ['다섯', '5'], ['여섯', '6'], ['일곱', '7'], ['여덟', '8'], ['아홉', '9'], ['열', '10'], ['열한', '11'], ['열두', '12'],
  ['열세', '13'], ['열네', '14'], ['열다섯', '15'], ['열여섯', '16'], ['열일곱', '17'], ['열여덟', '18'], ['열아홉', '19'], ['스무', '20'],
  /* 튜토리얼 */
  ['이렇게 생겼어요', 'It looks like this'], ['카드 10장씩 나눠 가져요', 'Each player gets 10 cards'], ['상대', 'Opponent'], ['바닥', 'Floor'], ['더미', 'Deck'], ['내 패', 'My hand'],
  ['같은 꽃이면 짝!', 'Same flower, it’s a pair!'], ['두 장 모두 가져와요', 'Take both cards'], ['짝이 없으면', 'No match?'], ['바닥에 내려놓아요', 'Place it on the floor'],
  ['한 장 더 뒤집어요', 'Flip one more'], ['더미 맨 위 카드로 또 짝 찾기', 'Look for another match with the top card of the deck'],
  ['카드는 네 종류', 'Four kinds of cards'], ['모을수록 점수!', 'The more you collect, the more points!'], ['보너스 점수', 'Bonus points'], ['세 장을 모두 모으면 +점수', 'Collect all three for bonus points'],
  ['7점이 되면?', 'At 7 points?'], ['고 or 스톱을 골라요', 'Choose Go or Stop'], ['더 해요', 'Keep going'], ['점수 쑥 ↑ 하지만 위험!', 'Score jumps ↑ but it’s risky!'], ['끝! 점수 받기', 'Done! Take your points'],
  ['해 볼까요?', 'Let’s try!'], ['같은 꽃 짝을 눌러요', 'Tap the matching flower'],
  /* 12.77.15 쉬운 튜토리얼 */
  ['카드를 모으면 점수!', 'Collect cards, get points!'], ['점수가 더 높은 친구가 이겨요', 'The player with more points wins'], ['나', 'Me'],
  ['카드가 이렇게 있어요', 'The cards look like this'], ['각자 10장씩 받고, 바닥에도 깔아요', 'Each player gets 10 cards. More go on the floor.'],
  ['꽃 그림이 있어요', 'Cards have flowers'], ['한 달에 꽃 한 가지, 카드는 4장씩!', 'One flower per month, 4 cards each!'], ['같은 꽃 4장', 'Same flower · 4 cards'], ['다른 꽃', 'Different flowers'],
  ['내 카드와 바닥 카드가 같은 꽃이면 둘 다 가져와요', 'Same flower as a floor card? Take both!'],
  ['그 카드는 바닥에 내려놓아요', 'Put it down on the floor'],
  ['더미 맨 위 카드를 뒤집어요. 짝이 있으면 가져가요!', 'Flip the top card. Take any pair!'], ['카드 내기', 'Play a card'], ['한 장 뒤집기', 'Flip one'],
  ['칸을 모두 채우면 점수를 받아요', 'Fill all the boxes to score'], ['빛나는 카드', 'Shiny card'], ['동물 카드', 'Has an animal'], ['리본 카드', 'Has a ribbon'], ['보통 카드', 'Plain card'],
  ['세트를 모으면 보너스!', 'Collect a set for a bonus!'], ['같은 세트 3장을 모으면 점수를 더 줘요', 'Collect all 3 cards of a set for extra points'],
  ['계속할까요, 멈출까요?', 'Keep going, or stop?'], ['계속 해요', 'Keep playing'], ['점수가 더 커져요', 'Your score grows'], ['지면 두 배!', 'Lose and it’s double!'],
  ['여기서 끝!', 'Stop here!'], ['지금 점수로 이겨요', 'You win with this score'],
  ['직접 해 봐요!', 'Your turn to try!'], ['초록 테두리 카드와 같은 꽃을 눌러요', 'Tap the card with the same flower as the green one'], ['잘했어요!', 'Great job!'],
]);
