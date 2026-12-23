"""269단계: 활용 연습에서 읽어 주는 말 목록 → conj/say.json (WaveNet 소리 파일 목록에 들어감 · .github/tts/extract.py)
   conj.js의 planOf · copula · notBe · exist와 같은 규칙 (브라우저 결과와 대조함)"""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'; JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'; JONG = [''] + list('ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ')
def dec(ch):
    c = ord(ch) - 0xAC00
    if c < 0 or c > 11171: return None
    return CHO[c // 588], JUNG[(c // 28) % 21], JONG[c % 28]
def com(c, v, t=''): return chr(0xAC00 + (CHO.index(c) * 21 + JUNG.index(v)) * 28 + JONG.index(t))
MERGE = {'ㅏ': 'ㅏ', 'ㅗ': 'ㅘ', 'ㅜ': 'ㅝ', 'ㅣ': 'ㅕ', 'ㅓ': 'ㅓ', 'ㅐ': 'ㅐ', 'ㅔ': 'ㅔ', 'ㅕ': 'ㅕ', 'ㅡ': 'ㅓ', 'ㅚ': 'ㅙ'}
def out(kind, v):
    st = v[:-1]; d = dec(st[-1]) or ('', '', '')
    if kind == 'future':
        if d[2] and d[2] != 'ㄹ': return st + '을 거예요'
        if d[2] == 'ㄹ': return st + ' 거예요'
        return st[:-1] + com(d[0], d[1], 'ㄹ') + ' 거예요'
    past = kind == 'past'; E = {'a': '았어요', 'eo': '었어요', 'hae': '했어요'} if past else {'a': '아요', 'eo': '어요', 'hae': '해요'}
    if kind == 'birr': return st[:-1] + com(d[0], d[1]) + ('웠어요' if past else '워요')
    if st[-1] == '하': return st[:-1] + E['hae']
    box = 'a' if d[1] in ('ㅏ', 'ㅗ') else 'eo'
    if d[2] or not d[1]: return st + E[box]
    return st[:-1] + com(d[0], MERGE.get(d[1], d[1]), 'ㅆ' if past else '') + E[box][1:]
def main():
    src = open(HERE + '/vocab_original.html', encoding='utf-8').read()
    T = src[src.index('  const TOPICS = ['):src.index('\n  ];', src.index('  const TOPICS = ['))]
    topic = lambda tid: re.findall(r'ko: "([^"]+)"', T[T.index('id: "%s"' % tid):T.index('] }', T.index('id: "%s"' % tid))])
    js = open(HERE + '/../src/conj.js', encoding='utf-8').read()
    grab = lambda g: re.findall(r"'([^']+)'", re.search(g + r": \[\[[^\]]*\], \[([^\]]*)\]\]", js).group(1))
    W = {g: [{'ko': k} for k in grab(g)] for g in ('adj', 'badj', 'adv')}
    say = set()
    verbs = topic('4-1') + [w['ko'] for w in W['adv']]
    for v in verbs:
        say.add(v); [say.add(out(k, v)) for k in ('present', 'future', 'past')]
    for w in W['adj']: say.add(w['ko']); say.add(out('present', w['ko']))
    for w in W['badj']: say.add(w['ko']); say.add(out('birr', w['ko']))
    for ex in ('먹다', '앉다', '놀다', '읽다', '가다', '보다', '배우다', '마시다', '공부하다', '만나다'):
        [say.add(out(k, ex)) for k in ('present', 'future', 'past')]
    con = lambda n: bool((dec(n[-1]) or ('', '', ''))[2])
    for n in topic('1-1'): say.update([n, n + ('이에요' if con(n) else '예요')])
    for n in topic('1-2'): say.update([n, n + ('이 아니에요' if con(n) else '가 아니에요')])
    for n in [x for x in topic('2-1') if x != '교실']: say.update([n] + [n + ('이 ' if con(n) else '가 ') + e for e in ('있어요', '없어요')])
    out_dir = os.environ.get('LINGOPET_SITE_OUT', '/home/claude/site_out/korean-tamagotchi')
    os.makedirs(os.path.join(out_dir, 'conj'), exist_ok=True)
    L = sorted(say)
    json.dump({'ko': L}, open(os.path.join(out_dir, 'conj/say.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    return L
if __name__ == '__main__': print(len(main()))
