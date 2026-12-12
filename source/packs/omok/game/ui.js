(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const grid = $("points"), dialog = $("sheet"), body = $("sheet-body");
  const engine = window.OmokEngine;
  const pets = window.OMOK_PETS;
  const roster = new Map(pets.map(p => [p.id,p]));
  const query = new URLSearchParams(window.location.search);
  const SVG = "http://www.w3.org/2000/svg";
  const symbols = {
    back:'<path d="M15 5l-7 7 7 7"/>',
    close:'<path d="M6 6l12 12M18 6L6 18"/>',
    wave:'<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M15 8c3 2 3 6 0 8m3-11c5 4 5 10 0 14"/>',
    quiet:'<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="m16 9 5 6m0-6-5 6"/>'
  };
  function icon(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+symbols[name]+'</svg>';
  }
  const IC = {      // 윷놀이 대기실과 같은 아이콘
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    no: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    invite: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>'
  };
  function element(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }
  function button(label, cls, action, id) {
    const el = element("button", cls, label);
    el.type = "button";
    el.addEventListener("click", action);
    if (id) el.id = id;
    return el;
  }
  function picture(src, alt="", cls="") {
    const img = element("img", cls); img.src = src; img.alt = alt; img.draggable = false;
    return img;
  }
  function saved(key) {
    try { return localStorage.getItem("lingopet.omok."+key); } catch { return null; }
  }
  function save(key,value) {
    try { localStorage.setItem("lingopet.omok."+key,value); } catch { /* Optional offline preferences. */ }
  }
  const hostMode = query.has("host") && window.parent !== window;
  let host;
  if (hostMode) { try { host = window.parent.LingoPetOmok; } catch { /* Same origin required. */ } }
  const preset = query.get("pet") || saved("pet");
  let mine = roster.has(preset) ? preset : "maltese";
  let friend = "red_panda";
  let me = (query.get("name")||"내 펫").trim().slice(0,32)||"내 펫";
  let sound = saved("sound") !== "off";
  let ready = !hostMode, game = null, mode = "", mySide = 1, aiPet = "";
  let aiTimer = 0, resultTimer = 0, noticeTimer = 0, activePoint = null, pointer = null;
  // 친구 대국(서버가 판을 가짐): 서버 번호(rev)·기보(moves)를 그대로 받아 그리고, 내 수는 서버가 받아 준 뒤에야 돌이 놓임
  let net = null, room = null, online = false, oppName = "친구", oppGone = false, applied = 0, curGames = 0, resultFor = 0;
  let pendingCell = null, quietNext = false, againSent = false, linkDown = false, noEnterUntil = 0, lobbyKey = "", lobbyHadRoom = false, inviteEl = null, dismissedInvite = "";
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let keyboardPos = [7,7], sheetView = "", lastDialogFocus;
  const soundEffect = new Audio("assets/audio/place.wav");
  soundEffect.preload = "auto";
  const cells = [];
  const path = document.createElementNS(SVG,"svg");
  path.setAttribute("viewBox","0 0 100 100");path.setAttribute("aria-hidden","true");path.setAttribute("class","win-path");
  grid.before(path);
  const ink = side => side === 1 ? "흑돌" : "백돌";
  const owner = side => side === mySide ? me : mode === "ai" ? "AI" : mode === "online" ? oppName : "친구";
  const sidePet = side => side === mySide ? mine : mode === "ai" ? aiPet : friend;
  const stone = (side,id=sidePet(side)) => {
    const color=side===1?"black":"white";
    return roster.has(id) ? "assets/stones/"+color+"/"+id+".webp" : "assets/stones/"+color+"-base.webp";
  };
  const portrait = (id,side) => roster.get(id)?.src || stone(side,id);
  function hostSoundAllowed() {
    try { return host?.soundOn?.()!==false; } catch { return false; }
  }
  const posName = (row,col) => String.fromCharCode(65+col)+(15-row);
  const ended = () => game && (game.winner || game.draw);
  const myTurnOnly = () => mode==="ai" || mode==="online";
  const canPlace = () => game && !ended() && !(myTurnOnly() && game.turn!==mySide) && !(mode==="online" && (pendingCell || linkDown)) && !dialog.open;

  function tip(text) {
    $("notice").textContent = text; clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => $("notice").textContent="",2100);
  }
  function paintSound() {
    const on = sound && hostSoundAllowed();
    const label=on?"소리 끄기":"소리 켜기";
    $("sound").innerHTML=icon(on?"wave":"quiet");
    $("sound").setAttribute("aria-pressed",String(on));
    $("sound").setAttribute("aria-label",label); $("sound").title=label;
  }
  function playSound() {
    if (!sound || !hostSoundAllowed()) return;
    try { soundEffect.currentTime=0; soundEffect.play().catch(()=>{}); } catch { /* Unsupported audio output. */ }
  }
  function paintOwn() {
    $("own-face").src=portrait(mine,1);
    $("own-pet").setAttribute("aria-label","내 펫 선택, "+(roster.get(mine)?.name||"기본 오목알"));
  }
  function openSheet(view,title,cls="") {
    if (!dialog.open) lastDialogFocus=document.activeElement;
    clearGhost(); sheetView=view; dialog.className=cls; body.replaceChildren();
    const header=element("div","dialog-head"), label=element("h2","",title);
    label.id="dialog-title";
    const close=button("","close",closeSheet);close.innerHTML=icon("close");
    close.setAttribute("aria-label","닫기"); header.append(label,close);body.append(header);
    if(!dialog.open) dialog.showModal();
    close.focus({preventScroll:true});
    return header;
  }
  function closeSheet() {
    const previous=sheetView;
    sheetView="";
    if(dialog.open) dialog.close();
    mountInvite();
    if(previous==="lobby") {      // 대기실 나가기 — 방장이면 대기실이 닫히고, 손님이면 내 자리만 비워짐
      lobbyKey="";lobbyHadRoom=false;
      if(net && lobbyRoom()) Promise.resolve(net.leave()).catch(()=>{});
      $("go-friend").focus({preventScroll:true});return;
    }
    if(previous==="result" && game) $("show-result").focus({preventScroll:true});
    else if(lastDialogFocus?.isConnected && !lastDialogFocus.closest("[hidden]")) lastDialogFocus.focus({preventScroll:true});
    if(game && !ended()) scheduleAI();
  }
  function actions(...children) { const group=element("div","actions");group.append(...children);body.append(group); }
  dialog.addEventListener("cancel",ev=>{ev.preventDefault();closeSheet();});
  dialog.addEventListener("click",ev=>{if(ev.target!==dialog||sheetView==="lobby") return; const r=dialog.getBoundingClientRect(); if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom) closeSheet();});

  function pickPet(who) {
    openSheet("pick",who==="me"?"내 펫 고르기":"친구 펫 고르기");
    const list=element("div","pet-grid");
    for(const p of pets) {
      const option=button("","pet-opt",()=>{
        if(who==="me") {mine=p.id;save("pet",mine);paintOwn();closeSheet();}
        else {friend=p.id;friendLobby();}
      });
      option.setAttribute("aria-pressed",String(p.id===(who==="me"?mine:friend)));
      option.setAttribute("aria-label",p.name);option.dataset.pet=p.id;
      option.append(picture(p.src),element("span","",p.name));list.append(option);
    }
    body.append(list);
  }
  function friendLobby() {
    openSheet("friends","친구 초대");
    body.append(element("p","explain","이 미리보기에서는 한 기기로 초대를 연습하고 둘이 번갈아 둘 수 있어요."));
    const row=element("div","friend-row");
    row.append(picture(roster.get(friend).src),element("strong","","친구 펫"),button("펫 선택","secondary",()=>pickPet("friend")));
    body.append(row);
    actions(button("바로 함께 두기","secondary",()=>startMatch("friend"),"start-local"),button("초대하기","action",askRecipient,"invite-local"));
  }
  function askRecipient() {
    openSheet("invite","오목 한 판?");
    const row=element("div","friend-row");
    row.append(picture(roster.get(mine).src),element("strong","",me+"의 초대"));
    body.append(row,element("p","explain","친구가 이 기기에서 수락하면 대국이 시작돼요."));
    actions(button("거절","secondary",()=>{friendLobby();tip("초대를 거절했어요.");}),button("수락","action",()=>startMatch("friend"),"accept-local"));
  }
  function rules() {
    openSheet("rules","놀이 방법");
    const ul=element("ul","rule-list");
    for(const [term,description] of [
      ["승리","같은 편 오목알 다섯 개 이상을 가로, 세로, 대각선으로 이으면 이겨요."],
      ["착수","빈 자리를 누르세요. 누른 채 움직이면 뗀 자리에 놓여요."],
      ["키보드","방향키로 옮기고 Enter 또는 스페이스바로 놓아요."]]) {
      const li=element("li");li.append(element("b","",term),element("span","",description));ul.append(li);
    }
    body.append(ul);actions(button("확인","action",closeSheet));
  }
  function requestExit() {
    if(!game || ended() || !game.moves.length){lobby();return;}
    openSheet("exit","대국을 끝낼까요?");
    body.append(element("p","explain",mode==="online"?"나가면 기권패가 돼요.":"지금 두던 판이 끝나고 시작 화면으로 돌아가요."));
    actions(button("계속 두기","secondary",closeSheet),button("나가기","action",lobby,"leave-match"));
  }

  function createGrid() {
    for(let r=0;r<engine.SIZE;r++){
      const row=element("div","point-row");row.setAttribute("role","row");cells[r]=[];
      for(let c=0;c<engine.SIZE;c++){
        const b=element("button","point");b.type="button";b.tabIndex=-1;
        b.setAttribute("role","gridcell");b.setAttribute("aria-rowindex",String(r+1));b.setAttribute("aria-colindex",String(c+1));
        b.dataset.row=r;b.dataset.col=c;cells[r][c]=b;row.append(b);
      }
      grid.append(row);
    }
  }
  function clearTimers() {
    clearTimeout(aiTimer);clearTimeout(resultTimer);aiTimer=0;resultTimer=0;
  }
  function lobby() {
    if(online) {online=false;room=null;noEnterUntil=Date.now()+4000;const n=net;if(n) Promise.race([n.leave(),wait(2500)]).catch(()=>{});}
    pendingCell=null;applied=0;curGames=0;resultFor=0;againSent=false;
    clearTimers();clearGhost();game=null;pointer=null;
    closeSheet();$("match").hidden=true;$("lobby").hidden=false;
    $("app").dataset.screen="lobby";$("back").hidden=!hostMode;$("own-pet").hidden=hostMode;
    $("go-ai").focus({preventScroll:true});
  }
  function startMatch(kind,rematch=false) {
    if(!ready) return;
    online=false;clearTimers();clearGhost();
    game=engine.createGame();mode=kind;mySide=rematch?3-mySide:1;
    if(kind==="ai" && !rematch) {
      const other=pets.filter(p=>p.id!==mine);
      aiPet=other[Math.floor(Math.random()*other.length)].id;
    }
    boardScreen(kind==="ai"?"AI 대국":"친구 대국");
    paintMatch();scheduleAI();
  }
  function boardScreen(label) {
    closeSheet();$("lobby").hidden=true;$("match").hidden=false;
    $("app").dataset.screen="game";$("back").hidden=false;$("own-pet").hidden=true;
    grid.querySelectorAll(".point").forEach(b=>{b.className="point";b.replaceChildren();b.tabIndex=-1;});
    keyboardPos=[7,7];cells[7][7].tabIndex=0;path.replaceChildren();pointer=null;
    $("match-kind").textContent=label;$("game-title").focus({preventScroll:true});
  }
  function buildSeats() {
    const seats=$("seats");seats.replaceChildren();
    [1,2].forEach(side=>{
      const seat=element("div","seat"+(!ended()&&game.turn===side?" active":""));
      const details=element("span"), title=element("strong","",owner(side));
      title.title=owner(side);details.append(title);
      seat.append(picture(stone(side),(roster.get(sidePet(side))?.name||"기본 오목알")),details); seats.append(seat);
    });
  }
  function paintMatch() {
    const last=game.moves.at(-1), terminal=ended();
    $("match").classList.toggle("finished",!!terminal);
    $("show-result").hidden=!terminal;
    for(let r=0;r<engine.SIZE;r++) for(let c=0;c<engine.SIZE;c++) {
      const cell=cells[r][c],side=game.board[r][c],isLast=last?.row===r&&last?.col===c;
      if (side && !cell.querySelector("img:not(.ghost):not(.pend)")) {
        cell.replaceChildren(picture(stone(side)));cell.classList.add("new");
      } else if (!isLast) cell.classList.remove("new");
      cell.classList.toggle("last",!!isLast);
      cell.setAttribute("aria-label",posName(r,c)+", "+(side?ink(side)+" "+owner(side):"빈 자리"));
      cell.setAttribute("aria-disabled",String(!!side||!!terminal||(myTurnOnly()&&game.turn!==mySide)));
    }
    if(game.winningLine.length) {
      const first=game.winningLine[0],end=game.winningLine.at(-1),line=document.createElementNS(SVG,"line");
      line.setAttribute("x1",8+6*first.col);line.setAttribute("y1",8+6*first.row);
      line.setAttribute("x2",8+6*end.col);line.setAttribute("y2",8+6*end.row);
      path.replaceChildren(line);game.winningLine.forEach(p=>cells[p.row][p.col].classList.add("win"));
    }
    buildSeats();
    $("turn").textContent=terminal?(game.draw?"무승부":owner(game.winner)+" 승리"):
      mode==="online"&&linkDown?"연결을 확인하고 있어요":
      mode==="ai"&&game.turn!==mySide?"AI가 생각하고 있어요":owner(game.turn)+" 차례";
    $("move-counter").textContent=last?game.moves.length+"수 · "+posName(last.row,last.col):"첫 수";
  }
  function place(row,col) {
    if(!game) return false;
    if(mode==="online") return placeOnline(row,col);
    if(!engine.play(game,row,col)) return false;
    clearGhost();playSound();paintMatch();
    if(ended()) {resultTimer=setTimeout(()=>{if(game&&ended()&&!dialog.open)showResult();},950);}
    else scheduleAI();
    return true;
  }
  function scheduleAI() {
    clearTimeout(aiTimer);aiTimer=0;
    if(!game || ended() || mode!=="ai" || game.turn===mySide || dialog.open) return;
    aiTimer=setTimeout(()=>{
      if(!game||ended()||dialog.open||mode!=="ai"||game.turn===mySide) return;
      const best=engine.chooseAI(game);if(best)place(best.row,best.col);
    },480);
  }
  const PRIZE_WIN=50, PRIZE_LOSE=10;      // 이기면 50코인 · 지면 10코인 (무승부·기권·다시 열어 본 판은 없음) — 앱이 하루 10판까지만 줌
  function payout() {
    if(!game || !ended() || game.paid) return;
    game.paid=true;
    if(game.draw || game.forfeit || !(mode==="ai"||mode==="online")) return;
    const amount=game.winner===mySide?PRIZE_WIN:PRIZE_LOSE;
    try { game.coins=Math.max(0,Number(host&&host.reward&&host.reward("g"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),amount))||0); } catch { game.coins=0; }
  }
  function showResult() {
    if(!game || !ended()) return;
    clearTimeout(resultTimer);
    payout();
    const result=game.draw?"무승부":game.winner===mySide?"승리":"패배";
    const header=openSheet("result",result,"result");header.className="sr-only";
    header.querySelector("button").remove();
    if(game.draw) body.append(element("h2","result-draw","무승부"));
    else {
      body.append(picture("assets/ui/"+(game.winner===mySide?"victory":"defeat")+".webp","","result-art"),
        picture(portrait(sidePet(game.winner),game.winner),"","result-pet"));
    }
    body.append(element("p","result-copy",game.draw?"225곳에 모두 놓았어요.":game.forfeit?oppName+"님이 나갔어요":owner(game.winner)+" 승리"));
    if(game.coins>0) {const c=element("p","result-coin");c.append(element("i"),document.createTextNode("+"+game.coins));body.append(c);}
    if(mode==="online") {
      const oppAgreed=!!(room?.view?.again&&room.view.again[1-room.seat]);
      const again=oppGone?null:button(againSent?"기다리는 중":"한 판 더","action"+(oppAgreed&&!againSent?" hot":""),askAgain,"rematch");
      if(again) {again.disabled=againSent;if(oppAgreed&&!againSent)again.setAttribute("aria-label","한 판 더, 상대가 기다리고 있어요");}
      actions(...[button("놓은 판 보기","secondary",closeSheet,"view-board"),again].filter(Boolean));
      actions(button("시작 화면","plain",lobby,"to-start"));
      (again&&!again.disabled?again:$("view-board")).focus({preventScroll:true});
      return;
    }
    actions(button("놓은 판 보기","secondary",closeSheet,"view-board"),button("한 판 더","action",()=>startMatch(mode,true),"rematch"));
    actions(button("시작 화면","plain",lobby));
    $("rematch").focus({preventScroll:true});
  }
  function rememberFocus(row,col,focus=false) {
    cells[keyboardPos[0]][keyboardPos[1]].tabIndex=-1;
    keyboardPos=[row,col];cells[row][col].tabIndex=0;
    if(focus) cells[row][col].focus({preventScroll:true});
  }
  function clearGhost() {
    if(activePoint) activePoint.querySelector(".ghost")?.remove();
    activePoint=null;
  }
  function showGhost(cell) {
    if(cell===activePoint) return;
    clearGhost();
    if(!cell || !canPlace()) return;
    const row=Number(cell.dataset.row), col=Number(cell.dataset.col);
    if(game.board[row][col]) return;
    activePoint=cell;cell.append(picture(stone(game.turn),"","ghost"));
  }
  function atPointer(ev) {
    const box=grid.getBoundingClientRect();
    const row=Math.floor((ev.clientY-box.top)*15/box.height),col=Math.floor((ev.clientX-box.left)*15/box.width);
    return cells[row]?.[col];
  }
  grid.addEventListener("pointerdown",ev=>{
    if(pointer!==null||ev.button!==0||!ev.isPrimary||!canPlace()) return;
    ev.preventDefault();pointer=ev.pointerId;
    grid.setPointerCapture(ev.pointerId);showGhost(atPointer(ev));
  });
  grid.addEventListener("pointermove",ev=>{
    if((pointer!==null&&pointer===ev.pointerId)||(pointer===null&&ev.pointerType==="mouse")) showGhost(atPointer(ev));
  });
  grid.addEventListener("pointerleave",()=>{if(pointer===null)clearGhost();});
  grid.addEventListener("pointerup",ev=>{
    if(pointer!==ev.pointerId) return;
    pointer=null;
    if(grid.hasPointerCapture(ev.pointerId))grid.releasePointerCapture(ev.pointerId);
    const cell=atPointer(ev);clearGhost();
    if(!cell||!canPlace())return;
    const r=Number(cell.dataset.row),c=Number(cell.dataset.col);
    rememberFocus(r,c);
    if(!place(r,c)) tip("이미 오목알이 있어요.");
  });
  grid.addEventListener("pointercancel",()=>{pointer=null;clearGhost();});
  grid.addEventListener("lostpointercapture",()=>{pointer=null;clearGhost();});
  grid.addEventListener("click",ev=>{
    // Pointer placement is committed on release. Some mobile browsers send a zero-detail click afterward.
    if(ev.pointerType || ev.sourceCapabilities?.firesTouchEvents || ev.detail!==0 || !canPlace()) return;
    const cell=ev.target.closest(".point");if(!cell)return;
    if(!place(Number(cell.dataset.row),Number(cell.dataset.col)))tip("이미 오목알이 있어요.");
  });
  grid.addEventListener("keydown",ev=>{
    const step={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[ev.key];
    if(!step) return;
    ev.preventDefault();
    const [r,c]=keyboardPos;
    rememberFocus(Math.max(0,Math.min(14,r+step[0])),Math.max(0,Math.min(14,c+step[1])),true);
  });


  /* ───── 친구 대국 ─────
     · 연결(net.mjs)은 친구 단추를 처음 누를 때(또는 ?online=1 로 열릴 때) 만들어 짐 · 판·차례·승패는 서버가 정하고 나는 받은 기보를 그대로 그림
     · 내 수: 누르면 반투명 돌을 먼저 보이고, 서버가 받아 준 뒤 진짜 돌 + 착수음 한 번 · 이미 쌓인 기보(접속 복구)·같은 기보 재전송에는 소리 없음 */
  const faceOf = id => roster.get(id)?.src || "assets/stones/white-base.webp";
  function setLink(down) {
    if(linkDown===down) return;
    linkDown=down;
    if(online && game) paintMatch();
  }
  async function connectNet() {
    if(!net) {
      const {createNetwork}=await import("./net.mjs");
      net=createNetwork({base:host.apiBase,getToken:()=>host.getToken(),pollMs:4000,fastMs:1200,onChange:onNet,onOk:()=>setLink(false),onError:()=>setLink(true)});
    }
    await net.connect({name:me,pet:mine});
  }
  function onNet(snap) {
    const quiet=quietNext; quietNext=false;
    if(!snap || !snap.connected) {setLink(true);return;}
    setLink(false);
    const rm=snap.room;
    if(online) {
      if(!rm || !rm.view || rm.status==="lobby") {endOnline("대국이 끝났어요.");return;}
      applyRoom(rm,quiet,false);return;
    }
    if(Date.now()<noEnterUntil) return;
    if(rm && rm.view && rm.status==="playing") {enterOnline(rm);return;}
    const it=snap.invites && snap.invites[0];
    drawInvite(game?null:it);
    if(game) return;
    if(rm && rm.status==="lobby") {if(!dialog.open || sheetView==="lobby") showLobby();return;}
    if(sheetView==="lobby" && lobbyHadRoom) {      // 방장이 나가서 대기실이 닫힘
      sheetView="";lobbyKey="";lobbyHadRoom=false;if(dialog.open) dialog.close();
      mountInvite();tip("대기실이 닫혔어요.");
    }
  }
  function endOnline(message) {
    online=false;room=null;clearTimeout(resultTimer);
    lobby();tip(message);
  }
  function enterOnline(rm) {
    sheetView="";lobbyKey="";lobbyHadRoom=false;
    clearTimers();clearGhost();
    online=true;mode="online";room=rm;applied=0;curGames=0;resultFor=0;againSent=false;pendingCell=null;
    game=engine.createGame();
    boardScreen("친구 대국");
    applyRoom(rm,true,true);
  }
  function applyRoom(rm,quiet,restoring) {
    const v=rm.view;room=rm;
    const opp=rm.members[1-rm.seat];
    oppName=(opp&&opp.name)||"친구";oppGone=!opp||!opp.id;friend=(opp&&opp.pet)||"maltese";
    mySide=rm.seat===v.first?1:2;
    if(curGames && v.games!==curGames) {      // 새 판(한 판 더): 판을 비우고 선후공이 바뀐 채 다시 시작
      clearTimeout(resultTimer);game=engine.createGame();applied=0;resultFor=0;pendingCell=null;
      if(sheetView==="result") {sheetView="";if(dialog.open)dialog.close();}
      boardScreen("친구 대국");
    }
    curGames=v.games;
    againSent=!!(v.again && v.again[rm.seat]);
    const had=applied;
    for(let i=applied;i<v.moves.length;i++) engine.play(game,v.moves[i][0],v.moves[i][1]);
    applied=Math.max(applied,v.moves.length);
    if(v.winner!==-1 && !game.winner && !game.draw) {game.winner=v.winner===v.first?1:2;game.forfeit=true;}
    paintMatch();
    if(v.moves.length>had && !restoring && !quiet) playSound();
    if(ended()) {
      if(resultFor!==curGames) {
        resultFor=curGames;clearTimeout(resultTimer);
        if(restoring) game.paid=true;      // 이미 끝나 있던 판을 다시 열었을 때는 코인을 또 주지 않음
        resultTimer=setTimeout(()=>{if(game&&ended()&&!dialog.open)showResult();},restoring?250:950);
      } else if(sheetView==="result") showResult();
    }
  }
  function placeOnline(row,col) {
    if(!net || !room || pendingCell || linkDown || game.board[row][col]) return false;
    pendingCell={row,col};
    const ghost=picture(stone(game.turn),"","pend");cells[row][col].append(ghost);
    net.move(row,col).catch(e=>{
      ghost.remove();tip((e&&e.message)||"잠시 뒤에 다시 해 주세요.");
      Promise.resolve(net.refresh()).catch(()=>{});
    }).finally(()=>{pendingCell=null;ghost.remove();});
    return true;
  }
  function askAgain() {
    if(!net || againSent) return;
    againSent=true;showResult();
    net.again().catch(e=>{againSent=false;tip((e&&e.message)||"잠시 뒤에 다시 해 주세요.");if(sheetView==="result")showResult();});
  }
  /* 친구 대기실 — 윷놀이와 같은 모양: 앉은 사람 동그라미(방장은 왕관) · 친구 줄(접속 점 · 초대 + / 초대함·들어옴 ✓) · 나가기 · 방장만 ▶(두 사람이 앉아야 켜짐) */
  const TEAM=["#e0785c","#4f9a6e"];
  const lobbyRoom=()=>{const s=net&&net.getSnapshot();return s&&s.connected&&s.room&&s.room.status==="lobby"?s.room:null;};
  function showLobby() {
    const snap=net&&net.getSnapshot();if(!snap||!snap.connected) return;
    const rm=lobbyRoom(),selfId=snap.self;
    const members=rm?rm.members.filter(m=>m&&m.id):[{id:selfId,name:me,pet:mine}];
    const pending=rm?(rm.waiting||[]):[];
    const isHost=!rm||rm.hostId===selfId;
    const fs=(snap.friends||[]).slice().sort((x,y)=>(y.online?1:0)-(x.online?1:0));
    const key=[isHost?"h":"g",members.map(m=>m.id).join(","),pending.join(","),fs.map(f=>f.id+(f.online?"1":"0")).join("|")].join("/");
    if(sheetView==="lobby" && key===lobbyKey) return;
    lobbyKey=key;lobbyHadRoom=!!rm;
    if(!dialog.open) lastDialogFocus=document.activeElement;
    clearGhost();sheetView="lobby";dialog.className="lobby-sheet";body.replaceChildren();
    if(!dialog.open) dialog.showModal();
    mountInvite();
    const row=element("div","lb-row");
    members.forEach((m,i)=>{
      const pick=element("span","lb-pick");pick.style.setProperty("--team",TEAM[i]||TEAM[0]);
      pick.append(picture(faceOf(m.pet)));
      if(rm && m.id===rm.hostId) pick.append(element("i","lb-host"));
      row.append(pick);
    });
    body.append(row);
    const list=element("div","lb-friends");
    for(const f of fs) {
      const isMember=members.some(m=>m.id===f.id),invited=pending.includes(f.id);
      const can=isHost && !isMember && f.online && !invited && members.length<2;
      const line=element("div","lb-fr");line.dataset.friend=f.id;
      const inv=element("button","lb-inv");inv.type="button";inv.disabled=!can;inv.dataset.id=f.id;
      inv.setAttribute("aria-label","초대");inv.innerHTML=isMember||invited?IC.ok:IC.invite;
      inv.addEventListener("click",()=>{inv.disabled=true;inviteFriend(f.id);});
      line.append(picture(faceOf(f.pet)),element("b","",f.name),element("i",f.online?"on":""),inv);
      list.append(line);
    }
    body.append(list);
    const bar=element("div","lb-row");
    const back=button("","lb-small",closeSheet,"leave-lobby");back.innerHTML=IC.back;back.setAttribute("aria-label","나가기");
    bar.append(back);
    if(rm && isHost) {
      const go=button("","lb-go",startOnline,"start-net");go.innerHTML=IC.play;go.setAttribute("aria-label","시작");
      go.disabled=members.length<2;bar.append(go);
    }
    body.append(bar);
  }
  async function inviteFriend(id) {
    try {await net.invite(id);}
    catch(e) {tip((e&&e.message)||"잠시 뒤에 다시 해 주세요.");Promise.resolve(net.refresh()).catch(()=>{});lobbyKey="";showLobby();}
  }
  async function startOnline() {
    const go=$("start-net");if(go) go.disabled=true;
    try {await net.start();}
    catch(e) {tip((e&&e.message)||"잠시 뒤에 다시 해 주세요.");Promise.resolve(net.refresh()).catch(()=>{});lobbyKey="";showLobby();}
  }
  /* 받은 초대 — 윷놀이처럼 위쪽에 펫 · 이름 · ✓ ✕ (대화 상자가 열려 있으면 그 안에 붙여 가려지지 않게) */
  function mountInvite() {
    if(!inviteEl) return;
    const parent=dialog.open?dialog:document.body;
    if(inviteEl.parentNode!==parent) parent.append(inviteEl);
  }
  function drawInvite(it) {
    if(!it || it.id===dismissedInvite) {if(inviteEl){inviteEl.remove();inviteEl=null;}return;}
    if(inviteEl && inviteEl.dataset.id===it.id) {mountInvite();return;}
    if(inviteEl) inviteEl.remove();
    const el=element("div","invite");el.dataset.id=it.id;
    const yes=button("","lb-small",async()=>{
      try {await net.respond(it.id,true);}
      catch(e) {tip((e&&e.message)||"초대를 다시 확인해 주세요.");dismissedInvite=it.id;drawInvite(null);Promise.resolve(net.refresh()).catch(()=>{});}
    },"accept-invite");
    yes.innerHTML=IC.ok;yes.setAttribute("aria-label","수락");
    const no=button("","lb-small",async()=>{
      dismissedInvite=it.id;drawInvite(null);
      try {await net.respond(it.id,false);} catch(e) {tip((e&&e.message)||"초대가 끝났어요.");}
    },"decline-invite");
    no.innerHTML=IC.no;no.setAttribute("aria-label","거절");
    el.append(picture(faceOf(it.fromPet)),element("b","",it.fromName),yes,no);
    inviteEl=el;mountInvite();
  }
  document.addEventListener("visibilitychange",()=>{if(!document.hidden) quietNext=true;});      // 돌아와서 받는 첫 기보는 소리 없이
  window.addEventListener("pagehide",()=>{try{net&&net.disconnect();}catch{}});

  $("go-friend").append(picture("assets/ui/friend-add.svg"));
  $("go-ai").append(picture("assets/ui/ai.svg"));
  $("back").innerHTML=icon("back");$("back").onclick=()=>{if(!game&&hostMode){try{host.close();}catch{}return;}requestExit();};
  $("rules").onclick=rules;$("show-result").onclick=showResult;
  $("own-pet").onclick=()=>pickPet("me");
  $("sound").onclick=()=>{
    if(!hostSoundAllowed()){paintSound();tip("앱 설정에서 소리를 켜 주세요.");return;}
    sound=!sound;save("sound",sound?"on":"off");
    if(!sound) soundEffect.pause();
    paintSound();
  };
  $("go-ai").onclick=()=>{if(ready)startMatch("ai");else tip("내 펫 정보를 확인해 주세요.");};
  $("go-friend").onclick=()=>{
    if(!ready){tip("내 펫 정보를 확인해 주세요.");return;}
    if(!hostMode){friendLobby();return;}
    if(host?.apiBase && host.authenticated?.()!==false) {      // 로그인한 계정: 내 친구 목록·접속 상태 → 초대
      connectNet().then(()=>{if(!online && !sheetView) showLobby();}).catch(e=>tip((e&&e.message)||"친구 대기실에 연결할 수 없어요."));
      return;
    }
    if(typeof host?.openFriendLobby==="function")Promise.resolve().then(()=>host.openFriendLobby()).catch(()=>tip("친구 대기실에 연결할 수 없어요."));      // 로그인 안내 등은 앱이 보여 줌
    else tip("친구 대기실에 연결할 수 없어요.");
  };
  createGrid();paintOwn();paintSound();
  if(hostMode)$("back").hidden=false;
  window.__omokBack=()=>{if(dialog.open){closeSheet();return;}if(game){requestExit();return;}try{host.close();}catch{}};
  window.__omokReady=()=>ready;
  if(hostMode) {
    $("own-pet").hidden=true;
    $("go-ai").disabled=true;$("go-friend").disabled=true;
    Promise.resolve().then(()=>host.getProfile()).then(profile=>{
      if(!profile || typeof profile.pet!=="string" || !profile.pet.trim()) throw Error("pet");
      mine=profile.pet.trim();me=String(profile.name||"내 펫").slice(0,32);
      paintSound();
      paintOwn();ready=true;
      if(query.get("online")==="1" && host?.apiBase && host.authenticated?.()!==false) connectNet().catch(()=>tip("친구 대국에 연결할 수 없어요."));      // 하던 판·기다리던 초대로 다시 열림
    }).catch(()=>{const message=element("p","explain","내 펫의 오목알을 불러올 수 없어요.");body.replaceChildren();openSheet("missing","펫 정보를 확인해 주세요");body.append(message);actions(button("닫기","secondary",closeSheet));})
      .finally(()=>{$("go-ai").disabled=false;$("go-friend").disabled=false;});
  }
})();
