"""256·258단계: 읽기 자료 묶기 — 중국어 HSK · 한국어 TOPIK · 일본어 JLPT (앱의 읽기 화면은 셋 다 같은 코드)
   <키트>/src/<접두><급>*.txt : 지문 (직접 쓴 글 — 시험 지문을 옮기지 않음)
       # 제목
       문장|번역
     · 중국어·일본어: 낱말을 띄어 써서 나눔 (화면에서는 붙여 보여 줌) · 문장부호는 따로 한 칸
     · 한국어: 화면과 같이 어절을 띄어 쓰고, 어절 안에서 누를 조각을 '·'로 나눔 (학교·에서 친구·를 만났·습니다.)
     · '长#2'처럼 쓰면 같은 글자의 다른 뜻 (사전 열쇠 '长#2', 화면에는 '长')
   <키트>/gloss/*.txt : 사전  낱말|읽기(병음·히라가나·기본형)|뜻   (중국어는 병음을 비우면 pypinyin이 채움)
   제목도 같은 조각으로 나눠 'tt'에 넣음 (눌러서 단어장에 저장) — 제목에만 나오는 낱말은 <키트>/gloss/titles.txt
   → <키트>/<급>.json  { level, list:[{id, n, title, tt, s:[[조각…]…], tr:[…]}], dict:{열쇠:[읽기, 뜻]} }
   확인: 모든 조각이 사전에 있는지 · 번역 수 = 문장 수 · 제목이 있는지. 빠지면 멈춤 (앱은 뜻을 지어내지 않음)"""
import glob, json, os, re, sys
from pypinyin import pinyin, Style
HERE = os.path.dirname(os.path.abspath(__file__))
KITS = {
    'hsk':   {'lang': 'zh', 'levels': [(str(n), 'h' + str(n)) for n in range(1, 7)]},
    'topik': {'lang': 'ko', 'levels': [(str(n), 't' + str(n)) for n in range(1, 7)] + [('f3', 'f3'), ('f6', 'f6')]},      # f3·f6 = 전래동화 20편 (토픽 3급·6급, 같은 번호 = 같은 이야기)
    'jlpt':  {'lang': 'ja', 'levels': [('n' + str(n), 'n' + str(n)) for n in (5, 4, 3, 2, 1)]},
}
PUNCT = re.compile(r'^[^\w\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7a3]+$')
KANJI = re.compile(r'[\u4e00-\u9fff]')
EDGE = re.compile(r'^([^\w\uac00-\ud7a3]*)(.*?)([^\w\uac00-\ud7a3]*)$', re.S)

# 경성(가볍게 읽는 끝 음절) — pypinyin이 잘 모르는 자주 쓰는 낱말
NEUTRAL = set("""朋友 喜欢 衣服 东西 窗户 舒服 漂亮 明白 时候 学生 先生 告诉 认识 事情 休息 知道 热闹 清楚 打算 招呼 亲戚 师傅 名字 眼睛 消息
关系 没关系 意思 有意思 早上 晚上 地方 看看 动动 星星 豆腐 葡萄 萝卜 头发 耳朵 月亮 客气 聪明 麻烦 暖和 凉快 商量 收拾 厉害 姑娘 丈夫 大夫 笑话
记得 认得 晓得 舍得 地道 结实 规矩 生意 力气 脑袋 尾巴 嘴巴 眉毛 玻璃 衣裳 钥匙 胳膊 馒头 石头 木头 舌头 骨头 枕头 念头 里头 外头 东边 西边 南边 北边
前边 后边 里边 外边 上边 下边 左边 右边 打听 糊涂 马虎 部分 地方 伙计 媳妇 女婿 云彩 动静 和尚 爱人 我们 你们 他们 她们 它们 咱们 人们 孩子们 同学们
怎么 什么 这么 那么 多么 为什么 黄瓜 西瓜 冬瓜 南瓜 太太 先生 便宜 学问 名堂 大方 生日 看见 听见 出来 进来 回来 起来 过来 上来 下来 下去 回去 出去 进去 过去 上去""".split())
KIN = set('妈爸哥姐弟妹奶爷姥叔婶舅姑宝娃')
NOT_ER = {'女儿', '婴儿', '幼儿', '健儿', '孤儿', '胎儿', '宠儿', '儿女', '儿子', '儿童', '儿科'}
TONES = str.maketrans('āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ', 'aaaaeeeeiiiioooouuuuüüüü')
def auto_py(word):
    syl = [x[0] for x in pinyin(word, style=Style.TONE, heteronym=False, errors='ignore')]
    if len(syl) > 1 and (word in NEUTRAL or (len(word) == 2 and word[0] == word[1] and word[0] in KIN)): syl[-1] = syl[-1].translate(TONES)
    if len(word) > 1 and word.endswith('儿') and word not in NOT_ER and syl and syl[-1].translate(TONES) == 'er': syl = syl[:-1]; syl[-1] += 'r'
    out = ''
    for i, s in enumerate(syl):
        if i and s[:1] in 'aāáǎàeēéěèoōóǒò': out += "'"
        out += s
    return out


def load_dict(kit):
    D = {}
    for f in sorted(glob.glob(os.path.join(HERE, kit, 'gloss', '*.txt'))):
        for ln, line in enumerate(open(f, encoding='utf-8'), 1):
            line = line.strip()
            if not line or line.startswith('//'): continue
            p = line.split('|')
            if len(p) != 3 or not p[0] or not p[2]: sys.exit(f'{kit} gloss 형식 오류 {os.path.basename(f)}:{ln}: {line}')
            k, rd, mean = p[0].strip(), p[1].strip(), p[2].strip()
            if KITS[kit]['lang'] == 'zh' and not rd: rd = auto_py(k.split('#')[0])
            D[k] = [rd, mean]
    return D

def ko_tokens(line):                                  # 한국어: '학교·에서 친구·를 만났·습니다.' → ['학교','에서',' ','친구','를',' ','만났','습니다','.']
    out = []
    for i, ej in enumerate(line.split()):
        if i: out.append(' ')
        m = EDGE.match(ej); pre, core, post = m.group(1), m.group(2), m.group(3)
        if pre: out.append(pre)
        out += [x for x in core.split('·') if x]
        if post: out.append(post)
    return out

def title_tokens(title, D, kb, miss, src):
    """제목을 본문과 같은 조각으로 나눔 (눌러서 단어장에 저장할 수 있게) — 사전 조각으로 빈틈없이 덮는 방법 중 조각이 가장 적고 앞 조각이 긴 것
       띄어쓰기는 그대로 한 칸 조각으로 둠 · 사전에 없는 글자가 있으면 miss에 적고 멈춤(gloss/titles.txt에 낱말 추가)"""
    out = []
    for ci, chunk in enumerate(title.split()):
        if ci: out.append(' ')
        memo = {}
        def best(i):
            if i == len(chunk): return (0, 0, [], [])
            if i in memo: return memo[i]
            c = chunk[i]; opts = []
            if PUNCT.match(c):
                r = best(i + 1); opts.append((r[0], r[1], [-1] + r[2], [c] + r[3]))
            else:
                for j in range(min(len(chunk), i + 10), i, -1):
                    sub = chunk[i:j]
                    if sub in kb:
                        r = best(j); opts.append((r[0], r[1] + 1, [-(j - i)] + r[2], [kb[sub]] + r[3]))
                r = best(i + 1); opts.append((r[0] + 1, r[1] + 1, [-1] + r[2], ['?' + c] + r[3]))
            memo[i] = min(opts, key=lambda o: (o[0], o[1], o[2]))
            return memo[i]
        unk, _, _, toks = best(0)
        for t in toks:
            if t.startswith('?'): miss.setdefault(t[1:], src)
            else: out.append(t)
    return out

def parse(kit, prefix):
    items = []
    for f in sorted(glob.glob(os.path.join(HERE, kit, 'src', prefix + '[a-z]*.txt'))):
        cur = None
        for ln, line in enumerate(open(f, encoding='utf-8'), 1):
            line = line.rstrip('\n').strip()
            if not line or line.startswith('//'): continue
            if line.startswith('#'):
                cur = {'title': line[1:].strip(), 's': [], 'tr': [], 'src': f'{os.path.basename(f)}:{ln}'}; items.append(cur); continue
            if cur is None or '|' not in line: sys.exit(f'{kit} 형식 오류 {os.path.basename(f)}:{ln}: {line}')
            text, tr = line.split('|', 1)
            toks = ko_tokens(text) if KITS[kit]['lang'] == 'ko' else text.split()
            if not toks or not tr.strip(): sys.exit(f'{kit} 빈 문장/번역 {os.path.basename(f)}:{ln}')
            cur['s'].append(toks); cur['tr'].append(tr.strip())
    return items

def load_warmups(kit, prefix):
    """웜업 (읽기 전 한두 줄 요지): <키트>/warmup/<접두>.txt — 한 줄에 '번호|글' (한·일·중 → 한국어, 토픽 → 영어)"""
    f = os.path.join(HERE, kit, 'warmup', prefix + '.txt'); out = {}
    if not os.path.exists(f): return out
    for ln, line in enumerate(open(f, encoding='utf-8'), 1):
        line = line.strip()
        if not line or line.startswith('//'): continue
        if '|' not in line: sys.exit(f'{kit} 웜업 형식 오류 {prefix}.txt:{ln}: {line}')
        n, t = line.split('|', 1)
        out[int(n)] = t.strip()
    return out

def build(kit, check_only=False):
    K = KITS[kit]; D = load_dict(kit); missing = {}; problems = []; counts = {}; nowu = []
    KB = {}
    for k in D:
        b = k.split('#')[0]
        if b not in KB or '#' not in k: KB[b] = k      # 같은 글자의 다른 뜻('长#2')이 있으면 기본 뜻을 씀
    for lv, prefix in K['levels']:
        items = parse(kit, prefix); used = {}; WU = load_warmups(kit, prefix)
        for i, a in enumerate(items):
            a['id'] = f'{prefix}-{i + 1:02d}'; a['n'] = i + 1
            if WU.get(i + 1): a['wu'] = WU[i + 1]
            else: nowu.append(a['id'])
            if not a['title'] or not a['s']: problems.append(f'제목/문장 없음 {a["src"]}')
            a['tt'] = title_tokens(a['title'], D, KB, missing, a['src'] + ' (제목)')
            for t in a['tt']:
                if t in D:
                    used[t] = D[t]
                    if K['lang'] == 'ja' and KANJI.search(t.split('#')[0]) and not D[t][0]: problems.append(f'읽기 없음(한자) {t}')
            for toks in a['s']:
                for t in toks:
                    if PUNCT.match(t): continue
                    if t in D:
                        used[t] = D[t]
                        if K['lang'] == 'ja' and KANJI.search(t.split('#')[0]) and not D[t][0]: problems.append(f'읽기 없음(한자) {t}')
                    else: missing.setdefault(t, a['src'])
        if not check_only:
            out = {'level': lv, 'list': [{k: a[k] for k in ('id', 'n', 'title', 'tt', 's', 'tr', 'wu') if k in a} for a in items], 'dict': used}
            json.dump(out, open(os.path.join(HERE, kit, f'{lv}.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        counts[lv] = len(items)
        print(f'{kit}/{lv}.json: {len(items)} passages, {len(used)} words')
    if nowu: print(f'{kit}: 웜업 없음 {len(nowu)}개 ({", ".join(nowu[:6])}{" …" if len(nowu) > 6 else ""})')
    if not check_only: json.dump({'levels': counts}, open(os.path.join(HERE, kit, 'index.json'), 'w'), separators=(',', ':'))      # 급수별 지문 수 (아직 없는 급수는 화면에서 숨김)
    return missing, problems

def main():
    kits = [k for k in KITS if k in sys.argv] or list(KITS)
    bad = False
    for kit in kits:
        missing, problems = build(kit, '--check' in sys.argv)
        if problems: bad = True; print('\n'.join(sorted(set(problems))))
        if missing:
            bad = True
            print(f'{kit}: 사전에 없는 조각 {len(missing)}개')
            if '--list' in sys.argv: print(' '.join(missing))
            else: print('\n'.join(f'{k}\t{v}' for k, v in list(missing.items())[:40]))
    if bad: sys.exit(1)

if __name__ == '__main__':
    main()
