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
  let keyboardPos = [7,7], sheetView = "", lastDialogFocus;
  const soundEffect = new Audio("assets/audio/place.wav");
  soundEffect.preload = "auto";
  const cells = [];
  const path = document.createElementNS(SVG,"svg");
  path.setAttribute("viewBox","0 0 100 100");path.setAttribute("aria-hidden","true");path.setAttribute("class","win-path");
  grid.before(path);
  const ink = side => side === 1 ? "흑돌" : "백돌";
  const owner = side => side === mySide ? me : mode === "ai" ? "AI" : "친구";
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
  const canPlace = () => game && !ended() && !(mode==="ai" && game.turn!==mySide) && !dialog.open;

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
    if(previous==="result" && game) $("show-result").focus({preventScroll:true});
    else if(lastDialogFocus?.isConnected && !lastDialogFocus.closest("[hidden]")) lastDialogFocus.focus({preventScroll:true});
    if(game && !ended()) scheduleAI();
  }
  function actions(...children) { const group=element("div","actions");group.append(...children);body.append(group); }
  dialog.addEventListener("cancel",ev=>{ev.preventDefault();closeSheet();});
  dialog.addEventListener("click",ev=>{if(ev.target!==dialog) return; const r=dialog.getBoundingClientRect(); if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom) closeSheet();});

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
      ["차례","흑돌부터 빈 교차점에 한 알씩 놓아요."],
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
    body.append(element("p","explain","지금 두던 판이 끝나고 시작 화면으로 돌아가요."));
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
    clearTimers();clearGhost();game=null;pointer=null;
    closeSheet();$("match").hidden=true;$("lobby").hidden=false;
    $("app").dataset.screen="lobby";$("back").hidden=!hostMode;$("own-pet").hidden=hostMode;
    $("go-ai").focus({preventScroll:true});
  }
  function startMatch(kind,rematch=false) {
    if(!ready) return;
    clearTimers();clearGhost();
    game=engine.createGame();mode=kind;mySide=rematch?3-mySide:1;
    if(kind==="ai" && !rematch) {
      const other=pets.filter(p=>p.id!==mine);
      aiPet=other[Math.floor(Math.random()*other.length)].id;
    }
    closeSheet();$("lobby").hidden=true;$("match").hidden=false;
    $("app").dataset.screen="game";$("back").hidden=false;$("own-pet").hidden=true;
    grid.querySelectorAll(".point").forEach(b=>{b.className="point";b.replaceChildren();b.tabIndex=-1;});
    keyboardPos=[7,7];cells[7][7].tabIndex=0;path.replaceChildren();pointer=null;
    $("match-kind").textContent=kind==="ai"?"AI 대국":"친구 대국";$("game-title").focus({preventScroll:true});
    paintMatch();scheduleAI();
  }
  function buildSeats() {
    const seats=$("seats");seats.replaceChildren();
    [1,2].forEach(side=>{
      const seat=element("div","seat"+(!ended()&&game.turn===side?" active":""));
      const details=element("span"), title=element("strong","",owner(side));
      title.title=owner(side);details.append(title,element("small","",ink(side)+(side===1?" · 선공":" · 후공")+(roster.has(sidePet(side))?"":" · 기본 알")));
      seat.append(picture(stone(side),(roster.get(sidePet(side))?.name||"기본 오목알")),details); seats.append(seat);
    });
  }
  function paintMatch() {
    const last=game.moves.at(-1), terminal=ended();
    $("match").classList.toggle("finished",!!terminal);
    $("show-result").hidden=!terminal;
    for(let r=0;r<engine.SIZE;r++) for(let c=0;c<engine.SIZE;c++) {
      const cell=cells[r][c],side=game.board[r][c],isLast=last?.row===r&&last?.col===c;
      if (side && !cell.querySelector("img:not(.ghost)")) {
        cell.replaceChildren(picture(stone(side)));cell.classList.add("new");
      } else if (!isLast) cell.classList.remove("new");
      cell.classList.toggle("last",!!isLast);
      cell.setAttribute("aria-label",posName(r,c)+", "+(side?ink(side)+" "+owner(side):"빈 자리"));
      cell.setAttribute("aria-disabled",String(!!side||!!terminal||(mode==="ai"&&game.turn!==mySide)));
    }
    if(game.winningLine.length) {
      const first=game.winningLine[0],end=game.winningLine.at(-1),line=document.createElementNS(SVG,"line");
      line.setAttribute("x1",8+6*first.col);line.setAttribute("y1",8+6*first.row);
      line.setAttribute("x2",8+6*end.col);line.setAttribute("y2",8+6*end.row);
      path.replaceChildren(line);game.winningLine.forEach(p=>cells[p.row][p.col].classList.add("win"));
    }
    buildSeats();
    $("turn").textContent=terminal?(game.draw?"무승부":owner(game.winner)+" 승리"):
      mode==="ai"&&game.turn!==mySide?"AI가 생각하고 있어요":owner(game.turn)+" 차례";
    $("move-counter").textContent=last?game.moves.length+"수 · "+posName(last.row,last.col):"첫 수";
  }
  function place(row,col) {
    if(!game) return false;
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
  function showResult() {
    if(!game || !ended()) return;
    clearTimeout(resultTimer);
    const result=game.draw?"무승부":game.winner===mySide?"승리":"패배";
    const header=openSheet("result",result,"result");header.className="sr-only";
    header.querySelector("button").remove();
    if(game.draw) body.append(element("h2","result-draw","무승부"));
    else {
      body.append(picture("assets/ui/"+(game.winner===mySide?"victory":"defeat")+".webp","","result-art"),
        picture(portrait(sidePet(game.winner),game.winner),"","result-pet"));
    }
    body.append(element("p","result-copy",game.draw?"225곳에 모두 놓았어요.":owner(game.winner)+" · "+ink(game.winner)+" 승리"));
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
    if(typeof host?.openFriendLobby==="function")Promise.resolve().then(()=>host.openFriendLobby()).catch(()=>tip("친구 대기실에 연결할 수 없어요."));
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
    }).catch(()=>{const message=element("p","explain","내 펫의 오목알을 불러올 수 없어요.");body.replaceChildren();openSheet("missing","펫 정보를 확인해 주세요");body.append(message);actions(button("닫기","secondary",closeSheet));})
      .finally(()=>{$("go-ai").disabled=false;$("go-friend").disabled=false;});
  }
})();
