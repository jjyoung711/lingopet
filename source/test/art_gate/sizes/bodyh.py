"""기록에서 화면에 나온 몸 높이·너비(px)를 펫마다 뽑아 네 품종과 나머지 18품종을 비교. usage: bodyh.py DIR actprefix [srcfilter]"""
import os as _os;_H=_os.path.dirname(_os.path.abspath(__file__));_S=_os.path.join(_H,'..','screens');_G=_os.path.join(_H,'..','')
import sys,json,glob,numpy as np,statistics as st
G=_G;sys.path.insert(0,G);import gate
D,ACT=sys.argv[1:3];FIL=sys.argv[3] if len(sys.argv)>3 else '';FOUR={'capybara','panda','red_panda','white_poodle'}
def bb(s,c):
    a=np.asarray(gate.crop(s,c))[...,3]>40;ys=np.where(a.any(1))[0];xs=np.where(a.any(0))[0];return (int(ys[-1]-ys[0]+1),int(xs[-1]-xs[0]+1)) if len(ys) else (0,0)
R={}
for f in sorted(glob.glob(D+'/*.json')):
    j=json.load(open(f));hs=[]
    if j['pet']=='*': continue
    for key,v in j['m'].items():
        a,s,c,t=key.split('|')
        if not a.startswith(ACT) or not gate.PET.match(s) or FIL not in s or t.startswith(('pet-spr','pet-clip','pet-head','pet-mini','hud')) or 'rm-' in t: continue
        kx=max((q[0] for q in v['ks'] if q[0]>0),default=0);ky=max((q[1] for q in v['ks'] if q[1]>0),default=0);c=[int(x) for x in c.split(',')]
        if ky: h,w=bb(s,c);hs.append((round(h*ky,1),round(w*kx,1)))
    R[j['pet']]=sorted(hs)
for stg in('young','baby'):
    o=[x for p,v in R.items() if p.endswith(stg) and p.split('@')[0] not in FOUR for x in v]
    if not o: continue
    print(f'{D} {ACT} {stg}: 다른 품종 높이 {min(x[0] for x in o)}~{max(x[0] for x in o)} 중앙 {st.median(x[0] for x in o)} | 너비 {min(x[1] for x in o)}~{max(x[1] for x in o)} 중앙 {st.median(x[1] for x in o)} (칸 {len(o)})')
    for p in sorted(R):
        if p.endswith(stg) and p.split('@')[0] in FOUR and R[p]: v=R[p];print(f'    {p:20s} 높이 {min(x[0] for x in v)}~{max(x[0] for x in v)} 중앙 {st.median(x[0] for x in v)} | 너비 {min(x[1] for x in v)}~{max(x[1] for x in v)} 중앙 {st.median(x[1] for x in v)} (칸 {len(v)})')
