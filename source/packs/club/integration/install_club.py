"""Install the packaged assets and Club destination into the published, single-page LingoPet project."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import tempfile


PACK = Path(__file__).resolve().parents[1]
FAMILIES = {
    'mirrorball': ('미러볼', 'Mirror Ball', [.490, .004], .165),
    'stage': ('댄스 무대', 'Dance Stage', [.280, .805], .44),
    'machine': ('카지노 머신', 'Slot Machine', [.851, .738], .192),
    'pole': ('폴대', 'Dance Pole', [.626, .885], .156),
}


def literal(data):
    return json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')


def unique(text, before, after):
    if text.count(before) != 1:
        raise ValueError('Cannot identify this integration point uniquely: ' + before[:100])
    return text.replace(before, after, 1)


def destination():
    catalog = json.loads((PACK / 'assets/club/furniture.json').read_text(encoding='utf-8'))
    themes = {v['id']: v for v in catalog['themes']}
    families = {k: {'name': {'ko': ko, 'en': en}, 'kind': 'play', 'ground': at, 'w': width}
                for k, (ko, en, at, width) in FAMILIES.items()}
    items = []
    seen = set()
    for item in catalog['items']:
        family, theme = item['fam'], item['theme']
        if family == 'roulette': continue      # 300: 룰렛은 install_roulette.html이 따로 등록
        if family not in families or theme not in themes or (theme, family) in seen:
            raise ValueError('Unexpected club item: ' + item['id'])
        seen.add((theme, family))
        l, t, r, b = item['bounds']
        ground = [(l+r)/2, t] if family == 'mirrorball' else item['ground']
        items.append({'id':item['id'], 'fam':family, 'theme':theme, 'themeName':themes[theme]['name'],
                      'tier':item['tier'], 'img':'assets/club/'+item['art']['base'],
                      'bounds':item['bounds'], 'ground':ground})
    if len(seen) != len(themes)*4 or len(themes) != 18:
        raise ValueError('Incomplete club inventory')
    return {'name':{'ko':'클럽','en':'Club'}, 'bg':'assets/club/background.webp', 'size':[1536,1024],
            'fam':families, 'items':items, 'props':[]}


START = '/* LingoPet Club destination v1 */'
END = '/* End LingoPet Club destination */'
MOUNT = """
          if (dest === 'club') {
            clubHost = window.LingoPetClubHost.mount({
              view:v, visit:w, Pet, C, Shell, Room, Baby, Sound, AudioHub, breedOf, icons:IC,
              openShop:()=>openShop('club'),
              makeWallet:()=>{      // 잭팟머신: 누를 때마다 30%로 잭팟 → 10코인 (하루 10번까지)
                const key=()=>'club:jackpot:'+new Date().toISOString().slice(0,10), used=()=>{ try { return +(Pet.kv.get(key())||0); } catch(e) { return 99; } };
                const bal=()=>({balance:Pet.S.coins.balance,awarded:false,amount:0,day:new Date().toISOString().slice(0,10)});
                return {read:async()=>bal(),
                        spin:()=>used()<10&&Math.random()<0.30,
                        claim:async()=>{
                          const id='jp'+Date.now().toString(36)+Math.random().toString(36).slice(2,8), r=Pet.judge('club-jackpot:'+id,'bonus','club','Club Jackpot',10);
                          if(!r||!r.ok) return bal();
                          try { Pet.kv.set(key(),used()+1); } catch(e) { /* 무시 */ }
                          return Object.assign(bal(),{awarded:true,amount:10});
                        }};
              }
            });
            return;
          }
"""
WALLET = """
      clubWalletSync(report) {
        const user=GRAD_TRY?'local:practice':(Cloud.user?.id || (mode==='guest'?'local:device':null));
        if (!ready || !S.profile || !S.dog || !user || report.uid!==user) throw Error('Club account changed');
        const delta=window.LingoPetClubReward.project(S,report,PetCore);
        if (delta) commit('coins',delta);
        return S.coins.balance;
      },
      clubMirror(id,on) {
        const item=PicnicCore.ITEM[id];
        if (!ready || item?.dest!=='club' || item.fam!=='mirrorball' || !PicnicCore.placedAt(S,id)) return;
        const scene=PicnicCore.ensure(S).scene.club;
        (scene.mirrors || (scene.mirrors={}))[id]=!!on;
        commit('picnic');
      },
"""


def patch_html(text):
    data = START+"\n  if (!PICNIC_DATA.order.includes('club')) PICNIC_DATA.order.push('club');\n  PICNIC_DATA.dest.club="+literal(destination())+";\n  "+END
    if START in text:
        if text.count(START)!=1 or text.count(END)!=1 or text.count('window.LingoPetClubHost.mount(')!=1:
            raise ValueError('Partial previous Club installation. Compare the Club integration before applying.')
        head, rest = text.split(START,1)
        return head+data+rest.split(END,1)[1]
    tag = '<!-- LingoPet Club -->\n<link rel="stylesheet" href="assets/club/picnic-club.css">\n'
    for name in ('reward.js','club.js','pickup/pickup.js','picnic-club.js'):
        tag += '<script src="assets/club/'+name+'"></script>\n'
    text = unique(text,'</head>',tag+'</head>')
    text = unique(text,'  const PicnicCore = (() => {','  '+data+'\n  const PicnicCore = (() => {')
    core_start = text.index('  const PicnicCore =')
    api_start = text.index('  const Picnic =',core_start)
    core = text[core_start:api_start]
    core = unique(core,'    function price(id) {',
                  "    PRICE.club = { mirrorball: PRICE.beach.mat, stage: PRICE.beach.parasol, machine: PRICE.beach.chair, pole: PRICE.beach.sandcastle };\n    function price(id) {")
    core = unique(core,"v.dest === 'yard' ?",'v.themeName ?')
    text = text[:core_start]+core+text[api_start:]
    text = unique(text,"const NAME = { yard: 'Yard', beach: 'Beach', camp: 'Campground' };",
                  "const NAME = { yard: 'Yard', beach: 'Beach', camp: 'Campground', club: 'Club' };")
    text = unique(text,"['camp', 'Camp']];\n    function placeChips", "['camp', 'Camp'], ['club','Club']];\n    function placeChips")
    text = unique(text, "['yard', 'beach', 'camp'].forEach((dk) =>", "['yard', 'beach', 'camp', 'club'].forEach((dk) =>")
    text = unique(text,"      yutWallet(uid, total) {",WALLET+"      yutWallet(uid, total) {")
    text = unique(text,"return { yutToken, yutTotal,", "return { yutToken, yutTotal, clubDaily: (claim,zone,id,uid) => rpc('lingopet_club_wallet',{p_claim:claim,p_zone:zone,p_request:id,p_expected:uid}),")
    start = text.index('    const Scene =',text.index('  const Picnic ='))
    end = text.index('      return screen;',start)
    scene=text[start:end]
    scene=unique(scene,'      let st = null;','      let clubHost=null;\n      let st = null;')
    scene=unique(scene,'          const dest = w.dest;','          const dest = w.dest;'+MOUNT)
    scene=unique(scene,'        unmount() {','        unmount() {\n          if (clubHost) { clubHost.destroy(); clubHost=null; return; }')
    return text[:start]+scene+text[end:]


def patch_worker(text, assets):
    hashes={name:hashlib.sha256(content).hexdigest()[:16] for name,content in sorted(assets.items())}
    block='/* LingoPet Club cache */\nconst clubHashes='+literal(hashes)+';\nObject.assign(H,clubHashes);\nPRE.push(...Object.keys(clubHashes));\n/* End LingoPet Club cache */\n'
    pattern=r'/\* LingoPet Club cache \*/.*?/\* End LingoPet Club cache \*/\n'
    stripped=re.sub(pattern,'',text,flags=re.S)
    output=unique(stripped,'const BASE = new URL(self.registration.scope).pathname;',block+'const BASE = new URL(self.registration.scope).pathname;')
    digest=hashlib.sha256(block.encode()).hexdigest()[:12]
    version=re.search(r"const V = '([^']+)'",output)
    if not version:raise ValueError('Unrecognized service worker cache revision')
    old=version.group(1)
    return unique(output,"const V = '"+old+"'", "const V = '"+re.sub(r'-club-[0-9a-f]{12}$','',old)+'-club-'+digest+"'")


def write_file(path,data):
    path.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent,delete=False) as f:
        tmp=Path(f.name)
        try:
            f.write(data)
            f.flush()
            if hasattr(os, 'fchmod'):
                os.fchmod(f.fileno(),0o644)
        except BaseException:
            tmp.unlink(missing_ok=True);raise
    try:os.replace(tmp,path)
    finally:tmp.unlink(missing_ok=True)


def install(target,check=False):
    target=target.resolve()
    assets={p.relative_to(PACK).as_posix():p.read_bytes() for p in (PACK/'assets/club').rglob('*') if p.is_file()}
    assets['assets/club/club-loop.mp3']=(PACK/'Club_Music.mp3').read_bytes()
    music_key='assets/club/music.json'
    music=json.loads(assets[music_key])
    music['fallback']='club-loop.mp3'
    assets[music_key]=(json.dumps(music,ensure_ascii=False,indent=2)+'\n').encode('utf-8')
    for key in ['background.webp','club.js','reward.js','pickup/pickup.js','pickup/manifest.json','pickup/hands.webp','picnic-club.js','picnic-club.css','pets.json','club-loop.ogg','furniture.json']:
        if 'assets/club/'+key not in assets:raise ValueError('Package missing '+key)
    updates={}
    for name,content in assets.items():
        dest=target/name
        if dest.is_file():
            if dest.read_bytes()==content:continue
            raise ValueError('A different file already exists at '+name+'. Merge it before applying this art pack.')
        updates[name]=content
    html=(target/'index.html').read_bytes()
    worker=(target/'sw.js').read_bytes()
    for name,old,new in [('sw.js',worker,patch_worker(worker.decode('utf-8'),assets)),('index.html',html,patch_html(html.decode('utf-8')))]:
        if old!=new.encode('utf-8'):updates[name]=new.encode('utf-8')
    if not check:
        for name,value in updates.items():write_file(target/name,value)
    print(f"{'Would update' if check else 'Updated'} {len(updates)} files in {target}")


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('project',type=Path);p.add_argument('--check',action='store_true')
    args=p.parse_args()
    try:install(args.project,args.check)
    except (ValueError,OSError) as e:p.exit(1,'Club integration: '+str(e)+'\n')
