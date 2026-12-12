"""133단계: 히라가나·가타카나 획 데이터 (KanjiVG, CC BY-SA 3.0, Ulrich Apel) → build/ja_strokes.json
   획마다 SVG 경로(109×109 좌표)를 쓰는 순서대로. 받은 원본은 /home/claude/kvg/ 에 보관"""
import json, os, re, subprocess
HIRA = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん'
KATA = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン'
out = {}
for ch in HIRA + KATA:
    fn = '/home/claude/kvg/%05x.svg' % ord(ch)
    if not os.path.exists(fn):
        subprocess.run(['curl', '-s', '-m', '20', '-o', fn, 'https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/%05x.svg' % ord(ch)], check=True)
    s = open(fn, encoding='utf-8').read()
    paths = re.findall(r'<path[^>]*id="kvg:%05x-s(\d+)"[^>]*\sd="([^"]+)"' % ord(ch), s)
    if not paths: paths = [(m[0], m[1]) for m in re.findall(r'<path[^>]*id="kvg:[0-9a-f]+-s(\d+)"[^>]*d="([^"]+)"', s)]
    paths.sort(key=lambda x: int(x[0]))
    out[ch] = [re.sub(r'\s+', ' ', d).strip() for _, d in paths]
json.dump(out, open('/home/claude/hub/build/ja_strokes.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(out), {k: len(v) for k, v in list(out.items())[:8]}, os.path.getsize('/home/claude/hub/build/ja_strokes.json'))
