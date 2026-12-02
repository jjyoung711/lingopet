import {createGame, roll, move, legalMoves, throwFromStrength, NODES, EDGES, RESULT_NAMES, NAKBANG_STRENGTH} from './rules.mjs';
import {createNetwork} from './network.mjs';

const $ = selector => document.querySelector(selector);
const hostQuery = new URLSearchParams(location.search);
let host = null;
try {
  if (window.parent !== window && hostQuery.has('host')) host = window.parent.LingoPetYut;
} catch { /* An untrusted cross-origin frame cannot access the host profile. */ }
const hostMode = hostQuery.has('host');
const colors = [
  ['#ce836b','#f5e7dc','#351c12'], ['#80a18b','#e8efdf','#172b1d'],
  ['#d1a64e','#f6edd2','#33270d'], ['#9e90b6','#eee8f3','#281e34']
];
const defaultPets = ['maltese','giraffe','hamster','sloth'];
const defaultNames = ['말티즈','기린','골든햄스터','나무늘보'];
let roster = defaultPets.map((id,i)=>({id,name:defaultNames[i],src:'assets/pets/'+id+'.webp'}));
try {
  const response = await fetch('./assets/pets/roster.json');
  if (response.ok) {
    const records = await response.json();
    if (Array.isArray(records) && records.length) roster = records;
  }
} catch { /* The four standard pets also work from a minimal package. */ }
const pets = new Map(roster.map(p=>[p.id,p]));
function pet(id){return pets.get(id) || roster[0];}
function esc(value){return String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function img(id,cls=''){const p=pet(id);return '<img class="'+cls+'" src="'+esc(p.src)+'" alt="" draggable="false">';}
function styleFor(index){const c=colors[index % 4];return '--player:'+c[0]+';--player-wash:'+c[1]+';--player-ink:'+c[2];}
function readSetting(key,fallback){try{return localStorage.getItem('lingopet.yut.'+key) ?? fallback;}catch{return fallback;}}
function saveSetting(key,value){try{localStorage.setItem('lingopet.yut.'+key,value);}catch{/* Private browsing. */}}
let mode='local', playerCount=2, chosen=[...defaultPets], localState=null, shown=null;
let net=null, snapshot=null, netPet=readSetting('pet','maltese'), netName=readSetting('name','');
let source=null, busy=false, requesting=false, epoch=0, lastRev=-1, roomKey='', transition=Promise.resolve();
let eventText='', lastRoll=null, lastInviteKey='', selectedPetSlot=null, playingGesture=null;
let volumeOn=readSetting('sound',host?.soundOn?.()===false?'off':'on')==='on', audioCtx=null;
const cueBuffers=new Map(), soundNames=['throw','clack','landing','move','no-move','stack','capture','nakbang','backdo','finish','victory','defeat','invite'];
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const soundIcon=on=>'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/>'+ (on?'<path d="M15 8c3 2 3 6 0 8m3-11c5 4 5 10 0 14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>':'<path d="m16 9 5 6m0-6-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>')+'</svg>';
function paintSound(){const b=$('#sound');b.innerHTML=soundIcon(volumeOn);b.setAttribute('aria-pressed',String(volumeOn));b.setAttribute('aria-label',volumeOn?'효과음 끄기':'효과음 켜기');b.title=b.getAttribute('aria-label');}
function unlockAudio(){
  if(!volumeOn)return;
  try{
    if(!audioCtx){
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!AC)return;
      audioCtx=new AC();
      for(const name of soundNames)cueBuffers.set(name,fetch('./assets/audio/'+name+'.wav').then(r=>r.ok?r.arrayBuffer():null).then(buf=>buf?audioCtx.decodeAudioData(buf):null).catch(()=>null));
    }
    if(audioCtx.state!=='running')audioCtx.resume().catch(()=>{});
  } catch {/* Audio is optional on muted or restricted devices. */}
}
async function cue(name,gain=.78){
  if(!volumeOn||!audioCtx)return;
  const buffer=await cueBuffers.get(name);
  if(!buffer || !volumeOn || audioCtx.state!=='running')return;
  const player=audioCtx.createBufferSource(),level=audioCtx.createGain();player.buffer=buffer;
  level.gain.value=gain;player.connect(level);level.connect(audioCtx.destination);player.start();
}
document.addEventListener('pointerdown',unlockAudio,{passive:true});
document.addEventListener('keydown',unlockAudio);
$('#sound').onclick=()=>{volumeOn=!volumeOn;saveSetting('sound',volumeOn?'on':'off');paintSound();if(volumeOn){unlockAudio();cue('move',.5);}};
paintSound();
function flash(message){$('#feedback').textContent=message || '';}
function dialog(title,body){
  const el=$('#dialog');
  $('#dialog-body').innerHTML='<div class="dialog-header"><h2>'+esc(title)+'</h2><button type="button" class="dialog-close" id="close-dialog" aria-label="닫기">×</button></div>'+body;
  $('#close-dialog').onclick=()=>el.close();
  if(!el.open)el.showModal();
}
$('#dialog').addEventListener('click',event=>{if(event.target!==event.currentTarget)return;const r=event.currentTarget.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)event.currentTarget.close();});
$('#rules-button').onclick=()=>dialog('놀이 방법','<div class="rule-table"><span>도 · 1칸</span><span>개 · 2칸</span><span>걸 · 3칸</span><span>윷 · 4칸</span><span>모 · 5칸</span><span>백도 · 뒤로 1칸</span></div><div class="dialog-body-text"><p><strong>윷 던지기</strong><br>손바닥의 윷을 잡고 위로 밀어 던지세요. 너무 세게 던져 윷이 방석 밖으로 나가면 낙방이에요. 버튼이나 Enter 키로도 던질 수 있어요.</p><p><strong>던지고 바로 움직이기</strong><br>결과가 나오면 먼저 말을 옮겨요. 윷·모는 한 번, 상대 말을 잡으면 한 번 더 던져요. 모로 잡으면 두 번이 쌓여요. 이동할 말이 없거나 낙방이면 그 던지기만 소모해요.</p><p><strong>업기와 지름길</strong><br>같은 편이 만난 칸에서는 함께 다녀요. 업힌 말은 잡히거나 완주할 때도 한 묶음이에요. 윗모서리나 가운데에 멈추면 다음에 가능한 길을 고를 수 있어요.</p><p><strong>완주와 백도</strong><br>종점에 정확히 닿아야 완주해요. 백도는 방금 온 길로 한 칸 물러나요. 도로 출발해 바로 백도가 나오면 종점으로 돌아와 완주해요.</p><p><strong>승리</strong><br>말 네 개를 먼저 완주시키면 승리해요. 온라인 경기에서 이기면 승자에게 100코인이 지급돼요.</p></div>');
function localPlayers(){return chosen.slice(0,playerCount).map((id,i)=>({id:'p'+(i+1),name:'참가자 '+(i+1),pet:id}));}
function myTurn(){return !!shown && (mode==='local'||(snapshot?.connected&&snapshot?.self?.id===shown.players[shown.turn].id));}
function activeMoves(){return shown && shown.phase==='move' && myTurn()&&!busy&&!requesting ? legalMoves(shown):[];}
function pickButton(slot,id,label,i){return '<button class="pet-pick" data-pick="'+slot+'" style="'+styleFor(i)+'" aria-label="'+esc(label+' 말 바꾸기, 현재 '+pet(id).name)+'">'+img(id)+'<span class="pick-name"><small>'+esc(label)+'</small><strong>'+esc(pet(id).name)+'</strong></span><span class="chev" aria-hidden="true">⌄</span></button>';}
function openPicker(slot){
  selectedPetSlot=slot;const selected=slot==='net'?netPet:chosen[Number(slot)];
  dialog('펫 말 고르기','<div class="pet-grid">'+roster.map(p=>'<button class="pet-option" aria-pressed="'+(selected===p.id)+'" data-pet="'+esc(p.id)+'">'+img(p.id)+'<span>'+esc(p.name)+'</span></button>').join('')+'</div>');
  $('#dialog-body .pet-grid').onclick=e=>{const b=e.target.closest('[data-pet]');if(!b)return;if(selectedPetSlot==='net'){netPet=b.dataset.pet;saveSetting('pet',netPet);}else chosen[Number(selectedPetSlot)]=b.dataset.pet;$('#dialog').close();render();};
}
function position(node){const {x,y}=NODES[node];return 'left:'+x+'%;top:'+y+'%';}
function boardBase(){
  $('#routes').innerHTML=EDGES.map(([a,b])=>'<line class="route" x1="'+NODES[a].x+'" y1="'+NODES[a].y+'" x2="'+NODES[b].x+'" y2="'+NODES[b].y+'"/>').join('');
  const majors=new Set(['o5','o10','o15','center','home']);
  $('#node-layer').innerHTML=Object.keys(NODES).map(k=>'<i class="dot '+(majors.has(k)?'major ':'')+k+'" style="'+position(k)+'"></i>').join('')+'<span class="node-name" style="left:86%;top:92%">출발 · 종점</span>';
}
const places={o5:'첫 모서리',o10:'둘째 모서리',o15:'셋째 모서리',center:'가운데',home:'종점',reserve:'출발 대기'};
function placeName(id){if(places[id])return places[id];if(id.startsWith('o'))return '바깥길 '+id.slice(1)+'칸';return (id.startsWith('a')?'첫':'둘째')+' 지름길 '+id.slice(1)+'칸';}
function groupMarkup(player,i,ids,pos,selectable,moving=false){
  const n=ids.length;
  const locs=n===1?[[3,0,94]]:n===2?[[0,24,73],[24,-4,76]]:n===3?[[0,25,67],[31,22,67],[18,-14,70]]:[[0,31,60],[36,31,60],[1,-2,60],[35,-5,60]];
  const inside='<i class="token-base"></i>'+locs.map(([x,y,size])=>'<img src="'+esc(pet(player.pet).src)+'" alt="" style="left:'+x+'%;top:'+y+'%;width:'+size+'%;height:'+size+'%">').join('')+(n>1?'<span class="pile-count">×'+n+'</span>':'');
  const cls='board-piece'+(selectable?' pickable':'')+(moving?' pawn-moving':'');
  const attr=' class="'+cls+'" data-origin="'+esc(pos)+'" data-owner="'+esc(player.id)+'" style="'+position(pos)+';'+styleFor(i)+'"';
  const label=esc(player.name+' '+pet(player.pet).name+' '+n+'마리, '+placeName(pos));
  return selectable?'<button'+attr+' aria-label="'+label+'">'+inside+'</button>':'<span'+attr+' role="img" aria-label="'+label+'">'+inside+'</span>';
}
function rackSlots(player,pos){const n=player.tokens?.filter(t=>t.pos===pos).length ?? (pos==='reserve'?4:0);return '<span class="rack-pets" aria-label="'+n+'개">'+Array.from({length:4},(_,i)=>'<i class="rack-slot">'+(i<n?img(player.pet):'')+'</i>').join('')+'</span>';}
function showBoard(){
  let players=shown?.players ?? (mode==='online'&&snapshot?.room?.members?.length ? snapshot.room.members : mode==='online'&&snapshot?.self ? [snapshot.self] : localPlayers());
  const choices=activeMoves(), origins=new Set(choices.map(m=>m.from));
  $('#piece-layer').innerHTML=players.map((p,i)=>{
    const groups=new Map();for(const token of p.tokens || [])if(NODES[token.pos]){if(!groups.has(token.pos))groups.set(token.pos,[]);groups.get(token.pos).push(token.id);}
    return [...groups].map(([node,ids])=>groupMarkup(p,i,ids,node,origins.has(node)&&shown?.players[shown.turn]?.id===p.id)).join('');
  }).join('');
  $('#racks').innerHTML=players.map((p,i)=>{
    const canEnter=origins.has('reserve')&&shown?.players[shown.turn].id===p.id;
    const reserve=canEnter?'<button class="rack-region enter-rack" aria-label="출발 대기 중인 새 말 선택"><span>출발</span>'+rackSlots(p,'reserve')+'</button>':'<div class="rack-region"><span>출발</span>'+rackSlots(p,'reserve')+'</div>';
    return '<div class="rack '+(shown && shown.turn===i?'active':'')+'" style="'+styleFor(i)+'"><div class="rack-head"><i class="player-dot"></i><strong>'+esc(p.name)+'</strong>'+(mode==='online'&&p.id===snapshot?.self?.id?'<span class="rack-me">나</span>':'')+'</div><div class="rack-regions">'+reserve+'<div class="rack-region"><span>완주</span>'+rackSlots(p,'finished')+'</div></div></div>';
  }).join('');
  const activeSource=source ?? (origins.size===1?[...origins][0]:null);
  const visibleChoices=activeSource===null?[]:choices.filter(m=>m.from===activeSource);
  $('#target-layer').innerHTML=visibleChoices.map(m=>'<button class="node-target" style="'+position(m.to)+'" data-move="'+esc(m.id)+'" title="'+esc(placeName(m.to))+'" aria-label="'+esc(placeName(m.to)+'로 이동')+'">↗</button>').join('');
}
boardBase();
$('#racks').onclick=e=>{if(e.target.closest('.enter-rack')){source='reserve';showBoard();showMoves();}};
$('#piece-layer').onclick=e=>{const b=e.target.closest('button[data-origin]');if(!b)return;source=b.dataset.origin;showBoard();showMoves();};
$('#target-layer').onclick=e=>{const b=e.target.closest('[data-move]');if(b)doMove(b.dataset.move);};
function setupUI(){
  const tabs=hostMode&&!host?.apiBase?'':'<div class="mode-tabs"><button id="mode-local" aria-pressed="'+(mode==='local')+'">한 기기에서</button><button id="mode-online" aria-pressed="'+(mode==='online')+'">온라인 친구</button></div>';
  if(mode==='local')return '<h2 class="panel-title">함께 놀기</h2>'+tabs+'<div class="field-row"><span class="field-label">참가 인원</span><div class="count-buttons" aria-label="참가 인원">'+[2,3,4].map(n=>'<button id="count-'+n+'" data-count="'+n+'" aria-pressed="'+(n===playerCount)+'">'+n+'명</button>').join('')+'</div></div><div class="setup-players">'+localPlayers().map((p,i)=>pickButton(i,p.pet,p.name,i)).join('')+'</div><button class="primary" id="start-local">게임 시작</button>';
  if(!snapshot?.connected)return '<h2 class="panel-title">함께 놀기</h2>'+tabs+(hostMode?'<p class="hint">링고펫 친구의 접속 상태를 확인하고 게임에 초대해요.</p><button class="primary" id="connect">친구 목록 열기</button>':'<p class="hint">같은 서버에 접속한 참가자끼리 초대할 수 있어요.</p><div class="net-identity"><label class="online-label">내 이름<input class="field-input" id="net-name" maxlength="24" placeholder="이름 입력" value="'+esc(netName)+'" autocomplete="off"></label>'+pickButton('net',netPet,'내 말',0)+'</div><button class="primary" id="connect">친구 목록 열기</button>');
  return '<h2 class="panel-title">온라인 놀이터</h2>'+tabs+lobbyUI();
}
function lobbyUI(){
  const room=snapshot.room, self=snapshot.self, isHost=room?.hostId===self.id;
  const pending=room?.pending || [],members=room?.members || [];
  const friends=snapshot.friends || [],invites=snapshot.invites || [];
  const inviteList=invites.map(inv=>'<div class="invite-line"><span><strong>'+esc(inv.fromName)+'</strong>님의 윷놀이 초대</span><div class="invite-actions"><button class="small-button accept" data-id="'+esc(inv.id)+'">수락</button><button class="text-button reject" data-id="'+esc(inv.id)+'">거절</button></div></div>').join('');
  const memberList=room?'<h3 class="section-name">참가자 '+members.length+' / 4</h3>'+members.map(p=>'<div class="member-line"><span class="member-name">'+img(p.pet,'tiny-pet')+'<span>'+esc(p.name)+'</span></span><span class="muted">'+(p.id===room.hostId?'방장':'참가자')+(p.id===self.id?' · 나':'')+'</span></div>').join(''):'';
  const friendList=friends.map(f=>{
    const isMember=members.some(p=>p.id===f.id),invited=pending.includes(f.id),canInvite=(!room||isHost)&&!isMember&&f.online&&!invited&&members.length+pending.length<4;
    return '<div class="friend-row"><span class="friend-name">'+img(f.pet,'tiny-pet')+'<span>'+esc(f.name)+'</span><i class="presence '+(f.online?'online':'')+'"></i><small class="muted">'+(f.online?'온라인':'오프라인')+'</small></span><button class="small-button invite-friend" data-id="'+esc(f.id)+'" '+(canInvite?'':'disabled')+'>'+(isMember?'참가 중':invited?'초대 보냄':'초대')+'</button></div>';
  }).join('') || '<p class="hint">아직 친구가 접속하지 않았어요.</p>';
  return '<div class="online-room-panel"><div class="panel-head"><span class="turn-who"><i class="presence online"></i>'+esc(self.name)+'</span><button class="text-button" id="disconnect">접속 종료</button></div>'+inviteList+memberList+'<h3 class="section-name">친구</h3>'+friendList+(room?(isHost?'<button class="primary" id="start-net" '+(members.length<2?'disabled':'')+'>게임 시작</button>':'<p class="hint">방장이 게임을 시작할 때까지 기다려 주세요.</p>')+'<button class="text-button" id="leave-room">방 나가기</button>':'')+'</div>';
}
function optionsLabel(m){
  const origin=m.from==='reserve'?'새 말':placeName(m.from);
  const route=m.route==='shortcut'?'지름길':m.route==='outer'?'바깥길':'';
  const ending=m.finished?'완주':m.captured.length?'잡기':m.stacked.length?'업기':'';
  return origin+' → '+(route?route+' · ':'')+placeName(m.to)+(ending?' · '+ending:'');
}
function showMoves(){
  const el=$('#move-panel'),choices=activeMoves();
  if(!choices.length){el.innerHTML='';return;}
  const displayed=source!==null?choices.filter(m=>m.from===source):choices;
  el.innerHTML='<p class="move-prompt">'+(source===null&&new Set(choices.map(m=>m.from)).size>1?'출발할 말이나 윷판 위의 말을 고르세요.':'윷판의 화살표나 아래 이동 버튼을 누르세요.')+'</p><div class="move-choices">'+displayed.map(m=>'<button class="move-choice" data-move="'+esc(m.id)+'">'+esc(optionsLabel(m))+'</button>').join('')+(source!==null?'<button class="text-button" id="all-moves">다른 말 보기</button>':'')+'</div>';
}
$('#move-panel').onclick=e=>{const b=e.target.closest('button');if(b?.dataset.move)doMove(b.dataset.move);if(b?.id==='all-moves'){source=null;showBoard();showMoves();}};
function stateSummary(state){
  const last=state.last;if(!last||last.type==='start')return '';
  const p=state.players.find(p=>p.id===last.playerId), n=p?.name || '';
  const value=RESULT_NAMES[last.result?.kind] || '';
  if(last.type==='pass')return n+' · '+value+' · '+(last.reason==='nakbang'?'방석 밖으로 나갔어요.':'이동할 수 있는 말이 없어요.');
  if(last.type==='roll')return n+' · '+value+(last.bonus?' · 던지기 +1':'');
  const m=last.move;if(!m)return '';
  const action=m.finished?'완주했어요!':m.captured.length?'상대 말을 잡았어요! 던지기 +1':m.stacked.length?'같은 편 말을 업었어요.':placeName(m.to)+'에 도착했어요.';
  return n+' · '+value+' · '+action;
}
function playUI(){
  const p=shown.players[shown.turn],mine=myTurn();
  if(shown.phase==='over'){
    const winner=shown.players.find(p=>p.id===shown.winner),won=mode==='local'||winner.id===snapshot?.self?.id;
    return '<img class="result-art" src="./assets/'+(won?'victory':'defeat')+'.webp" alt="'+(won?'승리':'패배')+'"><h2 class="result-title">'+esc(winner.name)+' 승리!</h2><p class="result-copy">말 네 마리가 모두 종점에 도착했어요.</p>'+(mode==='online'&&won?'<p class="result-sub">승리 보상 · 100코인</p>':'')+'<button class="primary" id="new-game">놀이터로 돌아가기</button>';
  }
  const turnLabel=mode==='online'?(mine?'내 차례':p.name+'님의 차례'):p.name+' 차례';
  const title=busy?'윷놀이 중…':shown.phase==='move'?(RESULT_NAMES[shown.pending.kind]+'! '+(mine?'말을 옮겨요':'말을 옮기는 중')):turnLabel;
  const blurb=busy?'':shown.phase==='move'?(mine?'':p.name+'님의 이동을 기다려요.'):(mine?'':p.name+'님이 윷을 던질 차례예요.');
  return '<div class="turn-top"><span class="turn-who" style="'+styleFor(shown.turn)+'"><i class="player-dot"></i>'+esc(p.name)+' · '+esc(pet(p.pet).name)+'</span><button class="text-button" id="exit-game">나가기</button></div><h2 class="turn-heading" aria-live="polite">'+esc(title)+'</h2>'+(blurb?'<p class="turn-blurb">'+esc(blurb)+'</p>':'')+'<div class="turn-top" style="margin:9px 0 0"><span class="turn-chip">남은 던지기 '+shown.remainingThrows+'회</span></div>'+(eventText?'<p class="turn-summary" aria-live="polite">'+esc(eventText)+'</p>':'');
}
function setTrayUI(){
  const visible=shown && shown.phase!=='over';$('#toss-wrap').hidden=!visible;
  if(!visible)return;
  const canThrow=shown.phase==='roll'&&myTurn()&&!busy&&!requesting;
  const tray=$('#tray');tray.classList.toggle('live',canThrow);tray.setAttribute('aria-disabled',String(!canThrow));tray.tabIndex=canThrow?0:-1;
  $('#auto-throw').disabled=!canThrow;$('#auto-throw').hidden=!canThrow;
  $('#swipe-cue').hidden=!canThrow;$('#throw-help').textContent='';
  if(!busy){if(canThrow || (shown.phase==='roll'&&!lastRoll))idleScene();else if(lastRoll)settledScene(lastRoll);}
}
function render(){
  $('.controls').classList.toggle('choosing-move',shown?.phase==='move'&&!busy);
  $('#control-panel').innerHTML=shown?playUI():setupUI();
  $('#subtitle').textContent='';
  showBoard();showMoves();setTrayUI();
}
const stickFiles={flat:'./assets/stick-flat.webp',round:'./assets/stick-round.webp',back:'./assets/stick-back.webp'};
function faceFile(flat,i){return flat?(i===0?'back':'flat'):'round';}
function buildScene(palm){
  const scene=$('#throw-scene');
  scene.innerHTML=(palm?'<img class="palm" src="./assets/hand.webp" alt="">':'')+Array.from({length:4},(_,i)=>'<i class="stick-shadow" data-shadow="'+i+'"></i><img class="stick" data-stick="'+i+'" src="'+stickFiles[i===0?'back':'flat']+'" alt="">').join('');
  return {sticks:[...scene.querySelectorAll('.stick')],shadows:[...scene.querySelectorAll('.stick-shadow')],palm:scene.querySelector('.palm')};
}
function placeStick(el,shadow,x,ground,z,angle,spin,face){
  const s=Math.max(.2,Math.abs(Math.cos(spin)));
  const transform='translate(-50%, -50%) rotate('+angle+'deg)';
  el.style.left=(x*100)+'%';el.style.top=((ground-z)*100)+'%';
  el.style.transform=transform+' scaleX('+s+')';if(el.dataset.face!==face){el.dataset.face=face;el.src=stickFiles[face];}
  shadow.style.left=(x*100)+'%';shadow.style.top=(ground*100)+'%';shadow.style.transform=transform+' scale('+(1+.5*z)+')';shadow.style.opacity=String(Math.max(.08,.59-z*1.55));
}
function idleScene(){
  const scene=buildScene(true);$('#tray-label').textContent='윷 던지기';$('#power').hidden=true;
  scene.sticks.forEach((el,i)=>{placeStick(el,scene.shadows[i],.472+i*.023,.64-(i%2)*.012,.018,-15+i*8,0,i===0?'back':'flat');scene.shadows[i].style.opacity='0';});
}
function grip(power=0){
  const palm=$('#throw-scene .palm');if(!palm)return;palm.src='./assets/hand-grip.webp';
  palm.style.transform='translateY('+(-power*10)+'%) rotate('+(-power*4)+'deg)';
  $('#throw-scene').querySelectorAll('.stick,.stick-shadow').forEach(el=>el.style.visibility='hidden');
  $('#swipe-cue').hidden=true;$('#power').hidden=false;$('#power i').style.left=(power*100)+'%';
  $('#tray-label').textContent=power>=NAKBANG_STRENGTH?'너무 세요!':'손을 놓아 던지기';
}
function visualThrow(result,revision,owner){
  if(!result)return null;
  const key=[revision,owner,result.kind,...(result.faces||[]).map(Number)].join('/');
  let seed=2166136261;
  for(const c of key)seed=Math.imul(seed^c.charCodeAt(0),16777619);
  return {...result,visualSeed:seed>>>0};
}
function restingLayout(result){
  // Derive exactly the same landing on every screen, including a reconnect.
  let state=result.visualSeed??1;
  const random=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;};
  const lanes=[.185,.395,.605,.815];
  for(let i=3;i>0;i--){const j=Math.floor(random()*(i+1));[lanes[i],lanes[j]]=[lanes[j],lanes[i]];}
  // A lane exceeds a stick's greatest rotated width, even at the tallest tray ratio.
  return lanes.map(x=>({
    x:x+(random()-.5)*.022,y:.36+random()*.35,angle:(random()-.5)*46,
    turns:(random()<.5?-1:1)*(random()<.68?1:2),spin:2+Math.floor(random()*3),
    velocity:.95+random()*.1,offset:random()*.045
  }));
}
function settledScene(result){
  const s=buildScene(false),out=result.kind==='nakbang',layout=restingLayout(result);
  $('#power').hidden=true;$('#tray-label').textContent=RESULT_NAMES[result.kind];$('#swipe-cue').hidden=true;
  s.sticks.forEach((el,i)=>{const p=layout[i];placeStick(el,s.shadows[i],p.x,out?-1:p.y,0,p.angle,0,faceFile(result.faces?.[i],i));});
}
async function animateThrow(result,strength,serial){
  const s=buildScene(true),out=result.kind==='nakbang';$('#swipe-cue').hidden=true;$('#power').hidden=true;
  $('#tray-label').textContent='윷이 날아가요';$('#tray').classList.remove('live');$('#tray').setAttribute('aria-disabled','true');$('#auto-throw').disabled=true;
  s.palm.style.opacity='0.55';s.palm.style.transform='translateY(12%)';
  cue('throw');
  if(reduce()){await wait(120);if(serial===epoch){settledScene(result);cue(out?'nakbang':'landing');}return;}
  // Simulate vertical height in metres and project it onto the cloth plane.
  // Ballistic flight z = v*t - g*t²/2, then two smaller restitution bounces.
  const gravity=9.81, velocity=2.7+strength*1.15, flight=2*velocity/gravity;
  const drift=out?-.58:0;
  const throws=restingLayout(result).map(p=>({...p,y:out?(p.y-1.02+drift*.16):p.y,vel:velocity*p.velocity}));
  const start=performance.now();let clacked=false,landed=false;
  await new Promise(resolve=>{
    function frame(now){
      if(serial!==epoch){resolve();return;}
      const t=(now-start)/1000;
      if(!clacked&&t>flight*.34){cue('clack',.62);clacked=true;}
      if(!landed&&t>flight){cue(out?'nakbang':'landing',.75);landed=true;}
      s.palm.style.opacity=String(Math.max(0,.55-t*3));
      throws.forEach((p,i)=>{
        const time=Math.max(0,t-p.offset),duration=2*p.vel/gravity;
        const progress=Math.min(1,time/duration), rem=Math.max(0,time-duration);
        const restitution=.29, firstBounce=duration*restitution;
        const bounceTime=rem<=firstBounce?rem:rem-firstBounce;
        const bounceVelocity=rem<=firstBounce?p.vel*restitution:p.vel*restitution**2;
        const z=time<=duration?Math.max(0,p.vel*time-gravity*time*time/2):Math.max(0,bounceVelocity*bounceTime-gravity*bounceTime*bounceTime/2);
        const slide=Math.min(1,rem/.15)*.015;
        const x=(.475+i*.02)*(1-progress)+p.x*progress+(slide-.015)*(i-1.5);
        const y=.66*(1-progress)+p.y*progress;
        const angle=(-12+i*7)*(1-progress)+(p.angle+360*p.turns)*progress;
        const spin=progress*Math.PI*2*p.spin;
        const trueFace=!!result.faces?.[i],flat=Math.cos(spin)>=0?trueFace:!trueFace;
        placeStick(s.sticks[i],s.shadows[i],x,y,z*.48,angle,spin,faceFile(flat,i));
      });
      if(t<flight*1.55+.1)requestAnimationFrame(frame);else{settledScene(result);resolve();}
    }requestAnimationFrame(frame);
  });
}
async function animateMove(previous,next,serial){
  const m=next.last.move;if(!m)return;
  const i=next.players.findIndex(p=>p.id===m.playerId),p=next.players[i],from=m.from==='reserve'?'home':m.from;
  for(const el of $('#piece-layer').children)if(el.dataset.owner===String(p.id)&&el.dataset.origin===from)el.style.visibility='hidden';
  $('#piece-layer').insertAdjacentHTML('beforeend',groupMarkup(p,i,m.tokenIds,from,false,true));
  const actor=$('#piece-layer .pawn-moving');
  if(!actor)return;
  const compact=reduce();
  await wait(compact?0:28);
  for(const node of (compact?[m.to]:m.path)){
    if(serial!==epoch)return;
    actor.style.left=NODES[node].x+'%';actor.style.top=NODES[node].y+'%';cue('move',.34);await wait(compact?20:188);
  }
  if(serial!==epoch)return;
  if(m.finished)cue('finish');else if(m.captured.length)cue('capture');else if(m.stacked.length)cue('stack');
}
function resetScene(){
  epoch++;transition=Promise.resolve();lastRev=-1;roomKey='';busy=false;source=null;lastRoll=null;shown=null;localState=null;eventText='';playingGesture=null;
}
function enqueueState(next,key,strength=0.52,persistentThrow=null){
  if(!next)return;
  if(roomKey!==key){
    resetScene();roomKey=key;lastRev=next.revision;shown=next;eventText=stateSummary(next);lastRoll=visualThrow(next.pending || persistentThrow?.result,persistentThrow?.revision??next.revision,persistentThrow?.playerId??next.last?.playerId);render();return;
  }
  if(next.revision<=lastRev)return;
  lastRev=next.revision;const serial=epoch;
  transition=transition.then(async()=>{
    if(serial!==epoch)return;
    const prev=shown;busy=true;source=null;render();
    const last=next.last;
    if((last.type==='roll'||last.type==='pass')&&last.result){
      lastRoll=visualThrow(last.result,next.revision,last.playerId);await animateThrow(lastRoll,strength,serial);
      if(serial!==epoch)return;
      if(last.result.kind==='backdo')cue('backdo');if(last.reason==='no_move')cue('no-move');
      if(last.type==='pass')await wait(reduce()?80:470);
    }else if(last.type==='move'){
      lastRoll=visualThrow(last.result,next.revision-1,last.playerId);
      if(persistentThrow && prev?.revision<persistentThrow.revision && prev?.revision+1===persistentThrow.revision){
        await animateThrow(visualThrow(persistentThrow.result,persistentThrow.revision,persistentThrow.playerId),persistentThrow.strength,serial);
        if(serial!==epoch)return;
      }
      await animateMove(prev,next,serial);
    }
    if(serial!==epoch)return;
    shown=next;busy=false;eventText=stateSummary(next);render();
    if(next.phase==='over'){cue(mode==='local'||next.winner===snapshot?.self?.id?'victory':'defeat');}
  }).catch(err=>{if(serial===epoch){busy=false;shown=next;eventText=stateSummary(next);render();flash('화면을 다시 표시했어요.');}console.error(err);});
}
async function action(work){
  if(requesting)return;flash('');requesting=true;
  if(shown){$('#auto-throw').disabled=true;$('#tray').classList.remove('live');}
  try{await work();}
  catch(e){flash(e?.message||'다시 시도해 주세요.');}
  finally{requesting=false;if(!busy){if(shown)render();else if(mode==='online'&&snapshot?.connected)render();}}
}
function doThrow(power){
  if(!shown||shown.phase!=='roll'||!myTurn()||busy||requesting)return;
  unlockAudio();const strength=Math.min(1,Math.max(0,power));
  action(async()=>{
    if(mode==='online'){await net.roll(strength);return;}
    const next=roll(localState,throwFromStrength(strength));localState=next;enqueueState(next,'local',strength);await transition;
  });
}
function doMove(id){
  if(!activeMoves().some(m=>m.id===id))return;
  action(async()=>{
    if(mode==='online'){await net.move(id);return;}
    const next=move(localState,id);localState=next;enqueueState(next,'local');await transition;
  });
}
const tray=$('#tray');
function powerFor(event){
  if(!playingGesture)return 0;
  const distance=Math.max(0,playingGesture.startY-event.clientY),seconds=Math.max(.08,(performance.now()-playingGesture.time)/1000);
  const fraction=distance/Math.max(100,tray.getBoundingClientRect().height);
  return Math.min(1,Math.max(0, .95*fraction + Math.min(.44,.16*fraction/seconds)));
}
tray.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||!tray.classList.contains('live')||busy||requesting||e.button!==0)return;
  e.preventDefault();unlockAudio();playingGesture={id:e.pointerId,startY:e.clientY,time:performance.now()};
  tray.setPointerCapture(e.pointerId);grip(0);
});
tray.addEventListener('pointermove',e=>{if(playingGesture?.id===e.pointerId){e.preventDefault();grip(powerFor(e));}});
tray.addEventListener('pointerup',e=>{
  if(playingGesture?.id!==e.pointerId)return;
  const power=powerFor(e),distance=playingGesture.startY-e.clientY;playingGesture=null;
  if(tray.hasPointerCapture(e.pointerId))tray.releasePointerCapture(e.pointerId);
  if(distance<9){setTrayUI();return;}doThrow(power);
});
function cancelGesture(){if(playingGesture){playingGesture=null;setTrayUI();}}
tray.addEventListener('pointercancel',cancelGesture);tray.addEventListener('lostpointercapture',cancelGesture);
tray.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&!e.repeat){e.preventDefault();doThrow(.52);}});
$('#auto-throw').onclick=()=>doThrow(.52);
function incoming(next){
  const previous=snapshot;snapshot=next;
  if(mode!=='online')return;
  if(previous?.connected && !next.connected && shown){if(!busy)render();flash('연결이 끊겼어요. 다시 연결하는 중이에요.');return;}
  if(!previous?.connected && next.connected){flash('');if(shown&&!busy)render();}
  const invites=(next.invites||[]).map(inv=>inv.id).join(',');
  if(invites&&invites!==lastInviteKey)cue('invite');lastInviteKey=invites;
  const room=next.room;if(room?.state){
    enqueueState(room.state,room.id,room.lastThrow?.strength??.52,room.lastThrow);return;
  }
  const ended=!!shown;
  if(ended)resetScene();
  // Polls with unchanged lobbies shouldn't reset keyboard focus.
  if(ended||!previous||JSON.stringify([next.self,next.friends,next.invites,next.room,next.connected])!==JSON.stringify([previous.self,previous.friends,previous.invites,previous.room,previous.connected]))render();
  if(ended && previous?.room && !room)flash('게임이 종료되었어요.');
}
async function connectOnline(){
  if(hostMode && (!host || !await host.authenticated())){flash('온라인 윷놀이는 링고펫에 로그인한 뒤 이용할 수 있어요.');return;}
  let profile;
  if(hostMode){profile=await host.getProfile();if(!profile?.name)throw new Error('링고펫 프로필을 확인할 수 없어요.');}
  else{netName=($('#net-name')?.value ?? netName).trim();if(!netName){flash('친구에게 보일 이름을 입력해 주세요.');$('#net-name')?.focus();return;}saveSetting('name',netName);profile={name:netName,pet:netPet};}
  net ??= createNetwork({base:host?.apiBase??'/api/yut',getToken:host?()=>host.getToken():undefined,onChange:incoming,onError:err=>flash(err.message)});
  await net.connect(profile);render();
}
async function disconnectOnline(){if(net){await net.disconnect();net=null;}snapshot=null;lastInviteKey='';resetScene();render();}
function confirmExit(onConfirm){
  const networked=mode==='online'&&snapshot?.room?.status==='playing';
  dialog('게임을 나갈까요?','<p class="help-text">'+(networked?'나가면 모두의 현재 경기가 끝나고 승리 보상은 지급되지 않아요.':'진행 중인 게임을 종료하고 놀이터로 돌아가요.')+'</p><div class="dialog-actions"><button class="secondary" id="stay">계속 놀기</button><button class="primary" id="confirm-leave">게임 종료</button></div>');
  $('#stay').onclick=()=>$('#dialog').close();
  $('#confirm-leave').onclick=()=>{$('#dialog').close();action(onConfirm);};
}
function startLocal(){
  resetScene();const state=createGame(localPlayers());enqueueState(state,'local');localState=state;render();flash('');
}
$('#control-panel').addEventListener('input',e=>{if(e.target.id==='net-name')netName=e.target.value;});
$('#control-panel').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.pick!==undefined){openPicker(b.dataset.pick);return;}
  if(b.dataset.count){playerCount=Number(b.dataset.count);render();return;}
  if(b.id==='mode-local'){
    if(snapshot?.room){flash('먼저 현재 방에서 나가 주세요.');return;}
    mode='local';flash('');render();return;
  }
  if(b.id==='mode-online'){mode='online';render();flash('');if(hostMode&&!snapshot?.connected)action(connectOnline);return;}
  if(b.id==='start-local'){startLocal();return;}
  if(b.id==='connect'){action(connectOnline);return;}
  if(b.id==='disconnect'){action(disconnectOnline);return;}
  if(b.classList.contains('invite-friend')){action(()=>net.invite(b.dataset.id));return;}
  if(b.classList.contains('accept')||b.classList.contains('reject')){action(()=>net.respond(b.dataset.id,b.classList.contains('accept')));return;}
  if(b.id==='start-net'){action(()=>net.start());return;}
  if(b.id==='leave-room'){action(()=>net.leave());return;}
  if(b.id==='exit-game'){confirmExit(async()=>{if(mode==='online')await net.leave();else{resetScene();render();}});return;}
  if(b.id==='new-game'){action(async()=>{if(mode==='online')await net.leave();else{resetScene();render();}});}
});
if(hostMode){
  const returnButton=document.createElement('button');returnButton.className='quiet-button';returnButton.textContent='돌아가기';
  returnButton.onclick=()=>{const close=async()=>{if(net && snapshot?.room?.status==='playing')await net.leave();if(net)await net.disconnect();if(host?.close)host.close();else history.back();};if(shown?.phase && shown.phase!=='over')confirmExit(close);else action(close);};
  $('.top-actions').prepend(returnButton);
  const profile=await host?.getProfile?.();
  if(profile?.pet && pets.has(profile.pet))chosen[0]=profile.pet;
}
if(hostQuery.get('online')==='1'){mode='online';render();action(connectOnline);}else render();
