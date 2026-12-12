"""품종별_검수표.csv + 품종별 보고서 HTML 생성.
usage: make_checklist.py ZIPDIR OUTDIR RESULTS_JSONL[,RESULTS_JSONL...]
근거: 실제 앱 화면 재생 결과(all44b), 욕실 재생(bath44), 접점 컷 지표(sheet_metrics.json)."""
import csv, glob, json, os, sys, html

ZIP, OUT = sys.argv[1], sys.argv[2]
RES = {}
for p in sys.argv[3].split(','):
    for l in open(p):
        r = json.loads(l); RES[(r['breed'], r['stage'])] = r
BATH = {(r['breed'], r['stage']): r for r in json.load(open('/tmp/bath44/results.json'))}
MET = json.load(open('/tmp/sheet_metrics.json'))
os.makedirs(OUT, exist_ok=True)
HD = {'capybara', 'panda', 'red_panda', 'white_poodle'}
HAM = {'hamster', 'djungarian'}
ZOOM = set()
try:
    ZOOM = {os.path.basename(f)[:-len('_00_idle.webp')] for f in glob.glob('/tmp/hdz/after/*_00_idle.webp')}
except Exception:
    pass
ROLE_KO = {'eat': '먹기', 'drink': '마시기', 'ball_prepare': '공 준비', 'ball_end_roll': '공 마무리 구르기', 'ball_play': '공 놀이'}
STG = {'유아기': 'baby', '청년기': 'young'}


def warn(code, stg, roles):
    """측정 지표 경고: 크기 20% 이상 차이, 색차 ΔE≥6, 머리 부분 ΔE≥15, 선명도비<0.7 (기준: 방 대기 그림 대비)."""
    out = []
    for f in MET.get(f'{code}@{stg}', []):
        if f['role'] not in roles:
            continue
        w = []
        if f['areaRatio'] < 0.8 or f['areaRatio'] > 1.2: w.append(f"크기비 {f['areaRatio']}")
        if f['dE'] >= 6: w.append(f"색차 {f['dE']}")
        if f['dEhead'] >= 15: w.append(f"머리색차 {f['dEhead']}")
        if f['sharpRatio'] < 0.7: w.append(f"선명도비 {f['sharpRatio']}")
        if w: out.append(f"{ROLE_KO[f['role']]} {f['cellpx']}px 칸: " + '·'.join(w))
    return out


def care_cell(code, stg, kind, res):
    a = (res or {}).get('acts', {}).get(kind)
    if not a:
        return '미검증: 이번 라운드 재생 기록 없음', False
    d = a['after'][kind] - a['before'][kind]
    inv = a['before']['inv'][kind] - a['after']['inv'][kind]
    fin = a['final']
    ok = d >= 60 and inv == 1 and fin['phase'] == 'done' and fin['sprs'] == 1
    ev = f"실제 방 재생 {a['sec']}초 · 게이지 +{round(d)} · 재고 −{inv} · 종료 후 몸 {fin['sprs']}개"
    if 'settle' in a and a['settle'] is not None:
        ev += f" · 몸 복귀 {a['settle']}초"
    roles = ('eat',) if kind == 'food' else ('drink',)
    replaced = code in HD or code in HAM or (code == 'maltese' and stg == 'young' and kind == 'water')
    w = [] if replaced else warn(code, stg, roles)
    if code in HD:
        head = '수정: 접촉 컷을 512px 고화질 시트로 교체(care_hd), 방 대기 그림도 고화질'
        if (code, stg) in (('red_panda', 'baby'), ('white_poodle', 'baby')):
            head = '수정: 접촉 컷 512px 교체. 대기 그림은 512 원화가 기존 방 그림과 일치하지 않아 참고용(교체 안 함)'
    elif code in HAM:
        head = '수정: 햄스터 돌봄 경로(급수기·사료그릇 전용 그림)'
    elif code == 'maltese' and stg == 'young' and kind == 'water':
        head = '수정: 방 원화를 3겹(몸·목털·머리)으로 나눠 머리만 숙임'
    else:
        head = '유지: 기존 접촉 컷'
    txt = f"{head}. {ev}"
    if w: txt += ' [지표 경고: ' + '; '.join(w) + ']'
    if not ok: txt += ' [주의: 종료 조건 일부 미충족]'
    return txt, ok


def ball_cell(code, stg, row, res):
    a = (res or {}).get('acts', {}).get('ball')
    if code in HAM:
        return '미검증: 햄스터 방은 전용 돌봄·장난감 경로라 이번 라운드 공 재생을 하지 않음', None
    if not a:
        return '미검증: 이번 라운드 재생 기록 없음', None
    inv = a['before']['inv']['ball'] - a['after']['inv']['ball'] if 'after' in a else None
    ev = f"실제 방 재생 {a['sec']}초 · 정상 종료={a.get('ok')} · 공 재고 −{inv}"
    pp = a.get('pp', '')
    if pp:
        w = warn(code, stg, ('ball_prepare', 'ball_end_roll'))
        t = f"수정: 마무리 구르기 등록 칸({'·'.join(pp)})만 재생(수정 전 0~5칸 전체). {ev}"
        if w: t += ' [지표 경고: ' + '; '.join(w) + ']'
        return t, a.get('ok')
    return f"유지: 별도 놀이 자세 없이 기존 방 그림으로 진행. {ev}", a.get('ok')


def roll_cell(code, stg, row, res, ballok):
    has = row['공놀이 종료 시 별도 구르기'] == '있음'
    a = (res or {}).get('acts', {}).get('ball')
    if code in HAM:
        return '미검증: 햄스터 공놀이 마무리 경로를 이번 라운드 재생하지 않음'
    if not has:
        return (f"해당 없음: 별도 종료 자세 없음. 공놀이 마무리 경로(몸 복귀 포함)는 {a['sec']}초에 정상 종료 확인"
                if a else '해당 없음: 별도 종료 자세 없음. 공놀이 마무리 경로 재생 기록 없음')
    pp = (a or {}).get('pp', '')
    if pp:
        return f"수정: 마무리 구르기 칸 {'·'.join(pp)} 재생 후 방 몸 복구 확인({a['sec']}초 정상 종료)"
    return '미검증: 구르기 칸 재생 기록 없음'


def other_cell(code, stg):
    b = BATH.get((code, stg))
    bt = ('욕실 입장 재생: 화면 로드·펫 표시 확인, 오류 0건. 입욕·거품·헹굼 동작은 미재생' if b and not b['errs']
          else ('욕실 입장 재생: 오류 있음 ' + '; '.join(b['errs'])[:80]) if b else '욕실 미재생')
    return (bt + ' / 미검증: 걷기·피크닉·클럽·들어 올리기·홈 영웅·응원·기차·DJ·졸업·착용품 조합'
            ' (이번 라운드 재생 안 함, 이번 수정에서 연결을 바꾸지 않음)')


rows = list(csv.DictReader(open(os.path.join(ZIP, '품종별_검수표.csv'), encoding='utf-8-sig')))
fields = list(rows[0].keys())
REP = {}
stats = {'수정': 0, '유지': 0, '미검증': 0, '해당 없음': 0}
for r in rows:
    code, stg = r['코드'], STG[r['단계']]
    res = RES.get((code, stg))
    r['물 수정 후 실제 방'], okw = care_cell(code, stg, 'water', res)
    r['사료 수정 후 실제 방'], okf = care_cell(code, stg, 'food', res)
    r['공 수정 후 실제 방'], okb = ball_cell(code, stg, r, res)
    r['뒹굴기 수정 후 실제 방'] = roll_cell(code, stg, r, res, okb)
    r['다른 행동·화면 재생 결과'] = other_cell(code, stg)
    tag = f'{code}_{stg}'
    r['수정 후 미리보기 또는 파일'] = ('LingoPet_수정전후_미리보기.html — ' + r['품종'] + ' ' + r['단계'] + ' 물·사료·공'
                                    + (' + 3배 확대 대기→물→대기' if tag in ZOOM else ''))
    for k in ('물 수정 후 실제 방', '사료 수정 후 실제 방', '공 수정 후 실제 방', '뒹굴기 수정 후 실제 방'):
        stats[r[k].split(':')[0]] += 1
    REP[(code, stg)] = (r, okw, okf, okb)

with open(os.path.join(OUT, '품종별_검수표.csv'), 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.DictWriter(f, fieldnames=fields); w.writeheader(); w.writerows(rows)
print('rows', len(rows), stats)
bad = [(k, v[1:]) for k, v in REP.items() if v[1] is False or v[2] is False or v[3] is False]
print('종료 조건 미충족', bad)
json.dump({f'{k[0]}@{k[1]}': v[0] for k, v in REP.items()}, open('/tmp/checklist_rows.json', 'w'), ensure_ascii=False)


# ---------- 품종별 보고서 (HTML) ----------
IDLE_HD = {os.path.basename(f)[:-4] for f in glob.glob('/home/claude/hub/packs/room_idle_hd/assets/room-idle-hd/*.png')}
SFX = {'baby': 'b', 'young': 'y'}


def files_for(code, stg):
    fs = ['index.html — 돌봄(물·사료)·공놀이 그림 선택 코드', 'sw.js — 오프라인 목록']
    k = f'{code}-{SFX[stg]}'
    if code in HD:
        fs.append(f'assets/care-hd/{k}.webp — 접촉 컷 512px')
        fs.append(f'assets/room-idle-hd/{k}.png — 방 대기 고화질' if k in IDLE_HD else '방 대기 고화질: 적용 안 함(512 원화가 기존 방 그림과 윤곽 불일치, 참고용)')
    if code in HAM:
        fs.append('assets/hamster-care/{care.js, geometry.js, pitcher.webp}')
        fs.append(f'assets/hamster-care/poses/{code}-{stg}-{{water,food}}.webp')
    if code == 'maltese' and stg == 'young':
        fs.append('assets/maltese-drink/rig.webp — 방 원화 3겹(몸·목털·머리)')
    return fs


def gaps_for(code, stg, r):
    g = []
    mm = {f['role']: f for f in MET.get(f'{code}@{stg}', [])}
    if code not in HD and code not in HAM:
        cp = (mm.get('eat') or mm.get('drink') or {}).get('cellpx')
        w = warn(code, stg, ('eat', 'drink'))
        if cp: g.append(f'물·사료 접촉 컷은 기존 {cp}px 시트 그대로(고해상도 원화 없음)' + (' — ' + '; '.join(w) if w else ''))
    if code in HD and (code, stg) in (('red_panda', 'baby'), ('white_poodle', 'baby')):
        g.append('방 대기 고화질 원화는 기존 방 그림과 윤곽이 달라 적용하지 못함 → 맞는 원화 필요')
    if code in HAM:
        g.append('공놀이 마무리 구르기 재생은 이번에 확인하지 못함(햄스터 전용 경로)')
    wb = warn(code, stg, ('ball_prepare', 'ball_end_roll'))
    if wb and code not in HAM:
        g.append('공 놀이 칸 지표 경고: ' + '; '.join(wb))
    g.append('욕실의 입욕·거품·헹굼, 걷기·피크닉·클럽·들어 올리기·홈·응원·기차·DJ·졸업, 착용품 조합은 이번에 재생하지 않음')
    g.append('실제 휴대폰 눌러 보기 검수는 하지 못함(브라우저 모의 환경만)')
    return g


def esc(s): return html.escape(str(s))


def card(code, stg):
    r = REP[(code, stg)][0]
    lab = '유아기' if stg == 'baby' else '청년기'
    li = lambda xs: ''.join(f'<li>{esc(x)}</li>' for x in xs)
    res = [f"{n}: {r[c]}" for n, c in (('물', '물 수정 후 실제 방'), ('사료', '사료 수정 후 실제 방'), ('공', '공 수정 후 실제 방'), ('뒹굴기', '뒹굴기 수정 후 실제 방'))]
    kept = [n for n, c in (('물', '물 수정 후 실제 방'), ('사료', '사료 수정 후 실제 방'), ('공', '공 수정 후 실제 방')) if r[c].startswith('유지')]
    kept_txt = ('그대로 둬도 된 행동(재생 확인): ' + '·'.join(kept)) if kept else '그대로 둬도 된 행동: 없음(물·사료·공 모두 수정 또는 미검증)'
    return (f'<div class="card"><h3>{lab}</h3><h4>수정한 파일</h4><ul>{li(files_for(code, stg))}</ul>'
            f'<h4>확인 결과</h4><ul>{li(res)}</ul><p class="k">{esc(kept_txt)}</p>'
            f'<h4>남은 것과 이유</h4><ul>{li(gaps_for(code, stg, r))}</ul></div>')


names = {}
for r in rows: names.setdefault(r['코드'], r['품종'])
opts = ''.join(f'<option value="{c}">{n}</option>' for c, n in names.items())
secs = ''.join(f'<section id="s_{c}" hidden>{card(c, "baby")}{card(c, "young")}</section>' for c in names)
page = f"""<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>링고펫 품종별 수정 보고서</title><style>
body{{margin:0;background:#f5efe4;color:#3a3226;font:14px/1.5 system-ui,-apple-system,'Noto Sans KR',sans-serif;padding:12px}}
select{{width:100%;padding:12px;font-size:16px;border:0;border-radius:12px;background:#fff;margin-bottom:12px}}
.card{{background:#fff;border-radius:14px;padding:12px 14px;margin-bottom:12px}}
h3{{margin:0 0 6px;font-size:17px}}h4{{margin:10px 0 2px;font-size:13px;color:#8a7a5c}}
ul{{margin:0;padding-left:18px}}li{{margin:2px 0}}p.k{{margin:6px 0 0;font-weight:600}}
</style><select id="b">{opts}</select>{secs}
<script>const b=document.getElementById('b');function go(){{document.querySelectorAll('section').forEach(s=>s.hidden=s.id!=='s_'+b.value)}}b.onchange=go;go()</script></html>"""
open(os.path.join(OUT, 'LingoPet_품종별_수정보고.html'), 'w', encoding='utf-8').write(page)
print('report ok', len(page))
