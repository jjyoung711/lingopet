# 307단계 Exam(노무사·토익) — 보관 (링고카드 배포 뒤에 다시)
- 사용자: "이건 나중에하고 링고펫 카드게임 먼저 끝내자" (2026-12-10)
- src/: 고친 ja.js(공부 첫 화면 다섯 번째 Exam) · en.js(By Exam 카드 뺌) · toeic.js(Exams = 노무사·토익) · toeic.css · ja.css · 새 nomusa.js(과목 여섯, 문제은행 nomusa/<과목>.json 받기만)
- build/build.py: rd('nomusa.js') 추가본 · exam_menu.py: 화면 시험 9/9 통과했던 것
- 다시 넣기: 이 파일들을 hub/src·hub/build·hub/test로 복사
- 막힌 것: q-net.or.kr·law.go.kr 접속(작업 공간 허용 목록). 대안: 기출 모음 사이트 원문 → 나중에 Q-Net 원본과 대조
- 토익 고득점: build/toeic_src/basic/ 로 옛 Part 5 옮김(번호 그대로), make_toeic.py가 p5h_*.txt(9칸, lv 2)를 받게 됨 — 아직 p5h 없음 → 출력 같음
