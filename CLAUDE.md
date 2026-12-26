# 링고펫 (LingoPet) — Claude Code 인계 노트

사용자는 **한국어로 대화**합니다. 답은 항상 한국어로, 모바일 화면에서 읽기 쉽게 짧게 쓰세요.
이 파일은 채팅(claude.ai)에서 하던 작업을 Claude Code에서 이어 가려고 2026-12-20에 만들었습니다.
사용자 요청을 시간순으로 정리한 기록은 `source/HANDOFF-HISTORY.md`에 있습니다 (왜 이렇게 만들었는지 궁금할 때 읽기).

## 프로젝트
- 한국어·일본어·중국어·영어 학습 웹앱 + 펫 키우기(다마고치) + 친구·랭킹·게임(링고카드·오목·윷·고스톱 등). 저장소 `jjyoung711/lingopet`, 브랜치 `main`.
- 저장소 루트가 **그대로 서비스되는 사이트**입니다(빌드 없음). `source/`는 소스 보관용이라 배포할 때 지워집니다(`netlify.toml`의 `rm -rf source`).
  → 루트에 둔 파일은 전부 공개 주소로 열립니다. 비밀·내부 메모는 루트에 두지 말고 `source/` 안에 두세요.
- 서버: Supabase(링고펫 전용 프로젝트, 구글 로그인·친구·랭킹·채팅). 음성: GitHub Actions(`.github/workflows/tts.yml`)가 Google WaveNet mp3를 `tts/`에 만듦
  (키는 저장소 비밀값 `GOOGLE_TTS_KEY`). 키·토큰은 코드나 채팅에 쓰지 않기.
- 소스 구조: `source/src/*.js`(앱 본문 조각), `source/build/build.py`(조각을 합쳐 `source/build/index.html` 생성),
  `source/build/make_site.py`(웹사이트 묶음: manifest·아이콘·sw.js), `source/packs/`(게임 묶음), `source/test/`(파이썬 Playwright 스크립트·node 단위 테스트).

## 배포 — 가장 중요한 규칙
- **커밋 메시지에 `[deploy]`가 있을 때만** Netlify가 배포합니다(`netlify.toml`의 ignore 규칙). 그 외 푸시는 GitHub에만 저장됩니다.
- Netlify 크레딧이 한정돼 있습니다: 수정은 **모아서 한 번에**, 공개 뒤에는 하루 한 번 정도. 배포 전에 사용자에게 먼저 알리고 승인받으세요.
- 뉴스·음성 자동 커밋(`news: 날짜`, `Voice files`)에는 `[deploy]`를 쓰지 않습니다.
- 배포 커밋이 바꾸는 것(예: `71e4b459`): 고친 소스(`source/src/...`), `source/build/index.html`, 루트 `index.html`, `version.txt`, `sw.js`(캐시 버전).
  작은 수정은 같은 변경을 `source/build/index.html`과 루트 `index.html` 양쪽에 넣는 식으로 해 왔습니다. 버전은 `12.77.16`(2026-12-20 기준)처럼 올립니다.
- 새 빌드로 사이트 파일을 통째로 바꿀 때는 **`tts/`, `.github/`, `news/`, `en/news.json`, `en/journal.json`, `netlify.toml`, `README.md`를 지우지 마세요**(`README.md`에 이유가 있음).
- ⚠️ **확인 안 된 것:** `build.py`와 `make_site.py`에는 예전 작업 공간 경로(`/home/claude/hub/build/`, `/home/claude/hub/src/`, `/home/claude/site_out/`)가 박혀 있습니다.
  `source/`는 옛 `/home/claude/hub/`와 같은 구조의 사본입니다. 제가(채팅의 Claude) 이 저장소 그대로 빌드를 돌려 본 적은 없습니다.
  첫 작업으로 경로를 맞추고(심볼릭 링크 `/home/claude/hub` → `source/` 또는 경로 치환) 빌드가 되는지, 결과가 루트 `index.html`과 어떻게 다른지(루트 파일은 PWA 태그가 더 붙은 묶음본) 먼저 확인하세요.
  급한 작은 수정은 위처럼 `source/src` + 두 `index.html`을 같이 고치는 방식이 가장 안전합니다.

## 협업
- 친구와 함께 개발합니다. 원격 브랜치: `main`, `next`, `fix/photocard-feeding-faces`. 시작할 때 항상 `git pull`로 최신을 받고, 코드가 꼬이지 않게 작은 단위로 올리세요.
- 커밋·푸시는 사용자가 시킬 때만. 작업 시간 예상은 부풀리지 말고, 돌려 본 테스트만 "통과"라고 말하기.
- **Ponytail 방식을 원합니다**(`DietrichGebert/ponytail`): 가장 작은 완성 변경, 기존 코드 재사용, 안 시킨 추상화 금지, 답 끝에 "생략한 것/위험" 한두 줄.
- 일일 뉴스·영어 Journal은 Claude 클라우드의 **예약 작업**으로 돌았고 저장소 밖에 있습니다(`news/GUIDE.md`에 쓰는 법). 2026-12-09 기준: 영어 Today's Reading(By Genre·By Level)만 매일 켜 두고,
  한중일 데일리 뉴스와 영어 Journal(논문 요약)은 멈춘 상태입니다. 마지막 `news:` 커밋은 2026-12-16 — 지금 상태는 확인이 필요합니다.

## 모든 변경에 적용되는 원칙
- **모든 동물(품종 전부)·한중일영 전부에 똑같이 적용.** 무엇을 바꿔 달라고 해도 한국어·일본어·중국어·영어 전체와 모든 펫에 같은지 확인하고, 한중일영 화면 테마도 서로 통일돼 있는지 확인.
  (예외: 영어 읽기 첫 화면의 By Level·By Genre·By Exam 상자는 한중일 모양에 맞추지 않음)
- 새 기능에 낱말을 넣을 때는 새로 그리지 말고 앱에 이미 있는 어휘 그림을 먼저 찾아 쓰기.
- 새 기능을 만들면 시뮬레이션(자동 플레이)을 **8번** 돌려 이상한 점을 고친 뒤 내놓기.
- 코인: 모든 게임에서 정답 1코인, 틀리면 0(토익도 같음). 오목은 이기면 50, 지면 10. 오늘의 포토카드는 그날 접속한 모두에게 하루 1장.
- 영어 토익 문제는 맞혀도 해설을 보여 줌(퀴즈는 맞으면 "Correct!"만이라는 일반 규칙의 예외).
- 꾸미기 테마 이름은 모든 화면에서 통일: 베이직·오크·통나무집·머쉬룸·정글 헤이븐. 순위 화면 이름은 "랭킹"(Ranking), 경험치는 "XP".
- 옷(Outfits) 기능은 지금 모든 펫에서 숨겨 둠(옷이 몸에서 떨어져 보이는 문제). 산 옷 기록은 유지.

## 그림 관문과 새 동작 규칙 — 2026-12-25 사용자 승인
- **배포 전에 `python3 source/test/art_gate/gate.py`가 통과해야 합니다.** 게임에 나오는 모든 펫 그림 칸(44마리)을 평소 그림과 대조해서,
  알려진 목록(`baseline.json`)보다 색·크기가 나빠졌거나 새로 어긋난 칸, 게임에서 기록한 적 없는 새 펫 그림이 있으면 실패합니다.
  GitHub Pages 배포(`.github/workflows/pages.yml`)도 이 검사를 먼저 돌리고, 실패하면 공개하지 않습니다. 쓰는 법은 `source/test/art_gate/README.md`.
- 관문이 실패하면 기준선을 올려서 통과시키지 말고, 그림을 다시 그리게 하거나(Dot) 원인을 고칩니다. `--accept-worse`는 사용자가 그 칸을 보고 괜찮다고 했을 때만.
- **새 동작은 먼저 평소 그림(홈 스프라이트)을 움직여서 만들 수 있는지 봅니다.** 샤워·장난감처럼 평소 그림을 그대로 쓰는 동작은 색·크기가 어긋날 수 없습니다.
- 표정만 바뀌는 칸(눈 깜빡임·웃기·입 벌리기)은 몸 전체를 새로 그리지 말고 **평소 그림을 복사해 바뀌는 부분만 고친 그림**으로 만듭니다.
  `assets/room-motion/muzzles/`가 이 방식이고, 22마리 모두 입 주변 말고는 평소 그림과 픽셀 단위로 같습니다.
- 자세가 달라서 꼭 새로 그려야 하면: 그림을 넣은 뒤 `record.py`로 그 동물을 기록하고 `gate.py --map`으로 관문 목록에 올립니다.
- 코드로 펫 크기·위치를 바꿨을 때도(예: `feed-native.json`) 그 동물을 다시 기록해야 관문이 새 크기를 압니다.
- 카피바라·판다·레서판다·흰 푸들은 그림 칸 안에 작게 그려져 있어 화면마다 코드에서 따로 키움. 기준(몸 높이 = 다른 18품종의 가운데 값, 너비는 최대까지)과 재는 도구는 `source/test/art_gate/sizes/README.md`. 상자째 키우면(scale) 틀에 잘리거나 움직임이 달라지므로, 교실·비행은 상자 안에서 그림만 키움.

## 그림(일러스트) 만들기 — 2026-12-21 사용자 규칙
- 게임 일러스트를 코드나 SVG로 직접 그리지 않기. 사용자 컴퓨터의 ComfyUI(comfy-local MCP)로 생성.
- 유료 API·클라우드 이미지 생성 금지, 로컬 GPU만. 새 모델 다운로드가 필요하면 받기 전에 먼저 알리기.
- 원본을 덮어쓰지 말고 별도 파일로 저장해 원본과 나란히 비교. 2등신 비율·캐릭터 정체성 유지, 늘이거나 찌그러뜨리지 않기.
- 사용자 승인 전에는 게임의 기존 그림·코드를 바꾸지 않기.
- 그림체 기준: 말티즈 `pets/maltese.webp` 첫 칸(512×512, 보통 표정). 선 거의 없는 파스텔, 구름 같은 흰 털에 옅은 회청색 그림자, 흰 반사점 하나인 큰 까만 눈, 작은 갈색 코, 분홍 혀, 3/4 측면.
  가장 어긋나는 그림: `omok/game/assets/pets/maltese.webp`, `yut/game/assets/pets/maltese.webp`(베이지 털·점 눈).

## 화면(UI) 스타일 — 사용자가 계속 지우라고 한 것들, 새 화면에도 넣지 않기
- 설명·안내 문장 금지(예: "Choose A, B, or C. Swipe up…", "Tap the first unit, then the last one…", "Time counts while…", "Available when…", "What do you want to study?", "Choose a Unit" 같은 제목, 긴 산책 설명). 아이콘·숫자·핵심 단어만.
- 겹치는 표기 빼기: 언어 이름 아래 원어 표기, 숫자 아래 라벨, "Trying on" 같은 꼬리표. 버튼 문구는 짧게("Buy & revive"→"Revive").
- 쓸모없는 아이콘·클릭 요소 빼기(누를 필요 없는 코인 표시는 클릭 안 되게). 카드 전체를 누르면 이동.
- 테두리 최소화(테두리 안 테두리 금지). 버튼은 테두리 없이도 눌러지게 보이고, 눌리면 글씨·아이콘이 애니메이션으로 반응. 화면이 '해야 할 과제'처럼 느껴지지 않고 눈이 편하게.
- 예시 그림은 여러 장 대신 대표 1장. 같은 주제의 여러 장면은 한 페이지로 합치기.
- 퀴즈: 맞으면 "Correct!"만, 틀렸을 때만 설명(오답 노트). 답하면 1초 뒤 자동으로 다음.
- 퀘스트·과제는 학습 범위(1-1, 1-2 같은 단원)를 정하지 말고 게임 종류로만.
- 같은 종류의 상품·카드는 같은 모양(네모 카드)으로, 목록은 가격순.
- 글씨를 지우라고 하면 영어·한국어 양쪽에서 같이 지우고, 지운 자리 여백도 같이 없애기.
- 다른 동물 전용이라 회색으로 나오는 인벤토리 아이템("Dog only")은 그 동물이 아닐 때 목록에서 빼기. 복습일·"Review 14" 같은 복습 표시도 빼기.

## 열려 있는 문제 (2026-12-17 사용자 메모)
- 성인 햄스터 욕실(샤워): 욕조에서 헤엄칠 때 눈·머리가 비정상적으로 커 보이고 샤워할 때 해상도가 많이 나빠짐. 샤워 전 과정(욕조에서 놀기·나오기)의 크기를 거대하게 하지 말고 홈 화면 크기 정도로.
- 햄스터가 밥 먹을 때 머리가 꼭두각시처럼 삐걱거림 → 머리 위아래 움직임을 조금 줄이기(골든햄스터만 그런지 정글리안도 그런지는 모름).

## 가구 그림 추가 (2026-12-25)
- 낱장 원본은 저장소에 없습니다. 새 그림만 `FURN_SRC=<낱장 폴더> python3 source/build/make_atlas.py refs.json --add`로 새 시트에 덧붙이고(기존 시트는 그대로) `sprites/`에 복사, 크기는 `FURN3_IMG`(`furn_styles.js`)에 넣습니다. `furn_atlas.js`·`furn_styles.js`·`home_items.js`는 두 `index.html`에도 같은 글자로 들어 있습니다.
- 러그·램프는 동물 무늬가 없어서 강아지 그림을 모든 동물이 같이 씁니다(`FURN_LINES`의 `art: 'dog'`). 램프 불빛 자리(`LAMP_LIGHT`)는 그림 경로로 찾으므로 그대로 따라옵니다. 토끼의 옛 Small Floor Mat(`rab.mat`)은 러그와 같은 자리를 쓰고, 러그를 놓으면 보관함으로 갑니다.
- 확인: `source/test/release_qa/furn_sets.py`(4동물×12스타일 배치, `--shop` 실제 상점, `--sim N` 무작위 쇼핑, `--feed` 세트를 놓은 방에서 밥·물), `furn_use.py`(햄스터 모래 목욕·침대).
- 햄스터 급수기는 가구 그림만으로는 안 됩니다. `assets/hamster-care/bottles/`의 전용 그림(빈 물통 + 긴 빨대)과 `geometry.js`의 기준값(물통·꼭지·뚜껑)이 있어야 물 채우기·마시기가 됩니다. 새 급수기 넣는 순서: 그림을 `assets/hamster-care/bottles/sb-<스타일>-bottle.webp`와 `source/packs/hamster_care/` 사본에 넣기 → `python3 source/packs/hamster_care/bottle_rig.py <그림>`이 잰 값을 두 `geometry.js`에 넣기 → `bowl2_meta.js`(BOWL2·BOWL2_OF)·`furn_styles.js`(FURN3_IMG `hamster/bottle-<스타일>`)·`sw.js` 목록에 추가 → `source/test/release_qa/ham_bottle.py`로 확인. 모래통은 `.1`~`.4`만 별 등급 모양이고 스타일 모래통은 Basic 모양으로 그립니다(`pet.js` playSandBath).
