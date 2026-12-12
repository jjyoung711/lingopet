"""링고펫 코인 경제 시뮬레이션 — 하루 30분 쓰는 학생 (몬테카를로 2,000명).
코드의 보상 규칙(정답 +2/+1/0, 방문 보너스 30, 산책 똥 +20·봉투 −10, 읽기·쉐도잉 +10, 게임 완료 보너스 +10,
가입 선물 20, 선생님 코드 400)과 실제 사용자 기록(30~40분에 하루 240~300코인)으로 맞춘 모형."""
import random, statistics as st, json, sys
random.seed(7)
DAYS = 14

def day_income(rng, d):
    """하루 30분: 게임 15~18분, 읽기·기타 공부 4분, 돌보기·산책 8분"""
    game_min = rng.uniform(15, 18)
    q_per_min = max(3.5, rng.gauss(6.5, 1.0))           # 문제 풀이 + 판 넘김·결과 화면 포함
    first = rng.uniform(0.65, 0.88)                      # 첫 시도 정답 비율 (+2)
    second = (1 - first) * 0.7                           # 한 번 틀린 뒤 정답 (+1)
    games = game_min * q_per_min * (2 * first + 1 * second)
    bonus = rng.choice([0, 10, 10, 20]) + rng.choice([0, 10, 10])    # 게임 완료(박자·사천성)·읽기·쉐도잉 보너스
    if d < 3: bonus += rng.choice([0, 10, 20, 50])       # 처음 며칠: 한글·일본어 강의 구간 보너스 (한 번만)
    visit = 30 * sum(rng.random() < 0.28 for _ in range(5))   # 정각 30분 창 5개 중 들어온 만큼 (평균 하루 1.4번)
    poo = rng.choice([1, 2, 2, 3])                       # 산책에서 줍는 똥 (강아지)
    walk = poo * 20 - poo * 10
    care = rng.choice([6, 8, 10])                        # 밥 2·물 1·샴푸 1 × 하루 2~3번
    toys = rng.choice([0, 24, 30, 60])                   # 애정도용 장난감 (사는 날도, 안 사는 날도)
    gross = games + bonus + visit + poo * 20
    net = games + bonus + visit + walk - care - toys
    return gross, net

def run(prices_room, prices_acc, users=2000, code=True):
    days_room, days_acc, wk_gross, wk_net, d1 = [], [], [], [], []
    for u in range(users):
        rng = random.Random(u * 7919 + 1)
        bal = 20 + (400 if code else 0)
        room_left = list(prices_room); acc_left = list(prices_acc)
        got_room = got_acc = None; g7 = n7 = 0
        for d in range(60):
            g, n = day_income(rng, d)
            if d < 7: g7 += g; n7 += n
            if d == 0: d1.append(g)
            bal += n
            # 방 세트를 먼저 (싼 것부터), 다 모으면 액세서리
            room_left.sort()
            while room_left and bal >= room_left[0]: bal -= room_left.pop(0)
            if not room_left and got_room is None: got_room = d + 1
            if got_room:
                acc_left.sort()
                while acc_left and bal >= acc_left[0]: bal -= acc_left.pop(0)
                if not acc_left and got_acc is None: got_acc = d + 1
            if got_room and got_acc and d >= 6: break
        days_room.append(got_room or 61); days_acc.append(got_acc or 61); wk_gross.append(g7); wk_net.append(n7)
    q = lambda xs, p: sorted(xs)[int(len(xs) * p)]
    return {'day1': round(st.median(d1)), 'week_gross': round(st.median(wk_gross)), 'week_net': round(st.median(wk_net)),
            'room_days': (q(days_room, .1), st.median(days_room), q(days_room, .9)),
            'room+acc_days': (q(days_acc, .1), st.median(days_acc), q(days_acc, .9))}

if __name__ == '__main__':
    cfg = json.load(open(sys.argv[1]))
    for name in ('old', 'new'):
        c = cfg[name]
        print(name, 'room set', sum(c['room']), 'acc', sum(c['acc']))
        print('  with code ', run(c['room'], c['acc']))
        print('  no code   ', run(c['room'], c['acc'], code=False))

def table():
    """262단계 표: 등급별 방 한 세트(강아지 가구 6 + 벽지·바닥)를 다 모으는 날 (중앙값, 선생님 코드 있음/없음)"""
    old = {1: [20, 15, 10, 10, 10, 15], 2: [50, 40, 25, 25, 30, 35], 3: [90, 70, 45, 45, 50, 60], 4: [140, 110, 75, 70, 80, 95]}
    new = {1: [30, 20, 15, 15, 15, 20], 2: [100, 80, 50, 50, 60, 70], 3: [220, 180, 110, 110, 120, 150], 4: [420, 330, 220, 210, 240, 280]}
    deco_old, deco_new = {t: 200 for t in range(1, 5)}, {1: 150, 2: 250, 3: 350, 4: 450}
    acc_old = [15]*4 + [20]*2 + [30]*4 + [25]*3 + [20, 20, 40] + [15]*4
    acc_new = [p * 3 for p in acc_old]
    for t in range(1, 5):
        ro, rn = old[t] + [deco_old[t]] * 2, new[t] + [deco_new[t]] * 2
        a, b = run(ro, acc_old, 800), run(rn, acc_new, 800)
        a2, b2 = run(ro, acc_old, 800, code=False), run(rn, acc_new, 800, code=False)
        print(f'tier {t}: old {sum(ro)} → {a["room_days"][1]}일 (코드 없음 {a2["room_days"][1]}일) | new {sum(rn)} → {b["room_days"][1]}일 (코드 없음 {b2["room_days"][1]}일)')
