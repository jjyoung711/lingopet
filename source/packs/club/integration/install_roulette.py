"""Add the roulette to an existing LingoPet Club installation. Run with --check for a dry run."""
from pathlib import Path
import argparse
import hashlib
import json
import os
import re
import tempfile

PACK = Path(__file__).resolve().parents[1]
CLUB = Path('assets/club')
MODULE = CLUB / 'roulette'


def replace_once(text, old, new):
    if new in text:
        return text
    if text.count(old) != 1:
        raise ValueError('Unrecognized Club integration point: ' + old[:65])
    return text.replace(old, new, 1)


def engine(text):
    text = replace_once(text, "'stage','machine','pole'];", "'stage','machine','pole','roulette'];")
    text = replace_once(text, 'const defaults={', 'const defaults={\n    roulette:{x:.13,y:.62,w:.175,h:.31},')
    text = replace_once(text, "if(i.fam==='machine')reelPanel(ctx,i,s);", """if(i.fam==='machine')reelPanel(ctx,i,s);
      if(i.fam==='roulette'){
        const p=i.point(i.item.rig.center);
        window.LingoPetRoulette.drawDial(ctx,p.x*W,p.y*H,i.item.rig.radius*i.side,s.reduced?0:-s.clock*.85,[],{hub:true});
      }""")
    text = replace_once(text, 'if(active||Object.values(mirrors).some(Boolean)&&!opts.reduced)', "if(active||(!opts.reduced&&(Object.values(mirrors).some(Boolean)||room.items.some(i=>i.fam==='roulette'))))")
    return replace_once(text, 'let origin=latest?.foot||pos;', """if(item.fam==='roulette'){cancel();options.onRoulette?.(item,room);return true;}
      let origin=latest?.foot||pos;""")


def host(text):
    text=replace_once(text, 'let noticeTimer=0', 'let roulette=null,rouletteLoad=0,rouletteManifest=null;\n    let noticeTimer=0')
    text=replace_once(text, '    function boxes(){', """    async function openRoulette(item){
      const ticket=++rouletteLoad,p=profile();
      try{
        const manifest=rouletteManifest||(rouletteManifest=await json('roulette/manifest.json'));
        if(dead||ticket!==rouletteLoad||!live()||edit||!scene().items[item.id])return;
        roulette?.close();
        roulette=window.LingoPetRoulette.open({theme:item.item.theme,breed:p.breed,age:p.age,
          manifest,host:sec,resolve:path=>idOf('roulette/'+path),sound:()=>Sound.sfxOn!==false && Sound.on!==false,
          onClose:()=>{roulette=null;}});
        await roulette.ready;
      }catch(err){if(!dead)showAssetError(err);}
    }
    function boxes(){""")
    text=replace_once(text, 'image:picture,wallet,settings:', 'image:picture,wallet,onRoulette:openRoulette,settings:')
    text=replace_once(text, 'const token=++revision,list=entries(),p=profile();','++rouletteLoad;roulette?.close();\n      const token=++revision,list=entries(),p=profile();')
    return replace_once(text, 'if(dead)return;dead=true;++revision;++buildSeq;', 'if(dead)return;dead=true;++rouletteLoad;roulette?.close();++revision;++buildSeq;')


def catalog(items, manifest):
    for name,skin in manifest['themes'].items():
        itemid='club.'+name+'.roulette'
        box=skin['bounds']
        item=dict(id=itemid,theme=name,fam='roulette',art={'base':'roulette/art/'+name+'.webp'},
                  bounds=box,ground=[.49405,box[3]],rig={'center':[skin['cx']/336,skin['cy']/336],'radius':89/336},tier=skin['tier'])
        existing=next((v for v in items if v['id']==itemid),None)
        if existing is None:items.append(item)
        elif existing!=item:raise ValueError('Conflicting roulette item '+itemid)


def html(text, furniture):
    tag='<link rel="stylesheet" href="assets/club/roulette/roulette.css">\n<script src="assets/club/roulette/roulette.js"></script>\n'
    if tag not in text:
        text=replace_once(text,'<script src="assets/club/club.js">', tag+'<script src="assets/club/club.js">')
    match=re.search(r'PICNIC_DATA\.dest\.club\s*=\s*',text)
    if not match:raise ValueError('Missing installed Club destination in index.html')
    start=match.end()
    data,used=json.JSONDecoder().raw_decode(text[start:])
    data['fam']['roulette']={'name':{'ko':'룰렛','en':'Prize Wheel'},'kind':'play','ground':[.13,.62],'w':.175}
    themes={v['id']:v for v in furniture['themes']}
    ids={v['id'] for v in data['items']}
    for row in furniture['items']:
        if row['fam']=='roulette' and row['id'] not in ids:
            data['items'].append({**{k:row[k] for k in ['id','fam','theme','tier','bounds','ground']},
                'themeName':themes[row['theme']]['name'],'img':'assets/club/'+row['art']['base']})
    text=text[:start]+json.dumps(data,ensure_ascii=False,separators=(',',':'))+text[start+used:]
    return replace_once(text,'    function price(id) {','    PRICE.club.roulette = PRICE.club.stage;\n    function price(id) {')


def worker(text, changes):
    start='/* LingoPet Roulette cache */';end='/* End LingoPet Roulette cache */'
    text=re.sub(re.escape(start)+'.*?'+re.escape(end)+'\n','',text,flags=re.S)
    hashes={p.as_posix():hashlib.sha256(content).hexdigest()[:16] for p,content in sorted(changes.items()) if p.parts[0]=='assets'}
    block=start+'\nconst rouletteHashes='+json.dumps(hashes,separators=(',',':'))+';\nObject.assign(H,rouletteHashes);\nfor(const p of Object.keys(rouletteHashes))if(!PRE.includes(p))PRE.push(p);\n'+end+'\n'
    key='const BASE = new URL(self.registration.scope).pathname;'
    text=replace_once(text,key,block+key)
    if not re.search(r"const V = '[^']+'",text):raise ValueError('Unrecognized offline cache version')
    digest=hashlib.sha256(block.encode()).hexdigest()[:12]
    return re.sub(r"(const V = ')([^']+)(')",lambda m:m[1]+re.sub(r'-roulette-[0-9a-f]{12}$','',m[2])+'-roulette-'+digest+m[3],text,count=1)


def install(root, check=False):
    files={p.relative_to(PACK):p.read_bytes() for p in (PACK/MODULE).rglob('*') if p.is_file()}
    manifest=json.loads(files[MODULE/'manifest.json'])
    path=CLUB/'furniture.json';furniture=json.loads((root/path).read_bytes());catalog(furniture['items'],manifest)
    files[path]=json.dumps(furniture,ensure_ascii=False,separators=(',',':')).encode()
    for name,fn in [(CLUB/'club.js',engine),(CLUB/'picnic-club.js',host),(Path('index.html'),lambda s:html(s,furniture))]:
        files[name]=fn((root/name).read_text(encoding='utf-8')).encode()
    sw=Path('sw.js')
    if (root/sw).is_file():files[sw]=worker((root/sw).read_text(encoding='utf-8'),files).encode()
    changed=[name for name,content in files.items() if not (root/name).exists() or (root/name).read_bytes()!=content]
    if not check:
        for name in changed:
            target=root/name;target.parent.mkdir(parents=True,exist_ok=True)
            with tempfile.NamedTemporaryFile(dir=target.parent,delete=False) as f:
                f.write(files[name]);f.flush()
                if hasattr(os,'fchmod'):os.fchmod(f.fileno(),0o644)
            os.replace(f.name,target)
    return changed

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('project',type=Path);parser.add_argument('--check',action='store_true')
    args=parser.parse_args()
    try:print(('Would update ' if args.check else 'Updated ')+str(len(install(args.project,args.check)))+' files.')
    except (OSError,ValueError) as err:parser.exit(1,str(err)+'\n')
