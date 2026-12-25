# 그림 관문 (art gate)

게임에 나오는 모든 펫 그림 칸을 그 동물의 평소 그림과 대조합니다. 사람이 접속해서 찾기 전에 기계가 먼저 찾게 하려는 것입니다.

```
python3 source/test/art_gate/gate.py        # 검사. 실패하면 종료 코드 1 (브라우저 불필요, 2~3분)
python3 source/test/art_gate/gate_test.py   # 통과·실패 규칙 자체의 작은 테스트
```

## 무엇을 보나
- **색**: 평소 그림의 주된 털 색마다 그 칸에서 가장 가까운 색까지의 차이. 제자리에서 그림이 바뀌는 방·욕실·모래 목욕은 1.2부터, 다른 화면(산책·피크닉·클럽·농장 등)은 2.5부터 어긋난 것으로 봅니다.
- **크기**: 방·욕실·모래 목욕에서 화면에 그려지는 몸 크기가 평소의 80~122%(욕실 115%)를 벗어나는지.
- **없어진 그림**, **게임에서 기록한 적 없는 새 펫 그림**.

## 알려진 목록 (baseline.json)
아직 다시 그리지 못한 칸은 지금 값이 적혀 있습니다. 관문은 **그보다 나빠졌거나 새로 어긋난 칸**에서만 실패합니다.
그림을 고쳐서 좋아졌으면 `gate.py --update`로 목록을 줄입니다. 나빠진 칸이 있으면 `--update`가 거부합니다.
그림은 그대로인데 게임 기록이 넓어져서 처음 잡힌 칸은 `--accept-new`로 올립니다. 전보다 나빠진 칸은 사용자가 직접 보고 괜찮다고 했을 때만 `--accept-worse`를 붙입니다.

## 게임 기록 (map.json)
어느 화면에서 어느 파일의 어느 칸이 몇 배 크기로 그려지는지는 실제 게임을 돌려서 기록한 것입니다.
코드로 크기·위치를 바꿨거나 새 그림을 연결했으면 그 동물을 다시 기록합니다 (한 마리 약 5분).
칸의 크기는 그 칸이 가장 크게 그려진 때를 씁니다(침대처럼 일부러 줄여 그리는 자리가 있어서). 코드로 펫을 더 작게 만들었다면 map.json을 지우고 44마리를 다시 기록합니다.

```
python3 -m http.server 8784                 # 저장소 루트에서
LP_TEST_CHROMIUM=/usr/bin/google-chrome python3 source/test/art_gate/record.py 8784 /tmp/rec british@young british@baby ...
python3 source/test/art_gate/gate.py --map /tmp/rec     # 기록한 동물을 map.json에 더하고 --update까지 (새로 잡히거나 나빠진 칸이 있으면 거부)
```

## 농장·응원·졸업·여행·DJ (screens/)
record.py가 들르지 않는 화면은 `screens/`의 도구로 실제 게임에서 돌립니다 (LP_TEST_CHROMIUM, 서버는 위와 같음).

```
python3 source/test/art_gate/screens/farm.py  8784 /tmp/farm  british@young ...   # 서 있기, 갈기·물 주기 3등급, 씨, 수확 (한 마리 약 40초)
python3 source/test/art_gate/screens/cheer.py 8784 /tmp/cheer british@young ...   # 응원 자세 전부
python3 source/test/art_gate/screens/study.py 8784 /tmp/study british@young ...   # 한글 여정 기차 + 리듬 게임 DJ
python3 source/test/art_gate/screens/grad.py  8784 /tmp/grad                      # 22품종 교실 + 비행 (한 번에)
python3 source/test/art_gate/gate.py --map /tmp/farm ; python3 source/test/art_gate/gate.py --map /tmp/cheer
```
농장과 응원은 칸 단위로 관문 목록에 들어갑니다(도구·응원 수술 때문에 색은 한 방향으로 봄). 졸업·여행·DJ는 교복·기차 칸·선글라스가 몸을 가려서 파일 전체 색만 관문이 보고, 화면은 찍힌 사진을 사람이 봅니다.

## 한계
- 졸업·DJ·여행 화면과 클럽 룰렛 그림은 파일 전체의 색만 봅니다(크기는 안 봄). 농장·응원도 크기는 보지 않습니다.
- 오목·윷 게임 안의 펫 그림(`omok/`, `yut/`)은 아직 보지 않습니다.
- 색 측정은 털 색 덩어리 비교라서, 공갈젖꼭지처럼 평소 그림에만 있는 물건이 빠진 그림은 색이 같아도 1~2쯤 나올 수 있습니다. 그런 칸은 알려진 목록에 남습니다.
- 얼굴 비율·표정 같은 "그림체"는 재지 못합니다. 색과 크기만 봅니다.
