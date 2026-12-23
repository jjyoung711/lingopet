"""89단계: 웹사이트판 묶음 만들기 (Claude 밖의 무료 정적 호스팅용: Cloudflare·Netlify 등)
   build/index.html + 게시본과 같은 그림·소리 224개 + 홈 화면 설치(manifest·아이콘) + 오프라인(sw.js) + 폰 음성 인식 연결(site.js)
   결과: /home/claude/site_out/korean-tamagotchi/ 와 같은 이름의 .zip (압축 맨 위에 index.html)"""
import glob, os, re, shutil, zipfile, json, time
HERE = os.path.dirname(os.path.abspath(__file__)); S = HERE + '/site_src/'
OUT = os.environ.get('LINGOPET_SITE_OUT', '/home/claude/site_out/korean-tamagotchi')
PIDS = 'british chihuahua djungarian giraffe golden greyhound hamster jrt korshort lop maltese minirex pom ragdoll shihtzu siamese sloth yorkie'.split()
WALK = [p for p in PIDS if p not in ('chihuahua', 'giraffe', 'sloth')]
def files():
    L = []
    for d in ('acc', 'acts', 'bowl2', 'clips', 'deco', 'deco2', 'dj', 'hero', 'journey', 'sprites', 'jv', 'grad', 'baby', 'art', 'pc', 'play', 'gift'):      # 245단계: 놀이 자세 (play/)      # 228단계: 포토카드 504칸 (pc/)      # 189단계: 졸업 그림 (grad/)      # 170단계: 일본어 Vocabulary 그림 (jv/<묶음>/)      # 132단계: 하위 폴더(journey/train · journey/ride)도
        for root_, _ds, fs in os.walk(HERE + '/' + d):
            L += [os.path.relpath(os.path.join(root_, f), HERE) for f in sorted(fs) if not f.endswith('.json')]
    L += sorted(os.path.relpath(f, HERE) for f in glob.glob(HERE + '/basic/be*.webp')) + [f'bgm/{n}.mp3' for n in ('adventure', 'citypop', 'lofi', 'jazz', 'kpop', 'kfolk', 'game-yut', 'game-omok', 'game-lingocard', 'game-gostop', 'game-hail')]      # game-*: 12.77.5 게임 전용 곡
    L += [f'cheer/{p}.webp' for p in PIDS] + [f'pets/{p}.webp' for p in PIDS + ['capybara', 'panda', 'red_panda', 'white_poodle']] + [f'walk/{p}.webp' for p in WALK]
    L += sorted(os.path.relpath(os.path.join(r_, f), HERE) for r_, _d, fs in os.walk(HERE + '/zv') for f in fs)      # 227단계: 중국어 HSK 1~6 (catalog·단원 JSON 48개·그림 720장) — 단원을 열 때 그것만 받음
    L += ['en/news.json', 'toeic/p5.json', 'toeic/rc.json'] + [f'hsk/{n}.json' for n in range(1, 7)] + [f'topik/{n}.json' for n in list(range(1, 7)) + ['f3', 'f6']] + sorted(os.path.relpath(f, HERE) for f in glob.glob(HERE + '/topik/folk/*.webp') + glob.glob(HERE + '/topik/folk/s/*.webp')) + [f'jlpt/n{n}.json' for n in range(1, 6)] + [f'{k}/index.json' for k in ('hsk', 'topik', 'jlpt')]      # 256단계: HSK Reading (급수마다 한 파일)      # 247단계: English — Today's Reading 자료 (make_en.py가 만듦, English를 열 때만 받음)
    L += sorted(os.path.relpath(f, HERE) for f in glob.glob(HERE + '/nomusa/*.json') + glob.glob(HERE + '/nomusa/tab/*/*.webp'))      # 노무사 1차 기출 (과목 JSON 5 · 표 그림 11 — 문제 글자는 JSON 안)
    L += ['enrichment/action-player.js', 'enrichment/manifest.json'] + sorted(os.path.relpath(f, HERE) for f in glob.glob(HERE + '/enrichment/atlases/*.webp'))      # 267단계: 마당·장난감 행동 그림 (22종 × 아기·청년 · 그 펫 한 장만 필요할 때 받음)
    L += ['voice/rec.json', 'pets/small.json', 'rank/paws.webp']      # 226단계: 명예의 전당 발자국 20장 (한 장)      # 209단계: 녹음 표·작은 표정 시트는 앱 본문 밖 파일
    L += ['pinyin/course.js', 'pinyin/style.css', 'pinyin/recordings.json', 'pinyin/more.json']
    L += ['pinyin/guided-audio.json', 'pinyin/syllables.json', 'pinyin/unicode-LICENSE.txt'] + [f'pinyin/sounds-{k}.json' for k in ('bpmf', 'dtnl', 'gkh', 'jqx', 'zc', 'sr')]      # 211단계: 병음 39과 수업 · 음절 찾기 (Unihan 400음절)      # 204단계: 성모 예시·운모 4묶음 녹음      # 179단계: 중국어 병음 (녹음은 json)
    L += sorted(os.path.relpath(os.path.join(r_, f), HERE)[:-4] + '.webp' for r_, _d, fs in os.walk(HERE + '/assets') for f in fs if f.endswith('.png'))      # 269단계: WebP로 (webp_assets()가 만들어 둠)      # 265단계: 피크닉 그림 (마당·바닷가·캠핑장 원본 PNG — 장소를 열 때 받음)
    L += ['assets/yard-play/pets/young.webp', 'assets/yard-play/pets/baby.webp']
    L += ['assets/pet-pickup/pickup.js', 'assets/pet-pickup/manifest.json', 'assets/pet-pickup/hands.webp'] + sorted(os.path.relpath(f, HERE) for f in glob.glob(HERE + '/assets/pet-pickup/pets/*/*.webp'))      # 299단계: 펫 들어 옮기기 (22종 × 아기·청년 시트 + 손)      # 298단계: 놀이기구 탈 때 말티즈 자세 시트 (나머지 놀이기구 그림은 위 PNG → WebP)
    L += [f'img/{n}.webp' for n in ('bible', 'tomb', 'walk_leash', 'walk_park', 'poobag')] + sorted(os.path.relpath(f, HERE) for f in glob.glob(HERE + '/wordart/b[0-9][0-9].webp'))
    # 189단계: 안 쓰는 그림은 싣지 않음 — 예전 머리띠 맞춤(acc/bf, fit-v3가 대신) · 예전 갓 그림 · 시트로 바뀐 벽지 2장 · be07(be07r을 씀) · 탑승 그림 낱장(ride2 한 장으로)
    DROP = ('acc/bf/', 'acc/kr-gat.webp', 'acc/kr-gat-right.webp', 'deco/wall-ribbon.webp', 'deco/wall-moon.webp', 'basic/be07.webp', 'journey/ride/')
    L = [f for f in L if not f.startswith(DROP)]
    return L
def webp_assets():      # 269단계: 피크닉 PNG → 같은 자리의 .webp (투명 그대로 · 바뀐 것만 다시 만듦)
    from PIL import Image
    for r_, _d, fs in os.walk(HERE + '/assets'):
        for f in fs:
            if not f.endswith('.png'): continue
            src = os.path.join(r_, f); dst = src[:-4] + '.webp'
            if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src): continue
            Image.open(src).save(dst, 'WEBP', quality=88, method=4)
def main():
    import subprocess; subprocess.run(['python3', HERE + '/en/make_en.py'], check=True)
    subprocess.run(['python3', HERE + '/picnic_data.py'], check=True)      # 265단계: 피크닉 자료 (manifest → src/picnic_data.js)
    subprocess.run(['python3', HERE + '/reading.py'], check=True)      # 256·258단계: 읽기 자료 (HSK·TOPIK·JLPT — 사전에 빠진 낱말이 있으면 멈춤)      # 247단계: 주간 읽기 자료 묶기 (사전에 빠진 낱말이 있으면 멈춤)
    ver = re.search(r"APP_VER = '([\d.]+)'", open(HERE + '/../src/hub.js', encoding='utf-8').read()).group(1)
    html = open(HERE + '/index.html', encoding='utf-8').read()
    head = ('<meta name="theme-color" content="#FFFFFF"><link rel="manifest" id="siteManifest" href="manifest.webmanifest"><link rel="icon" id="siteIcon" href="icons/icon-192.png">'
            '<link rel="apple-touch-icon" id="siteTouch" href="icons/apple-touch-icon.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">'
            '<meta name="apple-mobile-web-app-title" content="LingoPet"><meta name="apple-mobile-web-app-status-bar-style" content="default">'
            '<script src="assets/room-motion/landmarks.js"></script><script src="assets/room-motion/mesh.js"></script><script src="assets/room-motion/feeding-placement.js"></script><script src="assets/trial/gpt-native-turn.js"></script><script src="assets/trial/maltese-motion.js"></script><script src="assets/room-feed/player.js"></script><script src="assets/hamster-care/geometry.js"></script><script src="assets/hamster-care/care.js"></script><script src="assets/hamster-sand-bath/motion.js"></script>'      # 햄스터 급수기·한 칸 사료그릇 (packs/hamster_care)
            '<script>' + open(S + 'site.js', encoding='utf-8').read().replace('__APPVER__', ver).replace('</script', '<\\/script') + '</script>')
    assert html.count('<head>') == 1; html = html.replace('<head>', '<head>' + head, 1)
    # 238단계: 흰 푸들(모아나) 팩 — 팩의 등록기(packs/white_poodle/registration/install.py)의 register()를 그대로 써서 매번 붙임 (site.js의 펫 목록 포함이라 여기서)
    import importlib.util as _ilu
    _wp = _ilu.spec_from_file_location('wp_install', HERE + '/../packs/white_poodle/registration/install.py'); _WP = _ilu.module_from_spec(_wp); _wp.loader.exec_module(_WP)
    html = _WP.register(html, json.loads(open(HERE + '/../packs/white_poodle/registration/white_poodle.json', encoding='utf-8').read()))
    # 272단계: 테마 옷 18벌 팩 — 팩의 설치기(packs/wardrobe/tools/install_wardrobe.py)의 patch_page로 연결 코드를 붙이고, 그림·맞춤 자료는 assets/wardrobe/로
    _wr = _ilu.spec_from_file_location('wr_install', HERE + '/../packs/wardrobe/tools/install_wardrobe.py'); _WR = _ilu.module_from_spec(_wr); _wr.loader.exec_module(_WR)
    html = _WR.patch_page(html)
    # 273단계: 윷놀이 팩 — 팩의 설치기(packs/yut/integration/apply_to_lingopet.py)의 patch_index·patch_worker를 그대로 씀.
    #   게임 서버가 아직 없어서 YUT_API = None → 한 기기에서만 (온라인 탭·친구 상태·접속 요청 없음). 서버가 생기면 'https://…/api/yut'
    YUT_API = 'https://adswurfrdfyvkktdxgoo.supabase.co'      # 275단계: 온라인(B) — Supabase (폴링 PostgREST 무료 · 명령 Edge Function 'yut')
    _yt = _ilu.spec_from_file_location('yut_install', HERE + '/../packs/yut/integration/apply_to_lingopet.py'); _YT = _ilu.module_from_spec(_yt); _yt.loader.exec_module(_YT)
    html = _YT.patch_index(html, YUT_API)
    # 300단계: 클럽 팩 — 팩의 설치기(packs/club/integration/install_club.py)의 patch_html로 피크닉 네 번째 장소 연결 (윷놀이 연결 뒤: Pet·Cloud 지갑 자리를 씀)
    #   손 들기 그림은 이미 싣는 assets/pet-pickup/를 같이 씀 (팩의 pickup/ 복사본은 같은 파일이라 싣지 않음)
    _cl = _ilu.spec_from_file_location('club_install', HERE + '/../packs/club/integration/install_club.py'); _CL = _ilu.module_from_spec(_cl); _cl.loader.exec_module(_CL)
    html = _CL.patch_html(html); _tag = '<script src="assets/club/pickup/pickup.js"></script>\n'; assert html.count(_tag) == 1; html = html.replace(_tag, '')
    # 300단계: 클럽 룰렛 팩 — 설치기(packs/club/integration/install_roulette.py)의 html로 피크닉 클럽 자료·가격·스크립트 연결 (club.js·picnic-club.js·furniture.json은 팩 원본에 이미 반영)
    _rl = _ilu.spec_from_file_location('rl_install', HERE + '/../packs/club/integration/install_roulette.py'); _RL = _ilu.module_from_spec(_rl); _rl.loader.exec_module(_RL)
    html = _RL.html(html, json.load(open(HERE + '/../packs/club/assets/club/furniture.json', encoding='utf-8')))
    # 300단계: 고스톱(맞고) — Play Games 목록의 윷놀이 아래 한 칸 + 게임 창 (packs/gostop/integration/install_gostop.py)
    _gs = _ilu.spec_from_file_location('gs_install', HERE + '/../packs/gostop/integration/install_gostop.py'); _GS = _ilu.module_from_spec(_gs); _gs.loader.exec_module(_GS)
    html = _GS.html(html)
    _om = _ilu.spec_from_file_location('omok_install', HERE + '/../packs/omok/integration/install_omok.py'); _OM = _ilu.module_from_spec(_om); _om.loader.exec_module(_OM)
    html = _OM.html(html)      # 오목: Play Games 목록의 고스톱 옆 한 칸 + 게임 창 (친구 대국은 다음 단계에서 연결)
    _lc = _ilu.spec_from_file_location('lc_install', HERE + '/../packs/lingocard/integration/install_lingocard.py'); _LC = _ilu.module_from_spec(_lc); _lc.loader.exec_module(_LC)
    html = _LC.html(html)      # 303단계: 링고카드 — Play Games 목록의 오목 아래 한 칸 + 게임 창 + 친구 대전(2~4인) 초대 카드
    shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT + '/icons')
    open(OUT + '/index.html', 'w', encoding='utf-8').write(html)
    webp_assets()
    shutil.copytree(HERE + '/../packs/display_cabinets/assets/display-cabinets', OUT + '/assets/display-cabinets')      # 295단계: 진열장 그림 18장 + manifest.json (같은 경로 · 서비스 워커 지문에 들어감)
    L = files(); missing = [f for f in L if not os.path.exists(HERE + '/' + f)]; assert not missing, missing
    for f in L: os.makedirs(os.path.dirname(OUT + '/' + f), exist_ok=True); shutil.copy2(HERE + '/' + f, OUT + '/' + f)
    shutil.copytree(HERE + '/../packs/wardrobe/assets/wardrobe', OUT + '/assets/wardrobe')
    shutil.copytree(HERE + '/../packs/room_idle_hd/assets/room-idle-hd', OUT + '/assets/room-idle-hd')      # 방 대기 512 원화 6장 (카피바라·판다 두 단계, 레서판다·흰 푸들 청년기) — 옷을 입지 않았을 때만 방이 씀
    shutil.copytree(HERE + '/../packs/room_doors/assets/room-doors', OUT + '/assets/room-doors')      # 테마별 현관문·화장실문 18세트 (manifest.json + 테마마다 front.png·bath.png, 336×688) — 같은 경로 · 서비스 워커 지문에 들어감
    shutil.copytree(HERE + '/../packs/hamster_care/assets/hamster-care', OUT + '/assets/hamster-care', ignore=shutil.ignore_patterns('poses'))      # 햄스터 돌봄: 사료그릇 12·자세 시트 8·주전자·좌표·재생 코드
    shutil.copytree(HERE + '/../packs/room_motion/assets/room-motion', OUT + '/assets/room-motion')      # 22종 먹기·마시기·장난감 모션: 좌표(landmarks.js)·메시 재생(mesh.js)·유아기 입 그림 22장 — 유아기 22종 원화는 room-idle-hd
    shutil.copytree(HERE + '/../packs/hamster_sandbath/assets/hamster-sand-bath', OUT + '/assets/hamster-sand-bath')      # 햄스터 모래 욕조 모션: 골든·정글리안 × 유아·청년 시트 4장 + motion.js (Sand Bath 가구를 누르면 재생, 수치 변화 0)
    shutil.copytree(HERE + '/../packs/room_feed/assets/room-feed', OUT + '/assets/room-feed')
    for _art in ('hamster-toys-v1', 'deco-hd-v1', 'deco-hd-v2'):
        shutil.copytree(os.path.abspath(HERE + '/../../assets/' + _art), OUT + '/assets/' + _art)
    # Full reviewed pet cels and fallback motion manifests are kept alongside the served game.
    shutil.copytree(os.path.abspath(HERE + '/../../assets/trial'), OUT + '/assets/trial')      # 22종 × 2단계 밥 먹기·물 마시기 시트 88장 (1024², 8컷) + frames.json(입·발 기준) + player.js — 시트는 지금 펫 것만 그때그때 받음
    shutil.copytree(HERE + '/../packs/village/assets/village', OUT + '/assets/village')      # 내 섬마을: 섬 지도·지도 아이콘·집 외관 18장 (512² 투명, 아래 중앙 기준) — manifest.json은 팩에 보관용
    shutil.copytree(HERE + '/../packs/farm/assets/farm', OUT + '/assets/farm')      # 감자밭: 밭 그림 · 상점 아이콘 · 두더지 · 펫 서 있는 그림 44 + 동작 시트 396 (펫 그림은 밭에 들어갈 때 받아 둠)
    shutil.copytree(HERE + '/../packs/club/assets/club', OUT + '/assets/club', ignore=shutil.ignore_patterns('pickup'))      # 300단계: 클럽 (배경·가구 72·펫 시트 44·음악)
    shutil.copy2(HERE + '/../packs/club/Club_Music.mp3', OUT + '/assets/club/club-loop.mp3')
    shutil.copytree(HERE + '/../packs/grad_frames/assets/graduation-frames', OUT + '/assets/graduation-frames')      # 300단계: 졸업 액자 18종 (그림 webp · 마스크 png · manifest)
    for _f in glob.glob(OUT + '/assets/graduation-frames/art/*.png'): os.remove(_f)      # 원본 PNG는 팩에만 (배포는 webp)
    shutil.copytree(HERE + '/../packs/grammar_places/assets/grammar', OUT + '/assets/grammar')      # 300단계: 장소 문법 (장면 28장 · 문제 JSON)
    shutil.copytree(HERE + '/../packs/bathroom/assets/bathroom', OUT + '/assets/bathroom')      # 300단계: 화장실 (모듈 2·JSON 3·교체형 그림·펫 44장) — 들어갈 때 지금 펫·장착 그림만 받음
    _mj = json.load(open(OUT + '/assets/club/music.json', encoding='utf-8')); _mj['fallback'] = 'club-loop.mp3'; open(OUT + '/assets/club/music.json', 'w', encoding='utf-8').write(json.dumps(_mj, ensure_ascii=False, indent=2) + '\n')
    shutil.copytree(HERE + '/../packs/omok/game', OUT + '/omok/game')      # 오목 (판·알 22종 흑백·착수음·규칙 엔진)
    shutil.copytree(HERE + '/../packs/lingocard/game', OUT + '/lingocard/game')      # 303단계: 링고카드 (규칙 엔진·화면·튜토리얼 — 그림·소리는 앱의 포토카드·윷놀이 것을 씀)
    shutil.copytree(HERE + '/../packs/gostop/game', OUT + '/gostop/game')      # 300단계: 고스톱 (판 그림 49 · 확대 그림 49 · 소리 6 · 규칙 엔진)
    shutil.copytree(HERE + '/../packs/yut/game', OUT + '/yut/game')      # 273단계: 윷놀이 (게임 화면·그림·소리)
    for f in ('host.mjs', 'host.css'): shutil.copy2(HERE + '/../packs/yut/integration/' + f, OUT + '/yut/' + f)
    # 12.77.6: 앱 언어 — 게임 창(iframe)이 따로 불러 쓰는 lang.js (엔진 + 대조표). 앱 본체에는 같은 파일들이 들어 있음.
    _ld = HERE + '/../src/'
    _lf = ['lang.js'] + sorted(os.path.basename(x) for x in glob.glob(_ld + 'lang_dict_*.js'))
    open(OUT + '/lang.js', 'w', encoding='utf-8').write('\n'.join(open(_ld + x, encoding='utf-8').read() for x in _lf))      # 272단계: 테마 옷 (catalog·fit·garments·renderer·app)
    for f in os.listdir(HERE + '/siteicons'):
        if os.path.isdir(HERE + '/siteicons/' + f): shutil.copytree(HERE + '/siteicons/' + f, OUT + '/icons/' + f)      # 126단계: 펫별 아이콘 (icons/pets/)
        else: shutil.copy2(HERE + '/siteicons/' + f, OUT + '/icons/' + f)
    for f in ('supabase.js', 'supabase-LICENSE.txt', 'privacy.html'):      # 226단계: 구글 로그인(Supabase) · 개인정보처리방침
        if os.path.exists(S + f): shutil.copy2(S + f, OUT + '/' + f)
    subprocess.run(['python3', HERE + '/conj_say.py'], check=True, stdout=subprocess.DEVNULL)      # 269단계: 활용 연습에서 읽어 주는 말 (WaveNet 목록)
    # 209단계: 파일 내용 지문 — 서비스 워커가 바뀐 파일만 다시 받게 (업데이트마다 그림·소리를 전부 지우지 않음)
    import hashlib
    HS = {}
    for root_, _d, fs in os.walk(OUT):
        for f in fs:
            p = os.path.relpath(os.path.join(root_, f), OUT)
            if p in ('index.html', 'sw.js', 'version.txt', '_headers', 'manifest.webmanifest') or p.startswith('yut/') or p.startswith('gostop/') or p.startswith('omok/') or p.startswith('lingocard/'): continue      # 273단계: 윷놀이는 서비스 워커가 건드리지 않음
            HS[p] = hashlib.md5(open(os.path.join(root_, f), 'rb').read()).hexdigest()[:10]
    open(OUT + '/sw.js', 'w').write(open(S + 'sw.js').read().replace('__VER__', ver + '-' + time.strftime('%Y%m%d%H%M')).replace('__HASHES__', json.dumps(HS, separators=(',', ':'))))
    from pathlib import Path as _P      # 272단계: 옷 파일은 미리 받아 둠 (오프라인에서도 처음 입히는 옷이 보이게) — 팩의 patch_worker
    _sw = _P(OUT + '/sw.js'); _sw.write_text(_WR.patch_worker(_sw.read_text(encoding='utf-8'), sorted(p for p in _P(OUT + '/assets/wardrobe').rglob('*') if p.is_file()), _P(OUT)), encoding='utf-8')
    _hc = sorted('assets/room-idle-hd/' + p.name for p in _P(OUT + '/assets/room-idle-hd').glob('*.png')) + sorted('assets/hamster-care/' + p.relative_to(OUT + '/assets/hamster-care').as_posix() for p in _P(OUT + '/assets/hamster-care').rglob('*') if p.is_file()) + ['assets/room-motion/landmarks.js', 'assets/room-motion/mesh.js', 'assets/room-motion/feeding-placement.js', 'assets/room-feed/player.js', 'assets/room-feed/frames.json'] + sorted('assets/hamster-sand-bath/' + p.name for p in _P(OUT + '/assets/hamster-sand-bath').iterdir() if p.is_file()) + ['bowl2/sb-' + k + '-bottle.webp' for k in ('natural', 'antique', 'princess', 'space')] + sorted('assets/room-doors/' + p.relative_to(OUT + '/assets/room-doors').as_posix() for p in _P(OUT + '/assets/room-doors').rglob('*') if p.is_file()) + sorted('assets/' + pack +'/' + p.name for pack in ('hamster-toys-v1', 'deco-hd-v1') for p in _P(OUT + '/assets/' + pack).glob('*.webp'))
    _sw.write_text(_sw.read_text(encoding='utf-8').replace('const keyOf = ', '/* hamster care assets */\nPRE.push(...' + json.dumps(_hc, separators=(',', ':')) + ');\n/* end hamster care assets */\nconst keyOf = ', 1), encoding='utf-8')
    _vl = sorted('assets/village/' + p.relative_to(OUT + '/assets/village').as_posix() for p in _P(OUT + '/assets/village').rglob('*') if p.is_file() and p.name not in ('manifest.json', 'ground-mask.png'))      # 섬 지도·집 외관: 오프라인에서도 지도가 열리게 미리 받아 둠
    _sw.write_text(_sw.read_text(encoding='utf-8').replace('const keyOf = ', '/* village assets */\nPRE.push(...' + json.dumps(_vl, separators=(',', ':')) + ');\n/* end village assets */\nconst keyOf = ', 1), encoding='utf-8')
    _fm = sorted('assets/farm/' + d + '/' + p.relative_to(OUT + '/assets/farm/' + d).as_posix() for d in ('field', 'shop') for p in _P(OUT + '/assets/farm/' + d).rglob('*') if p.is_file())      # 밭·상점 그림은 미리 받아 둠 (펫 그림은 밭에 들어갈 때 현재 펫 것만)
    _sw.write_text(_sw.read_text(encoding='utf-8').replace('const keyOf = ', '/* farm assets */\nPRE.push(...' + json.dumps(_fm, separators=(',', ':')) + ');\n/* end farm assets */\nconst keyOf = ', 1), encoding='utf-8')
    _sw.write_text(_YT.patch_worker(_sw.read_text(encoding='utf-8')), encoding='utf-8')      # 273단계: yut/·api/yut/는 저장본에 넣지 않음
    _sw.write_text(_sw.read_text(encoding='utf-8').replace("p.startsWith('yut/')) return;", "p.startsWith('yut/') || p.startsWith('lingocard/')) return;"), encoding='utf-8')
    import subprocess as _SP      # 282단계: 발바닥 보석함 팩 — 팩의 설치기를 만든 사이트에 그대로 실행 (index.html·sw.js 연결 + assets/paw-jewel-box/)
    _pj = _SP.run(['python3', '-I', HERE + '/../packs/paw_jewel_box/install_paw_jewel_box.py', OUT], capture_output=True, text=True)
    if _pj.returncode: raise SystemExit('paw jewel box: ' + (_pj.stderr or _pj.stdout).strip())
    # 바닷가·산속 캠핑장 18테마 (가구 133상품·파도·모닥불·편지병·꽃게·별똥별·환경음) — 팩의 설치기를 만든 사이트에 그대로 실행 (index.html·sw.js 연결 + assets/picnic-nature/)
    _pn = _SP.run(['python3', '-I', HERE + '/../packs/picnic_nature/runtime/install_picnic.py', OUT], capture_output=True, text=True)
    if _pn.returncode: raise SystemExit('picnic nature: ' + (_pn.stderr or _pn.stdout).strip())
    # 12.77.5: 목·어깨 패치(LingoPet_NeckFix_22x2) — 패치 설치기(apply.cjs)가 붙이는 캐시 이름 꼬리표를 빌드에서도 똑같이 붙임 (설치기 재검사 '변경 예정 0개')
    import re as _re
    import hashlib as _hl
    _rk = _hl.md5(open(OUT + '/assets/wardrobe/renderer.js', 'rb').read()).hexdigest()[:10]      # 설치기와 같은 지문 형식 (MD5 앞 10자리 — sw.js에서는 캐시 키로만 쓰임)
    _swt = _re.sub(r"(const V = 'kt-[^']+?)(?:-neck-[a-f0-9]{12})?'", r"\1-neck-1c4250a51021'", _sw.read_text(encoding='utf-8'), count=1)
    _swt, _n = _re.subn(r'("assets/wardrobe/renderer\.js":")[0-9a-f]{8,64}(")', lambda m: m.group(1) + _rk + m.group(2), _swt)
    assert _n >= 1, 'neck patch: renderer.js cache key ' + str(_n)      # 공통 목록 + 옷 팩 목록, 두 곳 모두 같은 지문으로
    _sw.write_text(_swt, encoding='utf-8')
    # 모래 욕조: 보석함 설치기가 붙인 '키보드로 누르기' 블록에 모래 욕조도 포함 (Enter·Space·보조기기 클릭 → tapFurn1 → playSandBath)
    _ih = open(OUT + '/index.html', encoding='utf-8').read()
    _old = """        if (it.jewelTheme) {
          el.tabIndex = 0;
          el.setAttribute('role', 'button');
          el.setAttribute('aria-label', 'Open ' + it.name);
          el.setAttribute('aria-haspopup', 'dialog');
"""
    _new = """        const sandTray = sp === 'hamster' && (it.line === 'sandbath' || id === 'ham.sandbath');
        if (it.jewelTheme || sandTray) {
          el.tabIndex = 0;
          el.setAttribute('role', 'button');
          el.setAttribute('aria-label', (sandTray ? 'Use ' : 'Open ') + it.name);
          if (!sandTray) el.setAttribute('aria-haspopup', 'dialog');
"""
    assert _ih.count(_old) == 1, 'sand bath: keyboard anchor ' + str(_ih.count(_old))
    _um = "    function unmount() { window.LPGPTArtTurn?.stop('unmount'); window.LingoPetPawBox?.close({ silent: true }); stopClip(); if (E) { cancelAnimationFrame(E.bubbleRaf||0);clearTimeout(E.bt); if (E.accOff)"
    if _um not in _ih: _um = "    function unmount() { window.LingoPetPawBox?.close({ silent: true }); stopClip(); if (E) { if (E.accOff)"
    assert _ih.count(_um) == 1, 'sand bath: unmount anchor ' + str(_ih.count(_um))      # 방을 나가면 모래 욕조 모션을 바로 끊음
    open(OUT + '/index.html', 'w', encoding='utf-8').write(_ih.replace(_old, _new, 1).replace(_um, _um.replace('if (E.accOff)', 'E.sandBathAbort?.abort(); if (E.accOff)'), 1))
    # 미니 플라잉 디스크는 모든 동물에서 없앰 (상점·인벤토리·착용 모두) → 놀이 그림 44장·플레이어 팩은 더 이상 넣지 않음 (팩 파일은 packs/flying_disc에 그대로)
    shutil.copy2(S + 'manifest.webmanifest', OUT + '/manifest.webmanifest')
    open(OUT + '/_headers', 'w').write('/\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n/sw.js\n  Cache-Control: no-cache\n/manifest.webmanifest\n  Cache-Control: no-cache\n/version.txt\n  Cache-Control: no-cache\n')
    open(OUT + '/version.txt', 'w').write(ver + '\n')      # 160단계: 켜 둔 홈 화면 앱이 새 버전을 알아보는 표
    z = os.path.join(os.path.dirname(OUT), f'lingopet-website-v{ver}.zip')
    if os.path.exists(z): os.remove(z)
    with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as Z:
        for root, _, fs in os.walk(OUT):
            for f in sorted(fs): p = os.path.join(root, f); Z.write(p, os.path.relpath(p, OUT))
    n = sum(len(fs) for _, _, fs in os.walk(OUT)); size = sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(OUT) for f in fs)
    print(json.dumps({'version': ver, 'app_files': len(L) + 1, 'total_files': n, 'MB': round(size / 1e6, 1), 'zip': z, 'zipMB': round(os.path.getsize(z) / 1e6, 1)}))
main()

