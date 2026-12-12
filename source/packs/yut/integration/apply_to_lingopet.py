"""Install the Yut frontend into the static LingoPet checkout. Python 3.9+."""
import argparse
import json
import re
import shutil
from pathlib import Path
from urllib.parse import urlsplit

PACKAGE = Path(__file__).resolve().parents[1]
HERE = Path(__file__).resolve().parent


def replace_once(text, anchor, replacement, name):
    if text.count(anchor) != 1:
        raise ValueError(f'{name}: source layout changed. Inspect the current implementation before applying.')
    return text.replace(anchor, replacement, 1)


WALLET = '''      yutWallet(uid, total) {
        if (!ready || !S.dog || !S.profile || !uid || !Number.isSafeInteger(total) || total < 0) return;
        const credits = S.yutCredits || (S.yutCredits = {});
        const delta = total - Number(credits[uid] || 0);
        if (delta <= 0) return;
        const t = now();
        PetCore.coinDay(S, delta, t);
        S.coins.balance += delta; S.coins.earned = (S.coins.earned || 0) + delta;
        S.ledger.unshift({ t, d: delta, w: '윷놀이 승리' });
        S.ledger.length = Math.min(S.ledger.length, 200);
        credits[uid] = total;
        commit('coins', delta); emit('coin-fx', delta);
      },
'''
SCREEN = '''  const YutGames = {
    id: 'ko-play-games',
    mount(v) {
      Shell.title('Play Games'); Shell.back(() => Shell.go(Hub)); v.classList.add('scroll');
      const wrap = h('section','hub');
      wrap.innerHTML = `<button class="tile-card hub-card yut-card" type="button"><span class="yut-card-art"><img src="yut/game/assets/pets/maltese.webp" alt=""></span><span class="tx"><b>윷놀이</b></span><span class="go">${ICON.go}</span></button>`;
      wrap.querySelector('.yut-card').addEventListener('click', async () => { Sound.tap(); (await setupYut()).open(); });
      { const hc = h('button', 'tile-card hub-card hail-card', `<span class="hail-art" aria-hidden="true"><i></i><i></i><i></i></span><span class="tx"><b>한글 우박</b></span><span class="go">${ICON.go}</span>`); hc.type = 'button'; hc.addEventListener('click', () => { Sound.tap(); Shell.go(Hail.Lobby); }); wrap.appendChild(hc); }      // 293단계
      v.appendChild(wrap);
    },
  };
  let yutReady;
  function setupYut() {
    if (!yutReady) yutReady = import('./yut/host.mjs').then(({attachHost}) => attachHost({
      apiBase: __YUT_API__,
      accountId: () => Cloud.user?.id || null,
      getToken: () => Cloud.yutToken(),
      onAccount: f => Cloud.onChange(f),
      getProfile: () => ({ name: Rank.mine().nick || Pet.S.dog?.name || '친구', pet: Pet.S.dog?.breed || 'maltese' }),
      rewardTotal: () => Cloud.yutTotal(),
      applyWallet: (id, total) => { if (Cloud.user?.id === id) Pet.yutWallet(id, total); },
      soundOn: () => Sound.sfxOn,
      channel: (name, opts) => Cloud.channel(name, opts), dropChannel: ch => Cloud.dropChannel(ch),      // 반응(킬킬·아놔·대박)은 실시간 방송으로
      reward: (id, amount) => { try { const k = 'yut:ai:' + new Date().toISOString().slice(0, 10), n = +(Pet.kv.get(k) || 0); if (n >= 10) return 0; const r = Pet.judge('yut-ai:' + id, 'bonus', 'yut', 'Yut', amount); if (r && r.ok) { Pet.kv.set(k, n + 1); return amount; } } catch (e) { /* 무시 */ } return 0; },      // AI전 이기면 코인 (우박과 같이 하루 10번까지)
      onClosed: () => { if (app.dataset.screen !== 'ko-play-games') Shell.go(YutGames); },      // 링고펫 304: 게임 종료·첫 화면에서 뒤로 → 게임 목록 (옛 292: 펫 방)
    })).catch(e => { yutReady = null; throw e; });
    return yutReady;
  }
'''
FRIEND = '''${!isMe && r.rel === 'friend' ? `<span class="yut-friend-state" data-yut-friend="${rEsc(r.user_id)}"><small>상태 확인 중</small><button type="button" hidden>윷놀이</button></span>` : ''}'''      # 링고펫 275: 단추 글자는 짧게


def patch_index(source, api):
    # Group changes before writing. Updated app builds with different anchors stay intact.
    if '/* LingoPet Yut integration */' in source:
        engine = re.search(r'(    if \(!yutReady\) yutReady = import\(.*?\n      apiBase: )[^\n]+,', source)
        if not engine:
            raise ValueError('Existing Yut launch configuration differs from this package.')
        return source[:engine.start()] + engine[1] + json.dumps(api) + ',' + source[engine.end():]
    edits = [
        ('</head>', '<link rel="stylesheet" href="yut/host.css">\n</head>', 'head'),
        ('      now, pauses, view, settleIfEnded, judge, later,', WALLET + '      now, pauses, view, settleIfEnded, judge, later,', 'Pet wallet'),
        ('    return { on, start, signIn, signOut, tap, label, G, push, wipe,', '''    async function yutToken() {
      if (!user) return null;
      const c = await client(), {data, error} = await c.auth.getSession();
      if (error || data?.session?.user?.id !== user?.id) return null;
      return data.session.access_token;
    }
    const yutTotal = () => rpc('yut_my_total', {});
    return { yutToken, yutTotal, on, start, signIn, signOut, tap, label, G, push, wipe,''', 'Cloud session'),
        ('''<i>${fmt(r.xp)} XP</i></small></span>
            <span class="rk-pet''', '''<i>${fmt(r.xp)} XP</i></small>''' + FRIEND + '''</span>
            <span class="rk-pet''', 'Friends rows'),      # 링고펫 279: rk-pet 뒤에 하얀 개 표시(wp)가 붙을 수 있음
        ('  const Hub = {', '  /* LingoPet Yut integration */\n' + SCREEN.replace('__YUT_API__', json.dumps(api)) + '  const Hub = {', 'Korean games'),
        ('''<button class="tile-card hub-card rd ko-rd" type="button"><span class="hb-big" lang="ko">읽기</span><span class="tx"><b>Reading</b></span><span class="go">${ICON.go}</span></button>''', '''<button class="tile-card hub-card rd ko-rd" type="button"><span class="hb-big" lang="ko">읽기</span><span class="tx"><b>Reading</b></span><span class="go">${ICON.go}</span></button>
        <button class="tile-card hub-card yut-menu" type="button"><span class="hb-big" lang="ko">놀이</span><span class="tx"><b>Play Games</b></span><span class="go">${ICON.go}</span></button>''', 'Reading menu'),
        ('''      wrap.querySelector('.ko-rd').addEventListener''', '''      wrap.querySelector('.yut-menu').addEventListener('click', () => { Sound.tap(); Shell.go(YutGames); });
      wrap.querySelector('.ko-rd').addEventListener''', 'Play Games route'),
        ('    Shell.go(Start);      //', "    setupYut().catch(e => console.warn('윷놀이 연결', e));\n    Shell.go(Start);      //", 'boot'),
    ]
    if api is None:      # 링고펫 273단계: 게임 서버가 아직 없음 → 한 기기에서만 (친구 줄 상태·앱 시작 때 연결은 넣지 않음)
        edits = [e for e in edits if e[2] not in ('Friends rows', 'boot')]
    for anchor, replacement, name in edits:
        source = replace_once(source, anchor, replacement, name)
    return source


def patch_worker(source):
    if '/* LingoPet Yut routing */' in source:
        return source
    anchor = "  const p = rel(u);\n  if (p === 'version.txt'"
    # Keep private API out of the shared PWA cache. Never overwrite the host app shell with the iframe HTML.
    return replace_once(source, anchor, "  const p = rel(u);\n  /* LingoPet Yut routing */\n  if (p.startsWith('api/yut/') || p.startsWith('yut/')) return;\n  if (p === 'version.txt'", 'PWA fetch')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('checkout', type=Path, help='Directory containing LingoPet index.html and sw.js')
    parser.add_argument('--api-base', default='/api/yut', help='Same-origin /api/yut proxy or HTTPS API URL')
    parser.add_argument('--check', action='store_true', help='Validate the host source without writing')
    args = parser.parse_args()
    url = urlsplit(args.api_base)
    if args.api_base != '/api/yut' and not (url.scheme == 'https' and url.hostname and not url.username and not url.password and not url.query and not url.fragment and url.path.rstrip('/') == '/api/yut'):
        parser.error('--api-base must be /api/yut or https://HOST/api/yut')
    repo = args.checkout.resolve()
    index, worker = repo / 'index.html', repo / 'sw.js'
    try:
        html = patch_index(index.read_text(), args.api_base.rstrip('/'))
        sw = patch_worker(worker.read_text())
    except (OSError, ValueError) as e:
        parser.exit(1, str(e) + '\n')
    if not args.check:
        folder = repo / 'yut'; folder.mkdir(exist_ok=True)
        shutil.copytree(PACKAGE / 'game', folder / 'game', dirs_exist_ok=True)
        for name in ['host.mjs','host.css']:
            shutil.copy2(HERE / name, folder / name)
        for path, updated in [(worker, sw), (index, html)]:
            if path.read_text() != updated:
                temp = path.with_suffix(path.suffix + '.yut-tmp'); temp.write_text(updated); temp.replace(path)
    print('확인 완료' if args.check else '윷놀이 화면 설치 완료')


if __name__ == '__main__':
    main()
