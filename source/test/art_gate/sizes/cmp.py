"""고치기 전 기록과 지금 기록을 펫마다 대조: 같은 그림 칸이 화면에 그려진 배율(가장 클 때)의 비. usage: cmp.py BEFORE_DIR AFTER_DIR scene[,scene]"""
import os as _os;_H=_os.path.dirname(_os.path.abspath(__file__));_S=_os.path.join(_H,'..','screens');_G=_os.path.join(_H,'..','')
import sys,json,glob,os,collections
G=_G;sys.path.insert(0,G);import gate
B,A,SC=sys.argv[1],sys.argv[2],sys.argv[3].split(',')
def scene(a): return 'grad' if a.startswith('grad') else a.split('-')[0]
def load(d):
    out=collections.defaultdict(dict);logs={}
    for f in sorted(glob.glob(d+'/*.json')):
        j=json.load(open(f));logs[j['pet']]=(j.get('log'),j.get('errs'))
        for key,v in j['m'].items():
            a,s,c,t=key.split('|')
            if scene(a) not in SC or not gate.PET.match(s) or t.startswith(('pet-spr','pet-clip','pet-head','pet-mini','hud')): continue
            k=max((q[0] for q in v['ks'] if q[0]>0),default=0);kk=f'{scene(a)}|{s}|{c}';out[j['pet']][kk]=max(out[j['pet']].get(kk,0),k)
    return out,logs
b,_=load(B);a,logs=load(A);same=[];diff=[];only=[]
for pet in sorted(set(a)|set(b)):
    if pet not in a or pet not in b: only.append((pet,pet in b,pet in a));continue
    common=[k for k in a[pet] if k in b[pet] and b[pet][k]>0]
    if not common: diff.append((pet,'no common cell',len(b[pet]),len(a[pet]),sorted({k.split('|')[1] for k in a[pet]})[:3]));continue
    r=[a[pet][k]/b[pet][k] for k in common]
    (same if min(r)>.985 and max(r)<1.015 else diff).append((pet,round(min(r),3),round(max(r),3),len(common)))
print(f'{B} -> {A} [{",".join(SC)}] pets {len(set(a)|set(b))} | 같은 크기(±1.5%) {len(same)} | 달라진 펫 {len(diff)} | 한쪽에만 {only}')
for d in diff: print('   ',d)
bad=[(p,str(l)[:160],e[:2]) for p,(l,e) in logs.items() if e or 'FAIL' in str(l) or 'CRASH' in str(l)];print('  실패·오류:',bad[:6] if bad else '없음')
