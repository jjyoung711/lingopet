# 2026-11-25 요구사항 문서(cf50c100-attachment.txt, 13개 절) 작업 계획 — 압축 뒤 이어서 할 때 여기부터 읽기
앱: My Korean Tamagotchi (문서의 '단어꽃' = 이 앱으로 보고 이름은 안 바꿈). slug ab213007-7ba0-4604-912d-4852f9492e2b, 공개(shared_live public), 게시 직전 get_artifact로 version 확인.
빌드: cd /home/claude/hub/build && python3 build.py && node --check app.js  (한글 모듈 패치는 build_hangul.py 끝쪽 블록)
테스트: /home/claude/hub/test (서버 8766, python3 -m http.server --bind 127.0.0.1 in build/). node 단위: deck_core_test.js stats_core_test.js core.test.js streak_core_test.js listen_core_test.js

## 결정 (보고에 꼭 쓸 것)
- 코인 보상값: 기존 +1 유지(문서: 기존 값 있으면 사용). 오답·시간초과 −1은 문제당 한 번, 그 뒤 맞히면 +1 지급(예전: 첫 판정만).
- 동물: 실제 13마리(강아지5·고양이4·햄스터2·토끼2) 기준. 문서의 10마리와 다름 → 보고.
- 게이지 0에서 죽음/가출: 새 규칙(8활동시간에 0)에서는 매일 죽게 되므로 끔(PET_CONFIG.endAtZero=false). 보고.
- 청결도: 목욕 또는 방 청소 한 사이클 완료 → petClean·roomClean 둘 다 100.

## 단계 (끝나면 [x])
[x] 1a 코인: Attempt 재설계(벌점 1회 + 정답 보상), Word Connect 쌍마다, ready 전 판정 대기열
[x] 1b 듣기: 얘/예 그룹, 표시 글자 중복 제거, 채점 전 검증
[x] 1c 메뉴: Home · My Pet · Statistics만. 설정은 Home 안 톱니, 상점은 My Pet 안
[x] 2 펫 규칙: 활동 12h(기본 08–20, 사용자별 시작 시각), 시간당 12.5, 상태 50/25, 밥·물·청소 → 100, 수면 표시
[x] 3 목차: 공부=긴 박스, 게임=정사각 2열 + 동작 아이콘(한글·어휘 공통), 게임명 통일
[x] 4 한글 자모 게임 모양을 어휘 자모 게임과 같게
[x] 5 어휘 음절(+한글도 같은 게임 SylDrag로 연결) 게임 드래그 앤드 드롭
[x] 6 한글 Word Cards: 단어 한 번만, 음절별 재생 + 오른쪽 빈 곳 전체 재생
[ ] 7 고급 장난감 8종(+50), 종별 2개
[ ] 8 전체 검증, 게시, 보고

## 진행 메모 (2026-11-25 17:46Z)
- 1~6단계 구현·검증·게시 끝. 게시 버전 1795628797-d246 (index.html만 바뀜).
- 테스트: coin2.py pet2.py ui3.py syl1.py syl2.py cards1.py deck1.py deck2.py stats1.py hangul2.py home_streak.py shop_tabs.py connect4.py deco1.py + node pet_rules_test.js 등 모두 통과.
- 남은 것: 7단계 고급 장난감 8종 (PetCore.bond는 premium id(+50) 지원 끝. id 형식: dog.duck dog.rope cat.laser cat.fly ham.maze ham.seed rab.carrot rab.ball → S.owned[id]).
  할 일: 상점 Toys 탭에 종별 2개(가격), 방 도구줄에서 고르기, 4~6초 놀이 애니메이션(펫 스프라이트 이동 + SVG 장난감), 끝나면 Pet.bond(id, op) 한 번.
- 보고에 쓸 것: 음절 녹음 없는 글자 '선','케'(기기 음성 사용). 예전 테스트(core.test.old.js, expr.py, home2.py, vocab.py, kb_m.py 등)는 옛 규칙 기준이라 안 돌림.

## 7단계 (고급 장난감 8종) — 구현 끝, 검증 중
- 파일: src/ptoys.js (새로, 그림 + 8개 놀이), src/core.js (상품 8개: A 60코인·B 80코인, premium:true, sp), src/pet.js (상점 Toys 탭·방 도구줄 8번째 버튼 `ptoy` + 고르는 칸 `.pr-toys` + playToy), src/extras.css, build/build.py (ptoys.js 포함)
- 테스트: test/toys1.py <종> (종별 전체 흐름 9항목), test/toys2.py small|dog|cat|hamster|rabbit (320px·전 품종 13마리), node pet_rules_test.js (48)
- 한계(보고할 것): 펫 그림이 한 장이라 앞발·귀·볼만 따로 못 움직임 → 몸 전체 기울임·뜀 + 장난감 쪽 반응으로 표현. 소리 음소거는 공용 Sound(sfx gain) 경유라 코드로만 확인.
- 남은 일: 회귀 테스트 → get_artifact → publish_files(index.html) → 짧은 최종 보고
- 7단계 끝. 게시: 1795631746-c503 (index.html만 교체). 회귀: 브라우저 16개 + toys1(4종)·toys2(320px + 13마리) + node 109개 모두 통과.

## 8단계 — 두 번째 요청서 (/mnt/user-data/uploads/4c90137b-attachment.txt, 16개 절) 의 새 항목
이미 끝난 것: 1~9, 11, 12(대부분). 게시된 버전 1795631746-c503 기준.
새로 할 것:
- §10/§15 장난감 등급 보상: 가격대로 자동 분류 (PET_CONFIG.toyTiers) basic(<30코인) +10 · mid(30~59) +25 · premium(≥60) +50. ball 24 → basic, bone(종별 씹는 장난감) 30 → mid, 고급 8종 60/80 → premium. 6시간 한도 없음. 가격은 안 바꿈.
- §13 문질러 쓰다듬기: Pet 버튼·클릭 보상 삭제. 몸 위에서 누른 채 실제로 움직인 시간만 누적, 10초마다 +1, 나머지는 S.dog.rub(ms)에 저장. PetCore.rub(S, ms, now, pauses, op). 손바닥 그림(.pr-palm), 하트 진행 표시, 몸 영역 = 그림 알파 맵.
- §14 도구줄: food·water·shampoo·clean·toys(아이콘 하나) → 아래에서 올라오는 인벤토리(.pr-inv). 장난감을 끌어 방에 놓으면 놀이 시작 (던지는 것: ball·bone·dog.duck·rab.ball = 포물선+튐 / 설치형: rope·fly·maze·seed·carrot / 레이저: 손가락으로 점을 움직임). 방 밖에 놓으면 취소, 보상 없음.
- §12: 실제 동물은 13마리(요청서는 10마리) → 그대로 13마리 유지, 보고.
- §16: 검증 후 짧은 보고 (수정 파일 / 검증 항목 / 오류 원인 / 남은 문제).
테스트 고칠 것: pet_rules_test.js(쓰다듬기·공 +5·한도), pet2.py, shop_tabs.py(방의 잠긴 장난감 링크), toys1.py·toys2.py(트레이 → 인벤토리 드래그).
- 8단계 구현 끝 (아직 게시 전): core.js(toyTiers·tierOf·bond·rub), ptoys.js(ball·bone 놀이, c.at 기준, 레이저 = 손가락 조작), pet.js(도구줄 5개, 인벤토리 .pr-inv, invGrab 드래그, playToy(id, drop), 쓰다듬기 wirePointer/rubAdd/rubFlush/onBody 알파 맵, 손바닥 .pr-palm), extras.css.
- 새 테스트: test/toyutil.py(공용), inv1.py(14항목 통과), rub1.py(13항목 통과), rub2.py(전 종 — window.__rubMask 훅 추가 후 실행할 것), toys1.py·toys2.py(인벤토리 드래그로 다시 씀), pet_rules_test.js 63개 통과.
- 남은 일: (1) 공 놀이 0.5초쯤 늘리기 (지금 3.1~3.8초) (2) maskLoad에 window.__rubMask 훅 (3) 빌드 → rub2·inv1·rub1·toys 다시 → 회귀 → get_artifact → publish_files(index.html, shared_live public, artifact_title "My Korean Tamagotchi") → 짧은 보고.
- 8단계 끝. 게시: 1795635392-9348 (index.html만). 통과: node 124개(pet_rules 63 + deck 15 + stats 15 + streak 20 + listen 11), 브라우저 회귀 16개(coin2 pet2 ui3 syl1 syl2 cards1 deck1 deck2 stats1 hangul2 home_streak shop_tabs connect4 deco1 furn1 misc) + inv1(14) + rub1(13) + rub2(5종) + toys1(4종) + toys2(320px 4 + 13마리).
- 보고한 남은 문제: 펫 그림이 한 장 → 귀·앞발·꼬리만 따로 못 움직임 / 실제 휴대폰·실제 소리 미확인 / 중급(Mid) 가격대는 씹는 장난감(30코인) 하나뿐 / 한글 Jamo Game 구현은 별도 / 동시 저장은 마지막 저장 우선.

## 9단계 — 세 번째 요청서 (/mnt/user-data/uploads/b7193677-attachment.txt)
- 앞부분(쓰다듬기·인벤토리·등급 보상) = 8단계에서 이미 구현·게시(1795635392-9348). 사용자는 "반영 안 됨"이라고 느낌(캐시 추정) → Home 아래에 작은 버전 표시 추가하기.
- 새 요청: Home 첫 화면 환영 장면. 네 종(강아지·고양이·토끼·햄스터) 한 마리씩, 보유 펫이 가운데 주인공. 세션 첫 진입 2~3초 인사 → 대기 동작(깜빡임·호흡·꼬리·귀) → 누르면 인사. 상태(코인·진도·게이지·쓰다듬기) 변화 없음. 화면 밖/백그라운드 정지, 움직임 줄이기 = 정적, 소리 없음.
- 방법: 원본 그림 한 장을 SVG로 부위별(머리·귀·꼬리·주둥이)로 잘라 움직이는 컷아웃 방식 (src/home_hero.js + home_hero.css, 부위 좌표표 RIG). 표정 칸(happy) 바꾸기 = 웃기·깜빡임. 앞발 들기 같은 새 자세는 그림이 없어 못 함 → 보고.
- 구성은 sessionStorage('hero-cast'), 첫 인사 여부 sessionStorage('hero-greeted').
- 9단계 구현 끝 (게시 전): src/home_hero.js(HERO_RIG 13마리 부위 좌표, HomeHero.mount/stop), src/home_hero.css, hub.js(.hub-hero-box, heroMount, APP_VER 'v11.25.4' 표시 .hub-ver, 내 방 벽지·바닥 --hw/--hf), build.py 포함. test/hero1.py 13항목 통과.
- 한계(보고): 새 자세 그림은 못 그림 → 고양이 앞발 들기·기지개는 고개 숙였다 들기로 대신, 햄스터 앞발은 가슴 앞에서 꼼지락 정도. 깜빡임 = happy 칸 잠깐. Home에는 과목 카드(Hangul·Vocabulary)가 있고 Introduction·Swipe·게임 카드는 각 과목 단원 안(기존 구조 유지).
- 남은 일: /tmp/regD.log 회귀 확인 → get_artifact → publish_files → 짧은 보고 (버전 표시 v11.25.4 안내).
- 9단계 끝. 게시: 1795639253-7b78 (index.html만). 홈 맨 아래 버전 표시 v11.25.4. 통과: hero1(13) + 회귀 18개 스크립트(FAIL 0; home_streak는 버전 표시 때문에 테스트의 '마지막 요소' 계산만 고침) + node 124개.
- 10단계: 사용자 요청 "첫화면에 동물들을, 테두리·배경 없이, 카카오프렌즈 소개처럼" → 방 배경(벽·바닥·둥근 틀) 삭제, 페이지 바탕 위에 네 마리 한 줄(lay()로 너비 기준 고른 간격), 시작 화면(앱 이름 스플래시)에도 같은 네 마리 줄(.kd-pets, HomeHero.lineup). 게시: 1795640619-ffec, 버전 표시 v11.25.5. hero1(15항목)·home_streak·ui3·misc·coin2·stats1·hangul2 통과.

## 11단계 — 먹기·마시기 동작 + 청소기·먼지떨이 그림 교체 (사용자가 시트 10장 첨부, 각 1024×1536 RGBA 투명, 4열×6행, 칸 256px)
- 시트 → 펫: 09b76c7c=lop, 564f05bd=hamster, 44d914d8=siamese, 38d1ca1c=minirex, 57951a63=british, b1950105=greyhound, 9c5449f1=ragdoll, 48d5973b=korshort, 2c1fe75d=golden, a4770a7e=shihtzu (파일: /mnt/user-data/uploads/<id>-image.png). 없는 펫: maltese, pom, djungarian → 같은 종 시트의 그릇·도구만 빌려 쓰고 펫은 기존 그림(보고할 것).
- 칸: r1 빈 밥그릇·찬 밥그릇·빈 물그릇·찬 물그릇 / r2 사료 붓기·물 붓기·청소기·먼지떨이 / r3 먹기 4프레임 / r4 마시기 4프레임 / r5 사료 부스러기·물방울·물결·물웅덩이 / r6 먼지·청소기(빨아들임)·먼지떨이(터는 중)·반짝이는 펫
- 계획: build/acts/<pet>.webp (알파 정리한 시트) + ACT_META(프레임 속 펫 키·바닥·그릇 위치) → 방에서 먹이기: 빈 그릇 날아옴 → 붓기(소리) → 펫 프레임 1→2↔3(부스러기/물방울 튐)→4 → 원래 그림. 청소 도구 그림 = r2c3·r2c4. 요청: 물 따르는 소리, 물방울 튀는 모션.
- 11단계 구현 끝 (게시 전): build/make_acts.py → build/acts/<pet>.webp 10장(총 2.2MB) + src/act_meta.js(ACT_META). pet.js: actId/actPic/actLoad, feedOrWater 새로 씀(fly→pour→full→eat→done, window.__feed), 청소기 .pr-vac·먼지떨이 .pr-duster 그림 = 시트 r2c3·r2c4. extras.css 끝부분. 버전 표시 v11.25.6. test/feed1.py <종:n:이름> 통과(shihtzu, korshort, hamster, minirex, lop, greyhound, pom(빌림)).
- 남은 일: /tmp/regE.log 회귀 확인 → get_artifact → publish_files(index.html + acts/*.webp 10개) → 짧은 보고. 보고할 한계: maltese·pom·djungarian은 자기 시트 없음(그릇·도구는 같은 종 것, 몸은 숙이는 동작만), 먹는 동안 목걸이 안 보임, 시트 해상도(256px 칸)라 약간 흐릴 수 있음, 실제 기기·소리 미확인.
- 11단계 끝. 게시: 1795647101-ea20 (index.html + acts/*.webp 10개, 파일 228개). 버전 표시 v11.25.6. 통과: feed1(7마리) + pet2 inv1 rub1 coin2 shop_tabs deco1 furn1 hero1 misc ui3.

## 12단계 — 사용자: "밥·물 줄 때 머리가 커져서 안 이어짐. 가만히 있는 그림·먹는 그림·마시는 그림·표정 바뀔 때 크기가 변하지 않게"
- 원인 후보: (1) feedOrWater의 k = 방 그림 높이 / 프레임 속 펫 키 → 자세가 달라 머리가 커짐 (2) 표정 칸(6개)끼리도 크기가 조금씩 다를 수 있음.
- 방법: 머리 윤곽(위쪽 띠) 맞추기로 배율을 재서 ACT_META에 scale로 저장(k = scale × 방 그림의 css/px), 표정 칸은 PET_MANIFEST에 표정별 배율 보정.
- 12단계 진행: 원인 확인 = 먹기·마시기 프레임을 "키" 기준으로 맞춰서 얼굴이 5~13% 크게 나옴(시트 그림은 머리가 상대적으로 큼) + 걷는 중에 먹이면 그릇 자리가 어긋남. 수정: build/make_fit.py → src/fit_meta.js(PET_FIT: e=표정 배율, a.eat/drink={s0,d0,s3,d3}), pet_sheets.js exprFit()/sprStyle/figCell(w), home_hero.js(width/height), pet.js feedOrWater(geo(last), fitOf, 걷던 펫 멈춤, 겹쳐 넘기기). 버전 표시 v11.25.7. 검사: test/size1.py <종:n> (실제 화면 캡처에서 얼굴 배율 측정). 
- 남은 일: size1 전체 결과 확인(/tmp/size.log) → feed1·pet2·hero1·rub1·inv1 회귀 → 게시(index.html만; acts는 그대로) → 보고.
- 12단계 끝. 게시: 1795650939-05ad (index.html만). 버전 표시 v11.25.7. PetSheet.apply도 exprFit 사용(방에서 표정 바뀔 때 배율 적용). 측정(test/size1.py, 실제 캡처): 대부분 얼굴 배율 0.97~1.05. 남은 차이: greyhound 시작 +7.5~11%·끝 −9~11%, siamese 시작 +7.5%, lop 물 +7.5~8.7% (시트 그림의 머리가 몸에 비해 커서 몸이 10% 넘게 작아지지 않게 제한한 결과), british 첫 프레임은 고개를 돌려 수치 측정 불가(눈으로 확인).

## 13단계 — 네 번째 요청서 (/mnt/user-data/uploads/c1936b0a-attachment.txt, 8개 절)
1 사천성: 아래 Shuffle 버튼 삭제 → 위 원형 화살표 하나로(한 번 = 한 번 재배치, 타이머·라운드·힌트 유지), Hint 가운데. 2 오답: 경고음+두 카드만 150~200ms 흔들림 즉시(100ms 안), 빨리 복귀. 3 안내문 한 줄 "Match identical Korean words." 4 Hint 게임 전체 2회 "Hint (2)". 5 Done 화면: "Done!" + "N wrong out of M" + 틀린 한국어 단어(중복 없이)만, 위 진행 표시 숨김, 공통 완료 화면 전부. 복습 기록 저장은 유지. 6 장난감 = 소모품(구매 +1, 놀이 시작 −1, 0이면 비활성·재구매, 기존 보유 → 1개로 한 번만 전환). 7 청결도 = (방 + 펫)/2, 방 청소 → 방만 100, 목욕 → 펫만 100, 둘 다 100이어야 100%. 8 확인 후 짧게 보고.

### 13단계 진행 (2026-11-25)
- 코드 끝: connect.js(위 원형 화살표=섞기 `.wc-mix`, 아래 Shuffle 삭제, 안내문 한 줄, 오답 즉시 ddaeng+shake 180ms·460ms 뒤 되덮음, G.hints=2 `Hint (n)`, 결과 = Done! + `N wrong out of M` + `.fin-miss`), srs_ui.js summaryHTML(요약 한 줄+틀린 단어), build.py finishScreen 통째 교체(Shell.sub()로 위 진행 숨김), rain_ext/syl_drag/build_hangul Result, core.js(toyUse/toyBack/bond(S.play 필요), upgrade(): owned 장난감→inv 1개·청결도 cv=2, 청결도 평균 clean/cleanPct, 목욕=pet만·cleanCycle=room만), pet.js(인벤토리 ×n·0개 zero→상점, 상점 카드 ×n, playToy가 시작할 때 toyUse, 레이저 안 움직임=toyBack), extras.css, APP_VER 11.25.8
- 새 테스트 통과: pet_rules_test.js 80, inv1.py(장난감 소모·0개·재구매·연타·새로고침), wc5.py(사천성 전부), done1.py(음절 게임·소나기 끝 화면, 0개/중복 오답), clean1.py(표 5줄·목욕만·청소만·전환 1회)
- 고친 예전 테스트: connect4, deck1, deck2, syl2, pet2, toys1
- 남은 일: 회귀(toys1/toys2/pet2/connect4/deck1/deck2/syl1/syl2/rub1/hero1/feed1/coin2/ui3/cards1/stats1/hangul2/home_streak/shop_tabs/deco1/furn1/misc + node) → 게시(get_artifact → publish_files, shared_live public, artifact_title "My Korean Tamagotchi") → 짧은 보고
- 13단계 완료·게시: v11.25.8, 버전 `1795656493-c711` (같은 링크). 회귀 전부 통과(브라우저 22종 + 최종 빌드에서 wc5·connect4·pet2·deck1·inv1·clean1·done1·syl2·deck2·toys1 cat·toys2 small·wc320 다시). 판단: 사천성 '틀린 문제' = 짝을 이미 본 뒤 틀린 단어(기존 코인 감점 기준), 전체 = 맞춘 쌍 수(라운드당 8). 청소를 중간에 멈추면 이미 빨아들인 먼지만큼만 방 청결도가 오름(+5씩). 레이저를 한 번도 안 움직이고 취소되면 장난감 돌려줌. 섞기 뒤 2초 보여주기는 기존 그대로. 한글 쪽 게임 결과는 요약 한 줄만(틀린 단어 목록은 기록이 없어 못 냄). 자모 게임(MergeGame) 끝 화면은 같은 공통 함수지만 직접 끝까지 플레이는 안 함.

## 14단계 — 다섯 번째 요청서 `/mnt/user-data/uploads/59c2873c-attachment.txt` (18개 항목) + 가구 시트 7장
시트(행: 강아지→고양이→토끼→햄스터, 열: 집→침대→밥·물그릇→벽지), 각 1254px 정사각:
 Gothic 34db5447 · Baroque 0059a689 · Classic Royal 183f7045 · Dancheong bd8d8d43 · Princess b165e8e4 · Space 6a7770ba · Modern City 1d58ac34 (모두 /mnt/user-data/uploads/…-image.png)
9~13번(사천성·힌트·Done·장난감 소모·청결도)은 13단계에서 이미 끝남(v11.25.8) → 새 게임 Done 화면에만 적용.
현재 구조(조사 결과):
 - app.js = 호스트(어휘+허브+펫, Sound 엔진 1개: master→music(절차 합성 3곡 calm/uke/rain = "Original")·sfx) + bootHangul(HROOT,HOSTEL,HUB) 안에 **Sound 복사본(AudioContext 2번째)·Speech·Voice(VOICE 녹음)·speak()**. 한글에 들어가면 Sound.hold(true)로 호스트 음악을 멈추고 한글 쪽이 자기 음악을 냄 → BGM 중복 위험의 원인.
 - 발음: 호스트 Speech.say(text,'ko'|'en') (새 소리가 이전 소리를 끊음), WordVoice.play(ko) (WORD_REC 녹음 20개 + TTS), swipe.js 자체 speak, 한글 speak()/Voice.play()/Speech.say. AudioHub = 서로 끊기만 하는 등록부(hub.js).
 - 설정: S.settings {sound, music, volume}.
계획:
 A. 전역 Audio Manager(AudioHub 새로 씀, src/audio_hub.js): 채널 bgm/voice/sfx 각각 on·vol, 발음 대기열 1개(실행기 1개, 끝 이벤트 기준, 250ms 같은 키 합침, 대기 중 같은 키 1개, 화면 이동 시 reset+epoch, 실패 건너뜀, 백그라운드 정리), ducking 30%, 설정 저장(S.settings.audio).
 B. 한글 모듈의 Sound = HUB.sound(호스트 것 하나), speak/Speech.say/Voice.play → 전역 대기열. AudioContext 하나.
 C. BGM: original(기존 절차 합성 그대로) + citypop/lofi/adventure = 파이썬으로 직접 합성해 mp3(bgm/*.mp3, 90초 이상, 주기 연장으로 이음매 없는 루프: loopStart~loopEnd=L). AudioBufferSource loop 하나만. 전환 = fade out → 정지 → fade in. 미리 듣기는 같은 재생기 + 원상 복귀.
 D. 홈 음악 아이콘 → 바텀시트(4곡·체크·미리 듣기, BGM on/off·vol, SFX on/off·vol, Voice vol).
 E. 가구·벽지 스타일 8종 필터 + 시트 7장 잘라 넣기(기존 ID·보유 유지).
 F. Vocabulary "Words in this unit" 삭제, Build the Word 게임(영어 뜻 TTS → 음절 타일 끌어 넣기 → 음절 발음 → 완성 단어 발음, 전부 전역 대기열).
 G. 테스트·게시·짧은 보고(실제로 들어보지 못한 것·실기기 미확인은 그대로 적기).

### 14단계 진행 (1차)
- 끝난 코드: `src/audio_hub.js`(AudioHub: cfg·TRACKS(len=bars*240/bpm, gain trim 0.36/0.44/0.46)·bgm sync/preview·say 대기열·voiceReset·`window.__audio`), `src/music_sheet.js`(MusicSheet.open, 홈 `.hub-snd` 음표 버튼), build.py "전역 Audio Manager" 블록(호스트 Sound: bgmBus/fileBus/voiceBus, setBgm/proc/procOn/procPos/meter/context/voiceOut/fileOut/setVoiceVol, Speech.raw/hush + say→AudioHub.say), build_hangul.py(한글: `const Sound = HUB.sound`, Speech.say/stop·Voice·speak → HUB.audio, 자체 unlock·visibility 리스너 삭제, 블록 발음 key `blk:vid`), word_voice.js(WordVoice.play(ko,key)), swipe.js SwipeVoice → AudioHub, connect.js 카드 key, pet.js(설정 패널 Sound → "Music & Sound" 버튼, Pet ready 때 AudioHub.adopt), hub.js(옛 AudioHub 삭제, setMusicAll/setSfxAll → AudioHub.set).
- BGM: `build/make_bgm.py` → `build/bgm/{citypop,lofi,adventure}.mp3`(+meta.json). citypop 108BPM 48마디 106.67s, lofi 78BPM 32마디 98.46s, adventure 104BPM 40마디 92.31s. 전부 직접 합성(외부 음원 없음). 게시할 때 bgm/*.mp3 3개도 올려야 함(as: bgm/x.mp3).
- Build the Word: syl_drag.js에 BW 모드(tp.build) + `BuildWord` 모듈, GAMES/KIND/GAME_CARD.build/GAME_NAMES.build, "Words in This Unit" 삭제(build.py 블록). 테스트 선택자는 `.gcard[data-game="build"]` (has-text는 Jamo 카드 설명과 겹침).
- 테스트 도우미: test/fakevoice.py(FAKE speechSynthesis: __tts 기록, __voiceLog), au1.py(곡별 재생·RMS 확인), bw0.py.
- 남은 일: ① 가구·벽지 스타일 8종 + 시트 7장 ② 오디오/BGM/Build the Word 정식 테스트(bgm1, voice1, bw1) ③ 회귀 ④ APP_VER 11.25.9 → 게시(index.html + bgm 3개 + 새 가구 이미지) ⑤ 보고

### 14단계 진행 (2차)
- 가구·벽지 스타일: `build/make_styles.py`(시트 7장 → `build/furn3/<sp>/<line>-<style>.webp` 84개 + `build/deco2/wall-<style>-<sp>.webp` 28개, `src/furn_styles.js` FURN3_IMG). home_items.js: FURN_STYLES 9칸(all 포함), 기존 등급 1~4 = basic/royal/princess/space(ID·가격 그대로, 집·침대·그릇 그림은 furn3), 새 스타일 modern(★2)/gothic(★3)/dancheong(★3)/baroque(★4) id `<pre>.<line>.<style>`, 햄스터 bed 줄 추가(Basic 없음), 햄스터 bowls 그림 = Food Bowl. deco_core.js: DECO_STYLE, wall-ribbon→princess 시트·wall-moon→space 시트(동물별 그림), 새 벽지 wall-modern/gothic/baroque/dancheong/royal(200코인, 전 동물 공용 소유·그림만 동물별) `decoImg(it, sp)`. pet.js: `decoPic`, 상점 `styleChips()`(Shop.style, Furniture·Decor 공용), 빈 상태 `.sty-none`.
- 게시할 파일: index.html + bgm/3 + furn3/84 + deco2/28 (publish_files는 한 번에 256개·64MiB까지 → 한 번에 가능, as 경로 = build/ 아래 상대 경로)
- APP_VER 11.25.9
- 남은 일: 정식 테스트(voice1, bgm1, bw1, sty1) → 회귀 → 게시 → 보고
- 새 테스트 통과(11.25.9 빌드): voice1.py 18, bgm1.py 20, bw1.py 20, sty1.py 4종×10. (test/fakevoice.py, v9.py·au0/au1·bw0·sty0는 탐색용)
- 다음: 회귀 → 실패 수정 → 게시(파일 116개: index.html, bgm/*.mp3 3, furn3/**/*.webp 84, deco2/*.webp 28) → 보고
- 14단계 완료·게시: v11.25.9, 버전 `1795663715-df95` (같은 링크, 파일 343개). 최종 빌드에서 통과: voice1 18, bgm1 20, bw1 18, sty1 48, wc5 21, done1 9, shop_tabs 16, furn1 20, deco1 10, ui3 30, coin2 11, hangul2 15, cards1 16, syl2 6, pet2 10 + fxd(발음 중 효과음 0.88→0.528). 그 직전 빌드(효과음 낮춤만 다름)에서 통과: home_streak, hero1, syl1, deck1, deck2, stats1, connect4, inv1, clean1, rub1, toys1 dog cat, toys2 small, feed1, misc + node 5종.
- 남은 점: 새 BGM 3곡은 귀로 들어보지 못함(재생·루프·음량만 기계 확인) / 실제 휴대폰·실제 TTS 미확인 / 벽지는 작은 시트 그림을 확대(가운데만 보이고 조금 흐림) / 새 스타일 바닥 없음 / pet2가 회귀 중 한 번 시계 팝업에서 시간 초과(단독 재실행 통과, 원인 미확정) / 한글 쪽 결과 화면은 오답 목록 없음.

## 15단계 — 새 테마 4종 `/mnt/user-data/uploads/2f648770-attachment.txt`
시트(4행 강아지→고양이→토끼→햄스터 × 5열 집→침대→그릇→벽지→바닥): Cozy Cabin 80d6c1fd(cozy_cabin) · Pure White d261831b(pure_white) · Brick Pop 97ad2eec(brick_pop) · Jungle Haven 6939fe9a(jungle_haven)
계획: make_styles.py를 5열 시트까지 처리(가구 48 + 벽지 16 + 바닥 16) → FURN_STYLES·STYLE_TIER·DECO에 4종 추가(wall-<id>, floor-<id>, 동물별 그림) → 벽지는 '폭 맞춤 + 위쪽 연장', 바닥은 거울 반복 타일(이음새 없음)로 방에 적용(기존 7종 시트 벽지도 같은 방식으로 다시 만듦) → sty2.py 테스트 → APP_VER 11.25.10 → 게시
- 15단계 진행(2차): 벽지·바닥 샘플 테두리 처리 확정 = `surface(im, box, k=7)` (자르지 않고 실제 윤곽에서 7px 안쪽까지만 가장 가까운 안쪽 픽셀로 덧칠 + 살짝 흐림) → 이음새 정상. 벽지 44·바닥 16·가구 132 재생성, 빌드 OK(11.25.10, 미게시).
  - 새 테스트 `test/sty2.py`(동물별 19항목: 필터 4이름·그림 연결·구매·벽/바닥 독립·혼합·기존 구매 유지·먹기/마시기·새로고침) → 4동물 76개 통과.
  - 기대값 수정: streak_core_test(DECO 25), deco1(25장·23 유료·벽 `auto 100%`), sty1(칩 13개), shop_tabs(48/51).
  - 남은 일: 회귀(sty1 deco1 furn1 shop_tabs furn2 home2 room feed1 inv1 clean1 pet2 toys1 coin2 ui3 등) → 게시(index.html + furn3 132 + deco2 60 + meta) → 짧은 보고(수정 파일/확인 결과/미연결 항목).
- 15단계 완료·게시: v11.25.10, 버전 `1795670204-279a` (같은 링크, public). 게시 파일 109개(index.html + 새 가구 48 + 새 벽지 16·바닥 16 + 다시 만든 기존 벽지 28).
  - 확인: sty2 76(4동물×19) / 회귀 sty1 48·deco1 10·furn1 20·shop_tabs 16·feed1 7·inv1 23·clean1 10·toys1 33·coin2 11·ui3 30·pet2 10 / node streak 20·pet_rules 80·listen 11. 오디오·게임 테스트(voice1·bgm1·bw1·wc5 등)는 이번에 다시 안 돌림(코드 안 건드림).
  - furn2.py·home2.py는 먹이 애니메이션 바뀌기 전 규칙 기준이라 실패(옛 테스트, 회귀 대상 아님).
  - 판단: Cozy Cabin·Pure White ★2, Brick Pop ★3, Jungle Haven ★4 / 새 벽지·바닥 각 200코인 / 미리보기 시트 벽 `200% auto`, 바닥 254px / 방 바닥 타일 280px(거울 2×2) / 벽지는 폭 맞춤 + 위쪽 부드러운 연장 + 좌우 거울 반쪽(넓은 화면용).
  - 미확인: 실제 휴대폰, 게시된 링크에서의 직접 확인. 넓은 화면에서는 벽지 양옆이 거울 무늬. 고양이 방 기존 창문은 새 벽지 위에도 그대로.

## 16단계 — 응원 오버레이 (7번째 요청, 시트 10장)
- 요청: 누적 정답 5·10·15·20마다 선택한 펫이 오른쪽→왼쪽으로 약 1초 지나가는 응원(포즈 4종 중 하나, 직전과 다른 포즈, 말풍선 한 마디, 응원 음성/동물 소리 하나), 입력 안 막기, 타이머 손해 없음, 마지막 문제는 연출 뒤 Done, 화면 이동 시 정리. "기존 응원 페이지"는 이 프로젝트에 없었음 → 새로 만듦.
- 시트(1254², 2×2: 좌상 근육 muscle / 우상 승리 win / 좌하 폼폼 pom / 우하 만세 jump, 투명 배경) → 품종:
  298d8569 djungarian · a3a9103e hamster · 5d6284f7 minirex · 1c430f46 golden · 9c35de9b greyhound · d7f9b1a6 british · 8728f1c0 siamese · eaa3eb5b korshort · 85a0d0e9 shihtzu · dd4e6cb3 lop
  시트 없는 품종: maltese · pom · ragdoll → 기존 pets/<breed>.webp 의 happy 한 장으로 지나감.
- 설계: 정답 집계는 공통 `Attempt.judge('right')`(hub.js)에서 `Cheer.hit(o)` (app:'pet' 퀘스트 제외). 화면 이동(Shell.go 두 곳)에서 `Cheer.screen()`으로 초기화·정리.
  - 발사 시점: 순서가 있는 게임(자모·음절·Build·한글 build/syl/word)은 흐름의 마지막 발음 뒤에 `Cheer.gate()` (대기 중이면 지금 발사, 통과가 끝나면 resolve) / 나머지는 발음 대기열이 비면 자동.
  - 소리: `AudioHub.cheer()` = 발음 대기열이 비어 있을 때만 한 건으로 들어감(쌓지 않음), 학습 발음 요청이 오면 바로 비켜 줌. 구절은 기기 TTS(높은 톤), 동물 소리는 기존 녹음(bark/yip/meow/mew)·햄스터 합성 → SFX 설정을 따름.
  - Attempt 타이머·Word Rain은 통과 중 멈춤.
- 파일: build/make_cheer.py, build/cheer/*.webp, src/cheer_meta.js, src/cheer.js, extras.css, hub.js, audio_hub.js, sound_methods.js, syl_drag.js, connect.js, build.py, build_hangul.py, test/cheer1.py
- 16단계 진행: 구현 완료(빌드 11.25.11, 미게시). cheer/*.webp 40장(856KB), src/cheer.js·cheer_meta.js, AudioHub.cheer/yieldCheer, Sound.cheerClip/cheerPeep, Speech.raw opt(rate/pitch), Attempt→Cheer.hit + 통과 중 타이머 멈춤, Shell.go(호스트)·HUB.screen→Cheer.screen, 한글 Shell.go는 Result로 갈 때 응원이 끝날 때까지 기다림(CH.hold), gate: 자모(merge)·SylDrag(check/bwDone)·connect(afterVoice)·한글 word/build/syl, Word Rain(호스트·한글) 통과 중 멈춤 + rainFinish 전 gate.
  - 테스트 `test/cheer1.py` A~H 전부 통과(A 14·B 3·C 5·D 6·E 3·F 4·G 6·H 4). 탐색용: ch0.py, ch_shot.py(중간 프레임 스크린샷), ch_tot.py, ch_hg.py. cheerutil.py(공용), fakevoice에 rate·pitch 기록 추가.
  - 남은 일: 회귀(두 줄로 병렬) → 게시(index.html + cheer/*.webp 40) → 메모리/보고. 미확인으로 보고할 것: 실제 휴대폰·실제 기기 음성(구절은 기기 TTS, 길이는 기기마다 다름), 펫이 없으면 응원 없음, 말티즈·포메·랙돌은 포즈 시트 없음(기쁨 그림 한 장).
- 16단계 완료·게시: v11.25.11, 버전 `1795676372-4ed5` (같은 링크, public, 파일 463개). 게시 41개(index.html + cheer/*.webp 40).
  - 최종 빌드 통과: cheer1 A13·B3·C5·D6·E3·F4·G6·H4 = 44 / voice1 18·bgm1 20·bw1 18·wc5 21·done1 9·connect4 11·deck1 18·deck2 11·syl1 14·syl2 6·fxd·wc320 2 / coin2 11·ui3 30·hangul2 15·cards1 16·stats1 45·home_streak 16·hero1 18·inv1 23·clean1 10·rub1 15·toys1(dog cat) 17·toys2 small 4·feed1 7·pet2 10·sty1 48·sty2 76·deco1 10·furn1 20·shop_tabs 16 / node 6종.
  - 판단: "기존 응원 페이지"는 없었음 → 새 기능 / 20개 이후(25·30…)는 응원 없음 / 틀린 뒤 맞힌 문제도 정답 1개 / 펫 찾기 퀘스트 제외 / 펫이 없으면 응원 없음 / 응원 소리는 효과음 On·Off를 따르고 구절은 음성 음량 / 구절은 기기 TTS(rate 1.12, pitch 1.45) / 동물 소리: 개 = 품종 짖음 또는 yip(1초 넘는 녹음은 안 씀), 고양이 = meow·meow2·mew, 햄스터 = 합성 0.45초, 토끼 = 구절만 / 시트 없는 품종(maltese·pom·ragdoll) = happy 한 장.
  - 미확인: 실제 휴대폰, 실제 기기 음성의 길이·톤, 게시된 링크에서의 직접 확인. 한글 모듈의 build·syl·word·rain·f6 게임은 개별 자동 테스트 없이 공통 장치(letter 게임 + Result 대기 훅)로만 확인.

## 17단계(준비) — 단어 그림을 지피티로 새로 그리기 (8번째 요청, 2026-11-26)
- 요청: 앱의 모든 단어 목록 + 지피티가 그릴 프롬프트. 아직 앱은 안 바꿈(그림을 받으면 그때 연결).
- 앱 단어: TOPICS 7단원 92 + 한글 UNITS 5단원 56 + 한글 REVIEW 6세트 60 = 208항목, 겹침 제외 173개. 지금 그림은 `art` 키(에모지 코드) → ART SVG(4:3). 가장 크게 보이는 곳은 Swipe 카드(.sw-art, 약 360×270 CSS px).
- 설계: 3×3 시트(1:1, 투명 배경, 글자 없음, 칸 순서 = 왼→오, 위→아래). 필수 19장(163개; 19번은 1개) + 선택 국기 10개(20번 9개 + 19번 2번째 칸 브라질). 오(five)는 다섯의 숫자 5 그림 재사용, 차는 tea / car·tea 두 장.
- 자료: `build/wordart/batches.py`(목록·그릴 내용, 검증 포함) → `build/wordart/manifest.json`(배치·칸 → 단어, id `bNN-k`).
- 문서: Docs "단어 그림 만들기 — 지피티 프롬프트와 단어 목록" https://claude.ai/artifact/BDwVo8sJKvTY2nycgRNBEd (doc id 52c9e580-063d-4c6c-96f0-1dd3bc947a66, 본문 node ccbc93c5-e6c1).
- 다음: 사용자가 시트를 올리면 make_styles.py처럼 알파로 칸별로 잘라 `wordart/<id>.webp` 생성 → 단어(ko) → 그림 매핑으로 ART 대신 표시(없으면 기존 그림 유지). 왼쪽/오른쪽 화살표가 뒤집혀 오면 좌우 반전.

## 18단계 — Settings 통합 + Build the Word 설명 + 새 게임 Say It on the Beat (9번째 요청 ec4bf559, 영상 07096eb1)
- 플랫폼 제약(확인함): 아티팩트 페이지는 마이크·WebRTC·외부 fetch 불가. 쓸 수 있는 음성 입력은 `dictation` capability뿐(글자만, 소리·시각 없음; Chromium 탭/데스크톱 앱 본창 + 아티팩트 소유자 조직 사용자만; Claude 모바일 앱·Safari·Firefox·조직 밖 공개 링크 = null). → 사용자에게 먼저 알림(08:3x), 방향: 게임은 전부 구현, 채점은 받아쓰기 되는 환경에서만(라운드 안 순서 기준, 박자별 발화 시각 판정 불가), 안 되면 시작 전에 안내 + 채점·코인 없는 연습.
- 1~3 구현(빌드 11.26.1, 미게시):
  - AudioHub: cfg.master 추가(DEF 1), 켬/끔 스위치 없음(음량 0 = 꺼짐; bgmOn/sfxOn은 음량에서 파생), applyLevels에 master 곱, TTS도 voiceLevel(), `solo(on)`(리듬 게임 동안 평소 BGM 정지), Sound.setBeat/beatOut/beatHit/clock (리듬 트랙 전용 줄, 배경음악 음량 따름).
  - Settings = music_sheet.js의 시트 하나(제목 Settings, 음량 4줄 Master Volume·Background Music·Sound Effects·Word Audio + Music 4곡 + 계정 안내 + 선생님: Pause care timers). pet.js의 옛 Settings(소리 파일 바꾸기·Draft test tools)는 삭제하고 위 시트로 위임. 홈 메뉴에 Settings 행(톱니), 홈 아래 음표 버튼 삭제(톱니는 유지, 같은 시트).
  - Build the Word 설명 = "Look at the English meaning and type the Korean word." (game_art.js 카드, syl_drag.js .sd-how, build.py GAMES).
- 4 설계: src/beat_core.js(라운드 배열·단어 고르기·받아쓰기 정렬, node 테스트) + src/beat.js(화면·오디오 시계 스케줄러·받아쓰기·Pause·결과). 120 BPM, 카운트인 4박, 라운드 8박, 라운드 사이 4박. 게임 id: 어휘 `beat`, 한글 `hg-beat`(HUB.beat). 코인: 라운드당 ok ≥ 6/8 → +1, 다른 단어(wrong) ≥ 3 → −1, 못 들음(none)·미확인(tech)은 감점 없음. Cheer는 이 게임에서 안 나옴(Attempt 안 씀).
- 남은 일: beat_core + 테스트 → beat.js → 연결(어휘 GAMES/KIND/route, 한글 단원·복습 카드) → 테스트(가짜 dictation, 시계, pause, 결과) → 기존 테스트 수정(bgm1·coin2·au0 등 Settings 변화) → capability 선언(dictation 추가: db·user 유지) → 게시 → 보고.
### 18단계 진행 (2차, 같은 날)
- beat.js 브라우저 확인 중 고친 것: (1) 듣기 구간·받아쓴 글자 시각이 게임 시작 전엔 화면 시계, 카드는 오디오 시계라 어긋남 → 글자·듣기 구간은 늘 화면 시계(pnow), 카드에 `e`(= 박 시각을 화면 시계로 옮긴 값 + 출력 지연)를 두고 정렬·'확인 못 함' 판정은 e로. (2) 다시 하는 라운드: 그 전에 들은 글자는 새 첫 카드 0.3초 전까지 버림(run.drop). (3) 첫머리가 같은 단어(볼펜·볼링): 가르는 음절이 비슷해야 정답('볼볼' ≠ 볼펜) — beat_core judge의 keyOk. (4) 제목은 "Say It on the Beat"만(두 줄 허용), 복습 단어 4개 한 줄.
- 테스트: `test/beat_core_test.js`(node, all passed) / `test/beatutil.py`(가짜 dictation `__dict` + 대본 학습자 `__learn` + 화면 기록 `__hl`) / `test/beat1.py` A14·B7·C2·D6·E9·F11(+소항목) = 58 통과 / `test/set1.py` S1~S20 = 22 통과. 탐침: bt0(스크린샷)·bt1·bt2·bt3.
- 옛 테스트 수정: bgm1(음악 시트 = Settings, 끔 = 음량 0), coin2(Home에 Settings 버튼 하나). settings_m.py·au0.py는 옛 화면용(회귀 목록 밖).
- 채점의 실제 범위(보고에 꼭 쓸 것): dictation은 글자만 줌 → 라운드 안 '순서'로 카드에 맞춤. 박자 ±0.3박 판정은 못 함. 한 칸씩 밀린 발화(틀린 단어 4개 연속 등 회전 꼴)는 '못 들음 1 + 나머지 정답'으로 관대하게 읽힘. 인식기가 반복 단어를 합치면 'Not heard'(오답 아님, 코인 변화 없음). 'unclear'(들렸지만 그 단어로 볼 수 없음)는 Incorrect에 포함. 코인: 라운드당 ok ≥ 6 → +1, wrong+unclear ≥ 3 → −1, 그 밖엔 0.
- 실제 음성 인식은 시험 못 함(샌드박스에 claude.ai dictation 없음). 가짜 인식기(글자 + 지연)로만 확인.
- 남은 일: 회귀(reg18a/b) → declare_capabilities(db+user 유지 + dictation {}) → 게시 → 메모리 → 보고.
- 18단계 완료·게시: v11.26.1. capability 선언(db + user + dictation {}) → 버전 `1795710832-9643`, 이어서 index.html 게시 → 최신 버전 **`1795710840-e114`** (같은 링크, public, 파일 463개).
  - 마지막 빌드 통과: beat_core_test(node) all / beat1 60 / set1 22 / 회귀: cheer1 44·voice1 18·bgm1 20·bw1 18·wc5 21(단독 재실행)·done1 9·connect4 11·deck1 18·deck2 11·syl1 15·syl2 6·fxd 1·wc320 2 / coin2 11·ui3 30·hangul2 15·cards1 16·stats1 45·home_streak 16·hero1 18·inv1 23·clean1 10·rub1 15·toys1 17·toys2 4·feed1 7·pet2 10·sty1 48·sty2 76·deco1 10·furn1 20·shop_tabs 16.
  - 2차에 더 고친 것: 배경음악 0이어도 곡 미리듣기는 기본 음량으로 들림 / 출력 지연은 구간(run)마다 한 번 읽고 라운드 사이에만 갱신(강조가 흔들리지 않게) / 테스트는 '음악 시계 기준 카드 지연'(8~40ms, 1라운드=8라운드)으로 박자 확인 — 헤드리스에선 오디오 시계가 벽시계보다 0.1~0.2% 느리게 가서 벽시계 총합은 +0~130ms 흔들림.
  - 옛 테스트 기대값 수정: ui3·bw1·connect4(게임 카드 +1), coin2·stats1(메뉴 +Settings), bgm1.
  - 미확인(보고함): 실제 음성 인식(claude.ai dictation)·실제 마이크·실제 휴대폰·게시 링크 직접 확인·블루투스 지연. 박자 ±0.3박 판정은 플랫폼상 불가(글자만 옴).

## 18-2단계 — Say It on the Beat 조정 (사용자 요청, 2026-11-26 10:41)
- 요청: 라운드 사이 8박 쉼 / 시작할 때 네 단어 카드를 그림+단어로 박자에 맞춰 한 장씩 왼쪽으로 슬라이드(3번 반복) → 8박 쉼 → 1라운드 / 2배 느리게 / 그림 밑에 글자 / 끝에 "no score, no coins" 빼고 Done만, 8라운드 완주 = 8코인.
- 구현: BeatCore BPM 120→60, GAP 4→8, TEACH 3, REST 8 (다시 시작할 때 LEAD 4는 그대로). 첫 구간 = teach 12박(카드 .bt-tc가 오른쪽에서 들어오고 앞 카드는 왼쪽으로 나감, 그림+한국어+영어) + rest 8박(라운드 1 카드 보임, 딴×8 틱) → 라운드. 카드에 `.lb` 글자(글자 수로 크기 조절, 그림 없는 단어는 글자만). 연습 모드 문구 "Practice/no score" 삭제(시작 버튼 Start / Start without scoring). 코인: finish()에서 라운드마다 Pet.judge 'right' 8번(완주 = +8, 잃는 코인 없음, 침묵이어도 완주면 8). 채점 모드는 Incorrect/Not heard/Not checked는 그대로 보여 줌.
- 같이 고친 채점 문제: 한 단어가 다른 단어의 앞부분(책/책상)일 때 '책상'이 '책'+'상'으로 잘려 정답 처리되던 것 → 받아쓴 낱말이 이번 네 단어 중 하나와 같으면 잠금(쪼개지 않음). '책책책', '볼펜볼펜'처럼 붙어 온 반복은 여전히 나눠 셈. (beat_core stream syl → {ch,s,e,lk}, align에서 잠긴 낱말 가운데서 자르지 않음)
- 테스트: beat_core_test all / beat1 66 통과(A18+·B7·C2·D6+·E9·F11+) / ui3 30 / set1 22. 긴 단어(아르바이트하다 등) 320px 확인(최소 9px).
- 게시: v11.26.2, 버전 **`1795713640-4d3d`** (같은 링크, public).

## 19단계 — 지피티 단어 그림 17장 + 펫 움직임 부드럽게 (2026-11-26 11:41 요청)
- 시트 17장 = 배치 01–10, 12–18 (11 음식②, 19 뭐 해요?/브라질, 20 국기는 안 옴 → 그 단어 19개는 예전 그림). 업로드 id: 01 5822a2b1 · 02 91b51888 · 03 a4145c3a · 04 c49571fc · 05 68ef6522 · 06 90616925 · 07 b501e557 · 08 3bd42e6b · 09 464e84ad · 10 17360b26 · 12 c248eeca · 13 1ce69f28 · 14 555131e2 · 15 9033b907 · 16 aa89e29b · 17 fe3fe463 · 18 1097b826 (모두 투명 PNG 1254²).
- `build/wordart/make_wordart.py`: 알파로 덩어리 → 칸(3×3)별로 모아 자름(반짝이·물음표 같이), 최대 360px, webp q86 → `build/wordart/bNN-k.webp` 153장(약 2.6MB) + `src/wordart_meta.js`(WORDART_WORDS 단어→id, 차는 '차|tea'·'차|car, tea'로 구분, 오=b13-5 재사용 / WORDART_SIZE). 확인용 접촉 시트 chk1.png·chk2.png (게시하지 않음).
- `src/wordart.js` WordArt.apply(lists, ART, mode): 단어의 art를 'wa:<id>'(어휘, 160×120 il) / 'wa:<id>:sq'(한글, 100×100)로 바꾸고 ART에 `<svg class="il wa"><image href="wordart/<id>.webp"></svg>` 등록 → artHTML을 쓰는 모든 화면(단원 썸네일·스와이프·게임 전부·결과·복습·리듬 게임·한글 카드·Total Review)이 한꺼번에 바뀜. 어휘 82단어, 한글은 모듈 시작 때 적용. WordArt.preload(words)는 리듬 게임 시작 화면에서.
- 펫(방): 이동을 left 트랜지션 → left는 도착점, 보이는 이동은 transform WAAPI(ease-in-out) / 걸음 흔들림은 .rm-hop.step(주기 = 이동시간/정수) · 몸통 숨쉬기는 계속 → 시작·끝 튐 <1px / 돌아서기는 scaleX 트랜지션 .26s만(turn 키프레임 끔) / 먹기 프레임 교체는 교차 페이드(130·140ms 겹침) → 같은 프레임에서 바로 교체(겹침 0프레임) / will-change. stopWalk(): 중간에 멈추면 보이는 자리에서. 확인: petv2.py(프레임당 최대 4.9px, 튐 0.06–0.74px), petv3.py(먹기·마시기 겹침 0프레임, 빈 프레임 0).
- 덤: 한글 화면에서 리듬 게임 아이콘이 비던 것 → .ga-beat CSS를 game_art.css에도.
- 게시 한도: 아티팩트 한 버전에 파일 512개까지(이미 463개) → 153장을 묶음마다 한 장으로 다시 붙임(`build/wordart/bNN.webp` 17장, 그림 사이 10px). WORDART_RECT id → [시트w,h,x,y,w,h], svg 안의 svg viewBox로 칸만 잘라 보임. 칸 파일(bNN-k.webp)은 `/home/claude/hub/wordart_cells/`로 옮김(게시 안 함). 파일 수 480.
- 검증: 회귀 전체(reg19a/b) 실패 0, 시트 방식으로 바꾼 뒤 ui3 30·cards1 16·connect4 11·deck1 18·hangul2 15·bw1 18·beat1 F 15 / beat1 B D E F 42 / syl1 15(바나나 문제가 6문제 안에 안 나오면 2개 덜 셈 — 순서가 무작위라서) / petv2·petv3.
- 게시: 버전 **`1795720188-4a7c`** (index.html + wordart/b01–b18 17장).

## 19-2단계 — 리듬 게임 박자 점 8개 (2026-11-26 13:19 요청)
- 점 4개(4박×2처럼 보임) → 점 8개. 카드 8장·쉬는 8박(1라운드 앞·라운드 사이)은 1→8로 하나씩 차오름(지난 점은 회색 .done, 지금 점은 진하게 .on). 일시정지 후 세는 4박은 5→8. 단어 소개·끝 2박에는 점 숨김. 점 12px, 간격 7px(320px 화면에서도 Pause와 한 줄).
- 확인: bt6.py(점 순서 기록: rest/card/gap 모두 O.......→xxxxxxxO, lead xxxxO...→xxxxxxxO, teach hidden), 390·320px 스크린샷, beat1 E F 25 통과.
- 게시: v11.26.3, 버전 **`1795721128-9f78`**.

## 20단계 — 끝 화면 코인 연출·소리 (2026-11-26 13:31 요청)
- `src/coinfx.js` CoinFx: Pet.judge를 감싸 이번 판의 got/lost를 셈(지급은 원래 judge가 거래 ID마다 한 번 → 연출은 보여 주기만). quest(펫 찾기)는 제외. 판 도중 머리줄 지갑 숫자는 판 시작 값에 머묾(window.__coinShow, pet.js renderChip; +1 표시·chime은 그대로). attach(parent, ref, key): 'Coins collected'(+ lost>0이면 'Coins lost −N') 줄 → got>0이면 play: 380ms 뒤 코인(최대 10개, 많으면 몫을 나눔)이 85ms 간격으로 통통(작은 반짝임) → 2차 베지어로 지갑 코인까지 540ms(작아지며 흡수) → 도착마다 숫자 +v·지갑 숫자 +v·지갑 코인 살짝 확대·Sound.coinDing → 마지막 Sound.coinFinale + 지갑 둘레 반짝임 6개. 8코인: 첫 코인~마무리 약 1.2초.
- 정리: CoinFx.screen(id)(호스트 Shell.go, HUB.screen; 'result'만 판을 이어 감) / restart()(소나기 begin, Word Connect newGame) / 새 코인이 오면 남은 연출 마무리. 같은 결과(key: fin 요소, 한글 r, Connect G)는 숫자만 다시. 움직임 줄이기 설정이면 숫자만.
- 소리(sound_methods/sound_ext): coinDing = 네모파 988→1319Hz 0.18초, coinFinale = 1047·1319·1568·2093 + 종, fanfareShort(코인 연출이 있으면 긴 팡파레 대신). sfx 버스(Sound Effects×Master), 한국어 음성이 나오는 중이면 ×0.35(coinDuck). 확인용 window.__coinLog.
- 붙인 곳: 공통 finishScreen(어휘 모든 게임·리듬 게임·Build the Word), 한글 Result(HUB.coins/HUB.fanfare), Word Connect 마지막 판, 한글 음절 게임 끝. 리듬 게임은 자기 코인 줄을 없애고 공통 줄 사용; 끝에 한꺼번에 주는 8코인은 window.__coinQuiet로 +1 표시·chime 생략.
- 스타일 `src/coinfx.css`(호스트 + 한글 shadow CSS). 테스트 `test/coin1.py` A–G, beat1 FIN은 .fin-coins data-total, wc5 10번 기대값 수정(+ main 가드).
- 옛 테스트 수정(머리줄 숫자가 판 도중 기다리므로): coins.py bal()은 #btnMe aria-label(실제 잔액)을 읽음 / 끝 화면 글에서 코인 줄을 빼고 비교: done1(nocoin), wc5, bw1, connect4, deck1, deck2, syl2(nocoins).
- 결과: coin1 A–G 25 / 회귀 전체 통과(첫 회 실패는 모두 옛 기대값 → 고친 뒤 재실행 통과: cheer1 D E 9 · coin2 11 · hangul2 15 · bw1 18 · wc5 21 · done1 9 · connect4 11 · deck1 18 · deck2 11 · syl2 6) / beat1 A C 24 · B D E F 40 + F11 2.
- 게시: v11.27.0, 버전 **`1795725767-5afb`**.

## 21단계 — 정글리안 · 새 가구 · 잔상 · 오답 복습 · 응원 다시 (2026-11-26 14:47 요청, v11.28.0)
- 정글리안: acts/djungarian.webp(cf25b1d7, make_acts MAP) + PET_FIT a(eat/drink) → 먹기·마시기·청소 도구가 자기 그림. pet.js ACT_BORROW에서 djungarian 뺌(골든 햄스터 그릇·도구를 빌리던 곳). 응원 시트는 이미 자기 것(298d8569 = c03283c9).
  동작 프레임 d871554a(6×4): make_clips.py → clips/djungarian.webp(3줄: 손 흔들기·눈 깜빡/눈웃음·해바라기씨, 방 그림과 IoU 0.94, 발 선 238±1) + src/clip_meta.js PET_CLIPS. 방: playClip/stopClip(정지 그림과 같은 칸·같은 크기, 한 프레임에 맞바꿈, 미리 디코드), 들어올 때 wave, 대기 seed/smile, 깜빡 3.8–7.4초. 걷기·만지기·돌봄·표정 변화·화면 이동이면 바로 정지 그림.
  0e3d2414(절하기·킁킁)는 몸 모양이 달라(IoU 0.91, 더 홀쭉·머리 작음) 바꿔 끼우면 튐 → 안 씀. b3f8072e는 d871554a를 크게 잘라 낸 같은 그림(칸 밖으로 잘림) → 안 씀.
- 새 가구: make_furn4.py — 8장(lamp·rug·toy box) → furn3/dog/<line>-<style>.webp 24개 + furn3/meta.json/FURN3_IMG(make_styles와 공유). 스타일: 7ae75d95 brick_pop, 5736fb76 gothic, 87a35cba royal, fb11b8a6 baroque, 8f8a2dfe cozy_cabin, 012f4365 modern, d50a2e1d pure_white, 8281fb8f jungle_haven.
  조명·러그·장난감 상자 줄은 강아지 방에만 있음 → 강아지 상품. royal은 기존 ★2(Classic Royal, dog.*.2)의 그림이 새 것으로 바뀜(ID·가격·보유 그대로, 집·침대·그릇과 같은 방식). 가격 = STYLE_TIER 등급 값. 쓰지 않던 furn/ 96개는 게시에서 뺌(파일 한도).
- 잔상(홈 인사): 원인 = SVG 마스크 리그에서 몸의 구멍이 부위보다 6px 작고 앞발·주둥이 밑은 구멍이 없음 → 머리·귀·꼬리·앞발이 움직이면 몸에 남은 원래 윤곽(두 번째 윤곽)과 빈틈이 보임(멈춘 캡처로 확인). 
  make_hero.py: 표정(normal/happy)마다 부위 그림을 미리 자르고, 몸 그림은 움직이는 부위 밑을 털 색으로 채움(inpaint, 안쪽 2px 작게 → 멈춰 있으면 원본과 같음, 윤곽 쪽은 다 채움). 부위 영역은 타원 + 타원 밖으로 삐져나온 털(머리 위 1.2배, 귀·꼬리 1.25–1.4배). → hero/<id>.webp 13개 + src/hero_meta.js.
  home_hero.js: HTML 층(.hp-rig .hp-p, background 위치 --pn/--ph로 표정 전환), transform-origin %, 키프레임 px → calc(var(--k)*n). 그림을 디코드한 뒤 한 번에 바꿔 끼움(그 전엔 정지 그림 .hp-ph), 인사는 준비된 뒤. 방 펫의 큰 그림도 decode 뒤 rAF에서 교체.
- 오답 복습: src/review.js(Review.miss/attach/restart/fresh, rvWord) + review.css(클래스 mx-*, 한글 shadow CSS에도). CoinFx.attach가 끝 화면마다 Review.attach(parent) → 맨 아래 'Review your mistakes'. CoinFx.screen/restart와 Attempt.make(끝 화면을 본 뒤 새 문제)에서 비움.
  기록하는 곳: 어휘 merge(만들려던 음절)·syllable(만든 단어)·rain(친 철자)·Word Connect(본 짝인데 틀린 두 장 → pair 카드)·Build the Word/SylDrag(칸별 □)·리듬(들린 말/Not heard), 한글 letter·word·build·syl·rain·받침 3종(HUB.review, VOICE 녹음). 예전 fin-miss 목록·리듬 bt-review는 뺌.
  재생: AudioHub.voiceReset 후 say(녹음 우선) → 연타해도 쌓이지 않음. 코인·점수 무관.
- 응원: 지금 펫 그림만(시트 없으면 그 펫의 happy 칸), 들어올 때 늘 동물 소리(강아지 녹음 bark, 고양이 녹음 meow, 햄스터 합성 peep, 토끼 Sound.cheerTwinkle 새 효과음 — 말풍선은 응원 한 마디). 뛰기 없음.
  경로 x(u)=c±A·sinh(2.3(1−2u))/sinh(2.3), 49 키프레임 linear, 1.3초 → 멈춤 없이 가운데만 느림. 발음이 나는 중이면 끝날 때까지(최대 4초) 기다렸다가 움직임+소리 함께.
- 테스트(새): dj1(전 화면 골든 햄스터 그림 0) · dj2(프레임 클립 390/1280) · hero2 · hcap2(멈춘 캡처) · furn4(390/1280) · rv1 A–E(390/1280) · cheer2(6마리 × 390/1280).
- 회귀: reg21a/b 전체 + 기대값을 바꾼 테스트 재실행(reg21c) 모두 통과. 바뀐 기대값: cheer1(1.3초·가운데 0.15×·동물 소리), cheerutil.geom, done1/wc5/deck1/beat1(틀린 단어 → Review 카드), sty1/sty2/furn1(강아지 조명·러그·상자). pet2·wc5 3번은 한 번 흔들렸다 재실행 통과.
- 게시: v11.28.0, 버전 **`1795737187-98d5`** (index.html + acts/djungarian + clips/djungarian + hero 13 + furn3/dog 24, furn/ 96개 삭제 → 파일 423개).

## 22단계 — 리듬 게임 멈춤 · 음악 · 연습 8박 · 코인 바로 · 펫샵 뒤로 (2026-11-26 18:10~18:33 요청, v11.29.0)
- 멈춤 원인(재현함, test/bt_stall.py, 옛 빌드로 비교): ① 오디오 시계를 기준으로 삼음 → 출력 장치 바뀜(헤드셋·마이크 켜짐)·아이폰 멈춘 시계면 박이 30에서 그대로, 안내 없음
  ② 소리 엔진이 새 AudioContext를 만들면 옛 리듬 줄을 새 것에 연결하다 InvalidAccessError → tick이 끝 확인 전에 죽어 게임이 끝나지 않음 ③ 받아쓰기 시작이 답하지 않으면 '기다리는 중' 영원히(Start·Resume).
- 고침(beat.js): 기준 시계 = 페이지 시계(performance.now), 소리는 t + aoff로 예약(내다보기 0.22초). health(): 0.3초 동안 오디오 진행 vs 실제 진행 비교 → 멈춤·suspended·새 컨텍스트면 그 줄을 즉시 끊음(밀린 소리 없음),
  1초마다 revive, 돌아오면 지난 박 건너뛰고 이어서, 1.5초 넘게 안 오면 pause('audio') → Resume이 클릭에서 revive. 두 시계의 어긋남은 부드럽게 본 값(EMA)을 초당 최대 4ms로 천천히 따라감(박 간격이 튀지 않음, 0.2초 넘을 때만 한 번에). hit()는 try/catch. 마이크 시작 12초 감시(no_answer).
  화면 숨김 → 자동 Pause, 돌아오면 Resume 후 'Get ready' 4박.
- 음악: 60 BPM 펑크 — 킥 매 박(마디 첫 박 강하게), 2·4박 클랩, 8분 하이햇 + 16분 잔박, 셰이커(사이·뒤쪽 라운드), 베이스(C–Am–F–G), 짧은 코드, 구간 끝 필인(스네어·탐), 라운드 첫 박 크래시.
  말하는 구간은 성기게(코드·베이스 적게, 필인 없음). 줄: beatBus → 컴프레서(−20dB 3:1) → 보정 1.35 → 발음 낮춤(beatDuck 0.62 = −4dB) → master. 휴대폰 대역 RMS −35.6 → −18.5 dBFS, 피크 0.76.
- 연습 8박: 'Practice!' + 'Feel the beat. Start after 8 counts.' + 1 2 3 4 / 1 2 3 4(지금 박), 8번째 'Ready?', 첫 카드와 같은 프레임에 'Go!'. 연습 중 말한 것은 stream.drop(gone 표시)으로 채점 제외.
- 코인: 라운드가 끝나는 순간 Pet.judge(+1) → 머리줄 지갑이 바로 오름(CoinFx는 지갑 숫자를 더 이상 붙잡지 않음). 끝 화면은 'Coins collected' 0→+N 좌르륵 + 지갑으로 날아감(지갑은 실제 잔액에서 통통).
- 펫샵 Back → 방(Room). 휴대폰 뒤로 제스처도 같은 길.
- 테스트(새): bt_stall 1–3, bt_level(음량·낮춤), bt7 A–C(390/1280), shopback, beat_core_test 22. coin1 기대값(지갑이 판 도중 바로 오름) 수정.

## 23단계 — 리듬 게임 빠르기 1× / 2× (2026-11-26 18:49 요청, v11.29.0)
- 게시(22·23단계 함께): v11.29.0, 버전 **`1795745161-11d6`** (index.html만, 파일 423개 그대로). 회귀 reg23a/b/c/d 모두 통과(실패는 옛 기대값·부하 때 흔들림 → 고쳐서/혼자 다시 돌려 통과).
- 시작 화면에 계기판 아이콘 + 1× / 2× (radiogroup). 2× = 120 BPM: G.B = 60/(BPM×2) → 음악·연습 8박·카드·채점 시각이 모두 따라감. 고른 값은 Pet.kv 'beat:spd'(다음 판·Play Again 그대로).
  Start 뒤(마이크 기다리는 동안 포함)에는 못 바꿈. 놀이 중 위쪽에 '2×' 표시. Pause → Resume도 같은 빠르기.
- 테스트 bt8 D(390: 2× 64/64 정답·+8코인·Play Again 유지) · E(1280: 시작 후 고정, 재개 4박 2초).

## 24단계 — 끌어 놓는 게임: 지시문 없음 · 칸과 블록을 가운데로 · Build the Word 헷갈리는 음절 (2026-11-26 20:09·20:11 요청, v11.30.0)
- 대상: 어휘 Jamo Game(MergeGame) · Syllable Game · Build the Word(SylDrag) · 한글 Syllable Game(HgSyllable = SylDrag) · 한글 Jamo Game(bw). 게임 카드의 설명 글은 그대로.
- 아래 영어 지시문 없음: SylDrag의 sd-how(두 문장) 뺌, 한글 bw-instr는 글을 비우고 숨김.
- 가운데로: 블록 띠 높이 = 그 문제의 블록 수만큼(nearBand: 한 줄 여유 1.1배, 위아래 흩어질 여유 1.15배). 띠 flex 0 1 auto(작은 화면이면 줄어듦, 최소 140~150px),
  첫 요소 margin-top:auto · 띠 margin-bottom:auto → 그림/뜻 + 칸 + 블록이 한 덩어리로 화면 가운데. 문제마다 높이를 한 번만 정함(쓰는 동안 칸이 움직이지 않음).
- Build the Word: 정답 음절 + 헷갈리는 음절 2개(decoysFor, 같은 단원의 다른 단어). 틀린 칸에 놓으면 지금처럼 흔들리고 제자리(문제당 한 번 −1코인). 끝나면 남은 음절은 흐리게(.spare).
- 테스트 near1(390/320/1280: 지시문 없음, 가장 먼 블록 ≤ 330px, 화면 안, 헷갈리는 음절 2개, 틀린 음절 되돌아감·남은 음절 흐림). bw1/set1/syl1 기대값 수정.
- (20:29) 한글 Word Cards: 단어 줄 가운데(.wc-row 가운데 정렬·줄바꿈, 소리 버튼은 오른쪽 끝에 따로), 'Card 1 of N'은 화면에서 숨김(화면 읽기용만), 지시문~넘기기 버튼을 세로 가운데로. 테스트 wccenter(390/320/1280).
- (20:40) 리듬 게임: 세기 1~8 한 줄(1·5박 민트) → 연습 라운드 8장(kind 'pcard', r −1, 소개 순서 0 1 2 3 0 1 2 3, 채점·코인·기록 없음, 그 동안 말한 것은 drop) →
  사이 8박(1라운드 카드 미리 보기, 마지막 박 'Ready?'만) → 1라운드 첫 카드 'Go!'. 소개·연습 중 멈추면 1라운드부터(4박 세고). 빠르기 1× / 1.5× / 2× (Pet.kv 'beat:spd').
  테스트: bt7 A1·A2b, bt8 D9(1.5×), beat1 A7(c0 36)·A13(킥 157)·E 대기 시간. 두 시계 어긋남 때문에 bt7 B2–B5는 각 박의 킥을 기준으로 판정.
- (20:50) 펫샵: 스타일 하나를 고르면 종류마다 한 줄 대신 한 판(.sh-one, 휴대폰 3칸 · 넓은 화면 4칸, 카드마다 종류 이름, 그림 칸 84~124px). Decor도 벽지·바닥을 한 판에. All은 그대로.
  테스트 shop24(390/1280), sty1/sty2 Decor 읽기 수정.
- 게시(24단계 전체): v11.30.0, 버전 **`1795750265-65a5`** (index.html만, 파일 423개 그대로).

## 25단계 — 녹음 목록 · 연습 라운드 표시 · 펫 잔상 · 무한 스와이프 · 게임 이름 · 한글 점검 (2026-11-26 21:56~22:08 요청, v11.31.0)
- 녹음 목록 문서(Docs) https://claude.ai/artifact/K3ntD2WaLn9QxMpMMKskqm : 음절 228개(가나다 순, 묶음 A~E 50개씩) + 단어·표현 139개(한글 단원 → 한글 복습 → 어휘, 묶음 F~H).
  목록 순서는 /home/claude/rec/order.json (받은 녹음을 1초 쉼으로 잘라 이 순서대로 붙임). 한 음절 단어 43개는 음절 녹음을 씀.
- 리듬 게임 연습 라운드: 노란 줄무늬 바탕 + 점선 카드 + 'Practice round · Not scored' 띠, 위 'Practice' 글자 황토색. 무대 크기는 늘 같게(연습 ↔ 라운드에서 안 움직임).
- 펫 잔상(make_hero.py): 원인 = 몸 그림에서 움직이는 부위 밑을 부위 모양 그대로 털로 채움 → 고개를 들면 머리 모양 털 덩어리가 남음. 고침: 채우는 털은 몸에 더 가까운 곳까지만
  (d_bg > k·d_fur, 머리 2.6 · 햄스터 머리 1.4 · 귀/앞발 1.0 · 롭 귀 1.6 · 꼬리 1.6), 안쪽 겹침 2px → 1px, 귀 끝(위·바로 아래)과 볼 털(목선 위)은 부위와 함께 움직임, 머리 안쪽 경계 4px 부드럽게.
  자모 색으로 귀를 넓히는 방법(wand)은 시추 등의 등 무늬까지 가져가서 뺌. 확인: /tmp/sim_hero2.py(실제 동작 각도로 옛것·새것 합성 비교) + hcap2 실제 프레임.
- 스와이프: 마지막 다음 = 첫 카드 복사본 → 닿으면 진짜 첫 카드로 바꿔 끼움 + 'Study again'(✦) + 토끼 반짝 소리(cheerTwinkle), 첫 단어 발음은 0.65초 뒤. 테스트 swloop(390/1280).
- 이름: Syllable Game → Picture Game (Match the word with the picture.) · Build the Word → Check the Meaning (Check your understanding of meaning.) — 어휘·한글 카드, 제목, 코인 기록 이름, Total Review.
- 한글 Total Review에 Check the Meaning 추가 (HUB.meaning → HgMeaning = SylDrag build, game 'hg-meaning', 영어 뜻 있는 단어만, 헷갈리는 음절 2개). 진도 GAME_IDS에도.
- 한글 점검: 받침 Sort · Build & Read의 나무 글자 조각 → 자모 게임과 같은 일반 글자, 내용 세로 가운데 · 조각 칸 낮게. 한글 자모 게임 그림을 어휘처럼 크게(최대 300px).
- 테스트(새): hgmeaning(이름·Total Review), swloop. 이름 바뀐 기대값: done1 rv1 deck1 stats1 syl2 ui3 connect1 bw1 set1.
- 게시(25단계): v11.31.0, 버전 `1795757016-6e03`.

## 26·27단계 — 펫 방부터 시작 · Let's go study · 펫 1마리 · 한국어 말풍선 · 비트 Practice/Go · 호루라기 (2026-11-26 23:13~23:28, v11.32.0)
- Start 화면 → 펫 없으면 Join, 있으면 방. 방 HUD 오른쪽 'Let's go study'(.study-cta.in-room), 펫샵 아래 붙는 버튼(.in-shop), 코인 모자라면 .nudge(뿅). Hub 뒤로 = 방.
- 공부 목차 위 펫 = 내 펫 1마리(SOLO). 말풍선 한국어(LINES). 비트: 노란 연습 라운드 없앰 → 단어 4장 → 세기 8박(Practice) → R1 Go! → 사이 8박 Practice → Go!…
- 호루라기(beatHit 'whistle'/'whistleL') + 아고고·수르두: 세는 박마다 삑, 라운드 첫 카드 삐익, 사이 8박 앞 3박 '삑삑 삑삑 삑 삐익'. 원곡은 복사 안 함(저작권).
- 확인: smoke26(/tmp/smoke26.py 시작→Join→방→공부→뒤로→펫샵 뿅), bt8 14/0, bt7 16/0, beat1(돌던 중). 게시 v11.32.0 `1795759078-2f98`.

## 28단계 — 녹음 교체 (23:54) : 업로드 mp3 8개 → 음절·단어 음성 바꾸기
- 파일(1초 간격 녹음): 음절 5개 '__' = be58b1f7 32edbdd5(28개=E) d3582119 b07a7c83 d26824f6 / 단어 3개 '___' = f415889e(38≈H 39) dd17f59e 99df9780. wav: /home/claude/recin/
- 순서: /home/claude/rec/order.json (syl 228 = A~E 50씩, words 139 = F~H 50·50·39). 자르기 /home/claude/rec/seg.py. 묶음 순서(A~D, F/G)는 내용으로 맞춰야 함.
## 29단계 — 요크셔테리어·잭 러셀 새 펫 (23:56, /mnt/user-data/uploads/af2809dc-attachment.txt 9개 절)
- 시트 54컷 6×9 (1024×1536): 요키 /mnt/user-data/uploads/fdc5feb1-image.png, 잭 러셀 /mnt/user-data/uploads/4b91bfc3-image.png
## 30단계 — 비트 게임 위 DJ 펫 (23:58, /mnt/user-data/uploads/553bee76-attachment.txt 8개 절) — 시트 15장(4×2):
- b0eae84d 그레이하운드, 6e8ae9d2 시추, 5c32a5d3 샴, fa331013 정글리안, 5916185a 골든 햄스터, 6d3e6795 흰 토끼(minirex), c11ea38a 청회색(british), 60786c17 랙돌,
  8ce08c29 롭, 52e276dc 주황 태비(korshort), a3d862d0 포메(pom), 7726f4f8 잭 러셀, c14f7ac1 요키, 95ed06dd 몰티즈, 2854575c 골든 리트리버 (모두 /mnt/user-data/uploads/<id>-image.png)
- 28단계 진행: 묶음 맞춤 끝 — A=b07a7c83 B=be58b1f7(밖|반 붙음→자름) C=d3582119 D=d26824f6(음|읗 붙음→자름) E=32edbdd5 / F=dd17f59e G=99df9780(요리사|운동선수) H=f415889e(에어컨|세탁기).
  확인 방법: 옛 녹음 113개와 MFCC-DTW 순위(대각선 뚜렷), 단어는 새 음절 이어붙인 것과 DTW(128/139 자기 자리가 1등, 나머지는 비슷한 이웃). 결과 build/voice/rec.json(367개, 40kbps mp3, 소리 크기 맞춤).
  페이지 맨 위 전역 `const REC_VOICE` 하나 → 한글 VOICE = REC_VOICE, 어휘 WORD_REC = REC_VOICE, AudioHub.say가 한국어면 녹음 먼저(recOf) → 기기 음성으로 읽던 화면도 녹음.
## 31단계 — 작은 요청들 (00:02~00:12)
- [x] 쓰다듬기 5초(또는 5번 만지기)에 애정 +1 (core rubMs 5000, 한 번 만질 때 최소 1초 RUB.touch)
- [x] Let's go study = 방 둥근 아이콘(책+가) + 아래 작은 글씨 / 코인 모자라면 화면 가운데 같은 아이콘 카드 뿅(.study-pop, 4.5초, ×) / 펫샵 아래 버튼 없앰
- [x] 한글 Building Syllables 'line' 장면: ㅂ ㅏ ㄴ 조각을 상자 앞으로 (build_hangul rep) — 화면 확인 아직
- [x] 'saved to your Claude account' 문구 3곳 없앰 / Settings 맨 아래 빨간 Reset all → Cancel/Reset 확인 → Pet.resetAll + localStorage 앱 키 지움 → 새로고침
- [x] Statistics 아래 하루 요약 카드 없앰 (stats1 테스트 고쳐야 함)
- [x] (00:12) 하나라도 0인 채로 48시간(정지 제외) → dead (core deathAfterZeroH, D.zero 기억) → 방 .rm-grave + 공부 목차 .hp-rip 무덤(GRAVE svg), 글 카드는 위로. /tmp/t31.py
- 게시 v11.33.0 `1795760339-a945` (pub/index.html = build/index.html + 버전 글자만). 회귀 /tmp/reg31.sh 결과 → /tmp/reg31.out
- [ ] (00:22) 방 들어가면 뜨는 설명판(.pr-tut) 없앰 → 들어갈 때마다 'Let's go study' 옆 화살표 콩콩 / 공부 아이콘 = 연필 + ㄱㄴㄷ
- [ ] (00:31) 공부하다가 다마고치 방으로 돌아오면 화면이 튐 → 원인 찾기(방 들어갈 때 프레임 캡처)
## 29단계 진행 (요키·잭 러셀)
- build/make_newpets.py: 54칸 내용으로 자르기(격자선 ±28px 심으로 맞닿은 이웃 분리) → newpets/<id>_frames_preview.png, 512 공간 배치(배율 2.619, 바닥 477, 표정은 머리 x 맞춤)
  → pets/<id>.webp · assets/pets_small.json · src/pet_manifest.json · clips/<id>.webp(17칸, PET_CLIPS seq blink/smile/wave/tilt/sit/sleep/목욕...) · cheer/<id>-<9포즈>.webp(CHEER_IMG)
- dogs.js BREEDS·BREED_IDS 등록, ACT_BORROW golden(먹기 프레임은 아직), cheer POSES 9개 + 근육 1/8.
- 남은 것: home_hero 프레임 방식(HERO_META 없음), 목욕 단계 그림, 밤 잠자기 그림, 잭 러셀 좌우 반전, 먹기·마시기 자기 프레임, DJ
- [ ] (00:35) 방 오른쪽 집 모양(room) 버튼 없앰
- [ ] (00:36) 강아지 오줌·똥(약 4시간에 한 번) — 안 치우면 위생·청결이 빨리 떨어지게
- [ ] (00:37) 청소를 2단계 직접 하기: 청소기를 던져 줌 → 바닥 먼지를 문질러 닦기 → 먼지떨이를 던져 줌 → 벽 먼지를 털기
- [ ] (00:39) Basic Expressions 새 학습 영역 (/mnt/user-data/uploads/fec5d17d-attachment.txt, 그림 /mnt/user-data/uploads/88ab7aef-image.png 3열×4행, 4행3열 빈칸)
  홈 순서 Basic Expressions → Hangul → Vocabulary. 11개: 안녕하세요./Hello. … 여기요!/Excuse me! (to a server). 3행2열=안녕히 가세요(문 안 사람), 3행3열=안녕히 계세요(떠나는 사람)
- 29단계 확인: /tmp/t29.py (요키·잭 러셀 입양→방→공부 목차(프레임 0·2 바뀜)→새로고침→응원 9장) 통과. 방 튐 고침 확인 /tmp/t_jump.py (첫 프레임부터 자리 같음)
- [x] 36단계 직접 청소(청소기 끌기 → 먼지떨이로 벽 먼지 3~4개) /tmp/t36.py 통과 · 35단계 오줌·똥(core mess, 방 .pr-mess 누르면 치움, 청소기로도)
- [ ] (00:44) 테마 Dancheong Palace → 표시 이름 Hanok Palace(한옥 팔레스), ID·구매 데이터 그대로. 새 그림 /mnt/user-data/uploads/0a532365-image.png (3열: Lamp 한지 램프 · Bowl Set(기존 ID·가격, 새 그림) · Rug 단청 무늬 러그)
- 게시 v11.34.0 `1795762008-3e9e` (index + pets/clips 요키·잭러셀 + cheer 18장). 테마 이름 Hanok Palace 끝, 램프·러그·그릇 그림은 아직
- [ ] (00:48) 다른 화면 갔다 오면 방 왼쪽 위 뒤로 버튼이 남음 → 방에서는 뒤로 버튼 없음
- [x] 37단계 Hanok: 램프·러그 새로(dog.lamp.dancheong · dog.rug.dancheong), 그릇 dog.bowls.dancheong 그림 교체, furn4h.py 통과(3000코인→구매·배치·새로고침 복원) / 38단계 방 뒤로 단추 없음
- [~] 39단계 Basic Expressions: build/make_basic.py → build/basic/be01..11.webp(11장, 빈칸 없음), src/basic_exp.js(BasicExp.screen, Pet.kv be:seen/be:at), 홈 카드 맨 위·'Vocabulary'로 이름. 녹음은 '아니에요.'만 있음 → 나머지 10개는 기기 음성
- [ ] (00:54) 듣고 따라 말하기 'Say the Word' — 한글·Basic Expressions·Vocabulary 모든 단어 카드: 위에 단어, 소리 → My turn 마이크(듣는 동안) → 맞으면 띵동 다음 / 틀리면 Try again 다시 소리 → My turn. 음성 인식은 리듬 게임 것을 다시 씀
- [ ] (00:56) 첫 화면(My Korean Tamagotchi) → 방으로 갈 때 첫 화면 잔상이 오래 겹침 → 짧고 깔끔하게
- [ ] (01:01) 'Let's go study' → 'Work for <펫 이름>' (아이콘 글씨), 뿅 카드 'Let's go work for <이름>!'
- [x] 41단계 Say the Word (src/say_word.js, VocabSay·HgSay·BeSay, 게임 카드 'say' 어휘 단원·한글 단원·Total Review·Basic Expressions 아래 단추). 받아쓰기 Ear, 메아리 막기(My turn 0.65초 안 첫 말 무시), 3번 틀리면 다음. /tmp/t41.py /tmp/t41b.py 통과
- [x] 42단계 이름 칸 예시 없앰, 이름 고르기 유니·페퍼·콩이 (01:09 정정: 윤이 아님) / 43단계 Work for <이름> · 뿅 카드 Let's go work for <이름>!
- 게시 v11.36.0 `1795763233-1674`. 회귀 /tmp/reg36.sh → /tmp/reg36.out (빌드하지 말 것, 끝나면 ALLDONE)
## 30단계 DJ 시작 (리듬 게임 위 무대)
- [x] 30단계 DJ: build/make_dj.py → dj/<15펫>.webp + src/dj_meta.js, beat.js DJ 모듈(draw마다 박 위치로 칸, 기기 고정, 음표 2박마다, 판 반짝이), /tmp/t30.py 390·320 통과
- [ ] (01:13) 한옥 단청 토이박스 /mnt/user-data/uploads/ec4af09f-image.png → dog/toybox-dancheong
- [ ] (01:14) 잭 러셀 그림 교체(테두리 없는 새 그림): 54컷 /mnt/user-data/uploads/08528694-image.png · DJ /mnt/user-data/uploads/782c1bde-image.png
- [ ] (01:16) Basic Expressions: 한 표현은 한 줄 (만나서 반가워요가 두 줄로 나뉨)
- [x] 한옥 토이박스 dog.toybox.dancheong (furn4h 4종 통과) · 잭 러셀 새 그림으로 전부 다시(54컷·DJ, 바탕 얼룩 지움) · 44단계 표현 한 줄(fitLine)
- 게시 v11.37.0 `1795763993-1b98` (index + jrt 그림 + dj 15장 + 토이박스)
- 남은 것: 전체 회귀(/tmp/reg36.sh 다시), 새 펫 먹기·목욕·잠 동작, 잭 러셀 좌우 반전
- [ ] (01:23) Basic Expressions 녹음 /mnt/user-data/uploads/895a1e1e-20261127______.mp3 → 전체 문장 재생에 씀. 화면: 음절마다 네모 칸(띄어쓰기 유지), 칸 누르면 그 음절, 아래 스피커 = 전체 문장
