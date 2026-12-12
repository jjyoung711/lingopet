"""검사용 빠른 갱신: build.py로 index.html만 다시 만들고 make_site.py가 index.html에 하는 덧붙임을 똑같이 해서 사이트의 index.html만 교체 (그림 복사·지문·zip 생략, 약 10초).
   배포용 묶음은 반드시 make_site.py 전체를 돌릴 것."""
import os, re, json, subprocess, textwrap
HERE = os.path.dirname(os.path.abspath(__file__)); S = HERE + '/site_src/'
OUT = '/home/claude/site_out/korean-tamagotchi'
subprocess.run(['python3', HERE + '/build.py'], check=True, stdout=subprocess.DEVNULL)
src = open(HERE + '/make_site.py', encoding='utf-8').read().split('\n')
a = next(i for i, l in enumerate(src) if l.startswith('    ver = re.search'))
b = next(i for i, l in enumerate(src) if l.startswith('    html = _OM.html(html)'))
code = textwrap.dedent('\n'.join(src[a:b + 1]))
ns = {'HERE': HERE, 'S': S, 'OUT': OUT, 're': re, 'json': json, 'os': os}
exec(code, ns)
open(OUT + '/index.html', 'w', encoding='utf-8').write(ns['html'])
print('index.html', len(ns['html']) // 1024, 'KB')
