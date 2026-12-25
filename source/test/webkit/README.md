# 사파리 계열 엔진(WebKit)으로 돌려 보기

Playwright의 WebKit은 내려받는 주소가 막혀 있을 수 있어서, 우분투 패키지의 WebKitGTK를 씁니다(사파리와 같은 엔진 계열이지만 아이폰 사파리 그 자체는 아닙니다).

```
apt-get install -y --no-install-recommends webkit2gtk-driver xvfb && pip install selenium
Xvfb :99 -screen 0 1280x1024x24 &
python3 source/test/webkit/serve.py 8793 &          # 저장소를 그대로 내보내고 index.html 앞에 시험 준비 스크립트만 넣음
python3 source/test/webkit/smoke.py 8793 /tmp/wk maltese@young korshort@baby ...   # 입양 → 방 → 밥 먹기 → 농장, 화면 저장, 오류 수집
```
