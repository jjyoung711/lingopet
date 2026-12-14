  /* 대조표 6 — 꾸미기 상점(벽지·바닥·문·마당 놀이기구 이름) · 앨범 · 통계 달력 · 용언 활용 연습 · 중국어·일본어 주제 이름 등 (영어 → 한국어) */
  Lang.add([
    /* 테마 이름이 앞에 붙은 상품 이름 ("Gothic Swing", "Old Room Wallpaper", "Cozy Oak doors") — 앞 테마만 한국어로, 뒤는 다시 사전에서 */
    ...[['Old Room', '낡은 방'], ['Cozy Oak', '오크'], ['Ribbon Palace', '리본 궁전'], ['Lavender Dream', '라벤더 드림'], ['Forest Cottage', '머쉬룸'], ['Moon Station', '달 기지'],
      ['Modern City', '모던 시티'], ['Gothic', '고딕'], ['Baroque', '바로크'], ['Hanok Palace', '한옥 궁궐'], ['Classic Royal', '클래식 로열'], ['Brick Pop', '브릭 팝'],
      ['Cozy Cabin', '통나무집'], ['Pure White', '퓨어 화이트'], ['Jungle Haven', '정글 헤이븐'], ['Basic', '기본'], ['Princess', '프린세스'], ['Space', '우주']
    ].map(([en, ko]) => [en + ' {0}', ko + ' {0}']),
    ['doors', '문'], ['Wallpaper', '벽지'], ['Floor', '바닥'],
    ['{0} is out at your {1}', '{0}, {1}에 나와 있어요'],
    ['Stop preview: {0}', '미리 듣기 중지: {0}'],
    ['{0} needs a bowl first.', '{0}에게 먼저 그릇이 필요해요.'],
    ['Paw', '발바닥'], ['Wear {0}', '{0} 꾸미기'], ['Take off {0}', '{0} 벗기'], ['Enter', '엔터'], ['Finish to earn {!0} coins', '끝까지 하면 {0}코인'], ['Completed', '완료'], ['In progress', '진행 중'], ['Character {0}', '글자 {0}'], ['Loading', '불러오는 중'], ['Vacuum', '청소기'], ['Dust', '먼지'], ['Cleaning steps', '청소 단계'], ['Cancel cleaning', '청소 취소'],

    /* 앨범 */
    ['All cards', '전체 카드'], ['{!0} star', '별 {0}개'], ['No cards of this rarity yet.', '이 등급 카드가 아직 없어요.'], ['{0}, {!1} star', '{0}, 별 {1}개'],


    /* 용언 활용 연습 */
    ['Choose Words + Ending', '단어 + 어미 고르기'], ['Endings', '어미'],
    ['Countries', '나라'], ['Jobs', '직업'], ['Basic Verbs', '기본 동사'], ['Advanced Verbs', '심화 동사'], ['Adjectives', '형용사'], ['ㅂ Adjectives', 'ㅂ 형용사'],
    ['To Be', '이다'], ['Not To Be', '아니다'], ['There Is / Isn’t', '있다 / 없다'], ['Present', '현재'], ['Go / Come', '가다 / 오다'], ['At a Place', '장소에서'],
    ['Future', '미래'], ['Past', '과거'], ['ㅂ Irregular', 'ㅂ 불규칙'],
    ['After Vowel', '모음 뒤'], ['After Consonant', '자음 뒤'], ['Choose the action that fits best.', '어울리는 행동을 골라요.'],
    ['{0} / {1} right on the first try', '한 번에 맞힌 문제 {0} / {1}'],

    /* 중국어 단어 목차 */
    ['{0}, {1} words', '{0}, 단어 {1}개'], ['{0}, {1} topics', '{0}, 주제 {1}개'],
  ]);

  /* 먼저 맞춰 봐야 하는 모양 (앞에서 이미 비슷한 모양이 있어도 이쪽이 이김) */
  Lang.add([
    /* 통계 달력 (칸마다 읽어 주는 글) */
    ['{0}, streak', '{0}, 연속 달성'], ['{0}: no study', '{0}: 공부 안 함'], ['{0}: {1} in the app, {2} coins earned', '{0}: 앱 사용 {1}, 코인 {2}개 획득'], ['{0}, today', '{0}, 오늘'],
    ['Move {0} Jewel Box', '{0} 보석함 이동'], ['Store {0} Jewel Box', '{0} 보석함 보관'],
    ['Place {0}', '{0} 설치'], ['Move {0}', '{0} 이동'],
  ], { front: true });

