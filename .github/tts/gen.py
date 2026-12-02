"""LingoPet: Google WaveNet 소리 파일 만들기 (GitHub Actions에서 실행 · 키 = 비밀값 GOOGLE_TTS_KEY)
   · 앱이 읽어 주는 글(읽기 문장 · 낱말 · 매일 뉴스)을 tts/<언어>/<앞 2자>/<지문>.mp3 로
   · 이미 있는 파일은 다시 만들지 않음 → 매일 새 뉴스만 만들어짐 (무료 범위: 월 400만 자)
   · 지문 = cyrb53(언어 + '\\n' + 글) 아래 40비트 (앱 audio_hub.js와 같은 계산)"""
import base64, json, os, subprocess, sys, tempfile, time, threading, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from extract import collect
KEY = os.environ.get('GOOGLE_TTS_KEY', '').strip()
MAX_CHARS = int(os.environ.get('TTS_MAX_CHARS', '1500000'))      # 한 번에 이 이상은 만들지 않음 (안전장치)
VOICE = {'ko': ('ko-KR', 'ko-KR-Wavenet-A'), 'ja': ('ja-JP', 'ja-JP-Wavenet-B'), 'zh': ('cmn-CN', 'cmn-CN-Wavenet-A'), 'en': ('en-US', 'en-US-Wavenet-F')}
RATE = {('ko', 's'): 0.9, ('ja', 's'): 0.9, ('zh', 's'): 0.85, ('en', 's'): 0.95}
M = 0xFFFFFFFF
def imul(a, b): return (a * b) & M
def cyrb53(s, seed=0):
    h1, h2 = (0xdeadbeef ^ seed) & M, (0x41c6ce57 ^ seed) & M
    b = s.encode('utf-16-le')
    for i in range(0, len(b), 2):
        ch = b[i] | (b[i + 1] << 8)
        h1 = imul(h1 ^ ch, 2654435761); h2 = imul(h2 ^ ch, 1597334677)
    h1 = imul(h1 ^ (h1 >> 16), 2246822507); h1 ^= imul(h2 ^ (h2 >> 13), 3266489909)
    h2 = imul(h2 ^ (h2 >> 16), 2246822507); h2 ^= imul(h1 ^ (h1 >> 13), 3266489909)
    return 4294967296 * (2097151 & h2) + (h1 & M)
def fid(lang, text): return '%010x' % (cyrb53(lang + '\n' + text) % (1 << 40))
def path(lang, h): return os.path.join('tts', lang, h[:2], h + '.mp3')
KBPS = {'s': '32k', 'w': '24k'}      # 구글 MP3(64kbps)를 한 채널 32k(문장)·24k(낱말)로 줄임 — 목소리는 그대로, 크기는 반 이하
def shrink(raw, dst, kind):
    with tempfile.NamedTemporaryFile(suffix='.mp3', delete=False) as t: t.write(raw); src = t.name
    try:
        r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', src, '-ac', '1', '-ar', '24000', '-b:a', KBPS.get(kind, '32k'), '-map_metadata', '-1', dst + '.tmp.mp3'], capture_output=True)
        if r.returncode == 0 and os.path.getsize(dst + '.tmp.mp3') > 500: os.replace(dst + '.tmp.mp3', dst); return True
        with open(dst, 'wb') as f: f.write(raw)
        return False
    finally:
        for x in (src, dst + '.tmp.mp3'):
            if os.path.exists(x): os.remove(x)
def big(f):      # 예전에 만든 64kbps 파일인지 (1초에 5KB 넘음)
    try: d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip() or 0)
    except Exception: return False
    return d > 0 and os.path.getsize(f) / d > 5000
lock = threading.Lock(); stats = {'ok': 0, 'fail': 0, 'chars': 0}; last = [0.0]
def pace():      # 분당 1000건 한도 아래로 (초당 12건)
    with lock:
        t = time.time(); w = last[0] + 1 / 12 - t
        last[0] = max(t, last[0] + 1 / 12)
    if w > 0: time.sleep(w)
def synth(item):
    lang, text, kind = item; h = fid(lang, text); p = path(lang, h)
    code, name = VOICE[lang]
    body = json.dumps({'input': {'text': text}, 'voice': {'languageCode': code, 'name': name},
                       'audioConfig': {'audioEncoding': 'MP3', 'sampleRateHertz': 24000, 'speakingRate': RATE.get((lang, kind), 1.0)}}).encode()
    for tr in range(6):
        pace()
        try:
            req = urllib.request.Request('https://texttospeech.googleapis.com/v1/text:synthesize', data=body, headers={'Content-Type': 'application/json', 'X-Goog-Api-Key': KEY})
            with urllib.request.urlopen(req, timeout=60) as r: audio = base64.b64decode(json.load(r)['audioContent'])
            os.makedirs(os.path.dirname(p), exist_ok=True)
            shrink(audio, p, kind)
            with lock: stats['ok'] += 1; stats['chars'] += len(text)
            return True
        except urllib.error.HTTPError as e:
            msg = e.read()[:300].decode('utf-8', 'replace')
            if e.code in (429, 500, 503): time.sleep(2 ** tr); continue
            print('FAIL', e.code, lang, repr(text[:40]), msg, flush=True)
            if e.code in (400, 401, 403) and not stats['ok']: print('::error::Google TTS ' + str(e.code) + ': ' + ' '.join(msg.split())[:240], flush=True)
            if e.code in (401, 403): os._exit(2)      # 키 문제 → 바로 멈춤
            break
        except Exception as e:
            time.sleep(2 ** tr)
    with lock: stats['fail'] += 1
    return False
def write_index():
    for lang in VOICE:
        d = os.path.join('tts', lang); hs = []
        if os.path.isdir(d):
            for sub in os.listdir(d):
                sd = os.path.join(d, sub)
                if os.path.isdir(sd): hs += [f[:-4] for f in os.listdir(sd) if f.endswith('.mp3') and len(f) == 14]
        os.makedirs(d, exist_ok=True)
        with open(os.path.join(d, 'index.txt'), 'w') as f: f.write(''.join(sorted(hs)))
def main():
    if not KEY: print('::error::GOOGLE_TTS_KEY secret is empty or missing (Settings → Secrets and variables → Actions → Repository secrets)'); sys.exit(1)
    import shutil
    if not shutil.which('ffmpeg') or not shutil.which('ffprobe'): print('::error::ffmpeg missing'); sys.exit(1)
    items = collect('.')
    kinds = {fid(l, t): k for l, t, k in items}
    old = [f for f in sorted(__import__('glob').glob('tts/*/*/*.mp3')) if big(f)]      # 예전 큰 파일 줄이기 (구글 요청 없음)
    if old:
        def redo(f):
            raw = open(f, 'rb').read(); shrink(raw, f, kinds.get(os.path.basename(f)[:-4], 's'))
        with ThreadPoolExecutor(4) as ex: list(ex.map(redo, old))
        print(f'::notice::shrank {len(old)} older files', flush=True); write_index()
        if os.environ.get('TTS_COMMIT'): os.system('bash .github/tts/commit.sh "Voice files: smaller (%d)"' % len(old))
    todo, chars = [], 0
    for it in items:
        if os.path.exists(path(it[0], fid(it[0], it[1]))): continue
        if chars + len(it[1]) > MAX_CHARS: break
        todo.append(it); chars += len(it[1])
    print(f'all {len(items)} · new {len(todo)} · chars {chars}', flush=True)
    todo.sort(key=lambda x: (x[2] != 's', x[0]))      # 문장 먼저
    step = int(os.environ.get('TTS_BATCH', '2500'))
    for i in range(0, len(todo), step):
        with ThreadPoolExecutor(6) as ex: list(ex.map(synth, todo[i:i + step]))
        write_index()
        print(f'{min(i + step, len(todo))}/{len(todo)} ok {stats["ok"]} fail {stats["fail"]} chars {stats["chars"]}', flush=True)
        if os.environ.get('TTS_COMMIT'): os.system('bash .github/tts/commit.sh "Voice files: %d/%d"' % (min(i + step, len(todo)), len(todo)))
    write_index()
if __name__ == '__main__':
    try: main()
    except SystemExit: raise
    except Exception as e:
        import traceback; tb = traceback.format_exc().strip().splitlines()
        print('::error::' + ' | '.join(tb[-3:])[:400], flush=True); raise
    print(f'::notice::voice files made {stats["ok"]} · failed {stats["fail"]} · chars {stats["chars"]}', flush=True)
