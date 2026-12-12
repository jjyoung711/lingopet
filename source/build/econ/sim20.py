"""링고펫 코인 경제 — 하루 20분(아침 10분 + 밤 10분) 학생, 몬테카를로 3,000명 × 7일.
보상 규칙은 지금 코드 그대로:
  · 단어 게임 정답 +2 (첫 시도 · 시간 막대 앞 절반) / +1 (뒤 절반 또는 한 번 틀린 뒤) / 0
  · 리딩 문장 전부 듣기 +30 · 박자 게임 완료 +10 · 방문 보너스 +30 (0·9·12·18·21시, 30분 창)
  · 산책 똥 +20 (봉투 −10) · 친구 펫 쓰다듬기 +1 (하루 3번까지) · 7일 연속 +100
  · 돌봄 비용: 밥 2 · 물 1 · 샴푸 1 (게이지 시간당 8.75 감소 → 하루 두 번 채움)
가입 선물(20)·선생님 코드(400)·한글 강의 첫 보너스·윷놀이 온라인 승리(+100)는 매주 들어오는 돈이 아니라서 뺌.
보정: 실제 저장 기록(앱 사용 30~40분에 하루 250~300코인, 사용 1분당 정답 약 3~4개)."""
import random, statistics as st, json, sys

USERS, DAYS = 3000, 7

def user(rng):
    return dict(
        r=min(7.5, max(3.0, rng.gauss(5.0, 0.9))),       # 공부 1분당 정답 수 (문제 + 판 넘김 포함)
        f=rng.uniform(0.70, 0.92),                       # 첫 시도 정답 비율
        s=rng.uniform(0.70, 0.92),                       # 첫 시도 정답 중 막대 앞 절반에 맞힌 비율 (+2)
        pv=rng.uniform(0.15, 0.50),                      # 한 번 들어올 때 방문 보너스 시간대일 확률
        pr=rng.uniform(0.15, 0.55),                      # 하루에 리딩 한 편 끝까지 들을 확률
        pw=rng.uniform(0.5, 0.95),                       # 하루에 산책할 확률
    )

def day(rng, u, minutes=20, sessions=2):
    over = sum(rng.uniform(1.5, 3.0) for _ in range(sessions))          # 돌보기·방 꾸미기·상점
    walk = rng.random() < u['pw']
    if walk: over += rng.uniform(1.5, 2.5)
    study = max(0.0, minutes - over)
    gross = 0.0
    if rng.random() < u['pr'] and study > 4:                             # 리딩 한 편 (약 3.5분)
        study -= 3.5; gross += 30
    per_right = u['f'] * (2 * u['s'] + 1 * (1 - u['s'])) + (1 - u['f']) * 0.8
    rights = study * u['r'] * rng.uniform(0.85, 1.15)
    gross += rights * per_right
    if rng.random() < 0.3: gross += 10                                   # 박자 게임 완료
    gross += 30 * sum(rng.random() < u['pv'] for _ in range(sessions))   # 방문 보너스
    poo = rng.choice([1, 2, 2, 3]) if walk else 0
    gross += 20 * poo
    gross += rng.choice([0, 0, 1, 2, 3])                                 # 친구 펫 쓰다듬기
    cost = 10 * poo + rng.uniform(12, 22)                                # 똥봉투 + 밥·물·샴푸
    return gross, gross - cost, rights

def weekly(minutes=20, users=USERS, seed=7):
    out = []
    for k in range(users):
        rng = random.Random(seed * 100003 + k); u = user(rng)
        days = [day(rng, u, minutes) for _ in range(DAYS)]
        nets = [n for _, n, _ in days]; nets[-1] += 100                  # 7일째 연속 학습 +100
        out.append(dict(gross=sum(g for g, _, _ in days) + 100, net=sum(nets), daily=nets, rpm=sum(r for *_, r in days) / (DAYS * minutes)))
    return out

def q(xs, p): xs = sorted(xs); return xs[min(len(xs) - 1, int(len(xs) * p))]

def finish_day(prices, daily):
    """가장 싼 것부터, 살 수 있을 때마다 삼 → 세트를 다 모은 날 (없으면 None)"""
    left, bal = sorted(prices), 0.0
    for d, n in enumerate(daily):
        bal += n
        while left and bal >= left[0]: bal -= left.pop(0)
        if not left: return d + 1
    return None

if __name__ == '__main__':
    for m in (20, 35):
        W = weekly(m)
        gpm = st.median(w['gross'] for w in W) / (7 * m)
        print(f'{m}분/일: 주간 총수입 중앙값 {st.median(w["gross"] for w in W):.0f}, 순수입 {st.median(w["net"] for w in W):.0f} '
              f'(10%~90%: {q([w["net"] for w in W], .1):.0f}~{q([w["net"] for w in W], .9):.0f}), 하루 {st.median(w["net"] for w in W)/7:.0f}, '
              f'사용 1분당 {gpm:.1f}코인 · 정답 {st.median(w["rpm"] for w in W):.1f}개')
    if len(sys.argv) > 1:
        sets = json.load(open(sys.argv[1]))
        W = weekly(20)
        for name, prices in sets.items():
            ds = [finish_day(prices, w['daily'] + [w['daily'][-1] - 100] * 7) for w in W]
            done7 = sum(1 for d in ds if d and d <= 7) / len(ds)
            ok = sorted(d or 99 for d in ds)
            print(f'  {name}: 합계 {sum(prices)} → 다 모으는 날 중앙값 {st.median(ok):.0f}일 (10%~90%: {q(ok, .1)}~{q(ok, .9)}일), 7일 안에 {done7:.0%}')
