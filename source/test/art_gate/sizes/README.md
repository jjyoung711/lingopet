# 몸 크기 재기 (네 품종 맞춤 확인용)

카피바라·판다·레서판다·흰 푸들은 그림 칸 안에 작게, 발밑 빈칸을 넓게 그려져 있어서 코드에서 따로 키웁니다
(`cheer.js` small·FILL, `beat.js` small, `farm.js` big, `grad.js` GC_BIG·GF_BIG, `hangul_journey.js`).
기준: **몸 높이를 다른 18품종의 가운데 값에, 너비는 다른 품종 최대까지만.** 그림이 바뀌면 아래로 다시 잽니다 (LP_TEST_CHROMIUM, 서버는 관문과 같음).

```
python3 posesize.py 8784 poses.json british@young ...         # 응원 칸: 몸이 칸에서 차지하는 높이·너비·발밑 빈칸
POSES=poses.json python3 streak.py 8784 /tmp/st british@young ...   # 스트릭 알림·한글 우박: 몸 높이, 그림자와 발 사이
python3 gradsize.py 8784 grad.json [찍을 품종 ...]              # 교실(책상 뒤 높이·머리 잘림)·비행(걷기·오르기·창문) 22품종
python3 wave.py 8784 /tmp/wave                                  # 기내 창문: 손 흔드는 칸으로 실제로 바뀌는지 22품종, 그 순간 촬영·크기·잘림
python3 bodyh.py /tmp/farm farm /idle/                         # screens/farm.py 기록에서 서 있는 몸 높이·너비 (cheer·dj도 같은 식)
python3 cmp.py /tmp/before /tmp/after farm                     # 두 기록을 펫마다 대조 (안 건드린 펫은 그대로여야 함)
```

## 폰·사파리 계열 엔진에서 보기 (도우미 쪽)
`mk.py OUT/t.html`이 만드는 쪽은 위 줄에서 동물·시기를 고르고 화면 이름을 누르면 틀 안의 앱(수정 없음)에서 그 화면을 엽니다.
앱은 틀 안에 있으면 서버 연결·진단 전송을 스스로 끕니다. **이 쪽은 미리보기 가지에만 두고 main에는 넣지 않습니다.**
`t_test.py`(크롬)와 `wk_t.py`(WebKitGTK)가 같은 질문(`tprobe.py`)으로 여덟 화면의 크기를 재서 엔진끼리 비교합니다.
