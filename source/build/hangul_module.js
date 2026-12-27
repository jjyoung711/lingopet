  /* ═════════ Hangul (Learn to Read 한글) — runs in its own shadow root inside this app ═════════ */
  const HG_FONTS = "https://fonts.googleapis.com/css2?family=Gothic+A1:wght@600;700;800&amp;family=Plus+Jakarta+Sans:wght@500;600;700;800&amp;display=swap";
  const HG_CSS = "\n:host{\n  /* 흰 바탕, 민트 포인트, 입체감 있는 둥근 버튼. 머리줄(뒤로·제목·도구) 아래에 화면별 내용 */\n  --ink:#26303A;\n  --ink-2:#56616C;\n  --muted:#9AA3AB;\n  --line:#E6E9EC;\n  --line-2:#D9DEE2;\n  --mint:#2FC09A;\n  --mint-deep:#17977A;\n  --mint-soft:#EAF9F4;\n  --red:#EE6A60;\n  --red-deep:#C64A41;\n  --font-ko:\"Gothic A1\",\"Apple SD Gothic Neo\",\"Malgun Gothic\",\"Noto Sans KR\",sans-serif;\n  --font-ui:\"Nunito\",\"Gothic A1\",\"Apple SD Gothic Neo\",\"Malgun Gothic\",\"Segoe UI\",system-ui,sans-serif;\n  --art-w:clamp(200px, calc((var(--app-h) - 450px) * 4 / 3), 430px);\n  color-scheme:light;\n}\n*,*::before,*::after{box-sizing:border-box}\n:host{height:100%;margin:0;overflow:hidden;word-break:keep-all;background:#FFFFFF;color:var(--ink);font-family:var(--font-ui);-webkit-text-size-adjust:100%;-webkit-tap-highlight-color:transparent;overscroll-behavior:none}\nbutton{font:inherit;color:inherit;-webkit-user-select:none;user-select:none;touch-action:manipulation}\n[hidden]{display:none!important}\n\n.app{position:fixed;top:0;left:0;right:0;height:100%;max-width:560px;margin:0 auto;display:flex;flex-direction:column;\n  padding:max(14px,env(safe-area-inset-top)) max(18px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(18px,env(safe-area-inset-left))}\n.app[data-screen=\"rain\"]{max-width:860px}\n\n/* 머리줄 */\n.top{flex:none;display:flex;flex-direction:column;gap:12px}\n.titlebar{display:flex;align-items:center;gap:8px;min-height:40px}\n.logo{flex:1;min-width:0;margin:0;display:flex;align-items:center;gap:9px;font:900 18px/1.1 var(--font-ui);letter-spacing:-.01em}\n.logo .t{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.mark{width:26px;height:26px;flex:none;border-radius:8px;background:var(--mint);color:#fff;display:grid;place-items:center;font:800 14px/1 var(--font-ko);box-shadow:inset 0 -3px 0 rgba(0,0,0,.12)}\n.tools{display:flex;gap:8px}\n.icon-btn{width:40px;height:40px;flex:none;display:grid;place-items:center;padding:0;border-radius:12px;border:2px solid var(--line);border-bottom-width:4px;background:#fff;color:var(--ink-2);cursor:pointer;transition:transform .1s,color .2s}\n.icon-btn:active{transform:translateY(2px);border-bottom-width:2px}\n.icon-btn svg{width:20px;height:20px}\n.icon-btn:disabled{opacity:.4;cursor:default}\n.icon-btn[aria-pressed=\"false\"]{color:var(--muted)}\n.icon-btn .off,.icon-btn[aria-pressed=\"false\"] .on{display:none}\n.icon-btn[aria-pressed=\"false\"] .off{display:block}\n.icon-btn .alt,.icon-btn[data-alt=\"true\"] .main{display:none}\n.icon-btn[data-alt=\"true\"] .alt{display:block}\n.icon-btn:focus-visible,.cta:focus-visible,.ghost:focus-visible,.tile-card:focus-visible{outline:3px solid rgba(47,192,154,.45);outline-offset:2px}\n.subbar{display:flex;align-items:center;gap:12px}\n.subbar:empty{display:none}\n.pnum{min-width:34px;font:800 14px/1 var(--font-ui);color:var(--muted);font-variant-numeric:tabular-nums}\n.pnum b{color:var(--ink)}\n.bar{flex:1;height:8px;border-radius:99px;background:#EEF1F3;overflow:hidden}\n.bar i{display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,#55D9B5,var(--mint));transition:width .7s cubic-bezier(.3,.7,.3,1)}\n.score{display:flex;align-items:baseline;gap:8px;font:800 14px/1 var(--font-ui);color:var(--muted)}\n.score b{display:inline-block;font:900 24px/1 var(--font-ui);color:var(--ink);font-variant-numeric:tabular-nums}\n.score b.bump{animation:bump .42s cubic-bezier(.3,1.5,.5,1)}\n\n/* 화면 */\n.view{flex:1;min-height:0;position:relative;display:flex;flex-direction:column}\n.view.scroll{overflow-y:auto;margin:0 -18px;padding:0 18px;-webkit-overflow-scrolling:touch}\n.view.enter{animation:slide-in .44s cubic-bezier(.2,.8,.3,1) both}\n.cta{font:900 18px/1 var(--font-ui);letter-spacing:.02em;color:#fff;background:var(--mint);border:0;border-radius:16px;padding:17px 40px 16px;cursor:pointer;box-shadow:0 5px 0 var(--mint-deep);transition:transform .1s,box-shadow .1s,background-color .15s}\n.cta:hover{background:#36C9A2}\n.cta:active{transform:translateY(4px);box-shadow:0 1px 0 var(--mint-deep)}\n.ghost{font:900 17px/1 var(--font-ui);color:var(--ink-2);background:#fff;border:2px solid var(--line);border-bottom-width:5px;border-radius:16px;padding:15px 30px 14px;cursor:pointer}\n.ghost:active{transform:translateY(3px);border-bottom-width:2px}\n.art{flex:none;width:min(100%,var(--art-w));aspect-ratio:4/3;margin:0;border-radius:24px;overflow:hidden;background:#FAF6F1;box-shadow:0 0 0 1px rgba(38,48,58,.05),0 14px 30px -24px rgba(38,48,58,.45)}\n.art img,.art svg,.thumb img,.thumb svg{display:block;width:100%;height:100%;object-fit:cover;-webkit-user-drag:none;user-select:none}\n\n/* 홈, 게임 고르기 */\n.home,.modes{display:flex;flex-direction:column;gap:16px;padding:20px 0 28px}\n.h-title{margin:4px 0 2px;font:900 24px/1.2 var(--font-ui)}\n.tile-card{display:block;width:100%;padding:0;text-align:left;border-radius:22px;border:2px solid var(--line);border-bottom-width:5px;background:#fff;overflow:hidden;cursor:pointer;transition:transform .12s}\n.tile-card:active{transform:translateY(3px);border-bottom-width:2px}\n.mosaic{display:grid;grid-template-columns:repeat(3,1fr);gap:2px}\n.thumb{aspect-ratio:4/3;overflow:hidden;background:#FAF6F1}\n.topic-cap{display:flex;align-items:center;gap:12px;padding:14px 16px 16px}\n.topic-cap .tx{flex:1;display:flex;flex-direction:column;gap:4px}\n.topic-cap b{font:800 24px/1.1 var(--font-ko)}\n.topic-cap span{font:800 13px/1.2 var(--font-ui);color:var(--muted);letter-spacing:.02em}\n.go{width:40px;height:40px;border-radius:50%;background:var(--mint);color:#fff;display:grid;place-items:center;box-shadow:0 3px 0 var(--mint-deep)}\n.go svg{width:20px;height:20px}\n.mode{display:flex;align-items:center;gap:16px;padding:14px 16px 14px 14px}\n.mode .ic{position:relative;width:84px;height:84px;flex:none;border-radius:18px;background:var(--mint-soft);overflow:hidden}\n.mode .tx{flex:1;display:flex;flex-direction:column;gap:6px}\n.mode .tx b{font:800 20px/1.1 var(--font-ko)}\n.mode .tx span{font:700 13.5px/1.35 var(--font-ko);color:var(--muted)}\n.d1 .blk{position:absolute;left:14px;top:20px;width:44px;height:44px;border-radius:12px;border:2px solid var(--line-2);border-bottom-width:4px;background:#fff;display:grid;place-items:center;font:800 22px/1 var(--font-ko);animation:d1-blk 3s ease-in-out infinite}\n.d1 .blk span{grid-area:1/1}\n.d1 .a{animation:demo-a 3s ease-in-out infinite}\n.d1 .b{opacity:0;color:var(--mint-deep);animation:demo-b 3s cubic-bezier(.3,1.5,.5,1) infinite}\n.d1 .j{position:absolute;left:62px;top:26px;font:700 24px/1 var(--font-ko);color:var(--mint-deep);animation:d1-j 3s ease-in-out infinite}\n.d2 .sl{position:absolute;top:14px;width:26px;height:26px;border-radius:8px;border:2px dashed #BFE9DC}\n.d2 .tl{position:absolute;width:26px;height:26px;border-radius:8px;background:#fff;border:2px solid var(--line-2);border-bottom-width:3px;display:grid;place-items:center;font:800 13px/1 var(--font-ko)}\n.d2 .t1{left:14px;top:50px;animation:d2-t1 3s ease-in-out infinite}\n.d2 .t2{left:44px;top:52px;animation:d2-t2 3s ease-in-out infinite}\n.d3 .card{position:absolute;left:18px;top:-30px;padding:5px 9px;border-radius:9px;background:#fff;border:1.5px solid var(--line-2);box-shadow:0 4px 8px -4px rgba(0,0,0,.2);font:800 14px/1 var(--font-ko);animation:d3-fall 3.2s linear infinite}\n.d3 .card.b{left:44px;animation-delay:-1.6s}\n.d3 .fl{position:absolute;left:8px;right:8px;bottom:10px;height:2px;border-radius:2px;background:#9FE3CF}\n\n/* 끝 화면 */\n.fin{display:flex;flex-direction:column;align-items:center;gap:18px;padding:22px 0 28px;animation:slide-in .44s cubic-bezier(.2,.8,.3,1) both}\n.fin h2{margin:4px 0 0;font:900 30px/1.1 var(--font-ui)}\n.fin .sub{margin:-10px 0 0;font:800 14px/1 var(--font-ui);color:var(--muted);letter-spacing:.06em}\n.fin-cards{width:100%;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}\n.fin-card{animation:rise .5s cubic-bezier(.2,.8,.3,1) both;animation-delay:calc(var(--i) * 70ms)}\n.fin-card .cap{padding:10px 12px 12px;display:flex;flex-direction:column;gap:3px}\n.fin-card .cap b{font:800 20px/1.2 var(--font-ko)}\n.fin-card .cap span{font:800 13px/1.2 var(--font-ui);color:var(--mint-deep)}\n.fin .btns{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:4px}\n\n#fx{position:fixed;inset:0;pointer-events:none;z-index:95;overflow:hidden}\n#flyLayer{position:fixed;inset:0;pointer-events:none;z-index:90}\n.bit{position:absolute;left:0;top:0;border-radius:3px}\n\n@keyframes slide-in{from{opacity:0;transform:translateX(30px)}to{opacity:1;transform:none}}\n@keyframes slide-out{to{opacity:0;transform:translateX(-36px)}}\n@keyframes rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}\n@keyframes bump{0%{transform:scale(1)}40%{transform:scale(1.18);color:var(--mint-deep)}100%{transform:scale(1)}}\n@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}\n@keyframes jamo-in{from{opacity:0;transform:scale(.4) translateY(10px)}to{opacity:1;transform:none}}\n@keyframes sel{0%,100%{transform:translateY(-2px) scale(1.06)}50%{transform:translateY(-5px) scale(1.06)}}\n@keyframes hint{0%,100%{transform:scale(1);text-shadow:none}50%{transform:scale(1.22);color:var(--mint-deep);text-shadow:0 0 16px rgba(47,192,154,.9),0 0 3px rgba(47,192,154,.7)}}\n@keyframes morph{0%{transform:scale(.72);color:var(--mint)}60%{transform:scale(1.12)}100%{transform:scale(1)}}\n@keyframes gulp{0%{transform:scale(1)}40%{transform:scale(.93)}75%{transform:scale(1.04)}100%{transform:scale(1)}}\n@keyframes pop{0%{transform:scale(1)}35%{transform:scale(1.15)}65%{transform:scale(.97)}100%{transform:scale(1)}}\n@keyframes nope{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}50%{transform:translateX(4px)}75%{transform:translateX(-2px)}}\n@keyframes ring{from{box-shadow:0 0 0 0 rgba(47,192,154,.5)}to{box-shadow:0 0 0 16px rgba(47,192,154,0)}}\n@keyframes wave{0%,100%{transform:translateY(0)}40%{transform:translateY(-12px) scale(1.04)}70%{transform:translateY(1px)}}\n@keyframes pop-in{from{opacity:0;transform:rotate(var(--r)) scale(.6)}to{opacity:1;transform:rotate(var(--r)) scale(1)}}\n@keyframes land{0%{transform:scale(.9)}100%{transform:scale(1)}}\n@keyframes hop{0%{transform:translateY(0) scale(1)}35%{transform:translateY(-12px) scale(1.08)}70%{transform:translateY(0) scale(.97)}100%{transform:none}}\n@keyframes shake{0%,100%{transform:translateX(0)}18%{transform:translateX(-9px)}36%{transform:translateX(8px)}54%{transform:translateX(-6px)}72%{transform:translateX(4px)}88%{transform:translateX(-2px)}}\n@keyframes drop-in{from{opacity:0;transform:translateY(-6px) scale(.96)}to{opacity:1;transform:none}}\n@keyframes hit-pulse{0%{transform:scale(1)}40%{transform:scale(1.08)}100%{transform:scale(1)}}\n@keyframes flip-out{from{transform:rotateX(0)}to{transform:rotateX(90deg)}}\n@keyframes flip-in{from{transform:rotateX(-90deg)}to{transform:rotateX(0)}}\n@keyframes pop-away{0%{transform:scale(1);opacity:1}28%{transform:scale(1.12);opacity:1}100%{transform:scale(.2);opacity:0}}\n@keyframes land-away{to{opacity:0;transform:translateY(8px) scale(.94,.8)}}\n@keyframes plus{0%{opacity:0;transform:translateY(6px) scale(.8)}18%{opacity:1;transform:none}70%{opacity:1}100%{opacity:0;transform:translateY(-18px)}}\n@keyframes ring2{from{opacity:.8;transform:scale(.4)}to{opacity:0;transform:scale(3.4)}}\n@keyframes spark{from{opacity:1;transform:translate(0,0) scale(1)}to{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.25)}}\n@keyframes ripple{from{opacity:.9;transform:scale(.3)}to{opacity:0;transform:scale(1.5)}}\n@keyframes d1-j{0%,12%{transform:translateX(0) scale(1);opacity:1}42%{transform:translateX(-36px) scale(.35);opacity:0}43%,88%{transform:translateX(0) scale(.6);opacity:0}100%{transform:translateX(0) scale(1);opacity:1}}\n@keyframes demo-a{0%,40%{opacity:1}44%,92%{opacity:0}100%{opacity:1}}\n@keyframes demo-b{0%,41%{opacity:0;transform:scale(.7)}50%{opacity:1;transform:scale(1.12)}58%,88%{opacity:1;transform:scale(1)}94%,100%{opacity:0}}\n@keyframes d1-blk{0%,40%{border-color:var(--line-2);background:#fff}48%,86%{border-color:var(--mint);background:var(--mint-soft)}96%{border-color:var(--line-2);background:#fff}}\n@keyframes d2-t1{0%,10%{transform:none}35%,85%{transform:translate(2px,-36px)}100%{transform:none}}\n@keyframes d2-t2{0%,40%{transform:none}65%,85%{transform:translate(2px,-38px)}100%{transform:none}}\n@keyframes d3-fall{from{transform:translateY(0)}to{transform:translateY(120px)}}\n\n@media (max-width:420px){\n  .mg{--blk:76px;gap:14px;padding-top:14px}\n  .mg-field{--jamo:54px}\n  .sy{gap:12px;padding-top:14px}\n  .logo{font-size:16px}\n  .mode .ic{width:72px;height:72px}\n  .d1 .blk{left:8px;top:14px}.d1 .j{left:56px;top:20px}\n}\n@media (prefers-reduced-motion:reduce){\n  .jamo .g,.jamo.enter .g,.mg-blocks.is-word .mg-block{animation:none}\n}\n\n.choice,.jn-block,.res-ic,.fb,.slot{--r:0deg}\n/* ═════════ Learn to Read 한글 — modern, flat, few buttons ═════════ */\n:host{\n  --bg:#F5F6F8;--card:#FFFFFF;--ink:#18202A;--ink-2:#55606B;--muted:#9AA4AE;--line:#E6E9ED;\n  --accent:#16B38A;--accent-2:#0B9772;--accent-soft:#E4F6EF;--no:#E5534B;--no-soft:#FDEDEC;\n  --mint:var(--accent);--mint-deep:var(--accent-2);--mint-soft:var(--accent-soft);\n  --shadow:0 1px 2px rgba(16,24,40,.05),0 10px 26px -14px rgba(16,24,40,.22);\n  --font-ui:\"Plus Jakarta Sans\",\"Gothic A1\",system-ui,-apple-system,\"Segoe UI\",sans-serif;\n}\n:host,.app{background:var(--bg)}\n:host{-webkit-font-smoothing:antialiased}\n[lang=\"ko\"]{font-family:var(--font-ko)}\n\n/* header: just an arrow, the title and a menu icon */\n.top{gap:8px}\n.titlebar{min-height:46px;gap:4px}\n.logo{font:700 16.5px/1.2 var(--font-ui);letter-spacing:-.01em;color:var(--ink-2)}\n.mark{display:none}\n.icon-btn{width:44px;height:44px;border:0!important;border-radius:50%;background:transparent;color:var(--ink);box-shadow:none}\n.icon-btn:hover{background:#EBEEF1}\n.icon-btn:active{transform:scale(.92)}\n.icon-btn svg{width:22px;height:22px}\n.listening{flex:none;display:inline-flex;align-items:center;gap:7px;height:30px;padding:0 12px;border-radius:999px;background:var(--accent-soft);color:var(--accent-2);font:700 12.5px/1 var(--font-ui);white-space:nowrap}\n.listening::before{content:\"\";width:6px;height:6px;border-radius:50%;background:var(--accent);animation:blink 1s infinite}\n.listening:empty{display:none}\n@keyframes blink{50%{opacity:.2}}\n\n/* buttons */\n.cta,.ghost{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:52px;padding:0 28px;border-radius:999px;font:700 16.5px/1 var(--font-ui);letter-spacing:0;cursor:pointer;transition:transform .12s,background-color .15s,opacity .15s}\n.cta{border:0;background:var(--ink);color:#fff;box-shadow:0 10px 22px -12px rgba(24,32,42,.6)}\n.cta:hover{background:#2A3440}\n.cta:active{transform:scale(.97);box-shadow:none}\n.ghost{border:1px solid var(--line)!important;background:#fff;color:var(--ink)}\n.ghost:active{transform:scale(.97)}\n.cta:disabled,.ghost:disabled{opacity:.4;cursor:default;transform:none}\n.cta svg,.ghost svg{width:18px;height:18px}\n.wide{width:min(100%,340px)}\n.slim{min-height:44px;padding:0 20px;font-size:15px}\n.h-title{margin:6px 0 6px;font:800 28px/1.15 var(--font-ui);letter-spacing:-.025em}\n\n/* cards */\n.card{display:flex;align-items:center;gap:14px;width:100%;padding:16px;border:0;border-radius:22px;background:var(--card);box-shadow:var(--shadow);text-align:left;color:var(--ink);cursor:pointer;transition:transform .15s;animation:rise .45s cubic-bezier(.2,.8,.3,1) both;animation-delay:calc(var(--i,0) * 45ms)}\n.card:active{transform:scale(.985)}\n.list{display:flex;flex-direction:column;gap:12px;padding:6px 0 28px}\n.st{display:inline-flex;align-items:center;gap:6px;font:600 12.5px/1 var(--font-ui);color:var(--muted)}\n.st i{width:7px;height:7px;border-radius:50%;background:#CBD2D9}\n.st1{color:#A87910}.st1 i{background:#F4B53A}\n.st2{color:var(--accent-2)}.st2 i{background:var(--accent)}\n.unit{min-height:100px;padding-right:18px}\n.u-num{flex:none;display:grid;place-items:center;width:46px;height:46px;border-radius:15px;background:var(--accent-soft);color:var(--accent-2);font:800 19px/1 var(--font-ui)}\n.unit .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px;position:relative;z-index:1}\n.unit b{font:800 17px/1.25 var(--font-ui);letter-spacing:-.01em}\n.u-desc{font:500 14px/1.35 var(--font-ui);color:var(--ink-2)}\n.go-ic{flex:none;color:#B8C0C8}.go-ic svg{width:20px;height:20px;display:block}\n.act-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}\n.act{flex-direction:column;align-items:flex-start;gap:12px;min-height:140px;padding:18px}\n.a-ic{display:grid;place-items:center;width:46px;height:46px;border-radius:15px;background:var(--accent-soft);color:var(--accent-2)}\n.a-ic svg{width:24px;height:24px}\n.act b{margin-top:auto;font:800 16.5px/1.2 var(--font-ui);letter-spacing:-.01em}\n.act.wide{grid-column:1/-1;flex-direction:row;align-items:center;gap:16px;min-height:0;padding:18px}\n.act.wide .tx{display:flex;flex-direction:column;gap:8px}\n.act.wide b{margin-top:0}\n\n/* instruction (always visible) */\n.instr{display:flex;flex-direction:column;gap:4px;padding:4px 0 2px;min-width:0}\n.i-main{margin:0;font:800 20px/1.3 var(--font-ui);letter-spacing:-.015em}\n.i-sub{margin:0;font:500 14.5px/1.4 var(--font-ui);color:var(--ink-2)}\n.head-row{display:flex;align-items:flex-start;justify-content:flex-end;gap:12px}\n.pill{flex:none;display:inline-flex;align-items:center;gap:6px;height:40px;margin-top:2px;padding:0 15px 0 12px;border:0;border-radius:999px;background:var(--ink);color:#fff;font:700 14px/1 var(--font-ui);cursor:pointer}\n.pill svg{width:15px;height:15px}\n.pill:disabled{opacity:.4}\n\n/* cover */\n.app[data-screen=\"cover\"] .top{display:none}\n.cover{flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:11vh 0 3vh;text-align:center}\n.cv-mid{display:flex;flex-direction:column;align-items:center;gap:14px;animation:rise .6s cubic-bezier(.2,.8,.3,1) both}\n.cv-join{position:relative;width:208px;height:96px;margin-bottom:10px}\n.cv-join span{position:absolute;top:0;display:grid;place-items:center;width:88px;height:88px;border-radius:26px;background:var(--card);box-shadow:var(--shadow);font:700 46px/1 var(--font-ko);color:var(--ink)}\n.cv-join .a{left:0;animation:cv-a 3.6s cubic-bezier(.5,0,.3,1) infinite}\n.cv-join .b{right:0;animation:cv-b 3.6s cubic-bezier(.5,0,.3,1) infinite}\n.cv-join .c{left:60px;background:var(--accent);color:#fff;opacity:0;animation:cv-c 3.6s cubic-bezier(.3,1.5,.5,1) infinite}\n@keyframes cv-a{0%,18%{transform:none;opacity:1}42%{transform:translateX(60px);opacity:1}46%,88%{transform:translateX(60px);opacity:0}100%{transform:none;opacity:1}}\n@keyframes cv-b{0%,18%{transform:none;opacity:1}42%{transform:translateX(-60px);opacity:1}46%,88%{transform:translateX(-60px);opacity:0}100%{transform:none;opacity:1}}\n@keyframes cv-c{0%,42%{opacity:0;transform:scale(.6)}52%{opacity:1;transform:scale(1.08)}60%,84%{opacity:1;transform:none}92%,100%{opacity:0;transform:scale(.8)}}\n.cv-title{margin:6px 0 0;font:800 clamp(34px,9.6vw,48px)/1.08 var(--font-ui);letter-spacing:-.03em;color:var(--ink)}\n.cv-title span{font-weight:800;color:var(--accent)}\n.cv-sub{margin:0;font:500 18px/1.4 var(--font-ui);color:var(--ink-2)}\n.cv-bottom{display:flex;flex-direction:column;align-items:center;gap:14px;width:100%;animation:rise .6s cubic-bezier(.2,.8,.3,1) .15s both}\n.cv-audio:empty{display:none}\n.cv-load{margin:0;font:600 14px/1.3 var(--font-ui);color:var(--muted)}\n.cv-err{display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 18px;border-radius:18px;background:var(--no-soft);max-width:340px}\n.cv-err p{margin:0;font:700 14px/1.35 var(--font-ui);color:#B4473F}\n.cv-err p+p{font-weight:500;color:var(--ink-2)}\n.cv-err .ghost{margin-top:6px}\n.cv-credit{margin:0;font:500 11px/1.5 var(--font-ui);color:#AEB6BD;text-align:center}\n\n/* Learn Sounds */\n.ls{display:flex;flex-direction:column;gap:16px;padding:4px 0 28px}\n.ls-body{display:flex;flex-direction:column;gap:14px}\n.note{display:flex;align-items:center;gap:12px;margin:0;padding:12px 14px;border-radius:16px;background:#FFF7E3;font:600 14px/1.4 var(--font-ui);color:#6F5410}\n.note .ex{flex:none;padding:7px 10px;border-radius:10px;background:#fff;font:700 16px/1 var(--font-ko);color:var(--ink)}\n.snd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:10px}\n.snd{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;min-height:106px;padding:12px 6px;border:0;border-radius:22px;background:var(--card);box-shadow:var(--shadow);cursor:pointer;transition:transform .15s,background-color .2s}\n.snd:active{transform:scale(.95)}\n.snd .lt{font:700 38px/1 var(--font-ko);color:var(--ink)}\n.snd .bk{font:600 15px/1 var(--font-ko);color:var(--muted)}\n.snd.heard::after{content:\"\";position:absolute;top:11px;right:11px;width:7px;height:7px;border-radius:50%;background:var(--accent)}\n.snd.playing{background:var(--accent);transform:scale(1.04)}\n.snd.playing .lt,.snd.playing .bk{color:#fff}\n.snd.playing::after{background:#fff}\n.cmp{display:flex;flex-direction:column;gap:10px}\n.cmp-head,.cmp-row{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}\n.cmp-head span{text-align:center;font:700 13px/1.2 var(--font-ui);color:var(--ink-2)}\n.cmp-row .snd{min-height:92px}\n.cmp-row .snd .lt{font-size:32px}\n.cmp-empty{border-radius:22px;border:1.5px dashed #D9DEE3}\n.jn-stage{display:flex;flex-direction:column;align-items:center;gap:20px;padding:26px 12px;border-radius:28px;background:var(--card);box-shadow:var(--shadow)}\n.jn-eq{display:flex;align-items:center;gap:12px;font:700 44px/1 var(--font-ko);color:var(--ink)}\n.jn-eq .plus,.jn-eq .arrow{font:600 26px/1 var(--font-ui);color:var(--muted)}\n.jn-eq .res{color:var(--accent)}\n.jn-eq.play .pa{animation:jn-a 2.1s cubic-bezier(.3,.7,.3,1) both}\n.jn-eq.play .pb{animation:jn-b 2.1s cubic-bezier(.3,.7,.3,1) both}\n.jn-eq.play .plus{animation:jn-fade 2.1s both}\n.jn-eq.play .arrow{animation:jn-fade2 2.8s both}\n.jn-eq.play .res{animation:jn-res 3.3s cubic-bezier(.3,1.5,.5,1) both}\n@keyframes jn-a{0%{transform:translateX(-26px);opacity:0}40%{transform:none;opacity:1}}\n@keyframes jn-b{0%{transform:translateX(26px);opacity:0}40%{transform:none;opacity:1}}\n@keyframes jn-fade{0%,30%{opacity:0}60%{opacity:1}}\n@keyframes jn-fade2{0%,55%{opacity:0}75%{opacity:1}}\n@keyframes jn-res{0%,60%{opacity:0;transform:scale(.4)}82%{opacity:1;transform:scale(1.15)}100%{opacity:1;transform:none}}\n.jn-block{display:grid;place-items:center;width:130px;height:130px;border:0;border-radius:34px;background:var(--bg);font:700 64px/1 var(--font-ko);color:var(--ink);cursor:pointer;transition:background-color .2s,color .2s}\n.jn-block.show{animation:pop-in .5s cubic-bezier(.3,1.4,.5,1) 2.3s both}\n/* 300단계: ㅐ·ㅔ·ㅙ·ㅞ는 합쳐지는 동작을 두 배로 천천히 (1.5초 → 3초) */\n.jn-eq.slow.play .pa,.jn-eq.slow.play .pb,.jn-eq.slow.play .plus{animation-duration:3s}\n.jn-eq.slow.play .arrow{animation-duration:4s}\n.jn-eq.slow.play .res{animation-duration:4.7s}\n.jn-block.slow.show{animation-duration:1s;animation-delay:3.3s}\n.jn-block.playing{background:var(--accent);color:#fff}\n.jn-strip{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}\n.chip{position:relative;display:grid;place-items:center;min-width:48px;height:48px;padding:0 6px;border:0;border-radius:15px;background:var(--card);box-shadow:var(--shadow);font:700 20px/1 var(--font-ko);color:var(--ink);cursor:pointer}\n.chip.cur{background:var(--ink);color:#fff}\n.chip.heard:not(.cur)::after{content:\"\";position:absolute;top:6px;right:6px;width:6px;height:6px;border-radius:50%;background:var(--accent)}\n\n/* Word Cards */\n.wc{display:flex;flex-direction:column;gap:16px;padding:4px 0 24px}\n.wc-card{display:flex;flex-direction:column;align-items:center;gap:12px;padding:22px 16px 20px;border-radius:30px;background:var(--card);box-shadow:var(--shadow);touch-action:pan-y;-webkit-user-select:none;user-select:none}\n.wc-card.in-r{animation:in-r .35s cubic-bezier(.2,.8,.3,1)}\n.wc-card.in-l{animation:in-l .35s cubic-bezier(.2,.8,.3,1)}\n@keyframes in-r{from{opacity:0;transform:translateX(26px)}to{opacity:1;transform:none}}\n@keyframes in-l{from{opacity:0;transform:translateX(-26px)}to{opacity:1;transform:none}}\n.wc-pic{width:min(100%,240px);aspect-ratio:4/3;padding:0;border:0;border-radius:24px;overflow:hidden;background:var(--bg);cursor:pointer}\n.wc-line{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:center;gap:2px 10px;margin:2px 0 0}\n.wc-word{padding:0 4px;border:0;background:none;font:700 46px/1.15 var(--font-ko);color:var(--ink);cursor:pointer}\n.wc-en{font:600 19px/1.2 var(--font-ui);color:var(--accent-2)}\n.wc-parts{display:flex;gap:8px}\n.part{display:grid;place-items:center;width:56px;height:56px;border:0;border-radius:17px;background:var(--bg);font:700 26px/1 var(--font-ko);color:var(--ink);cursor:pointer;transition:background-color .15s,color .15s}\n.part.on{background:var(--accent);color:#fff}\n.hint{margin:-2px 0 0;font:500 13.5px/1.3 var(--font-ui);color:var(--muted)}\n.wc-nav{display:flex;align-items:center;justify-content:space-between;gap:10px}\n.round{display:grid;place-items:center;width:52px;height:52px;flex:none;border:1px solid var(--line);border-radius:50%;background:#fff;color:var(--ink);cursor:pointer;transition:transform .12s}\n.round:active{transform:scale(.93)}\n.round.fill{border-color:var(--ink);background:var(--ink);color:#fff}\n.round svg{width:22px;height:22px}\n.round:disabled{opacity:.3;cursor:default}\n.wc-nav .p-txt{font:600 14px/1 var(--font-ui);color:var(--ink-2)}\n\n/* games */\n.game{flex:1;display:flex;flex-direction:column;gap:14px;padding:4px 0 20px}\n.prog{display:flex;align-items:center;gap:12px}\n.p-txt{flex:none;font:600 14px/1 var(--font-ui);color:var(--ink-2);font-variant-numeric:tabular-nums}\n.bar{flex:1;height:6px;border-radius:99px;background:#E4E8EC;overflow:hidden}\n.bar i{display:block;height:100%;width:0;border-radius:99px;background:var(--accent);transition:width .6s cubic-bezier(.3,.7,.3,1)}\n.g-mid{display:flex;flex-direction:column;align-items:center;gap:8px;padding:8px 0 2px}\n.speak{flex:none;display:flex;flex-direction:column;align-items:center;gap:8px;padding:0;border:0;background:none;cursor:pointer}\n.sp-c{display:grid;place-items:center;width:84px;height:84px;border-radius:50%;background:var(--ink);color:#fff;box-shadow:0 14px 28px -14px rgba(24,32,42,.65);transition:transform .15s,background-color .2s}\n.sp-c svg{width:36px;height:36px}\n.speak:active .sp-c{transform:scale(.93)}\n:host(.is-listening) .sp-c{background:var(--accent);animation:ring 1.2s infinite}\n.sp-t{font:700 13.5px/1 var(--font-ui);color:var(--ink-2)}\n.fb{min-height:27px;margin:0;text-align:center;font:800 20px/1.3 var(--font-ui);letter-spacing:-.01em;color:var(--ink-2)}\n.fb.ok{color:var(--accent-2);animation:pop-in .35s cubic-bezier(.3,1.5,.5,1)}\n.fb.no{color:var(--no);animation:fb-shake .35s}\n.fb.big{font-size:23px}\n@keyframes fb-shake{20%{transform:translateX(-5px)}40%{transform:translateX(4px)}60%{transform:translateX(-3px)}80%{transform:translateX(2px)}}\n.help{min-height:20px;margin:-6px 0 0;text-align:center;font:500 14px/1.35 var(--font-ui);color:var(--ink-2)}\n.choices{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}\n.choice{display:grid;place-items:center;min-height:100px;border:0;border-radius:24px;background:var(--card);box-shadow:var(--shadow);font:700 46px/1 var(--font-ko);color:var(--ink);cursor:pointer;animation:pop-in .38s cubic-bezier(.3,1.4,.5,1) both;animation-delay:calc(var(--i) * 45ms);transition:background-color .2s,color .2s,opacity .2s,transform .12s}\n.choice:active{transform:scale(.96)}\n.choice.right{background:var(--accent);color:#fff;animation:hop .5s cubic-bezier(.3,1.5,.5,1)}\n.choice.wrong{background:var(--no-soft);color:#D69A94;box-shadow:none;animation:fb-shake .4s}\n.choice:disabled:not(.right){opacity:.5;cursor:default}\n.wg-top{display:flex;align-items:center;justify-content:center;gap:24px}\n.wg-pic{width:112px;aspect-ratio:4/3;border-radius:20px;overflow:hidden;background:var(--card);box-shadow:var(--shadow)}\n.area{display:flex;flex-direction:column;align-items:center;gap:10px}\n.area-t{margin:0;font:600 13px/1 var(--font-ui);color:var(--muted)}\n.slots{display:flex;justify-content:center;gap:10px}\n.slot{display:grid;place-items:center;width:62px;height:62px;border-radius:18px;border:2px dashed #CDD4DA;font:700 30px/1 var(--font-ko);color:var(--ink)}\n.slot.filled{border:0;background:var(--card);box-shadow:var(--shadow);animation:land .26s cubic-bezier(.3,1.4,.5,1)}\n.slots.done .slot{background:var(--accent);color:#fff;animation:hop .5s cubic-bezier(.3,1.5,.5,1) both}\n.slots.done .slot:nth-child(2){animation-delay:.07s}.slots.done .slot:nth-child(3){animation-delay:.14s}\n.wg-en{min-height:22px;margin:-2px 0 0;font:600 17px/1.2 var(--font-ui);color:var(--accent-2)}\n.wg-ch{width:100%;display:flex;flex-wrap:wrap;justify-content:center;gap:12px}\n.wg-ch .choice{width:88px;min-height:78px;font-size:34px}\n.choice.used{visibility:hidden}\n.flyer2{position:fixed;z-index:80;display:grid;place-items:center;border-radius:24px;background:var(--card);box-shadow:var(--shadow);font:700 34px/1 var(--font-ko);color:var(--ink);pointer-events:none;transform-origin:0 0}\n\n/* results */\n.res{display:flex;flex-direction:column;align-items:center;gap:10px;padding:38px 0 28px;text-align:center;animation:rise .5s cubic-bezier(.2,.8,.3,1) both}\n.res-ic{display:grid;place-items:center;width:96px;height:96px;border-radius:50%;background:var(--accent);color:#fff;box-shadow:0 18px 34px -16px rgba(22,179,138,.85);animation:pop-in .6s cubic-bezier(.3,1.5,.5,1) both}\n.res-ic svg{width:46px;height:46px}\n.res h2{margin:14px 0 0;font:800 32px/1.1 var(--font-ui);letter-spacing:-.025em}\n.res-sub{margin:0;font:500 16px/1.4 var(--font-ui);color:var(--ink-2)}\n.res-score{margin:8px 0 20px;font:600 17px/1.3 var(--font-ui);color:var(--ink-2)}\n.res-score b{font:800 28px/1 var(--font-ui);color:var(--ink)}\n.res-btns{display:flex;flex-direction:column;align-items:center;gap:10px;width:100%}\n\n/* word pictures */\n.emo{display:grid;place-items:center;width:100%;height:100%;background:radial-gradient(circle at 50% 44%,#FFFFFF 0,#EEF2F1 78%)}\n.wc-pic .emo svg,.wg-pic .emo svg{display:block;width:62%;height:62%}\n\n/* menu sheet + toast */\n.sheet-wrap{position:fixed;inset:0;z-index:100;display:flex;align-items:flex-end;justify-content:center;background:rgba(24,32,42,.3);animation:od-fade .2s both}\n.sheet{width:min(100%,520px);display:flex;flex-direction:column;gap:12px;padding:22px 20px max(20px,env(safe-area-inset-bottom));border-radius:28px 28px 0 0;background:#fff;animation:sheet-up .3s cubic-bezier(.2,.8,.3,1) both}\n@media (min-width:600px){.sheet-wrap{align-items:center}.sheet{border-radius:28px}}\n.sheet h2{margin:0;font:800 22px/1.2 var(--font-ui);letter-spacing:-.02em}\n.sheet h3{margin:8px 0 0;font:700 14px/1 var(--font-ui);color:var(--muted)}\n.row-btn{display:flex;align-items:center;gap:12px;padding:14px 16px;border:0;border-radius:16px;background:var(--bg);font:700 16.5px/1 var(--font-ui);color:var(--ink);cursor:pointer}\n.row-btn svg{width:22px;height:22px;color:var(--accent-2)}\n.set-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 4px;font:700 16.5px/1.2 var(--font-ui)}\n.switch{display:inline-flex;align-items:center;gap:8px;min-width:84px;padding:4px 12px 4px 4px;border:0;border-radius:99px;background:#E4E8EB;color:var(--ink-2);font:700 14px/1 var(--font-ui);cursor:pointer}\n.sw-k{width:28px;height:28px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.2)}\n.switch[aria-checked=\"true\"]{flex-direction:row-reverse;padding:4px 4px 4px 12px;background:var(--accent);color:#fff}\n.sheet .cta{margin-top:6px}\n.toast{position:fixed;left:50%;bottom:max(18px,env(safe-area-inset-bottom));z-index:120;transform:translateX(-50%);width:min(92vw,420px);display:flex;flex-direction:column;align-items:center;gap:6px;padding:16px 18px;border-radius:22px;background:#fff;box-shadow:0 20px 44px -18px rgba(16,24,40,.45);text-align:center;animation:rise .3s both}\n.toast p{margin:0}\n.t-main{font:800 16px/1.3 var(--font-ui);color:var(--ink)}\n.t-sub{font:500 14px/1.35 var(--font-ui);color:var(--ink-2)}\n.toast .cta{margin-top:6px}\n@keyframes sheet-up{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}\n@keyframes od-fade{from{opacity:0}to{opacity:1}}\n@media (max-width:380px){.choice{min-height:88px;font-size:40px}.snd-grid{grid-template-columns:repeat(auto-fill,minmax(86px,1fr))}.i-main{font-size:18.5px}.h-title{font-size:25px}.act{min-height:128px;padding:16px}}\n\n/* ── Introduction to Hangeul ── */\n.intro-card{min-height:104px;background:var(--ink);color:#fff;padding-right:18px}\n.intro-card .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}\n.intro-card b{font:800 17px/1.25 var(--font-ui);letter-spacing:-.01em;color:#fff}\n.intro-card .u-desc{color:rgba(255,255,255,.72)}\n.intro-card .u-desc b,.intro-card [lang=\"ko\"]{font:inherit;color:inherit}\n.intro-card .st{color:rgba(255,255,255,.6)}.intro-card .st i{background:rgba(255,255,255,.35)}\n.intro-card .st1{color:#FFD27A}.intro-card .st1 i{background:#F4B53A}\n.intro-card .st2{color:#7FE3C4}.intro-card .st2 i{background:var(--accent)}\n.intro-card .go-ic{color:rgba(255,255,255,.45)}\n.ic-play{flex:none;display:grid;place-items:center;width:46px;height:46px;border-radius:15px;background:var(--accent);color:#fff}\n.ic-play svg{width:20px;height:20px;margin-left:2px}\n.h-sub{margin:-2px 0 6px;font:500 15px/1.4 var(--font-ui);color:var(--ink-2)}\n.chap .meta{display:flex;align-items:center;gap:12px}\n.chap .min{font:600 12.5px/1 var(--font-ui);color:var(--muted)}\n.play-ic{flex:none;display:grid;place-items:center;width:42px;height:42px;border-radius:50%;background:var(--accent-soft);color:var(--accent-2)}\n.play-ic svg{width:17px;height:17px;margin-left:2px}\n\n.ip{flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;gap:12px;padding:2px 0 12px}\n.ip>*{width:min(100%,560px,(100dvh - 330px) * 4 / 3)}\n.ip-top{display:flex;align-items:center;gap:12px}\n.ip-ch,.ip-n{flex:none;font:700 13px/1 var(--font-ui);color:var(--ink-2)}\n.ip-n{color:var(--muted);min-width:34px;text-align:right}\n.ip-bar{flex:1;height:6px;border-radius:99px;background:#E3E7EB;overflow:hidden}\n.ip-bar i{display:block;height:100%;width:0;border-radius:inherit;background:var(--accent);transition:width .45s}\n.ip-stage{aspect-ratio:4/3;border-radius:26px;background:var(--card);box-shadow:var(--shadow);overflow:hidden}\n.ip-stage svg{display:block;width:100%;height:100%}\n.ip-stage .ag{transform-box:fill-box;transform-origin:center}\n.ip-stage .en{font-family:var(--font-ui);font-weight:700}\n.ip-stage .kr{font-family:var(--font-ko);font-weight:700}\n.ip-stage .hz{font-family:\"Songti SC\",\"Noto Serif CJK KR\",\"Noto Serif KR\",\"Batang\",serif;font-weight:700}\n.ip-stage .pulse{animation:ip-pulse 1.4s ease-in-out infinite}\n@keyframes ip-pulse{50%{opacity:.35}}\n.ip-cap{margin:0;min-height:4.35em;font:600 17px/1.45 var(--font-ui);color:var(--ink);text-align:center;text-wrap:balance}\n.ip-cap b{font:700 1.12em/1 var(--font-ko);color:var(--accent-2);padding:0 1px}\n.ip-ctrl,.ip-end{display:flex;align-items:center;justify-content:center;gap:22px;margin-top:4px}\n.ip-ctrl[hidden],.ip-end[hidden]{display:none}\n.ip-end{gap:14px}\n.ip-btn{flex:none;display:grid;place-items:center;width:52px;height:52px;border:0;border-radius:50%;background:var(--card);box-shadow:var(--shadow);color:var(--ink);cursor:pointer;transition:transform .12s,opacity .15s}\n.ip-btn:active{transform:scale(.92)}\n.ip-btn svg{width:22px;height:22px}\n.ip-btn:disabled{opacity:.35;cursor:default;transform:none}\n.ip-main{width:66px;height:66px;background:var(--ink);color:#fff}\n.ip-main svg{width:26px;height:26px}\n.ip-end .cta{flex:1;max-width:300px;padding:0 20px}\n\n/* ── Final Consonants (batchim) ── */\n.sr{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}\n.fl{display:flex;flex-direction:column;gap:14px;min-height:100%;padding:4px 0 20px}\n.fl-chips{display:flex;justify-content:center;gap:6px}\n.fl-chips span{display:grid;place-items:center;width:34px;height:34px;border-radius:11px;background:#E9ECEF;color:#A3ACB5;font:700 17px/1 var(--font-ko)}\n.fl-chips .done{background:var(--accent-soft);color:var(--accent-2)}\n.fl-chips .cur{background:var(--ink);color:#fff}\n.fl-head{display:flex;align-items:center;gap:14px}\n.fl-big{flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;width:96px;height:96px;border:0;border-radius:26px;background:var(--card);box-shadow:var(--shadow);cursor:pointer}\n.fl-big:active{transform:scale(.96)}\n.fl-big b{font:700 50px/1 var(--font-ko);color:#0FA57D}\n.fl-big i{font:700 12.5px/1 var(--font-ui);font-style:normal;color:var(--ink-2)}\n.fl-note{margin:0;font:700 17px/1.4 var(--font-ui);color:var(--ink)}\n.fl-pair{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n.fl-ex{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;min-height:128px;padding:14px 8px;border:2px solid transparent;border-radius:22px;background:var(--card);box-shadow:var(--shadow);cursor:pointer;color:var(--ink);transition:border-color .2s,transform .15s}\n.fl-ex:active{transform:scale(.98)}\n.fl-ex.playing{border-color:var(--accent);background:#FBFEFD}\n.fl-lang{font:700 12px/1 var(--font-ui);color:var(--muted);letter-spacing:.02em}\n.fl-enw{font:800 34px/1 var(--font-ui);letter-spacing:-.01em;color:var(--ink)}\n.fl-enw b{font-weight:800;color:#0FA57D;text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:7px}\n.fl-ko{display:inline-flex;align-items:center}\n.fl-ko .syl{display:block}\n.fl-again{align-self:center;margin:0;background:#fff;color:var(--ink);box-shadow:var(--shadow);height:44px}\n.fl-group{padding:12px 14px;border-radius:18px;background:var(--accent-soft)}\n.fl-gt{margin:0 0 10px;font:700 14.5px/1.35 var(--font-ui);color:var(--ink);text-align:center}\n.fl-gl{display:flex;flex-wrap:nowrap;align-items:center;justify-content:center;gap:2px}\n.fl-gl span{display:grid;place-items:center;width:clamp(28px,8.4vw,36px);height:36px;border-radius:10px;background:#fff;font:700 19px/1 var(--font-ko);color:#0FA57D}\n.fl-gl i{font-style:normal;font-weight:700;font-size:12px;color:#8FB8A9}\n.fl-stop{display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:18px;background:#FFF5F3}\n.fl-stop svg{flex:none;width:84px;height:49px}\n.fl-stop p{margin:0;font:700 14.5px/1.45 var(--font-ui);color:var(--ink)}\n.fl-nav{position:sticky;bottom:0;z-index:4;display:flex;gap:10px;margin:auto -2px 0;padding:14px 2px 6px;background:linear-gradient(rgba(245,246,248,0),var(--bg) 34%)}\n.fl-nav .ghost{flex:none;padding:0 24px}\n.fl-nav .cta{flex:1}\n.fl-intro .fl-nav{width:100%}\n.lips{position:absolute;right:10px;bottom:10px;width:40px;height:24px}\n.lips .lp-in{transform-box:fill-box;transform-origin:center;transform:scaleY(.1)}\n.lips .lp-bot{transform-box:fill-box;transform-origin:center top}\n.lips.talk .lp-in{animation:lips-in 1.1s ease both}\n.lips.talk .lp-bot{animation:lips-bot 1.1s ease both}\n@keyframes lips-in{0%{transform:scaleY(.1)}18%,58%{transform:scaleY(1)}76%,100%{transform:scaleY(.1)}}\n@keyframes lips-bot{0%{transform:none}18%,58%{transform:translateY(3px)}76%,100%{transform:none}}\n.fl-intro{align-items:center;text-align:center}\n.fl-hero{display:grid;place-items:center;width:204px;height:204px;margin-top:6px;border:0;border-radius:42px;background:var(--card);box-shadow:var(--shadow);cursor:pointer}\n.fl-hero-in{position:relative;display:block;width:150px;height:150px}\n.fl-hero-in .syl{display:block}\n.fl-tag{position:absolute;left:calc(100% + 2px);top:78%;padding:6px 10px;border-radius:999px;background:#0FA57D;color:#fff;font:700 12.5px/1 var(--font-ui);transform:translateY(-50%);white-space:nowrap}\n.fl-tag::before{content:\"\";position:absolute;left:-5px;top:50%;width:10px;height:10px;background:inherit;transform:translateY(-50%) rotate(45deg);border-radius:2px}\n.fl-intro .h-title{margin:4px 0 0}\n.fl-lead{margin:0;max-width:340px;font:500 16.5px/1.45 var(--font-ui);color:var(--ink-2)}\n.fl-lead.strong{font-weight:800;color:var(--ink)}\n.fl-seven{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}\n.fl-seven span{display:flex;flex-direction:column;align-items:center;gap:5px;width:40px;padding:9px 0 8px;border-radius:14px;background:var(--card);box-shadow:var(--shadow)}\n.fl-seven b{font:700 21px/1 var(--font-ko);color:#0FA57D}\n.fl-seven i{font:700 11.5px/1 var(--font-ui);font-style:normal;color:var(--ink-2)}\n.dz{display:flex;align-items:center;justify-content:center;gap:22px;padding:8px 0}\n.dz-block{position:relative;flex:none;width:min(50vw,210px);aspect-ratio:1;border-radius:30px;background:var(--card);box-shadow:var(--shadow);cursor:default;transition:box-shadow .3s}\n.dz-cv,.dz-res{position:absolute;inset:0;display:grid;place-items:center}\n.dz-cv{transform-origin:0 0}\n.dz-res{opacity:0}\n.dz-slot{position:absolute;left:21%;right:21%;top:62%;bottom:5%;border:2.5px dashed rgba(15,165,125,.42);border-radius:16px;background:rgba(15,165,125,.05);transition:background-color .15s,border-color .15s,transform .15s,opacity .2s}\n.dz-slot.hot{background:rgba(15,165,125,.18);border-color:#0FA57D;transform:scale(1.06)}\n.dz-slot.gone{opacity:0}\n.dz-block.made{box-shadow:0 0 0 3px var(--accent),var(--shadow);cursor:pointer}\n.dz-tile{position:relative;z-index:3;flex:none;display:grid;place-items:center;width:84px;height:84px;border:0;border-radius:24px;background:var(--accent-soft);box-shadow:var(--shadow);color:#0FA57D;font:700 46px/1 var(--font-ko);touch-action:none;cursor:grab;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}\n.dz-tile.drag{z-index:6;cursor:grabbing;box-shadow:0 18px 30px -12px rgba(16,24,40,.38)}\n.dz-tile:disabled{cursor:default}\n.dz-guide{position:fixed;z-index:60;pointer-events:none}\n.dz-ghost{position:absolute;inset:0;display:grid;place-items:center;border-radius:24px;background:rgba(228,246,239,.92);color:#0FA57D;font:700 46px/1 var(--font-ko)}\n.dz-hand{position:absolute;left:38%;top:52%;width:48px;height:48px}\n.dz-hand svg{display:block;width:100%;height:100%}\n.fl .fb{min-height:30px;margin:0;text-align:center}\n@media (max-height:680px){.fl{gap:10px;padding-bottom:0}.fl-big{width:78px;height:78px}.fl-big b{font-size:40px}.fl-note{font-size:16px}.fl-ex{min-height:100px;gap:8px}.fl-hero{width:170px;height:170px}.fl-group{padding:10px 12px}.fl-gt{margin-bottom:8px;font-size:13.5px}.fl-stop{padding:8px 12px}.fl-stop p{font-size:13.5px}}\n\n/* ── Build a Syllable ── */\n.bs-entry{min-height:100px;padding-right:18px;background:linear-gradient(135deg,#FFFFFF 0%,#F2FBF7 100%)}\n.bs-ic{flex:none;display:flex;align-items:center;justify-content:center;gap:1px;width:46px;height:46px;border-radius:15px;background:var(--ink)}\n.bs-ic b{font:700 15px/1 var(--font-ko)}.bs-ic b:first-child{color:#8DB4FF}.bs-ic b:last-child{color:#FFB56B}\n.bs-ic i{font:800 11px/1 var(--font-ui);font-style:normal;color:rgba(255,255,255,.6)}\n.bs{--box:min(62vw,244px,calc(100dvh - 440px));gap:12px}\n.bs.two{--box:min(62vw,244px,calc(100dvh - 520px))}\n.bs-top{display:flex;flex-direction:column;align-items:center;gap:6px}\n.bs-top .i-main{margin:0}\n.bs-goal-row{display:flex;align-items:center;gap:12px}\n.bs-goal{display:grid;place-items:center;min-width:96px;height:96px;padding:0 10px;border:0;border-radius:28px;background:var(--card);box-shadow:var(--shadow);font:700 64px/1 var(--font-ko);color:var(--ink);cursor:pointer}\n.bs-goal.in{animation:pop-in .4s cubic-bezier(.3,1.4,.5,1)}\n.bs-spk{width:52px;height:52px}.bs-spk svg{width:22px;height:22px}\n.bs-tray{--cs:72px;display:grid;grid-template-columns:repeat(var(--cols,4),var(--cs));justify-content:center;gap:10px}\n.bs-home{position:relative;width:var(--cs);height:var(--cs);border-radius:20px;border:2px dashed #D5DBE1;animation:rise .4s cubic-bezier(.2,.8,.3,1) both;animation-delay:calc(var(--i,0) * 45ms)}\n.bs-card{position:absolute;inset:-2px;display:grid;place-items:center;padding:0;border:0;border-radius:20px;box-shadow:var(--shadow);font:700 38px/1 var(--font-ko);touch-action:none;cursor:grab;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;transition:background-color .25s,box-shadow .25s,color .25s}\n.bs-card.c{background:#EAF1FF;color:#2F6BEA}\n.bs-card.v{background:#FFF1E2;color:#D9720F}\n.bs-card.drag{z-index:20;cursor:grabbing;box-shadow:0 18px 30px -12px rgba(16,24,40,.38)}\n.bs-card:disabled{cursor:default}\n.bs-card span{display:block;pointer-events:none;transition:transform .3s cubic-bezier(.25,.8,.3,1)}\n.bs-hint{position:absolute;inset:24px;display:grid;place-items:center;text-align:center;font:600 15px/1.4 var(--font-ui);color:var(--muted);pointer-events:none;transition:opacity .2s}\n.bs-box.has .bs-hint{opacity:0}\n.bs-hint.flash{animation:fb-shake .4s;color:var(--ink)}\n.bs-box{position:relative;align-self:center;width:var(--box);height:var(--box);min-width:170px;min-height:170px;border-radius:30px;background:var(--card);box-shadow:var(--shadow);outline:3px dashed rgba(24,32,42,.14);outline-offset:-12px;transition:outline-color .15s,box-shadow .3s,transform .15s}\n.bs-box.hot{outline-color:var(--accent);transform:scale(1.02)}\n.bs-box.made{outline-color:transparent;box-shadow:0 0 0 3px var(--accent),var(--shadow)}\n.bs-box.shake{animation:bs-shake .42s}\n@keyframes bs-shake{20%{transform:translateX(-9px)}40%{transform:translateX(8px)}60%{transform:translateX(-5px)}80%{transform:translateX(3px)}}\n.bs-card.in{inset:auto;z-index:2;border-radius:14px;background:transparent;box-shadow:none;cursor:pointer;font-size:calc(max(var(--box),170px) * .44)}\n.bs-card.in[data-shape=\"tall\"] span{transform:scale(.92,1.32)}\n.bs-card.in[data-shape=\"flat\"] span{transform:scale(1.42,.86)}\n.bs-card.in[data-shape=\"top\"] span{transform:scale(1.02,.86)}\n.bs-card.in[data-shape=\"left\"] span{transform:scale(.96,1.08)}\n.bs-made{position:absolute;inset:0;display:grid;place-items:center;opacity:0;font:700 calc(max(var(--box),170px) * .7)/1 var(--font-ko);color:var(--ink);pointer-events:none}\n@media (max-height:700px){.bs{gap:8px}.bs-goal{height:74px;min-width:74px;border-radius:22px;font-size:50px}.bs-tray{--cs:60px;gap:8px}.bs-card{font-size:32px}.bs-hint{font-size:14px}}\n.bs-entry .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}\n.bs-entry .tx>b{font:800 17px/1.25 var(--font-ui);letter-spacing:-.01em}\n.bs-fz{position:absolute;left:12%;right:12%;top:60%;bottom:4%;display:flex;align-items:flex-end;justify-content:center;padding-bottom:6px;border:2.5px dashed rgba(15,165,125,.38);border-radius:16px;background:rgba(15,165,125,.05);pointer-events:none;transition:opacity .2s,background-color .15s,border-color .15s}\n.bs-fz i{font:700 11.5px/1 var(--font-ui);font-style:normal;letter-spacing:.02em;color:#0FA57D}\n.bs-box.hotf .bs-fz{background:rgba(15,165,125,.16);border-color:#0FA57D}\n.bs-box.hasf .bs-fz,.bs-box.made .bs-fz{opacity:0}\n.bs.bs3 .bs-hint{inset:20px 20px 42% 20px}\n.bs-card.in.bat{color:#0FA57D}\n.bs-card.in[data-shape=\"left3\"] span{transform:scale(.92,.92)}\n.bs-card.in[data-shape=\"top3\"] span{transform:scale(1,.7)}\n.bs-card.in[data-shape=\"tall3\"] span{transform:scale(.86,.98)}\n.bs-card.in[data-shape=\"flat3\"] span{transform:scale(1.4,.6)}\n.bs-card.in[data-shape=\"bottom\"] span{transform:scale(1.16,.72)}\n.bs-made .syl{display:block}\n\n/* ── activity steps (in order) ── */\n.act-list{display:flex;flex-direction:column;gap:10px}\n.act.step{flex-direction:row;align-items:center;gap:12px;min-height:84px;padding:14px 14px 14px 12px}\n.act.step .a-n{flex:none;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--ink);color:#fff;font:800 13px/1 var(--font-ui)}\n.act.step .a-ic{flex:none;width:44px;height:44px;border-radius:14px}\n.act.step .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}\n.act.step b{margin:0;font:800 16.5px/1.2 var(--font-ui)}\n.act.step .u-desc{font:500 13.5px/1.3 var(--font-ui);color:var(--ink-2)}\n\n/* ── a small, faint sticker: this plays sound ── */\n.aud,.snd,.jn-block,.wc-pic,.part,.fl-big,.fl-ex,.fl-hero,.dz-block.made{position:relative}\n.aud::before,.snd::before,.jn-block::before,.wc-pic::before,.wc-word::after,.part::before,.fl-big::before,.fl-ex::before,.fl-hero::before,.dz-block.made::before{content:\"\";position:absolute;right:7px;bottom:7px;width:15px;height:15px;opacity:.3;pointer-events:none;background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M11 5 6.5 9H3v6h3.5L11 19z' fill='%2318202A'/%3E%3Cpath d='M15.5 8.8a4.6 4.6 0 0 1 0 6.4M18.4 6.2a8.4 8.4 0 0 1 0 11.6' fill='none' stroke='%2318202A' stroke-width='2.2' stroke-linecap='round'/%3E%3C/svg%3E\") center/contain no-repeat}\n.part::before{right:4px;bottom:4px;width:11px;height:11px}\n.wc-word{position:relative}\n.wc-word::after{right:-14px;bottom:auto;top:2px;width:13px;height:13px}\n.wc-pic::before{right:10px;bottom:10px;width:18px;height:18px;opacity:.38}\n.fl-ex::before,.fl-big::before{top:8px;bottom:auto;right:8px}\n\n/* ── Build a Syllable (jamo blocks, like wooden toys) ── */\n.bw{gap:10px;min-height:100%}\n.bw-top{display:flex;flex-direction:column;align-items:center;gap:10px}\n.bw-pic{width:min(46vw,150px);aspect-ratio:4/3;border-radius:20px;overflow:hidden;background:var(--card);box-shadow:var(--shadow);cursor:pointer}\n.bw-pic .emo,.bw-pic svg{display:block;width:100%;height:100%}\n.bw-blocks{--blk:80px;display:flex;justify-content:center;gap:10px;width:100%}\n.bw-slot{position:relative;width:var(--blk);height:var(--blk);padding:0;border:0;background:none;cursor:pointer;animation:rise .4s cubic-bezier(.2,.8,.3,1) both;animation-delay:calc(var(--i,0) * 60ms)}\n.bw-slot .gh,.bw-slot .cur{position:absolute;inset:0;display:grid;place-items:center;font:700 calc(var(--blk) * .78)/1 var(--font-ko)}\n.bw-slot .gh{color:#E2E6EA}\n.bw-slot .cur{color:var(--ink)}\n.bw-slot::after{content:\"\";position:absolute;left:12%;right:12%;bottom:-6px;height:4px;border-radius:4px;background:#E2E6EA;transition:background-color .2s}\n.bw-slot.hot::after{background:var(--accent)}\n.bw-slot.hot .gh{color:#CFEFE4}\n.bw-slot.done::after{background:var(--accent)}\n.bw-slot.nope{animation:bs-shake .42s}\n.bw-blocks.is-word .bw-slot .cur{color:var(--accent-2)}\n.bw-slot.aud::before{right:2px;bottom:4px;width:12px;height:12px}\n.bw-res{display:flex;align-items:center;gap:10px;margin:2px 0 0;font:800 22px/1.2 var(--font-ui)}\n.bw-res .ko{font:700 26px/1 var(--font-ko)}.bw-res .dash{color:var(--muted)}.bw-res .en{color:var(--accent-2)}\n.bw-rep{width:44px;height:44px}.bw-rep svg{width:20px;height:20px}\n.bw-instr{margin:0;text-align:center}\n.bw-field{--tile:56px;position:relative;flex:1;min-height:230px;margin:0 -4px}\n.bw-defs{position:absolute;width:0;height:0;overflow:hidden}\n.bw-tile{position:absolute;left:0;top:0;width:var(--tile);height:var(--tile);margin:calc(var(--tile) / -2) 0 0 calc(var(--tile) / -2);display:grid;place-items:center;\n  transform:rotate(var(--r,0deg));touch-action:none;cursor:grab;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;\n  filter:drop-shadow(0 5px 4px rgba(92,56,16,.26));animation:bw-in .42s cubic-bezier(.3,1.4,.5,1) backwards;animation-delay:var(--d,0s)}\n.bw-tile svg{width:126%;height:126%;overflow:visible;pointer-events:none}\n.bw-tile path{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-width:14}\n.bw-tile .side{stroke:#B37C3E}\n.bw-tile .face{stroke:url(#bwWood)}\n.bw-tile .grain{stroke:url(#bwGrain)}\n.bw-tile .shine{stroke:rgba(255,248,232,.42);stroke-width:2.2}\n.bw-tile.lift{z-index:10;cursor:grabbing;filter:drop-shadow(0 16px 12px rgba(92,56,16,.32))}\n.bw-tile.sel{filter:drop-shadow(0 0 3px var(--accent)) drop-shadow(0 0 3px var(--accent)) drop-shadow(0 5px 4px rgba(92,56,16,.22))}\n.bw-tile.gone{animation:bw-out .34s ease-in forwards;pointer-events:none}\n@keyframes bw-out{to{opacity:0;transform:scale(.6) rotate(var(--r,0deg))}}\n@keyframes bw-in{from{opacity:0;transform:translateY(14px) rotate(var(--r,0deg)) scale(.7)}to{opacity:1;transform:rotate(var(--r,0deg))}}\n.bw-slot.gulp .cur{animation:bw-gulp .26s ease-out}\n@keyframes bw-gulp{0%{transform:scale(.84);opacity:.5}60%{transform:scale(1.06);opacity:1}100%{transform:scale(1)}}\n\n/* ── Write Letters (trace) ── */\n.wr{gap:10px}\n.wr-top{display:flex;flex-direction:column;align-items:center;gap:8px}\n.wr-top .i-main{margin:0}\n.wr-goal-row{display:flex;align-items:center;gap:12px}\n.wr-goal{display:grid;place-items:center;min-width:64px;height:64px;padding:0 10px;border:0;border-radius:20px;background:var(--card);box-shadow:var(--shadow);font:700 40px/1 var(--font-ko);color:var(--ink);cursor:pointer}\n.wr-goal.in{animation:pop-in .4s cubic-bezier(.3,1.4,.5,1)}\n.wr-again{height:44px;margin:0;background:#fff;color:var(--ink);box-shadow:var(--shadow)}\n.wr-again svg{width:18px;height:18px}\n.wr-pad{position:relative;align-self:center;width:min(100%,440px,calc(100dvh - 330px));min-width:260px;aspect-ratio:1;border-radius:28px;background:#EEF0F3;touch-action:none;cursor:crosshair}\n.wr-pad.won{animation:pop-in .4s cubic-bezier(.3,1.4,.5,1)}\n.wr-pad svg{display:block;width:100%;height:100%;overflow:visible}\n.wr-grid{fill:none;stroke:#DDE1E6;stroke-width:.6;stroke-dasharray:2 2}\n.wr-guide{fill:none;stroke:#D2D7DD;stroke-width:7.5;stroke-linecap:round;stroke-linejoin:round;transition:stroke .25s}\n.wr-guide.next{stroke:#BFC6CE}\n.wr-guide.done{stroke:var(--ink)}\n.wr-guide.done.r-c{stroke:#2F6BEA}.wr-guide.done.r-v{stroke:#D9720F}.wr-guide.done.r-f{stroke:#0FA57D}\n.wr-demo{fill:none;stroke:var(--accent);stroke-width:7.5;stroke-linecap:round;stroke-linejoin:round;opacity:.85}\n.wr-head{fill:#0E7F61}\n.wr-ink{fill:none;stroke:#3D7BF7;stroke-width:6;stroke-linecap:round;stroke-linejoin:round;opacity:.85}\n.wr-dot circle{fill:var(--accent);stroke:#fff;stroke-width:1.4}\n.wr-dot text{fill:#fff;font:800 5.2px/1 var(--font-ui);text-anchor:middle;dominant-baseline:central}\n@media (max-height:700px){.wr-goal{height:54px;min-width:54px;font-size:34px}.wr-pad{width:min(100%,calc(100dvh - 300px))}}\n\n/* ── Total Review ── */\n.rv-card .rv-ic{background:#FFF1D6;color:#C7811C}\n.rv-card .rv-ic svg{width:24px;height:24px}\n.rv-sets{display:flex;flex-wrap:wrap;gap:5px;margin:4px 0 16px}\n.rv-set{min-width:40px;height:36px;padding:0 8px;border:0;border-radius:999px;background:var(--card);box-shadow:var(--shadow);color:var(--ink-2);font:700 13px/1 var(--font-ui);cursor:pointer;transition:background-color .2s,color .2s}\n.rv-set.on{background:var(--ink);color:#fff}\n.rv-h{margin:24px 0 10px;font:800 16px/1.2 var(--font-ui);color:var(--ink)}\n.rv-h .rv-n{color:var(--muted);font-weight:600}\n.rv-words{display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:10px;padding-bottom:28px}\n.rv-word{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;padding:10px 6px 12px;border:0;border-radius:18px;background:var(--card);box-shadow:var(--shadow);color:var(--ink);cursor:pointer}\n.rv-word .rv-pic{display:block;width:48px;height:48px;margin-bottom:2px}\n.rv-word .rv-pic .emo{background:none}\n.rv-word .rv-pic svg{display:block;width:100%;height:100%}\n.rv-word b{font:700 18px/1.25 var(--font-ko)}\n.rv-word .rv-en{font:500 12px/1.25 var(--font-ui);color:var(--ink-2);text-align:center}\n.rv-word.on{box-shadow:0 0 0 2px var(--accent),var(--shadow)}\n.bw-punct{align-self:center;font:700 calc(var(--blk) * .62)/1 var(--font-ko);color:#B9C1C8;margin:0 -2px}\n.bw-blocks.is-word .bw-punct{color:var(--accent-2)}\n.bw-gap{flex:none;width:calc(var(--blk) * .22)}\n\n/* Syllable Game: wooden square blocks */\n.sy-top{display:flex;flex-direction:column;align-items:center;gap:10px}\n.sy-answer{display:flex;flex-direction:column;align-items:center;gap:6px}\n.sy-slots{display:flex;align-items:center;justify-content:center;gap:10px}\n.sy-slots.shake{animation:shake .42s cubic-bezier(.36,.07,.19,.97)}\n.sy-slot{position:relative;flex:none;width:var(--s,64px);height:var(--s,64px);border-radius:16px;border:2px dashed #D3D9DF;background:rgba(255,255,255,.7)}\n.sy-slot.rsv{border-color:transparent;background:transparent}\n.sy-punct{font:700 calc(var(--s,64px) * .62)/1 var(--font-ko);color:#B9C1C8}\n.sy-gap{flex:none;width:calc(var(--s,64px) * .2)}\n.sy-tile,.sy-chip,.sy-flyer{border:0;border-radius:15px;background:linear-gradient(160deg,#F7DFAE 0%,#EBC789 55%,#DDAF6B 100%);\n  box-shadow:inset 0 2px 0 rgba(255,255,255,.55),inset 0 -4px 0 rgba(150,98,38,.28),0 6px 12px -6px rgba(110,70,20,.45);color:#5B3A17;font-family:var(--font-ko);font-weight:700}\n.sy-tile::before,.sy-chip::before,.sy-flyer::before{content:\"\";position:absolute;inset:0;border-radius:inherit;background:repeating-linear-gradient(100deg,rgba(150,98,38,.07) 0 3px,transparent 3px 11px);pointer-events:none}\n.sy-tile span,.sy-flyer span{position:relative}\n.sy-chip{position:absolute;inset:-2px;display:grid;place-items:center;padding:0;font-size:calc(var(--s,64px) * .5);line-height:1;animation:land .26s cubic-bezier(.3,1.4,.5,1);pointer-events:none;transition:background .2s,color .2s}\n.sy-chip.last{pointer-events:auto;cursor:pointer}\n.sy-slot.right .sy-chip{background:var(--accent);color:#fff;box-shadow:inset 0 -4px 0 rgba(0,0,0,.12);animation:hop .52s cubic-bezier(.3,1.5,.5,1) both;animation-delay:calc(var(--i,0) * 70ms)}\n.sy-slot.right .sy-chip::before,.sy-slot.wrong .sy-chip::before{display:none}\n.sy-slot.wrong .sy-chip{background:var(--red);color:#fff;box-shadow:inset 0 -4px 0 rgba(0,0,0,.12)}\n.sy-meaning{margin:0;font:800 21px/28px var(--font-ui);color:var(--accent-2);opacity:0;transform:translateY(6px);transition:opacity .35s,transform .35s}\n.sy-meaning:empty{display:none}\n.sy-meaning.show{opacity:1;transform:none}\n.sy-instr{margin:0;text-align:center}\n.sy-field{flex:1 1 auto;width:100%;min-height:220px;position:relative}\n.sy-tile{position:absolute;left:0;top:0;width:var(--t,64px);height:var(--t,64px);margin:calc(var(--t,64px) / -2) 0 0 calc(var(--t,64px) / -2);display:grid;place-items:center;padding:0;font-size:calc(var(--t,64px) * .48);line-height:1;cursor:pointer;\n  transform:rotate(var(--r));transition:left .4s cubic-bezier(.3,.7,.3,1),top .4s cubic-bezier(.3,.7,.3,1),opacity .2s;animation:pop-in .38s cubic-bezier(.3,1.4,.5,1) backwards;animation-delay:var(--d,0ms);-webkit-tap-highlight-color:transparent}\n.sy-tile:active{filter:brightness(.97)}\n.sy-tile.used{background:transparent;box-shadow:inset 0 0 0 2px #E6D7BD;color:transparent;cursor:default;pointer-events:none}\n.sy-tile.used::before{display:none}\n.sy-flyer{position:fixed;z-index:90;display:grid;place-items:center;line-height:1;pointer-events:none;will-change:transform}\n\n/* Word Rain */\n.rn{flex:1;min-height:0;display:flex;flex-direction:column;gap:12px;padding:8px 0 14px}\n.rn-play{flex:1;min-height:260px;position:relative;overflow:hidden;isolation:isolate;border-radius:24px;background:linear-gradient(180deg,#FFFFFF 0%,#F2F8F6 100%);box-shadow:var(--shadow)}\n.rn-stage{position:absolute;inset:0;z-index:1}\n.rn-floor{position:absolute;left:0;right:0;bottom:0;height:52px;pointer-events:none;background:linear-gradient(to top,rgba(47,192,154,.1),rgba(47,192,154,0))}\n.rn-floor::after{content:\"\";position:absolute;left:18px;right:18px;bottom:6px;height:2px;border-radius:2px;background:linear-gradient(90deg,rgba(47,192,154,0),rgba(47,192,154,.5) 20%,rgba(142,197,255,.45) 80%,rgba(142,197,255,0))}\n.rn-word{position:absolute;left:0;top:0;z-index:1;perspective:700px;will-change:transform;pointer-events:none}\n.rn-card{display:flex;align-items:center;justify-content:center;padding:.3em .62em .34em;font:700 var(--word,26px)/1.2 var(--font-ko);white-space:nowrap;color:var(--ink);background:#fff;border:0;border-radius:16px;box-shadow:0 8px 18px -10px rgba(38,48,58,.35),inset 0 -3px 0 #E6EAEE;animation:drop-in .3s ease-out both}\n.rn-card .en{font:800 max(16px,.6em)/1.2 var(--font-ui);white-space:normal;text-align:center;max-width:var(--en-max,240px)}\n.rn-word.hit{z-index:3}\n.rn-word.hit .rn-card{color:var(--accent-2);box-shadow:0 0 0 2px var(--accent),0 8px 18px -10px rgba(38,48,58,.35)}\n.rn-word.en .rn-card{background:var(--accent-soft)}\n.rn-card.pulse{animation:hit-pulse .3s ease-out}\n.rn-card.flip-out{animation:flip-out .15s ease-in forwards}\n.rn-card.flip-in{animation:flip-in .24s cubic-bezier(.2,.8,.3,1.25) both}\n.rn-word.pop .rn-card{animation:pop-away .34s cubic-bezier(.3,.7,.4,1) forwards}\n.rn-word.landed .rn-card{animation:land-away .4s ease-in forwards}\n.rn .plus{position:absolute;right:-8px;top:-12px;z-index:2;padding:3px 8px 4px;border-radius:999px;background:#fff;color:var(--accent-2);font:900 15px/1 var(--font-ui);box-shadow:0 4px 12px -4px rgba(23,151,122,.45);animation:plus .9s ease-out forwards;pointer-events:none}\n.rn .ring{position:absolute;left:50%;top:50%;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;border:2px solid var(--accent);animation:ring2 .42s ease-out forwards;pointer-events:none}\n.rn .spark{position:absolute;left:50%;top:50%;width:var(--s);height:var(--s);margin:calc(var(--s) / -2) 0 0 calc(var(--s) / -2);border-radius:50%;background:var(--c);animation:spark .44s cubic-bezier(.2,.7,.3,1) forwards;pointer-events:none}\n.rn .ripple{position:absolute;bottom:5px;width:72px;height:12px;margin-left:-36px;border-radius:50%;border:2px solid rgba(47,192,154,.4);animation:ripple .6s ease-out forwards;pointer-events:none}\n.rn-play.paused .rn-stage *{animation-play-state:paused!important}\n.rn-over{position:absolute;inset:0;z-index:5;display:grid;place-items:center;padding:20px}\n.rn-over[hidden]{display:none}\n.rn-over.dim{background:rgba(255,255,255,.66);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}\n.rn-how{display:flex;flex-direction:column;align-items:center;gap:18px;text-align:center}\n.rn-how p{margin:0;font:600 15px/1.55 var(--font-ui);color:var(--ink-2)}\n.rn-input{flex:none;margin:0}\n.rn-field input{display:block;width:100%;height:56px;padding:0 20px;border-radius:16px;border:2px solid var(--line-2);background:#fff;color:var(--ink);font:700 22px/1.2 var(--font-ko);outline:none;-webkit-appearance:none;appearance:none;transition:border-color .15s,box-shadow .2s}\n.rn-field input::placeholder{color:#B4BBC1;font:600 16px/1.2 var(--font-ui)}\n.rn-field input:focus{border-color:var(--accent);box-shadow:0 0 0 4px rgba(47,192,154,.15)}\n.rn-field input:disabled{opacity:.55}\n.rn-field.wrong{animation:shake .32s cubic-bezier(.36,.07,.19,.97)}\n.rn-field.wrong input{border-color:var(--red);box-shadow:0 0 0 4px rgba(238,106,96,.15)}\n.rn-field.right input{border-color:var(--accent);box-shadow:0 0 0 6px rgba(47,192,154,.2)}\n.rv-score{font:700 15px/1 var(--font-ui);color:var(--ink-2)}\n.rv-score b{display:inline-block;margin-left:4px;color:var(--ink);font-weight:800}\n.rv-score b.bump{animation:rv-bump .3s cubic-bezier(.3,1.5,.5,1)}\n@keyframes rv-bump{0%{transform:scale(1)}40%{transform:scale(1.35)}100%{transform:scale(1)}}\n:host(.kb-open) .rn{gap:8px;padding-top:4px}\n:host(.kb-open) .rn-field input{height:48px;font-size:19px}\n\n/* ── Final consonants: 16 letters, 7 sounds ── */\n.f6{display:flex;flex-direction:column;gap:12px;padding:6px 0 28px}\n.f6-lead{margin:0;font:800 21px/1.3 var(--font-ui);letter-spacing:-.01em;color:var(--ink)}\n.f6-note{margin:0;padding:12px 14px;border-radius:16px;background:#EEF4FF;color:#33507A;font:500 14px/1.45 var(--font-ui)}\n.f6-count{margin:2px 0 0;font:600 14px/1 var(--font-ui);color:var(--ink-2)}\n.f6-count b{color:var(--accent-2);font-weight:800}\n.f6-groups{display:flex;flex-direction:column;gap:10px}\n.f6-gc{flex-direction:column;align-items:stretch;gap:0;padding:0;overflow:hidden;cursor:default}\n.f6-gh{display:flex;align-items:center;gap:12px;width:100%;padding:14px 14px 14px 12px;border:0;background:none;color:var(--ink);text-align:left;cursor:pointer}\n.f6-gt{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}\n.f6-gt b{font:800 16.5px/1.2 var(--font-ui)}\n.f6-gt b [lang=\"ko\"]{font-family:var(--font-ko)}\n.f6-gt .u-desc [lang=\"ko\"]{font:600 15px/1 var(--font-ko);letter-spacing:.08em}\n.f6-gn{flex:none;font:700 12.5px/1 var(--font-ui);color:var(--muted)}\n.f6-gc.all .f6-gn{color:var(--accent-2)}\n.f6-gc .go-ic{transition:transform .25s}\n.f6-gc.open .go-ic{transform:rotate(90deg)}\n.f6-gb{padding:0 14px 16px;animation:rise .3s cubic-bezier(.2,.8,.3,1) both}\n.f6-ls{display:flex;flex-wrap:wrap;gap:8px}\n.f6-l{position:relative;width:56px;height:56px;border:0;border-radius:16px;background:#F3F5F7;color:var(--ink);font:700 30px/1 var(--font-ko);cursor:pointer;transition:background-color .2s,color .2s,box-shadow .2s}\n.f6-l.seen::after{content:\"\";position:absolute;right:5px;top:5px;width:7px;height:7px;border-radius:50%;background:var(--accent)}\n.f6-l.on{background:var(--ink);color:#fff}\n.f6-detail:empty{display:none}\n.f6-ex{display:flex;flex-direction:column;align-items:center;gap:12px;margin-top:14px;padding:16px 12px;border-radius:20px;background:#FAFBFC;box-shadow:inset 0 0 0 1.5px #EDF0F3;animation:rise .3s both}\n.f6-ex-top{display:flex;align-items:center;gap:12px}\n.f6-big{display:grid;place-items:center;width:52px;height:52px;border-radius:15px;background:var(--accent-soft);color:var(--accent-2);font:700 32px/1 var(--font-ko)}\n.f6-en{font:700 16px/1.3 var(--font-ui);color:var(--ink-2)}\n.f6-tag{display:inline-block;padding:6px 10px;border-radius:999px;background:#FFF1D6;color:#9A5B00;font:700 12.5px/1 var(--font-ui)}\n.f6-pair{display:flex;align-items:stretch;justify-content:center;gap:10px;flex-wrap:wrap}\n.f6-spell,.f6-sound,.f6-final{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:10px 14px 12px;border-radius:18px}\n.f6-spell{background:#fff;box-shadow:var(--shadow)}\n.f6-sound{background:#EEF4FF;box-shadow:inset 0 0 0 1.5px #D6E3FB}\n.f6-final{background:var(--accent-soft)}\n.f6-lab{font:700 11.5px/1 var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}\n.f6-sound .f6-lab{color:#5677A8}\n.f6-final .f6-lab{color:var(--accent-2)}\n.f6-w{display:inline-flex;align-items:center}\n.f6-w canvas{display:block}\n.f6-br{display:inline-flex;align-items:center;gap:2px}\n.f6-br>i{font:300 34px/1 var(--font-ui);font-style:normal;color:#7D9BCB}\n.f6-snd{display:flex;align-items:center;gap:8px;margin:0;font:700 15px/1 var(--font-ui);color:var(--ink-2)}\n.f6-g{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:40px;height:44px;padding:0 8px;border-radius:13px;background:var(--accent-soft);color:var(--accent-2)}\n.f6-g b{font:700 22px/1 var(--font-ko)}\n.f6-g small{font:700 11px/1 var(--font-ui);opacity:.8}\n.f6-g.big{min-width:56px;height:60px}\n.f6-g.big b{font-size:30px}\n.f6-g.pulse{animation:f6-pulse 1.1s ease-out 2}\n@keyframes f6-pulse{0%{box-shadow:0 0 0 0 rgba(15,165,125,.45)}70%{box-shadow:0 0 0 14px rgba(15,165,125,0)}100%{box-shadow:0 0 0 0 rgba(15,165,125,0)}}\n.f6-special{max-width:420px;padding:12px 14px;border-radius:16px;background:#FFF6E5;color:#7A4B00;font:500 14px/1.45 var(--font-ui);text-align:left}\n.f6-special b{font-weight:800}\n.f6-listen{margin:0}\n.f6-next{margin-top:8px}\n/* Sort */\n.f6-baskets{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}\n.f6-bk{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;min-height:96px;padding:8px 4px 8px;border:2px dashed #D3DCE3;border-radius:18px;background:#fff;cursor:pointer;transition:border-color .15s,background-color .15s,transform .15s}\n.f6-bk .f6-g{width:100%;min-width:0}\n.f6-bk.hot{border-color:var(--accent);background:var(--accent-soft);transform:scale(1.04)}\n.f6-bk.gulp{animation:bw-gulp .3s ease-out}\n.f6-bk.nope{animation:bs-shake .42s}\n.f6-in{display:flex;flex-wrap:wrap;justify-content:center;gap:3px;min-height:22px}\n.f6-chip{display:grid;place-items:center;min-width:22px;height:22px;padding:0 4px;border-radius:7px;background:#F6E2BA;color:#5B3A17;font:700 14px/1 var(--font-ko);animation:pop-in .3s cubic-bezier(.3,1.5,.5,1) both}\n.f6-field{min-height:200px}\n.f6-field.small{flex:none;min-height:150px;height:150px}\n.f6-field[hidden]{display:none}\n/* Listen / Review */\n.f6-sub{margin:0;text-align:center;font:600 14px/1.4 var(--font-ui);color:var(--ink-2)}\n.f6-ask{margin:0;text-align:center}\n.f6-stim{display:flex;justify-content:center;min-height:96px;align-items:center}\n.f6-play{display:inline-flex;align-items:center;gap:10px;height:64px;padding:0 24px 0 20px;border:0;border-radius:999px;background:var(--ink);color:#fff;font:800 17px/1 var(--font-ui);cursor:pointer;box-shadow:0 12px 24px -14px rgba(16,24,40,.6)}\n.f6-play svg{width:24px;height:24px}\n.f6-piece{position:relative;width:110px;height:110px;filter:drop-shadow(0 6px 5px rgba(92,56,16,.26))}\n.f6-piece svg:first-child{width:100%;height:100%;overflow:visible}\n.f6-piece path{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-width:14}\n.f6-piece .side{stroke:#B37C3E}.f6-piece .face{stroke:url(#bwWood)}.f6-piece .grain{stroke:url(#bwGrain)}.f6-piece .shine{stroke:rgba(255,248,232,.42);stroke-width:2.2}\n.f6-opts{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}\n.f6-opt{display:grid;place-items:center;height:72px;padding:0;border:0;border-radius:18px;background:var(--card);box-shadow:var(--shadow);cursor:pointer;transition:box-shadow .15s,transform .15s}\n.f6-opt .f6-g{background:none;height:auto}\n.f6-opt .f6-g b{font-size:28px;color:var(--ink)}\n.f6-opt .f6-g small{color:var(--muted)}\n.f6-opt.sel{box-shadow:0 0 0 3px var(--ink),var(--shadow);transform:translateY(-2px)}\n.f6-opt.ok{background:var(--accent);box-shadow:none}.f6-opt.ok .f6-g b,.f6-opt.ok .f6-g small{color:#fff}\n.f6-opt.no{background:var(--red);box-shadow:none;animation:bs-shake .42s}.f6-opt.no .f6-g b,.f6-opt.no .f6-g small{color:#fff}\n.f6-opt:disabled{cursor:default}\n.f6-rv:empty{display:none}\n.f6-reveal{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;animation:rise .35s both}\n.f6-arrow{font:700 20px/1 var(--font-ui);color:var(--muted)}\n.f6-cta{margin-top:4px}\n/* Build & Read */\n.f6-target{display:flex;flex-direction:column;align-items:center;gap:4px}\n.f6-make{display:flex;align-items:center;justify-content:center;gap:6px}\n.f6-pre{opacity:.95}\n.f6-blk{width:170px;cursor:pointer}\n.f6-after{display:flex;flex-direction:column;align-items:center;gap:10px}\n.f6-after:empty{display:none}\n.f6-heard{display:flex;align-items:stretch;justify-content:center;gap:10px;animation:rise .35s both}\n.f6-btns{display:flex;justify-content:center;align-items:center;gap:10px}\n.f6-btns[hidden]{display:none}\n.f6-btns .cta{min-width:140px}\n.res-btns .ghost+.ghost{margin-top:0}\n\n/* Learn Sounds: one drag step for each of the 16 final letters */\n.fl-lets{display:flex;justify-content:center;gap:5px;margin-top:-4px}\n.fl-lets span{display:grid;place-items:center;min-width:28px;height:28px;padding:0 4px;border-radius:9px;background:#F1F3F5;color:#A3ACB5;font:700 15px/1 var(--font-ko)}\n.fl-lets .done{background:#FBEFD8;color:#9A5B00}\n.fl-lets .cur{background:#F4B53A;color:#fff}\n.fl-gs{margin:10px 0 0;font:600 13px/1.3 var(--font-ui);color:var(--accent-2);text-align:center}\n.dz-word{display:flex;align-items:center;gap:4px}\n.dz-pre{display:flex;align-items:center}\n.dz-pre:empty{display:none}\n.fl-said{display:none;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 8px;margin-top:-4px}\n.fl-said.on{display:flex;animation:rise .35s both}\n.fl-sl{font:600 13px/1 var(--font-ui);color:var(--ink-2)}\n.fl-pr{display:inline-flex;align-items:center;gap:2px;padding:4px 10px;border-radius:12px;background:#EEF4FF;box-shadow:inset 0 0 0 1.5px #D6E3FB}\n.fl-pr>i{font:300 24px/1 var(--font-ui);font-style:normal;color:#7D9BCB}\n.fl-pr canvas{display:block}\n.fl-fs{font:600 13px/1 var(--font-ui);color:var(--ink-2)}\n.fl-fs b{display:inline-grid;place-items:center;min-width:30px;height:30px;margin-left:4px;border-radius:9px;background:var(--accent-soft);color:var(--accent-2);font:700 18px/1 var(--font-ko)}\n.fl-me{flex-basis:100%;text-align:center;font:700 15px/1.2 var(--font-ui);color:var(--ink-2)}\n.fl-pt{flex-basis:auto;margin:0 calc(50% - 60px);padding:5px 9px;border-radius:999px;background:#FFF1D6;color:#9A5B00;font:700 12px/1 var(--font-ui)}\n.fl-sp{flex-basis:100%;max-width:420px;margin:2px auto 0;padding:10px 12px;border-radius:14px;background:#FFF6E5;color:#7A4B00;font:500 13.5px/1.4 var(--font-ui);text-align:center}\n\n.dz.two{flex-wrap:wrap;gap:12px 16px}\n.dz.two .dz-block{width:min(36vw,150px)}\n\n\n/* ── inside the integrated app: the common header is used, this box fills the screen area ── */\n:host{display:block;height:100%;min-height:0;overflow:hidden;background:transparent}\n.app{position:relative;top:auto;left:auto;right:auto;height:100%;max-width:none;margin:0;padding:0}\n.app[data-screen=\"rain\"]{max-width:none}\n.top{display:none!important}\n.subbar:empty{display:none}\n.prog{flex-wrap:wrap;row-gap:5px;min-height:24px;align-content:flex-start}   /* 98단계: 시간 막대 자리를 늘 비워 둠 */\n.q-timer{flex:1 1 100%;height:5px;border-radius:99px;background:#EEF1F3;overflow:hidden}\n.q-timer i{display:block;height:100%;width:100%;border-radius:99px;background:#8CC6FA;transition:background .3s}\n.q-timer.late i{background:#EE6A60}\n.q-timer.off{visibility:hidden}\n.q-timer-w{display:flex;align-items:center;gap:7px;flex:1 1 100%}\n.q-timer-w .q-timer{flex:1;height:6px}\n.q-timer-w .q-timer i{transition:none}\n.q-timer-w.off{visibility:hidden}\n.q-coin{flex:none;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font:900 11.5px/1 system-ui,sans-serif;color:#7A4E00;background:radial-gradient(circle at 35% 30%,#FFE58A,#F5B81C 62%,#D99410);box-shadow:inset 0 -1.5px #B9770A}\n.q-coin[data-n=\"0\"]{color:#8A939B;background:#E3E7EA;box-shadow:inset 0 -1.5px #C7CDD2}\n.q-coin.drop{animation:qcoin .45s ease}\n@keyframes qcoin{0%{transform:scale(1)}35%{transform:scale(1.35) rotate(-10deg)}100%{transform:scale(1)}}\n.toast{left:0;right:0;margin:0 auto;transform:none}\n\n/* 단원 고르기: 제목만 있는 낮은 카드 (긴 제목은 두 줄까지) */\n.card.unit{min-height:62px;padding-top:10px;padding-bottom:10px}\n.card.unit .tx{justify-content:center}\n.card.unit .tx b{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;white-space:normal}\n.u-num.u-play svg{width:20px;height:20px}\n\n.rv-score small{font:800 13px/1 var(--font-ui,inherit);color:var(--muted,#8A94A0)}\n.rn-word.nope .rn-card{animation:rn-nope .42s ease}\n@keyframes rn-nope{0%,100%{translate:0;box-shadow:0 0 0 0 rgba(238,106,96,0)}20%{translate:-6px;box-shadow:0 0 0 3px #EE6A60}60%{translate:6px;box-shadow:0 0 0 3px #EE6A60}}\n/* ── 게임 카드(정사각형 2열)와 게임별 동작 아이콘 — 한글·어휘가 같은 파일을 씀 (호스트 CSS와 한글 그림자 루트 CSS 양쪽에 들어감) ── */\n.ggrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;width:100%;max-width:520px;margin:0 auto}\n.gcard{position:relative;aspect-ratio:1/1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:10px 8px 9px;border-radius:22px;border:2px solid var(--line,#E6E9EC);border-bottom-width:5px;background:#fff;color:var(--ink,#26303A);font-family:inherit;text-align:center;cursor:pointer;overflow:hidden;-webkit-tap-highlight-color:transparent;transition:transform .1s}\n.gcard:active{transform:translateY(2px);border-bottom-width:3px}\n.gcard:disabled{opacity:.5;cursor:default}\n.gcard:focus-visible{outline:3px solid rgba(47,192,154,.45);outline-offset:2px}\n.gcard b{flex:none;font:900 clamp(14.5px,4.3vw,18px)/1.12 var(--font-ui,inherit);letter-spacing:-.01em}\n.gcard .gd{flex:none;font:700 clamp(11px,3.1vw,13px)/1.25 var(--font-ui,inherit);color:var(--muted,#8A94A0);max-width:100%}\n.gcard .gs{position:absolute;top:8px;right:8px;display:none;width:22px;height:22px;border-radius:50%;place-items:center;background:var(--mint,#2FC09A);color:#fff}\n.gcard .gs svg{width:13px;height:13px}\n.gcard[data-s=\"2\"] .gs{display:grid}\n.gcard[data-s=\"1\"] .gs{display:block;width:10px;height:10px;top:12px;right:12px;background:#FFB02E}.gcard[data-s=\"1\"] .gs svg{display:none}\n.g-h{margin:18px 0 10px;font:900 20px/1.2 var(--font-ui,inherit)}\n/* 아이콘 무대: 카드 너비의 절반쯤. 안의 수치는 em (무대 크기에 맞춰 같이 커짐) */\n.ga{position:relative;flex:none;width:min(46%,96px);aspect-ratio:1/1;border-radius:18px;background:var(--mint-soft,#E6F7F1);overflow:hidden;font-size:clamp(9px,2.9vw,12px);font-family:var(--font-ko,inherit);font-weight:800;line-height:1;color:var(--ink,#26303A);pointer-events:none}\n.ga *{animation-play-state:paused}\n.ga.ga-on *{animation-play-state:running}\n.ga i,.ga span{position:absolute;display:grid;place-items:center;font-style:normal}\n.ga .tl{width:2.5em;height:2.5em;border-radius:.6em;background:#fff;border:.14em solid #D9DEE2;border-bottom-width:.3em;font-size:1em}\n.ga .bx{width:2.5em;height:2.5em;border-radius:.6em;border:.14em dashed #A9DCCB;background:rgba(255,255,255,.6)}\n/* 자모 게임: 자모가 모여 글자가 됨 */\n.ga-jamo .j{font-size:2.3em;font-weight:700}\n.ga-jamo .j1{left:.25em;top:.3em;animation:ga-j1 3.2s ease-in-out infinite}\n.ga-jamo .j2{right:.25em;top:.5em;animation:ga-j2 3.2s ease-in-out infinite}\n.ga-jamo .j3{left:1.2em;bottom:.25em;animation:ga-j3 3.2s ease-in-out infinite}\n.ga-jamo .res{inset:0;font-size:4.2em;font-weight:800;color:var(--mint-deep,#1E9C7C);opacity:0;animation:ga-jr 3.2s ease-in-out infinite}\n@keyframes ga-j1{0%,12%{transform:none;opacity:1}46%{transform:translate(.75em,.62em) scale(.8);opacity:1}54%,92%{transform:translate(.75em,.62em) scale(.5);opacity:0}100%{transform:none;opacity:1}}\n@keyframes ga-j2{0%,18%{transform:none;opacity:1}46%{transform:translate(-.72em,.5em) scale(.8);opacity:1}54%,92%{transform:translate(-.72em,.5em) scale(.5);opacity:0}100%{transform:none;opacity:1}}\n@keyframes ga-j3{0%,24%{transform:none;opacity:1}46%{transform:translate(.28em,-.62em) scale(.8);opacity:1}54%,92%{transform:translate(.28em,-.62em) scale(.5);opacity:0}100%{transform:none;opacity:1}}\n@keyframes ga-jr{0%,46%{opacity:0;transform:scale(.6)}58%{opacity:1;transform:scale(1.12)}66%,90%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1)}}\n/* 음절 게임: 음절 하나가 빈 칸으로 끌려 들어감 */\n.ga-syl .bx.b1{left:1.25em;top:1em}.ga-syl .bx.b2{right:1.25em;top:1em}\n.ga-syl .tl.t1{left:1.25em;top:1em}\n.ga-syl .tl.t2{right:1.25em;top:1em;transform:translate(-1.1em,3.1em) rotate(-8deg);animation:ga-s2 3s cubic-bezier(.4,.1,.3,1) infinite}\n.ga-syl .tl.t3{left:.9em;bottom:.7em;transform:rotate(7deg);opacity:.9}\n@keyframes ga-s2{0%,16%{transform:translate(-1.1em,3.1em) rotate(-8deg);box-shadow:none}26%{transform:translate(-1.1em,2.9em) rotate(0) scale(1.1);box-shadow:0 .5em .7em -.3em rgba(38,48,58,.4)}52%{transform:translate(0,0) scale(1.1);box-shadow:0 .5em .7em -.3em rgba(38,48,58,.4)}60%,90%{transform:none;box-shadow:none;border-color:var(--mint,#2FC09A);background:#E6F7F1}100%{transform:translate(-1.1em,3.1em) rotate(-8deg)}}\n/* 사천성(Word Connect): 같은 단어 두 장이 선으로 이어지고 사라짐 */\n.ga-con .tl{width:2.9em;height:2.2em;font-size:.95em}\n.ga-con .c1{left:.7em;top:.8em}.ga-con .c2{right:.7em;top:.8em}.ga-con .c3{left:.7em;bottom:.8em}.ga-con .c4{right:.7em;bottom:.8em}\n.ga-con .c1,.ga-con .c4{animation:ga-c 3.2s ease-in-out infinite}\n.ga-con .ln{left:50%;top:50%;width:4.2em;height:.28em;margin:-.14em 0 0 -2.1em;border-radius:.2em;background:var(--mint,#2FC09A);transform:rotate(36deg) scaleX(0);animation:ga-cl 3.2s ease-in-out infinite}\n@keyframes ga-c{0%,22%{border-color:#D9DEE2;background:#fff;transform:none;opacity:1}32%,58%{border-color:var(--mint,#2FC09A);background:#E6F7F1;transform:scale(1.06);opacity:1}70%,90%{transform:scale(.3);opacity:0}100%{transform:none;opacity:1}}\n@keyframes ga-cl{0%,32%{transform:rotate(36deg) scaleX(0);opacity:1}48%,58%{transform:rotate(36deg) scaleX(1);opacity:1}68%,100%{transform:rotate(36deg) scaleX(1);opacity:0}}\n/* Word Rain: 단어가 떨어지고, 치면 사라짐 */\n.ga-rain .tl{width:3em;height:2em;font-size:.95em}\n.ga-rain .r1{left:.7em;top:-2.2em;animation:ga-r1 3.4s linear infinite}\n.ga-rain .r2{right:.6em;top:-2.2em;animation:ga-r2 3.4s linear infinite}\n.ga-rain .fl{left:.6em;right:.6em;bottom:.7em;height:.26em;border-radius:.2em;background:#A9DCCB}\n@keyframes ga-r1{0%{transform:translateY(0);opacity:1}55%{transform:translateY(5.6em);opacity:1;border-color:#D9DEE2;background:#fff}62%{transform:translateY(6em) scale(1.12);border-color:var(--mint,#2FC09A);background:#E6F7F1;opacity:1}72%,100%{transform:translateY(6em) scale(.3);opacity:0}}\n@keyframes ga-r2{0%,30%{transform:translateY(0);opacity:1}100%{transform:translateY(5.2em);opacity:1}}\n/* Letter Game · Listen: 소리를 듣고 블록 고르기 */\n.ga-pick .sp{left:50%;top:.7em;width:2.6em;height:2.6em;margin-left:-1.3em;border-radius:50%;background:var(--mint,#2FC09A);color:#fff}\n.ga-pick .sp svg{width:1.5em;height:1.5em}\n.ga-pick .sp::after{content:\"\";position:absolute;inset:-.2em;border-radius:50%;border:.16em solid var(--mint,#2FC09A);opacity:0;animation:ga-wave 3s ease-out infinite}\n.ga-pick .tl{width:2.3em;height:2.3em;bottom:.8em}\n.ga-pick .p1{left:.5em}.ga-pick .p2{left:50%;margin-left:-1.15em;animation:ga-pk 3s ease-in-out infinite}.ga-pick .p3{right:.5em}\n@keyframes ga-wave{0%,8%{transform:scale(1);opacity:.7}40%,100%{transform:scale(1.55);opacity:0}}\n@keyframes ga-pk{0%,44%{border-color:#D9DEE2;background:#fff;transform:none;color:inherit}54%{transform:scale(.92)}62%,92%{border-color:var(--mint-deep,#1E9C7C);background:var(--mint,#2FC09A);color:#fff;transform:scale(1.08)}100%{border-color:#D9DEE2;background:#fff;transform:none;color:inherit}}\n/* Sort: 글자가 바구니로 */\n.ga-sort .bk{bottom:.7em;width:2.7em;height:1.9em;border-radius:.3em .3em .8em .8em;border:.16em solid #A9DCCB;border-top-width:.3em;background:rgba(255,255,255,.7);font-size:.9em;color:var(--muted,#8A94A0)}\n.ga-sort .k1{left:.8em}.ga-sort .k2{right:.8em}\n.ga-sort .tl{left:50%;top:.6em;margin-left:-1.25em;animation:ga-so 3s cubic-bezier(.4,.1,.3,1) infinite}\n@keyframes ga-so{0%,18%{transform:none;opacity:1}55%{transform:translate(1.75em,2.6em) scale(.8);opacity:1}66%,90%{transform:translate(1.75em,3.5em) scale(.5);opacity:0}100%{transform:none;opacity:1}}\n/* Build & Read: 받침이 블록 아래로 들어가 글자가 됨 */\n.ga-bread .tl.m{left:50%;top:1em;width:3.6em;height:3.6em;margin-left:-1.8em;font-size:1.2em}\n.ga-bread .m .a{animation:ga-ba 3.2s ease-in-out infinite}\n.ga-bread .m .b{opacity:0;color:var(--mint-deep,#1E9C7C);animation:ga-bb 3.2s ease-in-out infinite}\n.ga-bread .pc{left:50%;bottom:.4em;margin-left:-.5em;font-size:1.9em;font-weight:700;animation:ga-bp 3.2s ease-in-out infinite}\n@keyframes ga-ba{0%,48%{opacity:1}56%,92%{opacity:0}100%{opacity:1}}\n@keyframes ga-bb{0%,48%{opacity:0;transform:scale(.8)}58%{opacity:1;transform:scale(1.12)}66%,92%{opacity:1;transform:none}100%{opacity:0}}\n@keyframes ga-bp{0%,20%{transform:none;opacity:1}48%{transform:translateY(-1.5em) scale(.8);opacity:1}56%,92%{transform:translateY(-1.5em) scale(.5);opacity:0}100%{transform:none;opacity:1}}\n.ga-bread .m i{inset:0}\n/* 움직임 줄이기: 핵심 장면을 멈춘 그림으로 */\n@media (prefers-reduced-motion:reduce){\n  .ga *,.ga *::after{animation:none!important}\n  .ga-jamo .j{opacity:.28}.ga-jamo .res{opacity:1}\n  .ga-syl .tl.t2{transform:translate(-.5em,1.5em) scale(1.08);box-shadow:0 .5em .7em -.3em rgba(38,48,58,.4)}\n  .ga-con .ln{transform:rotate(36deg) scaleX(1)}.ga-con .c1,.ga-con .c4{border-color:var(--mint,#2FC09A);background:#E6F7F1}\n  .ga-rain .r1{transform:translateY(4.2em)}.ga-rain .r2{transform:translateY(2.4em)}\n  .ga-pick .p2{border-color:var(--mint-deep,#1E9C7C);background:var(--mint,#2FC09A);color:#fff}\n  .ga-sort .tl{transform:translate(.9em,1.3em) scale(.9)}\n  .ga-bread .pc{transform:translateY(-.7em)}\n}\n\n/* 좁은 휴대폰(320px): 두 열을 유지하면서 안의 내용이 잘리지 않게 */\n@media (max-width:359px){.ggrid{gap:10px}.gcard{padding:7px 6px 6px;gap:3px;border-radius:18px}.ga{width:42%}.gcard b{font-size:14px}.gcard .gd{font-size:10.5px;line-height:1.2}}\n\n/* Say It on the Beat 아이콘 (한글 화면에서도 보이게 여기에도) */\n.ga-beat .c{width:17%;height:17%;border-radius:.35em;background:#fff;border:.12em solid #C9D3D9;animation:ga-beat 2s linear infinite;animation-delay:calc(var(--n) * .25s)}\n@keyframes ga-beat{0%,11%{background:var(--mint,#2FC49A);border-color:var(--mint-deep,#1F9E7D);transform:scale(1.22)}12.5%,100%{background:#fff;border-color:#C9D3D9;transform:none}}\n\n/* 56단계: Say the Word — 스피커에서 물결(듣기) → 낱말 → 마이크가 빨개지며 퍼짐(말하기). 한글 화면(그림자 DOM)에도 들어가도록 이 파일에 */\n.ga-say .sp{left:.45em;top:.55em;width:1.95em;height:1.95em;border-radius:50%;background:#3FA9F5;color:#fff;animation:ga-sp 3.2s ease-in-out infinite}\n.ga-say .sp svg{width:58%;height:58%}\n.ga-say .wv{left:1.75em;top:.55em;width:1.95em;height:1.95em;border:.16em solid #3FA9F5;border-left-color:transparent;border-bottom-color:transparent;border-radius:50%;opacity:0;transform:rotate(45deg) scale(.4);animation:ga-wv 3.2s ease-out infinite}\n.ga-say .w2{animation-delay:.28s}\n.ga-say .w{right:.4em;top:.45em;width:2.25em;height:2.25em;font-size:1em;opacity:0;animation:ga-sw 3.2s ease-in-out infinite}\n.ga-say .m{left:50%;bottom:.4em;width:2.35em;height:2.35em;margin-left:-1.175em;border-radius:50%;background:#C9D2D9;color:#fff;animation:ga-mc 3.2s ease-in-out infinite}\n.ga-say .m svg{width:56%;height:56%}\n.ga-say .rg{left:50%;bottom:.4em;width:2.35em;height:2.35em;margin-left:-1.175em;border-radius:50%;background:rgba(229,72,77,.35);opacity:0;animation:ga-rg 3.2s ease-out infinite}\n@keyframes ga-sp{0%,38%{transform:scale(1.08);opacity:1}48%,92%{transform:scale(.9);opacity:.5}100%{transform:scale(1.08);opacity:1}}\n@keyframes ga-wv{0%{opacity:0;transform:rotate(45deg) scale(.4)}8%{opacity:1}34%{opacity:0;transform:rotate(45deg) scale(1.25)}100%{opacity:0;transform:rotate(45deg) scale(1.25)}}\n@keyframes ga-sw{0%,10%{opacity:0;transform:scale(.6)}18%{opacity:1;transform:scale(1.12)}24%,90%{opacity:1;transform:none}100%{opacity:0;transform:scale(.9)}}\n@keyframes ga-mc{0%,44%{background:#C9D2D9;transform:scale(1)}52%{background:#E5484D;transform:scale(1.14)}60%,86%{background:#E5484D;transform:scale(1.04)}94%,100%{background:#C9D2D9;transform:scale(1)}}\n@keyframes ga-rg{0%,50%{opacity:0;transform:scale(.9)}56%{opacity:.9;transform:scale(1)}84%,100%{opacity:0;transform:scale(1.75)}}\n/* 52단계: Picture Match — 문장 칸이 그림 칸으로 */\n.ga-bm .pc{right:8%;width:40%;height:34%;border-radius:.45em;background:#DDEFFC;border:.12em dashed #8FB6E8}.ga-bm .p1{top:10%}.ga-bm .p2{bottom:10%}\n.ga-bm .tl{left:6%;top:14%;width:auto;height:auto;padding:.35em .5em;font-size:.95em;animation:ga-bm 3s ease-in-out infinite}\n@keyframes ga-bm{0%,15%{transform:translate(0,0)}55%,80%{transform:translate(118%,0);border-color:#2FC09A;background:#E6F7F1}100%{transform:translate(0,0)}}\n@media (prefers-reduced-motion:reduce){.ga-say .w{opacity:1}.ga-say .m{background:#E5484D}.ga-bm .tl{transform:translate(118%,0)}}\n\n/* 66단계: 음절 칸 (Basic Expressions · 한글 Word Cards · Word Swipe 공용) */\n.be-tiles{--ts:48px;width:100%;display:flex;flex-wrap:nowrap;justify-content:center;align-items:flex-end;gap:max(18px,calc(var(--ts) * .55));margin-top:10px}      /* 200단계: 띄어쓰기를 분명하게 (낱말 사이 = 칸 너비의 약 반) */\n.be-w{display:flex;align-items:flex-end;gap:4px}\n.be-t{width:var(--ts);height:var(--ts);padding:0;border-radius:calc(var(--ts) * .24);border:2px solid #D7E0E6;border-bottom-width:4px;background:#fff;color:var(--ink,#1F2A30);font:800 calc(var(--ts) * .56)/1 var(--font-ko);display:grid;place-items:center;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .12s}\n.be-t:active{transform:translateY(2px)}\n.be-t.hit{animation:be-hit .45s ease-out}\n@keyframes be-hit{0%{background:#E3FAF2;border-color:#2FC09A;transform:scale(1.08)}100%{background:#fff;border-color:#D7E0E6;transform:none}}\n.be-p{font:800 calc(var(--ts) * .5)/1 var(--font-ko);color:#9AA6AE;font-style:normal;margin-left:-1px;padding-bottom:4px}\n.be-t.on,.be-tiles.all .be-t{background:#E3FAF2;border-color:#2FC09A}\n.be-spk.big{width:58px;height:58px;padding:0;border-radius:50%;border:0;background:var(--mint,#2FC09A);color:#fff;box-shadow:0 4px 0 var(--mint-deep,#1F9E7D);display:grid;place-items:center;cursor:pointer;-webkit-tap-highlight-color:transparent}\n.be-spk.big svg{width:28px;height:28px}\n.be-spk.big:active{transform:translateY(2px);box-shadow:0 2px 0 var(--mint-deep,#1F9E7D)}\n.be-spk.big.on{background:#25A886}\n\n/* 78단계: 보너스 코인 표시 (카드 오른쪽 위 금색 알약) */\n.gbonus{position:absolute;top:7px;right:7px;z-index:2;display:inline-flex;align-items:center;gap:4px;padding:3px 8px 3px 4px;border-radius:999px;background:linear-gradient(180deg,#FFE680,#FFC52E);box-shadow:0 2px 0 #E0A000,0 3px 8px rgba(224,160,0,.3);font:900 11.5px/1 var(--font-ui,inherit);color:#6B4A00;letter-spacing:.01em;animation:gb-bob 2.4s ease-in-out infinite}\n.gbonus i{width:14px;height:14px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFF6C8 0 22%,#FFCB2E 45%,#E39B00 100%);box-shadow:inset 0 0 0 1.5px #D08A00}\n@keyframes gb-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}\n.gcard[disabled] .gbonus{filter:grayscale(1);opacity:.55;animation:none}\n@media (max-width:359px){.gbonus{top:5px;right:5px;font-size:10px;padding:2px 6px 2px 3px}.gbonus i{width:12px;height:12px}}\n@media (prefers-reduced-motion:reduce){.gbonus{animation:none}}\n\n/* 79단계: 한글 화면 바탕도 앱 전체와 같은 흰색 */\n.app{background:#fff}\n/* 79단계: 단원·공부 줄 카드 = 앱 전체의 카드 모양 (테두리 2px + 아래 5px, 그림자 없음) */\n.card.unit,.card.act{border:2px solid var(--line,#E6E9EC);border-bottom-width:5px;box-shadow:none;border-radius:20px;background:#fff}\n.card.unit:active,.card.act:active{transform:translateY(2px);border-bottom-width:3px}\n\n/* 79단계: 단원·공부 카드의 화살표 = 앱 전체와 같은 초록 동그라미 */\n.card.unit .go-ic,.card.act .go-ic{flex:none;width:34px;height:34px;border-radius:50%;background:var(--mint);color:#fff;display:grid;place-items:center;box-shadow:0 3px 0 var(--mint-deep)}\n.card.unit .go-ic svg,.card.act .go-ic svg{width:17px;height:17px}\n\n/* ── 자모 게임: 어휘의 자모 게임과 같은 모양 (일반 자모 글자 · 흰 네모 칸) ── */\n.bw-tile{font:700 calc(var(--tile) * .8)/1 var(--font-ko);color:#26303A;cursor:grab;filter:none}\n.bw-tile .g{display:block;pointer-events:none;animation:bw-bob 3.4s ease-in-out infinite}\n.bw-tile.lift{color:var(--mint-deep);filter:none;cursor:grabbing}\n.bw-tile.lift .g{animation:none;filter:drop-shadow(0 12px 10px rgba(23,80,64,.22))}\n.bw-tile.sel{color:var(--mint-deep);filter:none}\n.bw-tile.sel::after{content:\"\";position:absolute;left:50%;bottom:-2px;width:7px;height:7px;margin-left:-3.5px;border-radius:50%;background:var(--mint)}\n@keyframes bw-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}\n.bw-blocks{gap:14px}\n.bw-slot{border-radius:20px;background:#fff;border:2px solid var(--line-2);border-bottom-width:5px;transition:border-color .25s,background-color .25s,transform .2s,box-shadow .25s}\n.bw-slot::after{display:none}\n.bw-slot .gh,.bw-slot .cur{font:800 calc(var(--blk) * .5)/1 var(--font-ko)}\n.bw-slot .gh{color:#EEF1F3}\n.bw-slot.hot{border-color:var(--mint);background:var(--mint-soft);box-shadow:0 0 0 6px rgba(47,192,154,.14);transform:translateY(-2px)}\n.bw-slot.hot .gh{color:#D5EFE6}\n.bw-slot.done{border-color:var(--mint);background:var(--mint-soft)}\n.bw-slot.done .cur,.bw-blocks.is-word .bw-slot .cur{color:var(--mint-deep)}\n@media (prefers-reduced-motion:reduce){.bw-tile .g{animation:none}}\n\n/* ── Word Cards: 단어 한 줄 (음절마다 누름) + 오른쪽 빈 곳 = 단어 전체 ── */\n.wc-row{display:flex;align-items:stretch;gap:6px;width:100%;min-height:64px;margin-top:2px}\n.wc-syls{flex:none;display:flex;align-items:center;max-width:78%;font:700 clamp(30px,10.5vw,46px)/1.15 var(--font-ko);color:var(--ink);border-radius:14px;transition:background-color .2s}\n.wc-syls[data-n=\"5\"],.wc-syls[data-n=\"6\"],.wc-syls[data-n=\"7\"]{font-size:clamp(24px,8vw,38px)}\n.wc-syl{position:relative;padding:4px 1px;margin:0;border:0;border-radius:10px;background:none;font:inherit;color:inherit;cursor:pointer;transition:background-color .15s,color .15s}\n.wc-syl:first-child{padding-left:6px}.wc-syl:last-child{padding-right:6px}\n.wc-syl:focus-visible{outline:3px solid rgba(47,192,154,.5);outline-offset:1px}\n.wc-syl.on{background:var(--accent-soft,#E4F6EF);color:var(--accent-2,#128A6B)}\n.wc-syls.all{background:var(--accent-soft,#E4F6EF)}.wc-syls.all .wc-syl{color:var(--accent-2,#128A6B)}\n.wc-gap{padding:0 1px;color:var(--ink-2)}.wc-gap.sp{width:.28em}\n.wc-all{flex:1 1 auto;min-width:56px;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 4px 0 6px;border:0;border-radius:14px;background:none;font:inherit;color:inherit;text-align:left;cursor:pointer}\n.wc-all:focus-visible{outline:3px solid rgba(47,192,154,.5);outline-offset:1px}\n.wc-all .wc-en{min-width:0;font:600 clamp(15px,4.6vw,19px)/1.2 var(--font-ui);color:var(--accent-2)}\n.wc-spk{flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--bg);color:var(--ink-2)}\n.wc-spk svg{width:18px;height:18px}\n.wc-all:active .wc-spk{transform:scale(.94)}\n\n/* ── 끝 화면 코인 (20단계): 'Coins collected' 줄 + 날아가는 코인·반짝임 ── */\n.fin-coins{width:min(100%,264px);margin:10px auto 6px;display:grid;gap:6px}\n.fin-coins .fc-row{display:flex;align-items:center;gap:9px;padding:7px 12px 7px 8px;border-radius:14px;background:#FFF8E1;border:2px solid #FBE3A3;font:800 15px/1.25 var(--font-ui,system-ui,sans-serif);color:var(--ink,#26303A)}\n.fin-coins .fc-row.lost{background:#FFF1EF;border-color:#F8CFC9}\n.fin-coins .fc-ic{flex:none;width:26px;height:26px;display:grid;place-items:center}\n.fin-coins .fc-ic svg{width:100%;height:100%;display:block}\n.fin-coins .fc-row.lost .fc-ic{filter:grayscale(.6) opacity(.65)}\n.fin-coins .fc-l{flex:1;text-align:left}\n.fin-coins .fc-n{min-width:2.6em;text-align:right;font-size:18px;font-variant-numeric:tabular-nums;color:#B7790A}\n.fin-coins .fc-row.lost .fc-n{color:#D8574A}\n.fin-coins .fc-n.tick{animation:fc-tick .2s ease-out}\n@keyframes fc-tick{0%{transform:scale(1)}45%{transform:scale(1.28)}100%{transform:scale(1)}}\n.fc-fly{position:fixed;left:0;top:0;width:26px;height:26px;z-index:97;pointer-events:none;will-change:transform,opacity;filter:drop-shadow(0 2px 3px rgba(150,100,0,.28))}\n.fc-fly svg{width:100%;height:100%;display:block}\n.fc-spk{position:fixed;left:0;top:0;width:15px;height:15px;z-index:97;pointer-events:none;background:#FFD54A;clip-path:polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%)}\n@media (prefers-reduced-motion:reduce){.fin-coins .fc-n.tick{animation:none}}\n/* ── 끝 화면 \"Review your mistakes\" (20단계) ── */\n.mx-sec{width:min(100%,520px);margin:14px auto 4px;padding:0;text-align:left;font-family:var(--font-ui,system-ui,sans-serif);color:var(--ink,#26303A)}\n.mx-h{margin:0;font:900 19px/1.25 var(--font-ui,system-ui,sans-serif);letter-spacing:-.01em}\n.mx-tip{margin:3px 0 10px;font:700 13px/1.3 var(--font-ui,system-ui,sans-serif);color:var(--muted,#9AA3AB)}\n.mx-list{list-style:none;margin:0;padding:0;display:grid;gap:10px}\n.mx-card{position:relative;padding:11px 12px 11px;border-radius:18px;background:#fff;border:2px solid #E6E9EC;border-bottom-width:4px;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .1s}\n.mx-card:active{transform:translateY(2px)}\n.mx-card:focus-visible{outline:3px solid rgba(47,192,154,.45);outline-offset:2px}\n.mx-card.pair{cursor:default}\n.mx-head{display:flex;align-items:center;gap:10px;min-height:44px}\n.mx-art{flex:none;width:58px;height:44px;border-radius:12px;overflow:hidden;background:#FAF6F1;display:block}\n.mx-art .emo,.mx-art svg,.mx-art img{display:block;width:100%;height:100%;object-fit:cover}\n.mx-w{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}\n.mx-ko{font:800 21px/1.15 var(--font-ko,\"Gothic A1\",sans-serif);overflow-wrap:anywhere}\n.mx-en{font:700 13.5px/1.2 var(--font-ui,system-ui,sans-serif);color:var(--ink-2,#56616C)}\n.mx-n{flex:none;padding:3px 8px;border-radius:99px;background:#FFF1EF;color:#C64A41;font:800 12.5px/1 var(--font-ui,system-ui,sans-serif)}\n.mx-say{flex:none;width:38px;height:38px;display:grid;place-items:center;padding:0;border:0;border-radius:50%;background:#EAF9F4;color:#17977A;cursor:pointer;touch-action:manipulation}\n.mx-say svg{width:20px;height:20px;display:block}\n.mx-say.on{background:#2FC09A;color:#fff;animation:mx-ring 1s infinite}\n.mx-row{display:flex;align-items:center;gap:8px;margin:7px 0 0;padding:6px 10px;border-radius:12px;font:700 15px/1.3 var(--font-ui,system-ui,sans-serif)}\n.mx-row i,.mx-p i{flex:none;width:20px;height:20px;display:grid;place-items:center;border-radius:50%;font:900 12px/1 system-ui,sans-serif;font-style:normal;color:#fff}\n.mx-row.bad,.mx-p.bad{background:#FFF1EF}\n.mx-row.bad i,.mx-p.bad i{background:#EE6A60}\n.mx-row.good,.mx-p.good{background:#EAF9F4}\n.mx-row.good i,.mx-p.good i{background:#2FC09A}\n.mx-l{flex:none;min-width:52px;font:800 12px/1 var(--font-ui,system-ui,sans-serif);letter-spacing:.04em;text-transform:uppercase;color:var(--ink-2,#56616C)}\n.mx-v{flex:1;min-width:0;display:flex;flex-wrap:wrap;align-items:center;gap:2px 6px;font-size:17px;overflow-wrap:anywhere}\n.mx-row.bad .mx-v{color:#C64A41}\n.mx-row.bad .mx-v>span:not(.mx-or):not(.mx-none){text-decoration:line-through;text-decoration-thickness:1.5px;text-decoration-color:rgba(198,74,65,.45)}\n.mx-row.good .mx-v{color:#17977A}\n.mx-v [lang=ko]{font-family:var(--font-ko,\"Gothic A1\",sans-serif);font-weight:800}\n.mx-v .mx-say{width:32px;height:32px}\n.mx-or{color:var(--muted,#9AA3AB)}\n.mx-none{font-style:italic;color:var(--muted,#9AA3AB)}\n.mx-lab{margin:8px 0 4px;font:800 12px/1 var(--font-ui,system-ui,sans-serif);letter-spacing:.04em;text-transform:uppercase}\n.mx-lab.bad{color:#C64A41}.mx-lab.good{color:#17977A}\n.mx-pl{list-style:none;margin:0;padding:0;display:grid;gap:6px}\n.mx-p{display:flex;align-items:center;flex-wrap:wrap;gap:4px 8px;padding:5px 8px;border-radius:12px;font:700 16px/1.3 var(--font-ui,system-ui,sans-serif)}\n.mx-p [lang=ko]{font-family:var(--font-ko,\"Gothic A1\",sans-serif);font-weight:800}\n.mx-p .mx-say{width:32px;height:32px}\n.mx-ar{color:var(--muted,#9AA3AB);font-weight:800}\n@keyframes mx-ring{0%{box-shadow:0 0 0 0 rgba(47,192,154,.45)}100%{box-shadow:0 0 0 10px rgba(47,192,154,0)}}\n@media (prefers-reduced-motion:reduce){.mx-say.on{animation:none}}\n\n/* 23단계: Jamo Game — 지시문 없음, 칸과 낱자를 가운데로 */\n.game.bw .bw-instr{display:none}\n.game.bw > .bw-top{margin-top:auto}\n.game.bw > .bw-field{flex:0 1 auto;min-height:150px;margin-bottom:auto}\n\n/* 24단계: Word Cards 가운데 정렬 */\n.wc{flex:1 0 auto}\n.wc > .instr{margin-top:auto;align-items:center;text-align:center}\n.wc > .wc-nav{margin-bottom:auto}\n.wc-row{position:relative;flex-wrap:wrap;justify-content:center;align-items:center;column-gap:10px;row-gap:0;padding:0 42px;box-sizing:border-box}\n.wc-syls{max-width:100%}\n.wc-all{flex:0 1 auto;min-width:0;min-height:44px;justify-content:center;padding:0 4px;text-align:center}\n.wc-all .wc-spk{position:absolute;right:0;top:50%;transform:translateY(-50%)}\n.wc-all:active .wc-spk{transform:translateY(-50%) scale(.94)}\n.wc-nav .p-txt{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}\n\n/* 25단계: 받침 Sort · Build & Read — 내용을 세로 가운데로 모으고 글자 조각 칸은 낮게 (끄는 거리 줄임) */\n.game.f6-sort > .i-sub,.game.f6-read > .i-sub{margin-top:auto}\n.game.f6-sort > .bw-field{flex:0 1 auto;height:clamp(170px,26vh,220px);min-height:150px;margin-bottom:auto}\n.game.f6-read > .bw-field{margin-bottom:auto}\n/* 25단계: 한글 자모 게임의 그림도 어휘 게임처럼 크게 (작은 썸네일 → 넓은 카드) */\n.game.bw .bw-pic{width:min(100%,300px);border-radius:24px;display:grid;place-items:center;background:#F1F5F4}\n.game.bw .bw-pic .emo{display:grid;place-items:center;width:100%;height:100%}\n.game.bw .bw-pic .emo svg{width:62%;height:62%}\n@media (max-height:640px){.game.bw .bw-pic{width:min(100%,220px)}}\n\n.bw-res[hidden]{display:flex!important;visibility:hidden}\n.bw-res{height:52px;min-height:52px;max-width:100%;overflow:visible}\n.bw-res .en{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n\n.fl-chips button{display:grid;place-items:center;width:34px;height:34px;padding:0;border:0;border-radius:11px;background:#E9ECEF;color:#A3ACB5;font:700 17px/1 var(--font-ko);cursor:pointer;touch-action:manipulation;transition:transform .1s}\n.fl-lets button{display:grid;place-items:center;min-width:30px;height:30px;padding:0 5px;border:0;border-radius:9px;background:#F1F3F5;color:#A3ACB5;font:700 15px/1 var(--font-ko);cursor:pointer;touch-action:manipulation;transition:transform .1s}\n.fl-chips button:active,.fl-lets button:active{transform:scale(.92)}\n.fl-chips button:focus-visible,.fl-lets button:focus-visible{outline:3px solid rgba(22,179,138,.45);outline-offset:2px}\n\n/* 98단계: 장난감 기차 여행 지도 */\n/* 100단계: Unit 7 · Basic Pronunciation Rules — Introduction과 같은 카드·버튼·진행 막대 */\n.pr .ip-top{width:min(100%,560px)}\n.pr-card{width:min(100%,560px);display:flex;flex-direction:column;align-items:center;gap:12px;padding:18px 16px 20px;border-radius:26px;background:var(--card);box-shadow:var(--shadow)}\n.pr-card.in{animation:slide-in .44s cubic-bezier(.2,.8,.3,1) both}\n.pr-h{margin:0;font:800 20px/1.25 var(--font-ui);letter-spacing:-.015em;color:var(--ink);text-align:center}\n.pr-h b,.pr-say b,.pr-note b,.pr-watch b,.pw-cap b,.pr-groups b[lang]{font-family:var(--font-ko);font-weight:800;color:var(--accent-2)}\n.pr-say{margin:0;max-width:30em;font:600 16px/1.45 var(--font-ui);color:var(--ink-2);text-align:center;text-wrap:balance}\n.pr-say.small{font-size:14.5px;color:var(--muted)}\n.pr-note{margin:0;max-width:30em;padding:9px 13px;border-radius:14px;background:#F4F6F8;font:600 13.5px/1.4 var(--font-ui);color:var(--ink-2);text-align:center}\n.pr-motto{margin:4px 0 0;font:800 22px/1.3 var(--font-ui);letter-spacing:-.015em;color:var(--accent-2);text-align:center}\n.pr-term{margin:0;font:700 15px/1.3 var(--font-ui);color:var(--ink-2)}\n.pr-term span{font-family:var(--font-ko)}\n.pr-nav{width:min(100%,560px);display:flex;gap:12px;margin-top:2px}\n.pr-nav[hidden]{display:none}\n.pr-nav .ghost{flex:none;min-width:96px}\n.pr-nav .cta{flex:1}\n/* Written · Sounds like */\n.pw{width:100%;display:flex;flex-direction:column;align-items:center;gap:8px}\n.pw-row{display:flex;flex-direction:column;align-items:center;gap:2px}\n.pw-lab{font:800 11.5px/1 var(--font-ui);letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}\n.pw-word{font:800 44px/1.15 var(--font-ko);color:var(--ink);letter-spacing:.02em}\n.pw-vis-wrap{width:100%;display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 6px 8px;border-radius:20px;background:#F6F8F7}\n.pw-vis{position:relative;width:100%;max-width:420px;touch-action:none}\n.pw-res{margin:0;min-height:34px;display:flex;flex-direction:column;align-items:center;gap:2px;font:800 28px/1.2 var(--font-ko);color:var(--ink);opacity:0;transform:translateY(4px);transition:opacity .35s,transform .35s}\n.pw-res.on{opacity:1;transform:none}\n.pw-res b{color:#E0674F}\n.pw-pron{white-space:nowrap}\n.pw-res small{font:600 12.5px/1.3 var(--font-ui);color:var(--muted)}\n.pw-cap{margin:0;min-height:1.4em;font:600 14.5px/1.4 var(--font-ui);color:var(--ink-2);text-align:center;text-wrap:balance}\n.pw-cap:empty{display:none}\n.pw-btns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}\n.pill2{display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:0 18px;border:0;border-radius:999px;background:var(--ink);color:#fff;font:700 15px/1 var(--font-ui);cursor:pointer;transition:transform .12s}\n.pill2.ghost2{background:#fff;color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--line)}\n.pill2:active{transform:scale(.96)}\n.pill2 svg{width:18px;height:18px}\n/* 발음 그림: 음절 블록과 자모 조각 */\n.pb{position:absolute;border-radius:16px;background:#fff;box-shadow:0 1px 2px rgba(16,24,40,.05),0 8px 18px -14px rgba(16,24,40,.35)}\n.pt{position:absolute;display:grid;place-items:center;font-family:var(--font-ko);font-weight:700;line-height:1;color:var(--ink);border-radius:10px;\n  transition:left .8s cubic-bezier(.45,.05,.25,1),top .8s cubic-bezier(.45,.05,.25,1),width .8s,height .8s,font-size .8s,opacity .5s,color .3s,background-color .3s,filter .5s,transform .3s;z-index:1;-webkit-user-select:none;user-select:none}\n.pt.v{color:#5B6672}\n.pt.mute{color:#B9C1C9}\n.pt.silent{color:#AEB7BF;background:repeating-linear-gradient(135deg,rgba(174,183,191,.16) 0 4px,transparent 4px 8px);box-shadow:inset 0 0 0 1.5px #C7CED5}\n.pt.hl{color:#E0674F;z-index:3}\n.pt.keep{color:var(--accent-2)}\n.pt.pair{color:#2C6FB5}\n.pt.pair.hl{color:#E0674F}\n.pt.pair.keep{color:var(--accent-2)}\n.pt.fade{opacity:.35;filter:blur(1.5px)}\n.pt.gone{opacity:0;filter:blur(5px);transform:scale(.7)}\n.pt.born{opacity:0;transform:scale(.6)}\n.pt.swap{opacity:0;transform:scale(.8)}\n.pt.tense::after{content:\"\";position:absolute;inset:-2px;border-radius:12px;box-shadow:0 0 0 2px rgba(224,103,79,.35)}\n.pt.target{box-shadow:inset 0 0 0 2px #E0674F;animation:pr-target 1.3s ease-in-out infinite;cursor:pointer}\n.pt.drag,.pt.pick{cursor:grab;background:#FFF2EE;box-shadow:0 6px 12px -8px rgba(224,103,79,.8)}\n.pt.pick{background:#F1F4F8;box-shadow:none}\n.pt.grab{cursor:grabbing;z-index:5;transition:none}\n.pt.sel{background:#E0674F;color:#fff}\n.pt.shake{animation:fb-shake .4s}\n@keyframes pr-target{50%{box-shadow:inset 0 0 0 2px #E0674F,0 0 0 6px rgba(224,103,79,.15)}}\n.pv-blocks{position:absolute;inset:0}\n.pv-arrow{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:4}\n.pv-arrow path{fill:none;stroke:#E0674F;stroke-width:3;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;opacity:0}\n.pv-arrow circle{fill:#E0674F;opacity:0}\n.pv-arrow.on path{opacity:1;animation:pr-draw .55s ease-out forwards}\n.pv-arrow.on circle{animation:pr-dot .2s .5s forwards}\n@keyframes pr-draw{to{stroke-dashoffset:0}}\n@keyframes pr-dot{to{opacity:1}}\n.pv-puff{position:absolute;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:radial-gradient(circle,rgba(180,210,235,.9),rgba(180,210,235,0) 70%);z-index:4;pointer-events:none;animation:pr-puff 1.1s ease-out forwards}\n@keyframes pr-puff{from{opacity:.95;transform:translate(0,0) scale(.6)}to{opacity:0;transform:translate(var(--dx),var(--dy)) scale(2.2)}}\n/* 단계별 */\n.pr-big{display:flex;gap:12px;justify-content:center}\n.pr-syl{display:flex;flex-direction:column;align-items:center;gap:6px;padding:0;border:0;background:none;cursor:pointer}\n.pr-syl-v{position:relative;width:76px}\n.pr-syl .tag{font:700 12px/1 var(--font-ui);color:var(--muted)}\n.pr-big-w{margin:0;font:800 46px/1.1 var(--font-ko);color:var(--ink)}\n.pr-hear{width:100%;display:grid;grid-template-columns:1fr 1fr;gap:10px}\n.pr-hb{display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 8px 13px;border:0;border-radius:20px;background:#F4F6F8;cursor:pointer;color:var(--ink);transition:transform .12s,background-color .2s}\n.pr-hb.nat{background:var(--accent-soft)}\n.pr-hb:active{transform:scale(.97)}\n.pr-hb.playing{background:#FFE9E3}\n.pr-hb-t{font:800 14.5px/1.2 var(--font-ui);text-align:center}\n.pr-hb-s{font:700 22px/1.1 var(--font-ko)}\n.pr-hb-n{font:600 11.5px/1.25 var(--font-ui);color:var(--muted);text-align:center}\n.pr-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}\n.pr-chip{min-height:42px;padding:0 15px;border:0;border-radius:999px;background:#F1F4F6;color:var(--ink);font:700 18px/1 var(--font-ko);cursor:pointer;transition:transform .12s,background-color .2s}\n.pr-chip.on{background:var(--ink);color:#fff}\n.pr-chip:active{transform:scale(.95)}\n.pr-area{width:100%}\n.pr-more{border:0;background:none;color:var(--accent-2);font:800 14px/1 var(--font-ui);cursor:pointer;padding:6px 10px}\n.pr-groups{width:100%;display:grid;grid-template-columns:1fr 1fr;gap:8px}\n.pr-groups div{display:flex;flex-direction:column;gap:5px;padding:10px 11px;border-radius:14px;background:#F6F8F7}\n.pr-groups b{font:800 12.5px/1.25 var(--font-ui);color:var(--ink-2)}\n.pr-groups span{font:700 14.5px/1.5 var(--font-ko);color:var(--ink)}\n.pr-kinds{width:100%;display:grid;grid-template-columns:1fr 1fr;gap:10px}\n.pr-kind{display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 8px;border-radius:18px;background:#F4F6F8;text-align:center}\n.pr-kind.b{background:#EEF4FB}\n.pr-kind-t{font:800 13.5px/1.25 var(--font-ui);color:var(--ink)}\n.pr-kind-l{font:800 30px/1.1 var(--font-ko);color:#2C6FB5;letter-spacing:.08em}\n.pr-kind:first-child .pr-kind-l{color:#E0674F}\n.pr-kind-d{font:600 12.5px/1.35 var(--font-ui);color:var(--ink-2)}\n.pr-pair{width:100%;display:grid;grid-template-columns:1fr;gap:10px}\n.pr-pair .pw-word{font-size:30px}\n.pr-watch{width:100%;display:flex;flex-direction:column;gap:8px;padding:14px 15px;border-radius:18px;background:#FFF6E3}\n.pr-watch p{margin:0;font:600 15px/1.45 var(--font-ui);color:#5E4A12;text-align:center}\n.pr-watch .pr-watch-t{font:800 13px/1 var(--font-ui);letter-spacing:.06em;text-transform:uppercase;color:#A87910}\n.pr-watch .pr-note{background:rgba(255,255,255,.6)}\n.pr-combos{width:100%;display:grid;grid-template-columns:1fr 1fr;gap:10px}\n.pr-combo-col{display:flex;flex-direction:column;gap:8px}\n.pr-combo{min-height:46px;border:0;border-radius:14px;background:#F4F6F8;cursor:pointer;color:var(--ink);font:700 19px/1 var(--font-ko);transition:transform .12s}\n.pr-combo i{font-style:normal}\n.pr-combo b{color:#E0674F}\n.pr-combo:active{transform:scale(.96)}\n.pr-combo.go i{display:inline-block;animation:pr-near .7s ease-in-out}\n.pr-combo.go b{display:inline-block;animation:pr-pop .5s .45s cubic-bezier(.3,1.5,.5,1) both}\n@keyframes pr-near{50%{transform:scale(.85)}}\n@keyframes pr-pop{from{transform:scale(.6);opacity:.3}to{transform:none;opacity:1}}\n.pr-msg{margin:0;min-height:1.4em;font:700 15px/1.4 var(--font-ui);color:var(--ink-2);text-align:center}\n.pr-msg.ok{color:var(--accent-2)}\n.pr-msg.no{color:var(--no)}\n.pr-qhead{width:100%;display:flex;align-items:center;justify-content:center;gap:10px}\n.pr-qn{font:700 13px/1 var(--font-ui);color:var(--muted)}\n.pr-q{width:100%;display:flex;flex-direction:column;align-items:center;gap:12px}\n.pr-listen{display:inline-flex;align-items:center;gap:9px;min-height:58px;padding:0 26px;border:0;border-radius:999px;background:var(--ink);color:#fff;font:800 17px/1 var(--font-ui);cursor:pointer}\n.pr-listen svg{width:22px;height:22px}\n.pr-opts{width:100%;display:grid;grid-template-columns:repeat(auto-fit,minmax(88px,1fr));gap:10px}\n.pr-opts.wide{grid-template-columns:1fr}\n.pr-opt{min-height:54px;border:0;border-radius:16px;background:#F4F6F8;color:var(--ink);font:800 20px/1.2 var(--font-ko);cursor:pointer;transition:transform .12s,background-color .2s}\n.pr-opts.wide .pr-opt{font:700 16px/1.2 var(--font-ui)}\n.pr-opt:active{transform:scale(.97)}\n.pr-opt.right{background:var(--accent);color:#fff}\n.pr-opt.wrong{background:var(--no-soft);color:#D69A94}\n.pr-end{display:flex;flex-direction:column;align-items:center;gap:12px;padding:10px 0}\n.pr-end-ic{display:grid;place-items:center;width:84px;height:84px;border-radius:50%;background:var(--accent);color:#fff;box-shadow:0 14px 26px -14px rgba(11,151,114,.8)}\n.pr-end-ic svg{width:40px;height:40px}\n.pr-end-btns{width:100%;display:flex;flex-direction:column;gap:10px;align-items:center}\n.pr-end-btns .cta,.pr-end-btns .ghost{width:min(100%,320px)}\n@media (max-width:380px){.pw-word{font-size:38px}.pr-big-w{font-size:40px}.pr-card{padding:16px 12px 18px}.pr-hb-s{font-size:19px}}\n/* 101단계: Linking Sounds — 한 줄 설명 · 단어 위 애니메이션 · Compare */\n.pr-say.one{font:700 17px/1.4 var(--font-ui);color:var(--ink)}\n.pw-vis-wrap.bare{background:none;padding:2px 0 0;gap:4px}\n.pw-vis.bare .pb{display:none}\n.pw-vis.bare .pt.v,.pw-vis.bare .pt.mute{color:var(--ink)}\n.pw-vis.bare .pt.silent{color:#AEB7BF}\n.pw.bare .pw-res{font-size:26px;min-height:30px}\n.pr-re{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 14px;border:0;border-radius:999px;background:#F1F4F6;color:var(--ink-2);font:700 13.5px/1 var(--font-ui);cursor:pointer}\n.pr-re svg{width:16px;height:16px}\n.pr-cmp{width:100%;display:flex;flex-direction:column;align-items:center;margin-top:2px}\n.pr-cmp-t{margin:0;font:800 15px/1 var(--font-ui);letter-spacing:.02em;color:var(--ink)}\n.pr-cmp-ar{width:min(100%,260px);height:44px;overflow:visible}\n.pr-cmp-ar path{fill:none;stroke:#9AA4AE;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}\n.pr-cmp-cols{width:100%;display:grid;grid-template-columns:1fr 1fr;gap:10px}\n.pr-cmp-col{display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px 6px 14px;border-radius:20px;background:#F6F8F7}\n.pr-cmp-lab{font:800 13px/1.2 var(--font-ui);color:var(--ink-2);text-align:center}\n.pr-boxes{display:flex;gap:5px}\n.pr-box{display:grid;place-items:center;width:44px;height:48px;padding:0;border:0;border-radius:12px;background:#fff;box-shadow:inset 0 0 0 1.5px #D7DDE2;color:var(--ink);font:800 23px/1 var(--font-ko);cursor:pointer;transition:transform .12s,background-color .2s}\n.pr-box:active{transform:scale(.93)}\n.pr-box.playing{background:#FFE9E3;box-shadow:inset 0 0 0 2px #E0674F}\n.pr-nat{display:inline-flex;align-items:center;gap:6px;min-height:48px;padding:0 10px;border:0;border-radius:14px;background:none;color:var(--ink);font:800 26px/1 var(--font-ko);cursor:pointer;transition:transform .12s,color .2s}\n.pr-nat svg{width:20px;height:20px;color:var(--accent-2);flex:none}\n.pr-nat:active{transform:scale(.95)}\n.pr-nat.playing{color:var(--accent-2)}\n.pr-card.pr-title{min-height:220px;justify-content:center}\n.pr-big-t{margin:0;font:800 26px/1.25 var(--font-ui);letter-spacing:-.02em;color:var(--ink);text-align:center}\n@media (max-width:360px){.pr-box{width:38px;height:44px;font-size:20px}.pr-nat{font-size:22px}}\n/* 102단계: 겹받침 — 종류 · 셋만 기억 · 예시 */\n.pr-say.db-sub{margin-top:-4px;font-size:14.5px;color:var(--ink-2)}\n.db-grid{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;width:100%;max-width:256px;margin:2px auto 0}\n.db{display:inline-flex;align-items:center;justify-content:center;gap:1px;width:56px;height:46px;border-radius:14px;background:#fff;color:var(--ink);font:800 22px/1 var(--font-ko);\n  box-shadow:inset 0 0 0 1.5px #DCE2E6,0 6px 12px -10px rgba(20,40,60,.45);will-change:transform}\n.db span{display:inline-block;transition:color .25s,opacity .25s}\n.db .dim,.pt.dim,.pt.pair.dim{color:#C4CBD1}\n.db .blink,.pt.blink,.pt.pair.blink{color:#E0674F;animation:db-blink .46s ease-in-out 6 alternate}\n@keyframes db-blink{from{opacity:1;transform:scale(1)}to{opacity:.25;transform:scale(1.16)}}\n.db.pop{animation:db-pop .42s cubic-bezier(.3,1.4,.5,1) both}\n@keyframes db-pop{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}\n.db-mem{width:100%;max-width:290px;margin:4px auto 0;padding:10px 12px 12px;border-radius:22px;display:flex;flex-direction:column;align-items:center;gap:8px;\n  background:transparent;box-shadow:inset 0 0 0 2px transparent;transition:background-color .45s,box-shadow .45s}\n.db-mem.on{background:#FFF6DB;box-shadow:inset 0 0 0 2px #FFE09A}\n.db-mem-h{display:flex;align-items:center;gap:6px;font:800 15px/1.2 var(--font-ui);color:#8A5A00;opacity:0;transform:translateY(4px);transition:opacity .4s .2s,transform .4s .2s}\n.db-mem.on .db-mem-h{opacity:1;transform:none}\n.db-mem-h svg{width:26px;height:26px;flex:none}\n.db-mem-row{display:flex;justify-content:center;gap:8px;min-height:46px}\n.db-mem .db{box-shadow:inset 0 0 0 2px #F3CF7A,0 8px 14px -10px rgba(140,90,0,.55)}\n.db-line{margin:0;font:600 15px/1.35 var(--font-ui);color:var(--ink-2);text-align:center;opacity:0;transform:translateY(4px);transition:opacity .4s,transform .4s}\n.db-line.on{opacity:1;transform:none}\n.db-line b{color:#E0674F}\n.pw.db-big .pw-res{font-size:28px}\n.db-rest{width:100%;display:flex;flex-direction:column;align-items:center;gap:10px;margin-top:4px;padding-top:12px;border-top:1.5px dashed #E1E6EA;opacity:0;transition:opacity .45s}\n.db-rest.on{opacity:1}\n.db-cards{width:100%;display:grid;grid-template-columns:repeat(4,1fr);gap:8px}\n.db-card{display:flex;flex-direction:column;align-items:center;gap:0;padding:2px 2px 6px;border:0;border-radius:16px;background:#F6F8F7;cursor:pointer;\n  animation:db-pop .4s cubic-bezier(.3,1.4,.5,1) both;transition:background-color .2s,transform .12s;-webkit-tap-highlight-color:transparent}\n.db-card:active{transform:scale(.95)}\n.db-card.playing{background:#FFE9E3}\n.db-card .pw-vis{max-width:none}\n.db-q{min-height:17px;font:800 15px/1 var(--font-ko);color:var(--ink)}\n.card.chap .meta{flex-wrap:wrap;row-gap:5px}\n.card.chap .meta .min{white-space:nowrap}\n/* 103단계: 실제 글꼴 부품 조각 */\n.pt>svg.pg{position:absolute;left:var(--pd,0px);top:var(--pd,0px);width:calc(100% - 2 * var(--pd,0px));height:calc(100% - 2 * var(--pd,0px));overflow:visible;transition:opacity .45s;pointer-events:none}\n.pt>svg.pg path{fill:currentColor}\n.pt>svg.pg.out{opacity:0}\n/* 103단계: 예외 · 쉽게 외우기 (20, 27, 22) */\n.db-line.db-exc{margin-top:-4px;font-size:13px;font-weight:700;color:#E0674F}\n.pr-big-t.mn-t{font-size:22px}\n.mn-list{width:100%;display:flex;flex-direction:column;align-items:center;gap:12px;margin-top:2px}\n.mn-row{position:relative;display:grid;grid-template-columns:58px 26px 120px;align-items:center;justify-items:center;opacity:0;transform:translateY(8px);transition:opacity .4s,transform .4s}\n.mn-row.in{opacity:1;transform:none}\n.mn-ar{font:800 20px/1 var(--font-ui);color:#9AA4AE}\n.mn-big{display:flex;gap:2px}\n.mn-c{position:relative;display:grid;place-items:center;width:52px;height:60px}\n.mn-c i{grid-area:1/1;font-style:normal;transition:opacity .45s,transform .55s cubic-bezier(.3,1.4,.5,1),color .3s}\n.mn-c .j{font:800 46px/1 var(--font-ko);color:var(--ink)}\n.mn-c .n{font:800 52px/1 var(--font-ui);color:#E0674F;opacity:0;transform:scale(.4) rotate(-12deg)}\n.mn-c .n.ro{font:800 50px/1 var(--font-ko)}\n.mn-row.on .mn-c .j{opacity:0;transform:scale(1.25)}\n.mn-row.on .mn-c .n{opacity:1;transform:none}\n.mn-row.on2 .mn-c .n.ro{opacity:0;transform:scale(.6)}\n.mn-row.on2 .mn-c .n.n2{opacity:1;transform:none}\n.mn-note{position:absolute;right:-4px;bottom:-12px;font:700 11.5px/1 var(--font-ui);color:var(--ink-2);opacity:0;transition:opacity .4s}\n.mn-row.on .mn-note{opacity:1}\n.mn-row.on2 .mn-note{color:#E0674F}\n.mn-say{margin:8px 0 0;font:700 17px/1.35 var(--font-ui);color:var(--ink);text-align:center;opacity:0;transform:translateY(6px);transition:opacity .45s,transform .45s}\n.mn-say.on{opacity:1;transform:none}\n.mn-say b{color:#E0674F}\n.mn-row.on .mn-c .n.n2{opacity:0;transform:scale(.4) rotate(-12deg)}\n.mn-row.on.on2 .mn-c .n.n2{opacity:1;transform:none}\n.mn-c .n.ro svg{width:40px;height:48px;fill:currentColor;display:block}\n.mn-note svg{display:inline-block;width:10px;height:12px;fill:currentColor;vertical-align:-1px}\n/* 104단계: 틱톡처럼 위·아래로 밀기 */\n.ip.pr.sw{flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;gap:10px;padding-bottom:4px}\n.pr-stage{position:relative;flex:1;min-height:0;width:min(100%,560px);overflow:hidden;border-radius:26px;touch-action:pan-x pinch-zoom}\n.pr-stage>.pr-card{position:absolute;inset:0;width:auto;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;align-items:stretch;gap:0;padding:16px 16px 58px;animation:none;\n  transition:transform .44s cubic-bezier(.22,.8,.25,1),opacity .44s;will-change:transform}\n.pr-in{margin:auto 0;width:100%;display:flex;flex-direction:column;align-items:center;gap:12px}\n.pr-in.pr-title{min-height:0}\n.pr-card.nudge{animation:pr-nudge .5s}\n.pr-card.nudge-d{animation:pr-nudge-d .5s}\n@keyframes pr-nudge{30%{transform:translateY(-26px)}62%{transform:translateY(6px)}}\n@keyframes pr-nudge-d{30%{transform:translateY(22px)}62%{transform:translateY(-5px)}}\n.pr-hint{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);z-index:5;display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 15px 0 11px;border:0;border-radius:999px;\n  background:rgba(24,32,42,.84);color:#fff;font:700 13.5px/1 var(--font-ui);box-shadow:0 10px 20px -12px rgba(0,0,0,.6);cursor:pointer;transition:background-color .2s,opacity .2s}\n.pr-hint svg{width:18px;height:18px;animation:pr-up 1.3s ease-in-out infinite}\n.pr-hint.first{background:var(--accent)}\n@keyframes pr-up{0%,100%{transform:translateY(2px)}50%{transform:translateY(-3px)}}\n.pr-hint.lock{background:rgba(120,130,140,.78)}\n.pr-hint.lock svg{animation:none;opacity:.55}\n.pr-hint.shake{animation:pr-hshake .42s}\n@keyframes pr-hshake{0%,100%{transform:translateX(-50%)}25%{transform:translateX(calc(-50% - 7px))}55%{transform:translateX(calc(-50% + 6px))}80%{transform:translateX(calc(-50% - 3px))}}\n/* 104단계: 겹받침 맞혀 보기 */\n.pw.dg-big .pw-res{font-size:30px}\n.dg-q{font-size:16.5px;font-weight:700;color:var(--ink)}\n.dg-tap{display:inline-flex;align-items:center;gap:8px;min-height:52px;padding:0 24px 0 18px;border:0;border-radius:999px;background:var(--ink);color:#fff;font:800 17px/1 var(--font-ui);cursor:pointer;\n  opacity:0;transform:scale(.8);pointer-events:none;transition:opacity .35s,transform .35s cubic-bezier(.3,1.5,.5,1),background-color .2s}\n.dg-tap.on{opacity:1;transform:none;pointer-events:auto;animation:dg-pulse 1.6s ease-in-out .5s infinite}\n.dg-tap.played{animation:none;background:#5B6672}\n.dg-tap svg{width:22px;height:22px}\n@keyframes dg-pulse{0%,100%{box-shadow:0 0 0 0 rgba(24,32,42,.35)}50%{box-shadow:0 0 0 10px rgba(24,32,42,0)}}\n.nm-ic svg{width:84px;height:84px}\n/* 104단계: ㅎ */\n.hk-dyk{margin:0;padding:5px 12px;border-radius:999px;background:#FFF4D6;color:#A86A00;font:800 13px/1 var(--font-ui);letter-spacing:.02em}\n.hk-weak{position:relative;display:flex;align-items:flex-end;justify-content:center;gap:10px;height:120px;margin-top:10px}\n.hk-h{display:inline-block;font:700 64px/1 var(--font-ko);color:#B9C1C9;transform-origin:50% 100%;animation:hk-shiver .14s linear infinite}\n.hk-sw{width:10px;height:26px;margin-bottom:22px;border:2.5px solid #C9D0D6;border-top:0;border-bottom:0;border-radius:50%;animation:hk-sw .5s ease-in-out infinite alternate}\n.hk-sw.l{border-right:0}.hk-sw.r{border-left:0}\n@keyframes hk-shiver{0%{transform:translate(0,0) rotate(0)}25%{transform:translate(-2px,1px) rotate(-2deg)}50%{transform:translate(1px,0) rotate(1.5deg)}75%{transform:translate(2px,1px) rotate(-1deg)}100%{transform:translate(0,0) rotate(0)}}\n@keyframes hk-sw{from{opacity:.25;transform:scaleY(.7)}to{opacity:1;transform:none}}\n.hk-air{position:relative;display:flex;align-items:center;gap:6px;height:130px;margin-top:4px}\n.hk-h.big{font-size:84px;color:var(--ink);animation:hk-push 1.6s ease-in-out infinite}\n@keyframes hk-push{0%,100%{transform:none}40%{transform:scale(1.06) translateX(-3px)}}\n.hk-wind{position:relative;width:96px;height:90px}\n.hk-wind i{position:absolute;left:0;height:8px;border-radius:99px;background:linear-gradient(90deg,rgba(122,190,240,.9),rgba(122,190,240,0));animation:hk-wind 1.6s ease-out infinite}\n.hk-wind i:nth-child(1){top:16px;width:70px}.hk-wind i:nth-child(2){top:41px;width:92px;animation-delay:.2s}.hk-wind i:nth-child(3){top:66px;width:64px;animation-delay:.4s}\n@keyframes hk-wind{0%{opacity:0;transform:translateX(-14px) scaleX(.4);transform-origin:0 50%}30%{opacity:1}100%{opacity:0;transform:translateX(26px) scaleX(1.1)}}\n.hk-eq{display:flex;align-items:center;gap:10px;margin:4px 0 2px}\n.hk-eq b{display:grid;place-items:center;width:58px;height:58px;border-radius:18px;background:#F1F4F6;font:800 32px/1 var(--font-ko);color:var(--ink)}\n.hk-eq b.r{background:#FFE9E3;color:#E0674F}\n.hk-eq i{font:800 24px/1 var(--font-ui);font-style:normal;color:#9AA4AE}\n/* 104단계: 뒤집기 카드 */\n.fc{width:min(100%,280px);aspect-ratio:4/4.3;perspective:900px}\n.fc-in{position:relative;width:100%;height:100%;transition:transform .6s cubic-bezier(.3,.7,.25,1);transform-style:preserve-3d}\n.fc.on .fc-in{transform:rotateY(180deg)}\n.fc-f,.fc-b{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;border-radius:26px;backface-visibility:hidden;-webkit-backface-visibility:hidden;\n  background:#fff;box-shadow:inset 0 0 0 1.5px #E3E8EC,0 14px 30px -20px rgba(16,24,40,.5)}\n.fc-f{cursor:pointer}\n.fc-b{transform:rotateY(180deg);background:#FFF8F5;box-shadow:inset 0 0 0 1.5px #F6D5CB,0 14px 30px -20px rgba(16,24,40,.5)}\n.fc-pic{font-size:62px;line-height:1}\n.fc-w{font:800 44px/1.1 var(--font-ko);color:var(--ink)}\n.fc-w.sm{font-size:22px;color:var(--ink-2)}\n.fc-en{font:600 15px/1.2 var(--font-ui);color:var(--accent-2)}\n.fc-p{font:800 44px/1.1 var(--font-ko);color:var(--ink);white-space:nowrap}\n.fc-p b{color:#E0674F}\n.fc-go{min-width:180px}\n/* 104단계: 문장 읽기 */\n.rd-s{margin:0;padding:14px 16px;border-radius:20px;background:#F6F8F7;font:800 25px/1.5 var(--font-ko);color:var(--ink);text-align:center;word-break:keep-all}\n.rd-en{margin:-4px 0 0;font:500 14px/1.35 var(--font-ui);color:var(--ink-2);text-align:center}\n.rd-mic{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;width:96px;padding:0;border:0;background:none;color:#fff;cursor:pointer}\n.rd-mic svg{position:relative;z-index:1;width:66px;height:66px;padding:17px;border-radius:50%;background:#E0674F;box-shadow:0 12px 24px -12px rgba(224,103,79,.8);transition:transform .15s,background-color .2s}\n.rd-mic b{font:800 14px/1 var(--font-ui);color:var(--ink)}\n.rd-mic:disabled{opacity:.45}\n.rd-mic:active svg{transform:scale(.93)}\n.rd-ring{position:absolute;left:50%;top:0;width:66px;height:66px;margin-left:-33px;border-radius:50%;pointer-events:none}\n.rd-mic.on .rd-ring{animation:rd-ring 1.2s ease-out infinite}\n.rd-mic.on svg{background:#C64A41}\n@keyframes rd-ring{from{box-shadow:0 0 0 0 rgba(224,103,79,.5)}to{box-shadow:0 0 0 22px rgba(224,103,79,0)}}\n.rd-st{min-height:18px;margin:-4px 0 0;font:600 13.5px/1.35 var(--font-ui);color:var(--ink-2);text-align:center}\n.rd-heard{min-height:0;margin:0;font:600 15px/1.4 var(--font-ko);color:#7A8590;text-align:center}\n.rd-heard:empty{display:none}\n.rd-res{width:100%;display:flex;flex-direction:column;align-items:center;gap:10px;padding:12px 10px 14px;border-radius:20px;background:#FBFCFC;box-shadow:inset 0 0 0 1.5px #E6EAEE;animation:rise .4s cubic-bezier(.2,.8,.3,1) both}\n.rd-fb{margin:0;font:800 17px/1.3 var(--font-ui);color:var(--ink);text-align:center}\n.rd-fb.ok{color:var(--accent-2)}.rd-fb.mid{color:#A86A00}.rd-fb.no{color:#C64A41}\n.rd-fb:empty{display:none}\n.rd-how{margin:0;font:700 13.5px/1 var(--font-ui);color:var(--ink-2)}\n.rd-ws{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}\n.rd-w{display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 10px;border-radius:14px;background:#fff;box-shadow:inset 0 0 0 1.5px #E3E8EC}\n.rd-w span{font:700 15px/1 var(--font-ko);color:var(--ink-2)}\n.rd-w i{font:800 18px/1 var(--font-ko);font-style:normal;color:var(--ink)}\n.rd-w i b{color:#E0674F}\n.rd-w.ch{box-shadow:inset 0 0 0 1.5px #F3C7BB;background:#FFF8F5}\n.rd-w.miss{box-shadow:inset 0 0 0 2px #E0674F}\n.rd-btns{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}\n.hk-weak{height:150px}\n.hk-weak .hk-h{font-size:88px;color:#AAB3BB}\n.hk-sw{height:40px;margin-bottom:30px;border-width:3px;border-color:#B7C0C7}\n.hk-wind i{height:11px;background:linear-gradient(90deg,rgba(72,150,230,.95),rgba(72,150,230,0))}\n/* 105단계: 둘째 단어는 첫 단어가 끝난 뒤 그 밑에 부드럽게 */\n.pw.later{opacity:0;transform:translateY(16px);transition:opacity .6s ease,transform .7s cubic-bezier(.2,.8,.3,1)}\n.pw.later.in{opacity:1;transform:none}\n/* 106단계: ㅎ의 바람 — 줄기 셋이 옆 자음 쪽으로, 옆 자음은 바람 방향으로 휘청 */\n.pv-wind{position:absolute;height:5px;margin-top:-2.5px;border-radius:99px;pointer-events:none;z-index:4;opacity:0;\n  background:linear-gradient(calc(var(--d) * 90deg),rgba(72,150,230,0),rgba(72,150,230,.95) 45%,rgba(72,150,230,0));animation:pv-wind .62s ease-out 2 both}\n@keyframes pv-wind{0%{opacity:0;transform:translateX(calc(var(--d) * -14px)) scaleX(.35)}35%{opacity:1}100%{opacity:0;transform:translateX(calc(var(--d) * 16px)) scaleX(1.05)}}\n.pt.blow{animation:pt-blow .5s ease-in-out 3}\n@keyframes pt-blow{0%,100%{transform:none}45%{transform:scale(1.12) translateX(calc(var(--d) * -2px))}}\n.pt.sway{transform-origin:50% 92%;animation:pt-sway .5s ease-in-out 3}\n@keyframes pt-sway{0%,100%{transform:none}30%{transform:rotate(calc(var(--d) * 14deg)) translateX(calc(var(--d) * 4px))}65%{transform:rotate(calc(var(--d) * -5deg))}}\n/* 107단계: Did you know? 줄 (Also 표시는 122단계 .rp2) */\n.hk-top{position:relative;display:inline-flex}\n/* 109단계: 발음 옆 작은 스피커 */\n.pw-pron{display:inline-flex;align-items:center;gap:2px}\n.pw-spk{display:inline-grid;place-items:center;width:34px;height:34px;margin-left:4px;padding:0;border:0;border-radius:50%;background:#EAF7F2;color:var(--accent-2);cursor:pointer;vertical-align:middle;transition:transform .12s,background-color .2s}\n.pw-spk svg{width:19px;height:19px}\n.pw-spk:active{transform:scale(.9)}\n.pw-spk.on{background:var(--accent);color:#fff}\n.rd-w{border:0;cursor:pointer;font:inherit}\n.rd-w i{display:inline-flex;align-items:center;gap:3px}\n.rd-w i svg{width:14px;height:14px;color:var(--accent-2);flex:none}\n.rd-w:active{transform:scale(.96)}\n/* 110단계: 설명 줄 위의 빨간 펜 Also */\n.hk-top.up{display:block;width:100%;margin-top:40px}\n/* 111단계: Compare 화살표 — 곧은 두 갈래 */\n.pr-cmp-ar{width:min(100%,240px);height:36px;margin:2px 0 4px}\n.pr-cmp-ar path{stroke:#A3ADB6;stroke-width:2.6}\n/* 113단계: 끌어야 하는 받침은 빨갛게, 반짝반짝 */\n.pt.drag{color:#E0674F;animation:pt-glow 1.1s ease-in-out infinite}\n.pt.drag.grab,.pt.drag.sel{animation:none}\n@keyframes pt-glow{0%,100%{opacity:1;filter:drop-shadow(0 0 0 rgba(224,103,79,0))}50%{opacity:.55;filter:drop-shadow(0 0 7px rgba(224,103,79,.85))}}\n/* 116단계: 읽기 연습 — 원래 글자가 Read 누르면 읽는 소리대로 */\n.rw-pic{font-size:58px;line-height:1}\n.rw-en{margin:-6px 0 0;font:600 15px/1.2 var(--font-ui);color:var(--accent-2)}\n.rd-s2{width:100%;display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-end;gap:2px 12px;padding:10px 8px 6px;border-radius:20px;background:#F6F8F7}\n.rd-wd{display:inline-flex;align-items:flex-end}\n.rd-wd .pw-vis{flex:none;max-width:none}\n.rd-pn{font:800 30px/1 var(--font-ko);color:var(--ink);margin:0 0 14px -6px}\n.rd-play svg{padding:18px}\n.rd-play.busy .rd-ring{animation:rd-ring 1.2s ease-out infinite}\n.rd-play.busy svg{background:#C64A41}\n/* 117단계: 단어 옆 작은 스피커 */\n.rw-row{display:flex;align-items:center;justify-content:center;gap:4px;width:100%}\n.rw-row .pw-vis{flex:none;max-width:none}\n.pw-spk.rw-spk{flex:none;margin:0 0 6px}\n/* 체크·Also 선 긋기 */\n@keyframes rp-draw2{0%{opacity:1;stroke-dashoffset:1}100%{opacity:1;stroke-dashoffset:0}}\n/* 122단계: 손으로 쓴 Also — 체크 바로 옆, Did you know? 왼쪽 위에 */\n.rp2{position:absolute;left:-50px;bottom:calc(100% - 8px);width:104px;pointer-events:none;transform:rotate(-7deg);transform-origin:0 100%}\n.rp2 svg{display:block;width:100%;height:auto;overflow:visible}\n.rp2 path{fill:none;stroke:#E2363C;stroke-width:4.2;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1;opacity:0;animation:rp-draw2 .45s cubic-bezier(.5,0,.3,1) forwards}\n.rp2 path:first-child{stroke-width:4.8}\n.hk-top.up .rp2{left:2px;bottom:calc(100% + 4px)}\n/* 123단계: ㅎ 합치기 — ㅎ은 바람처럼 작아지며 사라지고, 남은 자음은 미끄러져 들어가며 새 모양으로 */\n.pt.poof{opacity:0;filter:none;transform:translateX(calc(var(--d,1) * 8px)) scale(.5);transition:opacity .42s ease-out,transform .5s ease-out}\n.pt.mold>svg.pg{transition:opacity .62s ease-in-out}\n.pt.grow{animation:pt-grow .5s cubic-bezier(.3,.7,.4,1)}\n@keyframes pt-grow{0%{transform:none}45%{transform:scale(1.1)}100%{transform:none}}\n/* 130단계: 퀴즈 */\n.qz-hero{display:flex;flex-direction:column;align-items:center;gap:6px;margin:auto 0;text-align:center}\n.qz-hero-ic{width:84px;height:84px;border-radius:28px;display:grid;place-items:center;background:#EEF3FF;color:#3D7BF7}.qz-hero-ic svg{width:52px;height:52px}\n.qz{display:flex;flex-direction:column;gap:10px;width:100%}\n.qz-n{margin:0;font:800 12px/1.3 var(--font-ui,inherit);letter-spacing:.04em;text-transform:uppercase;color:#8A95A0}.qz-n span{color:#E8644A}\n.qz-q{margin:0;font:800 19px/1.35 var(--font-ui,inherit);color:#1F2A30}.qz-q b{font-weight:900;color:#3D7BF7}\n.qz-word{display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 12px 12px;border-radius:20px;background:#F6F9FC}\n.qz-pic{font-size:46px;line-height:1.1}\n.qz-w{font:800 38px/1.1 var(--font-ko,inherit);color:#1F2A30;letter-spacing:.02em}\n.qz-en{font:700 14px/1.3 var(--font-ui,inherit);color:#2F6FD8}\n.qz-opts{display:flex;flex-direction:column;gap:9px}\n.qz-o{position:relative;display:flex;align-items:center;gap:12px;width:100%;min-height:58px;padding:9px 14px;border-radius:18px;border:2px solid #E1E6EB;border-bottom-width:4px;background:#fff;text-align:left;cursor:pointer;color:#1F2A30;font:700 16px/1.3 var(--font-ui,inherit);transition:border-color .15s,background .15s,transform .1s}\n.qz-o:active{transform:translateY(2px)}\n.qz-l{flex:none;width:30px;height:30px;border-radius:10px;display:grid;place-items:center;background:#EEF1F4;color:#55606B;font:900 15px/1 var(--font-ui,inherit)}\n.qz-ic{flex:none;width:34px;text-align:center;font-size:26px;line-height:1}\n.qz-tag{display:inline-block;font:900 11px/1 var(--font-ui,inherit);font-style:normal;letter-spacing:.04em;padding:6px 5px;border-radius:8px;background:#FFF1E2;color:#C8691C}\n.qz-ic:not(:empty){font-family:var(--font-ko,inherit)}\n.qz-t{flex:1;min-width:0}.qz-t b{font-weight:900;color:#3D7BF7}\n.qz.pron .qz-t{font:800 24px/1.2 var(--font-ko,inherit);letter-spacing:.03em}\n.qz-spk{flex:none;width:30px;height:30px;display:grid;place-items:center;color:#9AA4AE}.qz-spk svg{width:22px;height:22px}\n.qz-o.sel{border-color:#3D7BF7;background:#F2F6FF}.qz-o.sel .qz-l{background:#3D7BF7;color:#fff}\n.qz-o.playing .qz-spk{color:#3D7BF7;animation:qz-beat .5s ease-in-out infinite alternate}\n@keyframes qz-beat{to{transform:scale(1.18)}}\n.qz-o:disabled{cursor:default}\n.qz-o.right{border-color:#16B38A;background:#E9F8F2}.qz-o.right .qz-l{background:#16B38A;color:#fff}\n.qz-o.wrong{border-color:#E5484D;background:#FFF1F1}.qz-o.wrong .qz-l{background:#E5484D;color:#fff}\n.qz-o:disabled:not(.right):not(.wrong){opacity:.55}\n.qz-o.right::after,.qz-o.wrong::after{position:absolute;right:12px;top:50%;transform:translateY(-50%);font:900 20px/1 var(--font-ui,inherit)}\n.qz-o.right::after{content:'✓';color:#16B38A}.qz-o.wrong::after{content:'✕';color:#E5484D}\n.qz.pron .qz-o.right .qz-spk,.qz.pron .qz-o.wrong .qz-spk{opacity:0}\n.qz-check{align-self:center;min-width:160px}\n.qz-check:disabled{opacity:.45}\n.qz-why{margin:0;padding:11px 14px;border-radius:16px;font:600 14.5px/1.45 var(--font-ui,inherit);color:#33404A;animation:qz-in .3s both}\n.qz-why b{display:block;margin-bottom:2px;font-weight:900;font-size:16px}\n.qz-why.ok{background:#E9F8F2}.qz-why.ok b:first-child{color:#118A69}\n.qz-why.no{background:#FFF4EC}.qz-why.no b:first-child{color:#C8541C}\n.qz-why b:not(:first-child){display:inline;font-size:inherit;color:#3D7BF7}\n@keyframes qz-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}\n.qz-score{display:flex;align-items:baseline;justify-content:center;gap:6px;margin:2px 0 0}.qz-score b{font:900 56px/1 var(--font-ui,inherit);color:#16B38A}.qz-score span{font:800 22px/1 var(--font-ui,inherit);color:#8A95A0}\n.qz-t b[lang=\"ko\"],.qz-q b[lang=\"ko\"],.qz-why b[lang=\"ko\"]{font-family:var(--font-ko,inherit);font-size:1.22em;line-height:1;vertical-align:-.06em;margin:0 .06em}\n/* 139단계: 공부·게임 버튼은 제목만 (설명·시간·개수 없음). 결과 기록·코인·완료 표시는 그대로 */\n:is(.card.unit,.card.act,.card.intro-card) .u-desc{display:none!important}\n:is(.card.unit,.card.act) .meta .min{display:none!important}\n.list>.h-sub,.list.rv>.h-sub{display:none!important}\n/* 228단계: 퀴즈 끝 — 틀린 문제만 오답 노트 */\n.qz-notes{width:100%;max-width:440px;margin:6px auto 4px;text-align:left;display:flex;flex-direction:column;gap:8px}\n.qz-notes h4{margin:0 2px;font:900 15px/1.2 var(--font-ui,inherit);color:#C2410C}\n.qz-note{padding:10px 12px;border-radius:14px;background:#FFF3EE;border:1.5px solid #FBD9CB}\n.qz-note p{margin:0}.qz-nq{font:800 13.5px/1.35 var(--font-ui,inherit);color:#33404A}\n.qz-na{margin-top:3px!important;font:900 15px/1.3 var(--font-ui,inherit);color:#118A69}\n.qz-nw{margin-top:3px!important;font:600 13px/1.4 var(--font-ui,inherit);color:#5A6770}\n/* 131단계: Learn to Type in Korean · 220단계: 자판은 실제 휴대폰 자판 크기 (키 높이 약 44~50px, 줄 간격 약 12px, 아래 여백) */\n.tk-how{margin:0 0 14px;padding:10px 14px;border-radius:16px;background:#F3F7FB;border:1.5px solid #E1E8EF;font:600 14px/1.45 var(--font-ui,inherit);color:#3A4650}\n.tk-how summary{display:flex;align-items:center;gap:8px;cursor:pointer;font-weight:800;color:#2F6FD8;list-style:none}.tk-how summary::-webkit-details-marker{display:none}\n.tk-how summary svg{width:22px;height:22px}.tk-how p{margin:8px 0 0}\n.tk-ko{font:700 .85em var(--font-ko,inherit);color:#8A95A0;margin-left:4px}\n.tk-best{font:800 13px/1 var(--font-ui,inherit);color:#C8691C}.tk-best.big{font-size:17px;margin:2px 0 8px}\n.tk-chc .u-num{background:#FFF1E2;color:#E8862A}\n.tk{display:flex;flex-direction:column;height:100%;min-height:0;gap:8px;padding:0 0 10px;box-sizing:border-box;position:relative;overflow:hidden}\n.tk-kbw{flex:none;margin-top:auto;padding:8px 4px calc(16px + env(safe-area-inset-bottom,0px));border-radius:18px;background:#D7DCE2;box-shadow:inset 0 1px 0 rgba(255,255,255,.6)}\n.tk-kbh{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin:0 2px 6px;min-height:28px}\n.tk-hint{padding:5px 12px;border-radius:99px;border:0;background:#fff;color:#2F6FD8;font:800 12.5px/1 var(--font-ui,inherit);box-shadow:0 1px 0 rgba(0,0,0,.12);cursor:pointer}\n.tk-kb{display:flex;flex-direction:column;gap:clamp(10px,1.5vh,14px);user-select:none;-webkit-user-select:none;touch-action:manipulation}\n.tk-row{display:flex;justify-content:center;gap:5px}\n.tk-row.r1{padding:0 4.5%}\n.tk-k{position:relative;flex:1 1 0;max-width:48px;height:clamp(44px,5.4vh,50px);padding:0;border:0;border-radius:7px;background:#fff;box-shadow:0 1.5px 0 #8E979F;color:#1F2A30;font:500 clamp(19px,5.4vw,23px)/1 var(--font-ko,inherit);display:grid;place-items:center;cursor:pointer;transition:background .12s,transform .08s}\n.tk-k .s{position:absolute;top:2px;right:4px;font-size:9px;color:#8A95A0}\n.tk-k.sh,.tk-k.bs{flex:1.4 1 0;max-width:58px;background:#AEB5BD;color:#fff;font-size:18px}.tk-k.bs svg{width:22px;height:22px}\n.tk-kb.shift .tk-k.sh{background:#fff;color:#1F2A30}\n.tk-kb.shift .tk-k .b{opacity:.35}.tk-kb.shift .tk-k .s{position:static;font-size:inherit;color:#1F2A30}.tk-kb.shift .tk-k:has(.s) .b{display:none}\n.tk-k.hit{animation:tk-hit .18s}\n@keyframes tk-hit{50%{transform:scale(.9);background:#E8EEF5}}\n.tk-k.on{background:#3D7BF7;color:#fff;box-shadow:0 1.5px 0 #1F55C4,0 0 0 3px rgba(61,123,247,.3);animation:tk-glow 1s ease-in-out infinite}\n.tk-k.on .s{color:#DCE7FF}\n.tk-k.sh.on{background:#3D7BF7;color:#fff}\n.tk-k.bad{background:#E5484D;color:#fff;box-shadow:0 1.5px 0 #A9262B,0 0 0 3px rgba(229,72,77,.3);animation:tk-glow 1s ease-in-out infinite}\n@keyframes tk-glow{50%{box-shadow:0 1.5px 0 #1F55C4,0 0 0 6px rgba(61,123,247,.16)}}\n.tk.nohint .tk-k.on{background:#fff;color:#1F2A30;box-shadow:0 1.5px 0 #8E979F;animation:none}.tk.nohint .tk-k.on .s{color:#8A95A0}.tk.nohint .tk-k.sh.on{background:#AEB5BD;color:#fff}\n.tk-stage{position:relative;flex:1 1 auto;min-height:150px;overflow:hidden;touch-action:none}\n.tk-card{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:6px 14px;border-radius:22px;background:#fff;border:2px solid #E3E8EC;border-bottom-width:5px;transition:transform .38s cubic-bezier(.3,.7,.3,1),opacity .38s;text-align:center}\n.tk-card.from-b{transform:translateY(105%);transition:none}.tk-card.from-t{transform:translateY(-105%);transition:none}\n.tk-card.up{transform:translateY(-105%);opacity:.3}.tk-card.down{transform:translateY(105%);opacity:.3}\n.tk-card.shake{animation:tk-shake .35s}\n@keyframes tk-shake{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}\n.tk-what{margin:0;font:800 12px/1.2 var(--font-ui,inherit);letter-spacing:.05em;text-transform:uppercase;color:#8A95A0}\n.tk-tgt{margin:0;font:800 clamp(48px,14.4vw,70px)/1.1 var(--font-ko,inherit);color:#1F2A30;letter-spacing:.03em}\n.tk-tgt.one{font-size:clamp(67px,20.4vw,96px)}\n.tk-card.won .tk-tgt{color:#16B38A;animation:tk-pop .4s cubic-bezier(.3,1.6,.5,1)}\n@keyframes tk-pop{40%{transform:scale(1.15)}}\n.tk-got{margin:0;min-height:41px;font:800 31px/1.3 var(--font-ko,inherit)}\n.tk-got .ok{color:#16B38A}.tk-got .no{color:#E5484D;text-decoration:underline wavy rgba(229,72,77,.5);text-underline-offset:5px}.tk-got .ph{color:#C9D0D6}\n.tk-msg{margin:0;min-height:18px;font:700 13.5px/1.35 var(--font-ui,inherit);color:#6A7680}.tk-msg.bad{color:#D9373D}\n.tk-type{position:relative;flex:none;height:0;overflow:hidden}      /* 218단계: 숨은 입력칸만 (휴대폰 자판 없음) */\n.tk-in{position:absolute;left:0;top:0;width:100%;height:100%;opacity:0;font-size:16px;border:0;padding:0;resize:none;caret-color:transparent;color:transparent;background:transparent}\n.tk-focus{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:46px;border-radius:14px;border:2px dashed #B9C7D6;background:#F6F9FC;color:#2F6FD8;font:800 15px/1 var(--font-ui,inherit)}\n.tk-focus svg{width:22px;height:22px}\n.tk.typing .tk-focus{border-style:solid;border-color:#3D7BF7;background:#EEF3FF}.tk.typing .tk-focus span::after{content:' · keyboard on'}\n.tk.ended .tk-type,.tk.ended .tk-kbw{display:none}\n.tk-end .pr-end-ic{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:#16B38A;color:#fff}.tk-end .pr-end-ic svg{width:36px;height:36px}\n/* 60초 도전 */\n.tkc-top{display:flex;align-items:center;gap:10px;padding:2px 4px}\n.tkc-time{font:800 14px/1 var(--font-ui,inherit);color:#55606B;min-width:42px}.tkc-time b{font-size:22px;color:#1F2A30}\n.tkc-bar{flex:1;height:10px;border-radius:99px;background:#E5EAEE;overflow:hidden}.tkc-bar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#16B38A,#3D7BF7);border-radius:99px}\n.tkc.late .tkc-bar i{background:#E5484D}.tkc.late .tkc-time b{color:#E5484D}\n.tkc-spd{font:800 14px/1 var(--font-ui,inherit);color:#55606B;min-width:64px;text-align:right}.tkc-spd b{font-size:22px;color:#E8862A}\n.tkc-cnt{margin-right:auto;font:800 13px/1 var(--font-ui,inherit);color:#55606B}\n.tkc-stage{flex:1 1 auto;min-height:150px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border-radius:22px;background:#fff;border:2px solid #E3E8EC;border-bottom-width:5px}\n.tkc-q{min-height:70px;display:grid;place-items:center}\n.tkc-w{font:800 clamp(42px,13vw,62px)/1.1 var(--font-ko,inherit);color:#1F2A30}\n.tkc-q.pop .tkc-w{animation:tkc-in .22s cubic-bezier(.3,1.5,.5,1)}\n@keyframes tkc-in{from{transform:translateY(16px) scale(.85);opacity:0}}\n.tkc-next{margin:0;font:700 15px/1.2 var(--font-ko,inherit);color:#B3BCC4;min-height:18px}\n.tkc.oops .tkc-stage{border-color:#F3B3B5}\n.tkc .tk-type{min-height:2px}\n.tkc-intro,.tkc-end{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:20px;text-align:center;background:rgba(255,255,255,.97)}\n.tkc:not([data-phase=\"ready\"]) .tkc-intro{display:none}\n.tkc-end[hidden]{display:none}\n.tkc-ic{width:80px;height:80px;border-radius:26px;display:grid;place-items:center;background:#FFF1E2;color:#E8862A}.tkc-ic svg{width:48px;height:48px}\n.tkc-lv{margin:0;font:900 20px/1.2 var(--font-ui,inherit);color:#2F6FD8}\n.tkc-big{margin:0;display:flex;align-items:baseline;gap:4px}.tkc-big b{font:900 72px/1 var(--font-ui,inherit);color:#E8862A}.tkc-big span{font:800 26px/1 var(--font-ko,inherit);color:#8A95A0}\n.tkc-rec{margin:0;font:900 16px/1 var(--font-ui,inherit);color:#16B38A;animation:tk-pop .5s}\n.tkc-stats{display:flex;gap:18px;margin:8px 0}.tkc-stats span{display:flex;flex-direction:column;align-items:center;font:700 12px/1.2 var(--font-ui,inherit);color:#8A95A0}.tkc-stats b{font:900 20px/1.2 var(--font-ui,inherit);color:#1F2A30}\n/* 218단계: 화면 자판 (휴대폰 자판 대신) */\n.osk-wrap{flex:none;margin-top:8px}\n.osk{display:flex;flex-direction:column;gap:clamp(10px,1.5vh,14px);padding:9px 4px calc(14px + env(safe-area-inset-bottom,0px));border-radius:18px;background:#D7DCE2;box-shadow:inset 0 1px 0 rgba(255,255,255,.6);user-select:none;-webkit-user-select:none;touch-action:manipulation}\n.osk-row{display:flex;justify-content:center;gap:5px}\n.osk-row.r1{padding:0 4.5%}\n.osk-k{position:relative;flex:1 1 0;min-width:0;max-width:48px;height:clamp(44px,5.4vh,50px);padding:0;border:0;border-radius:7px;background:#fff;box-shadow:0 1.5px 0 #8E979F;color:#1F2A30;font:500 clamp(19px,5.4vw,23px)/1 var(--font-ko,inherit);display:grid;place-items:center;cursor:pointer;transition:background .12s,transform .08s}\n.osk-k .s{position:absolute;top:2px;right:4px;font-size:9px;color:#8A95A0}\n.osk-k.sh,.osk-k.bs{flex:1.4 1 0;max-width:60px;background:#AEB5BD;color:#fff;font-size:18px}.osk-k svg{width:22px;height:22px}\n.osk.shift .osk-k.sh{background:#fff;color:#1F2A30}\n.osk.shift .osk-k:has(.s) .b{display:none}.osk.shift .osk-k .s{position:static;font-size:inherit;color:#1F2A30}\n.osk-k.hit{animation:osk-hit .18s}\n@keyframes osk-hit{50%{transform:scale(.9);background:#E8EEF5}}\n.osk-fn .osk-k{max-width:none}\n.osk-k.sp{flex:4 1 0;color:#6A7680;font:700 14px/1 var(--font-ui,inherit)}\n.osk-k.ent{flex:1.6 1 0;background:#2FC09A;color:#fff;box-shadow:0 1.5px 0 #1E9C7B}\n.osk-kana{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:7px 4px}\n.osk-kana .osk-k{max-width:none;height:clamp(38px,4.8vh,44px);font:600 clamp(15px,4.4vw,20px)/1 'Noto Sans JP','Hiragino Sans',var(--font-ui,inherit)}\n.osk-gap{display:block}\n.osk.ja .osk-fn .osk-k.fn{font:700 18px/1 'Noto Sans JP','Hiragino Sans',var(--font-ui,inherit)}\n.rn-field input[readonly]{caret-color:transparent;cursor:default}\n/* 132단계: 기차 여행 지도 */\n.jt-map{-webkit-user-select:none;user-select:none}\n.jt-track{position:absolute;left:0;top:0;pointer-events:none;overflow:visible}\n.jt{position:absolute;left:0;top:0;width:0;height:0;z-index:1}\n.jt-car{position:absolute;left:0;top:0;cursor:pointer;-webkit-tap-highlight-color:transparent;will-change:transform}\n.jt-in{position:absolute;inset:0;transform-origin:50% 100%}\n.jt-body{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:auto;-webkit-user-drag:none}\n.jt-wh{position:absolute;pointer-events:none;will-change:transform;filter:drop-shadow(0 1px 0 rgba(90,40,20,.18))}\n.jt-rod{position:absolute;display:block;border-radius:99px;background:linear-gradient(180deg,#E9C08A,#C68E4E);box-shadow:0 1px 0 rgba(90,50,20,.35);pointer-events:none;will-change:transform;margin-top:-2px}\n.jt-seat{position:absolute;left:0;width:100%;overflow:hidden;pointer-events:none}\n.jt-pet{position:absolute;transform-origin:50% 100%}\n.jt-pet>img,.jt-pet>span{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:50% 100%;transition:opacity .12s}\n.jt-pet>span svg{width:100%;height:100%}\n.jt-pet .f1{opacity:0}.jt-pet.alt .f1{opacity:1}.jt-pet.alt .f0{opacity:0}\n.jt-fx{position:absolute;left:0;top:0;width:0;height:0;z-index:4;pointer-events:none}\n.jt-puff{position:absolute;pointer-events:none;will-change:transform,opacity;transform-origin:50% 80%}\n.jt-spk{position:absolute;width:16px;height:16px;pointer-events:none}\n.jt-spk.star{background:radial-gradient(circle,#FFF6C8 0 30%,transparent 32%),conic-gradient(from 0deg,#FFD34D 0 12.5%,transparent 0 25%,#FFD34D 0 37.5%,transparent 0 50%,#FFD34D 0 62.5%,transparent 0 75%,#FFD34D 0 87.5%,transparent 0);clip-path:polygon(50% 0,61% 38%,100% 50%,61% 62%,50% 100%,39% 62%,0 50%,39% 38%)}\n.jt-spk.heart{width:15px;height:14px;background:#FF7A93;clip-path:path('M7.5 13.5 1.2 7.1A3.9 3.9 0 0 1 7.5 2.4a3.9 3.9 0 0 1 6.3 4.7z')}\n.jt-map .jt-lab{transform:none;width:max-content;min-height:0;padding:9px 16px;border-radius:16px;z-index:3;place-items:center}\n\n.jt-map .jt-lab>span{font-size:var(--fs,14.5px);line-height:1.25;text-align:center;white-space:nowrap}\n\n.jt-map .jt-lab:active{transform:scale(.97)}\n.jt-map .jr-n{z-index:3}\n.jr-n.arrive{animation:jt-arr .9s cubic-bezier(.3,1.6,.5,1)}\n@keyframes jt-arr{30%{transform:translate(-50%,-50%) scale(1.25)}}\n.jt-last{position:absolute;z-index:3;transform:translate(-50%,-100%);padding:0;border:0;background:none;display:flex;flex-direction:column-reverse;align-items:flex-start;cursor:pointer}\n.jt-last svg{width:30px;height:48px;filter:drop-shadow(0 2px 2px rgba(90,50,20,.25))}\n.jt-last span{margin-bottom:2px;padding:3px 8px;border-radius:10px;background:#fff;color:#C2492E;font:900 12px/1.1 var(--font-ui);box-shadow:0 3px 8px -4px rgba(90,50,20,.5);white-space:nowrap}\n.jt-last.done span{background:#E8644A;color:#fff}\n.jt-last.nudge{animation:jt-nudge .5s}\n@keyframes jt-nudge{25%{transform:translate(-8px,-100%) rotate(-8deg)}75%{transform:translate(-8px,-100%) rotate(8deg)}}\n.jt-fin{position:fixed;inset:0;z-index:50;display:grid;place-items:center;background:rgba(40,30,20,.35);animation:jt-fade .3s both}\n@keyframes jt-fade{from{opacity:0}}\n.jt-fin-c{width:min(86vw,340px);padding:26px 22px 22px;border-radius:28px;background:#fff;text-align:center;box-shadow:0 30px 60px -20px rgba(60,30,10,.5);animation:jt-pop .5s cubic-bezier(.3,1.5,.5,1) both}\n@keyframes jt-pop{from{transform:scale(.6);opacity:0}}\n.jt-fin-t{margin:0;font:900 28px/1.1 var(--font-ui);color:#E8644A}\n.jt-fin-s{margin:10px 0 18px;font:800 17px/1.35 var(--font-ui);color:#2E3641}\n@media (prefers-reduced-motion:reduce){.jt-pet,.jt-in{animation:none!important}}\n.view.jr-view{background:#fff}      /* 229단계: 한글 기차 화면 = 흰 바탕 */\n.view.jr-view .jr-bg{margin:0 -18px;border-radius:0;background:none;overflow:visible}\n.view.jr-view .jr .h-title{margin-bottom:0}\n\n/* 189단계: 탑승 그림 두 칸(0·1)이 한 장 — 왼쪽 반 · 오른쪽 반 */\n.jt-pet>i{position:absolute;inset:0;background-repeat:no-repeat;background-size:200% 100%;background-position:0 0;transition:opacity .12s}.jt-pet>i.f1{background-position:100% 0}\n\n/* 226단계: 번호 버튼을 키우고, 마지막 역은 기찻길 끝을 덮는 큰 별 */\n.jt-map .jr-n{font-size:calc(var(--dot,74px) * .45)}\n.jr-n.star{border:0;border-radius:0;background:none;box-shadow:none;overflow:visible;filter:drop-shadow(0 10px 10px rgba(120,70,10,.32))}\n.jr-n.star .jr-star{position:absolute;inset:0;width:100%;height:100%;overflow:visible}\n.jr-n.star:active{transform:translate(-50%,-50%) scale(.93);box-shadow:none}\n.jr-n.star.next::after{inset:-8%;border:0;border-radius:0;background:rgba(255,201,58,.5);clip-path:polygon(50% 8%,65% 32%,93% 39%,75% 61%,76% 89%,50% 79%,24% 89%,25% 61%,7% 39%,35% 32%)}\n.jr-n.star .jr-ok{right:8%;top:14%}\n.jr-n.star.done .jr-star{animation:jr-twinkle 2.6s ease-in-out infinite}\n@keyframes jr-twinkle{0%,100%{transform:rotate(0) scale(1)}50%{transform:rotate(-6deg) scale(1.05)}}\n.jr-n.star{animation:jr-starbob 3.2s ease-in-out infinite}\n.jr-n.star.next{animation:jr-bob 1.8s ease-in-out infinite}\n@keyframes jr-starbob{0%,100%{margin-top:0}50%{margin-top:-3px}}\n@media (prefers-reduced-motion:reduce){.jr-n.star,.jr-n.star .jr-star{animation:none!important}}\n\n.jr{padding:2px 0 0}\n.jr-bg{margin:6px 0 24px;border-radius:26px;overflow:hidden;background:linear-gradient(180deg,#FBF7EF 0,#F8F1E3 55%,#F5ECDB 100%)}\n.jr-map{position:relative;max-width:460px;margin:0 auto}\n.jr-track{position:absolute;pointer-events:none;opacity:.9;-webkit-user-select:none;user-select:none}\n.jr-tk{position:absolute;display:block;pointer-events:none;opacity:.9;background:url(journey/track_full.webp) 0 0 no-repeat}\n.jr-tk.m{background-image:url(journey/track_mid.webp);background-repeat:round no-repeat}\n.jr-map>.jr-p{position:absolute;display:block;pointer-events:none;-webkit-user-select:none;user-select:none}\n.jr-n{position:absolute;padding:0;border:0;border-radius:50%;display:grid;place-items:center;transform:translate(-50%,-50%);cursor:pointer;z-index:2;\n  background:radial-gradient(circle at 34% 28%,var(--c1),var(--c2) 80%);color:#fff;font:800 39px/1 var(--font-ui);text-shadow:0 2px 2px rgba(80,40,20,.25);\n  box-shadow:0 12px 20px -10px rgba(80,50,20,.6),inset 0 -6px 0 rgba(60,30,10,.12),inset 0 5px 3px rgba(255,255,255,.35);\n  -webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:transform .14s cubic-bezier(.3,.7,.3,1)}\n.jr-n:active{transform:translate(-50%,-50%) scale(.94)}\n.jr-t{position:absolute;transform:translateY(-50%);min-height:56px;padding:11px 12px;border:0;border-radius:18px;display:grid;place-items:center;text-align:center;cursor:pointer;color:var(--ink);\n  background:rgba(255,253,248,.95);box-shadow:0 10px 22px -16px rgba(92,62,24,.55),0 1px 0 rgba(222,200,160,.55);\n  -webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:transform .14s cubic-bezier(.3,.7,.3,1)}\n.jr-t:active{transform:translateY(-50%) scale(.97)}\n.jr-t>span{display:block;font:750 var(--fs,17px)/1.34 var(--font-ui);letter-spacing:-.008em;color:#2E3641;text-wrap:balance;word-break:keep-all}\n.jr-t [lang=\"ko\"]{font-family:var(--font-ko);font-weight:800;letter-spacing:0}\n.jr-t:focus-visible,.jr-n:focus-visible{outline:3px solid rgba(22,179,138,.5);outline-offset:3px}\n/* 108단계: 번호·제목을 눌러 보고 싶은 버튼으로 — 밑에 진한 턱이 있는 입체 버튼, 누르면 쑥 들어감 */\n.jr-bg{margin:4px 0 8px}\n.jr-n{border:3px solid #fff;background:linear-gradient(180deg,var(--c1) 0%,var(--c2) 100%);font-size:calc(var(--dot,95px) * .44);\n  box-shadow:0 calc(var(--dot,95px) * .07) 0 var(--c3),0 calc(var(--dot,95px) * .16) 18px -6px rgba(80,50,20,.5),inset 0 3px 0 rgba(255,255,255,.38);\n  transform:translate(-50%,-50%);transition:transform .1s,box-shadow .1s}\n.jr-n:active{transform:translate(-50%,calc(-50% + var(--dot,95px) * .06));box-shadow:0 1px 0 var(--c3),0 4px 8px -4px rgba(80,50,20,.5),inset 0 3px 0 rgba(255,255,255,.38)}\n.jr-n.next::after{content:\"\";position:absolute;inset:-9px;border-radius:50%;border:3px solid var(--c1);animation:jr-ping 1.8s ease-out infinite;pointer-events:none}\n@keyframes jr-ping{0%{opacity:.9;transform:scale(.9)}100%{opacity:0;transform:scale(1.35)}}\n.jr-n.next{animation:jr-bob 1.8s ease-in-out infinite}\n@keyframes jr-bob{0%,100%{margin-top:0}50%{margin-top:-4px}}\n.jr-ok{position:absolute;right:-6px;top:-6px;display:grid;place-items:center;width:calc(var(--dot,95px) * .36);height:calc(var(--dot,95px) * .36);min-width:20px;min-height:20px;border-radius:50%;background:#16B38A;box-shadow:0 0 0 2.5px #fff}\n.jr-ok svg{width:64%;height:64%;fill:none;stroke:#fff;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}\n.jr-t{padding:8px 12px;border:2px solid #EADBC2;border-bottom-width:5px;border-radius:18px;background:#FFFDF8;box-shadow:0 10px 18px -14px rgba(92,62,24,.6);transition:transform .1s,border-bottom-width .1s}\n.jr-t:active{transform:translateY(calc(-50% + 3px));border-bottom-width:2px}\n.jr-t>span{font-size:var(--fs,17px)}\n.jr-t{width:max-content;padding:8px 14px}\n\n/* 103단계: 목록의 +10 코인 표시 */\n.sc-tag{display:inline-flex;align-items:center;gap:3px;height:22px;padding:0 8px 0 4px;border-radius:999px;background:#FFF4D6;color:#A86A00;font:800 12.5px/1 var(--font-ui);white-space:nowrap}\n.sc-tag svg{width:16px;height:16px;flex:none}\n.sc-tag .sc-ok{width:12px;height:12px;color:#1E9E6A;margin-left:1px}\n.sc-tag.got{background:#EEF2F0;color:#6B7780}\n.sc-tag.got>svg:first-child{filter:grayscale(.6);opacity:.75}\n.pr-coin{display:inline-flex;align-items:center;gap:6px;margin:2px 0 0;padding:6px 12px 6px 8px;border-radius:999px;background:#FFF4D6;color:#A86A00;font:800 14px/1 var(--font-ui)}\n.pr-coin svg{width:20px;height:20px}\n\n/* 104단계: Introduction to Hangul — 밀어서 넘기기 */\n.ip-pg{display:flex;flex-direction:column;align-items:center;gap:12px;touch-action:pan-x pinch-zoom;will-change:transform}\n.ip-pg>*{width:100%}\n.ip-stage{cursor:pointer}\n.ip-ctrl{display:flex;justify-content:center;margin-top:2px}\n.ip-ctrl .pr-hint{position:relative;left:auto;bottom:auto;transform:none}\n.ip-ctrl .pr-hint.shake{animation:fb-shake .4s}\n.ip-ctrl .pr-hint.wait{background:rgba(24,32,42,.5)}\n.ip-ctrl .pr-hint.wait svg{animation:none}\n.ip.pr.sw>*{width:min(100%,560px)}\n/* ═════════ 228단계: 테두리 줄이기 — 눌러야 할 과제처럼 보이지 않게, 눈이 편하게 ═════════\n   · 카드·버튼의 회색 테두리와 아래 두꺼운 선(3D 받침)을 없애고, 아주 옅은 바탕색으로만 구분\n   · 누를 수 있는 것은 누르는 순간 살짝 작아지고(눌림) 손을 떼면 톡 튀어 오름 → 테두리 없이도 '눌리는 것'으로 느껴짐\n   · 주요 단추(민트 cta)와 코인 버튼은 그대로 (한 화면에 하나뿐인 다음 행동) */\n:root{--soft:#F4F6F7;--soft-2:#ECF0F2}\n@keyframes flat-tap{0%{transform:scale(.95)}60%{transform:scale(1.03)}100%{transform:none}}\n/* 카드 */\n.tile-card,.gcard,.sw2-card{border:0!important;border-bottom-width:0!important;background:var(--soft);box-shadow:none}\n.tile-card:active,.gcard:active{transform:scale(.97);border-bottom-width:0!important}\n.tile-card.sh-care:active{transform:none}\n.tile-card.tap,.gcard.tap,.ghost.tap,.icon-btn.tap,.it.tap,.be-t.tap{animation:flat-tap .32s ease-out}\n.sh-item:active{border-bottom-width:0}\n/* 머리줄·작은 단추: 테두리 없이 아이콘만 */\n.icon-btn{border:0!important;background:transparent;box-shadow:none}\n.icon-btn:active{transform:scale(.9);background:var(--soft)}\n.me-chip{border:0!important;background:var(--soft)}\n/* 보조 단추(ghost): 글씨만, 누르면 톡 */\n.ghost{border:0!important;background:var(--soft);color:var(--ink-2)}\n.ghost:active{transform:scale(.95)}\n/* 방 아래 돌봄 줄: 테두리 안의 테두리 없이 아이콘만 */\n.it{border:0!important;background:transparent}\n.pr-room .pr-bar .it:active,.it:active{transform:scale(.9)}\n.pr-room .pr-bar{gap:2px;padding:4px 6px;background:rgba(255,255,255,.96);box-shadow:0 2px 8px -3px rgba(40,30,20,.4)}      /* 228단계: 위 게이지 칸과 같은 흰색 (바닥 위에서도 또렷하게) */\n/* 음절 상자(한국어·일본어·중국어): 회색 선 대신 옅은 바탕 */\n.be-t{border:0!important;background:#EEF3F1;box-shadow:none}\n.be-t.on,.be-tiles.all .be-t{background:#DDF5EC}\n/* 단어 넘기기 · 말하기 카드 */\n.sw2-card{background:transparent;padding-top:4px}\n.sw-play{border:0!important;background:var(--soft)}\n/* 허브 카드 오른쪽 초록 화살표 → 연한 화살표 */\n.go{background:none!important;box-shadow:none!important;color:#B4BEC5!important}\n.hub-card .go svg{stroke:currentColor}\n/* 퀘스트 · 명예의 전당: 그림자·테두리 대신 옅은 바탕 */\n.qs-it,.qs-lang{box-shadow:none;background:#FFFDF7}\n.rk-row{border-color:transparent!important;box-shadow:none;background:var(--soft)}\n.rk-row.me{box-shadow:none;background:#E8F8F2}\n.rk-row.t1{background:linear-gradient(90deg,#FFF1B8,#FFFBEA)}.rk-row.t2{background:linear-gradient(90deg,#EEF2F6,#F8FAFC)}.rk-row.t3{background:linear-gradient(90deg,#FBE3CE,#FFF8F2)}\n/* 상점 카드 안의 수량·꼬리표: 테두리 없이 */\n.sh-item .earn{border:0}\n/* 단원 범위 고르기 */\n.rv-unit{border:0!important;background:var(--soft)}\n/* 명예의 전당: 카드 그림자·테두리 없이 */\n.rk-me,.rk-hall{box-shadow:none}\n.rk-mepaw{box-shadow:none;background:rgba(255,255,255,.75)}\n.rk-join{border:0!important;background:var(--soft)}\n.rk-hint{border:0;background:rgba(255,255,255,.6)}\n.rk-visit,.rk-yes,.rk-myrank{box-shadow:none}\n/* 그림 게임 글자 조각: 테두리 대신 그림자 하나 (끌 수 있는 조각) */\n.sy-tile{border:0!important;box-shadow:0 3px 9px -3px rgba(40,50,60,.32)}\n.sy-slot{border-width:2px}\n\n.card.unit,.card.act,.card{border:0!important;border-bottom-width:0!important;background:#F4F6F7;box-shadow:none}\n.card.unit .go-ic,.card.act .go-ic{background:none!important;box-shadow:none!important;color:#B4BEC5!important}\n.card:active{transform:scale(.97)}\n\n/* 239단계: Test Yourself 아이콘 — 뒤집히는 카드 */\n.ty-demo{position:relative;display:block;width:22px;height:30px;perspective:110px}.ty-cd{position:absolute;inset:0;transform-style:preserve-3d;animation:ty-cd 3.4s ease-in-out infinite}.ty-cd>i{position:absolute;inset:0;display:grid;place-items:center;border-radius:5px;background:#fff;box-shadow:0 0 0 2px currentColor;-webkit-backface-visibility:hidden;backface-visibility:hidden}.ty-cd>i.b{transform:rotateY(180deg)}.ty-cd svg{width:17px;height:17px}@keyframes ty-cd{0%,32%{transform:rotateY(0)}48%,82%{transform:rotateY(180deg)}98%,100%{transform:rotateY(360deg)}}@media (prefers-reduced-motion:reduce){.ty-cd{animation:none}}\n";
function bootHangul(HROOT, HOSTEL, HUB) {
  'use strict';

  /* ───────── 한글 조합과 분해 (유니코드 음절 = 0xAC00 + (초성×21 + 중성)×28 + 종성) ───────── */
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'.split('');
  const JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'.split('');
  const JONG = [''].concat('ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'.split(''));
  function compose(parts) {
    const [c, v, t] = parts;
    if (!v) return c;
    const ci = CHO.indexOf(c), vi = JUNG.indexOf(v), ti = t ? JONG.indexOf(t) : 0;
    if (ci < 0 || vi < 0 || ti < 0) return parts.join('');
    return String.fromCharCode(0xAC00 + (ci * 21 + vi) * 28 + ti);
  }
  function decompose(ch) {
    const code = ch.charCodeAt(0) - 0xAC00;
    if (code < 0 || code > 11171) return null;
    const t = code % 28, v = ((code - t) / 28) % 21, c = Math.floor(code / 588);
    return { cho: CHO[c], jung: JUNG[v], jong: JONG[t] };
  }
  /* 소리: 호스트의 Sound 엔진을 그대로 씀 (배경음악·효과음·음량 설정 공통) */
  const Sound = HUB.sound;

  /* ───────── 음성: 한국어(ko-KR)와 영어(en-US). 재생 중에는 배경음악을 낮춤 ─────────
     새 음성은 이전 음성을 끊고 시작하며, 실패해도 Promise는 반드시 끝난다. */
  const Speech = (() => {
    const synth = ('speechSynthesis' in window) ? window.speechSynthesis : null;
    const Utter = window.SpeechSynthesisUtterance;
    const voices = { ko: null, en: null };
    let token = 0, cut = null, kick = false;
    const NOVELTY = /(novelty|whisper|bad news|bells|boing|bubbles|cellos|zarvox|trinoids|albert|fred|jester|organ|superstar|wobble|good news|hysterical|deranged)/;
    function rank(v, want) {
      const lang = String(v.lang || '').replace('_', '-').toLowerCase(), nm = String(v.name || '').toLowerCase();
      let s;
      if (want === 'ko') { if (!lang.startsWith('ko')) return -1; s = lang === 'ko-kr' ? 100 : 60; if (nm.includes('google')) s += 20; if (/yuna|sora|heami|sunhi|injoon|seoyeon|jimin/.test(nm)) s += 12; }
      else { if (!lang.startsWith('en')) return -1; s = lang === 'en-us' ? 100 : 40; if (nm.includes('google us english')) s += 30; if (/samantha|aria|jenny|ava|allison|zira|alex|guy|michelle/.test(nm)) s += 12; }
      if (/natural|neural|online|premium|enhanced/.test(nm)) s += 25;
      if (v.localService) s += 3;
      if (NOVELTY.test(nm)) s -= 80;
      return s;
    }
    function pickVoices() {
      if (!synth) return;
      const list = synth.getVoices() || [];
      for (const want of ['ko', 'en']) { let best = null, bs = -1; for (const v of list) { const s = rank(v, want); if (s > bs) { bs = s; best = v; } } voices[want] = bs >= 0 ? best : null; }
    }
    if (synth) { pickVoices(); if (typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', pickVoices); else synth.onvoiceschanged = pickVoices; }
    function unlock() { if (!synth || !Utter) return; try { pickVoices(); const u = new Utter(' '); u.volume = 0; u.lang = 'ko-KR'; synth.speak(u); } catch (e) { /* 무시 */ } }
    function say(text, lang, key, onstart) { return HUB.audio.say({ text, lang: lang === 'en' ? 'en' : 'ko', key, onstart }); }      // 전역 발음 대기열 (앞 소리를 끊지 않음) · 129단계: 실제로 소리가 난 때를 알려 줌
    function stop() { HUB.audio.voiceReset(); }
    function revive() {        // 터치할 때: 음성이 막혀 있으면 풀어 줌 (아이폰)
      if (!synth || !Utter) return;
      try { if (synth.paused) synth.resume(); } catch (e) { /* 무시 */ }
      if (!kick) return;
      kick = false;
      if (cut) { try { synth.cancel(); } catch (e) { /* 무시 */ } cut(false); }
      unlock();
    }
    function status() {        // none | loading | nokorean | ok
      if (!synth || !Utter) return 'none';
      const list = synth.getVoices() || [];
      if (!list.length) return 'loading';
      pickVoices();
      return voices.ko ? 'ok' : 'nokorean';
    }
    return { say, stop, unlock, revive, status, refresh: pickVoices, get blocked() { return HUB.audio.voiceBlocked(); } };
  })();

  /* ───────── 도우미 ───────── */
  const $ = (id) => HROOT.getElementById(id);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const store = HUB.kv;      // saved in the shared user record (account or guest demo)
  const centerOf = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  function h(tag, cls, html) { const el = document.createElement(tag); if (cls) el.className = cls; if (html != null) el.innerHTML = html; return el; }
  const ICON = {
    hint: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/></svg>',
    pause: '<svg class="main" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4" height="15" rx="1.3"/><rect x="14" y="4.5" width="4" height="15" rx="1.3"/></svg><svg class="alt" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.5 5.1v13.8a1 1 0 0 0 1.52.86l10.9-6.9a1 1 0 0 0 0-1.72L9.02 4.24A1 1 0 0 0 7.5 5.1z"/></svg>',
    restart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.4"/><path d="M3.5 3.6v4.8h4.8"/></svg>',
    speaker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6.5 9H3v6h3.5L11 19z" fill="currentColor"/><path d="M15.5 8.8a4.6 4.6 0 0 1 0 6.4"/><path d="M18.6 5.8a8.8 8.8 0 0 1 0 12.4"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    go: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/></svg>',
  };
  function iconBtn(svg, label) { const b = h('button', 'icon-btn', svg); b.type = 'button'; b.setAttribute('aria-label', label); b.title = label; return b; }

  /* 화면마다 타이머·이벤트·진행 중인 흐름을 한꺼번에 정리하기 위한 수명 관리 */
  function Life() {
    const timers = new Set(), offs = [];
    let alive = true;
    const hang = () => new Promise(() => {});
    return {
      get alive() { return alive; },
      wait(ms) { return new Promise((r) => { const id = setTimeout(() => { timers.delete(id); r(); }, ms); timers.add(id); }); },
      later(fn, ms) { const id = setTimeout(() => { timers.delete(id); if (alive) fn(); }, ms); timers.add(id); return id; },
      every(fn, ms) { const id = setInterval(() => { if (alive) fn(); }, ms); timers.add(id); return id; },
      clear(id) { clearTimeout(id); clearInterval(id); timers.delete(id); },
      on(target, ev, fn, opts) { target.addEventListener(ev, fn, opts); offs.push(() => target.removeEventListener(ev, fn, opts)); },
      guard(p) { return p.then((v) => (alive ? v : hang())); },
      say(text, lang) { return this.guard(Speech.say(text, lang)); },
      end() { alive = false; timers.forEach((id) => { clearTimeout(id); clearInterval(id); }); timers.clear(); offs.splice(0).forEach((f) => f()); },
    };
  }

  function confetti(anchorEl) {
    const box = anchorEl.getBoundingClientRect(), fx = $('fx');
    const colors = ['#2FC09A', '#7FDCC2', '#FFC94D', '#F7A8B8', '#8EC5FF'];
    for (let i = 0; i < 18; i++) {
      const el = h('i', 'bit');
      const sz = 5 + Math.random() * 5;
      el.style.width = sz + 'px'; el.style.height = (Math.random() < 0.5 ? sz : sz * 0.5) + 'px';
      el.style.background = colors[i % colors.length];
      if (Math.random() < 0.5) el.style.borderRadius = '50%';
      const x0 = box.left + box.width * (0.2 + Math.random() * 0.6), y0 = box.top + box.height * 0.3;
      const dx = (Math.random() * 2 - 1) * 120, up = 60 + Math.random() * 80, fall = 40 + Math.random() * 60;
      fx.appendChild(el);
      const a = el.animate([
        { transform: `translate(${x0}px,${y0}px) rotate(0deg) scale(.6)`, opacity: 0 },
        { transform: `translate(${x0 + dx * 0.6}px,${y0 - up}px) rotate(${Math.random() * 360}deg) scale(1)`, opacity: 1, offset: 0.4 },
        { transform: `translate(${x0 + dx}px,${y0 - up + fall}px) rotate(${Math.random() * 720}deg) scale(.8)`, opacity: 0 },
      ], { duration: 1000 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.4,1)' });
      a.onfinish = () => el.remove();
    }
  }

  /* ───────── Units: letters and practice words (no final consonants). Edit here to change content. ───────── */
  const UNITS = [
    {"id": "vowels", "build": [["아", "ㅇㅏㅓㅗ"], ["오", "ㅇㅗㅜㅓ"], ["어", "ㅇㅓㅏㅗ"], ["우", "ㅇㅜㅗㅡ"], ["으", "ㅇㅡㅜㅣ"], ["이", "ㅇㅣㅡㅏ"], ["야", "ㅇㅑㅏㅕㅛ"], ["여", "ㅇㅕㅓㅑㅠ"], ["요", "ㅇㅛㅗㅠㅕ"], ["유", "ㅇㅠㅜㅛㅑ"]], "n": 1, "title": "Basic Vowels", "desc": "Start with vowel sounds.", "kind": "grid", "silentO": true, "letters": ["ㅏ", "ㅑ", "ㅓ", "ㅕ", "ㅗ", "ㅛ", "ㅜ", "ㅠ", "ㅡ", "ㅣ"], "words": [{"ko": "아이", "en": "child", "art": "1f9d2"}, {"ko": "오이", "en": "cucumber", "art": "1f952"}, {"ko": "우유", "en": "milk", "art": "1f95b"}, {"ko": "여우", "en": "fox", "art": "1f98a"}, {"ko": "요요", "en": "yo-yo", "art": "1fa80"}, {"ko": "이", "en": "tooth", "art": "1f9b7"}, {"ko": "오", "en": "five", "art": "35-20e3"}]},
    {"id": "consonants", "build": [["가", "ㄱㅏㄴㅓㅗ"], ["고", "ㄱㅗㅜㅁㅏ"], ["나", "ㄴㅏㄷㅓㅣ"], ["누", "ㄴㅜㅗㄹㅡ"], ["두", "ㄷㅜㄴㅗㅠ"], ["라", "ㄹㅏㄴㅑㅓ"], ["머", "ㅁㅓㅂㅏㅗㄴ"], ["비", "ㅂㅣㅁㅡㅏㄷ"], ["지", "ㅈㅣㅅㅡㅓ"], ["하", "ㅎㅏㅇㅓㅗㅅ"]], "n": 2, "title": "Basic Consonants", "desc": "Learn consonant sounds.", "kind": "grid", "silentO": true, "letters": ["ㄱ", "ㄴ", "ㄷ", "ㄹ", "ㅁ", "ㅂ", "ㅅ", "ㅇ", "ㅈ", "ㅎ"], "words": [{"ko": "나무", "en": "tree", "art": "1f333"}, {"ko": "바다", "en": "sea", "art": "1f30a"}, {"ko": "모자", "en": "hat", "art": "1f452"}, {"ko": "바지", "en": "pants", "art": "1f456"}, {"ko": "고기", "en": "meat", "art": "1f356"}, {"ko": "사자", "en": "lion", "art": "1f981"}, {"ko": "하마", "en": "hippo", "art": "1f99b"}, {"ko": "나비", "en": "butterfly", "art": "1f98b"}, {"ko": "자두", "en": "plum", "art": "plum"}, {"ko": "바나나", "en": "banana", "art": "1f34c"}, {"ko": "라디오", "en": "radio", "art": "1f4fb"}]},
    {"id": "aspirated", "build": [["카", "ㅋㅏㄱㄲㅓ"], ["까", "ㄲㅏㄱㅋㅗ"], ["토", "ㅌㅗㄷㄸㅜ"], ["따", "ㄸㅏㄷㅌㅓ"], ["포", "ㅍㅗㅂㅃㅜ"], ["빠", "ㅃㅏㅂㅍㅓ"], ["치", "ㅊㅣㅈㅉㅡ"], ["짜", "ㅉㅏㅈㅊㅓ"], ["싸", "ㅆㅏㅅㅈㅓ"], ["끼", "ㄲㅣㄱㅋㅡ"]], "n": 3, "title": "Aspirated & Double Consonants", "desc": "Listen and compare the sounds.", "kind": "compare", "rows": [["ㄱ", "ㅋ", "ㄲ"], ["ㄷ", "ㅌ", "ㄸ"], ["ㅂ", "ㅍ", "ㅃ"], ["ㅈ", "ㅊ", "ㅉ"], ["ㅅ", null, "ㅆ"]], "words": [{"ko": "코", "en": "nose", "art": "1f443"}, {"ko": "기차", "en": "train", "art": "1f686"}, {"ko": "포도", "en": "grapes", "art": "1f347"}, {"ko": "치즈", "en": "cheese", "art": "1f9c0"}, {"ko": "커피", "en": "coffee", "art": "2615"}, {"ko": "토마토", "en": "tomato", "art": "1f345"}, {"ko": "피자", "en": "pizza", "art": "1f355"}, {"ko": "아빠", "en": "dad", "art": "1f468"}, {"ko": "토끼", "en": "rabbit", "art": "1f407"}, {"ko": "코끼리", "en": "elephant", "art": "1f418"}, {"ko": "비싸다", "en": "expensive", "art": "1f4b0"}, {"ko": "짜다", "en": "salty", "art": "1f9c2"}]},
    {"id": "compound", "n": 4, "title": "Compound Vowels", "desc": "Learn vowel combinations.", "kind": "join", "joins": [["ㅏ", "ㅣ", "ㅐ"], ["ㅓ", "ㅣ", "ㅔ"], ["ㅑ", "ㅣ", "ㅒ"], ["ㅕ", "ㅣ", "ㅖ"], ["ㅗ", "ㅏ", "ㅘ"], ["ㅗ", "ㅐ", "ㅙ"], ["ㅗ", "ㅣ", "ㅚ"], ["ㅜ", "ㅓ", "ㅝ"], ["ㅜ", "ㅔ", "ㅞ"], ["ㅜ", "ㅣ", "ㅟ"], ["ㅡ", "ㅣ", "ㅢ"]], "words": [{"ko": "개", "en": "dog", "art": "1f415"}, {"ko": "게", "en": "crab", "art": "1f980"}, {"ko": "새", "en": "bird", "art": "1f426"}, {"ko": "사과", "en": "apple", "art": "1f34e"}, {"ko": "과자", "en": "snack", "art": "1f36a"}, {"ko": "돼지", "en": "pig", "art": "1f416"}, {"ko": "회사", "en": "company", "art": "1f3e2"}, {"ko": "샤워", "en": "shower", "art": "1f6bf"}, {"ko": "가위", "en": "scissors", "art": "2702"}, {"ko": "귀", "en": "ear", "art": "1f442"}, {"ko": "의자", "en": "chair", "art": "1fa91"}, {"ko": "시계", "en": "clock", "art": "23f0"}]},
    {"id": "finals", "build": [["북", "ㅂㅜㄱㅇㅗ"], ["산", "ㅅㅏㄴㅁㅓ"], ["캣", "ㅋㅐㅅㄱㅔ"], ["발", "ㅂㅏㄹㄴㅓ"], ["밤", "ㅂㅏㅁㄴㅇ"], ["팝", "ㅍㅏㅂㅁㅓ"], ["방", "ㅂㅏㅇㄴㅗ"], ["손", "ㅅㅗㄴㅇㅜ"], ["집", "ㅈㅣㅂㄱㅡ"], ["공", "ㄱㅗㅇㄴㅜ"]], "n": 5, "title": "Final Consonants", "desc": "A batchim is a consonant at the bottom of a Korean syllable.", "kind": "final", "finals": [{"l": "ㄱ", "end": "k", "en": "book", "hi": "k", "ko": "북", "koHi": 0, "stop": true, "base": "부", "res": "북", "note": "Like the k in ‘book,’ but stop without a puff of air."}, {"l": "ㄴ", "end": "n", "en": "sun", "hi": "n", "ko": "선", "koHi": 0, "base": "사", "res": "산", "note": "Like the n in ‘sun.’"}, {"l": "ㄷ", "end": "t", "en": "cat", "hi": "t", "ko": "캣", "koHi": 0, "stop": true, "base": "캐", "drag": "ㅅ", "res": "캣", "group": ["ㄷ", "ㅌ", "ㅅ", "ㅆ", "ㅈ", "ㅊ", "ㅎ"], "note": "Stop at the t sound. No puff of air."}, {"l": "ㄹ", "end": "l", "en": "bell", "hi": "ll", "ko": "벨", "koHi": 0, "base": "바", "res": "발", "note": "Like the l in ‘bell.’"}, {"l": "ㅁ", "end": "m", "en": "ham", "hi": "m", "ko": "햄", "koHi": 0, "base": "바", "res": "밤", "note": "Like the m in ‘ham.’"}, {"l": "ㅂ", "end": "p", "en": "K-pop", "hi": "p", "ko": "케이팝", "koHi": 2, "stop": true, "lips": true, "base": "파", "res": "팝", "note": "Like the final p in ‘K-pop.’ Close your lips and stop."}, {"l": "ㅇ", "end": "ng", "en": "song", "hi": "ng", "ko": "송", "koHi": 0, "base": "바", "res": "방", "note": "Like the ng in ‘song.’ No extra g sound."}], "words": [{"ko": "약", "en": "medicine", "art": "1f48a"}, {"ko": "수박", "en": "watermelon", "art": "1f349"}, {"ko": "손", "en": "hand", "art": "270b"}, {"ko": "라면", "en": "ramen", "art": "1f35c"}, {"ko": "옷", "en": "clothes", "art": "1f455"}, {"ko": "꽃", "en": "flower", "art": "1f338"}, {"ko": "달", "en": "moon", "art": "1f319"}, {"ko": "물", "en": "water", "art": "1f4a7"}, {"ko": "곰", "en": "bear", "art": "1f43b"}, {"ko": "사람", "en": "person", "art": "1f9d1"}, {"ko": "밥", "en": "rice, meal", "art": "1f35a"}, {"ko": "집", "en": "house", "art": "1f3e0"}, {"ko": "공", "en": "ball", "art": "26bd"}, {"ko": "가방", "en": "bag", "art": "1f45c"}]},
  ];
  /* Final consonants: the 7 final sounds and all 16 batchim letters (l), each with an example (ex) and how it sounds (pr) */
  const FIN_GROUPS = [{"g": "ㄱ", "en": "k"}, {"g": "ㄴ", "en": "n"}, {"g": "ㄷ", "en": "t"}, {"g": "ㄹ", "en": "l"}, {"g": "ㅁ", "en": "m"}, {"g": "ㅂ", "en": "p"}, {"g": "ㅇ", "en": "ng"}];
  const FIN16 = [
    {"l": "ㄱ", "g": "ㄱ", "ex": "국", "pr": "국", "en": "soup"},
    {"l": "ㄲ", "g": "ㄱ", "ex": "밖", "pr": "박", "en": "outside"},
    {"l": "ㅋ", "g": "ㄱ", "ex": "부엌", "pr": "부억", "en": "kitchen"},
    {"l": "ㄴ", "g": "ㄴ", "ex": "산", "pr": "산", "en": "mountain"},
    {"l": "ㄷ", "g": "ㄷ", "ex": "곧", "pr": "곧", "en": "soon"},
    {"l": "ㅌ", "g": "ㄷ", "ex": "밭", "pr": "받", "en": "field"},
    {"l": "ㅅ", "g": "ㄷ", "ex": "옷", "pr": "옫", "en": "clothes"},
    {"l": "ㅆ", "g": "ㄷ", "ex": "갔", "pr": "갇", "en": "", "practice": true},
    {"l": "ㅈ", "g": "ㄷ", "ex": "낮", "pr": "낟", "en": "daytime"},
    {"l": "ㅊ", "g": "ㄷ", "ex": "꽃", "pr": "꼳", "en": "flower"},
    {"l": "ㅎ", "g": "ㄷ", "ex": "히읗", "pr": "히읃", "en": "the name of the letter ㅎ", "special": true},
    {"l": "ㄹ", "g": "ㄹ", "ex": "달", "pr": "달", "en": "moon"},
    {"l": "ㅁ", "g": "ㅁ", "ex": "밤", "pr": "밤", "en": "night"},
    {"l": "ㅂ", "g": "ㅂ", "ex": "밥", "pr": "밥", "en": "rice, meal"},
    {"l": "ㅍ", "g": "ㅂ", "ex": "앞", "pr": "압", "en": "front"},
    {"l": "ㅇ", "g": "ㅇ", "ex": "강", "pr": "강", "en": "river"},
  ];
  /* Total Review: the teacher's class word list (한글 1-1 … 3-2) */
  const REVIEW = [{"id": "1-1", "words": [{"ko": "배우", "en": "actor", "art": "1f3ad"}, {"ko": "가이드", "en": "guide", "art": "1f6a9"}, {"ko": "아주", "en": "very", "art": "1f4af"}, {"ko": "모자", "en": "hat", "art": "1f9e2"}, {"ko": "드라마", "en": "TV drama", "art": "1f4fa"}, {"ko": "아래", "en": "below, under", "art": "below"}, {"ko": "비누", "en": "soap", "art": "1f9fc"}, {"ko": "누구", "en": "who", "art": "1f464"}, {"ko": "나라", "en": "country", "art": "1f30f"}, {"ko": "주스", "en": "juice", "art": "1f9c3"}]}, {"id": "1-2", "words": [{"ko": "우리", "en": "we, our", "art": "1f9d1-200d-1f91d-200d-1f9d1"}, {"ko": "가수", "en": "singer", "art": "1f9d1-200d-1f3a4"}, {"ko": "너무", "en": "too, so", "art": "203c"}, {"ko": "아이", "en": "child", "art": "1f9d2"}, {"ko": "노래", "en": "song", "art": "1f3b5"}, {"ko": "지우개", "en": "eraser", "art": "eraser"}, {"ko": "아니에요.", "en": "No, it isn’t.", "art": "274c"}, {"ko": "하나", "en": "one", "art": "31-20e3"}, {"ko": "그래.", "en": "Okay.", "art": "1f44c"}, {"ko": "네.", "en": "Yes.", "art": "1f646"}]}, {"id": "2-1", "words": [{"ko": "휴지", "en": "tissue", "art": "1f9fb"}, {"ko": "사라 씨", "en": "Ms. Sarah", "art": "1f64b-200d-2640-fe0f"}, {"ko": "아니요.", "en": "No.", "art": "1f645"}, {"ko": "찌개", "en": "stew", "art": "1f372"}, {"ko": "이야기", "en": "story", "art": "1f4ac"}, {"ko": "우유", "en": "milk", "art": "1f95b"}, {"ko": "시계", "en": "clock, watch", "art": "23f0"}, {"ko": "카메라", "en": "camera", "art": "1f4f7"}, {"ko": "의자", "en": "chair", "art": "1fa91"}, {"ko": "회사", "en": "company", "art": "1f3e2"}]}, {"id": "2-2", "words": [{"ko": "뭐 해요?", "en": "What are you doing?", "art": "1f914"}, {"ko": "왜요?", "en": "Why?", "art": "2753"}, {"ko": "차", "en": "car, tea", "art": "1f697"}, {"ko": "카페", "en": "café", "art": "2615"}, {"ko": "테이프", "en": "tape", "art": "1f4fc"}, {"ko": "의사", "en": "doctor", "art": "1fa7a"}, {"ko": "요리", "en": "cooking", "art": "1f373"}, {"ko": "가위", "en": "scissors", "art": "2702"}, {"ko": "뒤", "en": "back, behind", "art": "back"}, {"ko": "위", "en": "top, above", "art": "top"}]}, {"id": "3-1", "words": [{"ko": "경찰", "en": "police officer", "art": "1f46e"}, {"ko": "브라질", "en": "Brazil", "art": "1f1e7-1f1f7"}, {"ko": "필통", "en": "pencil case", "art": "pencilcase"}, {"ko": "간호사", "en": "nurse", "art": "1f469-200d-2695-fe0f"}, {"ko": "영화관", "en": "movie theater", "art": "1f3a6"}, {"ko": "은행", "en": "bank", "art": "1f3e6"}, {"ko": "셋", "en": "three", "art": "33-20e3"}, {"ko": "옷", "en": "clothes", "art": "1f455"}, {"ko": "아홉", "en": "nine", "art": "39-20e3"}, {"ko": "원", "en": "Korean currency", "art": "1fa99"}]}, {"id": "3-2", "words": [{"ko": "책", "en": "book", "art": "1f4d5"}, {"ko": "고향", "en": "hometown", "art": "1f3e1"}, {"ko": "집", "en": "house", "art": "1f3e0"}, {"ko": "우산", "en": "umbrella", "art": "2602"}, {"ko": "직업", "en": "job", "art": "1f4bc"}, {"ko": "왼쪽", "en": "left", "art": "2b05"}, {"ko": "오른쪽", "en": "right", "art": "27a1"}, {"ko": "몇", "en": "how many", "art": "1f522"}, {"ko": "물", "en": "water", "art": "1f4a7"}, {"ko": "밥", "en": "rice, meal", "art": "1f35a"}]}];
  (() => {
    const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', V1 = 'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ', C1 = 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅎ';
    const level = (ko) => { let L = 1; for (const ch of ko) { const c = ch.charCodeAt(0) - 0xAC00; if (c < 0 || c > 11171) continue;
      const i = Math.floor(c / 588), m = Math.floor((c % 588) / 28), f = c % 28;
      let l = CHO[i] === 'ㅇ' ? 1 : C1.includes(CHO[i]) ? 2 : 3; if (!V1.includes(JUNG[m])) l = Math.max(l, 4); if (f) l = 5; L = Math.max(L, l); } return L; };
    const ORDER = ['vowels', 'consonants', 'aspirated', 'compound', 'finals'];
    REVIEW.forEach((r) => r.words.forEach((w) => { const u = UNITS.find((x) => x.id === ORDER[level(w.ko) - 1]);
      if (u && !u.words.some((x) => x.ko === w.ko)) u.words.push(Object.assign({ from: r.id }, w)); }));
    window.__hgMerged = UNITS.map((u) => [u.id, u.words.length]);
  })();
  /* Word pictures: Twemoji (CC BY 4.0, github.com/jdecked/twemoji), plum drawn in the same style */
  const ART = {"1f9d2":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#FFAC33\" d=\"M17.119 5.604c-7.604 0-11.421 4.937-12.313 8.588-.653 2.673.337 5.794.639 9.208.267 3.03 2.033 5.574 3.843 6.089 2.603 3.284 5.37 3.143 10.017 3.143 9.073 0 12.472-6.782 12.472-14.579-.001-5.96-4.203-12.449-14.658-12.449z\"/><path fill=\"#FFDC5D\" d=\"M28.259 18.69c-.878-1.216-2.002-2.194-4.466-2.541.924.423 1.809 1.886 1.925 2.695.116.809.231 1.463-.5.655-2.931-3.239-6.122-1.964-9.284-3.942-2.209-1.382-2.882-2.911-2.882-2.911s-.269 2.04-3.619 4.12c-.971.603-2.129 1.945-2.772 3.927-.463 1.424-.411 2.307-.297 3.31C7.546 30.393 11.887 34 18 34c6.107 0 10.442-2.887 11.628-9.573.022-.288.045-.576.045-.869 0-2.501-.413-3.482-1.414-4.868z\"/><path fill=\"#C1694F\" d=\"M22.707 26.293c-.387-.387-.93-.192-1.404-.01-.474.183-1.553.717-3.303.717s-2.829-.534-3.303-.717c-.474-.183-1.017-.377-1.404.01a.999.999 0 0 0 0 1.414C13.425 27.84 15.229 29 18 29s4.575-1.16 4.707-1.293a.999.999 0 0 0 0-1.414zM19 25h-2a1 1 0 1 1 0-2h2a1 1 0 1 1 0 2z\"/><path fill=\"#662113\" d=\"M14 23a1 1 0 0 1-1-1v-1a1 1 0 0 1 2 0v1a1 1 0 0 1-1 1zm8 0a1 1 0 0 1-1-1v-1a1 1 0 1 1 2 0v1a1 1 0 0 1-1 1z\"/></svg>","1f952":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#5C913B\" d=\"M20.958 8.542c-2.811 4.371-6.701 7.706-8.542 9.125C7.938 21.122.488 25.179 1 30.15c.375 3.642 2.714 5.669 8.143 5.283 5.184-.368 11.058-4.834 15.763-10.48 5.197-6.236 8.195-10.559 9.355-14.551.974-3.355 1.468-7.515-1.219-9.027C30.71.063 25.83.965 20.958 8.542z\"/><circle cx=\"18.217\" cy=\"30.997\" r=\".639\" fill=\"#5C913B\"/><circle cx=\"21.417\" cy=\"27.975\" r=\".639\" fill=\"#5C913B\"/><circle cx=\"20.987\" cy=\"28.668\" r=\".639\" fill=\"#5C913B\"/><circle cx=\"23.958\" cy=\"25.404\" r=\".639\" fill=\"#5C913B\"/><circle cx=\"30.021\" cy=\"17.935\" r=\".639\" fill=\"#5C913B\"/><circle cx=\"33.708\" cy=\"10.81\" r=\".639\" fill=\"#5C913B\"/><circle cx=\"34.427\" cy=\"4.06\" r=\".639\" fill=\"#5C913B\"/><path fill=\"#77B255\" d=\"M6.924 34.192c5.312-.377 11.331-4.953 16.152-10.739 5.325-6.39 8.397-10.819 9.585-14.911.687-2.365 1.141-5.12.46-7.114-.028-.017-.051-.038-.08-.054C30.709.062 25.83.964 20.958 8.541c-2.811 4.372-6.701 7.706-8.542 9.125C7.938 21.122.488 25.179 1 30.15c.161 1.561.686 2.822 1.656 3.727 1.146.323 2.556.437 4.268.315z\"/><path fill=\"#5C913B\" d=\"M16.497 25.752c-.441.097-.862-.029-1.258-.378-.396-.348-.575-.752-.535-1.2.004-.042.012-.13-.073-.168a.13.13 0 0 0-.147.034c-.469.533-.363 1.395.235 1.922.298.263.663.393 1.012.393.354 0 .69-.134.927-.402a.13.13 0 0 0 .016-.149c-.049-.079-.135-.061-.177-.052zm8.904-8.142c-.449-.019-.826-.251-1.119-.69-.293-.44-.361-.877-.205-1.298.015-.04.046-.122-.028-.181a.133.133 0 0 0-.15-.004 1.21 1.21 0 0 0-.524.865c-.048.359.043.733.255 1.053.294.441.764.687 1.219.687.23 0 .458-.062.657-.195a.134.134 0 0 0 .053-.141c-.028-.09-.116-.094-.158-.096zm-5.552.98h.002c.23 0 .438-.091.581-.253a.13.13 0 0 0 .017-.149c-.027-.047-.104-.066-.159-.056-.237.054-.474-.017-.693-.21-.221-.193-.32-.417-.297-.662.005-.054-.024-.129-.074-.15a.128.128 0 0 0-.146.034c-.294.334-.23.874.143 1.202.177.156.4.243.626.244zm8.934-7.262c-.221-.193-.32-.417-.297-.662.005-.054-.024-.129-.074-.15a.128.128 0 0 0-.146.034c-.294.334-.23.874.143 1.202a.96.96 0 0 0 .627.245h.002c.23 0 .438-.091.581-.253a.13.13 0 0 0 .017-.149c-.027-.046-.104-.067-.159-.056-.238.053-.474-.017-.694-.211zm-4.302.229h.002c.23 0 .438-.09.582-.254a.129.129 0 0 0 .015-.148c-.028-.048-.108-.066-.158-.055-.245.054-.475-.018-.693-.21-.221-.194-.32-.417-.297-.662.005-.054-.024-.129-.074-.15a.128.128 0 0 0-.146.033c-.294.334-.23.874.143 1.202a.952.952 0 0 0 .626.244zm6.191-6.676c-.246.055-.475-.018-.693-.21-.221-.194-.32-.417-.297-.662.005-.054-.024-.129-.074-.15a.127.127 0 0 0-.146.033c-.294.334-.23.874.143 1.202a.954.954 0 0 0 .627.244h.002c.23 0 .438-.09.582-.254a.129.129 0 0 0 .015-.148c-.028-.048-.108-.066-.159-.055zM5.82 28.208a1.296 1.296 0 0 1-.093-1.479.127.127 0 0 0-.018-.152.124.124 0 0 0-.152-.021c-.065.038-.13.076-.189.124-.308.247-.501.598-.544.99s.069.777.315 1.084a1.473 1.473 0 0 0 2.074.229c.058-.047.106-.099.162-.159a.124.124 0 0 0 .013-.152.127.127 0 0 0-.145-.051 1.3 1.3 0 0 1-1.423-.413zm9.722-7.372c.324 0 .65-.105.922-.323.058-.047.106-.099.162-.159a.124.124 0 0 0 .013-.152.127.127 0 0 0-.145-.051 1.298 1.298 0 0 1-1.424-.411 1.296 1.296 0 0 1-.093-1.479.127.127 0 0 0-.018-.152.126.126 0 0 0-.152-.021c-.065.038-.13.076-.189.124-.308.247-.501.598-.544.99s.069.777.315 1.084c.292.361.72.55 1.153.55zm9.622-14.159a1.296 1.296 0 0 1-.093-1.479.127.127 0 0 0-.018-.152.125.125 0 0 0-.152-.021c-.065.038-.13.076-.189.124-.308.247-.501.598-.544.99s.069.777.315 1.084a1.473 1.473 0 0 0 2.074.229c.058-.047.106-.099.162-.159a.124.124 0 0 0 .013-.152.127.127 0 0 0-.145-.051 1.3 1.3 0 0 1-1.423-.413zM12.559 29.056a.934.934 0 0 1-1.064.098.934.934 0 0 1-.451-.97.099.099 0 0 0-.058-.108.1.1 0 0 0-.119.029 1.321 1.321 0 0 0-.097.135 1.072 1.072 0 0 0-.107.823c.075.28.256.513.507.657a1.075 1.075 0 0 0 .822.107c.279-.075.513-.255.657-.507.028-.049.049-.101.068-.152a.1.1 0 0 0-.036-.116.096.096 0 0 0-.122.004zm-2.836-5.818a.933.933 0 0 1 .393-.995.1.1 0 0 0-.065-.182 1.09 1.09 0 0 0-.165.023c-.281.068-.52.242-.67.489a1.08 1.08 0 0 0 .359 1.489 1.08 1.08 0 0 0 .818.129 1 1 0 0 0 .159-.055.1.1 0 0 0 .061-.106.1.1 0 0 0-.087-.086.934.934 0 0 1-.803-.706zm12.202-9.621a.939.939 0 0 1-1.038.256.94.94 0 0 1-.592-.892.099.099 0 0 0-.072-.098.096.096 0 0 0-.113.045.945.945 0 0 0-.075.149 1.083 1.083 0 1 0 2.02.786c.02-.053.032-.106.044-.16a.1.1 0 0 0-.053-.111.105.105 0 0 0-.121.025zm-1.15 8.999a.938.938 0 0 1-1.045.226.936.936 0 0 1-.565-.908.1.1 0 0 0-.07-.1.1.1 0 0 0-.115.044.998.998 0 0 0-.079.144 1.084 1.084 0 0 0 1.995.846c.021-.047.033-.096.05-.159a.1.1 0 0 0-.049-.113.104.104 0 0 0-.122.02z\"/><circle cx=\"24.844\" cy=\"20.719\" r=\".5\" fill=\"#77B255\"/><circle cx=\"30.875\" cy=\"12.219\" r=\".5\" fill=\"#77B255\"/><circle cx=\"32.656\" cy=\"7.219\" r=\".5\" fill=\"#77B255\"/><circle cx=\"28\" cy=\"16.75\" r=\".5\" fill=\"#77B255\"/><circle cx=\"17.938\" cy=\"28.344\" r=\".5\" fill=\"#77B255\"/><circle cx=\"20.656\" cy=\"25.5\" r=\".789\" fill=\"#77B255\"/><circle cx=\"11.062\" cy=\"32.938\" r=\".5\" fill=\"#77B255\"/><circle cx=\"25.781\" cy=\"19.969\" r=\".5\" fill=\"#77B255\"/><circle cx=\"11.297\" cy=\"19.828\" r=\"1.422\" fill=\"#77B255\"/><circle cx=\"5.698\" cy=\"23.355\" r=\".98\" fill=\"#77B255\"/><circle cx=\"26.448\" cy=\"3.324\" r=\".98\" fill=\"#77B255\"/><circle cx=\"1.948\" cy=\"27.23\" r=\".694\" fill=\"#77B255\"/><circle cx=\"2.48\" cy=\"26.512\" r=\".694\" fill=\"#77B255\"/><circle cx=\"1.855\" cy=\"31.324\" r=\".859\" fill=\"#77B255\"/><circle cx=\"13.509\" cy=\"17.138\" r=\".639\" fill=\"#77B255\"/><circle cx=\"27.478\" cy=\"2.169\" r=\".639\" fill=\"#77B255\"/><circle cx=\"31.447\" cy=\"1.294\" r=\".639\" fill=\"#77B255\"/><circle cx=\"16.728\" cy=\"14.201\" r=\".639\" fill=\"#77B255\"/><circle cx=\"19.697\" cy=\"10.951\" r=\".639\" fill=\"#77B255\"/><circle cx=\"19.125\" cy=\"11.594\" r=\".639\" fill=\"#77B255\"/><circle cx=\"22.009\" cy=\"7.763\" r=\".639\" fill=\"#77B255\"/></svg>","1f95b":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#CCD6DD\" d=\"M8.777 4.458 10.792 32h14.333l2.189-27.562z\"/><path fill=\"#FFF\" d=\"m25 31.281-14.094.157-1.018-15.312h16.246z\"/><path fill=\"#8899A6\" d=\"M23.906 35.175H12.094c-1.712 0-2.914-1.153-3.135-3.011L6.984 4.448a1.175 1.175 0 0 1 1.089-1.255 1.169 1.169 0 0 1 1.255 1.088l1.969 27.66c.107.884.573.884.797.884h11.812c.516 0 .708 0 .8-.917l1.966-27.627a1.175 1.175 0 0 1 2.344.167l-1.969 27.659c-.252 2.541-1.847 3.068-3.141 3.068z\"/><path fill=\"#8899A6\" d=\"M18 33h-2.627c-5.532 0-6.167-2.684-6.46-6.474C8.585 22.295 7.16 4.432 7.16 4.432l1.993-.159s1.427 17.868 1.754 22.099c.265 3.439.556 4.628 4.466 4.628H18a1 1 0 1 1 0 2z\"/><path fill=\"#8899A6\" d=\"M20.627 33H18a1 1 0 1 1 0-2h2.627c3.91 0 4.2-1.189 4.466-4.628.328-4.232 1.754-22.099 1.754-22.099l1.994.159s-1.426 17.864-1.754 22.094c-.293 3.79-.927 6.474-6.46 6.474z\"/><path fill=\"#CCD6DD\" d=\"M29 4.083c0 1.703-2.73 3.083-11 3.083-8.269 0-11-1.38-11-3.083C7 2.38 9.73 1 18 1s11 1.38 11 3.083z\"/><path fill=\"#FFF\" d=\"M28.532 4.128a1 1 0 0 0-1.387-.276c-2.086 1.393-7.274 1.571-9.097 1.523-.01-.001-.019.005-.029.004-.009 0-.016-.004-.025-.004-1.819.049-7.008-.127-9.097-1.523a1 1 0 0 0-1.111 1.663c2.57 1.717 7.917 1.866 9.688 1.866.289 0 .477-.004.547-.006.071.002.258.006.547.006 1.771 0 7.118-.148 9.688-1.866a.998.998 0 0 0 .276-1.387z\"/><ellipse cx=\"17.991\" cy=\"16.06\" fill=\"#E1E8ED\" rx=\"7.827\" ry=\"1.464\"/><path fill=\"#8899A6\" d=\"M11.042 31.542h14.167v1.833H11.042z\"/></svg>","1f98a":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#F4900C\" d=\"M13.431 9.802c.658 2.638-8.673 10.489-11.244 4.098C.696 10.197-.606 2.434.874 2.065c1.48-.368 11.9 5.098 12.557 7.737z\"/><path fill=\"#A0041E\" d=\"M11.437 10.355c.96 1.538-1.831 4.561-3.368 5.522-1.538.961-2.899-.552-4.414-4.414-.662-1.689-1.666-6.27-1.103-6.622.562-.351 7.924 3.976 8.885 5.514z\"/><path fill=\"#F4900C\" d=\"M22.557 9.802C21.9 12.441 31.23 20.291 33.802 13.9c1.49-3.703 2.792-11.466 1.312-11.835-1.48-.368-11.899 5.098-12.557 7.737z\"/><path fill=\"#A0041E\" d=\"M24.552 10.355c-.96 1.538 1.831 4.561 3.368 5.522 1.537.961 2.898-.552 4.413-4.414.662-1.688 1.666-6.269 1.104-6.621-.563-.352-7.924 3.975-8.885 5.513z\"/><path fill=\"#F18F26\" d=\"M32.347 26.912c0-.454-.188-1.091-.407-1.687.585.028 1.519.191 2.77.817a4.003 4.003 0 0 0-.273-1.393c.041.02.075.034.116.055-1.103-3.31-3.309-5.517-3.309-5.517h2.206c-2.331-4.663-4.965-8.015-8.075-9.559-1.39-.873-3.688-1.338-7.373-1.339h-.003c-3.695 0-5.996.468-7.385 1.346-3.104 1.547-5.734 4.896-8.061 9.552H4.76s-2.207 2.206-3.311 5.517c.03-.015.055-.025.084-.04a2.685 2.685 0 0 0-.282 1.377c1.263-.632 2.217-.792 2.813-.818-.189.513-.343 1.044-.386 1.475a3.146 3.146 0 0 0-.135 1.343C6.75 26.584 8.25 26.792 10 27.667 11.213 31.29 14.206 34 18.001 34c3.793 0 6.746-2.794 7.958-6.416 1.458-1.25 3.708-.875 6.416.416a2.843 2.843 0 0 0-.036-1.093l.008.005z\"/><path fill=\"#FFD983\" d=\"M31.243 23.601c.006 0 1.108.003 3.309 1.103-1.249-2.839-7.525-4.07-9.931-3.291-1.171 1.954-1.281 5.003-3.383 6.622-1.741 1.431-4.713 1.458-6.479 0-2.345-1.924-2.559-5.813-3.382-6.622-2.407-.781-8.681.454-9.931 3.291 2.201-1.101 3.304-1.103 3.309-1.103 0 .001-1.103 2.208-1.103 3.311l.001-.001v.001c2.398-1.573 5.116-2.271 7.429-.452 1.666 7.921 12.293 7.545 13.833 0 2.314-1.818 5.03-1.122 7.429.452v-.001l.001.001c.002-1.103-1.101-3.311-1.102-3.311z\"/><path fill=\"#272B2B\" d=\"M11 17s0-1.5 1.5-1.5S14 17 14 17v1.5s0 1.5-1.5 1.5-1.5-1.5-1.5-1.5V17zm11 0s0-1.5 1.5-1.5S25 17 25 17v1.5s0 1.5-1.5 1.5-1.5-1.5-1.5-1.5V17zm-7.061 10.808c-1.021.208 2.041 3.968 3.062 3.968 1.02 0 4.082-3.76 3.062-3.968-1.021-.208-5.103-.208-6.124 0z\"/></svg>","1fa80":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><ellipse cx=\"17.722\" cy=\"21.507\" fill=\"#BE1931\" rx=\"12.917\" ry=\"13.993\"/><ellipse cx=\"15.569\" cy=\"21.507\" fill=\"#A0041E\" rx=\"12.917\" ry=\"13.993\"/><path fill=\"#99AAB5\" d=\"M28.298 13.741c-1.643 0-3.457-.825-5.227-1.629-2.124-.966-4.322-1.966-5.46-1.113l-1.167-1.555c2.06-1.544 4.79-.303 7.431.898 2.023.92 4.117 1.868 5.327 1.263.664-.331 1.155-1.195 1.459-2.566l1.899.422c-.444 2-1.259 3.27-2.49 3.885a3.914 3.914 0 0 1-1.772.395z\"/><ellipse cx=\"13.417\" cy=\"21.507\" fill=\"#DD2E44\" rx=\"12.917\" ry=\"13.993\"/><ellipse cx=\"12.878\" cy=\"21.507\" fill=\"#EA596E\" rx=\"9.149\" ry=\"10.433\"/><path fill=\"#99AAB5\" d=\"M31.611 10.222c-2.41 0-3.889-3.398-3.889-5.833S29.176.5 31.611.5 35.5 1.954 35.5 4.389c0 2.436-1.479 5.833-3.889 5.833zm0-7.778c-1.344 0-1.944.6-1.944 1.944 0 1.878 1.141 3.889 1.944 3.889s1.944-2.011 1.944-3.889c.001-1.344-.599-1.944-1.944-1.944z\"/></svg>","1f9b7":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#E1E8ED\" d=\"M18 2C13 2 11.11-1.276 7.002.7 3 2.625 7 17.002 9 20c-.444 2.537-.59 8.787-.171 10.91.576 2.921 1.561 5.09 2.748 5.09 2 0 2.423-13.002 6.423-13V2zm0 0c5 0 6.89-3.276 10.998-1.3C33 2.625 29 17.002 27 20c.444 2.537.59 8.787.171 10.91-.575 2.921-1.561 5.09-2.748 5.09-2 0-2.423-13.002-6.423-13V2z\"/><path fill=\"#9AAAB4\" d=\"M18 7.259c-2.278 0-4.419-.81-5.444-1.563a.75.75 0 1 1 .887-1.209c.84.617 2.722 1.273 4.556 1.273 1.97 0 3.942-.709 4.489-1.217a.75.75 0 0 1 1.021 1.099c-.958.891-3.431 1.617-5.509 1.617z\"/></svg>","35-20e3":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#3B88C3\" d=\"M36 32a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v28z\"/><path fill=\"#FFF\" d=\"M16.389 14.489c.744-.155 1.551-.31 2.326-.31 3.752 0 6.418 2.977 6.418 6.604 0 5.178-2.851 8.589-8.216 8.589-2.201 0-6.821-1.427-6.821-4.155a2.13 2.13 0 0 1 2.108-2.107c1.24 0 2.729 1.984 4.806 1.984 2.17 0 3.288-2.109 3.288-4.062 0-1.86-1.055-3.131-2.977-3.131-1.799 0-2.078 1.023-3.659 1.023-1.209 0-1.829-.93-1.829-1.457 0-.403.062-.713.093-1.054l.774-6.544c.341-2.418.93-2.945 2.418-2.945h7.472c1.428 0 2.264.837 2.264 1.953 0 2.14-1.611 2.326-2.17 2.326h-5.829l-.466 3.286z\"/></svg>","1f333":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#662113\" d=\"M22 33c0 2.209-1.791 3-4 3s-4-.791-4-3l1-9c0-2.209.791-2 3-2s3-.209 3 2l1 9z\"/><path fill=\"#5C913B\" d=\"M34 17c0 8.837-7.163 12-16 12-8.836 0-16-3.163-16-12C2 8.164 11 0 18 0s16 8.164 16 17z\"/><g fill=\"#3E721D\"><ellipse cx=\"6\" cy=\"21\" rx=\"2\" ry=\"1\"/><ellipse cx=\"30\" cy=\"21\" rx=\"2\" ry=\"1\"/><ellipse cx=\"10\" cy=\"25\" rx=\"2\" ry=\"1\"/><ellipse cx=\"14\" cy=\"22\" rx=\"2\" ry=\"1\"/><ellipse cx=\"10\" cy=\"16\" rx=\"2\" ry=\"1\"/><ellipse cx=\"7\" cy=\"12\" rx=\"2\" ry=\"1\"/><ellipse cx=\"29\" cy=\"12\" rx=\"2\" ry=\"1\"/><ellipse cx=\"14\" cy=\"10\" rx=\"2\" ry=\"1\"/><ellipse cx=\"22\" cy=\"10\" rx=\"2\" ry=\"1\"/><ellipse cx=\"26\" cy=\"16\" rx=\"2\" ry=\"1\"/><ellipse cx=\"18\" cy=\"17\" rx=\"2\" ry=\"1\"/><ellipse cx=\"22\" cy=\"22\" rx=\"2\" ry=\"1\"/><ellipse cx=\"18\" cy=\"26\" rx=\"2\" ry=\"1\"/><ellipse cx=\"26\" cy=\"25\" rx=\"2\" ry=\"1\"/></g></svg>","1f30a":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#269\" d=\"M33.398 23.678c-7.562 4.875-20.062-.438-18.375-8.062 1.479-6.684 9.419-4.763 11.225-3.861 1.806.902.713-3.889-3.475-5.327C17.1 4.48 10.156 4.893 7.961 14.678c-1.5 6.687 1.438 16.062 12.719 16.187 11.281.125 12.718-7.187 12.718-7.187z\"/><path fill=\"#55ACEE\" d=\"M35.988 25.193c0-2.146-2.754-2.334-4-1.119-2.994 2.919-7.402 4.012-13.298 2.861-10.25-2-10.341-14.014-3.333-17.441 3.791-1.854 8.289.341 9.999 1.655 1.488 1.143 4.334 2.66 4.185.752C29.223 7.839 21.262-.86 10.595 4.64-.071 10.14 0 22.553 0 24.803v7.25C0 34.262 1.814 36 4.023 36h28C34.232 36 36 34.262 36 32.053c0 0-.004-6.854-.012-6.86z\"/></svg>","1f452":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><ellipse cx=\"18\" cy=\"23\" fill=\"#FFD983\" rx=\"18\" ry=\"5\"/><path fill=\"#FFD983\" d=\"M29 17c0 1.566-4.925 6-11 6S7.043 18.566 7.043 17C7.043 10 14 7 18 7s11 3 11 10z\"/><path fill=\"#9266CC\" d=\"M29 21c-5 3-17 3-22 0 0-.492.043-3.535.043-4C13 20 23 20 29 17c-.003.465 0 3.508 0 4z\"/><ellipse cx=\"18\" cy=\"24\" fill=\"#FFF\" rx=\"1\" ry=\"2\"/><ellipse cx=\"18\" cy=\"18\" fill=\"#FFF\" rx=\"1\" ry=\"2\"/><path fill=\"#FFF\" d=\"M16.586 23.828c-.781.781-1.731 1.098-2.121.707-.391-.391-.074-1.34.707-2.121.781-.781 1.73-1.098 2.122-.707.39.391.073 1.341-.708 2.121zm4.242-4.242c-.78.781-1.73 1.098-2.121.707-.391-.391-.074-1.34.707-2.122.781-.781 1.73-1.098 2.121-.707.391.391.074 1.341-.707 2.122z\"/><path fill=\"#FFF\" d=\"M15 22c-1.105 0-2-.448-2-1 0-.553.896-1 2-1 1.105 0 2 .447 2 1s-.896 1-2 1zm6 0c-1.104.001-2-.447-2-1s.896-1 2-1 2 .447 2 1c0 .552-.896 1-2 1z\"/><path fill=\"#FFF\" d=\"M15.172 19.587c-.782-.782-1.098-1.732-.707-2.122.391-.391 1.34-.074 2.121.707.781.782 1.098 1.73.707 2.121-.391.392-1.341.074-2.121-.706zm4.242 4.242c-.782-.78-1.098-1.73-.707-2.121.391-.392 1.34-.074 2.121.707.781.78 1.098 1.73.707 2.121-.389.39-1.34.074-2.121-.707z\"/><circle cx=\"18\" cy=\"21\" r=\"2\" fill=\"#FFAC33\"/></svg>","1f456":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#3B88C3\" d=\"M20.182 0H10v4.568L3.818 33.682 11.545 36l6.41-23.182z\"/><path fill=\"#3B88C3\" d=\"M15.818 0H26v4.568l6.182 29.114L24.454 36l-6.409-23.182z\"/><path fill=\"#269\" d=\"M10 2h16v2H10zm9 10h-2l-4-2h10z\"/><path fill=\"#269\" d=\"M12 0h2v3h-2zm10 0h2v3h-2zm-6 4h2v7h-2z\"/></svg>","1f356":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#FFD983\" d=\"M14.017 10.368 8.173 4.524a2.58 2.58 0 0 0-.15-3.479 2.59 2.59 0 0 0-3.662 0 2.584 2.584 0 0 0-.715 2.282 2.584 2.584 0 0 0-2.282.715 2.59 2.59 0 0 0 0 3.662 2.58 2.58 0 0 0 3.479.15l5.844 5.844 3.33-3.33zm11.918 11.919 5.845 5.844a2.58 2.58 0 0 1 3.479.15 2.587 2.587 0 0 1-2.282 4.377 2.587 2.587 0 0 1-4.377 2.281 2.58 2.58 0 0 1-.149-3.479l-5.845-5.844 3.329-3.329z\"/><path fill=\"#C1694F\" d=\"M30.021 15.879c-1.632-1.633-4.113-1.543-6.234-3.665-2.121-2.121-2.032-4.602-3.665-6.235-3.515-3.515-7.018-1.467-11.313 2.829-4.296 4.296-6.343 7.799-2.829 11.313 1.633 1.633 4.114 1.544 6.235 3.665 2.122 2.121 2.032 4.603 3.665 6.234 3.515 3.515 7.018 1.468 11.314-2.828s6.341-7.798 2.827-11.313z\"/><path fill=\"#662113\" d=\"M14 23a1 1 0 0 1-.948-1.317c1.109-3.328 5.305-7.523 8.632-8.632a1 1 0 1 1 .633 1.897c-2.686.895-6.473 4.682-7.368 7.368-.14.419-.53.684-.949.684z\"/></svg>","1f981":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#662113\" d=\"M32.325 10.958s2.315.024 3.511 1.177c-.336-4.971-2.104-8.249-5.944-10.13-3.141-1.119-6.066 1.453-6.066 1.453s.862-1.99 2.19-2.746C23.789.236 21.146 0 18 0c-3.136 0-5.785.227-8.006.701 1.341.745 2.215 2.758 2.215 2.758S9.194.803 6 2.053C2.221 3.949.481 7.223.158 12.174c1.183-1.19 3.55-1.215 3.55-1.215S-.105 13.267.282 16.614c.387 2.947 1.394 5.967 2.879 8.722C3.039 22.15 5.917 20 5.917 20s-2.492 5.96-.581 8.738c1.935 2.542 4.313 4.641 6.976 5.916-.955-1.645-.136-3.044-.103-2.945.042.125.459 3.112 2.137 3.743 1.178.356 2.4.548 3.654.548 1.292 0 2.55-.207 3.761-.583 1.614-.691 2.024-3.585 2.064-3.708.032-.098.843 1.287-.09 2.921 2.706-1.309 5.118-3.463 7.064-6.073 1.699-2.846-.683-8.557-.683-8.557s2.85 2.13 2.757 5.288c1.556-2.906 2.585-6.104 2.911-9.2-.035-3.061-3.459-5.13-3.459-5.13z\"/><path fill=\"#FFCC4D\" d=\"M13.859 9.495c.596 2.392.16 4.422-2.231 5.017-2.392.596-6.363.087-6.958-2.304-.596-2.392.469-5.39 1.81-5.724 1.341-.334 6.784.62 7.379 3.011zm9.104 18.432a4.964 4.964 0 1 1-9.927-.001 4.964 4.964 0 0 1 9.927.001z\"/><path fill=\"#DD2E44\" d=\"M21.309 27.927a3.309 3.309 0 1 1-6.618 0 3.309 3.309 0 0 1 6.618 0z\"/><path fill=\"#E6AAAA\" d=\"M11.052 8.997a2.976 2.976 0 0 1-.946 4.1c-1.394.871-2.608.797-3.479-.596-.871-1.394-.186-4.131.324-4.45.51-.319 3.23-.448 4.101.946z\"/><path fill=\"#FFCC4D\" d=\"M22.141 9.495c-.596 2.392-.159 4.422 2.232 5.017 2.392.596 6.363.087 6.959-2.304.596-2.392-.47-5.39-1.811-5.724-1.342-.334-6.786.62-7.38 3.011z\"/><path fill=\"#E6AAAA\" d=\"M24.948 8.997a2.976 2.976 0 0 0 .945 4.1c1.394.871 2.608.797 3.479-.596.871-1.394.185-4.131-.324-4.45-.51-.319-3.229-.448-4.1.946z\"/><path fill=\"#FFCC4D\" d=\"M18 7.125h-.002C5.167 7.126 7.125 12.083 8.5 18.667 9.875 25.25 10.384 27 10.384 27h15.228s.51-1.75 1.885-8.333C28.872 12.083 30.829 7.126 18 7.125z\"/><path fill=\"#272B2B\" d=\"M12 16s0-1.5 1.5-1.5S15 16 15 16v1.5s0 1.5-1.5 1.5-1.5-1.5-1.5-1.5V16zm9 0s0-1.5 1.5-1.5S24 16 24 16v1.5s0 1.5-1.5 1.5-1.5-1.5-1.5-1.5V16z\"/><path fill=\"#FFE8B6\" d=\"M20.168 21.521c-1.598 0-1.385.848-2.168 2.113-.783-1.266-.571-2.113-2.168-2.113-6.865 0-6.837.375-6.865 2.828-.058 4.986 2.802 6.132 5.257 6.06 1.597-.048 2.994-.88 3.777-2.131.783 1.251 2.179 2.083 3.776 2.131 2.455.072 5.315-1.073 5.257-6.06-.029-2.453-.001-2.828-6.866-2.828z\"/><path fill=\"#272B2B\" d=\"M14.582 21.411c-1.14.233 2.279 4.431 3.418 4.431s4.559-4.198 3.419-4.431c-1.14-.232-5.698-.232-6.837 0z\"/><circle cx=\"11.5\" cy=\"24.5\" r=\".5\" fill=\"#D99E82\"/><circle cx=\"10.5\" cy=\"26.5\" r=\".5\" fill=\"#D99E82\"/><circle cx=\"12.5\" cy=\"27.5\" r=\".5\" fill=\"#D99E82\"/><circle cx=\"24.5\" cy=\"24.5\" r=\".5\" fill=\"#D99E82\"/><circle cx=\"25.5\" cy=\"26.5\" r=\".5\" fill=\"#D99E82\"/><circle cx=\"23.5\" cy=\"27.5\" r=\".5\" fill=\"#D99E82\"/></svg>","1f99b":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#99AAB5\" d=\"M13 15.689c1.945-.886 7.032-.006 8.304-.048 3.861-.127 6.58-1.305 10.332 0C35.388 16.946 36 20.327 36 24c0 .816-.465-.9-1.008-1.662 0 0 .451 3.643-.854 6.253-.664 1.328-1.631 2.557-1.631 3.753-.001 1.197.493 1.78.493 2.656 0 .892-1 .98-2 .98-.926 0-3 .02-3-.98 0-1.423.385-2.394-.312-2.083-1.729.771-6.146.5-7.771-.167-.766-.314-.43 1.598-.428 1.932C19.499 35.795 19 36 17 36c-1.741 0-3-.012-3-1s.919-2.179.281-3.781C13 28 11 31 7.999 31 5.031 31 13 15.689 13 15.689z\"/><path fill=\"#9AAAB4\" d=\"M3.29 20s3.045-.326 3.915-1.305c.87-.979 2.556-3.535 5.275-3.535s3.045 1.577 4.024 2.066c.978.49 2.91 3.653 1.496 5.774s-6 8-10 8c-4.84 0-5.485-.764-6.281-1.375-.792-.607-1.051-2.042-.344-2.531 0 0-1.312-1-1.131-3.287.185-2.331.707-2.61.707-2.61s.109-.924.653-1.359C2.148 19.402 3.29 20 3.29 20z\"/><path fill=\"#F5F8FA\" d=\"M2.691 29.65c.629.132.992-.253.777-1.4-.657.047-1.663-.816-1.663-.816-.327 1.268.012 2.032.886 2.216z\"/><path fill=\"#67757F\" d=\"M4.601 28.918c-1.148 0-2.333-.432-3.327-1.279a.375.375 0 0 1 .487-.57c1.306 1.115 3.371 1.657 5.039.354.497-.388.958-1.104 1.446-1.861.912-1.416 1.945-3.033 3.602-2.862a.374.374 0 1 1-.072.746c-1.212-.127-2.066 1.226-2.9 2.522-.523.812-1.017 1.58-1.614 2.047a4.293 4.293 0 0 1-2.661.903z\"/><path fill=\"#66757F\" d=\"M1.813 20.74c.611-.543 1.694.891 1.318 1.374-.535.687-2.308-.494-1.318-1.374z\"/><circle cx=\"10\" cy=\"18.5\" r=\"1\" fill=\"#292F33\"/><path fill=\"#9AAAB4\" d=\"M8.238 14.889c.095-1.09 1.794-.653 2.175.979s-.42 1.168-.653.598c-.489-1.197-1.631-.327-1.522-1.577zm4.062.598c.258-.84 1.142-1.958 2.338-2.066 1.196-.109 1.523.979 1.088 1.468-.435.489-.979.163-1.305.109s-1.088.489-1.414.979c-.326.489-.924.217-.707-.49z\"/></svg>","1f98b":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#1C6399\" d=\"M20.004 20.243c-.426 0-.858.01-1.294.031-.436 1.268-.468 2.747 0 5.097.328 1.646 2.659 6.299 4.584 7.933.683.58 1.638.884 2.69.884 2.144 0 4.691-1.265 6.157-4.034 3.001-5.671-3.474-9.911-12.137-9.911z\"/><path fill=\"#1C6399\" d=\"M33.666 1.973c-.204 0-.425.021-.663.066-3.182.601-9.302 5.126-14.287 11.771 0 0-.789 5.16-.789 6.194 0 .336 1.264.5 3.058.5 3.717 0 9.709-.705 11.424-2.041 1.898-1.479 3.65-9.804 3.488-14.079-.046-1.175-.662-2.411-2.231-2.411z\"/><path fill=\"#55ACEE\" d=\"m27.098 13.936 6.629-.436s-1.055 3.619-3.102 4.656-7.719 1.5-7.719 1.5 2.33-4.261 3.286-5.29c.237-.256.559-.408.906-.43zm.52-1.952 7.526-8.151s.002 5.365-1.206 8.635c0 0-5.383.379-5.914.391-.703.016-.969-.265-.406-.875zm-6.068 7.672 5.5-8.547a.856.856 0 0 0 .171-.798l-.968-3.233-6.722 6.609-.844 6.031 2.863-.062zM27.862 8.88c.172.406.516.5.938.125s6.074-6.094 6-6.218c0 0-2.832-1.194-7.8 3.463 0 0 .69 2.224.862 2.63zm-8.925 12.099 5.373 5.228a.575.575 0 0 1 .125.709L22.06 31.25s-4.187-5.479-3.123-10.271zm7.282 6.301 5.549.741s-1.058 3.845-3.394 4.854c-3.906 1.688-5.312-.625-5.312-.625l2.352-4.562a.762.762 0 0 1 .805-.408zm-5.95-6.426 5.375 4.958c.077.066.169.11.269.129l6.119.903s-1.219-3.031-4.429-4.531c-3.71-1.733-7.334-1.459-7.334-1.459z\"/><path fill=\"#292F33\" d=\"M20.004 20.243c-.426 0-.858.01-1.294.031-.436 1.268-.468 2.747 0 5.097.328 1.646 2.659 6.299 4.584 7.933.683.58 1.638.884 2.69.884 2.144 0 4.691-1.265 6.157-4.034 3.001-5.671-3.474-9.911-12.137-9.911zm10.537 9.326c-1.316 2.486-3.05 3.473-4.558 3.473-.767 0-1.704-.313-2.15-.691-1.695-1.439-3.437-4.58-4.25-7.224-.465-1.513-.354-4.022-.354-4.022l.667-.021c5.168 0 9.249 2.058 10.726 4.512.714 1.186.687 2.523-.081 3.973z\"/><path fill=\"#292F33\" d=\"M33.666 3.223c.231 0 .935 0 .981 1.208.102 2.681-.594 6.061-1.397 8.882-.541 1.901-1.586 3.292-2.094 3.687-.56.436-1.863 1.238-3.719 1.563-2.03.355-4.207.833-6.456.833-.827 0-1.433.019-1.794-.021.131-1.218.489-3.551.717-5.064 3.768-4.94 9.711-10.361 13.331-11.044.155-.029.3-.044.431-.044m0-1.25c-.204 0-.425.021-.663.066-3.182.601-9.302 5.126-14.287 11.771 0 0-.789 5.16-.789 6.194 0 .336 1.264.5 3.058.5 3.717 0 9.709-.705 11.424-2.041 1.898-1.479 3.65-9.804 3.488-14.079-.046-1.175-.662-2.411-2.231-2.411z\"/><path fill=\"#1C6399\" d=\"M3.902 30.154c1.466 2.769 4.012 4.034 6.157 4.034 1.052 0 2.007-.304 2.69-.884 1.925-1.633 4.256-6.286 4.584-7.933.468-2.35.436-3.828 0-5.097a26.911 26.911 0 0 0-1.294-.031c-8.665 0-15.139 4.24-12.137 9.911z\"/><path fill=\"#1C6399\" d=\"M2.376 1.973C.807 1.973.19 3.209.146 4.383c-.162 4.275 1.59 12.601 3.488 14.079 1.715 1.336 7.706 2.041 11.424 2.041 1.794 0 3.058-.164 3.058-.5 0-1.033-.789-6.194-.789-6.194C12.341 7.165 6.22 2.64 3.039 2.039a3.575 3.575 0 0 0-.663-.066z\"/><path fill=\"#55ACEE\" d=\"M8.943 13.936 2.315 13.5s1.055 3.619 3.102 4.656 7.719 1.5 7.719 1.5-2.33-4.261-3.286-5.29a1.345 1.345 0 0 0-.907-.43zm-.519-1.952L.898 3.833s-.002 5.365 1.206 8.635c0 0 5.383.379 5.914.391.703.016.969-.265.406-.875zm6.068 7.672-5.5-8.547a.856.856 0 0 1-.171-.798l.968-3.233 6.722 6.609.844 6.031-2.863-.062zM8.179 8.88c-.172.406-.516.5-.938.125s-6.074-6.094-6-6.218c0 0 2.832-1.194 7.8 3.463.001 0-.69 2.224-.862 2.63zm8.926 12.099-5.373 5.228a.575.575 0 0 0-.125.709l2.375 4.333c-.001.001 4.187-5.478 3.123-10.27zM9.822 27.28l-5.549.741s1.058 3.845 3.394 4.854c3.906 1.688 5.312-.625 5.312-.625l-2.352-4.562a.76.76 0 0 0-.805-.408zm5.951-6.426-5.375 4.958a.577.577 0 0 1-.269.129l-6.119.903s1.219-3.031 4.429-4.531c3.709-1.733 7.334-1.459 7.334-1.459z\"/><path fill=\"#292F33\" d=\"M3.902 30.154c1.466 2.769 4.012 4.034 6.157 4.034 1.052 0 2.007-.304 2.69-.884 1.925-1.633 4.256-6.286 4.584-7.933.468-2.35.436-3.828 0-5.097a26.911 26.911 0 0 0-1.294-.031c-8.665 0-15.139 4.24-12.137 9.911zm1.518-4.559c1.477-2.454 5.558-4.512 10.726-4.512l.667.021s.111 2.51-.354 4.022c-.813 2.644-2.555 5.785-4.25 7.224-.446.379-1.383.691-2.15.691-1.508 0-3.242-.986-4.558-3.473-.768-1.449-.795-2.786-.081-3.973z\"/><path fill=\"#292F33\" d=\"M2.376 3.223c.131 0 .276.015.431.044 3.619.683 9.563 6.104 13.331 11.044.228 1.513.586 3.846.717 5.064-.361.04-.967.021-1.794.021-2.249 0-4.426-.478-6.456-.833-1.856-.325-3.159-1.127-3.719-1.563-.508-.396-1.553-1.786-2.094-3.687-.803-2.821-1.499-6.201-1.397-8.882.046-1.208.749-1.208.981-1.208m0-1.25C.807 1.973.19 3.209.146 4.383c-.162 4.275 1.59 12.601 3.488 14.079 1.715 1.336 7.706 2.041 11.424 2.041 1.794 0 3.058-.164 3.058-.5 0-1.033-.789-6.194-.789-6.194C12.341 7.165 6.22 2.64 3.039 2.039a3.575 3.575 0 0 0-.663-.066z\"/><path fill=\"#292F33\" d=\"M21.887 4.762a.515.515 0 0 0-.701.203l-2.74 4.98c-.018.033-.022.068-.032.102-.127-.007-.244-.018-.393-.018-.148 0-.266.01-.392.018-.01-.034-.014-.069-.032-.102l-2.74-4.98a.516.516 0 0 0-.905.498l2.655 4.826c-1.179.784 1.15 3.438.381 9.204-1.033 7.75 1.033 9.817 1.033 9.817s2.067-2.067 1.033-9.817c-.769-5.766 1.56-8.42.381-9.204l2.656-4.826a.516.516 0 0 0-.204-.701z\"/></svg>","plum":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path d=\"M18.6 10.4C17 6 13 4.2 9.4 5.2c1.6 2.6 4.6 4.8 8.2 5.6z\" fill=\"#77B255\"/><path d=\"M18 12.5c.2-3.4 1.4-6.6 3.6-9\" fill=\"none\" stroke=\"#8A4F33\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><circle cx=\"18\" cy=\"22.5\" r=\"12.2\" fill=\"#744EAA\"/><path d=\"M18.2 11.4c-2.2 5-2.2 17.6.4 23.2\" fill=\"none\" stroke=\"#553788\" stroke-width=\"1.6\" opacity=\".7\"/><ellipse cx=\"12.2\" cy=\"18.4\" rx=\"3.1\" ry=\"4.8\" fill=\"#AA8DD8\" opacity=\".75\"/></svg>","1f34c":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#FFE8B6\" d=\"M28 2c2.684-1.342 5 4 3 13-1.106 4.977-5 9-9 12s-11-1-7-5 8-7 10-13c1.304-3.912 1-6 3-7z\"/><path fill=\"#FFD983\" d=\"M31 8c0 3-1 9-4 13s-7 5-4 1 5-7 6-11 2-7 2-3z\"/><path fill=\"#FFCC4D\" d=\"M22 20c-.296.592 1.167-3.833-3-6-1.984-1.032-10 1-4 1 3 0 4 2 2 4a2.918 2.918 0 0 0-.622.912c-.417.346-.873.709-1.378 1.088-2.263 1.697-5.84 4.227-10 7-3 2-4 3-4 4 0 3 9 3 14 1s10-7 10-7l4-4c-3-4-7-2-7-2z\"/><path fill=\"#FFE8B6\" d=\"M22 20s1.792-4.729-3-7c-4.042-1.916-8-1-11 1s-2 4-3 5 1 2 3 0 8.316-4.895 11-4c3 1 2 2.999 3 5z\"/><path fill=\"#A6D388\" d=\"M26 35h-4c-2 0-3 1-4 1s-2-2 0-2 4 0 5-1 5 2 3 2z\"/><circle cx=\"18\" cy=\"35\" r=\"1\" fill=\"#3E721D\"/><path fill=\"#FFCC4D\" d=\"M32.208 28S28 35 26 35h-4c-2 0 0-1 1-2s5 0 5-6c0-3 4.208 1 4.208 1z\"/><path fill=\"#FFE8B6\" d=\"M26 19c3 0 8 3 7 9s-5 7-7 7h-2c-2 0-1-1 0-2s4 0 4-6c0-3-4-7-6-7 0 0 2-1 4-1z\"/><path fill=\"#FFD983\" d=\"M17 21c3 0 5 1 3 3-1.581 1.581-6 5-10 6s-8 1-5-1 9.764-8 12-8z\"/><path fill=\"#C1694F\" d=\"M2 31c1 0 1 0 1 .667C3 32.333 3 33 2 33s-1-1.333-1-1.333S1 31 2 31z\"/></svg>","1f4fb":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#292F33\" d=\"M2.697 12.389a.999.999 0 1 0 1.414 1.414l9.192-9.192a.999.999 0 1 0-1.414-1.414l-9.192 9.192z\"/><path fill=\"#99AAB5\" d=\"M36 32c0 4-4 4-4 4H4s-4 0-4-4V14s0-4 4-4h28c4 0 4 4 4 4v18z\"/><path fill=\"#292F33\" d=\"M15.561 3.061a.999.999 0 0 1-1.414 0l-.707-.707A.999.999 0 1 1 14.854.94l.707.707a1 1 0 0 1 0 1.414z\"/><circle cx=\"27.5\" cy=\"18.5\" r=\"5.5\" fill=\"#292F33\"/><circle cx=\"27.5\" cy=\"29.5\" r=\"3.5\" fill=\"#292F33\"/><circle cx=\"27.5\" cy=\"18.5\" r=\"3.5\" fill=\"#66757F\"/><circle cx=\"27.5\" cy=\"29.5\" r=\"1.5\" fill=\"#66757F\"/><g fill=\"#292F33\"><circle cx=\"10.5\" cy=\"25.5\" r=\"1.5\"/><circle cx=\"5.5\" cy=\"25.5\" r=\"1.5\"/><circle cx=\"10.5\" cy=\"20.5\" r=\"1.5\"/><circle cx=\"15.5\" cy=\"20.5\" r=\"1.5\"/><circle cx=\"15.5\" cy=\"25.5\" r=\"1.5\"/><circle cx=\"15.5\" cy=\"30.5\" r=\"1.5\"/><circle cx=\"5.5\" cy=\"30.5\" r=\"1.5\"/><circle cx=\"5.5\" cy=\"20.5\" r=\"1.5\"/><circle cx=\"10.5\" cy=\"15.5\" r=\"1.5\"/><circle cx=\"15.5\" cy=\"15.5\" r=\"1.5\"/><circle cx=\"5.5\" cy=\"15.5\" r=\"1.5\"/><circle cx=\"10.5\" cy=\"30.5\" r=\"1.5\"/></g></svg>","1f443":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#FFDC5D\" d=\"M33 29.5c0-2.485-3.134-6.5-7-6.5l-.059.003C25.441 13.749 21.722 0 18 0c-3.657 0-7.311 13.691-7.912 23.004-.028 0-.06-.004-.088-.004-3.866 0-7 4.015-7 6.5 0 2.326 5.257 3.364 9.21 5.128C13.472 35.724 15.342 36 18 36c2.253 0 3.941-.267 5.173-1.081C27.17 32.974 33 31.95 33 29.5z\"/><path fill=\"#EF9645\" d=\"M26 30c.544-.099 2.104-2.421 2.104-4.077 0-2.061-.55-2.667-1.224-2.846A5.579 5.579 0 0 0 26 23c0 1 .137 2 .137 3.278 0 2.722-.681 3.82-.137 3.722zM7.789 25.923c0 1.656 1.561 3.979 2.104 4.077.544.098-.137-1-.137-3.722 0-1.275.136-2.274.137-3.271-.349.007-.691.05-1.026.118-.606.229-1.078.889-1.078 2.798z\"/><path fill=\"#662113\" d=\"M9.008 31.377c-1.562-.455-3.049-.216-3.741.503 1.804.892 4.381 1.648 6.618 2.609l.001-.002c.337-1.155-.951-2.549-2.878-3.11zm17.984 0c-1.927.561-3.215 1.955-2.878 3.11l.002.004c2.237-.961 4.814-1.718 6.617-2.611-.691-.719-2.179-.958-3.741-.503z\"/></svg>","1f686":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#A7A9AC\" d=\"M2 36h32L23 19H13z\"/><path fill=\"#58595B\" d=\"M5 36h26L21 19h-6z\"/><path fill=\"#808285\" d=\"M8 36h20l-9-17h-2z\"/><path fill=\"#A7A9AC\" d=\"M28 35a1 1 0 0 1-1 1H9a1 1 0 1 1 0-2h18a1 1 0 0 1 1 1zm-2-4a1 1 0 0 1-1 1H11a1 1 0 1 1 0-2h14a1 1 0 0 1 1 1z\"/><path fill=\"#58595B\" d=\"M27.076 25.3 23 19H13l-4.076 6.3c1.889 2.517 4.798 4.699 9.076 4.699 4.277 0 7.188-2.183 9.076-4.699z\"/><path fill=\"#A7A9AC\" d=\"M18 0C9 0 6 3 6 9v8c0 1.999 3 11 12 11s12-9.001 12-11V9c0-6-3-9-12-9z\"/><path fill=\"#E6E7E8\" d=\"M8 11C8 2 12.477 1 18 1s10 1 10 10c0 6-4.477 11-10 11-5.523-.001-10-5-10-11z\"/><path fill=\"#FFAC33\" d=\"M18 21.999c1.642 0 3.185-.45 4.553-1.228C21.77 19.729 20.03 19 18 19s-3.769.729-4.552 1.772c1.366.777 2.911 1.227 4.552 1.227z\"/><path fill=\"#55ACEE\" d=\"M19 4.997v4.965c3.488-.232 6-1.621 6-2.463V5.833c0-.791-3.692-.838-6-.836zm-2 0c-2.308-.002-6 .044-6 .836V7.5c0 .842 2.512 2.231 6 2.463V4.997z\"/><path fill=\"#269\" d=\"M6 10s0 3 4 9c0 0-4-2-4-6v-3zm24 0s0 3-4 9c0 0 4-2 4-6v-3z\"/></svg>","1f347":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#77B255\" d=\"M9.999 12a.99.99 0 0 1-.446-.106c-4.38-2.19-7.484-7.526-8.501-10.578A.999.999 0 1 1 2.949.683c.877 2.632 3.688 7.517 7.499 9.422A1 1 0 0 1 9.999 12z\"/><circle cx=\"19\" cy=\"29\" r=\"7\" fill=\"#553788\"/><circle cx=\"10\" cy=\"15\" r=\"7\" fill=\"#9266CC\"/><circle cx=\"19\" cy=\"12\" r=\"7\" fill=\"#AA8DD8\"/><circle cx=\"27\" cy=\"18\" r=\"7\" fill=\"#744EAA\"/><circle cx=\"9\" cy=\"26\" r=\"7\" fill=\"#744EAA\"/><circle cx=\"18\" cy=\"21\" r=\"7\" fill=\"#9266CC\"/><circle cx=\"29\" cy=\"29\" r=\"7\" fill=\"#9266CC\"/></svg>","1f9c0":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#FFAC33\" d=\"m11.792 6.062-.011 3.324L17.129 8l-2.936-2zm21.458 17.42c0-1.138.761-2.071 1.75-2.238V9.585c-4-.962-34 7.191-34 7.191v3.536c1.564.294 2.75 1.662 2.75 3.312S2.564 26.644 1 26.938v7.716l34-6.482v-2.451c-.989-.168-1.75-1.102-1.75-2.239z\"/><path fill=\"#FFD983\" d=\"m15.585 2.242-3.843 3.843c.737.172 1.258.591 1.258 1.082 0 .645-.896 1.167-2 1.167-.474 0-.903-.1-1.245-.26L1 16.828c13.167-2.911 22.042-5.286 34.1-7.226-4.862-6.482-16.273-7.36-19.515-7.36z\"/><path fill=\"#FFAC33\" d=\"M20 5.167c0 .645-.896 1.167-2 1.167s-2-.522-2-1.167S16.896 4 18 4s2 .522 2 1.167zm-4.928 6.395c0 .978-1.359 1.771-3.036 1.771S9 12.54 9 11.562c0-.977 1.359-1.771 3.036-1.771 1.676.001 3.036.794 3.036 1.771zM29 8.352c0 1.094-1.521 1.981-3.396 1.981s-3.396-.887-3.396-1.981 1.521-1.981 3.396-1.981S29 7.258 29 8.352z\"/><path fill=\"#F4900C\" d=\"M33.625 15.62c0 1.332-.979 2.411-2.188 2.411s-2.188-1.079-2.188-2.411.979-2.411 2.188-2.411 2.188 1.079 2.188 2.411zm-22.25 4.862c0 1.255-.923 2.272-2.062 2.272-1.139 0-2.062-1.018-2.062-2.272 0-1.256.923-2.273 2.062-2.273 1.139 0 2.062 1.018 2.062 2.273zm17.156 4.98c-.503.602-1.355.72-1.903.262-.547-.457-.582-1.317-.077-1.919.505-.605 1.356-.722 1.903-.265.548.458.582 1.317.077 1.922zm-9.684-7.378c-.677.811-1.825.97-2.562.353-.736-.615-.783-1.773-.104-2.583.68-.814 1.826-.971 2.562-.356.737.616.784 1.773.104 2.586zm.873 10.015c-1.2 1.604-3.354 2.021-4.808.933-1.455-1.088-1.663-3.272-.463-4.875 1.2-1.605 3.354-2.022 4.808-.935 1.455 1.088 1.663 3.272.463 4.877z\"/></svg>","2615":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><ellipse cx=\"18\" cy=\"26\" fill=\"#99AAB5\" rx=\"18\" ry=\"10\"/><ellipse cx=\"18\" cy=\"24\" fill=\"#CCD6DD\" rx=\"18\" ry=\"10\"/><path fill=\"#F5F8FA\" d=\"M18 31C3.042 31 1 16 1 12h34c0 2-1.958 19-17 19z\"/><path fill=\"#CCD6DD\" d=\"M34.385 9.644c2.442-10.123-9.781-7.706-12.204-5.799A38.063 38.063 0 0 0 18 3.611c-9.389 0-17 3.229-17 8.444C1 17.271 8.611 21.5 18 21.5s17-4.229 17-9.444c0-.863-.226-1.664-.615-2.412zm-2.503-2.692c-1.357-.938-3.102-1.694-5.121-2.25 1.875-.576 4.551-.309 5.121 2.25z\"/><ellipse cx=\"18\" cy=\"13\" fill=\"#8A4B38\" rx=\"15\" ry=\"7\"/><path fill=\"#D99E82\" d=\"M20 17a.997.997 0 0 1-.707-.293c-2.337-2.337-2.376-4.885-.125-8.262.739-1.109.9-2.246.478-3.377-.461-1.236-1.438-1.996-1.731-2.077-.553 0-.958-.443-.958-.996 0-.552.491-.995 1.043-.995.997 0 2.395 1.153 3.183 2.625 1.034 1.933.91 4.039-.351 5.929-1.961 2.942-1.531 4.332-.125 5.738A.999.999 0 0 1 20 17zm-6-2a.997.997 0 0 1-.707-.293c-2.337-2.337-2.376-4.885-.125-8.262.727-1.091.893-2.083.494-2.947-.444-.961-1.431-1.469-1.684-1.499a.99.99 0 0 1-.989-1c0-.552.458-1 1.011-1 .997 0 2.585.974 3.36 2.423.481.899 1.052 2.761-.528 5.131-1.961 2.942-1.531 4.332-.125 5.738a.999.999 0 0 1 0 1.414A.991.991 0 0 1 14 15z\"/></svg>","1f345":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#DD2E44\" d=\"M22.494 5.344c-.687 0-1.352.066-1.991.177-.819-.104-2.74-.231-3.591-.231-8.473 0-15.886 3.177-15.886 14.298 0 9.036 7.049 16.361 16.976 16.361s17.974-7.325 17.974-16.361C35.975 8.339 26.59 5.344 22.494 5.344z\"/><path fill=\"#77B255\" d=\"M8.439.091c1.637 1.636 2.77 2.266 3.274 4.91.298 1.564 2.266 1.51 2.266 1.51s-3.903 1.763-5.54 3.4c0 0 4.91-1.637 6.547-1.637 0 0 3.273 1.637 3.273 3.273 0 0 0-3.273-1.636-3.273 0 0 4.909 0 4.909 3.273 0 0 0-4.91-1.637-4.91 0 0 4.911-1.636 6.548 0 0 0-1.686-1.72-4.911-1.636 0 0 1.638-1.637 4.911-1.637 0 0-5.288-1.511-6.925 1.763 0 0-1.385-1.385 1.385-4.155 0 0-4.28.755-4.28 4.029 0 0-1.552-.04-2.644-1.259C11.838 1.35 8.439.091 8.439.091z\"/></svg>","1f355":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#F4900C\" d=\"M18 4c7.257 0 13 4 14.699 2 .197-.323.301-.657.301-1 0-2-6.716-5-15-5C9.716 0 3 3 3 5c0 .343.104.677.301 1C5 8 10.743 4 18 4z\"/><path fill=\"#FFCC4D\" d=\"M18 3C11.787 3 7.384 4.81 5.727 5.618c-.477.233-.539.84-.415 1.278S16 34 16 34s.896 2 2 2 2-2 2-2L30.704 6.779s.213-.842-.569-1.229C28.392 4.689 24.047 3 18 3z\"/><g fill=\"#BE1931\"><path d=\"M18 31a4 4 0 0 0-4-4c-.254 0-.5.029-.741.075L16 34s.071.14.19.342A3.992 3.992 0 0 0 18 31zm-1-11a4 4 0 0 0-4-4c-1.426 0-2.67.752-3.378 1.876l2.362 5.978A3.97 3.97 0 0 0 13 24c2.208 0 4-1.792 4-4z\"/><circle cx=\"16\" cy=\"8\" r=\"4\"/><path d=\"M25 9a4 4 0 0 0 0 8c.682 0 1.315-.187 1.877-.488l1.89-4.806C28.227 10.135 26.752 9 25 9zm-6 16a3.992 3.992 0 0 0 3.019 3.864l2.893-7.357A3.954 3.954 0 0 0 23 21c-2.208 0-4 1.792-4 4zm-9-13a4 4 0 0 0-4-4c-.087 0-.169.02-.255.026.55 1.412 1.575 4.016 2.775 7.057C9.416 14.349 10 13.248 10 12z\"/></g></svg>","1f468":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#FFDC5D\" d=\"M8 19c0 2.209-1.119 4-2.5 4S3 21.209 3 19s1.119-4 2.5-4S8 16.791 8 19zm25 0c0 2.209-1.119 4-2.5 4S28 21.209 28 19s1.119-4 2.5-4 2.5 1.791 2.5 4z\"/><path fill=\"#FFDC5D\" d=\"M5 20.562c0-8.526 5.82-15.438 13-15.438s13 6.912 13 15.438S25.18 36 18 36 5 29.088 5 20.562z\"/><path fill=\"#662113\" d=\"M13 20a1 1 0 0 1-1-1v-2a1 1 0 0 1 2 0v2a1 1 0 0 1-1 1zm10 0a1 1 0 0 1-1-1v-2a1 1 0 1 1 2 0v2a1 1 0 0 1-1 1z\"/><path fill=\"#C1694F\" d=\"M19 24h-2a1 1 0 1 1 0-2h2a1 1 0 1 1 0 2z\"/><path fill=\"#FFAC33\" d=\"m25.274 27.038-3.294-.941c.003-.034.02-.063.02-.097a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1c0 .034.016.063.019.097l-3.294.941a1 1 0 0 0 .55 1.924l1.931-.552a.993.993 0 0 0-.1 1.037.998.998 0 0 0 1.341.448l1.577-.788a.98.98 0 0 0 .529.788 1.003 1.003 0 0 0 1.342-.448l.105-.211.105.211a1 1 0 0 0 1.342.448.982.982 0 0 0 .529-.788l1.576.788a1 1 0 0 0 1.343-.448.993.993 0 0 0-.1-1.037l1.931.552a1.001 1.001 0 0 0 .548-1.924zM18 0c8.615 0 14 6.358 14 11.656 0 5.298-1.077 7.417-2.154 5.298l-2.153-4.238s-6.462 0-8.615-2.12c0 0 3.23 6.358-3.231 0 0 0 1.077 4.239-5.385-1.06 0 0-3.23 2.12-4.308 7.417C5.855 18.423 4 16.954 4 11.656 4 6.357 8.308 0 18 0z\"/></svg>","1f407":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#99AAB5\" d=\"M9 11C9 6.858 7 0 8 0s7 4 5 11c-1.138 3.983-.896 4-2 4s-2 .142-2-4z\"/><path fill=\"#F4ABBA\" d=\"M9.55 11.704c0-3.414-1.297-9.065-.648-9.065.648 0 4.538 3.296 3.241 9.065-.738 3.282-.581 3.296-1.297 3.296s-1.296.117-1.296-3.296z\"/><path fill=\"#99AAB5\" d=\"M4.789 12.375C3.726 8.372.033 2.256 1 2c.966-.257 7.792 2.07 7.655 9.349-.078 4.142.161 4.096-.907 4.379-1.068.283-1.897.65-2.959-3.353z\"/><path fill=\"#F4ABBA\" d=\"M5.5 12.914c-.875-3.299-3.579-8.429-2.952-8.595.627-.167 5.232 2.022 5.458 7.93.129 3.361.285 3.335-.407 3.519-.692.183-1.223.445-2.099-2.854z\"/><circle cx=\"32.5\" cy=\"28.5\" r=\"3.5\" fill=\"#CCD6DD\"/><path fill=\"#99AAB5\" d=\"M30.733 31.736C32.227 30.354 33 28.218 33 25c0-7.18-6.82-11-14-11-2.057 0-3.829.157-5.323.54C12.592 13.41 10.817 13 8.4 13 4.136 13 0 17.069 0 21.333c0 4.13 3.88 4.637 7.999 4.664L8 26c3 5 1 10 3 10 1.588 0 1.914-2.217 1.981-4.375a14.873 14.873 0 0 0 3.531 1.577C15.635 33.726 15 34.271 15 34.5c0 1.381 2 1.5 5 1.5 5.522 0 13 0 11-4a.712.712 0 0 0-.267-.264z\"/><circle cx=\"6\" cy=\"18\" r=\"1\" fill=\"#292F33\"/><path fill=\"#F4ABBA\" d=\"M2 21c0 1.104-.5 2-1 2s-1-.896-1-2 .448-1 1-1 1-.104 1 1z\"/></svg>","1f418":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#99AAB5\" d=\"M34.453 15.573c-.864-7.3-5.729-10.447-13.93-10.447-.391 0-.763.017-1.139.031-.013-.01-.022-.021-.035-.031C14.655 1.605 4.091 2.779 1.745 6.3c-3.255 4.883-1.174 22.3 0 24.646 1.173 2.35 4.694 3.521 5.868 2.35 1.174-1.176 0-1.176-1.173-3.521-.85-1.701-.466-5.859.255-8.471.028.168.068.322.1.486.39 2.871 1.993 7.412 1.993 9.744 0 3.564 2.102 4.107 4.694 4.107 2.593 0 4.695-.543 4.695-4.107 0-.24-.008-.463-.012-.695.757.064 1.535.107 2.359.107.497 0 .977-.016 1.448-.039-.004.209-.013.41-.013.627 0 3.564 2.103 4.107 4.694 4.107 2.593 0 4.695-.543 4.695-4.107 0-1.801 1.192-4.625 2.039-6.982.159-.354.291-.732.42-1.117.118 1.307.193 2.706.193 4.206a1 1 0 1 0 2 0c0-5.153-.771-9.248-1.547-12.068z\"/><path fill=\"#66757F\" d=\"M19.35 5.126S23 10.641 20 15.641c-3 5-7.838 5-11 5-2 0-1 2 0 2 1.414 0 8.395 1.211 12-6 3-6-1.65-11.515-1.65-11.515z\"/><circle cx=\"6.5\" cy=\"14.141\" r=\"1.5\" fill=\"#292F33\"/></svg>","1f4b0":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#FDD888\" d=\"M31.898 23.938C31.3 17.32 28 14 28 14l-6-8h-8l-6 8s-1.419 1.433-2.567 4.275C3.444 18.935 2 20.789 2 23a4.97 4.97 0 0 0 1.609 3.655A4.943 4.943 0 0 0 3 29c0 1.958 1.136 3.636 2.775 4.456C7.058 35.378 8.772 36 10 36h16c1.379 0 3.373-.779 4.678-3.31C32.609 31.999 34 30.17 34 28a4.988 4.988 0 0 0-2.102-4.062zM18 6c.55 0 1.058-.158 1.5-.416.443.258.951.416 1.5.416 1.657 0 4-2.344 4-4 0 0 0-2-2-2-.788 0-1 1-2 1s-1-1-3-1-2 1-3 1-1.211-1-2-1c-2 0-2 2-2 2 0 1.656 2.344 4 4 4 .549 0 1.057-.158 1.5-.416.443.258.951.416 1.5.416z\"/><path fill=\"#BF6952\" d=\"M24 6a1 1 0 0 1-1 1H13a1 1 0 0 1 0-2h10a1 1 0 0 1 1 1z\"/><path fill=\"#67757F\" d=\"M23.901 24.542c0-4.477-8.581-4.185-8.581-6.886 0-1.308 1.301-1.947 2.811-1.947 2.538 0 2.99 1.569 4.139 1.569.813 0 1.205-.493 1.205-1.046 0-1.284-2.024-2.256-3.965-2.592V12.4c0-.773-.65-1.4-1.454-1.4-.805 0-1.456.627-1.456 1.4v1.283c-2.116.463-3.937 1.875-3.937 4.176 0 4.299 8.579 4.125 8.579 7.145 0 1.047-1.178 2.093-3.111 2.093-2.901 0-3.867-1.889-5.045-1.889-.574 0-1.087.464-1.087 1.164 0 1.113 1.938 2.451 4.603 2.824l-.001.01v1.398c0 .772.652 1.4 1.456 1.4.804 0 1.455-.628 1.455-1.4v-1.398c0-.017-.008-.03-.009-.045 2.398-.43 4.398-1.932 4.398-4.619z\"/></svg>","1f9c2":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#66757F\" d=\"M26 4c0 3-3.582 6-8 6s-8-3-8-6c0-4.418 6-4 8-4s8-.418 8 4z\"/><path fill=\"#CCD6DD\" d=\"M24.306 12H11.694a2 2 0 0 0-1.973 1.671l-3.333 20A2 2 0 0 0 8.361 36h19.278a2 2 0 0 0 1.973-2.329l-3.333-20A2.001 2.001 0 0 0 24.306 12z\"/><path fill=\"#F5F8FA\" d=\"M19.344 14h-6.802a.999.999 0 0 0-.986.836l-3 18A.998.998 0 0 0 9.541 34h10.427l-.624-20zm5.101.836a1 1 0 0 0-.986-.836h-2.413l.909 20h4.505a1 1 0 0 0 .986-1.164l-3.001-18z\"/><ellipse cx=\"15\" cy=\"1.5\" fill=\"#CCD6DD\" rx=\"1.2\" ry=\".6\"/><ellipse cx=\"21\" cy=\"1.5\" fill=\"#CCD6DD\" rx=\"1.2\" ry=\".6\"/><ellipse cx=\"18\" cy=\"3.5\" fill=\"#CCD6DD\" rx=\"1.2\" ry=\".6\"/><path fill=\"#66757F\" d=\"M25 12H11V9.528c0-.844.684-1.262 1.528-1.262h10.944c.844 0 1.528.418 1.528 1.262V12z\"/><path fill=\"#CCD6DD\" d=\"M23.472 8H12.528c-.657 0-1.213.417-1.429 1H24.9c-.215-.583-.77-1-1.428-1zM11 10h14v1H11zm0 2h14v.5H11z\"/></svg>","1f415":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#D99E82\" d=\"M31.034 14.374c3.508-.65 3.587-6.297-.051-6.254-2.847.034-2.56 2.795-2.945 2.252-.748-1.055-.989-3.769 1.862-4.894 2.461-.971 5.846.996 6.063 4.591.139 2.302-1.297 6.554-6.453 5.846-7.222-.991-1.983-.892 1.524-1.541z\"/><path fill=\"#C1694F\" d=\"M10.321 21.935s1.016 2.352.676 8.242c-.061 1.057-.209 2.136-.242 3.022-1.812 0-1.652 2.064-1.268 2.064h2.902c.683 0 1.893-3.438 2.212-8.209.319-4.772-4.28-5.119-4.28-5.119zm11.89-.331s.575 3.528 3.651 6.413c.257 1.163.769 4.232.949 5.195-1.889 0-1.282 2.047-.731 2.047h2.646c.951 0 1.092-3.442.206-7.694-.885-4.251-6.721-5.961-6.721-5.961z\"/><path fill=\"#D99E82\" d=\"M32.202 15.654c-1.253-3.752-7.214-3.628-13.997-2.765-3.055.389-3.64-4.453-3.64-5.286 0-3.626-3.244-5.455-6.496-4.229-.779.293-1.402 1.33-1.754 1.872-1.977 3.037-4.658.015-4.917 2.822-.313 3.395 1.721 4.534 5.051 4.821 1.892.163 3.459 1.095 3.871 5.044.154 1.472-.295 5.644 2.388 7.076.78 2.959 1.836 6.615 2.25 8.475-2.252.476-1.341 2.179-1.341 2.179s3.151-.043 3.836-.043c.814 0 .191-5.976-.935-9.787 4.764.043 7.828-1.337 8.799-1.762 1.028 2.96 4.152 3.633 4.851 4.892.433.78 1.878 3.383 2.001 4.496-1.602.52-1.091 1.732-.909 2.122 1.083-.043 3.22-.043 3.498-.043 1.11 0-1.137-6.904-2.083-8.713-1.082-2.071.781-7.419-.473-11.171z\"/><path fill=\"#F4C7B5\" d=\"M16.266 24.464c.044.371.141.891.253 1.369 4.764.043 7.828-1.337 8.799-1.762-.215-.78-.23-1.27-.171-1.538-3.394.557-4.548 2.205-8.881 1.931zM6.449 12.889c1.892.163 2.425 1.069 2.838 5.018.154 1.472.739 5.67 3.421 7.102-.72-2.788-1.959-12.388-6.259-12.12z\"/><path fill=\"#F4C7B5\" d=\"M3.153 6.665c-2.793 0-1.909.526-2.002 1.692-.093 1.166-.074 2.976.776 3.929 1.127 1.262 3.858 1.266 5.215.277s-.424-5.898-3.989-5.898z\"/><path fill=\"#272B2B\" d=\"M2.503 8.326c-.109.762-.494 1.192-.879 1.133C.864 9.342.232 8.372.232 7.603s.624-.963 1.392-.928c1.043.048 1.002.788.879 1.651z\"/><path fill=\"#662113\" d=\"M15.167 9.026c.348 2.515-1.157 2.898-2.383 2.898s-3.054-1.25-2.748-3.77c.134-1.107.555-2.193.809-3.175.336-1.303 1.199-1.732 1.894-1.367 1.665.874 2.203 3.797 2.428 5.414z\"/><circle cx=\"8.069\" cy=\"6.675\" r=\".928\" fill=\"#292F33\"/><path fill=\"#C1694F\" d=\"M19.035 12.789c.073 1.532.906 3.178 2.733 3.663 1.901.505 4.12.127 4.67-2.475.091-.43.13-1.224.073-1.514-2.151-.179-4.73 0-7.476.326z\"/><circle cx=\"3.053\" cy=\"10.503\" r=\".488\" fill=\"#D99E82\"/><circle cx=\"3.695\" cy=\"9.804\" r=\".269\" fill=\"#D99E82\"/><circle cx=\"4.1\" cy=\"10.503\" r=\".269\" fill=\"#D99E82\"/></svg>","1f980":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#A0041E\" d=\"M6.96 20.637c.068.639-.543 1.228-1.368 1.315-.824.089-1.547-.357-1.615-.995-.068-.639.544-1.227 1.368-1.314.824-.089 1.547.356 1.615.994zm2.087 2.717c.125.818-1.756 2.544-2.576 2.669a1.499 1.499 0 0 1-1.708-1.257c-.125-.818.58-1.14 1.398-1.265.819-.124 2.761-.965 2.886-.147zm1.783 2.104c.173.81-1.628 3.927-2.438 4.1-.811.173-1.645.146-1.817-.665-.173-.81.306-1.688 1.116-1.861.81-.174 2.966-2.384 3.139-1.574zm3.853.858c.165.811-1.338 4.354-2.15 4.519-.812.165-1.439.451-1.604-.36-.165-.812.261-1.975 1.006-2.58.644-.523 2.584-2.39 2.748-1.579z\"/><path fill=\"#A0041E\" d=\"M3.925 18.869c.607.715 1.18 1.23.464 1.835-.716.606-1.747.162-2.354-.554-.605-.715-2.239-3.42-1.524-4.025.717-.606 2.809 2.029 3.414 2.744zm.33 4.88c.892.295 1.857.801 1.563 1.691-.294.891-1.328.991-2.219.698-.889-.295-3.772-1.691-3.478-2.581.295-.89 3.244-.102 4.134.192zm1.214 4.532c.905-.253 1.907-.283 2.159.619.252.903-.282 1.535-1.186 1.787-.902.251-4.342.727-4.594-.176-.251-.905 2.718-1.98 3.621-2.23zm4.348 3.188c.084-.937.644-1.669 1.577-1.585.934.085 1.258 1.025 1.173 1.96-.085.934.147 3.562-1.715 4.016-.912.221-1.121-3.46-1.035-4.391zM29.04 20.637c-.068.639.543 1.228 1.367 1.315.824.089 1.547-.357 1.615-.995.068-.639-.544-1.227-1.367-1.314-.824-.089-1.547.356-1.615.994zm-2.087 2.717c-.125.818 1.757 2.544 2.575 2.669.819.125 1.584-.438 1.709-1.257s-.58-1.14-1.398-1.265c-.819-.124-2.761-.965-2.886-.147zm-1.783 2.104c-.173.81 1.628 3.927 2.438 4.1.81.173 1.644.146 1.816-.665.174-.81-.305-1.688-1.115-1.861-.81-.174-2.966-2.384-3.139-1.574zm-3.853.858c-.166.811 1.338 4.354 2.149 4.519.812.165 1.438.451 1.604-.36.164-.812-.262-1.975-1.007-2.58-.642-.523-2.582-2.39-2.746-1.579z\"/><path fill=\"#A0041E\" d=\"M32.075 18.869c-.607.715-1.18 1.23-.465 1.835.716.606 1.747.162 2.354-.554.605-.715 2.239-3.42 1.523-4.025-.715-.606-2.807 2.029-3.412 2.744zm-.33 4.88c-.892.295-1.857.801-1.562 1.691.293.891 1.328.991 2.219.698.889-.295 3.771-1.691 3.477-2.581-.294-.89-3.244-.102-4.134.192zm-1.215 4.532c-.904-.253-1.906-.283-2.158.619-.252.903.282 1.535 1.185 1.787.902.251 4.343.727 4.594-.177.252-.904-2.717-1.979-3.621-2.229zm-4.347 3.188c-.084-.937-.645-1.669-1.577-1.585-.935.085-1.258 1.025-1.173 1.96.084.934-.147 3.562 1.715 4.016.912.221 1.121-3.46 1.035-4.391zM3.148 13.878a1.696 1.696 0 1 1 3.1-1.384c.381.855 2.651 5.612 1.795 5.994-.855.382-4.513-3.755-4.895-4.61z\"/><path fill=\"#A0041E\" d=\"M3.994 12.034c1.221 2.956 8.341-3.341 8.803-6.281.462-2.939-.308-4.201-.694-4.5-.386-.299.144 1.435-1.187 3.306-1.053 1.482-7.766 5.434-6.922 7.475zm28.858 1.844a1.699 1.699 0 0 0-3.101-1.384c-.381.855-2.65 5.612-1.794 5.994.855.382 4.513-3.755 4.895-4.61z\"/><path fill=\"#A0041E\" d=\"M32.007 12.034c-1.222 2.956-8.341-3.341-8.804-6.281-.461-2.939.309-4.201.694-4.5.386-.299-.144 1.435 1.187 3.306 1.054 1.482 7.766 5.434 6.923 7.475z\"/><path fill=\"#BE1931\" d=\"M6 22c0-2 2-10 12-10s12 8 12 10c-5 3-5.373 7-12 7s-6-4-12-7zm-1.677-9.777c-3.153.543-.358-8.141 1.883-10.099C8.446.166 10.863.207 11.321.374s-1.174 2.595-1.75 4.178c-.293.803-3.072 7.296-5.248 7.671zm27.354 0c3.152.543.358-8.141-1.882-10.099C27.555.166 25.139.207 24.68.374c-.459.167 1.174 2.595 1.75 4.178.293.803 3.071 7.296 5.247 7.671z\"/><path fill=\"#A0041E\" d=\"M17.032 12.136c.335 1.339-.045 1.588-.849 1.789-.804.201-1.727.278-2.061-1.061-.335-1.339.045-2.588.849-2.789.803-.201 1.726.721 2.061 2.061zm4.846.728c-.335 1.34-1.258 1.262-2.061 1.061-.804-.201-1.184-.45-.849-1.789.335-1.34 1.258-2.262 2.062-2.061.803.2 1.183 1.449.848 2.789z\"/><circle cx=\"14.5\" cy=\"9.5\" r=\"1.5\" fill=\"#292F33\"/><circle cx=\"21.5\" cy=\"9.5\" r=\"1.5\" fill=\"#292F33\"/><path fill=\"#DD2E44\" d=\"M9.053 21.529c-.14.236-3.053.732-2.303-.731s2.443.497 2.303.731z\"/><path fill=\"#DD2E44\" d=\"M9.891 20.124c-.218.225-3.188.391-1.922-1.404 1.265-1.793 2.234 1.082 1.922 1.404z\"/><path fill=\"#DD2E44\" d=\"M11.657 18.66c-.378.231-3.471-.501-1.407-1.932 1.872-1.296 1.906 1.626 1.407 1.932z\"/><path fill=\"#DD2E44\" d=\"M14.102 17.427c-1.008.299-3.378-1.302-.881-2.141 2.498-.839 1.889 1.842.881 2.141zm12.754 4.102c.141.235 3.053.731 2.303-.731-.75-1.463-2.443.497-2.303.731z\"/><path fill=\"#DD2E44\" d=\"M26.019 20.124c.218.225 3.188.391 1.922-1.404-1.266-1.793-2.235 1.082-1.922 1.404z\"/><path fill=\"#DD2E44\" d=\"M24.253 18.66c.378.231 3.471-.501 1.406-1.932-1.872-1.296-1.906 1.626-1.406 1.932z\"/><path fill=\"#DD2E44\" d=\"M21.808 17.427c1.008.299 3.378-1.302.881-2.141-2.499-.839-1.89 1.842-.881 2.141z\"/><path fill=\"#A0041E\" d=\"M26.849 16.25c0 .414-2.189-2.25-8.849-2.25-6.661 0-8.848 2.664-8.848 2.25 0-.414 2.754-3.75 8.848-3.75 6.094 0 8.849 3.336 8.849 3.75z\"/><path fill=\"#DD2E44\" d=\"M10.793 24.433c0-.414 1.782 2.25 7.207 2.25s7.208-2.664 7.208-2.25c0 .414-2.244 3.75-7.208 3.75s-7.207-3.336-7.207-3.75z\"/></svg>","1f426":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#FFAC33\" d=\"M8.916 12.88c-.111 1.652 1.768 3.126-.712 2.959-2.48-.167-7.836-2.533-7.768-3.53s3.708-2.757 6.188-2.59c2.48.166 2.404 1.508 2.292 3.161zm20.122 16.049a.966.966 0 0 0-.564.095c-2.325.232-3.225-1.885-3.225-1.885-.439-.336-.981-2.009-1.589-1.215l.187 1.402c.187 1.402 2.57 3.224 2.57 3.224l-1.215 1.589a1 1 0 1 0 1.589 1.215l.673-.88-.039.249a1 1 0 1 0 1.976.314l.47-2.963a1.003 1.003 0 0 0-.833-1.145zm-6.278.623a.984.984 0 0 0-.572.018c-2.335-.082-2.944-2.3-2.944-2.3-.39-.392-.703-2.123-1.412-1.417l-.003 1.414c-.003 1.414 2.115 3.539 2.115 3.539l-1.417 1.412a.999.999 0 1 0 1.411 1.417l.785-.782-.073.242a1 1 0 0 0 1.916.576l.862-2.873a.996.996 0 0 0-.668-1.246z\"/><path fill=\"#DD2E44\" d=\"M35.009 6.729c-.383-.17-.758-.057-1.05.244-.054.056-4.225 6.306-14.532 4.944-.34-.045 3.139 11.968 3.199 11.962.124-.014 3.07-.368 6.14-2.553 2.818-2.005 6.284-5.991 6.797-13.598.028-.418-.171-.828-.554-.999z\"/><path fill=\"#DD2E44\" d=\"M34.477 21.108c-.204-.336-.59-.56-.979-.471-1.293.295-3.197.543-4.53.453-6.357-.428-9.361-4.129-9.392-4.16-.275-.282.466 11.552.816 11.576 9.194.62 13.862-6.027 14.057-6.31.222-.326.233-.751.028-1.088z\"/><path fill=\"#DD2E44\" d=\"M24.586 19.016c-.371 5.51 1.316 9.861-4.194 9.489-5.51-.371-10.145-4.92-9.774-10.431s14.34-4.568 13.968.942z\"/><path fill=\"#DD2E44\" d=\"M23.257 12.412c-.353 5.235-3.922 9.257-9.156 8.904-5.235-.353-9.193-4.882-8.84-10.117.353-5.235 4.832-8.444 10.067-8.091 4.001.269 8.24 4.683 7.929 9.304z\"/><circle cx=\"10.67\" cy=\"8.989\" r=\"2\" fill=\"#292F33\"/><path fill=\"#A0041E\" d=\"M18.179 16.645s7.63 5.648 12.387-4.459c.396-.842 1.685.793.099 4.162s-8.175 6.44-12.04 1.536c-.815-1.035-.446-1.239-.446-1.239z\"/><path fill=\"#DD2E44\" d=\"M15.327 3.107s6.246.254 7.798-.477.136 2.932-3.262 3.789-4.536-3.312-4.536-3.312z\"/><path fill=\"#DD2E44\" d=\"M17.428 5.788s4.501.136 6.054-.594.136 2.932-3.262 3.789c-3.399.857-2.792-3.195-2.792-3.195z\"/></svg>","1f34e":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#DD2E44\" d=\"M24 7c-3 0-3 1-6 1s-3-1-6-1c-4 0-9 2-9 9 0 11 6 20 10 20 3 0 3-1 5-1s2 1 5 1c4 0 10-9 10-20 0-7.001-5-9-9-9z\"/><path fill=\"#77B255\" d=\"M19 7s3-4 8-4c4 0 6 2 6 2s-4 3-7 3-7-1-7-1z\"/><path fill=\"#662113\" d=\"M18 10a1 1 0 0 1-1-1c0-3.441 1.2-6.615 3.293-8.707a.999.999 0 1 1 1.414 1.414C19.986 3.427 19 6.085 19 9a1 1 0 0 1-1 1z\"/></svg>","1f36a":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#DA9F83\" d=\"M34.966 17.87c.414 4.649-2.082 8.731-4.831 12.206-2.304 2.554-5.602 3.631-8.901 4.285-3.198 1.089-6.766.739-9.716-.895-1.034-.43-2.248-.559-3.167-1.176-2.879-1.846-4.524-4.927-5.779-8.029-1.627-2.916-1.74-6.483-1.414-9.742.219-1.107.967-2.032 1.388-3.051.729-2.127 1.916-3.963 3.569-5.475.786-.787 1.377-1.823 2.303-2.444.919-.617 2.103-.758 3.137-1.188 1.016-.422 1.968-1.08 3.072-1.299 1.072-.213 2.201.106 3.335.106 2.235-.056 4.482.148 6.575.789 1.034.43 1.781 1.38 2.7 1.997.926.622 1.999 1.04 2.784 1.827 1.603 1.566 2.984 3.411 3.94 5.446.65 2.109.957 4.389 1.005 6.643z\"/><path fill=\"#8A4B38\" d=\"M22.638 16.947a2.245 2.245 0 0 1 1.386 4.271c-1.181.384-3.871.201-4.255-.978-.383-1.181 1.687-2.911 2.869-3.293zm8.57-.672a1.069 1.069 0 1 1-1.638-1.377c.381-.451 1.514-1.057 1.966-.677.453.381.053 1.601-.328 2.054zm-22-7A1.069 1.069 0 1 1 7.57 7.898c.381-.451 1.514-1.057 1.966-.677.453.381.053 1.601-.328 2.054zm12.093-1.894a1.607 1.607 0 1 1 1.732-2.71c.749.479 1.872 2.05 1.394 2.798-.48.75-2.377.392-3.126-.088zm-7.926 6.217a2.145 2.145 0 1 1 3.869-1.856c.513 1.07.682 3.643-.387 4.154-1.071.514-2.971-1.227-3.482-2.298zm1.024 14.099a1.92 1.92 0 0 1 2.672-.492c.874.605 1.094 1.801.49 2.675s-2.528 2.147-3.4 1.544c-.875-.604-.366-2.854.238-3.727zm10.013-.406a1.473 1.473 0 1 1 1.586-2.481c.686.438 1.715 1.878 1.276 2.562-.438.688-2.176.359-2.862-.081zM5.536 18.42a2.069 2.069 0 1 1 3.084 2.759c-.763.854-2.992 1.955-3.843 1.191-.854-.763-.005-3.099.759-3.95z\"/></svg>","1f416":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#F4ABBA\" d=\"M33.738 20.368c-.799-5.543-5.186-9.78-12.562-9.78-.293 0-.621.012-.964.03a25.54 25.54 0 0 0-4.399.56 34.02 34.02 0 0 0-2.253.514c-.775-1.051-2.342-2.163-2.736-2.163-.512 0-.038 1.871-.006 3.052-.88.349-1.685.742-2.347 1.183-3.177 2.118-3.177 3.177-6.838 3.177-1.632 0-1.588 1.658-1.588 3.705 0 2.046-.044 2.618 1.588 3.707 2.183 1.456 4.731 3.612 7.952 5.386C11.608 32.886 9.91 36 11.648 36c1.226 0 2.807-1.964 3.647-3.944 1.788.474 3.732.769 5.881.769 1.142 0 2.204-.089 3.201-.245.272 1.944-.16 3.42 1.035 3.42 1.555 0 6.998-4.994 8.218-11.29.06-.287.103-.582.142-.882.012-.09.028-.18.038-.271.021-.199.03-.404.041-.608 1.046.275 2.149.693 2.149-.175 0-.705-1.119-1.715-2.262-2.406z\"/><path fill=\"#292F33\" d=\"M10.588 16.941a1.06 1.06 0 1 1-2.119 0 1.06 1.06 0 0 1 2.119 0z\"/></svg>","1f3e2":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#DAC8B1\" d=\"M34 13a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2zm-22 0a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2z\"/><path fill=\"#F1DCC1\" d=\"M36 34a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V13a2 2 0 0 1 2-2h32a2 2 0 0 1 2 2v21z\"/><path fill=\"#DAC8B1\" d=\"M22 9V7c0-.738-.404-1.376-1-1.723V5a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v.277c-.595.347-1 .985-1 1.723v2h-1v27h10V9h-1z\"/><path fill=\"#55ACEE\" d=\"M14 7h2v2h-2zm6 0h2v2h-2zm-3 0h2v2h-2z\"/><path fill=\"#3B88C3\" d=\"M15 15h2v14h-2zm4 0h2v14h-2z\"/><path fill=\"#55ACEE\" d=\"M24 17h2v12h-2zm4 0h2v12h-2zm4 0h2v12h-2zM2 17h2v12H2zm4 0h2v12H6zm4 0h2v12h-2zM2 30h2v2H2zm4 0h2v2H6zm4 0h2v2h-2z\"/><path fill=\"#3B88C3\" d=\"M15 30h2v2h-2zm4 0h2v2h-2z\"/><path fill=\"#55ACEE\" d=\"M24 30h2v2h-2zm4 0h2v2h-2zm4 0h2v2h-2z\"/><path fill=\"#66757F\" d=\"M2 33h2v3H2zm4 0h2v3H6zm4 0h2v3h-2zm5 0h2v3h-2zm4 0h2v3h-2zm5 0h2v3h-2zm4 0h2v3h-2zm4 0h2v3h-2z\"/></svg>","1f6bf":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#66757F\" d=\"M31.543 17.53a2 2 0 0 0-.01-2.817L17.977 1.156a2 2 0 0 0-2.829 0l-3 3a2 2 0 0 0 0 2.829l13.556 13.556a2 2 0 0 0 2.829 0l.182-.182c1.937 1.949 3.223 3.834 3.223 6.641v6.707a2 2 0 0 0 4 0V27c0-4.43-2.21-7.273-4.395-9.47z\"/><path fill=\"#99AAB5\" d=\"M32.104 20.971c-.781.78-2.048.78-2.829 0L11.718 3.414A2 2 0 0 1 14.547.585l17.557 17.556c.78.782.78 2.049 0 2.83z\"/><path fill=\"#55ACEE\" d=\"M17.414 15.586a.999.999 0 0 1 0 1.414L1.708 32.707a1 1 0 1 1-1.415-1.414L16 15.586a.999.999 0 0 1 1.414 0zm-3-3a.999.999 0 0 1 0 1.414L1.708 26.707a1 1 0 1 1-1.415-1.414L13 12.586a.999.999 0 0 1 1.414 0zm-3-3a.999.999 0 0 1 0 1.414L2 20.414A1 1 0 1 1 .585 19L10 9.586a.999.999 0 0 1 1.414 0zm9 9a.999.999 0 0 1 0 1.414L7.708 32.707a1 1 0 1 1-1.415-1.414L19 18.586a.999.999 0 0 1 1.414 0zm3 3a.999.999 0 0 1 0 1.414L14 32.414A1 1 0 1 1 12.585 31L22 21.586a.999.999 0 0 1 1.414 0z\"/></svg>","2702":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#DD2E44\" d=\"M16.806 10.675c-.92-2.047-2.003-4.066-3.026-6.26-.028-.068-.051-.138-.082-.206-.064-.142-.137-.277-.208-.413l-.052-.111-.002.003C11.798.698 8.343-.674 5.46.621 2.414 1.988 1.164 5.813 2.67 9.163c1.505 3.351 5.194 4.957 8.24 3.589.106-.047.205-.105.306-.159 1.935.438 1.994 1.877 1.994 1.877s4.618-1.521 3.596-3.795zM4.876 8.173c-.958-2.133-.252-4.527 1.575-5.347 1.826-.822 4.084.242 5.042 2.374.958 2.132.253 4.526-1.573 5.346-1.828.821-4.087-.241-5.044-2.373z\"/><path fill=\"#99AAB5\" d=\"M26.978 34.868c1.163-.657 2.187-2.474 1.529-3.638L16.754 10.559c-1.103.496-2.938 2.313-3.544 3.912l13.768 20.397z\"/><path fill=\"#DD2E44\" d=\"M30.54.62c-2.882-1.295-6.338.077-7.976 3.067l-.003-.003-.053.112c-.071.135-.145.27-.208.412-.03.068-.053.137-.081.206-1.023 2.194-2.107 4.213-3.026 6.26-1.021 2.274 3.597 3.796 3.597 3.796s.059-1.439 1.993-1.877c.102.054.2.111.307.159 3.045 1.368 6.733-.238 8.24-3.589 1.505-3.35.255-7.175-2.79-8.543zm.584 7.553c-.959 2.132-3.216 3.194-5.044 2.373-1.826-.82-2.531-3.214-1.572-5.346.956-2.132 3.214-3.195 5.041-2.374 1.827.82 2.532 3.214 1.575 5.347z\"/><path fill=\"#CCD6DD\" d=\"M9.022 34.868c-1.163-.657-2.187-2.474-1.529-3.638l11.753-20.671c1.103.496 2.938 2.313 3.544 3.912L9.022 34.868z\"/><path fill=\"#99AAB5\" d=\"M19.562 17.396a1.563 1.563 0 1 1-3.126-.002 1.563 1.563 0 0 1 3.126.002z\"/></svg>","1f442":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#FFDC5D\" d=\"M31 14c-1 6-5 8-6 13-1.606 8.034-6.267 9-11 9-7.75 0-3.856-7.568-7-17-3-9-2.716-15.899 7-18 9.25-2 18.634 3.194 17 13z\"/><path fill=\"#EF9645\" d=\"M23.999 22a1 1 0 0 1-.831-1.555c.491-.737.968-1.34 1.429-1.923C25.992 16.756 27 15.481 27 12c0-2.21-.782-3.975-2.323-5.246-2.193-1.806-5.827-2.486-9.485-1.773-1.861.363-3.194 1.215-4.074 2.604-2.061 3.253-.827 8.243-.814 8.293a1 1 0 1 1-1.938.492c-.061-.238-1.454-5.883 1.063-9.856 1.174-1.853 2.984-3.029 5.381-3.497 4.227-.825 8.496.015 11.14 2.192C27.944 6.855 29 9.203 29 12c0 4.175-1.377 5.917-2.835 7.763-.436.552-.887 1.122-1.333 1.792a.998.998 0 0 1-.833.445z\"/><path fill=\"#EF9645\" d=\"M11.585 26.917a1 1 0 0 1-.896-.553c-.551-1.103-.367-1.995-.116-2.549.545-1.202 1.916-1.935 2.924-2.199 1.997-.668 2.975-3.34 2.442-5.181-.572-1.974-2.651-2.673-5.701-1.922a1 1 0 0 1-.479-1.941c4.914-1.214 7.407.914 8.1 3.308.798 2.755-.564 6.577-3.794 7.653-.588.156-1.434.585-1.672 1.109-.068.149-.132.396.083.828a1 1 0 0 1-.891 1.447z\"/></svg>","1fa91":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#A4523A\" d=\"M12 20c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2s2-.9 2-2V22c0-1.1-.9-2-2-2zm18 0c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2s2-.9 2-2V22c0-1.1-.9-2-2-2z\"/><path fill=\"#C1694F\" d=\"M13 2h16v8H13z\"/><path fill=\"#C1694F\" d=\"M16 9h2v13h-2zm4 0h2v13h-2zm4 0h2v13h-2zM7 23c-1.1 0-2 .9-2 2v9c0 1.1.9 2 2 2s2-.9 2-2v-9c0-1.1-.9-2-2-2z\"/><path fill=\"#C1694F\" d=\"M25 21c-1.1 0-2 .9-2 2v11c0 1.1.9 2 2 2s2-.9 2-2V23c0-1.1-.9-2-2-2zM12 0c-1.1 0-2 .9-2 2v20h4V2c0-1.1-.9-2-2-2zm18 0c-1.1 0-2 .9-2 2v20h4V2c0-1.1-.9-2-2-2z\"/><path fill=\"#A4523A\" d=\"M14 2h1v8h-1zm14 8h-1V2h1z\"/><path fill=\"#D99E82\" d=\"M30.769 20H10.341c-.223 0-.442.061-.633.175l-5.954 3.041s22.726 2.418 24.726 2.418l3.029-2.265c.309-.232.491-.597.491-.985v-1.153A1.23 1.23 0 0 0 30.769 20z\"/><path fill=\"#A4523A\" d=\"M16 10h2v1h-2zM5 26h4v1H5zm18 0h4v1h-4zm-3-16h2v1h-2zm4 0h2v1h-2z\"/><path fill=\"#C1694F\" d=\"M27.44 26H4.56C3.698 26 3 25.328 3 24.5S3.698 23 4.56 23h22.88c.862 0 1.56.672 1.56 1.5s-.698 1.5-1.56 1.5z\"/></svg>","23f0":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#FFCC4D\" d=\"M20 6.042c0 1.112-.903 2.014-2 2.014s-2-.902-2-2.014V2.014C16 .901 16.903 0 18 0s2 .901 2 2.014v4.028z\"/><path fill=\"#FFAC33\" d=\"M9.18 36c-.224 0-.452-.052-.666-.159a1.521 1.521 0 0 1-.667-2.027l8.94-18.127c.252-.512.768-.835 1.333-.835s1.081.323 1.333.835l8.941 18.127a1.52 1.52 0 0 1-.666 2.027 1.482 1.482 0 0 1-1.999-.676L18.121 19.74l-7.607 15.425A1.49 1.49 0 0 1 9.18 36z\"/><path fill=\"#58595B\" d=\"M18.121 20.392a.985.985 0 0 1-.702-.295L3.512 5.998c-.388-.394-.388-1.031 0-1.424s1.017-.393 1.404 0L18.121 17.96 31.324 4.573a.985.985 0 0 1 1.405 0 1.017 1.017 0 0 1 0 1.424l-13.905 14.1a.992.992 0 0 1-.703.295z\"/><path fill=\"#DD2E44\" d=\"M34.015 19.385c0 8.898-7.115 16.111-15.894 16.111-8.777 0-15.893-7.213-15.893-16.111 0-8.9 7.116-16.113 15.893-16.113 8.778-.001 15.894 7.213 15.894 16.113z\"/><path fill=\"#E6E7E8\" d=\"M30.041 19.385c0 6.674-5.335 12.084-11.92 12.084-6.583 0-11.919-5.41-11.919-12.084C6.202 12.71 11.538 7.3 18.121 7.3c6.585-.001 11.92 5.41 11.92 12.085z\"/><path fill=\"#FFCC4D\" d=\"M30.04 1.257a5.899 5.899 0 0 0-4.214 1.77l8.429 8.544A6.064 6.064 0 0 0 36 7.299c0-3.336-2.669-6.042-5.96-6.042zm-24.08 0a5.9 5.9 0 0 1 4.214 1.77l-8.429 8.544A6.064 6.064 0 0 1 0 7.299c0-3.336 2.668-6.042 5.96-6.042z\"/><path fill=\"#414042\" d=\"M23 20h-5a1 1 0 0 1-1-1v-9a1 1 0 0 1 2 0v8h4a1 1 0 1 1 0 2z\"/></svg>","1f48a":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#BB1A34\" d=\"m33.207 19.773-8.868-8.855L11.105 24.54l8.684 8.685.001-.001A9.472 9.472 0 0 0 26.5 36c5.246 0 9.5-4.254 9.5-9.5a9.47 9.47 0 0 0-2.793-6.727z\"/><path fill=\"#FDCB58\" d=\"M15.921 2.513A9.453 9.453 0 0 0 9.5 0 9.5 9.5 0 0 0 0 9.5c0 2.479.958 4.73 2.514 6.421l-.014.014 8.605 8.605 13.234-13.622-8.418-8.405z\"/></svg>","1f349":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#5C913B\" d=\"M2.472 6.572A17.018 17.018 0 0 0 1 13.5C1 23.165 9.059 31 19 31c7.746 0 14.33-4.767 16.868-11.44L2.472 6.572z\"/><path fill=\"#FFE8B6\" d=\"M4.332 7.295A15.116 15.116 0 0 0 3 13.5c0 8.591 7.164 15.556 16 15.556 6.904 0 12.77-4.26 15.013-10.218L4.332 7.295z\"/><path fill=\"#DD2E44\" d=\"M6.191 8.019A13.226 13.226 0 0 0 5 13.5c0 7.518 6.268 13.611 14 13.611 6.062 0 11.21-3.753 13.156-8.995L6.191 8.019z\"/><path d=\"M9.916 14.277c-.307.46-.741.708-.971.555-.23-.153-.168-.649.139-1.109.307-.46.741-.708.971-.555.23.153.168.649-.139 1.109zm6 1c-.307.46-.741.708-.971.555-.23-.153-.168-.649.139-1.109.307-.46.741-.708.971-.555.23.153.168.649-.139 1.109zm5.082 4.678c.05.551-.132 1.016-.406 1.041-.275.025-.538-.4-.588-.951-.051-.551.132-1.016.406-1.04.275-.026.538.398.588.95zm-9-2c.05.551-.132 1.016-.406 1.041-.275.025-.538-.4-.588-.951-.05-.551.132-1.016.406-1.04.276-.026.538.398.588.95zm3.901 5.346c-.333.441-.78.663-1 .497-.221-.166-.129-.658.205-1.099.333-.441.781-.663 1-.497.221.166.13.657-.205 1.099zm8.036.454c.273.481.299.979.06 1.115-.241.137-.656-.143-.929-.624-.273-.48-.299-.979-.059-1.115.241-.138.655.141.928.624zm-7.017-5.028c.303.463.362.958.131 1.109-.231.152-.663-.1-.966-.562-.303-.462-.361-.958-.131-1.108.231-.154.663.097.966.561zm8.981 1.574c-.333.441-.78.663-1.001.497-.221-.166-.129-.658.205-1.099.333-.442.78-.663 1-.497.222.166.131.657-.204 1.099z\"/></svg>","270b":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#EF9645\" d=\"M20.5 2.965a2.5 2.5 0 0 0-2.5 2.5v.005L15.5.465a2.5 2.5 0 0 0-2.5 2.5V4.25l-2.5-1.535a2.5 2.5 0 0 0-2.5 2.5V8.75L7 18h13.542L20.5 2.965z\"/><path fill=\"#FFDC5D\" d=\"M31.375 16.219c-1.381-.611-3.354.208-4.75 2.188-.917 1.3-1.187 3.151-2.391 3.344-.46.073-1.234-.313-1.234-1.397V4.5s0-2-2-2-2 2-2 2v11.633c0-.029-1-.064-1-.082V2s0-2-2-2-2 2-2 2v14.053c0 .017-1 .041-1 .069V4.25s0-2-2-2-2 2-2 2v12.638c0 .118-1 .251-1 .398V8.75s0-2-2-2-2 2-2 2V24c0 6.627 5.373 12 12 12 4.775 0 8.06-2.598 9.896-5.292 1.557-2.285 2.009-4.658 2.104-5.375 0 0 .123-1.479 1.156-2.865a57.846 57.846 0 0 1 3.125-3.866c.317-.358.625-1.706-.906-2.383z\"/><path fill=\"#EF9645\" d=\"M23.439 21.471c-.297-.266-.372-.552-.417-.808-1.892.259-4.457.789-6.427 2.715-2.556 2.499-2.992 5.2-2.971 7.007.017 1.457.812 2.147 1.045-.012.292-2.706 2.254-8.063 8.784-8.58.028-.002.387-.024.591-.035 0 0-.352-.06-.605-.287z\"/></svg>","1f35c":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#CCD6DD\" d=\"M18 36C3.042 36 1 22 1 18h34c0 2-1.958 18-17 18z\"/><path fill=\"#99AAB5\" d=\"M35 17.056c0 5.216-7.611 9.444-17 9.444S1 22.271 1 17.056c0-5.216 7.611-8.444 17-8.444 9.389-.001 17 3.228 17 8.444z\"/><path fill=\"#EA596E\" d=\"M19.5 33H17a.5.5 0 0 1 0-1h2v-3h-4v1h3a.5.5 0 0 1 0 1h-3.5a.5.5 0 0 1-.5-.5v-2a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 .5.5v4a.5.5 0 0 1-.5.5zm5.5-1a.5.5 0 0 1-.186-.964l2.176-.871-.065-2.249-3.925.975v.949a246.08 246.08 0 0 0 2.858-.819.5.5 0 1 1 .283.959 316.827 316.827 0 0 1-3.507 1.002.503.503 0 0 1-.438-.083A.506.506 0 0 1 22 30.5v-2a.5.5 0 0 1 .38-.485l4.906-1.219a.502.502 0 0 1 .62.471L28 30.485a.5.5 0 0 1-.315.479l-2.5 1A.499.499 0 0 1 25 32zm4.573-2.712a.57.57 0 0 1-.288-.078.62.62 0 0 1-.285-.491v-2.562a.5.5 0 0 1 .266-.441c.59-.313 1.279-.726 1.838-1.06.39-.233.718-.43.911-.533a.499.499 0 0 1 .734.403c.034.438-.113 1.545-.144 1.763a.5.5 0 0 1-.247.366l-1.203.688a.506.506 0 0 1-.683-.186.501.501 0 0 1 .186-.683l.987-.564c.018-.14.035-.293.052-.444l-.08.048c-.49.293-1.078.646-1.617.942v1.625c.173-.094.407-.229.724-.427l.339.379.19.471c-.949.587-1.392.784-1.68.784zm-17.698 2.993a.529.529 0 0 1-.152-.023l-3.219-1.031a.501.501 0 0 1-.324-.629.503.503 0 0 1 .628-.324l2.585.828.065-2.356-2.856-.836-.026.735 1.585.537a.5.5 0 0 1-.321.947l-1.938-.656a.5.5 0 0 1-.339-.491l.062-1.75a.5.5 0 0 1 .64-.462l3.844 1.125a.5.5 0 0 1 .359.493l-.094 3.406a.502.502 0 0 1-.499.487zM5.844 29.5a.495.495 0 0 1-.262-.074l-1.375-.844a.501.501 0 0 1-.165-.688.498.498 0 0 1 .688-.164l.608.373-.008-1.623L4 25.73v.425l.743.448a.5.5 0 0 1-.517.856l-.984-.594A.5.5 0 0 1 3 26.438v-1.562a.5.5 0 0 1 .746-.436l2.328 1.312a.5.5 0 0 1 .254.433l.016 2.812a.5.5 0 0 1-.5.503z\"/><ellipse cx=\"18\" cy=\"18\" fill=\"#FFAC33\" rx=\"15\" ry=\"7\"/><path fill=\"#FFD983\" d=\"M22 24c-1.18 0-2.122-.196-2.801-.584-.767-.438-1.208-1.143-1.208-1.933C17.992 19.628 20.332 18 23 18a1 1 0 1 1 0 2c-1.872 0-3.008 1.03-3.008 1.483 0 .076.152.169.199.196.21.12.724.321 1.809.321 2.404 0 5-1.529 5-4 0-.721-.94-1.183-1.343-1.348-2.02-.826-5.291-.579-6.944 1.104-1.441 1.467-3.792 1.956-6.29 1.301-1.538-.402-3.319-1.338-3.705-2.761-.196-.725.008-1.436.575-2.004C11.586 12 15.871 12 19 12a1 1 0 1 1 0 2c-2.779 0-6.586 0-8.293 1.707a.293.293 0 0 0-.064.082c.023.157.571.764 1.807 1.189 1.571.541 3.676.559 4.837-.623 2.319-2.361 6.461-2.644 9.128-1.554C28.058 15.473 29 16.639 29 18c0 3.706-3.634 6-7 6zm-7 0c-7.605 0-10-5.456-10-7a1 1 0 0 1 2-.005C7.036 17.658 8.701 22 15 22a1 1 0 1 1 0 2z\"/><path fill=\"#AA695B\" d=\"m35.092 3.053-23.005.886a1 1 0 1 1-.179-1.992L34.824.066a1 1 0 0 1 1.086.906c.048.549-.267 2.031-.818 2.081zM35 8 12 7a1 1 0 0 1 0-2h23c.553 0 1 .448 1 1s-.447 2-1 2z\"/><path fill=\"#FFD983\" d=\"M14 15a1 1 0 0 1-1-1V2a1 1 0 0 1 2 0v12a1 1 0 0 1-1 1zm4 2a1 1 0 0 1-1-1V1a1 1 0 0 1 2 0v15a1 1 0 0 1-1 1z\"/></svg>","1f455":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#3B88C3\" d=\"M11 2C8 2 0 4 0 6s1 7 2 9 8 0 9-1 2-12 0-12z\"/><path fill=\"#55ACEE\" d=\"M1 4.717C.352 5.088 0 5.565 0 6c0 2 1 7 2 9 .281.562 1.039.777 2 .85C3 13 2 9 1 4.717z\"/><path fill=\"#3B88C3\" d=\"M25 2c3 0 11 2 11 4s-1 7-2 9-8 0-9-1-2-12 0-12z\"/><path fill=\"#55ACEE\" d=\"M35 4.717c.648.371 1 .848 1 1.283 0 2-1 7-2 9-.281.562-1.039.777-2 .85C33 13 34 9 35 4.717z\"/><path fill=\"#3B88C3\" d=\"M25 2h-1.068C23.515 3.695 21.021 5 18 5s-5.515-1.305-5.932-3H11C8.791 2 6 3.791 6 6c0 0 0 20-1 24s1.791 4 4 4h18c2.209 0 5 0 4-4S30 6 30 6c0-2.209-2.791-4-5-4z\"/><path fill=\"#55ACEE\" d=\"M18 7c3.866 0 7-2.239 7-5h-1.068C23.515 3.695 21.021 5 18 5s-5.515-1.305-5.932-3H11c0 2.761 3.134 5 7 5z\"/></svg>","1f338":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#F4ABBA\" d=\"M31.298 20.807c4.197-1.363 5.027-3.182 4.191-6.416-.952.308-2.105-.001-2.272-.518-.168-.513.581-1.443 1.533-1.753-1.223-3.107-2.964-4.089-7.161-2.727-1.606.522-3.238 1.492-4.655 2.635C23.582 10.327 24 8.475 24 6.786c0-4.412-1.473-5.765-4.807-5.968 0 1-.652 2-1.193 2s-1.194-1-1.194-2C13.472 1.021 12 2.374 12 6.786c0 1.689.417 3.541 1.066 5.241-1.416-1.142-3.049-2.111-4.655-2.633-4.197-1.364-5.938-.381-7.162 2.727.951.31 1.701 1.238 1.534 1.753-.167.515-1.32.826-2.271.518-.837 3.233-.005 5.052 4.19 6.415 1.606.521 3.497.697 5.314.605-1.524.994-2.95 2.247-3.943 3.613-2.594 3.57-2.197 5.53.381 7.654.588-.809 1.703-1.235 2.142-.917.438.317.378 1.511-.21 2.32 2.816 1.795 4.803 1.565 7.396-2.003.993-1.366 1.743-3.111 2.218-4.867.475 1.757 1.226 3.501 2.218 4.867 2.594 3.57 4.58 3.798 7.397 2.003-.587-.81-.649-2.002-.21-2.321.437-.317 1.553.107 2.142.917 2.577-2.123 2.973-4.083.381-7.653-.993-1.366-2.42-2.619-3.943-3.613 1.816.092 3.706-.084 5.313-.605zM18 20.337c-.162-.292-.353-.538-.588-.709-.234-.171-.528-.276-.856-.341.228-.244.403-.502.493-.778.09-.275.1-.587.059-.919.302.141.602.228.892.228s.59-.087.894-.229c-.041.332-.031.644.059.919.09.276.265.534.492.778-.327.065-.621.17-.855.341-.236.172-.428.418-.59.71z\"/><g fill=\"#FFF\"><path d=\"M16.795 18.685a1 1 0 0 1-1.193.76l-5.858-1.302a1 1 0 1 1 .434-1.952l5.857 1.302c.54.12.88.653.76 1.192zm.976.218a1 1 0 0 1 1.193-.76l5.857 1.302a1 1 0 1 1-.433 1.952l-5.857-1.302a.998.998 0 0 1-.76-1.192z\"/><path d=\"M17.771 18.903a1 1 0 0 1-1.38-.308l-3.221-5.061a.999.999 0 1 1 1.687-1.073l3.222 5.062a1.001 1.001 0 0 1-.308 1.38zm.797 1.252a1 1 0 0 1 1.38.307l3.223 5.062a1 1 0 0 1-1.689 1.074l-3.221-5.062a1.003 1.003 0 0 1 .307-1.381z\"/><path d=\"M17.988 17.927a1 1 0 0 1-.759-1.193l1.302-5.857a1 1 0 1 1 1.951.434l-1.301 5.857a1 1 0 0 1-1.193.759zm-.217.976a.998.998 0 0 1 .759 1.192l-1.3 5.857a1 1 0 0 1-1.954-.433l1.303-5.857a.998.998 0 0 1 1.192-.759z\"/><path d=\"M17.771 18.902a.999.999 0 0 1 .307-1.38l5.062-3.221a.999.999 0 1 1 1.073 1.687l-5.062 3.221a.998.998 0 0 1-1.38-.307z\"/><path d=\"M17.771 18.902a1 1 0 0 1-.307 1.381l-5.062 3.222a1 1 0 1 1-1.074-1.688l5.062-3.222a1.002 1.002 0 0 1 1.381.307z\"/></g><path fill=\"#EA596E\" d=\"M22.012 25.566a2.001 2.001 0 1 1 2.146 3.376 2.001 2.001 0 0 1-2.146-3.376zM14.55 13.841a2 2 0 1 1-2.148-3.373 2 2 0 0 1 2.148 3.373zm1.92 10.918a2.002 2.002 0 1 1-.867 3.906 2.002 2.002 0 0 1 .867-3.906zm3.037-13.665a2 2 0 1 1 .868-3.905 2 2 0 1 1-.868 3.905zm-6.013 10.53a2 2 0 1 1-3.375 2.15 2 2 0 0 1 3.375-2.15zm9.339-5.943a2 2 0 1 1 3.377-2.147 2 2 0 0 1-3.377 2.147zm.795 4.524a2.002 2.002 0 0 1 2.387-1.52 2 2 0 1 1-2.387 1.52zm-12.69-2.821a2 2 0 1 1-3.905-.868 2 2 0 0 1 3.905.868z\"/><circle cx=\"18\" cy=\"18.818\" r=\"4\" fill=\"#FFCC4D\"/></svg>","1f319":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#FFD983\" d=\"M30.312.776C32 19 20 32 .776 30.312c8.199 7.717 21.091 7.588 29.107-.429C37.9 21.867 38.03 8.975 30.312.776z\"/><path fill=\"#FFCC4D\" d=\"M30.705 15.915a1.163 1.163 0 1 0 1.643 1.641 1.163 1.163 0 0 0-1.643-1.641zm-16.022 14.38a1.74 1.74 0 0 0 0 2.465 1.742 1.742 0 1 0 0-2.465zm13.968-2.147a2.904 2.904 0 0 1-4.108 0 2.902 2.902 0 0 1 0-4.107 2.902 2.902 0 0 1 4.108 0 2.902 2.902 0 0 1 0 4.107z\"/></svg>","1f4a7":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#5DADEC\" d=\"M28.344 17.768 18.148 1.09 8.7 17.654c-2.2 3.51-2.392 8.074-.081 11.854 3.285 5.373 10.363 7.098 15.811 3.857 5.446-3.24 7.199-10.22 3.914-15.597z\"/></svg>","1f43b":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><circle cx=\"7\" cy=\"6\" r=\"6\" fill=\"#C1694F\"/><circle cx=\"29\" cy=\"6\" r=\"6\" fill=\"#C1694F\"/><circle cx=\"7\" cy=\"6\" r=\"4\" fill=\"#E6AAAA\"/><circle cx=\"29\" cy=\"6\" r=\"4\" fill=\"#E6AAAA\"/><path fill=\"#C1694F\" d=\"M35 22S33.692 0 18 0 1 22 1 22c0 5.872 4.499 10.323 12.216 11.61a5.982 5.982 0 0 0 9.568 0C30.501 32.323 35 27.872 35 22z\"/><circle cx=\"18\" cy=\"30\" r=\"4\" fill=\"#DD2E44\"/><path fill=\"#D99E82\" d=\"M18 20S7 23.687 7 27a6 6 0 0 0 11 3.315A6 6 0 0 0 29 27c0-3.313-11-7-11-7z\"/><path fill=\"#272B2B\" d=\"M11 17s0-2 2-2 2 2 2 2v2s0 2-2 2-2-2-2-2v-2zm10 0s0-2 2-2 2 2 2 2v2s0 2-2 2-2-2-2-2v-2zm-7.875 8c-1.624 1 3.25 4 4.875 4s6.499-3 4.874-4-8.124-1-9.749 0z\"/></svg>","1f9d1":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#FFAC33\" d=\"M23.111 2.081c-2.638-.853-8.844-.621-10.395 1.396-4.034.078-8.766 3.724-9.387 8.534-.614 4.76.754 6.971 1.241 10.551.552 4.056 2.832 5.353 4.655 5.896 2.623 3.465 5.411 3.317 10.092 3.317 9.141 0 13.495-6.116 13.88-16.505.232-6.284-3.454-11.043-10.086-13.189z\"/><path fill=\"#FFDC5D\" d=\"M28.339 15.713c-.884-1.225-2.017-2.211-4.499-2.56.931.427 1.823 1.901 1.939 2.715.116.815.233 1.474-.504.659-2.952-3.263-6.167-1.978-9.354-3.972-2.226-1.392-2.903-2.933-2.903-2.933s-.272 2.056-3.646 4.15c-.978.607-2.145 1.959-2.793 3.956-.465 1.435-.321 2.715-.321 4.903 0 6.385 5.262 11.753 11.753 11.753s11.753-5.415 11.753-11.753c0-3.97-.416-5.521-1.425-6.918z\"/><path fill=\"#C1694F\" d=\"M18 31c-2.347 0-3.575-1.16-3.707-1.293a.999.999 0 0 1 1.404-1.424c.051.047.806.717 2.303.717 1.519 0 2.273-.69 2.305-.719a1.008 1.008 0 0 1 1.408.029.994.994 0 0 1-.006 1.397C21.575 29.84 20.347 31 18 31zm1-5h-2a1 1 0 1 1 0-2h2a1 1 0 1 1 0 2z\"/><path fill=\"#662113\" d=\"M13 22a1 1 0 0 1-1-1v-2a1 1 0 0 1 2 0v2a1 1 0 0 1-1 1zm10 0a1 1 0 0 1-1-1v-2a1 1 0 1 1 2 0v2a1 1 0 0 1-1 1z\"/></svg>","1f35a":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#DD2E44\" d=\"M18 36C3.042 36 1 21 1 17h34c0 2-1.958 19-17 19z\"/><ellipse cx=\"18\" cy=\"17.056\" fill=\"#A0041E\" rx=\"17\" ry=\"9.444\"/><path fill=\"#E6E9EA\" d=\"M18 25c-6 0-16-3-16-8C2 11 8.125 4 18 4s16 8 16 13-9 8-16 8z\"/><path fill=\"#CCD6DD\" d=\"M15.41 19.892a1 1 0 1 1-1.302 1.518l-1.519-1.302a1 1 0 1 1 1.302-1.518l1.519 1.302zm-8.127-1.507a1.001 1.001 0 0 1-1.669-1.103l1.103-1.669a1 1 0 0 1 1.669 1.103l-1.103 1.669zm23 0a1 1 0 1 1-1.669-1.103l1.103-1.669a1 1 0 0 1 1.669 1.103l-1.103 1.669zm-6.103-3.606a1.001 1.001 0 0 1-1.96.4l-.399-1.96a.999.999 0 1 1 1.959-.399l.4 1.959zm-7.54-3.958a.674.674 0 1 1 .508-1.249l1.249.509a.673.673 0 1 1-.509 1.248l-1.248-.508zm-9.296 1.567a.674.674 0 1 1-.763-1.112l1.113-.762a.675.675 0 0 1 .762 1.113l-1.112.761zm13.593 8.545a1.001 1.001 0 0 1 .129-1.997l1.997.131a1 1 0 0 1-.129 1.995l-1.997-.129zm-9.241-6.386a1 1 0 1 1 .755-1.853l1.853.755a1 1 0 1 1-.755 1.852l-1.853-.754zm15.945-2.726a.675.675 0 0 1 .508-1.249l1.25.509a.673.673 0 1 1-.51 1.248l-1.248-.508z\"/></svg>","1f3e0":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#A0041E\" d=\"M9.344 14.702h-2a.5.5 0 0 1-.5-.5v-7a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-.5.5z\"/><path fill=\"#FFE8B6\" d=\"M5 16 18 3l13 13v17H5z\"/><path fill=\"#FFCC4D\" d=\"M18 16h1v16h-1z\"/><path fill=\"#66757F\" d=\"M31 17a.997.997 0 0 1-.707-.293L18 4.414 5.707 16.707a.999.999 0 1 1-1.414-1.414l13-13a.999.999 0 0 1 1.414 0l13 13A.999.999 0 0 1 31 17z\"/><path fill=\"#66757F\" d=\"M18 17a.999.999 0 0 1-.707-1.707l6.5-6.5a.999.999 0 1 1 1.414 1.414l-6.5 6.5A.997.997 0 0 1 18 17z\"/><path fill=\"#C1694F\" d=\"M10 26h4v6h-4z\"/><path fill=\"#55ACEE\" d=\"M10 17h4v4h-4zm12.5 0h4v4h-4zm0 9h4v4h-4z\"/><path fill=\"#5C913B\" d=\"M33.5 33.5A1.5 1.5 0 0 1 32 35H4a1.5 1.5 0 0 1 0-3h28a1.5 1.5 0 0 1 1.5 1.5z\"/></svg>","26bd":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><circle cx=\"18\" cy=\"18\" r=\"18\" fill=\"#F5F8FA\"/><path fill=\"#CCD6DD\" d=\"M18 11a1 1 0 0 1-1-1V3a1 1 0 0 1 2 0v7a1 1 0 0 1-1 1zm-6.583 4.5a.99.99 0 0 1-.302-.047l-8.041-2.542a1 1 0 1 1 .603-1.907l8.042 2.542a1 1 0 0 1-.302 1.954zm13.625-.291a1.001 1.001 0 0 1-.278-1.961l6.75-1.958a1 1 0 0 1 .556 1.921l-6.75 1.958a.989.989 0 0 1-.278.04zm2.001 14.958a1 1 0 0 1-.803-.403l-5.459-7.333a1 1 0 1 1 1.604-1.194l5.459 7.333a1 1 0 0 1-.801 1.597zm-18.294-.083a1 1 0 0 1-.82-1.571l5.125-7.375a1 1 0 1 1 1.642 1.141l-5.125 7.375a.996.996 0 0 1-.822.43zM3.5 27.062c-.44 0-.844-.293-.965-.738L.347 18.262a1 1 0 1 1 1.931-.523l2.188 8.062a.998.998 0 0 1-.966 1.261zM22 34h-9a1 1 0 1 1 0-2h9a1 1 0 1 1 0 2zm10.126-6.875a.999.999 0 0 1-.971-1.239l2.125-8.625a1 1 0 1 1 1.941.479l-2.125 8.625c-.113.455-.521.76-.97.76zM30.312 7.688a.998.998 0 0 1-.5-.134L22.25 3.179a1 1 0 0 1-.364-1.367.998.998 0 0 1 1.366-.365l7.562 4.375a1 1 0 0 1-.502 1.866zm-24.811 0a1 1 0 0 1-.584-1.813l6.188-4.438a1.001 1.001 0 0 1 1.167 1.625L6.083 7.5a1 1 0 0 1-.582.188z\"/><path fill=\"#31373D\" d=\"m25.493 13.516-7.208-5.083a1.002 1.002 0 0 0-1.161.006l-7.167 5.167a1 1 0 0 0-.375 1.091l2.5 8.583a1 1 0 0 0 .96.72H22a1 1 0 0 0 .948-.681l2.917-8.667a1 1 0 0 0-.372-1.136zM1.292 19.542a1 1 0 0 0 .872-.51l3.375-6a1 1 0 0 0 .108-.291L6.98 6.2A.999.999 0 0 0 6 5h-.428C2.145 8.277 0 12.884 0 18c0 .266.028.525.04.788l.602.514c.182.156.413.24.65.24zm9.325-16.547a.748.748 0 0 0 .553.412l6.375 1.042a.823.823 0 0 0 .243 0l6.084-1a.748.748 0 0 0 .613-.889l-.292-1.443A17.912 17.912 0 0 0 18 0c-2.425 0-4.734.486-6.845 1.356l-.521.95a.752.752 0 0 0-.017.689zm20.517 2.724-1.504-.095a.758.758 0 0 0-.609.249.741.741 0 0 0-.175.63l1.167 6.198a.666.666 0 0 0 .093.224c1.492 2.504 3.152 5.301 3.381 5.782.024.084.062.079.114.151.14.195.372.142.612.142h.007c.198 0 .323.094 1.768-.753.001-.083.012-.164.012-.247 0-4.753-1.856-9.064-4.866-12.281zM14.541 33.376a.755.755 0 0 0-.191-.544l-4.5-5a.746.746 0 0 0-.211-.163c-5.885-3.069-5.994-3.105-6.066-3.13a.8.8 0 0 0-.242-.039c-.537 0-.695.065-1.185 2.024a18.044 18.044 0 0 0 10.644 8.703l1.5-1.333a.753.753 0 0 0 .251-.518zm17.833-8.567a.747.747 0 0 0-.592.005l-6.083 2.667a.738.738 0 0 0-.274.205l-4.25 5.083a.752.752 0 0 0 .1 1.062c.683.559 1.261 1.03 1.767 1.44a18.017 18.017 0 0 0 10.454-8.146l-.712-1.889a.749.749 0 0 0-.41-.427z\"/></svg>","1f45c":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#FFAC33\" d=\"M28 22a1 1 0 0 1-1-1v-6c0-6.065-4.037-11-9-11-4.962 0-9 4.935-9 11v6a1 1 0 1 1-2 0v-6C7 7.832 11.935 2 18 2s11 5.832 11 13v6a1 1 0 0 1-1 1z\"/><path fill=\"#9266CC\" d=\"M33.386 12.972C33.126 10.788 31.114 9 28.914 9H7.086c-2.2 0-4.212 1.788-4.472 3.972L.472 31.028C.212 33.213 1.8 35 4 35h28c2.2 0 3.788-1.787 3.528-3.972l-2.142-18.056z\"/><path fill=\"#FFD983\" d=\"M28 20a1 1 0 0 1-1-1v-6c0-6.065-4.037-11-9-11-4.962 0-9 4.935-9 11v6a1 1 0 1 1-2 0v-6C7 5.832 11.935 0 18 0s11 5.832 11 13v6a1 1 0 0 1-1 1z\"/></svg>","1f3ad":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#A6D388\" d=\"M22 4.587c0 6.075-3.667 18.333-11 18.333S0 10.663 0 4.587C0-2.593 8.25.92 11 .92c2.712 0 11-3.551 11 3.667z\"/><path fill=\"#5C913B\" d=\"M5.5 11.92c4.583 2.75 7.333 2.75 11 0 2.75-1.833-1.833 6.417-5.5 6.417s-8.25-8.25-5.5-6.417zM3.666 8.254a.917.917 0 0 1-.819-1.327c.636-1.272 1.933-2.15 3.303-2.235.839-.047 2.458.155 3.779 2.137a.917.917 0 0 1-1.525 1.017c-.61-.915-1.355-1.374-2.14-1.324-.73.045-1.428.526-1.777 1.226a.92.92 0 0 1-.821.506zm14.668 0a.916.916 0 0 1-.82-.507c-.35-.699-1.047-1.18-1.777-1.226-.776-.042-1.529.409-2.14 1.324a.916.916 0 1 1-1.525-1.017c1.32-1.983 2.931-2.186 3.779-2.137 1.37.085 2.667.963 3.303 2.235a.916.916 0 0 1-.82 1.328z\"/><path fill=\"#CBB7EA\" d=\"M36 17.667C36 23.741 32.333 36 25 36S14 23.741 14 17.667C14 10.486 22.25 14 25 14c2.713 0 11-3.552 11 3.667z\"/><path fill=\"#9266CC\" d=\"M29.5 30.151C26 28 24 28 20.5 30.151c-2.75 1.833.833-4.417 4.5-4.417s7.25 6.25 4.5 4.417zM17 21.917a.917.917 0 0 1-.82-1.327c.7-1.399 2.404-2.49 4.051-2.592 1.489-.099 2.815.585 3.698 1.911a.918.918 0 0 1-1.525 1.018c-.522-.782-1.215-1.148-2.059-1.099-1.121.069-2.164.859-2.526 1.583a.916.916 0 0 1-.819.506zm16.001 0a.916.916 0 0 1-.821-.508c-.36-.723-1.403-1.512-2.524-1.582-.842-.047-1.539.316-2.06 1.099a.917.917 0 1 1-1.525-1.018c.884-1.326 2.188-2.009 3.699-1.911 1.648.103 3.352 1.194 4.051 2.593a.916.916 0 0 1-.82 1.327z\"/></svg>","1f6a9":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#66757F\" d=\"M13 34s0 2-2 2-2-2-2-2V2s0-2 2-2 2 2 2 2v32z\"/><path fill=\"#DD2E44\" d=\"M11 4c0-2.2 1.636-3.25 3.636-2.333l16.727 7.667c2 .917 2 2.417 0 3.333l-16.727 7.667C12.636 21.25 11 20.2 11 18V4z\"/></svg>","1f4af":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#BB1A34\" d=\"M1.728 21c-.617 0-.953-.256-1.127-.471-.171-.211-.348-.585-.225-1.165L3.104 6.658l-1.714.097h-.013c-.517 0-.892-.168-1.127-.459a1.144 1.144 0 0 1-.221-.98c.15-.702.883-1.286 1.667-1.329l4.008-.227a3.42 3.42 0 0 1 .217-.008c.147 0 .536 0 .783.306.252.312.167.709.139.839L3.719 19.454c-.187.884-.919 1.489-1.866 1.542L1.728 21zm10.743-2c-1.439 0-2.635-.539-3.459-1.559-1.163-1.439-1.467-3.651-.878-6.397 1.032-4.812 4.208-8.186 7.902-8.395 1.59-.089 2.906.452 3.793 1.549 1.163 1.439 1.467 3.651.878 6.397-1.032 4.81-4.208 8.184-7.904 8.394a4.66 4.66 0 0 1-.332.011zm3.414-13.746-.137.004c-1.94.111-3.555 2.304-4.32 5.866-.478 2.228-.381 3.899.272 4.707.297.368.717.555 1.249.555l.14-.004c1.94-.109 3.554-2.301 4.318-5.864.478-2.228.382-3.9-.27-4.708-.296-.369-.718-.556-1.252-.556zm11.591 12.107c-1.439 0-2.637-.539-3.462-1.56-1.163-1.439-1.467-3.651-.878-6.397 1.033-4.813 4.209-8.186 7.903-8.394 1.603-.09 2.903.453 3.79 1.549 1.163 1.439 1.467 3.651.878 6.396-1.031 4.809-4.206 8.183-7.902 8.396-.112.008-.221.01-.329.01zm3.411-13.747-.136.004c-1.941.111-3.556 2.304-4.32 5.865-.478 2.229-.381 3.901.272 4.708.297.368.719.555 1.251.555l.14-.004c1.939-.109 3.554-2.302 4.318-5.864.479-2.227.383-3.899-.27-4.707-.298-.37-.72-.557-1.255-.557zM11 35.001a2.001 2.001 0 0 1-.703-3.874c.337-.126 8.399-3.108 20.536-4.12a2 2 0 0 1 .332 3.986c-11.59.966-19.386 3.851-19.464 3.88-.23.086-.468.128-.701.128zM2.001 29a2 2 0 0 1-.719-3.866c.542-.209 13.516-5.126 32.612-6.131a1.987 1.987 0 0 1 2.103 1.892 2 2 0 0 1-1.892 2.103c-18.423.97-31.261 5.821-31.389 5.87a2.017 2.017 0 0 1-.715.132z\"/></svg>","1f9e2":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><ellipse cx=\"21.249\" cy=\"5.018\" fill=\"#2B7BB9\" rx=\".944\" ry=\"1.565\" transform=\"rotate(-87.495 21.25 5.018)\"/><path fill=\"#292F33\" d=\"M29.831 27.74s3.523 1.385 5.185.088c.125-1.17-3.311-2.035-3.311-2.035l-1.874 1.947zM7.527 25.549S2.271 33.375.77 32.031c0 0-.425-1.397 1.23-4.218 1.656-2.822 5.527-2.264 5.527-2.264z\"/><path fill=\"#1C6399\" d=\"M19.766 4.82s-8.537.43-13.735 16.348c7.494 0 16.785.555 16.785.555s7.799 3.982 8.889 4.469c1.089.487 3.311 1.637 3.311 1.637s1.089-5.531.305-9.69S30.79 4.997 19.766 4.82z\"/><path fill=\"#1C6399\" d=\"M3.354 25.167C1.521 28.209.138 30.988.77 32.031c0 0-.203-.761.775-1.633.892-.795 2.805-1.522 6.461-1.522 5.534 0 13.006 4.498 16.119 5.562 2.375.812 2.875.188 4.188-1.25 1.4-1.534 3.716-6.904 3.716-6.904s-7.47-4.107-11.871-5.726-5.358-1.427-6.752-1.401c-3.056.057-5.314.671-7.375 2.011 0 0-1.494 2.036-2.677 3.999z\"/><path fill=\"#50A5E6\" d=\"M30.588 11.339c-.61-3.443-4.011-5.076-4.011-5.076-1.895-.883-4.158-1.448-6.864-1.491 0 0-12.192-.105-13.681 16.395 0 0 2.541-1.115 7.92-.793 7.299.438 14.414 4.117 15.986 4.812.83-2.779 1.367-9.798.65-13.847z\"/></svg>","1f4fa":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#31373D\" d=\"M35 31s0 4-4 4H5c-4 0-4-4-4-4V12c0-4 4-4 4-4h26s4 0 4 4v19z\"/><path fill=\"#31373D\" d=\"M21.303 10.389a.999.999 0 1 1-1.414 1.414l-9.192-9.192a.999.999 0 1 1 1.414-1.414l9.192 9.192z\"/><path fill=\"#31373D\" d=\"M14.697 10.389a.999.999 0 1 0 1.414 1.414l9.192-9.192a.999.999 0 1 0-1.414-1.414l-9.192 9.192z\"/><path fill=\"#55ACEE\" d=\"M18 11c8 0 10 1 11 2s2 3 2 8-1 7-2 8-3 2-11 2-10-1-11-2-2-3-2-8 1-7 2-8 3-2 11-2z\"/><circle cx=\"31.5\" cy=\"31.5\" r=\"1.5\" fill=\"#66757F\"/><circle cx=\"4.5\" cy=\"31.5\" r=\"1.5\" fill=\"#66757F\"/></svg>","below":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"2 4 32 31\"><rect x=\"0\" y=\"32\" width=\"36\" height=\"2.2\" rx=\"1.1\" fill=\"#CCD6DD\"/><rect x=\"3\" y=\"16\" width=\"30\" height=\"4\" rx=\"1.4\" fill=\"#C1694F\"/><rect x=\"3\" y=\"16\" width=\"30\" height=\"1.4\" rx=\".7\" fill=\"#D99E82\"/><rect x=\"5.5\" y=\"19.6\" width=\"3\" height=\"12.6\" rx=\"1\" fill=\"#A0563F\"/><rect x=\"27.5\" y=\"19.6\" width=\"3\" height=\"12.6\" rx=\"1\" fill=\"#A0563F\"/><circle cx=\"18\" cy=\"27.6\" r=\"5\" fill=\"#DD2E44\"/><circle cx=\"16.25\" cy=\"25.70\" r=\"1.60\" fill=\"#FFFFFF\" opacity=\".55\"/></svg>","1f9fc":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><circle cx=\"28.5\" cy=\"26.5\" r=\"3.5\" fill=\"#CCD6DD\"/><circle cx=\"29.5\" cy=\"25.5\" r=\"2.5\" fill=\"#F5F8FA\"/><circle cx=\"26\" cy=\"30\" r=\"3\" fill=\"#CCD6DD\"/><circle cx=\"26.5\" cy=\"29.5\" r=\"2.5\" fill=\"#F5F8FA\"/><path fill=\"#EA596E\" d=\"M32.469 8.188s1.156 2.375.531 6.844-2.428 7.734-7.384 12.737c-8.411 8.493-14.321 9.461-19.461 4.271-1.883-1.901-2.627-3.883-2.936-5.977S2.991 21.306 3 21c.034-1.234 1.188-4.667 1.188-4.667l28.281-8.145z\"/><path fill=\"#F4ABBA\" d=\"M10.261 8.358C13.468 5.076 17.79 1.834 21.281 1c3.582-.856 6.319.766 8.484 2.881 1.87 1.827 3.482 4.751 3.141 7.775-.438 3.889-3.512 8.087-7.167 11.827-3.095 3.167-7.228 6.373-10.614 7.267-3.723.982-6.652-.602-8.891-2.79-1.933-1.889-3.565-4.781-3.141-7.929.515-3.813 3.608-8.031 7.168-11.673z\"/><path fill=\"#FFCCD6\" d=\"M11.626 8.375c3.179-3.24 6.801-6.001 10.03-6.531 2.428-.399 4.675.785 6.111 2.193 1.363 1.337 2.642 3.525 2.389 5.807-.368 3.319-3.118 7.05-6.418 10.414-2.682 2.734-6.094 5.501-8.926 6.336-3.049.9-5.481-.297-7.215-1.998-1.618-1.587-2.826-3.994-2.191-6.815.678-3.01 3.345-6.475 6.22-9.406z\"/><circle cx=\"9\" cy=\"10\" r=\"3\" fill=\"#CCD6DD\"/><circle cx=\"9.5\" cy=\"9.5\" r=\"2.5\" fill=\"#F5F8FA\"/><circle cx=\"5.5\" cy=\"8.5\" r=\"2.5\" fill=\"#CCD6DD\"/><circle cx=\"12\" cy=\"6\" r=\"3\" fill=\"#CCD6DD\"/><circle cx=\"9\" cy=\"3\" r=\"2\" fill=\"#CCD6DD\"/><circle cx=\"3.5\" cy=\"4.5\" r=\"1.5\" fill=\"#CCD6DD\"/><circle cx=\"18\" cy=\"4\" r=\"2\" fill=\"#CCD6DD\"/><circle cx=\"5\" cy=\"15\" r=\"2\" fill=\"#CCD6DD\"/><circle cx=\"32.5\" cy=\"25.5\" r=\"2.5\" fill=\"#CCD6DD\"/><circle cx=\"33\" cy=\"19\" r=\"2\" fill=\"#CCD6DD\"/><circle cx=\"6\" cy=\"8\" r=\"2\" fill=\"#F5F8FA\"/><circle cx=\"5.5\" cy=\"14.5\" r=\"1.5\" fill=\"#F5F8FA\"/><circle cx=\"12.5\" cy=\"5.5\" r=\"2.5\" fill=\"#F5F8FA\"/><circle cx=\"9.5\" cy=\"2.5\" r=\"1.5\" fill=\"#F5F8FA\"/><circle cx=\"4\" cy=\"4\" r=\"1\" fill=\"#F5F8FA\"/><circle cx=\"18.5\" cy=\"3.5\" r=\"1.5\" fill=\"#F5F8FA\"/><circle cx=\"33\" cy=\"25\" r=\"2\" fill=\"#F5F8FA\"/><circle cx=\"33.5\" cy=\"18.5\" r=\"1.5\" fill=\"#F5F8FA\"/></svg>","1f464":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#269\" d=\"M24 26.799v-2.566c2-1.348 4.08-3.779 4.703-6.896.186.103.206.17.413.17.991 0 1.709-1.287 1.709-2.873 0-1.562-.823-2.827-1.794-2.865.187-.674.293-1.577.293-2.735C29.324 5.168 26 .527 18.541.527c-6.629 0-10.777 4.641-10.777 8.507 0 1.123.069 2.043.188 2.755-.911.137-1.629 1.352-1.629 2.845 0 1.587.804 2.873 1.796 2.873.206 0 .025-.067.209-.17C8.952 20.453 11 22.885 13 24.232v2.414c-5 .645-12 3.437-12 6.23v1.061C1 35 2.076 35 3.137 35h29.725C33.924 35 35 35 35 33.938v-1.061c0-2.615-6-5.225-11-6.078z\"/></svg>","1f30f":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><circle cx=\"18\" cy=\"18\" r=\"18\" fill=\"#88C9F9\"/><path fill=\"#5C913B\" d=\"M2.812 25.375c-.062-1-.062-1.187-.062-2.375s.562-1 1.125-1.562.438-.625 1.375-1.241.438-1.321.375-1.696-.625-.063-1.563.061-.624-.312-1.187-.562-.812-.625-1.188-1.75-.438-1.438-.312-2.375.563-.063.625.937.938.625.938 1.25 1.25 1.312 1.562 1.5 1.188-.938 1.5-1.25.688-.75.812-1 1.688-.438 2-.438 1.062.938 1.062 1.375.375 1.625.688 2.312 1 .812 1.625 1.312.938.062.938.062-.25-1.062-.25-1.938.75-1.625.75-1.625 1.188.875 1.25 1.125 1 1.125 1.062 1.562.562 1 1.483 1.125.267-1.062.579-1.875.75-.938 1.312-1.062 1-.625 1.375-1.125 1.062-1.188 1-1.75-.25-.938-.5-1.625.75-.938 1.188-1.75 0 0 1-.25.562-.25.75-.625.312-.75.125-1.438-.875 0-1.562 0S22.938 7.75 23 7s.938-.562 1.562-.625.812.812 1 1 2.125-1.25 2.625-1.938-.437-.499-.187-.789-1.5-.349-2.188-.46-2.437-.188-3.124-.612-3.312-.104-4 .237-1.125-.029-1.438-.5-1.625-.235-2-.5-.75.437-1.25.625-.688.25-1.312-.125.187-.813-.688-1.125c-.586-.209-1.288-.087-2.38-.111C3.902 5.092 0 11.087 0 18c0 3.42.971 6.605 2.627 9.327.308-.518.231-1.217.185-1.952zm14.5-1.187c.438.062 1.688 0 .688-.812s-1.562-.188-1.438-1.125-.625-.938-.625-.938c0 .688-.5 1.438 0 2.125s.938.687 1.375.75z\"/><path fill=\"#5C913B\" d=\"M23.688 13.75c-1-.812-.25-.562-.125-1.5s-.625-.938-.625-.938c0 .688-.5 1.438 0 2.125s-1 1.25-.562 1.312 2.312-.187 1.312-.999zm-3.88 9.75c.62.688.38 0 1.192-.312s-.688-1-1.188-1.375-.997-.389-1.434.438c-.496.937.81.561 1.43 1.249zm7.317 1.25c-.312-.375-1-.562-1.75-.545-.75.018-.688-.83-1.438-.768s-1.286-.504-1.625-.679c-.737-.38-.25.491 0 1.446s1.188.232 2.062.732.938-.188 1.75.062 1.125.812 1.904.75-.59-.623-.903-.998zM25.5 27.5c-.312-.625-1.226-1.188-1.601-1.505s-.962-.424-1.462-.24-.812 0-1.062-.495-.688-.322-1.062-.26-1.875.688-2.75 1.125-1.273.817-1.847 1.375c-.898.874-.403.312 0 .875.403.562-.442 2.312-.504 3.312s1.602-.312 2.227-.438.441-.5.941-.875.825-.463 1.374.037c.549.5 1.268.963 1.268 1.525s1.979 1.5 2.729 1.125 1.188-1.125 1.875-1.75.438-1.812.625-2.562-.439-.624-.751-1.249z\"/></svg>","1f9c3":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#E3A919\" d=\"m28.337 32.563-2.579 3.082c-.552.553-1.758.007-1.758-.545V12.001c0-.552 2.372-4.501 5-4.501l-.028 23.007c0 1.134-.093 1.308-.635 2.056z\"/><path fill=\"#FFD983\" d=\"M26 10.454H9l.194-.348L12.74 7.5c.486-.379.831-.5 1.383-.5h14.363c.188 0 .514.277.344.47L26 10.454z\"/><path fill=\"#FFCC4D\" d=\"M25 36H10a1 1 0 0 1-1-1V10.454S9.448 10 10 10h15c.552 0 1 .454 1 .454V35a1 1 0 0 1-1 1z\"/><circle cx=\"15\" cy=\"27\" r=\"3\" fill=\"#F4900C\"/><circle cx=\"15\" cy=\"21\" r=\"4\" fill=\"#EA596E\"/><circle cx=\"19.5\" cy=\"23.5\" r=\"4.5\" fill=\"#FFE8B6\"/><circle cx=\"19.5\" cy=\"23.5\" r=\"2.5\" fill=\"#FFCC4D\"/><path fill=\"#CCD6DD\" d=\"M22.999 8.464s-.21.431-.967.431-1.033-.431-1.033-.431V4.342c0-1.993.532-3.309 1.582-3.911 1.005-.576 2.326-.398 3.922.535 1.274.743 4.421 2.972 4.496 3.034 0 0 .165.565-.303 1.1-.468.535-.965.447-.965.447-.018-.014-3.101-2.191-4.236-2.855-.881-.515-1.584-.623-1.904-.436-.279.16-.592.726-.592 2.086v4.122z\"/><path fill=\"#99AAB5\" d=\"M25.434.44c-1.124-.446-2.082-.451-2.853-.01-.791.454-1.287 1.314-1.484 2.562l1.975.367c.108-.664.322-.989.52-1.103.22-.129.63-.105 1.146.082L25.434.44z\"/><path fill=\"#FFE8B6\" d=\"M25.931 11H9.5c-.275 0-.5-.225-.5-.5s.225-.5.5-.5h16.431c.275 0 .5.225.5.5s-.225.5-.5.5z\"/><path fill=\"#FFE8B6\" d=\"m28.908 7.796-2.536 3.036c-.163.201-.471.223-.684.05-.214-.173-.255-.479-.093-.68l2.536-3.036c.163-.201.471-.223.684-.05.214.174.255.479.093.68z\"/></svg>","1f9d1-200d-1f91d-200d-1f9d1":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#FFDC5D\" d=\"M18.154 26.76c.271.091.487-.159.586-.302.279-.405.422-1.309.004-2.227-.423-.927-.702-2.072-1.69-3.821-.115-.204-.494-2.746-1.242-4.354-.202-.435-1.495-.684-2.009-.529-.513.154.005.98.037 1.134.344 1.651 1.305 4.077 1.45 4.404.8 1.806 1.965 2.389 2.071 3.706.055.69.205 1.286.6 1.228.092.352.093.728.193.761zm-14.823.204c-.257.126-.504-.094-.62-.222-.33-.365-.591-1.242-.296-2.208.297-.975.424-2.146 1.174-4.01.087-.217.129-2.787.66-4.479.143-.457 1.392-.875 1.922-.789.529.086.124.972.112 1.129-.124 1.682-.758 4.213-.859 4.556-.556 1.895-1.634 2.627-1.566 3.946.036.692-.034 1.302-.433 1.296-.048.363 0 .735-.094.781z\"/><path fill=\"#5C913B\" d=\"M6.488 29.5c-.5-2.734-.263-6.48-.263-6.48h7.644s.238 3.746-.262 6.48c-.063.344-.188 3.344.109 5.5.066.479-2.886.937-2.844-.125.078-1.969-.264-3.513-.328-4.5-.035-.547-.25-1.875-.344-3.208-.011-.018-.295-.018-.306 0-.094 1.333-.308 2.661-.344 3.208-.064.987-.406 2.531-.328 4.5.042 1.062-2.91.604-2.844.125.297-2.156.172-5.156.11-5.5z\"/><path fill=\"#292F33\" d=\"M5.503 36c-.499-.406.041-1.161 1.42-1.402 1.163-.203 2.2-.032 2.363.35.212.493.05 1.052.05 1.052H5.503zm9.117 0c.499-.406-.041-1.161-1.42-1.402-1.163-.203-2.2-.032-2.363.35-.212.493-.05 1.052-.05 1.052h3.833z\"/><path fill=\"#99AAB5\" d=\"M5.246 14.766C6.465 14 8.043 14 8.043 14h4s1.578 0 2.797.766c1.201.754 1.656 3 1.656 3l-2.373.688-.105 5.527h-7.95l-.105-5.527-2.373-.688s.455-2.246 1.656-3z\"/><path fill=\"#FFAC33\" d=\"M12.217.49C11.114.133 8.519.23 7.87 1.074c-1.687.032-3.666 1.557-3.926 3.569-.257 1.991.316 2.915.519 4.412.231 1.696 1.184 2.239 1.947 2.466 1.097 1.449 2.263 1.387 4.22 1.387 3.823 0 5.644-2.558 5.805-6.902.097-2.629-1.445-4.619-4.218-5.516z\"/><path fill=\"#FFDC5D\" d=\"M8.446 11.599v2.458c0 .905.688 2.72 1.638 2.72s1.638-1.815 1.638-2.72v-2.458H8.446z\"/><path fill=\"#F9CA55\" d=\"M8.446 13.716c.498.563.965.704 1.637.704.671 0 1.142-.142 1.64-.704v-.666H8.446v.666z\"/><path fill=\"#FFDC5D\" d=\"M14.403 6.191c-.37-.512-.843-.925-1.882-1.071.389.178.762.795.811 1.135.049.341.097.616-.211.276-1.235-1.365-2.579-.827-3.912-1.661-.93-.582-1.213-1.226-1.213-1.226s-.114.86-1.525 1.736c-.409.254-.897.819-1.168 1.655-.195.6-.134 1.136-.134 2.05 0 2.67 2.201 4.915 4.915 4.915s4.915-2.265 4.915-4.915c0-1.661-.174-2.31-.596-2.894z\"/><path fill=\"#C1694F\" d=\"M12 12H8s0 1 2 1 2-1 2-1z\"/><circle cx=\"7.5\" cy=\"8.5\" r=\".5\" fill=\"#662113\"/><circle cx=\"12.5\" cy=\"8.5\" r=\".5\" fill=\"#662113\"/><path fill=\"#C1694F\" d=\"M9 10h2s0 1-1 1-1-1-1-1z\"/><path fill=\"#FFDC5D\" d=\"M18.074 26.76c-.271.091-.487-.159-.586-.302-.279-.405-.422-1.309-.004-2.227.423-.927.702-2.072 1.69-3.821.115-.204.494-2.746 1.242-4.354.202-.435 1.495-.684 2.009-.529.513.154-.005.98-.037 1.134-.344 1.651-1.305 4.077-1.45 4.404-.8 1.806-1.965 2.389-2.071 3.706-.055.69-.205 1.286-.6 1.228-.093.352-.094.728-.193.761zm14.595.204c.257.126.504-.094.62-.222.33-.365.591-1.242.296-2.208-.297-.975-.424-2.146-1.174-4.01-.087-.217-.129-2.787-.66-4.479-.143-.457-1.392-.875-1.922-.789-.529.086-.124.972-.112 1.129.124 1.682.758 4.213.859 4.556.556 1.895 1.634 2.627 1.566 3.946-.036.692.034 1.302.433 1.296.048.363 0 .735.094.781z\"/><path fill=\"#4289C1\" d=\"M29.512 29.5c.5-2.734.263-6.48.263-6.48h-7.644s-.238 3.746.262 6.48c.063.344.188 3.344-.109 5.5-.066.479 2.886.937 2.844-.125-.078-1.969.264-3.513.328-4.5.035-.547.25-1.875.344-3.208.011-.018.295-.018.306 0 .094 1.333.308 2.661.344 3.208.064.987.406 2.531.328 4.5-.042 1.062 2.91.604 2.844.125-.297-2.156-.172-5.156-.11-5.5z\"/><path fill=\"#292F33\" d=\"M30.497 36c.499-.406-.041-1.161-1.42-1.402-1.163-.203-2.2-.032-2.363.35-.212.493-.05 1.052-.05 1.052h3.833zm-9.117 0c-.499-.406.041-1.161 1.42-1.402 1.163-.203 2.2-.032 2.363.35.212.494.05 1.053.05 1.053L21.38 36z\"/><path fill=\"#FA743E\" d=\"M30.754 14.766C29.535 14 27.957 14 27.957 14h-4s-1.578 0-2.797.766c-1.201.754-1.656 3-1.656 3l2.373.688.105 5.527h7.95l.105-5.527 2.373-.688s-.455-2.246-1.656-3z\"/><path fill=\"#FFAC33\" d=\"M28.015.49c-1.103-.357-3.699-.26-4.347.584-1.687.032-3.666 1.557-3.926 3.569-.257 1.991.316 2.915.519 4.412.231 1.696 1.184 2.239 1.947 2.466 1.097 1.449 2.263 1.387 4.22 1.387 3.823 0 5.644-2.558 5.805-6.902.097-2.629-1.445-4.619-4.218-5.516z\"/><path fill=\"#FFDC5D\" d=\"M24.239 11.599v2.458c0 .905.688 2.72 1.638 2.72s1.638-1.815 1.638-2.72v-2.458h-3.276z\"/><path fill=\"#F9CA55\" d=\"M24.24 13.716c.498.563.965.704 1.637.704.671 0 1.142-.142 1.64-.704v-.666H24.24v.666z\"/><path fill=\"#FFDC5D\" d=\"M30.201 6.191c-.37-.512-.844-.925-1.882-1.071.389.178.762.795.811 1.135.049.341.097.616-.211.276-1.235-1.365-2.579-.827-3.912-1.661-.931-.582-1.214-1.226-1.214-1.226s-.114.86-1.525 1.736c-.409.254-.897.819-1.168 1.655-.195.6-.134 1.136-.134 2.05 0 2.67 2.201 4.915 4.915 4.915s4.915-2.265 4.915-4.915c.001-1.661-.173-2.31-.595-2.894z\"/><path fill=\"#C1694F\" d=\"M28 12h-4s0 1 2 1 2-1 2-1z\"/><circle cx=\"23.5\" cy=\"8.5\" r=\".5\" fill=\"#662113\"/><circle cx=\"28.5\" cy=\"8.5\" r=\".5\" fill=\"#662113\"/><path fill=\"#C1694F\" d=\"M25 10h2s0 1-1 1-1-1-1-1z\"/></svg>","1f9d1-200d-1f3a4":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#FFDC5D\" d=\"M13.6 26h16v10h-16z\"/><path fill=\"#292F33\" d=\"M29.6 26v10h6v-4c0-3.314-2.685-6-6-6zm-16 0a6 6 0 0 0-6 6v4h6V26z\"/><path fill=\"#FF7862\" d=\"M21.783 36h9.001l5.083-6.925s-3.333-3.729-9.771-4.95c0 1.304.988 3.337.988 3.337l-5.301 7.006V36z\"/><path fill=\"#FF7862\" d=\"M21.783 36h-9.001l-5.083-6.925s3.333-3.729 9.771-4.95c0 1.304-.988 3.337-.988 3.337l5.301 7.006V36z\"/><path fill=\"#DE2F33\" d=\"M33.534 27.094s-2.453-1.665-4.656-2.447c-3.058-1.086-2.375 1.939-2.375 1.939s-3.82 6.429-4.72 7.883c0-.001 7.034-5.535 11.751-7.375zm-23.502 0s2.453-1.665 4.656-2.447c3.058-1.086 2.375 1.939 2.375 1.939s3.82 6.429 4.72 7.883c0-.001-7.035-5.535-11.751-7.375z\"/><path fill=\"#FF5540\" d=\"M21.784 34.563s7.333-7.479 12.125-8.354c-4.083-3.417-10.125-3.042-10.125-3.042 0 1.224 1.988 1.368 1.988 2.882 0 2.485-3.09 6.703-3.989 8.067l.001.447z\"/><path fill=\"#FF5540\" d=\"M21.782 34.563s-7.333-7.479-12.125-8.354c4.083-3.417 10.125-3.042 10.125-3.042 0 1.224-1.988 1.368-1.988 2.882 0 2.485 3.09 6.703 3.989 8.067l-.001.447z\"/><path fill=\"#FFDC5D\" d=\"M17.782 26s.5 3.5 4 3.5 4-3.5 4-3.5v-4h-8v4z\"/><path fill=\"#F9CA55\" d=\"M17.782 24c1.216 1.374 2.355 1.719 3.996 1.719 1.639 0 2.787-.346 4.004-1.719v-1.625h-8V24z\"/><path fill=\"#FF605E\" d=\"M33.702 11.938c.208-1.924-.128-3.959-2.262-5.42l-.004-.008a4.454 4.454 0 0 1 2.234 1.362c-1.301-3.789-5.222-6.067-9.318-6.723-2.05-.427-5.387-.171-6.414 1.164-2.944.057-5.397 2.759-6.001 6.212-.456 2.604.193 6.816 1.342 8.726 1.541 2.56 2.427-1.457 3.758-1.06 1.914 2.529 2.302 6.776 5.719 6.776 6.506 0 9.133-4.248 9.52-11.489.136.528.246 1.087.426 1.682.434 1.437 1.818 1.586 1.818 1.586s-1.032-.827-.818-2.808z\"/><path fill=\"#FFDC5D\" d=\"M29.342 11.243c-.646-.894-1.472-1.614-3.284-1.868.68.311 1.331 1.387 1.416 1.982.085.595.17 1.076-.368.481-2.155-2.382-4.502-1.444-6.827-2.899-1.624-1.016-2.119-2.141-2.119-2.141s-.198 1.5-2.661 3.029c-.714.443-1.566 1.43-2.038 2.888-.34 1.048-.234 1.982-.234 3.578 0 4.66 3.841 8.578 8.578 8.578s8.578-3.953 8.578-8.578c-.002-2.898-.305-4.03-1.041-5.05z\"/><path fill=\"#DD2F45\" d=\"m15.206 21.744 7.043-8.445-2.797.614 2.91-4.16c-.693-.16-1.39-.379-2.084-.814-1.203-.753-1.785-1.562-2.006-1.933l-4.543 11.231c.044.152.096.298.146.447l1.963-.805-1.236 3.033c.186.288.386.568.604.832z\"/><path fill=\"#C1694F\" d=\"M22.756 18.677H20.85a.477.477 0 1 1 0-.954h1.906a.477.477 0 1 1 0 .954z\"/><path fill=\"#662113\" d=\"M17.99 15.341a.953.953 0 0 1-.953-.953v-.953a.953.953 0 0 1 1.906 0v.953a.952.952 0 0 1-.953.953zm7.626 0a.953.953 0 0 1-.953-.953v-.953a.953.953 0 0 1 1.906 0v.953a.953.953 0 0 1-.953.953z\"/><path fill=\"#C1694F\" d=\"M21.929 22.657c-2.754 0-3.6-.705-3.741-.848a.655.655 0 0 1 .902-.95c.052.037.721.487 2.839.487 2.2 0 2.836-.485 2.842-.49a.638.638 0 0 1 .913.015.67.67 0 0 1-.014.939c-.142.142-.987.847-3.741.847\"/><path fill=\"#424143\" d=\"M10.363 20a3.07 3.07 0 0 0-3.069 3.07c0 .478.119.925.314 1.328l-.232-.232a.816.816 0 0 0-1.212.045L.676 30.433c-.544.628-.798 1.643.011 2.452.809.809 1.807.574 2.454.013l.892-.815V36h1.784v-5.546l3.443-3.146a.815.815 0 0 0 .045-1.211l-.271-.271c.404.196.851.315 1.33.315A3.07 3.07 0 1 0 10.363 20z\"/><path fill=\"#59595C\" d=\"M12.011 26.035a.384.384 0 0 1-.543 0l-4.07-4.07a.383.383 0 0 1 0-.542l.543-.543c.15-.15.393-.15.543 0l4.07 4.07c.15.15.15.393 0 .543l-.543.542z\"/></svg>","203c":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><circle cx=\"11\" cy=\"31\" r=\"3\" fill=\"#BE1931\"/><path fill=\"#BE1931\" d=\"M14 23a3 3 0 1 1-6 0V4a3 3 0 1 1 6 0v19z\"/><circle cx=\"25\" cy=\"31\" r=\"3\" fill=\"#BE1931\"/><path fill=\"#BE1931\" d=\"M28 23a3 3 0 0 1-6 0V4a3 3 0 0 1 6 0v19z\"/></svg>","1f3b5":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#5DADEC\" d=\"M34.209.206 11.791 2.793C10.806 2.907 10 3.811 10 4.803v18.782A7.94 7.94 0 0 0 7 23c-3.865 0-7 2.685-7 6 0 3.314 3.135 6 7 6s7-2.686 7-6V10.539l18-2.077v13.124A7.92 7.92 0 0 0 29 21c-3.865 0-7 2.685-7 6 0 3.314 3.135 6 7 6s7-2.686 7-6V1.803c0-.992-.806-1.71-1.791-1.597z\"/></svg>","eraser":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><g transform=\"rotate(-22 18 18)\"><rect x=\"4\" y=\"12\" width=\"28\" height=\"12\" rx=\"2.6\" fill=\"#F7DEE5\"/><rect x=\"13\" y=\"11.4\" width=\"19.6\" height=\"13.2\" rx=\"1.4\" fill=\"#55ACEE\"/><rect x=\"13\" y=\"11.4\" width=\"19.6\" height=\"3\" rx=\"1\" fill=\"#88C9F9\"/><path d=\"M17 18.5h11.5M17 21.5h7\" stroke=\"#FFFFFF\" stroke-width=\"1.3\" stroke-linecap=\"round\" opacity=\".85\"/><rect x=\"4\" y=\"21\" width=\"9.4\" height=\"3\" rx=\"1\" fill=\"#EBC4CF\"/></g><circle cx=\"5.5\" cy=\"29.5\" r=\"1\" fill=\"#F4ABBA\"/><circle cx=\"8.6\" cy=\"31.5\" r=\".8\" fill=\"#F4ABBA\"/><circle cx=\"4\" cy=\"32.5\" r=\".7\" fill=\"#F4ABBA\"/></svg>","274c":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#DD2E44\" d=\"M21.533 18.002 33.768 5.768a2.5 2.5 0 0 0-3.535-3.535L17.998 14.467 5.764 2.233a2.498 2.498 0 0 0-3.535 0 2.498 2.498 0 0 0 0 3.535l12.234 12.234L2.201 30.265a2.498 2.498 0 0 0 1.768 4.267c.64 0 1.28-.244 1.768-.732l12.262-12.263 12.234 12.234a2.493 2.493 0 0 0 1.768.732 2.5 2.5 0 0 0 1.768-4.267L21.533 18.002z\"/></svg>","31-20e3":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#3B88C3\" d=\"M36 32a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v28z\"/><path fill=\"#FFF\" d=\"M16.462 11.175h-1.829c-1.488 0-2.108-1.085-2.108-2.139 0-1.085.775-2.14 2.108-2.14h4.402c1.334 0 2.078.961 2.078 2.201V26.74c0 1.551-.992 2.418-2.326 2.418-1.333 0-2.325-.867-2.325-2.418V11.175z\"/></svg>","1f44c":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#EF9645\" d=\"m23.216 20.937-1.721-6.86-3.947-8.816a2.518 2.518 0 0 1 1.44-3.257 2.516 2.516 0 0 1 3.258 1.44l6.203 15.769-5.233 1.724z\"/><path fill=\"#FFDC5D\" d=\"M31.565 18.449c-.488-2.581-1.988-6.523-1.988-6.523L23.79 1.437a2.518 2.518 0 1 0-4.498 2.268l5.33 9.547c.013.022 1.413 5.491 1.413 5.491-1.078-.995-2.607-2.359-4.015-3.618-3.098-2.772-4.936-3.811-4.936-3.811-.71-.443-1.179-.506-2.132-.059L9.08 13.823c-.157.078-.29.188-.395.329l-2.313 3.086a2.517 2.517 0 0 0 .315 3.547 2.521 2.521 0 0 0 3.548-.314c.048-.058 1.78-2.56 1.936-2.64 1.037-.533 2.965-1.447 3.808-1.42.897.029 6.281 5.957 6.281 5.957.206.259.23.618.06.902l-2.915 5.228a.79.79 0 0 1-.33.303l-2.674 1.5a.794.794 0 0 1-.496.067l-5.27-2.272a1.125 1.125 0 0 1-.592-.583 12.297 12.297 0 0 1-.899-3.639 2.518 2.518 0 0 0-2.634-2.398 2.514 2.514 0 0 0-2.398 2.633c.013.263.351 5.64 4.727 9.292 2.528 2.108 5.654 2.924 9.649 2.387 4.612-.619 7.469-1.233 11.506-9.558 1.117-2.305 1.903-6.024 1.571-7.781z\"/></svg>","1f646":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#FFAC33\" d=\"M21.906 1.262c-2.02-.654-6.772-.475-7.96 1.069-3.089.059-6.713 2.851-7.188 6.535-.47 3.645.578 5.338.951 8.079.422 3.106 2.168 4.099 3.564 4.515C13.281 24.114 15.415 24 19 24c7 0 10.334-4.684 10.629-12.639.178-4.812-2.645-8.456-7.723-10.099z\"/><path fill=\"#FFDC5D\" d=\"M25.909 11.701c-.677-.938-1.545-1.693-3.446-1.96.713.327 1.396 1.455 1.485 2.079.089.624.178 1.129-.386.505-2.26-2.499-4.722-1.515-7.162-3.041-1.704-1.066-2.223-2.246-2.223-2.246s-.208 1.574-2.792 3.178c-.749.465-1.643 1.5-2.139 3.03C8.889 14.345 9 15.325 9 17c0 4.889 4.029 9 9 9s9-4.147 9-9c0-3.041-.319-4.229-1.091-5.299z\"/><path fill=\"#FA743E\" d=\"M32 6.625 29 5l-2 1.625s3 7.25 3 11.125S26.5 27 26.5 27h-17S6 21.625 6 17.75 9 6.625 9 6.625L7 5 4 6.625S0 13.75 0 17.75 5.5 36 5.5 36h25S36 21.75 36 17.75 32 6.625 32 6.625z\"/><path fill=\"#FFDC5D\" d=\"M15 22v6a3 3 0 1 0 6 0v-6h-6zm4.24-19.604c.042-.521.593-.727 1.146-.708 0 0 5.456.311 7.521 1.271C30.522 4.174 32 6.625 32 6.625h-5S25.917 5.104 25.062 4.5c-.881-.623-4.222-1.215-4.719-1.312s-1.145-.271-1.103-.792zm-2.48 0c-.042-.521-.593-.727-1.146-.708 0 0-5.456.311-7.521 1.271C5.478 4.174 4 6.625 4 6.625h5s1.083-1.521 1.938-2.125c.881-.623 4.222-1.215 4.719-1.312.496-.098 1.145-.271 1.103-.792z\"/><path fill=\"#C1694F\" d=\"M22 21h-8s1 2 4 2 4-2 4-2zm-3-1.5h-2a.5.5 0 0 1 0-1h2a.5.5 0 0 1 0 1z\"/><path fill=\"#662113\" d=\"M14 16a1 1 0 0 1-1-1v-1a1 1 0 0 1 2 0v1a1 1 0 0 1-1 1zm8 0a1 1 0 0 1-1-1v-1a1 1 0 0 1 2 0v1a1 1 0 0 1-1 1z\"/></svg>","1f9fb":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#E1E8ED\" d=\"M7 0h17v24H7z\"/><path fill=\"#99AAB5\" d=\"M7 12h17v12H7z\"/><ellipse cx=\"7\" cy=\"12\" fill=\"#CCD6DD\" rx=\"7\" ry=\"12\"/><ellipse cx=\"24\" cy=\"12\" fill=\"#E1E8ED\" rx=\"8\" ry=\"12\"/><path fill=\"#E1E8ED\" d=\"M32 12v12c0 9 4 12 4 12H18s-4-3-4-12V11l18 1z\"/><path fill=\"#F5F8FA\" d=\"M32 12c0-4.924-1.979-9.15-4.807-11H11.322C13.549 3.284 15 7.316 15 12v14c.429 5.683 2.683 8.3 3.383 9H35.05C33.867 33.496 32 30.151 32 24V12z\"/><ellipse cx=\"6\" cy=\"12\" fill=\"#99AAB5\" rx=\"3\" ry=\"5\"/><path fill=\"#66757F\" d=\"M3.25 10.01C3.712 8.24 4.768 7 6 7c1.657 0 3 2.239 3 5 0 .616-.076 1.2-.198 1.745-.649-2.088-2.871-3.642-5.552-3.735z\"/><path fill=\"#CCD6DD\" d=\"M16.5 13H15v-1h1.5c.275 0 .5.225.5.5s-.225.5-.5.5zm4 0h-2c-.275 0-.5-.225-.5-.5s.225-.5.5-.5h2c.275 0 .5.225.5.5s-.225.5-.5.5zm4 0h-2c-.275 0-.5-.225-.5-.5s.225-.5.5-.5h2c.275 0 .5.225.5.5s-.225.5-.5.5zm4 0h-2c-.275 0-.5-.225-.5-.5s.225-.5.5-.5h2c.275 0 .5.225.5.5s-.225.5-.5.5zm3.5 0h-1.5c-.275 0-.5-.225-.5-.5s.225-.5.5-.5H32v1zM16.5 25H15v-1h1.5c.275 0 .5.225.5.5s-.225.5-.5.5zm4 0h-2c-.275 0-.5-.225-.5-.5s.225-.5.5-.5h2c.275 0 .5.225.5.5s-.225.5-.5.5zm4 0h-2c-.275 0-.5-.225-.5-.5s.225-.5.5-.5h2c.275 0 .5.225.5.5s-.225.5-.5.5zm4 0h-2c-.275 0-.5-.225-.5-.5s.225-.5.5-.5h2c.275 0 .5.225.5.5s-.225.5-.5.5zm3.5 0h-1.5c-.275 0-.5-.225-.5-.5s.225-.5.5-.5H32v1z\"/></svg>","1f64b-200d-2640-fe0f":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#FFAC33\" d=\"M19 0c-1.721 0-3.343.406-4.793 1.111A7.064 7.064 0 0 0 13 1a7 7 0 0 0-7 7v12h.018C6.201 26.467 11.489 31.656 18 31.656S29.799 26.467 29.982 20H30v-9c0-6.075-4.925-11-11-11z\"/><path fill=\"#FFDC5D\" d=\"M9 5v12c0 4.971 4.029 9 9 9s9-4.029 9-9V5H9z\"/><path fill=\"#FFAC33\" d=\"M26.999 5V4H8v7c6 0 6-6 6-6s2 7 14 7V5h-1.001z\"/><path fill=\"#FFDC5D\" d=\"M12.421 2.935a1.283 1.283 0 0 0-1.776.367L10 4.284V2a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v8s0 1 1 1h6l1-1V8.957l2.789-4.246a1.282 1.282 0 0 0-.368-1.776z\"/><path fill=\"#EF9645\" d=\"M4 0h1v5H4zm3 0h1v5H7z\"/><path fill=\"#9268CA\" d=\"M27 27H9l1-17H2v17s0 9 8 9h21v-5a4 4 0 0 0-4-4z\"/><path fill=\"#C1694F\" d=\"M19 19.5h-2a.5.5 0 0 1 0-1h2a.5.5 0 0 1 0 1z\"/><path fill=\"#662113\" d=\"M14 16a1 1 0 0 1-1-1v-1a1 1 0 0 1 2 0v1a1 1 0 0 1-1 1zm8 0a1 1 0 0 1-1-1v-1a1 1 0 1 1 2 0v1a1 1 0 0 1-1 1z\"/><path fill=\"#FFDC5D\" d=\"M15 22v6a3 3 0 1 0 6 0v-6h-6z\"/><path fill=\"#DF1F32\" d=\"M22 22h-8s1 2 4 2 4-2 4-2z\"/><path fill=\"#7450A8\" d=\"M26 32h1v4h-1z\"/></svg>","1f645":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#DD551F\" d=\"M6 28h24v8H6z\"/><path fill=\"#FFAC33\" d=\"M21.906 1.262c-2.02-.654-6.772-.475-7.96 1.069-3.089.059-6.713 2.851-7.188 6.535-.47 3.645.578 5.338.951 8.079.422 3.106 2.168 4.099 3.564 4.515C13.281 24.114 15.415 24 19 24c7 0 10.334-4.684 10.629-12.639.178-4.812-2.645-8.456-7.723-10.099z\"/><path fill=\"#FFDC5D\" d=\"M25.909 11.701c-.677-.938-1.545-1.693-3.446-1.96.713.327 1.396 1.455 1.485 2.079.089.624.178 1.129-.386.505-2.26-2.499-4.722-1.515-7.162-3.041-1.704-1.066-2.223-2.246-2.223-2.246s-.208 1.574-2.792 3.178c-.749.465-1.643 1.5-2.139 3.03C8.889 14.345 9 15.325 9 17c0 4.889 4.029 9 9 9s9-4.147 9-9c0-3.041-.319-4.229-1.091-5.299z\"/><path fill=\"#C1694F\" d=\"M19 19.5h-2a.5.5 0 0 1 0-1h2a.5.5 0 0 1 0 1z\"/><path fill=\"#662113\" d=\"M14 16a1 1 0 0 1-1-1v-1a1 1 0 0 1 2 0v1a1 1 0 0 1-1 1zm8 0a1 1 0 0 1-1-1v-1a1 1 0 1 1 2 0v1a1 1 0 0 1-1 1z\"/><path fill=\"#F9CA55\" d=\"M3.195 18.025c.263-.484.776-.74 1.268-.694.034-.064 7.084 2.942 7.084 2.942l-1.268 1.547c-.7.854-1.907 1.023-2.696.376l-1.677-1.375-2.26-1.137c-.586-.297-.788-1.039-.451-1.659z\"/><path fill=\"#FFDC5D\" d=\"M.365 14.985c-.35.427-.315 1.035.08 1.359l4.917 2.738 3.569 2.926c.395.323.998.239 1.348-.188l1.268-1.547-1.428-1.17-3.223-1.893-5.183-2.413c-.001 0-.998-.239-1.348.188z\"/><path fill=\"#FA743E\" d=\"M9.52 18.438s19.597 8.657 20.108 8.884c1.19.529 3.154 1.7 3.154 3.678l-.351 4.75a.25.25 0 0 1-.25.25h-3.323a.245.245 0 0 1-.139-.043L9.279 22.898a.25.25 0 0 1-.111-.207v-4.025a.25.25 0 0 1 .352-.228z\"/><path fill=\"#DD551F\" d=\"m18.226 22.266-.779-.324-6.462 2.109 1.482 1.031zm5.203 2.316 1.007.445-5.175 4.594-3.821-.025z\"/><path fill=\"#F9CA55\" d=\"M32.752 18.025a1.319 1.319 0 0 0-1.268-.694c-.034-.064-7.084 2.942-7.084 2.942l1.268 1.547c.7.854 1.907 1.023 2.696.376l1.677-1.375 2.26-1.137c.586-.297.788-1.039.451-1.659z\"/><path fill=\"#FFDC5D\" d=\"M35.582 14.985c.35.427.315 1.035-.08 1.359l-4.917 2.738-3.569 2.926c-.395.323-.998.239-1.348-.188L24.4 20.273l1.428-1.17 3.223-1.892 5.183-2.413c0-.001.998-.24 1.348.187z\"/><path fill=\"#FA743E\" d=\"M26.427 18.438S6.83 27.095 6.319 27.322c-1.19.529-3.154 1.7-3.154 3.678l.351 4.75c0 .138.112.25.25.25h3.323c.05 0 .098-.015.139-.043l19.439-13.059a.25.25 0 0 0 .111-.207v-4.025a.25.25 0 0 0-.351-.228z\"/></svg>","1f372":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#292F33\" d=\"M13.037 34.816C.794 33.013 1 20.719 1 17h34c0 1.914.087 15.77-13.125 17.918-2.042.332-6.458.249-8.838-.102z\"/><path fill=\"#66757F\" d=\"M33.388 13.247c2.467-5.574-8.331-5.254-11.035-4.382A37.649 37.649 0 0 0 18 8.611c-9.389 0-17 3.228-17 8.444 0 1.009.291 1.979.818 2.891-4.327 5.712 4.246 6.786 9.184 5.71 2.136.537 4.5.844 6.998.844 9.389 0 17-4.229 17-9.444 0-1.43-.589-2.704-1.612-3.809z\"/><ellipse cx=\"18\" cy=\"18\" fill=\"#FFCC4D\" rx=\"15\" ry=\"7\"/><path fill=\"#77B255\" d=\"M4 16c-.542-2.169 2-6 7-5 1-1 2.838-2 6-2 2 0 5.612 1.775 4 5-1 2-5 5-10 3-1 1-6 3-7-1z\"/><path fill=\"#5C913B\" d=\"M12 17c-.249.036-.471.073-.678.111C16.17 18.857 20.022 15.956 21 14c1.078-2.156-.181-3.66-1.731-4.423.394 1.822-1.128 6.546-7.269 7.423z\"/><path fill=\"#D99E82\" d=\"M5 16c.525-1.313 5-3 10 3 1 1 4.586 1.586 6 3 1 1 0 2-4 2S3 21 5 16z\"/><path fill=\"#B27962\" d=\"M6.041 20.018C8.589 22.561 14.231 24 17 24c4 0 5-1 4-2-.326-.326-.77-.607-1.268-.86-3.204 1.733-11.68-.144-13.691-1.122z\"/><path fill=\"#FFE8B6\" d=\"M27 19.001c-.209 0-.423-.034-.633-.104l-3-1a2 2 0 0 1 1.265-3.795l3 1A2 2 0 0 1 27 19.001zM26 22h-2a1 1 0 1 1 0-2h2a1 1 0 1 1 0 2z\"/></svg>","1f4ac":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#BDDDF4\" d=\"M18 1C8.059 1 0 7.268 0 15c0 4.368 2.574 8.268 6.604 10.835C6.08 28.144 4.859 31.569 2 35c5.758-.96 9.439-3.761 11.716-6.416 1.376.262 2.805.416 4.284.416 9.941 0 18-6.268 18-14S27.941 1 18 1z\"/><circle cx=\"18\" cy=\"15\" r=\"2\" fill=\"#2A6797\"/><circle cx=\"26\" cy=\"15\" r=\"2\" fill=\"#2A6797\"/><circle cx=\"10\" cy=\"15\" r=\"2\" fill=\"#2A6797\"/></svg>","1f4f7":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#66757F\" d=\"M4 5s0-1 1-1h6s1 0 1 1v2H4V5z\"/><path fill=\"#31373D\" d=\"M0 10s0-4 4-4h28s4 0 4 4v18s0 4-4 4H4s-4 0-4-4V10z\"/><circle cx=\"21\" cy=\"19\" r=\"10\" fill=\"#CCD6DD\"/><circle cx=\"21\" cy=\"19\" r=\"8\" fill=\"#31373D\"/><circle cx=\"21\" cy=\"19\" r=\"5\" fill=\"#3B88C3\"/><circle cx=\"32.5\" cy=\"9.5\" r=\"1.5\" fill=\"#FFF\"/><path fill=\"#F5F8FA\" d=\"M12 9.5a1.5 1.5 0 0 1-1.5 1.5h-5a1.5 1.5 0 1 1 0-3h5A1.5 1.5 0 0 1 12 9.5z\"/></svg>","1f914":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><circle cx=\"18\" cy=\"17.018\" r=\"17\" fill=\"#FFCB4C\"/><path fill=\"#65471B\" d=\"M14.524 21.036a.914.914 0 0 1-.312-.464.799.799 0 0 1 .59-1.021c4.528-1.021 7.577 1.363 7.706 1.465.384.306.459.845.173 1.205-.286.358-.828.401-1.211.097-.11-.084-2.523-1.923-6.182-1.098a.91.91 0 0 1-.764-.184z\"/><ellipse cx=\"13.119\" cy=\"11.174\" fill=\"#65471B\" rx=\"2.125\" ry=\"2.656\"/><ellipse cx=\"24.375\" cy=\"12.236\" fill=\"#65471B\" rx=\"2.125\" ry=\"2.656\"/><path fill=\"#F19020\" d=\"M17.276 35.149s1.265-.411 1.429-1.352c.173-.972-.624-1.167-.624-1.167s1.041-.208 1.172-1.376c.123-1.101-.861-1.363-.861-1.363s.97-.4 1.016-1.539c.038-.959-.995-1.428-.995-1.428s5.038-1.221 5.556-1.341c.516-.12 1.32-.615 1.069-1.694-.249-1.08-1.204-1.118-1.697-1.003-.494.115-6.744 1.566-8.9 2.068l-1.439.334c-.54.127-.785-.11-.404-.512.508-.536.833-1.129.946-2.113.119-1.035-.232-2.313-.433-2.809-.374-.921-1.005-1.649-1.734-1.899-1.137-.39-1.945.321-1.542 1.561.604 1.854.208 3.375-.833 4.293-2.449 2.157-3.588 3.695-2.83 6.973.828 3.575 4.377 5.876 7.952 5.048l3.152-.681z\"/><path fill=\"#65471B\" d=\"M9.296 6.351a.925.925 0 0 1-.391-.399.8.8 0 0 1 .393-1.112c4.266-1.831 7.699-.043 7.843.034.433.231.608.747.391 1.154-.216.405-.74.546-1.173.318-.123-.063-2.832-1.432-6.278.047a.915.915 0 0 1-.785-.042zm12.135 3.75a.924.924 0 0 1-.362-.424.8.8 0 0 1 .468-1.084c4.381-1.536 7.685.48 7.823.567.415.26.555.787.312 1.178-.242.39-.776.495-1.191.238-.12-.072-2.727-1.621-6.267-.379a.924.924 0 0 1-.783-.096z\"/></svg>","2753":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#BE1931\" d=\"M17 27a3 3 0 0 1-3-3v-4a3 3 0 0 1 3-3c.603-.006 6-1 6-5 0-2-2-4-5-4-2.441 0-4 2-4 3a3 3 0 1 1-6 0c0-4.878 4.58-9 10-9 8 0 11 5.982 11 11 0 4.145-2.277 7.313-6.413 8.92-.9.351-1.79.587-2.587.747V24a3 3 0 0 1-3 3z\"/><circle cx=\"17\" cy=\"32\" r=\"3\" fill=\"#BE1931\"/></svg>","1f697":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#DD2E44\" d=\"M13 32h20s3 0 3-4c0-2 0-6-1-7s-8-7-11-7h-6c-3 0-10 7-10 7l-4 1s-3 1-3 3v3s-1 .338-1 1.957C0 32 2 32 2 32h11z\"/><path fill=\"#BBDDF5\" d=\"M20 16h-2c-2 0-8 6-8 6s4.997-.263 10-.519V16zm10 3c-1-1-5-3-7-3h-1v5.379c4.011-.204 7.582-.379 8-.379 1 0 1-1 0-2z\"/><circle cx=\"10\" cy=\"31\" r=\"4\" fill=\"#292F33\"/><circle cx=\"10\" cy=\"31\" r=\"2\" fill=\"#CCD6DD\"/><circle cx=\"27\" cy=\"31\" r=\"4\" fill=\"#292F33\"/><circle cx=\"27\" cy=\"31\" r=\"2\" fill=\"#CCD6DD\"/></svg>","1f4fc":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#31373D\" d=\"M36 25s0 4-4 4H4s-4 0-4-4V10c0-4 4-4 4-4h28s4 0 4 4v15z\"/><path fill=\"#CCD6DD\" d=\"M32 12h-6s-1 0-1 1v8s0 1 1 1h6c1 0 2-2 2-5s-1-5-2-5z\"/><path d=\"M29.894 12H26s-1 0-1 1v1a3 3 0 0 1 0 6v1s0 1 1 1h3.895A6.973 6.973 0 0 0 32 17a6.978 6.978 0 0 0-2.106-5z\"/><path fill=\"#66757F\" d=\"M28 17a3 3 0 0 0-3-3v6a3 3 0 0 0 3-3z\"/><path fill=\"#CCD6DD\" d=\"M4 12h6s1 0 1 1v8s0 1-1 1H4c-1 0-2-2-2-5s1-5 2-5z\"/><path d=\"M11 20a3 3 0 1 1 0-6v-1c0-1-1-1-1-1H6.106C4.808 13.271 4 15.04 4 17s.808 3.729 2.106 5H10c1 0 1-1 1-1v-1z\"/><path fill=\"#66757F\" d=\"M8 17a3 3 0 0 0 3 3v-6a3 3 0 0 0-3 3z\"/><path fill=\"#88C9F9\" d=\"M13 14s0-1 1-1h8s1 0 1 1v6s0 1-1 1h-8s-1 0-1-1v-6z\"/><path d=\"M34 26a1 1 0 0 1-1 1H3a1 1 0 1 1 0-2h30a1 1 0 0 1 1 1z\"/></svg>","1fa7a":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#31373D\" d=\"m28.977 16.492.011-.006a6.944 6.944 0 0 1-4.676.372 6.937 6.937 0 0 1-3.947-2.796c.019.028.034.058.054.086L19 14l-.213 1.302a8.913 8.913 0 0 0 4.069 3.174l-.084.311c-.408 1.521-.275 3.296-.134 5.176.184 2.45.375 4.984-.665 6.933-.978 1.829-2.921 2.919-5.205 2.919h-.032c-2.129-.01-4.063-.98-4.813-2.415-.538-1.03-.597-2.431-.66-3.912-.101-2.393-.214-5.104-2.268-7.443l-3.949-4.501-1.503 1.319 3.949 4.5c1.588 1.811 1.682 4.046 1.773 6.209.069 1.636.14 3.328.885 4.754 1.101 2.106 3.682 3.476 6.577 3.489h.042c3.035 0 5.638-1.484 6.968-3.977 1.314-2.461 1.092-5.417.895-8.025-.128-1.704-.249-3.315.071-4.506l.085-.318c.451.069.902.113 1.352.113a8.924 8.924 0 0 0 3.644-.795L30 17l-1.023-.508z\"/><path fill=\"#99AAB5\" d=\"M1.258 18.867a4 4 0 1 1 6.015-5.277 4 4 0 0 1-6.015 5.277z\"/><path fill=\"#31373D\" d=\"M2.762 17.548a2 2 0 1 1 3.005-2.638 2 2 0 0 1-3.005 2.638z\"/><path fill=\"#99AAB5\" d=\"m29.791 18.318-.814-1.826a6.98 6.98 0 0 0 3.911-4.579l.778-2.897a2.004 2.004 0 0 0-1.413-2.451l.52-1.932a4.005 4.005 0 0 1 2.825 4.901l-.778 2.897a8.975 8.975 0 0 1-5.029 5.887zm-11.006-3.014a8.985 8.985 0 0 1-1.35-7.542l.778-2.897a4.004 4.004 0 0 1 4.9-2.826l-.519 1.932a2.001 2.001 0 0 0-2.45 1.413l-.778 2.898a6.982 6.982 0 0 0 1.051 5.867l-1.632 1.155z\"/><path fill=\"#31373D\" d=\"M22.56 6.032a1.5 1.5 0 0 1-1.059-1.838l.778-2.897a1.5 1.5 0 0 1 2.897.779l-.778 2.897a1.5 1.5 0 0 1-1.838 1.059zm8.692 2.335a1.5 1.5 0 0 1-1.059-1.838l.778-2.897a1.5 1.5 0 0 1 2.898.779l-.778 2.897a1.501 1.501 0 0 1-1.839 1.059z\"/></svg>","1f373":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#292F33\" d=\"M34.238 27.931c-.704-.703-3.857-2.661-6.935-4.364A14.915 14.915 0 0 0 30 15c0-8.284-6.716-15-15-15C6.715 0 0 6.716 0 15c0 8.284 6.715 15 15 15 3.159 0 6.086-.981 8.504-2.649 1.705 3.081 3.666 6.24 4.37 6.944C29.288 35.709 31 36.002 32 36c1.177-.002 4.055-2.881 4-4-.049-.999-.348-2.655-1.762-4.069z\"/><circle cx=\"15\" cy=\"15\" r=\"12\" fill=\"#66757F\"/><path fill=\"#F5F8FA\" d=\"M16 25c4.863-1.533 4-5 4-9s4.001-6.708.334-9.75c-2.177-1.806-6.75-2.417-8.875-1.625C9.506 5.352 7 6.833 7 9.833s-.058 2.927-1.708 5.625C2.667 19.75 9.125 27.167 16 25z\"/><circle cx=\"13\" cy=\"18\" r=\"4\" fill=\"#FFAC33\"/></svg>","back":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"1 3 34 32\"><rect x=\"0\" y=\"32\" width=\"36\" height=\"2.2\" rx=\"1.1\" fill=\"#CCD6DD\"/><circle cx=\"24.5\" cy=\"10.4\" r=\"5\" fill=\"#DD2E44\"/><circle cx=\"22.75\" cy=\"8.50\" r=\"1.60\" fill=\"#FFFFFF\" opacity=\".55\"/><g transform=\"translate(-1 0)\"><path d=\"M8 14h20l-3-6H11z\" fill=\"#E8B996\"/><rect x=\"8\" y=\"14\" width=\"20\" height=\"18\" rx=\"1\" fill=\"#D99E82\"/><path d=\"M18 8v6M18 14v7\" stroke=\"#C1694F\" stroke-width=\"2\"/></g></svg>","top":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"2 4 32 31\"><rect x=\"0\" y=\"32\" width=\"36\" height=\"2.2\" rx=\"1.1\" fill=\"#CCD6DD\"/><rect x=\"3\" y=\"16\" width=\"30\" height=\"4\" rx=\"1.4\" fill=\"#C1694F\"/><rect x=\"3\" y=\"16\" width=\"30\" height=\"1.4\" rx=\".7\" fill=\"#D99E82\"/><rect x=\"5.5\" y=\"19.6\" width=\"3\" height=\"12.6\" rx=\"1\" fill=\"#A0563F\"/><rect x=\"27.5\" y=\"19.6\" width=\"3\" height=\"12.6\" rx=\"1\" fill=\"#A0563F\"/><circle cx=\"18\" cy=\"10.8\" r=\"5\" fill=\"#DD2E44\"/><circle cx=\"16.25\" cy=\"8.90\" r=\"1.60\" fill=\"#FFFFFF\" opacity=\".55\"/></svg>","1f46e":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#2A6797\" d=\"M32 36.001V35c0-4-3.685-7-7-7H11c-3.313 0-7 3-7 7v1.001h28z\"/><ellipse cx=\"18.003\" cy=\"7.501\" fill=\"#2A6797\" rx=\"12\" ry=\"7.5\"/><path fill=\"#FFDC5D\" d=\"M13.64 28.101s2.848 1.963 4.36 1.963c1.512 0 4.359-1.963 4.359-1.963V24.29h-8.72v3.811z\"/><path fill=\"#F9CA55\" d=\"M13.632 25.702c1.216 1.374 2.724 1.746 4.364 1.746 1.639 0 3.146-.373 4.363-1.746v-3.491h-8.728v3.491z\"/><path fill=\"#FFAC33\" d=\"M9.002 8.5c-.372.702-1.092 1.47-1.193 2.288-.425 3.448.522 5.05.86 7.643.382 2.938 1.961 3.878 3.224 4.271 1.816 2.51 3.747 2.402 6.989 2.402 6.331 0 9.088-4.491 9.355-12.016.061-1.722-.379-3.224-1.058-4.587H9.002z\"/><path fill=\"#FFDC5D\" d=\"M25.16 13.47c-.613-.887-1.397-1.602-3.116-1.854.645.309 1.263 1.377 1.343 1.967.081.59.161 1.068-.349.478-2.045-2.364-4.271-1.433-6.478-2.877-1.541-1.009-2.011-2.124-2.011-2.124s-.188 1.489-2.525 3.007c-.677.44-1.486 1.419-1.934 2.866-.322 1.04-.222 1.967-.222 3.551 0 4.625 3.644 8.514 8.14 8.514s8.14-3.923 8.14-8.514c-.002-2.879-.29-4.003-.988-5.014z\"/><path fill=\"#C1694F\" d=\"M18 24.467c-2.754 0-3.6-.705-3.741-.848a.655.655 0 0 1 .902-.95c.052.037.721.487 2.839.487 2.2 0 2.836-.485 2.842-.49a.638.638 0 0 1 .913.015.669.669 0 0 1-.014.938c-.141.143-.987.848-3.741.848m.904-3.62h-1.809c-.25 0-.452-.212-.452-.473s.202-.473.452-.473h1.809c.25 0 .452.212.452.473a.462.462 0 0 1-.452.473z\"/><path fill=\"#662113\" d=\"M14.382 17.536c-.499 0-.904-.424-.904-.946v-.946c0-.522.405-.946.904-.946s.904.424.904.946v.946c.001.522-.404.946-.904.946zm7.236 0c-.499 0-.904-.424-.904-.946v-.946c0-.522.405-.946.904-.946s.904.424.904.946v.946c0 .522-.405.946-.904.946z\"/><path fill=\"#2A6797\" d=\"M8.5 8v1c0 1.105 4.253 2 9.5 2s9.5-.895 9.5-2V8h-19z\"/><path fill=\"#4289C1\" d=\"M27.001 8V6S23.251 3.75 18 3.75C12.752 3.75 9.002 6 9.002 6v2h17.999z\"/><path fill=\"#FDCB58\" d=\"M27.5 8h-19c-.275 0-.5.225-.5.5s.225.5.5.5h19c.275 0 .5-.225.5-.5s-.225-.5-.5-.5z\"/><path fill=\"#193D59\" d=\"M19.947 32.277c.886.622 1.812 1.245 2.147 1.379.018.007.016-.11.012-.114-1.958-2.292-4.084-3.534-4.084-3.534l.013-.009-.014.001h-.03l.011.008s-2.09 1.225-4.035 3.48c.013.103.037.158.076.137.297-.16 1.175-.766 2.03-1.368.039.112.078.213.112.275.156.281.528.906.528.906s-.753.562-1.035 2.563h4.667c-.281-1.595-1.031-2.563-1.031-2.563s.375-.625.531-.906c.031-.059.066-.151.102-.255z\"/><path fill=\"#4289C1\" d=\"M18.001 30.008s-.01-.006-.011-.008c-.124-.084-4.14-2.817-4.698-3.375-.271-.271-.97.905-.958 1.208.041 1.084 1.386 5.939 1.583 5.709l.049-.054c1.945-2.256 4.035-3.48 4.035-3.48zm.02 0s2.126 1.242 4.084 3.534c.004.005.011-.005.016-.005.237.029 1.527-4.642 1.567-5.704.012-.303-.688-1.479-.958-1.208-.557.557-4.56 3.282-4.696 3.374l-.013.009z\"/><path fill=\"#1E4B6E\" d=\"M18.016 30.688c-.562.031-1.452.941-1.359 1.328.427 1.785.779 1.312 1.391 1.312.542 0 .93.437 1.391-1.391.12-.478-1.034-1.272-1.423-1.249zm.026 3.145c-1.477 0-2.019 2.167-2.019 2.167h4.023c.001 0-.527-2.167-2.004-2.167z\"/><path fill=\"#FDCB58\" d=\"M20.25 1.501h-.002a.737.737 0 0 0-.57.282c-.281.069-.667.084-1.157-.071a.748.748 0 0 0-1.04.001c-.491.155-.877.14-1.157.071a.738.738 0 0 0-.571-.282h-.002a.749.749 0 1 0 0 1.5h.002c0 3 1.498 3.75 2.247 3.75.751 0 2.248-.75 2.248-3.75h.002a.75.75 0 1 0 0-1.501z\"/><path fill=\"#4289C1\" d=\"m11.51 29.389-5.738 1.754a.502.502 0 0 1-.625-.332l-.293-.957a.502.502 0 0 1 .332-.624l5.738-1.754a.501.501 0 0 1 .624.331l.292.957a.5.5 0 0 1-.33.625\"/><circle cx=\"10.55\" cy=\"28.616\" r=\".576\" fill=\"#FFF\"/><path fill=\"#4289C1\" d=\"m24.502 29.389 5.738 1.754a.502.502 0 0 0 .625-.332l.293-.957a.502.502 0 0 0-.332-.624l-5.739-1.754a.501.501 0 0 0-.624.331l-.292.957a.502.502 0 0 0 .331.625\"/><circle cx=\"25.268\" cy=\"28.589\" r=\".576\" fill=\"#FFF\"/></svg>","1f1e7-1f1f7":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#009B3A\" d=\"M36 27a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v18z\"/><path fill=\"#FEDF01\" d=\"M32.728 18 18 29.124 3.272 18 18 6.875z\"/><circle cx=\"17.976\" cy=\"17.924\" r=\"6.458\" fill=\"#002776\"/><path fill=\"#CBE9D4\" d=\"M12.277 14.887a6.406 6.406 0 0 0-.672 2.023c3.995-.29 9.417 1.891 11.744 4.595.402-.604.7-1.28.883-2.004-2.872-2.808-7.917-4.63-11.955-4.614z\"/><path fill=\"#88C9F9\" d=\"M12 18.233h1v1h-1zm1 2h1v1h-1z\"/><path fill=\"#55ACEE\" d=\"M15 18.233h1v1h-1zm2 1h1v1h-1zm4 2h1v1h-1zm-3 1h1v1h-1zm3-6h1v1h-1z\"/><path fill=\"#3B88C3\" d=\"M19 20.233h1v1h-1z\"/></svg>","pencilcase":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><g transform=\"rotate(-38 20 12)\"><rect x=\"9\" y=\"9\" width=\"20\" height=\"4\" rx=\".8\" fill=\"#FFCC4D\"/><rect x=\"9\" y=\"9\" width=\"20\" height=\"1.4\" fill=\"#FFE8A1\"/><path d=\"M29 9l4.5 2-4.5 2z\" fill=\"#D99E82\"/><path d=\"M32.3 10.5l1.2.5-1.2.5z\" fill=\"#292F33\"/><rect x=\"7\" y=\"9\" width=\"2.4\" height=\"4\" rx=\".6\" fill=\"#F4ABBA\"/></g><rect x=\"22\" y=\"5\" width=\"3\" height=\"16\" rx=\".6\" fill=\"#78B159\" transform=\"rotate(18 23.5 13)\"/><rect x=\"3\" y=\"15\" width=\"30\" height=\"16\" rx=\"7\" fill=\"#9266CC\"/><rect x=\"3\" y=\"15\" width=\"30\" height=\"6\" rx=\"3\" fill=\"#AA8DD8\"/><path d=\"M7 19.6h22\" stroke=\"#553788\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-dasharray=\".2 2\"/><rect x=\"27.4\" y=\"18.2\" width=\"3.4\" height=\"6\" rx=\"1.2\" fill=\"#FFCC4D\"/></svg>","1f469-200d-2695-fe0f":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#3B88C3\" d=\"M31 36v-4.5c0-3.314-3.56-5.5-6.875-5.5h-12C8.812 26 5 28.186 5 31.5V36h26z\"/><path fill=\"#FFAC33\" d=\"M17.945 3.978c4.105 0 10.947 2.053 10.947 10.947 0 8.896 0 10.948-2.053 10.948s-4.79-2.053-8.895-2.053c-4.105 0-6.785 2.053-8.895 2.053-2.287 0-2.053-8.211-2.053-10.948.001-8.894 6.844-10.947 10.949-10.947\"/><path fill=\"#292F33\" d=\"M10.5 32.5h-2c0-4.094 1.877-8.5 6-8.5v2c-3.164 0-4 4.252-4 6.5zm16-4h-2c0-.411-.521-2.5-3-2.5v-2c3.533 0 5 2.931 5 4.5z\"/><circle cx=\"9.5\" cy=\"32.5\" r=\"3\" fill=\"#CCD6DD\"/><circle cx=\"9.5\" cy=\"32.5\" r=\"2\" fill=\"#F5F8FA\"/><path fill=\"#292F33\" d=\"M29.5 34h-2c0-.835-.108-5-2.25-5S23 33.165 23 34h-2c0-4.383 1.589-7 4.25-7s4.25 2.617 4.25 7z\"/><circle cx=\"22\" cy=\"34\" r=\"1\" fill=\"#CCD6DD\"/><circle cx=\"28.5\" cy=\"34\" r=\"1\" fill=\"#CCD6DD\"/><path fill=\"#FFDC5D\" d=\"M14.5 22.409V26l3.5 5 3.5-5v-3.591z\"/><path fill=\"#F9CA55\" d=\"M14.5 24c1.023 1.155 2.112 1.5 3.49 1.5 1.379 0 2.487-.345 3.51-1.5v-2.937h-7V24z\"/><path fill=\"#FFDC5D\" d=\"M9.734 14.627c0-5.834 3.676-10.563 8.211-10.563 4.533 0 8.209 4.73 8.209 10.563s-3.676 10.285-8.209 10.285c-4.535 0-8.211-4.452-8.211-10.285\"/><path fill=\"#DF1F32\" d=\"M17.945 22.452c-1.606 0-2.447-.794-2.537-.885a.685.685 0 0 1 .961-.974c.035.032.551.491 1.576.491 1.038 0 1.555-.473 1.576-.492a.688.688 0 0 1 .963.02c.26.269.26.691-.004.955-.089.091-.929.885-2.535.885\"/><path fill=\"#FFAC33\" d=\"M7.725 17.909c-.021-1-.044-.224-.044-.465 0-3.422 2.053.494 2.053-1.943 0-2.439 1.368-2.683 2.736-4.051.685-.685 2.053-2.026 2.053-2.026s3.421 2.067 6.158 2.067c2.736 0 5.474 1.375 5.474 4.112 0 2.736 2.053-1.584 2.053 1.837 0 .244-.023-.531-.04.469h.719c.006-2 .006-1.924.006-3.202 0-8.894-6.842-12.207-10.948-12.207-4.105 0-10.948 3.257-10.948 12.152 0 .793-.02 1.257.008 3.257h.72z\"/><path fill=\"#662113\" d=\"M14.608 16.796a.85.85 0 0 1-.846-.847v-.845c0-.465.381-.846.846-.846a.85.85 0 0 1 .847.846v.845a.85.85 0 0 1-.847.847m6.765 0a.85.85 0 0 1-.846-.847v-.845c0-.465.381-.846.846-.846.465 0 .846.381.846.846v.845a.85.85 0 0 1-.846.847\"/><path fill=\"#C1694F\" d=\"M18.836 19.409h-1.69a.424.424 0 0 1-.423-.423v-.153c0-.233.189-.424.423-.424h1.69c.233 0 .424.19.424.424v.153a.424.424 0 0 1-.424.423\"/><path fill=\"#FFDC5D\" d=\"M11.444 14.845c0 1.448-.734 2.622-1.639 2.622s-1.639-1.174-1.639-2.622.734-2.623 1.639-2.623 1.639 1.174 1.639 2.623m16.389 0c0 1.448-.733 2.622-1.639 2.622-.905 0-1.639-1.174-1.639-2.622s.733-2.623 1.639-2.623 1.639 1.174 1.639 2.623\"/></svg>","1f3a6":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#3B88C3\" d=\"M36 32a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v28z\"/><path fill=\"#FFF\" d=\"M21 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0zm10.999 2a5 5 0 1 1-10.001-.001A5 5 0 0 1 31.999 13z\"/><path fill=\"#FFF\" d=\"M30 20a4 4 0 0 0-4-4H15a4 4 0 0 0-4 4l-6-4H4v13h1l6-4v2a4 4 0 0 0 4 4h11a4 4 0 0 0 4-4v-7z\"/></svg>","1f3e6":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#66757F\" d=\"M3 16h30v18H3z\"/><path fill=\"#CCD6DD\" d=\"M2 34h32a2 2 0 0 1 2 2H0a2 2 0 0 1 2-2z\"/><path fill=\"#292F33\" d=\"M18 23a3 3 0 0 0-3 3v6h6v-6a3 3 0 0 0-3-3z\"/><path fill=\"#CCD6DD\" d=\"M3 21h4v11H3zm6 0h4v11H9zm20 0h4v11h-4zm-6 0h4v11h-4z\"/><path fill=\"#AAB8C2\" d=\"M2 32h32v2H2z\"/><path fill=\"#66757F\" d=\"M36 11 18 0 0 11z\"/><path fill=\"#CCD6DD\" d=\"M18 2.4 2 12v4h32v-4z\"/><path fill=\"#8899A6\" d=\"M3 19h4v2H3zm6 0h4v2H9zm14 0h4v2h-4zm6 0h4v2h-4z\"/><path fill=\"#CCD6DD\" d=\"M1 12h34v5H1z\"/><path fill=\"#AAB8C2\" d=\"M36 12a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1v-1a1 1 0 0 1 1-1h34a1 1 0 0 1 1 1v1zm0 6a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1v-1a1 1 0 0 1 1-1h34a1 1 0 0 1 1 1v1z\"/><path fill=\"#E1E8ED\" d=\"M13 32h10v2H13z\"/><path fill=\"#F5F8FA\" d=\"M11 34h14v2H11z\"/></svg>","33-20e3":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#3B88C3\" d=\"M36 32a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v28z\"/><path fill=\"#FFF\" d=\"M24.109 12.226c0 1.954-.836 3.659-2.542 4.744 2.232 1.024 3.782 3.101 3.782 5.55 0 3.721-3.41 6.853-7.813 6.853-4.589 0-7.441-3.38-7.441-5.829 0-1.209 1.272-2.077 2.388-2.077 2.108 0 1.612 3.628 5.116 3.628 1.612 0 2.915-1.24 2.915-2.884 0-4.341-5.272-1.147-5.272-4.806 0-3.255 4.402-1.054 4.402-4.496 0-1.179-.836-2.078-2.232-2.078-2.945 0-2.542 3.038-4.651 3.038-1.271 0-2.015-1.147-2.015-2.294 0-2.418 3.317-5.023 6.759-5.023 4.466 0 6.604 3.256 6.604 5.674z\"/></svg>","39-20e3":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#3B88C3\" d=\"M36 32a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v28z\"/><path fill=\"#FFF\" d=\"M25.784 14.241c0 4.682-4.743 11.255-7.875 14.17-.248.248-.62.496-.992.744-.341.217-.682.217-.93.217-.868 0-2.202-1.148-2.202-2.264 0-.434.279-.806.651-1.271 1.24-1.52 3.256-3.504 4.279-4.961l-.062-.062c-.558.248-1.271.372-1.953.372-3.721 0-6.48-3.287-6.48-6.945 0-4.031 3.193-7.689 7.782-7.689 4.775 0 7.782 3.565 7.782 7.689zm-4.837 0c0-1.736-1.086-3.225-2.946-3.225-1.767 0-2.945 1.426-2.945 3.225 0 1.644.992 3.225 2.945 3.225 1.769 0 2.946-1.396 2.946-3.225z\"/></svg>","1fa99":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><circle cx=\"18\" cy=\"19\" r=\"17\" fill=\"#F4900C\"/><circle cx=\"18\" cy=\"17\" r=\"17\" fill=\"#FFCC4D\"/><circle cx=\"18\" cy=\"18\" r=\"14\" fill=\"#FFE8B6\"/><circle cx=\"18\" cy=\"17\" r=\"14\" fill=\"#FFAC33\"/><path fill=\"#FFE8B6\" d=\"M9.543 10.856c0-.545.535-.763.535-.763l7.878-3.7 7.953 3.7s.548.122.548.767v.641H9.543v-.645z\"/><path fill=\"#F4900C\" d=\"M25.929 12.836c0-.584-.505-1.057-1.127-1.057H11.129c-.623 0-1.057.473-1.057 1.057 0 .397.204.739.529.92v.666h2.114v-.529h2.114v.529h2.114v-.529h2.114v.529h2.114v-.529h2.114v.529H25.4v-.693c.317-.188.529-.517.529-.893zM27.514 24a.793.793 0 0 1-.793.793H9.279a.793.793 0 1 1 0-1.586h17.443c.437 0 .792.355.792.793z\"/><path fill=\"#F4900C\" d=\"M26.457 12.2a.529.529 0 0 1-.529.529H10.071a.53.53 0 0 1 0-1.058l15.857.003a.527.527 0 0 1 .529.526zm-14.271.614h11.629V14H12.186z\"/><path fill=\"#FFD983\" d=\"M12.714 20.829c0 .584-.316 1.057-.705 1.057h-.705c-.389 0-.705-.473-.705-1.057v-8.014c0-.584.316-1.057.705-1.057h.705c.389 0 .705.473.705 1.057v8.014zm12.686 0c0 .584-.315 1.057-.705 1.057h-.705c-.389 0-.705-.473-.705-1.057v-8.014c0-.584.315-1.057.705-1.057h.705c.389 0 .705.473.705 1.057v8.014zm-8.457 0c0 .584-.316 1.057-.705 1.057h-.705c-.389 0-.705-.473-.705-1.057v-8.014c0-.584.316-1.057.705-1.057h.705c.389 0 .705.473.705 1.057v8.014zm4.228 0c0 .584-.316 1.057-.705 1.057h-.704c-.389 0-.705-.473-.705-1.057v-8.014c0-.584.316-1.057.705-1.057h.704c.389 0 .705.473.705 1.057v8.014z\"/><path fill=\"#FFCC4D\" d=\"M25.929 21.357c0 .584-.473 1.057-1.057 1.057H11.129a1.057 1.057 0 1 1 0-2.114h13.743c.583 0 1.057.473 1.057 1.057z\"/><path fill=\"#FFD983\" d=\"M26.986 22.414c0 .584-.473 1.057-1.057 1.057H10.071a1.057 1.057 0 1 1 0-2.114h15.857c.584 0 1.058.473 1.058 1.057z\"/><path fill=\"#FFD983\" d=\"M27.514 23.207a.793.793 0 0 1-.793.793H9.279a.793.793 0 1 1 0-1.586h17.443c.437 0 .792.355.792.793z\"/><path fill=\"#FFCC4D\" d=\"M25.929 12.286c0-.584-.505-1.057-1.127-1.057H11.129c-.623 0-1.057.473-1.057 1.057 0 .397.204.739.529.92v.666h2.114v-.529h2.114v.529h2.114v-.529h2.114v.529h2.114v-.529h2.114v.529H25.4v-.693c.317-.188.529-.517.529-.893z\"/><path fill=\"#FFD983\" d=\"M9.543 11.463c0-.545.535-.763.535-.763L17.956 7l7.953 3.7s.548.122.548.767v.291H9.543v-.295z\"/><path fill=\"#FFAC33\" d=\"M18 8.343s-5.455 2.571-5.999 2.803c-.545.231-.363.611.001.611h11.97c.562 0 .429-.429-.017-.661C23.509 10.865 18 8.343 18 8.343z\"/><path fill=\"#FFD983\" d=\"M26.457 11.757a.529.529 0 0 1-.529.529H10.071a.53.53 0 0 1 0-1.058l15.857.003a.527.527 0 0 1 .529.526z\"/></svg>","1f4d5":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#A0041E\" d=\"M35 26a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4V6.313C1 4.104 6.791 0 9 0h20.625C32.719 0 35 2.312 35 5.375V26z\"/><path fill=\"#CCD6DD\" d=\"M33 30a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V6c0-4.119-.021-4 5-4h21a4 4 0 0 1 4 4v24z\"/><path fill=\"#E1E8ED\" d=\"M31 31a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h24a3 3 0 0 1 3 3v24z\"/><path fill=\"#BE1931\" d=\"M31 32a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4h21a4 4 0 0 1 4 4v22z\"/><path fill=\"#DD2E44\" d=\"M29 32a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4h19.335C27.544 8 29 9.456 29 11.665V32z\"/><path fill=\"#A0041E\" d=\"M6 6C4.312 6 4.269 4.078 5 3.25 5.832 2.309 7.125 2 9.438 2H11V0H8.281C4.312 0 1 2.5 1 5.375V32a4 4 0 0 0 4 4h2V6H6z\"/></svg>","1f3e1":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#5C913B\" d=\"M36 33.5a1.5 1.5 0 0 1-1.5 1.5h-33a1.5 1.5 0 0 1 0-3h33a1.5 1.5 0 0 1 1.5 1.5z\"/><path fill=\"#A0041E\" d=\"M12.344 14.702h-2a.5.5 0 0 1-.5-.5v-7a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-.5.5z\"/><path fill=\"#FFCC4D\" d=\"M5.942 32c-.137-4.657-.506-8-.942-8-.435 0-.804 3.343-.941 8h1.883z\"/><path fill=\"#77B255\" d=\"M10 18.731C10 24.306 7.762 26 5 26c-2.761 0-5-1.694-5-7.269C0 13.154 4 5 5 5s5 8.154 5 13.731z\"/><path fill=\"#FFE8B6\" d=\"M8 16 21 3l13 13v16H8z\"/><path fill=\"#FFCC4D\" d=\"M21 16h1v16h-1z\"/><path fill=\"#66757F\" d=\"M34 17a.997.997 0 0 1-.707-.293L21 4.414 8.707 16.707a.999.999 0 1 1-1.414-1.414l13-13a.999.999 0 0 1 1.414 0l13 13A.999.999 0 0 1 34 17z\"/><path fill=\"#66757F\" d=\"M21 17a.999.999 0 0 1-.707-1.707l6.5-6.5a.999.999 0 1 1 1.414 1.414l-6.5 6.5A.997.997 0 0 1 21 17z\"/><path fill=\"#C1694F\" d=\"M13 26h4v6h-4z\"/><path fill=\"#55ACEE\" d=\"M13 17h4v4h-4zm12.5 0h4v4h-4zm0 9h4v4h-4z\"/><path fill=\"#77B255\" d=\"M10.625 29.991c0 1.613-.858 2.103-1.917 2.103-1.058 0-1.917-.49-1.917-2.103 0-1.613 1.533-3.973 1.917-3.973s1.917 2.359 1.917 3.973zm25.25 0c0 1.613-.858 2.103-1.917 2.103-1.058 0-1.917-.49-1.917-2.103 0-1.613 1.533-3.973 1.917-3.973.384 0 1.917 2.359 1.917 3.973z\"/></svg>","2602":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#66757F\" d=\"M9 28.5a1.5 1.5 0 0 1 3 0v.5s0 3 3 3 3-3 3-3V3.5a1.5 1.5 0 1 1 3 0V29s0 6-6 6-6-6-6-6v-.5z\"/><path fill=\"#744EAA\" d=\"M19.5 4C28.612 4 36 9.82 36 17c0 0 0 2-1 2s-3-2-3-2H7s-2 2-3 2-1-2-1-2C3 9.82 10.387 4 19.5 4z\"/><path fill=\"#9266CC\" d=\"M19.5 4C26.403 4 32 9.82 32 17c0 0 0 2-2 2s-5-2-5-2H14s-3 2-5 2-2-2-2-2C7 9.82 12.596 4 19.5 4z\"/><path fill=\"#744EAA\" d=\"M19.5 4C23.09 4 25 9.82 25 17c0 0-3 2-5 2h-1c-2 0-5-2-5-2 0-7.18 1.91-13 5.5-13z\"/></svg>","1f4bc":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#9A4E1C\" d=\"M32 8h-6V4a4 4 0 0 0-4-4h-8a4 4 0 0 0-4 4v4H4a4 4 0 0 0-4 4v20a4 4 0 0 0 4 4h28a4 4 0 0 0 4-4V12a4 4 0 0 0-4-4zM12 6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2H12V6z\"/><path fill=\"#662113\" d=\"M36 20a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4v-8a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v8z\"/><path fill=\"#9A4E1C\" d=\"M36 18a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4v-6a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v6z\"/><path fill=\"#CCD6DD\" d=\"M22 18a2 2 0 0 1-2 2h-4a2 2 0 0 1 0-4h4a2 2 0 0 1 2 2\"/></svg>","2b05":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#3B88C3\" d=\"M36 32a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v28z\"/><path fill=\"#FFF\" d=\"M29 14h-9V7L7 18l13 11v-7h9z\"/></svg>","27a1":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#3B88C3\" d=\"M36 32a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v28z\"/><path fill=\"#FFF\" d=\"M7 14h9V7l13 11-13 11v-7H7z\"/></svg>","1f522":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#3B88C3\" d=\"M36 32a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v28z\"/><path fill=\"#FFF\" d=\"M9.613 6.096H8.492c-.912 0-1.292-.665-1.292-1.311 0-.665.475-1.311 1.292-1.311h2.698c.817 0 1.273.589 1.273 1.349v10.81c0 .95-.608 1.481-1.425 1.481-.817 0-1.425-.532-1.425-1.481V6.096zm5.129 16.627c0 1.196-.513 2.241-1.558 2.906 1.368.627 2.318 1.9 2.318 3.4 0 2.28-2.09 4.198-4.788 4.198-2.812 0-4.559-2.07-4.559-3.571 0-.74.779-1.272 1.463-1.272 1.291 0 .988 2.223 3.134 2.223.988 0 1.786-.76 1.786-1.767 0-2.66-3.23-.703-3.23-2.944 0-1.995 2.698-.646 2.698-2.755 0-.722-.513-1.273-1.368-1.273-1.805 0-1.558 1.862-2.85 1.862-.779 0-1.235-.703-1.235-1.406 0-1.481 2.033-3.077 4.142-3.077 2.736-.001 4.047 1.993 4.047 3.476zm13.373-8.231c.836 0 1.48.38 1.48 1.254S28.951 17 28.228 17h-6.346c-.835 0-1.48-.38-1.48-1.254 0-.399.246-.741.437-.969 1.577-1.881 3.286-3.59 4.729-5.68.343-.494.666-1.083.666-1.767 0-.779-.59-1.463-1.368-1.463-2.185 0-1.14 3.078-2.964 3.078-.912 0-1.387-.646-1.387-1.387 0-2.394 2.128-4.312 4.465-4.312 2.336 0 4.217 1.539 4.217 3.951 0 2.641-2.944 5.262-4.559 7.295h3.477zm-6.934 15.526c-.931 0-1.33-.627-1.33-1.121 0-.418.152-.646.267-.836l4.255-7.713c.418-.76.95-1.102 1.938-1.102 1.102 0 2.184.703 2.184 2.432v5.832h.323c.741 0 1.33.494 1.33 1.254s-.589 1.254-1.33 1.254h-.323v1.614c0 1.007-.398 1.483-1.367 1.483s-1.368-.476-1.368-1.483v-1.614h-4.579zm4.578-7.808h-.038l-2.564 5.3h2.603v-5.3z\"/></svg>","hand":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 36 36\"><path fill=\"#FFDC5D\" d=\"M30 20.145s.094-2.362-1.791-3.068c-1.667-.625-2.309.622-2.309.622s.059-1.913-1.941-2.622c-1.885-.667-2.75.959-2.75.959s-.307-1.872-2.292-2.417C17.246 13.159 16 14.785 16 14.785V2.576C16 1.618 15.458.001 13.458 0S11 1.66 11 2.576v20.5c0 1-1 1-1 0V20.41c0-3.792-2.037-6.142-2.75-6.792-.713-.65-1.667-.98-2.82-.734-1.956.416-1.529 1.92-.974 3.197 1.336 3.078 2.253 7.464 2.533 9.538.79 5.858 5.808 10.375 11.883 10.381 6.626.004 12.123-5.298 12.128-11.924v-3.931z\"/></svg>"};
  const artHTML = (name) => (ART[name] ? `<span class="emo">${ART[name]}</span>` : '');
  try { if (window.WordArt) window.__wordArt.hangul = window.WordArt.apply(UNITS.map((u) => u.words).concat(REVIEW.map((r) => r.words)), ART, 'sq'); } catch (e) { /* 그림을 못 바꿔도 예전 그림으로 */ }
  /* Korean syllable audio (MP3, one clip per block). From the AI asset (ko-KR-SunHiNeural, AI-synthesized, not a human recording): 아어오우으이애에야여요유얘예와워왜웨외위의가까나다따라마바빠사싸자짜차카타파하북산옷발밤밥방고누머비. The rest: recorded by the teacher. */
  const VOICE = REC_VOICE;      // 녹음 표는 페이지 맨 위 전역 REC_VOICE 하나 (어휘 쪽 WORD_REC와 같이 씀)

  /* ───────── 앱 껍데기: 머리줄과 화면 이동 ───────── */
  const app = $('app'), view = $('view');
  const Shell = (() => {
    let backFn = null, current = null, currentArgs = [], last = null;
    const CH = { hold: null, held: false };
    return {
      go(screen, ...args) {
        if (screen === Result && HUB.cheer.busy() && !CH.held) {      // last answer earned a cheer: let it pass, then the Done screen
          const me = CH.hold = {};
          HUB.cheer.settle().then(() => { if (CH.hold !== me) return; CH.hold = null; CH.held = true; try { Shell.go(screen, ...args); } finally { CH.held = false; } });
          return;
        }
        CH.hold = null;
        if (current && current.unmount) current.unmount();
        Speech.stop(); Toast.hide();
        HUB.tools([]); $('subbar').replaceChildren(); $('flyLayer').replaceChildren();
        view.replaceChildren(); view.className = 'view';
        app.dataset.screen = screen.id;
        current = screen; currentArgs = args;
        HUB.screen(screen.id);
        screen.mount(view, ...args);
        view.scrollTop = 0;          // a new screen always starts at the top
        void view.offsetWidth;
        view.classList.add('enter');
        setTimeout(() => view.classList.remove('enter'), 460);
      },
      reload() { if (current) this.go(current, ...currentArgs); },
      title(t) { HUB.title(t || 'Hangul'); },
      back(fn) { backFn = fn; HUB.back(fn); },
      tools(...nodes) { HUB.tools(nodes); },
      sub(node) { $('subbar').replaceChildren(...(node ? [node] : [])); },
      resume(fallback) { const l = last; last = null; if (l) this.go(l[0], ...l[1]); else this.go(fallback); },
      leave() { if (current && current.unmount) current.unmount(); if (current) last = [current, currentArgs]; current = null; Speech.stop(); Toast.hide(); $('flyLayer').replaceChildren(); view.replaceChildren(); },
      get current() { return current; },
    };
  })();


  /* ═════════ Learn to Read 한글: units, activities, and screens (all UI text in English) ═════════ */

  /* ───────── Sound of a letter: consonant + ㅏ, vowel after silent ㅇ ───────── */
  const soundOf = (l) => (JUNG.includes(l) ? compose(['ㅇ', l]) : compose([l, 'ㅏ']));
  const sylls = (w) => Array.from(w.normalize('NFC'));
  const isSyl = (c) => c >= '\uAC00' && c <= '\uD7A3';
  const hsylls = (w) => sylls(w).filter(isSyl);                 // Hangul blocks only (no spaces, . or ?)
  const sayWord = (t) => { const p = hsylls(t); return speak(p.length === 1 ? p[0] : t); };   // one block → its recording
  /* final consonants: the 7 basic ending sounds; ㄷ ㅌ ㅅ ㅆ ㅈ ㅊ ㅎ share the t ending (shown with ㅅ) */
  const FIN_NEAR = { 'ㄱ': ['ㅇ', 'ㅂ', 'ㅅ'], 'ㄴ': ['ㅁ', 'ㅇ', 'ㄹ'], 'ㅅ': ['ㄱ', 'ㅂ', 'ㄴ'], 'ㄹ': ['ㄴ', 'ㅁ', 'ㅇ'], 'ㅁ': ['ㄴ', 'ㅂ', 'ㅇ'], 'ㅂ': ['ㅁ', 'ㄱ', 'ㅅ'], 'ㅇ': ['ㄴ', 'ㄱ', 'ㅁ'] };
  const FIN7 = ['ㄱ', 'ㄴ', 'ㅅ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅇ'];
  const finGroup = (j) => ('ㄷㅌㅅㅆㅈㅊㅎ'.includes(j) ? 'ㅅ' : j);
  function finAlts(s, n) {     // the same block with a different ending sound
    const d = decompose(s); if (!d || !d.jong) return [];
    const g = finGroup(d.jong), near = shuffle((FIN_NEAR[g] || []).slice()), rest = shuffle(FIN7.filter((j) => j !== g && !near.includes(j)));
    return near.concat(rest).slice(0, n).map((j) => compose([d.cho, d.jung, j]));
  }
  function soundItems(u) {
    if (u.kind === 'final') {
      const one = u.finals.map((f) => f.res).concat(u.words.map((w) => w.ko).filter((w) => sylls(w).length === 1 && !/[ㅊ]/.test(decompose(w).jong)));
      return [...new Set(one)].map((s) => ({ l: s, s }));
    }
    if (u.kind === 'grid') return u.letters.map((l) => ({ l, s: soundOf(l) }));
    if (u.kind === 'compare') return u.rows.flat().filter(Boolean).map((l) => ({ l, s: soundOf(l) }));
    return u.joins.map((j) => ({ l: j[2], s: soundOf(j[2]) }));
  }
  const CONFUSE_V = { 'ㅏ': ['ㅓ', 'ㅑ'], 'ㅑ': ['ㅏ', 'ㅕ'], 'ㅓ': ['ㅗ', 'ㅏ', 'ㅕ'], 'ㅕ': ['ㅓ', 'ㅛ', 'ㅑ'], 'ㅗ': ['ㅓ', 'ㅜ', 'ㅛ'], 'ㅛ': ['ㅗ', 'ㅠ', 'ㅕ'],
    'ㅜ': ['ㅗ', 'ㅡ', 'ㅠ'], 'ㅠ': ['ㅜ', 'ㅛ'], 'ㅡ': ['ㅜ', 'ㅣ'], 'ㅣ': ['ㅡ', 'ㅢ'], 'ㅐ': ['ㅔ', 'ㅒ'], 'ㅔ': ['ㅐ', 'ㅖ'], 'ㅒ': ['ㅖ', 'ㅐ'], 'ㅖ': ['ㅒ', 'ㅔ'],
    'ㅘ': ['ㅝ', 'ㅙ'], 'ㅙ': ['ㅞ', 'ㅚ', 'ㅘ'], 'ㅚ': ['ㅙ', 'ㅞ', 'ㅟ'], 'ㅝ': ['ㅘ', 'ㅞ'], 'ㅞ': ['ㅙ', 'ㅚ', 'ㅝ'], 'ㅟ': ['ㅚ', 'ㅢ'], 'ㅢ': ['ㅟ', 'ㅣ'] };
  const CONFUSE_C = { 'ㄱ': ['ㅋ', 'ㄲ'], 'ㅋ': ['ㄱ', 'ㄲ'], 'ㄲ': ['ㄱ', 'ㅋ'], 'ㄷ': ['ㅌ', 'ㄸ', 'ㄴ'], 'ㅌ': ['ㄷ', 'ㄸ'], 'ㄸ': ['ㄷ', 'ㅌ'],
    'ㅂ': ['ㅍ', 'ㅃ', 'ㅁ'], 'ㅍ': ['ㅂ', 'ㅃ'], 'ㅃ': ['ㅂ', 'ㅍ'], 'ㅈ': ['ㅊ', 'ㅉ', 'ㅅ'], 'ㅊ': ['ㅈ', 'ㅉ'], 'ㅉ': ['ㅈ', 'ㅊ'], 'ㅅ': ['ㅆ', 'ㅈ'], 'ㅆ': ['ㅅ'],
    'ㄴ': ['ㄹ', 'ㅁ', 'ㄷ'], 'ㄹ': ['ㄴ'], 'ㅁ': ['ㅂ', 'ㄴ'], 'ㅇ': ['ㅎ'], 'ㅎ': ['ㅇ'] };
  /* 듣고 고르는 문제에서 소리로 구별하기 어려운 묶음: ㅐ/ㅔ, ㅙ/ㅞ/ㅚ → 한 문제에 한 묶음에서 하나만.
     자모뿐 아니라 초성·받침이 같고 그 모음만 다른 음절·단어(개/게, 돼/되/뒈)도 같은 소리로 봄.
     글자를 보고 익히는 활동(Learn Sounds · Write · Word Cards)과 낱말·글자 자료는 그대로 둠 */
  const SAME_SOUND = [['ㅐ', 'ㅔ'], ['ㅒ', 'ㅖ'], ['ㅙ', 'ㅞ', 'ㅚ']];      // 얘/예도 소리만으로는 고르기 어려움
  function soundKey(x) {
    return [...String(x)].map((ch) => {
      const d = decompose(ch), j = d ? d.jung : ch, g = SAME_SOUND.find((s) => s.includes(j));
      return (d ? d.cho : '') + (g ? g[0] : j) + (d && d.jong ? d.jong : '');
    }).join('');
  }
  /* 공통 검증: 정답(keep)과, 또는 보기끼리 소리가 겹치면 뺌. 보기가 모자라도 겹치는 보기를 다시 넣지 않음 */
  function listenSafe(extra, keep) {
    const keys = new Set((keep || []).map(soundKey)), out = [];
    for (const x of extra) { const k = soundKey(x); if (keys.has(k)) continue; keys.add(k); out.push(x); }
    return out;
  }
  const BASIC_V = 'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'.split(''), BASIC_C = 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅎ'.split('');
  /* 듣기 보기 한 세트: 정답 1 + 다른 소리 3.
     · 정답을 먼저 확보 → 비슷한 소리(최대 2) → 같은 단원의 다른 글자 → 그래도 모자라면 다른 소리의 기본 글자
     · 보이는 글자(NFC, 앞뒤 공백 정리)가 같거나 소리 묶음이 같은 보기는 넣지 않음 (같은 것을 복제해 채우지 않음)
     · 섞은 뒤 다시 검사: 정답이 정확히 하나, 글자·소리 중복 없음. 아니면 null (무효 문항 → 부르는 쪽이 채점·코인 없이 바꿈) */
  const showKey = (t) => String(t == null ? '' : t).normalize('NFC').trim();
  function choiceSetOk(set, answer) {
    if (!set || set.length < 2) return false;
    const texts = set.map((c) => showKey(c.s)), keys = texts.map(soundKey), a = showKey(answer);
    return texts.every(Boolean) && new Set(texts).size === set.length && new Set(keys).size === set.length && texts.filter((t) => t === a).length === 1;
  }
  function choicesFor(u, item) {
    const fin = u.kind === 'final', mk = (l) => (fin ? { l, s: l } : { l, s: soundOf(l) });
    const ans = mk(fin ? item.s : item.l);
    let cands;
    if (fin) cands = finAlts(item.s, 6);
    else {
      const pool = shuffle(soundItems(u).map((x) => x.l).filter((l) => l !== item.l));
      const near = shuffle(((JUNG.includes(item.l) ? CONFUSE_V : CONFUSE_C)[item.l] || []).filter((l) => pool.includes(l))).slice(0, 2);
      cands = near.concat(pool, shuffle((JUNG.includes(item.l) ? BASIC_V : BASIC_C).filter((l) => l !== item.l)));
    }
    const out = [ans], texts = new Set([showKey(ans.s)]), keys = new Set([soundKey(showKey(ans.s))]);
    for (const l of cands) {
      if (out.length >= 4) break;
      const c = mk(l), t = showKey(c.s), k = soundKey(t);
      if (!t || texts.has(t) || keys.has(k)) continue;
      texts.add(t); keys.add(k); out.push(c);
    }
    const set = shuffle(out);
    return choiceSetOk(set, ans.s) ? set : null;
  }
  function decoysFor(u, word) {          // 2 look-alike syllables that are not in the word
    const have = sylls(word), out = [];
    if (u.kind === 'final') {
      for (const s of shuffle(have.slice())) for (const a of finAlts(s, 3)) if (out.length < 8 && !have.includes(a) && !out.includes(a)) out.push(a);
      for (const w of shuffle(u.words.map((x) => x.ko))) for (const s of sylls(w)) if (out.length < 8 && !have.includes(s) && !out.includes(s)) out.push(s);
      return RecSyl.pick(listenSafe(out, have), have, 2);
    }
    const vSet = u.kind === 'join' ? Object.keys(CONFUSE_V) : BASIC_V;
    const cSet = u.kind === 'compare' ? Object.keys(CONFUSE_C) : BASIC_C;
    for (const s of shuffle(have.slice())) {
      const d = decompose(s); if (!d) continue;
      const alts = shuffle([
        ...(CONFUSE_V[d.jung] || []).filter((v) => vSet.includes(v)).map((v) => compose([d.cho, v])),
        ...(u.kind === 'grid' && u.id === 'vowels' ? [] : (CONFUSE_C[d.cho] || []).filter((c) => cSet.includes(c)).map((c) => compose([c, d.jung]))),
      ]);
      for (const a of alts) if (!have.includes(a) && !out.includes(a)) { out.push(a); break; }
      if (out.length >= 8) break;
    }
    for (const w of shuffle(u.words.map((x) => x.ko))) for (const s of sylls(w)) if (out.length < 8 && !have.includes(s) && !out.includes(s)) out.push(s);
    return RecSyl.pick(listenSafe(out, have), have, 2);      // 68단계
  }

  /* ───────── Progress (kept in this browser only) ───────── */
  /* activities in the order to do them: easiest first */
  const ACTS = [
    { id: 'sounds', name: 'Learn Sounds', desc: 'Listen to each letter.', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6.5 9H3v6h3.5L11 19z" fill="currentColor"/><path d="M15.5 8.8a4.6 4.6 0 0 1 0 6.4"/><path d="M18.6 5.8a8.8 8.8 0 0 1 0 12.4"/></svg>' },
    { id: 'write', name: 'Write Letters', desc: 'Watch the arrows. Then trace.', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4.2L15.8 5a2.1 2.1 0 0 1 3 0l.2.2a2.1 2.1 0 0 1 0 3L8.2 19z"/><path d="M13.6 7.2l3.2 3.2"/><path d="M4 20h5" opacity=".5"/></svg>' },
    { id: 'letter', name: 'Letter Game', desc: 'Hear a sound. Pick the block.', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2" fill="currentColor"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/></svg>' },
    { id: 'cards', name: 'Learn Words', desc: 'Swipe word cards.', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="3.5" width="13" height="16" rx="2.5"/><path d="M4 7.5v11A2.5 2.5 0 0 0 6.5 21H15" stroke-linecap="round"/></svg>' },
    { id: 'word', name: 'Picture Game', desc: 'Match the word with the picture.', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><rect x="2.5" y="8" width="5.5" height="8" rx="1.6" fill="currentColor"/><rect x="9.25" y="8" width="5.5" height="8" rx="1.6" fill="currentColor"/><rect x="16" y="8" width="5.5" height="8" rx="1.6" stroke-dasharray="2.4 2"/></svg>' },
    { id: 'build', name: 'Jamo Game', desc: 'Drag letters together to build the word.', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4.5"/><rect x="6.6" y="7" width="5.2" height="10" rx="1.4" fill="currentColor" stroke="none"/><path d="M15.6 6.8v10.4M15.6 12h2.6"/></svg>' },
  ];
  /* Final consonants: the 7 sounds, then all 16 letters (Learn Letters → Sort → Listen → Build & Read) */
  const IC = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const FIN_ACTS = [
    ACTS[0],
    { id: 'learn16', name: 'Learn Letters', desc: '16 letters, 7 final sounds.', icon: IC('<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>') },
    ACTS.find((a) => a.id === 'write'),
    { id: 'sort', name: 'Sort', desc: 'Drag each letter to its sound group.', icon: IC('<path d="M4 14h16l-1.6 6H5.6z"/><path d="M8 10l4-6 4 6"/>') },
    { id: 'listen', name: 'Listen', desc: 'Which final sound do you hear?', icon: IC('<path d="M7 15.5V12a5 5 0 0 1 10 0c0 2.4-1.4 3.2-2.6 4.2-1 .8-1.4 1.6-1.4 2.8a2.5 2.5 0 0 1-5 0"/><path d="M10 12a2 2 0 0 1 4 0"/>') },
    { id: 'bread', name: 'Build & Read', desc: 'Complete the word. Then listen.', icon: IC('<rect x="4" y="3.5" width="16" height="17" rx="3"/><path d="M8 14.5h8M8 17.5h8" stroke-dasharray="2 2.4"/><path d="M8.5 9.5h7"/>') },
    ACTS.find((a) => a.id === 'cards'),
    ACTS.find((a) => a.id === 'build'),
  ];
  const actsFor = (u) => (u && u.kind === 'final' ? FIN_ACTS : ACTS);
  const CONNECT_IC = IC('<rect x="3.5" y="4.5" width="7.5" height="10" rx="2"/><rect x="13" y="9.5" width="7.5" height="10" rx="2"/><path d="M7.2 14.5V17a2 2 0 0 0 2 2H13"/>');
  const connectWords = (ws) => (ws || []).map((w) => ({ ko: w.ko, en: w.en, pic: artHTML(w.art) }));
  const STATUS = ['Not Started', 'In Progress', 'Completed'];
  const Progress = (() => {
    let data = {};
    try { data = JSON.parse(store.get('lrh-progress') || '{}') || {}; } catch (e) { data = {}; }
    const save = () => store.set('lrh-progress', JSON.stringify(data));
    return {
      get(u, a) { return (data[u] && data[u][a]) || 0; },
      start(u, a) { data[u] = data[u] || {}; if (!data[u][a]) { data[u][a] = 1; save(); } },
      done(u, a) { data[u] = data[u] || {}; data[u][a] = 2; save(); try { if (HUB.lesson) HUB.lesson(u, a); } catch (e) { /* 무시 */ } },
      unit(u) { const v = actsFor(UNITS.find((x) => x.id === u)).map((a) => this.get(u, a.id)); return v.every((x) => x === 2) ? 2 : v.some((x) => x > 0) ? 1 : 0; },
    };
  })();

  /* 103단계: 한 과(섹션)를 처음 마치면 +10코인 — 받은 과는 사용자 기록(lrh-sec-coins)에 남겨 한 번만 */
  const SecCoin = (() => {
    const K = 'lrh-sec-coins', N = 10;
    const read = () => { try { return JSON.parse(store.get(K) || '{}') || {}; } catch (e) { return {}; } };
    const COIN = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#F0A92E"/><circle cx="32" cy="30" r="26" fill="#FFC94D"/><g transform="translate(9.6 7.5) scale(.7)" fill="#E3961C"><ellipse cx="32" cy="38" rx="9" ry="7.5"/><ellipse cx="21.5" cy="29" rx="3.8" ry="4.6"/><ellipse cx="28" cy="23.5" rx="3.8" ry="4.8"/><ellipse cx="36" cy="23.5" rx="3.8" ry="4.8"/><ellipse cx="42.5" cy="29" rx="3.8" ry="4.6"/></g></svg>';
    const OK = '<svg class="sc-ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    return {
      N, COIN, has: (id) => !!read()[id],
      give(id, why, n) {                                             // 130단계: 퀴즈는 +50 (n)
        const got = read(); if (got[id]) return false;
        got[id] = Date.now(); store.set(K, JSON.stringify(got));
        try { if (HUB.bonus) HUB.bonus(id, why, n || N); } catch (e) { /* 무시 */ }
        return true;
      },
      tag(id, n) { const k = n || N; return read()[id] ? `<span class="sc-tag got" aria-label="${k} coins earned">${COIN}<b>+${k}</b>${OK}</span>` : `<span class="sc-tag" aria-label="Earn ${k} coins">${COIN}<b>+${k}</b></span>`; },
    };
  })();

  /* ───────── Korean audio: \"Listening...\", and help when sound is blocked or missing ───────── */
  let listening = 0, lastSaid = null;
  function setListening(d) {
    listening = Math.max(0, listening + d);
    const on = listening > 0, pill = $('listening');
    HOSTEL.classList.toggle('is-listening', on); HUB.listening(on);
    if (pill && pill.textContent !== (on ? 'Listening...' : '')) pill.textContent = on ? 'Listening...' : '';
  }
  const Toast = (() => {
    let el = null, timer = 0;
    function hide() { clearTimeout(timer); if (el) { el.remove(); el = null; } }
    function show(msg, sub, btnLabel, onBtn) {
      hide();
      el = h('div', 'toast', `<p class="t-main">${msg}</p>${sub ? `<p class="t-sub">${sub}</p>` : ''}${btnLabel ? `<button class="cta small" type="button">${btnLabel}</button>` : ''}`);
      el.setAttribute('role', 'alert');
      if (btnLabel) el.querySelector('button').addEventListener('click', () => { hide(); if (onBtn) onBtn(); });
      else timer = setTimeout(hide, 2800);
      HROOT.appendChild(el);
    }
    return { show, hide, get open() { return !!el; } };
  })();
  const NO_KO = ['Korean audio is not available in this browser.', 'Try opening the app in another browser.'];
  function audioHelp() {
    const st = Speech.status();
    if (st === 'none' || st === 'nokorean') Toast.show(NO_KO[0], NO_KO[1], 'Try Again', () => { Speech.refresh(); if (lastSaid) speak(lastSaid); });
    else Toast.show('Tap to turn on sound.', '', 'Turn On Sound', () => { Sound.unlock(); Speech.unlock(); Speech.revive(); setTimeout(() => { if (lastSaid) speak(lastSaid); }, 180); });
  }
  /* 녹음된 소리(자모·음절·단어)도 전역 발음 대기열로: 녹음이 있으면 녹음, 없으면 기기 음성 */
  const Voice = { has: (t) => !!VOICE[t], play: (t, key) => HUB.audio.say({ text: t, lang: 'ko', rec: VOICE[t] || null, key }), stop() {}, ready: true };

  const audioBroken = () => Speech.blocked || ['none', 'nokorean'].includes(Speech.status());
  const closeAtt = (S) => { if (!S) return; if (S.A) S.A.close(); if (S.att) Object.values(S.att).forEach((a) => a.close()); };
  let vidSeq = 0; const vid = (o) => (o ? (o._vid || (o._vid = ++vidSeq)) : 0);      // 타일·블록마다 고유 번호
  /* 20단계: 오답 복습 기록. w = 단어(또는 { ko }), you = 고른/만든 답 */
  const rvHg = (game, w, you, extra) => { try { if (!w || !w.ko || !HUB.review) return; HUB.review(Object.assign({ game, key: w.ko, ko: w.ko, en: w.en || '', art: w.art ? artHTML(w.art) : (w.pic || ''), you, ans: w.ko, voice: { [w.ko]: VOICE[w.ko] || null } }, extra || {})); } catch (e) { /* 기록 실패는 게임에 영향 없음 */ } };
  const rvFin = (game, x, you, ans) => rvHg(game, { ko: x.ex }, you, { key: x.l + ':' + x.ex, en: `Final ${x.l} sounds like ${x.g}`, ans, art: '' });
  function speak(text, key) {     // learning targets only, always in Korean. key = 이 요청을 구분하는 이름(문제·카드·타일)
    lastSaid = text; if (window.__spoken) window.__spoken.push(text);      // 시험용: 무엇을 소리 내라고 했는지
    setListening(1);
    return HUB.audio.say({ text, lang: 'ko', rec: VOICE[text] || null, key }).then((r) => {
      setListening(-1);
      return r === true;
    });
  }

  const instr = (main, sub) => `<div class="instr sr"><p class="i-main">${main}</p>${sub ? `<p class="i-sub">${sub}</p>` : ''}</div>`;
  const ko = (t) => `<span lang="ko">${t}</span>`;
  const SPK = ICON.speaker;

  /* ───────── Menu: Home + Settings (Music, Sound Effects) ───────── */
  const Menu = (() => {
    let el = null;
    function sync() {
      if (!el) return;
      el.querySelectorAll('.switch').forEach((b) => {
        const on = b.dataset.k === 'music' ? Sound.musicOn : Sound.sfxOn;
        b.setAttribute('aria-checked', String(on)); b.querySelector('.sw-t').textContent = on ? 'On' : 'Off';
        b.setAttribute('aria-label', (b.dataset.k === 'music' ? 'Music' : 'Sound Effects') + ': ' + (on ? 'On' : 'Off'));
      });
    }
    function close() { if (el) { el.remove(); el = null; $('btnMenu').focus(); } }
    function open() {
      if (el) return;
      el = h('div', 'sheet-wrap', `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="menuTitle">
        <h2 id="menuTitle">Menu</h2>
        <button class="row-btn" type="button" data-a="home">${ICON.home}<span>Home</span></button>
        <h3>Settings</h3>
        <div class="set-row"><span>Music</span><button class="switch" type="button" role="switch" data-k="music"><span class="sw-k"></span><span class="sw-t"></span></button></div>
        <div class="set-row"><span>Sound Effects</span><button class="switch" type="button" role="switch" data-k="sfx"><span class="sw-k"></span><span class="sw-t"></span></button></div>
        <button class="cta" type="button" data-a="done">Done</button>
      </div>`);
      el.addEventListener('click', (e) => { if (e.target === el) close(); });
      el.querySelector('[data-a="done"]').addEventListener('click', close);
      el.querySelector('[data-a="home"]').addEventListener('click', () => { close(); Shell.go(Units); });
      el.querySelectorAll('.switch').forEach((b) => b.addEventListener('click', () => {
        if (b.dataset.k === 'music') { Sound.setMusic(!Sound.musicOn); store.set('lrh-music', Sound.musicOn ? '1' : '0'); }
        else { Sound.setSfx(!Sound.sfxOn); store.set('lrh-sfx', Sound.sfxOn ? '1' : '0'); if (Sound.sfxOn) Sound.pop(); }
        sync();
      }));
      HROOT.appendChild(el); sync();
      el.querySelector('[data-a="home"]').focus();
    }
    $('btnMenu').addEventListener('click', open);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    return { open, close };
  })();

  /* ───────── Cover ───────── */
  const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.3v13.4a1 1 0 0 0 1.5.86l10.6-6.7a1 1 0 0 0 0-1.72L9.5 4.44A1 1 0 0 0 8 5.3z"/></svg>';
  const CHEV_L = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  const CHEV_R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  const Cover = {
    id: 'cover',
    mount(v) {
      Shell.title('Learn to Read 한글'); Shell.back(null); Sound.song('calm');
      const L = Life(); this.L = L;
      v.innerHTML = `<section class="cover">
        <div class="cv-mid">
          <div class="cv-join" aria-hidden="true" lang="ko"><span class="a">ㄱ</span><span class="b">ㅏ</span><span class="c">가</span></div>
          <h1 class="cv-title">Learn to Read <span lang="ko">한글</span></h1>
          <p class="cv-sub">Listen, read, and play.</p>
        </div>
        <div class="cv-bottom">
          <button class="cta wide" type="button">Start</button>
          <div class="cv-audio" aria-live="polite"></div>
          <p class="cv-credit">Pictures: Twemoji (CC BY 4.0)<br>Many letter sounds: AI-synthesized voice.</p>
        </div>
      </section>`;
      v.querySelector('.cta').addEventListener('click', () => Shell.go(Units));
      const box = v.querySelector('.cv-audio');
      let waited = 0;
      const check = () => {
        const st = Speech.status();
        if (st === 'loading' && waited < 3000) { box.innerHTML = '<p class="cv-load">Loading audio...</p>'; waited += 250; L.later(check, 250); return; }
        if (st === 'ok') { box.innerHTML = ''; return; }
        box.innerHTML = '';
      };
      check();
    },
    unmount() { if (this.L) this.L.end(); },
  };

  const status = (s) => `<span class="st st${s}"><i aria-hidden="true"></i>${STATUS[s]}</span>`;

  /* ───────── Choose a Unit ───────── */
  const REVIEW_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.4 6.8 19.2l1-5.9L3.5 9.2l5.9-.8z"/></svg>';
  const PRON_GLY = {"box":[0,0,1020,980],"P":{"_15856":"M60 758Q228 650 322 503Q417 356 419 219H113V104H554Q554 231 524 342Q495 453 440 543Q384 633 313 704Q242 776 150 839Z","_18407":"M700 971V17H830V401H980V526H830V971Z","_15923":"M53 489Q211 435 317 354Q423 272 444 182H115V71H592Q592 415 125 582Z","_18491":"M726 593V17H855V262H982V379H855V593Z","_21799":"M192 740V633H854V974H727V740Z","_15872":"M51 515Q213 457 321 370Q429 282 448 187H114V75H596Q596 431 123 608Z","_18414":"M724 697V17H853V301H979V416H853V697Z","_22024":"M219 945V629H346V832H883V945Z","_15909":"M44 398Q201 361 309 301Q417 241 444 164H109V55H600Q600 116 580 170Q561 225 530 265Q500 305 456 340Q412 375 370 398Q327 422 276 442Q225 463 188 474Q150 485 110 494Z","_18436":"M730 473V17H858V193H976V308H858V473Z","_22330":"M198 958V683H732V613H194V504H859V776H325V850H884V958Z","_15893":"M49 461Q208 412 314 337Q421 262 444 175H112V64H595Q594 403 118 555Z","_18425":"M726 545V17H855V234H975V350H855V545Z","_22947":"M206 959V585H854V959ZM333 848H727V696H333Z","_15945":"M49 445Q206 400 313 330Q420 259 444 175H112V65H597Q597 127 579 184Q561 240 532 282Q503 325 462 362Q420 400 378 426Q337 453 287 476Q237 500 198 514Q160 527 117 540Z","_18469":"M726 518V17H856V228H977V344H856V518Z","_23022":"M206 958V551H331V645H730V551H855V958ZM331 850H730V744H331Z","_23097":"M198 959V549H318V657H462V549H582V959ZM318 858H462V753H318ZM537 903Q595 863 647 782Q699 701 699 618V549H825V618Q825 695 873 778Q921 862 978 905L892 974Q807 903 763 798Q744 846 703 899Q662 952 627 978Z","_23097a":"M198 959V549H318V657H462V549H582V959ZM318 858H462V753H318Z","_23097z":"M537 903Q595 863 647 782Q699 701 699 618V549H825V618Q825 695 873 778Q921 862 978 905L892 974Q807 903 763 798Q744 846 703 899Q662 952 627 978Z","_15888":"M58 516Q219 455 324 364Q430 273 448 176H119V64H595Q595 422 131 607Z","_18447":"M725 651V17H854V278H978V393H854V651Z","_23206":"M160 866Q210 850 260 828Q309 805 360 772Q412 740 444 698Q476 656 476 611V572H602V610Q602 654 636 698Q669 741 720 774Q771 807 822 830Q872 853 918 867L853 967Q765 937 674 880Q584 823 540 760Q494 824 406 880Q317 937 224 967Z","_15940":"M51 477Q211 425 319 344Q427 264 448 175H114V64H598Q598 407 122 570Z","_18458":"M726 580V17H855V255H977V371H855V580Z","_23344":"M183 771Q183 678 280 624Q376 571 532 571Q690 571 786 624Q882 677 882 771Q882 863 784 916Q687 969 532 969Q375 969 279 916Q183 864 183 771ZM320 771Q320 814 376 838Q431 861 532 861Q629 861 687 837Q745 813 745 771Q745 726 688 702Q631 679 532 679Q432 679 376 703Q320 727 320 771Z","_23648":"M202 959V515H869V622H329V688H867V782H329V851H887V959Z","_15859":"M62 757Q206 642 278 498Q350 355 352 220H105V108H486Q486 344 402 520Q319 695 157 833Z","_18583":"M566 929V43H682V388H783V17H907V971H783V510H682V929Z","_15927":"M75 511Q207 450 288 363Q369 276 380 186H122V76H515Q515 419 148 597Z","_18673":"M572 595V27H686V270H779V17H901V607H779V384H686V595Z","_21764":"M207 753V646H900V976H774V753Z","_15949":"M71 477Q202 423 284 344Q365 266 378 181H118V71H513Q513 404 141 564Z","_18651":"M575 536V27H687V238H779V17H901V545H779V352H687V536Z","_22987":"M223 959V581H348V665H776V581H901V959ZM348 856H776V760H348Z","_15857":"M70 760Q240 652 336 504Q432 357 434 220H125V104H568Q568 569 160 842Z","_19115":"M527 531V408H753V17H884V971H753V531Z","_15924":"M68 501Q225 444 328 360Q432 275 450 183H128V71H597Q597 418 140 592Z","_19251":"M555 399V287H768V17H898V600H768V399Z","_21800":"M209 746V639H897V976H770V746Z","_15873":"M66 522Q226 462 330 372Q435 283 453 187H127V75H600Q600 429 139 613Z","_19130":"M554 412V297H770V17H900V708H770V412Z","_22025":"M241 946V639H368V834H926V946Z","_15946":"M67 458Q221 409 324 334Q428 259 449 174H128V64H597Q597 399 136 551Z","_19217":"M555 376V261H770V17H900V528H770V376Z","_23023":"M228 959V558H353V650H776V558H900V959ZM353 852H776V748H353Z","_15889":"M72 527Q230 463 332 368Q434 274 450 175H131V63H594Q594 425 146 617Z","_19182":"M557 403V288H770V17H900V664H770V403Z","_23207":"M176 867Q227 851 278 828Q329 806 382 774Q434 742 466 700Q499 657 499 613V578H626V611Q626 655 660 698Q694 742 746 774Q798 807 850 830Q901 853 949 867L885 967Q795 939 702 882Q609 824 564 759Q517 825 426 882Q334 938 240 967Z","_15860":"M67 760Q208 644 276 500Q343 356 345 220H109V108H479Q479 343 400 518Q320 694 164 835Z","_19342":"M785 971V17H909V971ZM442 516V393H577V43H695V929H577V516Z","_15962":"M73 480Q200 425 280 345Q359 265 370 181H119V71H503Q503 406 145 566Z","_19451":"M779 550V17H901V550ZM452 370V257H585V27H699V543H585V370Z","_19570":"M529 690V575H756V387H539V273H756V17H886V971H756V690Z","_15911":"M68 419Q217 377 318 310Q420 244 442 165H128V55H590Q590 138 558 209Q525 280 478 328Q432 375 366 414Q301 453 248 474Q194 495 135 512Z","_19619":"M557 428V322H774V243H571V137H774V17H903V498H774V428Z","_22294":"M222 959V697H777V632H218V528H904V786H349V855H924V959Z","_15947":"M72 465Q222 414 322 338Q421 261 441 175H131V65H588Q588 399 142 557Z","_19672":"M556 465V359H770V262H572V156H770V17H900V534H770V465Z","_22986":"M228 958V568H353V656H775V568H900V958ZM353 853H775V753H353Z","_15942":"M73 499Q226 441 325 354Q424 268 441 175H131V64H585Q585 411 146 589Z","_19655":"M548 479V373H770V268H570V161H770V17H900V600H770V479Z","_23308":"M203 781Q203 692 302 642Q401 592 561 592Q722 592 822 642Q921 691 921 781Q921 869 820 919Q720 969 561 969Q401 969 302 920Q203 870 203 781ZM342 781Q342 864 561 864Q661 864 722 842Q782 820 782 781Q782 739 723 718Q664 697 561 697Q456 697 399 718Q342 740 342 781Z","_19797":"M427 674V561H586V392H441V279H586V43H702V929H586V674ZM785 971V17H909V971Z","_19906":"M449 472V365H594V266H453V159H594V27H703V545H594V472ZM781 551V17H901V551Z","_15861":"M164 211V97H865Q865 372 810 630H683Q708 522 723 404Q738 286 738 211Z","_20025":"M44 862V749H368V411H499V749H971V862Z","_15929":"M166 158V49H862Q862 112 851 212Q840 312 825 377H701Q716 323 726 256Q735 190 735 158Z","_20101":"M45 538V429H384V255H513V429H971V538Z","_21765":"M160 754V648H837V975H710V754Z","_15898":"M166 158V49H862Q862 106 851 202Q840 298 826 358H702Q715 309 725 246Q735 184 735 158Z","_20056":"M45 511V402H384V246H513V402H971V511Z","_21840":"M150 712V603H494V967H368V712ZM528 712V603H842V967H716V712Z","_15914":"M166 148V40H859Q859 87 848 176Q838 264 826 316H702Q714 275 723 222Q732 168 732 148Z","_20071":"M45 456V352H384V221H513V352H971V456Z","_22296":"M173 957V692H722V626H169V520H848V783H300V852H868V957Z","_22605":"M167 957V693H390V623H163V522H515V784H292V854H308Q449 854 526 846V943Q394 957 206 957ZM474 893Q542 846 592 766Q643 687 643 591V519H770V590Q770 681 824 765Q877 849 937 894L855 971Q815 939 772 878Q728 817 713 773Q700 816 652 878Q605 939 558 974Z","_22605a":"M167 957V693H390V623H163V522H515V784H292V854H308Q449 854 526 846V943Q394 957 206 957Z","_22605z":"M474 893Q542 846 592 766Q643 687 643 591V519H770V590Q770 681 824 765Q877 849 937 894L855 971Q815 939 772 878Q728 817 713 773Q700 816 652 878Q605 939 558 974Z","_15981":"M166 157V48H862Q862 105 851 200Q840 296 826 356H702Q715 307 725 245Q735 183 735 157Z","_20137":"M45 512V402H384V248H513V402H971V512Z","_22988":"M177 956V566H302V655H719V566H844V956ZM302 851H719V752H302Z","_15993":"M166 158V49H862Q862 116 850 220Q838 325 822 396H698Q713 337 724 266Q734 194 734 158Z","_20086":"M45 558V449H392V265H520V449H971V558Z","_23138":"M108 865Q159 852 213 830Q267 808 322 778Q376 747 411 706Q446 666 446 624V595H572V623Q572 665 608 706Q644 748 699 779Q754 810 808 832Q862 853 911 866L849 965Q756 940 657 884Q558 828 510 763Q461 829 365 884Q269 939 170 965Z","_20153":"M45 524V415H384V249H513V415H971V524Z","_23310":"M144 781Q144 693 245 644Q346 594 508 594Q671 594 772 643Q874 692 874 781Q874 868 772 918Q669 967 508 967Q346 967 245 918Q144 869 144 781ZM283 781Q283 862 508 862Q612 862 674 841Q735 820 735 781Q735 740 674 719Q614 698 508 698Q400 698 342 720Q283 741 283 781Z","_15865":"M114 207V101H626Q626 351 579 586H456Q501 379 501 207Z","_20185":"M49 811V701H139Q530 701 705 677V783Q606 795 438 803Q269 811 138 811ZM228 743V370H357V743ZM726 971V17H856V419H989V532H856V971Z","_15985":"M134 165V60H647Q647 126 636 218Q626 310 612 372H490Q503 321 512 257Q522 193 522 165Z","_20239":"M64 544V437H152Q535 437 718 413V518Q492 544 151 544ZM254 482V259H378V482ZM739 566V17H868V263H988V376H868V566Z","_23044":"M211 957V596H336V675H743V596H869V957ZM336 856H743V767H336Z","_15868":"M119 209V105H540Q540 360 495 594H373Q416 382 416 209Z","_20315":"M70 813V704H142Q422 704 582 683V791Q350 813 141 813ZM198 746V376H313V746ZM601 937V38H711V413H792V17H912V971H792V526H711V937Z","_15862":"M152 210V94H883Q883 218 868 374Q852 529 829 639H701Q725 536 740 409Q755 282 755 210Z","_20594":"M44 865V753H242V414H369V753H495V414H623V753H971V865Z","_15982":"M155 158V48H869Q869 107 858 205Q847 303 832 364H708Q722 313 732 250Q742 186 742 158Z","_20706":"M45 519V410L246 411V262H369V411H509V262H631V411H971V520Z","_15864":"M166 175V64H862Q862 156 849 280Q836 403 816 492H690Q710 411 722 319Q735 227 735 175Z","_20754":"M44 590V478H971V590H571V972H442V590Z","_15932":"M167 157V48H859Q859 111 848 211Q837 311 822 376H698Q713 323 722 256Q732 189 732 157Z","_20817":"M45 463V355H971V463H571V671H445V463Z","_21767":"M162 740V632H840V973H713V740Z","_15880":"M167 161V51H862Q862 118 850 222Q839 325 824 393H699Q714 336 724 266Q735 195 735 161Z","_20767":"M45 490V378H971V490H596V730H469V490Z","_21992":"M178 943V625H305V830H870V943Z","_15984":"M168 157V48H858Q858 109 847 207Q836 305 821 368H698Q712 317 722 252Q731 187 731 157Z","_20807":"M45 445V337H971V445H572V590H446V445Z","_22990":"M177 957V553H301V646H719V553H844V957ZM301 849H719V745H301Z","_21256":"M44 572V459H971V572H753V972H626V572H398V972H271V572Z","_21309":"M45 442V333H971V442H718V583H596V442H424V583H302V442Z","_15863":"M165 226V112H849Q849 404 792 667H665Q691 555 706 432Q721 308 721 226Z","_21420":"M44 853V742H971V853Z","_15931":"M164 162V52H860Q860 123 848 230Q836 337 820 409H696Q712 348 722 274Q733 200 733 162Z","_21456":"M45 482V375H971V482Z","_21766":"M160 736V628H837V975H711V736Z","_15879":"M161 178V68H856Q856 146 844 258Q831 371 813 449H688Q705 380 716 300Q728 220 728 178Z","_21424":"M45 542V431H971V542Z","_21991":"M184 936V623H311V824H868V936Z","_15915":"M165 150V41H856Q856 97 845 192Q834 286 820 346H696Q709 298 719 236Q729 175 729 150Z","_21438":"M45 420V314H971V420Z","_22297":"M174 957V677H722V605H170V495H848V772H301V847H868V957Z","_22375":"M168 957V678H417V603H165V496H542V776H292V850H330Q492 850 601 839V944Q466 957 232 957ZM572 610V499H852V969H724V610Z","_22375a":"M168 957V678H417V603H165V496H542V776H292V850H330Q492 850 601 839V944Q466 957 232 957Z","_22375z":"M572 610V499H852V969H724V610Z","_15900":"M158 161V52H859Q859 113 848 213Q837 313 822 377H698Q712 324 722 258Q732 191 732 161Z","_21431":"M45 464V357H971V464Z","_22914":"M176 956V580H845V956ZM304 845H718V691H304Z","_15983":"M157 161V52H858Q858 111 847 210Q836 309 821 372H697Q711 320 721 255Q731 190 731 161Z","_21490":"M45 465V359H971V465Z","_22989":"M176 957V526H301V628H720V526H845V957ZM301 844H720V731H301Z","_15995":"M155 164V53H858Q858 131 846 244Q833 356 816 435H690Q707 366 718 286Q730 206 730 164Z","_21445":"M45 518V410H971V518Z","_15858":"M79 756Q250 650 348 504Q446 357 449 220H134V105H583Q583 567 168 838Z","_21658":"M749 971V17H880V971Z","_15875":"M75 513Q239 455 349 368Q459 282 479 187H139V75H628Q628 431 147 606Z","_21660":"M768 693V17H897V693Z","_22050":"M243 945V624H370V832H923V945Z","_15912":"M67 396Q226 358 334 299Q443 240 472 164H132V56H630Q630 118 610 172Q590 227 559 267Q528 307 484 342Q439 377 396 400Q352 423 300 443Q248 463 210 474Q173 484 133 493Z","_21672":"M774 464V17H903V464Z","_22349":"M219 959V682H777V610H215V501H903V776H346V851H923V959Z","_15896":"M71 460Q231 412 340 337Q450 262 473 175H136V64H625Q625 152 590 228Q556 303 506 354Q457 404 387 446Q317 489 261 512Q205 535 141 555Z","_21666":"M770 542V17H900V542Z","_22966":"M229 959V583H900V959ZM356 848H773V694H356Z","_15948":"M72 448Q231 402 340 330Q448 259 472 175H136V65H624Q624 152 589 226Q554 301 504 350Q455 399 384 440Q314 481 259 503Q204 525 141 543Z","_21690":"M770 521V17H900V521Z","_23041":"M229 958V553H354V647H776V553H900V958ZM354 851H776V746H354Z","_15996":"M42 715Q139 600 192 460Q245 319 245 217H80V104H374Q374 296 314 469Q255 642 147 775ZM305 783Q403 652 456 499Q509 346 509 217H397V104H637Q637 537 416 840Z","_18408":"M717 971V17H847V405H987V529H847V971Z","_16063":"M53 481Q139 412 192 326Q246 239 247 181H92V71H379Q379 214 315 338Q251 461 145 549ZM338 526Q412 452 462 354Q512 255 513 181H398V71H641Q641 224 588 358Q535 491 437 591Z","_18492":"M726 602V17H855V267H978V383H855V602Z","_21826":"M189 749V643H855V975H728V749Z","_16012":"M53 507Q141 433 194 340Q248 248 249 185H92V75H381Q381 223 318 352Q254 482 147 574ZM337 555Q414 475 464 370Q514 265 515 185H400V75H644Q644 235 590 374Q537 513 437 619Z","_18415":"M724 708V17H853V302H975V417H853V708Z","_22051":"M220 945V641H347V833H883V945Z","_16047":"M45 394Q129 342 184 274Q239 207 240 164H85V55H373Q372 181 306 288Q240 395 133 465ZM344 431Q410 379 460 299Q509 219 510 164H391V55H639Q639 187 586 300Q534 414 438 498Z","_18437":"M730 489V17H858V201H976V317H858V489Z","_22357":"M195 959V694H733V627H190V522H859V784H322V853H885V959Z","_16032":"M45 453Q132 389 187 308Q242 227 243 174H85V64H376Q376 202 310 321Q245 440 136 522ZM339 496Q411 428 462 335Q513 242 514 174H395V64H642Q642 211 589 338Q536 466 437 562Z","_18426":"M726 557V17H855V244H973V360H855V557Z","_22974":"M204 959V596H854V959ZM331 850H727V705H331Z","_16081":"M50 445Q136 383 190 304Q244 226 245 174H89V64H378Q378 200 313 316Q248 433 140 514ZM342 487Q413 422 463 331Q513 240 514 174H396V64H642Q642 208 589 334Q536 460 439 553Z","_18470":"M726 531V17H855V231H971V348H855V531Z","_23049":"M204 959V566H329V655H729V566H854V959ZM329 853H729V753H329Z","_15999":"M50 721Q128 607 169 470Q210 332 210 220H84V108H333Q333 505 157 774ZM258 792Q341 665 384 510Q428 354 428 220H348V108H551Q551 561 369 845Z","_18584":"M597 929V43H710V391H795V17H919V971H795V513H710V929Z","_15997":"M59 718Q156 602 208 461Q260 320 260 217H97V105H390Q390 298 332 472Q273 645 165 778ZM319 787Q416 655 469 500Q522 346 522 217H412V105H651Q651 539 431 844Z","_19116":"M614 517V395H775V17H906V971H775V517Z","_16064":"M73 481Q157 411 208 325Q259 239 260 180H111V69H390Q390 212 330 336Q269 460 166 548ZM348 527Q420 454 468 354Q517 254 518 180H409V69H646Q646 381 448 590Z","_19252":"M617 383V269H768V17H898V607H768V383Z","_21827":"M212 753V647H898V975H771V753Z","_16082":"M70 452Q153 388 205 308Q257 228 258 174H109V64H389Q389 201 328 320Q266 438 162 520ZM351 495Q420 429 469 336Q518 242 519 174H408V64H647Q647 361 449 559Z","_19218":"M618 361V246H770V17H900V535H770V361Z","_23050":"M229 959V569H354V658H775V569H900V959ZM354 854H775V754H354Z","_16000":"M50 722Q126 608 165 471Q204 334 204 220H84V108H326Q326 507 157 774ZM251 793Q332 667 374 511Q416 355 416 220H341V108H538Q538 566 362 846Z","_19343":"M796 971V17H919V971ZM468 514V391H602V43H719V929H602V514Z","_19571":"M607 677V563H779V375H610V261H779V17H910V971H779V677Z","_16093":"M75 470Q152 401 200 316Q247 232 248 174H112V64H375Q375 202 320 324Q264 445 170 533ZM331 515Q397 445 444 346Q490 246 491 174H393V64H617Q617 369 432 575Z","_19656":"M593 477V371H770V263H611V157H770V17H900V600H770V477Z","_19798":"M451 661V549H613V384H457V272H613V43H727V929H613V661ZM799 971V17H919V971Z","_16001":"M135 205V94H491Q491 210 450 370Q410 530 368 621H236Q284 522 320 394Q356 265 359 205ZM523 205V94H883Q883 203 866 368Q849 533 828 621H702Q722 541 738 404Q754 267 754 205Z","_20026":"M44 868V754H455V429H586V754H971V868Z","_16070":"M138 149V43H481Q480 122 455 222Q430 322 400 389H275Q300 340 324 264Q347 189 351 149ZM513 149V43H878Q878 116 864 222Q851 327 834 389H709Q724 340 736 262Q749 184 749 149Z","_20102":"M45 561V453H465V265H594V453H971V561Z","_16037":"M133 149V43H474Q473 119 450 213Q426 307 397 372H273Q295 327 317 258Q339 188 344 149ZM507 149V43H871Q871 113 858 212Q845 311 828 372H703Q717 325 730 253Q743 181 743 149Z","_20057":"M45 525V417H465V251H594V417H971V525Z","_16052":"M139 137V32H476Q475 100 455 181Q435 262 408 324H285Q303 289 323 230Q343 171 347 137ZM508 137V32H872Q872 94 860 181Q847 268 831 324H707Q720 283 732 224Q744 164 744 137Z","_20072":"M45 461V362H465V226H594V362H971V461Z","_16112":"M139 149V43H477Q476 116 454 207Q431 298 403 362H279Q300 320 322 253Q344 186 348 149ZM510 149V43H872Q872 111 860 207Q847 303 830 362H705Q719 318 732 249Q744 180 744 149Z","_20138":"M45 522V414H458V254H587V414H971V522Z","_16124":"M138 151V44H479Q479 127 452 234Q426 341 394 412H269Q296 357 320 276Q345 194 349 151ZM512 151V44H871Q871 123 858 235Q845 347 827 412H702Q717 359 730 274Q743 190 743 151Z","_20087":"M45 571V464H465V281H594V464H971V571Z","_23385":"M110 877Q225 850 315 803Q405 756 416 707H162V600H856V707H602Q613 753 706 802Q800 851 909 877L849 973Q747 948 652 900Q558 853 510 795Q463 853 369 900Q275 947 170 973Z","_23460":"M313 614V516H712V614ZM113 871Q212 857 290 828Q367 798 394 764H159V665H859V764H626Q650 794 732 824Q814 855 906 871L853 963Q751 947 654 908Q557 868 510 817Q462 866 367 906Q272 946 164 963Z","_16005":"M100 208V97H381Q381 212 352 361Q323 510 291 597H168Q201 520 228 396Q256 272 258 208ZM404 208V97H675Q675 212 661 362Q647 511 630 597H510Q525 521 540 392Q554 263 554 208Z","_20186":"M60 817V707H149Q486 707 718 684V790Q452 817 148 817ZM344 749V409H460V749ZM737 971V17H867V419H997V531H867V971Z","_16008":"M92 215V104H334Q334 220 310 364Q286 509 259 594H141Q167 524 190 402Q214 280 216 215ZM353 215V104H577Q577 222 564 364Q552 505 537 594H420Q433 517 446 391Q460 265 460 215Z","_20316":"M72 820V710H145Q423 710 600 691V798Q365 820 144 820ZM286 752V402H393V752ZM617 937V38H727V412H795V17H915V971H795V525H727V937Z","_16002":"M129 198V88H488Q488 200 448 354Q408 509 367 600H235Q281 504 316 380Q352 256 355 198ZM520 198V88H885Q885 193 868 354Q851 514 830 600H704Q723 523 739 390Q755 258 755 198Z","_20595":"M44 871V757H330V454H456V757H574V454H702V757H971V871Z","_16004":"M148 169V60H514Q514 162 498 284Q481 406 455 502H332Q355 427 372 322Q389 217 389 169ZM554 169V60H876Q876 284 824 502H702Q723 423 737 322Q751 220 751 169Z","_20755":"M44 597V484H971V597H577V972H446V597Z","_16073":"M146 150V42H509Q509 222 460 398H336Q354 343 369 264Q384 184 384 150ZM548 150V42H869Q869 222 825 398H703Q719 342 732 264Q744 186 744 150Z","_20818":"M45 473V365H971V473H572V660H446V473Z","_16040":"M149 151V44H511Q511 210 465 366H341Q358 319 372 250Q385 181 385 151ZM549 151V44H869Q869 207 828 366H705Q720 318 732 250Q744 181 744 151Z","_20778":"M45 457V349H971V457H572V631H446V457Z","_22915":"M177 957V591H844V957ZM304 848H717V700H304Z","_16115":"M148 150V42H509Q509 211 463 373H339Q356 324 370 252Q384 181 384 150ZM548 150V42H868Q868 213 826 373H703Q718 324 730 253Q742 182 742 150Z","_20808":"M45 452V343H971V452H572V592H446V452Z","_16011":"M125 185V76H412Q412 290 361 501H241Q260 430 274 333Q289 236 289 185ZM442 185V76H692Q690 303 646 501H526Q545 424 558 332Q570 239 570 185Z","_21216":"M776 971V17H907V971ZM67 603V495H173Q552 495 750 471V577Q642 589 471 596V951H342V600Q243 603 172 603Z","_16069":"M140 151V43H425Q425 202 384 354H265Q279 312 290 248Q302 183 302 151ZM454 151V43H703Q701 209 666 354H546Q559 308 570 244Q581 179 581 151Z","_21154":"M775 606V17H904V606ZM72 437V337H177Q559 337 749 313V411Q623 424 460 431V605H336V435Q210 437 176 437Z","_22968":"M225 959V641H905V959ZM352 857H778V742H352Z","_16122":"M140 151V43H424Q424 197 384 348H265Q278 307 290 244Q302 181 302 151ZM453 151V43H702Q700 207 665 348H545Q558 305 568 242Q579 179 579 151Z","_21170":"M775 582V17H904V582ZM72 432V331H177Q567 331 749 308V406Q643 418 453 426V596H330V430Q208 432 176 432Z","_23043":"M225 958V614H350V687H780V614H905V958ZM350 861H780V777H350Z","_16003":"M144 216V105H509Q509 228 489 384Q469 541 437 667H314Q344 564 364 424Q385 284 385 216ZM548 216V105H868Q868 229 852 386Q836 542 807 667H686Q712 557 728 424Q745 290 745 216Z","_16019":"M145 172V63H509Q509 270 454 468H330Q351 402 368 308Q384 214 384 172ZM548 172V63H869Q869 270 820 468H698Q717 399 730 308Q744 217 744 172Z","_21425":"M45 547V440H971V547Z","_16114":"M142 151V43H505Q505 219 455 399H332Q350 344 365 265Q380 186 380 151ZM544 151V43H864Q864 223 820 399H697Q713 342 726 264Q739 187 739 151Z","_21491":"M45 470V363H971V470Z","_22147":"M171 952V540H301V843H308Q372 843 474 826V929Q329 952 197 952ZM563 609V519H810V609ZM467 730V643H907V730ZM489 867Q489 814 547 784Q605 753 688 753Q772 753 829 784Q886 814 886 867Q886 922 828 952Q771 982 688 982Q607 982 548 952Q489 922 489 867ZM611 867Q611 884 632 894Q654 905 688 905Q764 905 764 866Q764 829 688 829Q655 829 633 838Q611 848 611 867Z","_22147a":"M171 952V540H301V843H308Q372 843 474 826V929Q329 952 197 952Z","_22147z":"M563 609V519H810V609ZM467 730V643H907V730ZM489 867Q489 814 547 784Q605 753 688 753Q772 753 829 784Q886 814 886 867Q886 922 828 952Q771 982 688 982Q607 982 548 952Q489 922 489 867ZM611 867Q611 884 632 894Q654 905 688 905Q764 905 764 866Q764 829 688 829Q655 829 633 838Q611 848 611 867Z","_16054":"M145 141V33H506Q506 194 461 344H338Q354 300 368 234Q381 169 381 141ZM545 141V33H864Q864 189 824 344H701Q715 298 727 234Q739 169 739 141Z","_21439":"M45 424V317H971V424Z","_16039":"M143 152V44H505Q505 228 455 403H332Q351 348 366 268Q380 188 380 152ZM544 152V44H864Q864 232 820 403H697Q714 346 726 267Q739 188 739 152Z","_21432":"M45 475V367H971V475Z","_23615":"M176 957V503H848V612H302V680H846V777H302V848H863V957Z","_16103":"M145 141V34H506Q506 191 462 342H338Q354 298 368 233Q381 168 381 141ZM545 141V34H864Q864 189 824 342H701Q715 297 727 232Q739 168 739 141Z","_21530":"M45 420V314H971V420Z","_23768":"M319 564V474H702V564ZM133 693V606H887V693ZM198 848Q198 806 241 777Q284 748 352 736Q421 723 510 723Q647 723 734 755Q822 787 822 848Q822 910 735 941Q648 972 510 972Q373 972 286 941Q198 910 198 848ZM339 848Q339 888 510 888Q680 888 680 848Q680 808 510 808Q339 808 339 848Z","_15998":"M58 715Q159 599 215 458Q271 316 271 217H97V105H402Q402 296 340 470Q277 644 163 777ZM333 782Q435 649 490 496Q545 344 545 217H427V105H675Q675 314 616 503Q556 692 445 841Z","_21657":"M773 971V17H904V971Z","_16015":"M78 507Q169 433 225 340Q281 247 282 186H117V76H415Q415 224 348 354Q282 484 171 576ZM373 555Q452 474 504 370Q556 265 557 186H435V76H686Q686 235 630 374Q575 514 473 620Z","_21737":"M768 708V17H897V708Z","_22053":"M241 945V642H368V833H924V945Z","_16050":"M71 392Q157 341 214 274Q270 207 271 165H112V56H405Q404 183 336 289Q268 395 158 464ZM378 429Q444 378 495 298Q546 219 547 165H423V56H676Q676 187 622 300Q569 414 471 497Z","_21739":"M774 486V17H903V486Z","_22359":"M219 959V693H777V627H215V521H903V784H346V854H923V959Z","_16035":"M70 454Q159 390 215 308Q271 227 272 174H110V64H405Q405 203 338 322Q272 442 161 524ZM369 498Q442 430 493 336Q544 242 545 174H424V64H674Q674 212 620 340Q566 468 466 564Z","_21738":"M770 559V17H900V559Z","_22976":"M227 959V599H900V959ZM354 850H773V707H354Z","_16084":"M72 449Q161 386 218 306Q274 226 275 174H112V64H409Q408 202 340 320Q273 438 162 519ZM374 491Q448 424 499 332Q550 241 551 174H428V64H680Q680 210 626 336Q571 463 470 558Z","_21742":"M770 536V17H900V536Z","_23051":"M229 959V571H354V659H775V571H900V959ZM354 854H775V755H354Z","_16128":"M123 756V90H249V642H275Q435 642 641 614V722Q531 740 388 748Q246 756 168 756Z","_18409":"M700 971V17H830V387H981V512H830V971Z","_16198":"M107 467V64H233V359H258Q456 359 674 331V433Q448 467 160 467Z","_18493":"M726 570V17H855V230H981V347H855V570Z","_21829":"M190 722V612H854V975H727V722Z","_16144":"M108 497V68H233V388H259Q454 388 671 360V463Q447 497 160 497Z","_18416":"M724 680V17H853V272H977V386H853V680Z","_22060":"M217 946V600H344V830H883V946Z","_16167":"M103 441V58H229V333H254Q462 333 674 306V408Q452 441 156 441Z","_18427":"M726 527V17H855V208H973V324H855V527Z","_22977":"M206 958V573H854V958ZM333 846H727V685H333Z","_16219":"M102 439V58H228V331H253Q462 331 674 304V406Q451 439 156 439Z","_18471":"M726 498V17H855V199H974V316H855V498Z","_23052":"M206 959V537H330V637H730V537H855V959ZM330 849H730V737H330Z","_16154":"M103 459V56H228V352H235Q403 352 673 313V415Q380 459 134 459Z","_18460":"M726 564V17H855V227H974V344H855V564Z","_23374":"M181 767Q181 673 278 618Q376 564 532 564Q690 564 787 618Q884 672 884 767Q884 861 786 915Q687 969 532 969Q375 969 278 915Q181 861 181 767ZM317 767Q317 811 374 836Q430 860 532 860Q629 860 688 835Q747 810 747 767Q747 721 690 697Q632 673 532 673Q430 673 374 698Q317 722 317 767Z","_16183":"M98 395V49H224V288H248Q450 288 675 261V362Q449 395 152 395Z","_18438":"M730 450V17H858V164H978V280H858V450Z","_23678":"M194 959V499H868V609H321V678H866V776H321V848H885V959Z","_16132":"M121 760V98H246V646H262Q366 646 509 628V735Q324 760 149 760Z","_18585":"M544 929V43H659V390H776V17H900V971H776V512H659V929Z","_16202":"M122 497V70H247V388H264Q372 388 533 367V471Q447 483 324 490Q202 497 152 497Z","_18757":"M565 575V27H679V230H779V17H901V590H779V345H679V575Z","_21832":"M207 739V631H900V976H774V739Z","_16223":"M119 464V65H244V356H261Q374 356 535 335V437Q449 449 325 456Q201 464 150 464Z","_18755":"M564 517V27H677V215H779V17H901V526H779V329H677V517Z","_23055":"M223 958V558H348V650H777V558H901V958ZM348 852H777V748H348Z","_16230":"M119 492V65H245V383H261Q370 383 531 362V466Q446 478 324 485Q203 492 150 492Z","_18758":"M565 561V27H679V226H779V17H901V574H779V341H679V561Z","_23302":"M159 889Q227 842 276 772Q324 701 324 634V586H451V622Q451 682 486 742Q522 801 558 831Q597 797 632 740Q666 682 666 622V586H792V633Q792 701 842 774Q892 846 958 890L879 969Q835 940 794 890Q753 841 732 796Q709 841 656 894Q604 946 558 968Q514 947 464 896Q414 844 388 798Q368 839 328 888Q289 936 242 969Z","_16218":"M118 484V65H244V376H249Q336 376 534 353V455Q308 484 145 484Z","_18754":"M564 550V27H678V226H779V17H901V591H779V341H678V550Z","_23377":"M197 776Q197 684 297 632Q397 581 557 581Q718 581 818 632Q918 684 918 776Q918 867 816 918Q715 970 557 970Q397 970 297 918Q197 867 197 776ZM336 776Q336 819 393 842Q450 864 557 864Q658 864 719 840Q780 817 780 776Q780 733 720 710Q661 688 557 688Q451 688 394 710Q336 733 336 776Z","_16129":"M137 763V88H263V648H294Q478 648 666 627V734Q433 763 195 763Z","_19117":"M499 434V311H759V17H890V971H759V434Z","_16199":"M128 507V61H255V398H285Q496 398 693 376V478Q458 507 186 507Z","_19253":"M504 273V159H768V17H898V585H768V273Z","_21830":"M209 735V625H898V975H771V735Z","_16168":"M127 486V57H254V378H284Q491 378 695 355V457Q448 486 185 486Z","_19149":"M505 258V144H770V17H900V551H770V258Z","_21980":"M189 694V584H532V966H407V694ZM490 891Q669 782 669 627V574H798V627Q798 703 852 774Q905 845 981 890L910 969Q863 941 808 885Q752 829 737 790Q719 834 670 888Q621 943 565 972Z","_21980a":"M189 694V584H532V966H407V694Z","_21980z":"M490 891Q669 782 669 627V574H798V627Q798 703 852 774Q905 845 981 890L910 969Q863 941 808 885Q752 829 737 790Q719 834 670 888Q621 943 565 972Z","_16184":"M126 444V45H253V337H284Q490 337 701 313V415Q457 444 184 444Z","_19166":"M516 236V122H774V17H903V483H774V236Z","_22361":"M221 958V690H777V622H216V516H904V782H347V853H923V958Z","_22592":"M209 958V689H422V619H206V517H540V782H327V856H356Q448 856 560 848V946Q435 958 260 958ZM590 959V516H701V637H792V516H903V959ZM701 853H792V735H701Z","_22592a":"M209 958V689H422V619H206V517H540V782H327V856H356Q448 856 560 848V946Q435 958 260 958Z","_22592z":"M590 959V516H701V637H792V516H903V959ZM701 853H792V735H701Z","_22978":"M228 959V589H901V959ZM355 849H774V699H355Z","_16220":"M127 479V56H253V371H284Q492 371 694 348V449Q440 479 185 479Z","_19219":"M504 254V140H770V17H900V516H770V254Z","_23053":"M227 959V551H352V645H776V551H900V959ZM352 851H776V745H352Z","_16162":"M127 540V58H253V431H263Q434 431 694 393V496Q392 540 160 540Z","_19184":"M504 282V167H770V17H900V652H770V282Z","_23225":"M176 868Q227 853 278 830Q330 807 384 775Q437 743 470 700Q503 658 503 614V580H629V613Q629 657 664 700Q698 744 751 776Q804 809 856 832Q909 855 957 869L892 968Q800 940 706 883Q613 826 567 761Q519 828 428 884Q336 940 240 969Z","_16234":"M127 499V59H253V391H284Q490 391 695 368V470Q460 499 185 499Z","_19202":"M505 266V152H770V17H900V581H770V266Z","_23375":"M208 774Q208 682 307 630Q406 577 564 577Q724 577 822 629Q921 681 921 774Q921 865 822 917Q722 969 564 969Q405 969 306 918Q208 866 208 774ZM346 774Q346 817 402 840Q459 862 564 862Q664 862 724 838Q783 815 783 774Q783 730 724 707Q666 684 564 684Q460 684 403 708Q346 731 346 774Z","_16239":"M126 437V46H253V330H284Q489 330 700 306V407Q448 437 183 437Z","_19305":"M517 235V121H774V17H903V509H774V235Z","_23833":"M373 578V489H750V578ZM188 705V619H934V705ZM252 857Q252 795 338 764Q424 734 561 734Q697 734 784 765Q870 796 870 857Q870 919 784 950Q698 980 561 980Q425 980 338 950Q252 919 252 857ZM393 857Q393 897 561 897Q729 897 729 857Q729 818 561 818Q393 818 393 857Z","_16133":"M121 763V94H248V650H269Q389 650 525 635V742Q336 763 158 763Z","_19344":"M776 971V17H900V971ZM399 440V317H570V43H686V929H570V440Z","_16224":"M118 492V63H244V385H261Q399 385 546 369V472Q372 492 166 492Z","_19453":"M779 527V17H901V527ZM409 276V163H590V27H703V519H590V276Z","_19799":"M414 556V443H582V323H416V211H582V43H696V929H582V556ZM778 971V17H900V971Z","_16134":"M184 522V73H312V411H864V522Z","_20027":"M44 871V759H446V478H578V759H971V871Z","_16209":"M181 333V24H308V229H862V333Z","_20103":"M45 564V456H450V298H578V456H971V564Z","_21834":"M158 767V663H839V973H712V767Z","_16254":"M181 310V23H309V207H862V310Z","_20139":"M45 530V422H450V287H578V422H971V530Z","_23057":"M177 958V588H302V670H720V588H845V958ZM302 856H720V763H302Z","_16173":"M181 317V24H309V214H861V317Z","_20155":"M45 544V436H450V290H578V436H971V544Z","_23379":"M149 790Q149 705 248 658Q348 610 509 610Q671 610 771 657Q871 704 871 790Q871 875 770 922Q670 969 509 969Q347 969 248 922Q149 875 149 790ZM289 790Q289 867 510 867Q611 867 672 847Q732 827 732 790Q732 713 510 713Q289 713 289 790Z","_16244":"M180 279V20H308V177H862V279Z","_20171":"M45 469V365H446V255H575V365H971V469Z","_23837":"M314 603V517H707V603ZM127 722V640H893V722ZM195 865Q195 805 284 777Q373 749 511 749Q598 749 667 760Q736 772 781 798Q826 825 826 865Q826 925 738 953Q649 981 511 981Q423 981 355 970Q287 959 241 932Q195 906 195 865ZM337 865Q337 902 511 902Q683 902 683 865Q683 829 511 829Q337 829 337 865Z","_16135":"M177 512V71H305V401H870V512Z","_20596":"M44 876V763H282V564H409V763H610V564H737V763H971V876Z","_16174":"M180 321V24H308V217H864V321Z","_20724":"M45 550V441H289V310H410V441H608V310H731V441H971V550Z","_16137":"M184 412V41H311V304H864V412Z","_20756":"M44 670V558H971V670H574V972H445V670Z","_20819":"M45 543V434H971V543H572V675H446V543Z","_21836":"M161 764V659H835V973H708V764Z","_20809":"M45 502V395H971V502H572V622H446V502Z","_23059":"M176 958V587H301V669H720V587H845V958ZM301 855H720V763H301Z","_16136":"M183 527V85H311V416H865V527Z","_21421":"M44 865V754H971V865Z","_16153":"M182 353V32H310V248H868V353Z","_21543":"M45 582V474H971V582Z","_22066":"M184 946V643H311V835H871V946Z","_16191":"M180 290V21H308V187H866V290Z","_21545":"M45 465V357H971V465Z","_22366":"M173 958V699H722V635H168V531H848V788H299V855H868V958Z","_16175":"M183 323V23H310V219H865V323Z","_21544":"M45 521V414H971V521Z","_22983":"M176 958V613H845V958ZM303 852H718V718H303Z","_16256":"M182 322V24H310V218H865V322Z","_21548":"M45 519V413H971V519Z","_23058":"M176 958V573H301V660H720V573H845V958ZM301 854H720V756H301Z","_23455":"M103 878Q221 851 311 807Q401 763 415 715H157V609H864V715H605Q618 760 712 806Q807 853 918 878L859 974Q753 949 656 904Q560 858 511 801Q465 858 368 903Q271 948 162 974Z","_16139":"M156 502V81H283V393H670V502Z","_21552":"M69 804V696H167Q309 696 481 688Q653 679 749 668V774Q504 804 166 804ZM772 971V17H903V971Z","_16131":"M142 757V92H269V643H296Q468 643 679 614V721Q565 740 419 748Q273 757 190 757Z","_16147":"M132 497V68H258V389H285Q494 389 716 360V462Q485 497 187 497Z","_21748":"M768 681V17H897V681Z","_22064":"M239 945V600H366V830H923V945Z","_16170":"M128 441V58H254V334H280Q481 334 714 305V407Q486 441 183 441Z","_21749":"M770 526V17H900V526Z","_22981":"M227 958V571H899V958ZM355 846H773V684H355Z","_16222":"M128 440V58H254V332H280Q489 332 714 304V406Q486 440 183 440Z","_21753":"M770 503V17H900V503Z","_23056":"M228 958V538H352V637H776V538H900V958ZM352 849H776V738H352Z","_16268":"M123 764V105H565V215H248V654H271Q452 654 639 630V733Q424 764 161 764Z","_18410":"M698 971V17H829V389H976V513H829V971Z","_16338":"M109 503V71H608V175H234V399H248Q484 399 678 372V472Q458 503 157 503Z","_18494":"M726 594V17H855V255H980V371H855V594Z","_16284":"M109 537V75H600V180H233V432H248Q482 432 669 406V506Q453 537 154 537Z","_18417":"M724 697V17H853V294H978V408H853V697Z","_16323":"M102 417V55H608V158H226V314H239Q497 314 678 288V387Q459 417 153 417Z","_18439":"M730 472V17H858V191H976V307H858V472Z","_22407":"M188 959V685H431V611H184V506H556V781H311V854H349Q505 854 615 844V946Q479 959 246 959ZM586 618V509H858V970H731V618Z","_22407a":"M188 959V685H431V611H184V506H556V781H311V854H349Q505 854 615 844V946Q479 959 246 959Z","_22407z":"M586 618V509H858V970H731V618Z","_16359":"M105 469V64H605V168H229V365H243Q492 365 675 339V438Q451 469 154 469Z","_18472":"M726 516V17H855V223H972V339H855V516Z","_16272":"M122 762V108H482V218H248V652H259Q356 652 514 635V737Q316 762 149 762Z","_18586":"M551 929V43H666V390H780V17H905V971H780V513H666V929Z","_16363":"M117 498V71H497V175H241V394H258Q382 394 534 375V472Q377 498 148 498Z","_18653":"M564 536V27H678V230H779V17H901V546H779V345H678V536Z","_16269":"M134 777V105H601V215H262V667H279Q471 667 663 647V750Q437 777 173 777Z","_19118":"M497 492V370H757V17H887V971H757V492Z","_16285":"M126 579V75H604V181H253V473H268Q475 473 666 452V553Q444 579 170 579Z","_19133":"M521 375V260H770V17H900V711H770V375Z","_21988":"M241 945V641H368V833H924V945Z","_16324":"M122 470V55H606V159H248V366H263Q471 366 669 345V444Q433 470 169 470Z","_19167":"M532 308V200H774V17H903V496H774V308Z","_22526":"M210 958V697H422V629H206V529H540V787H327V859H356Q434 859 560 850V946Q435 958 261 958ZM590 959V528H701V645H792V528H903V959ZM701 855H792V740H701Z","_22526a":"M210 958V697H422V629H206V529H540V787H327V859H356Q434 859 560 850V946Q435 958 261 958Z","_22526z":"M590 959V528H701V645H792V528H903V959ZM701 855H792V740H701Z","_16360":"M125 512V64H603V169H252V407H267Q476 407 665 387V487Q448 512 170 512Z","_19220":"M528 336V225H770V17H900V533H770V336Z","_16270":"M134 782V104H595V214H262V672H279Q467 672 656 652V755Q431 782 172 782Z","_19573":"M521 599V490H759V380H521V271H759V17H890V971H759V599Z","_16375":"M128 551V64H594V170H255V446H271Q468 446 655 426V526Q437 551 171 551Z","_19658":"M558 435V337H770V248H558V150H770V17H900V600H770V435Z","_16274":"M173 554V84H854V195H302V444H859V554Z","_20028":"M44 873V759H443V502H576V759H971V873Z","_16349":"M177 374V38H847V140H304V272H852V374Z","_20104":"M45 590V484H446V327H574V484H971V590Z","_21776":"M160 781V679H838V974H711V781Z","_16329":"M176 317V31H847V130H303V218H852V317Z","_20074":"M45 486V388H445V293H573V388H971V486Z","_22307":"M172 959V708H723V647H168V545H849V795H299V858H869V959Z","_16394":"M177 360V38H848V139H304V258H853V360Z","_20140":"M45 557V451H445V315H574V451H971V557Z","_22999":"M177 959V603H302V680H719V603H844V959ZM302 859H719V772H302Z","_16313":"M177 364V38H849V139H304V262H854V364Z","_20156":"M45 569V464H446V313H574V464H971V569Z","_23321":"M150 798Q150 715 249 670Q348 625 510 625Q673 625 772 670Q871 714 871 798Q871 880 771 926Q671 971 510 971Q348 971 249 926Q150 881 150 798ZM291 798Q291 871 510 871Q610 871 670 852Q731 833 731 798Q731 725 510 725Q291 725 291 798Z","_16280":"M126 532V101H530V208H251V425H533V532Z","_20420":"M73 816V706H145Q422 706 575 689V796Q355 816 144 816ZM273 749V474H396V749ZM595 937V39H709V402H790V17H915V971H790V515H709V937Z","_16399":"M139 367V60H555V157H263V270H558V367Z","_20371":"M77 569V463H152Q423 463 592 445V547Q379 569 151 569ZM286 504V331H408V504ZM610 576V23H719V256H794V17H912V583H794V368H719V576Z","_22994":"M223 958V615H348V688H788V615H912V958ZM348 860H788V778H348Z","_16279":"M151 525V90H665V198H277V417H669V525Z","_20569":"M69 817V707H169Q574 707 749 685V792Q531 817 168 817ZM347 749V480H478V749ZM772 971V17H903V971Z","_16334":"M162 334V46H681V144H288V237H685V334Z","_20493":"M73 516V417H174Q556 417 755 393V490Q560 516 173 516ZM354 459V291H478V459ZM774 534V17H903V534Z","_22300":"M224 959V721H778V665H219V568H904V803H350V862H924V959Z","_16398":"M165 358V50H677V149H290V259H680V358Z","_20520":"M73 563V457H172Q559 457 751 434V539Q561 563 171 563ZM352 501V323H476V501ZM771 577V17H900V577Z","_22992":"M232 959V610H358V684H774V610H899V959ZM358 860H774V775H358Z","_16277":"M178 442V53H849V159H305V336H854V442Z","_20757":"M44 681V568H971V681H574V972H445V681Z","_20790":"M45 479V378H971V479H572V606H446V479Z","_20810":"M45 539V432H971V539H572V643H446V539Z","_16283":"M159 430V62H659V165H285V327H663V430Z","_21147":"M776 971V17H907V971ZM67 654V545H173Q562 545 751 522V628Q646 639 464 647V952H334V652Q268 654 172 654Z","_16402":"M164 330V41H672V139H289V233H676V330Z","_21171":"M775 604V17H904V604ZM72 503V402H177Q564 402 749 380V478Q634 490 462 497V614H337V501Q215 503 176 503Z","_22993":"M225 959V636H350V702H779V636H905V959ZM350 864H779V789H350Z","_16276":"M174 562V96H849V206H303V452H854V562Z","_16293":"M178 404V46H848V150H305V300H853V404Z","_21427":"M45 612V505H971V612Z","_22044":"M187 946V677H314V837H866V946Z","_16331":"M176 317V31H846V131H303V218H851V317Z","_21441":"M45 480V379H971V480Z","_22343":"M174 958V704H720V643H169V540H847V792H300V856H867V958Z","_16396":"M177 359V38H846V139H304V258H851V359Z","_21493":"M45 549V442H971V549Z","_23035":"M177 958V597H302V676H719V597H844V958ZM302 857H719V768H302Z","_16315":"M177 362V37H848V139H304V261H853V362Z","_21504":"M45 551V444H971V551Z","_23357":"M150 794Q150 709 249 664Q348 618 509 618Q672 618 771 664Q870 709 870 794Q870 878 770 924Q670 970 509 970Q348 970 249 924Q150 878 150 794ZM290 794Q290 869 510 869Q610 869 670 850Q730 830 730 794Q730 719 510 719Q290 719 290 794Z","_16271":"M146 764V105H595V214H271V655H306Q488 655 677 630V733Q472 764 192 764Z","_16310":"M130 473V64H634V168H254V369H290Q522 369 716 341V442Q481 473 195 473Z","_16408":"M116 782V105H368V215H235V672H249Q315 672 381 662V766Q262 782 153 782ZM408 782V105H675V215H528V672H540Q629 672 699 662V766Q596 782 438 782Z","_18557":"M737 971V17H854V395H990V519H854V971Z","_16489":"M86 497V64H353V168H204V394H219Q290 394 366 384V483Q248 497 128 497ZM394 497V64H676V168H513V394H527Q619 394 701 383V483Q606 497 428 497Z","_18563":"M736 539V17H865V232H980V349H865V539Z","_22996":"M207 958V570H332V658H741V570H866V958ZM332 853H741V754H332Z","_16412":"M98 778V108H301V218H213V668H223Q262 668 311 661V764Q210 778 127 778ZM333 778V108H551V218H449V668H458Q524 668 571 660V763Q483 778 357 778Z","_18587":"M598 929V43H710V395H800V17H919V971H800V518H710V929Z","_16493":"M96 522V71H304V176H211V417H219Q266 417 315 410V509Q215 522 122 522ZM337 522V71H559V176H452V417H460Q519 417 580 409V508Q486 522 360 522Z","_18652":"M598 559V27H710V241H790V17H911V566H790V355H710V559Z","_22998":"M213 959V599H338V677H787V599H911V959ZM338 858H787V770H338Z","_16409":"M116 788V104H346V215H235V677H245Q302 677 359 668V775Q259 788 148 788ZM386 788V104H669V215H506V677H524Q601 677 692 667V774Q566 788 424 788Z","_19119":"M618 498V376H773V17H904V971H773V498Z","_16472":"M108 551V71H344V175H226V447H238Q293 447 357 439V539Q249 551 138 551ZM383 551V71H671V175H502V447H516Q603 447 693 438V539Q593 551 429 551Z","_19255":"M615 367V253H779V17H908V611H779V367Z","_21774":"M213 759V653H908V975H781V759Z","_16425":"M108 591V74H341V180H226V485H237Q293 485 354 477V579Q247 591 138 591ZM380 591V74H665V180H499V485H514Q601 485 688 476V579Q585 591 425 591Z","_19134":"M615 387V273H781V17H910V722H781V387Z","_21999":"M242 947V657H369V837H935V947Z","_16459":"M104 478V54H340V157H222V375H233Q285 375 353 367V466Q244 478 134 478ZM379 478V54H666V157H497V375H510Q598 375 689 366V466Q584 478 427 478Z","_19168":"M618 319V208H784V17H913V506H784V319Z","_22305":"M222 959V702H787V638H217V535H913V790H349V857H932V959Z","_22536":"M209 959V703H429V637H205V538H547V791H327V861H357Q442 861 567 852V946Q432 959 262 959ZM596 959V538H708V651H803V538H914V959ZM708 857H803V745H708Z","_22536a":"M209 959V703H429V637H205V538H547V791H327V861H357Q442 861 567 852V946Q432 959 262 959Z","_22536z":"M596 959V538H708V651H803V538H914V959ZM708 857H803V745H708Z","_16490":"M107 524V64H342V167H225V420H236Q298 420 355 413V513Q256 524 137 524ZM381 524V64H668V167H499V420H513Q610 420 690 412V513Q590 524 428 524Z","_19221":"M619 349V235H781V17H910V552H781V349Z","_22997":"M230 960V583H355V667H785V583H910V960ZM355 857H785V762H355Z","_16410":"M115 789V104H341V215H234V678H244Q298 678 354 669V776Q256 789 147 789ZM381 789V104H658V215H500V678H518Q600 678 680 669V776Q567 789 418 789Z","_19574":"M621 623V509H773V376H621V263H773V17H904V971H773V623Z","_16506":"M109 555V64H336V169H227V450H238Q289 450 348 442V543Q245 555 140 555ZM373 555V64H649V169H491V450H505Q587 450 671 441V543Q562 555 418 555Z","_19659":"M623 454V348H780V262H623V156H780V17H910V612H780V454Z","_23319":"M209 787Q209 701 308 652Q407 604 567 604Q729 604 828 652Q927 699 927 787Q927 873 827 921Q727 969 567 969Q406 969 308 921Q209 873 209 787ZM349 787Q349 866 567 866Q667 866 728 845Q788 824 788 787Q788 707 567 707Q349 707 349 787Z","_16414":"M152 561V84H476V194H275V452H291Q399 452 487 441V546Q358 561 192 561ZM515 561V84H872V194H638V452H879V561Z","_20029":"M44 873V761H442V581H573V761H971V873Z","_16450":"M147 383V38H471V141H270V281H282Q404 281 481 272V370Q354 383 186 383ZM509 383V38H865V141H630V281H871V383Z","_20168":"M45 582V475H445V351H574V475H971V582Z","_23352":"M148 805Q148 725 247 682Q346 639 508 639Q670 639 770 682Q870 724 870 805Q870 885 770 928Q670 970 508 970Q345 970 246 928Q148 885 148 805ZM290 805Q290 873 509 873Q610 873 670 856Q729 838 729 805Q729 737 509 737Q290 737 290 805Z","_16420":"M98 536V101H312V204H213V434H218Q272 434 320 427V524Q230 536 123 536ZM341 536V101H576V204H456V435H580V536Z","_20318":"M64 819V710H145Q394 710 599 690V798Q398 819 144 819ZM284 752V555H404V752ZM619 937V38H724V413H795V17H915V971H795V526H724V937Z","_16419":"M118 536V89H377V195H237V431H246Q325 431 386 423V523Q276 536 149 536ZM410 536V89H694V195H528V432H699V536Z","_20467":"M60 819V709H161Q564 709 751 686V794Q524 819 160 819ZM340 751V556H470V751ZM772 971V17H903V971Z","_16467":"M136 348V46H396V145H254V252H261Q338 252 405 244V337Q307 348 169 348ZM429 348V46H714V145H545V252H719V348Z","_20494":"M69 523V424H170Q562 424 757 401V497Q529 523 169 523ZM355 467V337H479V467ZM774 535V17H903V535Z","_16417":"M151 480V53H473V160H274V374H288Q406 374 484 364V466Q357 480 190 480ZM512 480V53H867V160H634V374H873V480Z","_20758":"M44 705V592H971V705H574V972H445V705Z","_16464":"M148 346V32H471V133H271V246H282Q397 246 481 236V333Q355 346 187 346ZM509 346V32H864V133H630V246H871V346Z","_20846":"M45 502V402H971V502H572V608H446V502Z","_22338":"M173 959V721H720V664H169V568H847V803H300V862H867V959Z","_16516":"M148 337V31H471V132H271V237H282Q406 237 481 228V324Q344 337 187 337ZM509 337V31H864V132H630V237H871V337Z","_20891":"M45 492V391H971V492H572V595H446V492Z","_22878":"M165 958V720H368V661H161V566H489V801H283V863H295Q424 863 512 853V941Q371 958 194 958ZM582 638V558H818V638ZM508 746V669H893V746ZM526 874Q526 819 576 792Q627 766 701 766Q773 766 824 793Q875 820 875 874Q875 928 826 954Q776 981 701 981Q625 981 576 954Q526 928 526 874ZM639 874Q639 909 701 909Q728 909 744 900Q761 890 761 874Q761 838 701 838Q673 838 656 848Q639 857 639 874Z","_22878a":"M165 958V720H368V661H161V566H489V801H283V863H295Q424 863 512 853V941Q371 958 194 958Z","_22878z":"M582 638V558H818V638ZM508 746V669H893V746ZM526 874Q526 819 576 792Q627 766 701 766Q773 766 824 793Q875 820 875 874Q875 928 826 954Q776 981 701 981Q625 981 576 954Q526 928 526 874ZM639 874Q639 909 701 909Q728 909 744 900Q761 890 761 874Q761 838 701 838Q673 838 656 848Q639 857 639 874Z","_16525":"M146 373V38H470V140H269V271H281Q404 271 480 262V360Q353 373 185 373ZM508 373V38H864V140H629V271H871V373Z","_20848":"M45 542V439H971V542H572V639H446V542Z","_23030":"M177 958V614H303V687H719V614H844V958ZM303 860H719V777H303Z","_23809":"M320 630V549H700V630ZM133 743V664H887V743ZM199 875Q199 767 510 767Q646 767 734 792Q821 818 821 875Q821 983 510 983Q199 983 199 875ZM340 875Q340 909 510 909Q679 909 679 875Q679 842 510 842Q340 842 340 875Z","_16416":"M155 577V97H475V207H278V468H293Q399 468 486 457V562Q360 577 194 577ZM514 577V97H866V207H636V468H873V577Z","_16431":"M149 429V46H470V150H272V325H285Q402 325 480 316V416Q354 429 188 429ZM508 429V46H861V150H629V325H868V429Z","_21484":"M45 628V522H971V628Z","_22048":"M186 948V689H313V840H863V948Z","_16501":"M150 348V32H470V133H272V248H284Q397 248 481 238V335Q356 348 188 348ZM508 348V32H862V133H629V248H868V348Z","_21486":"M45 508V406H971V508Z","_22347":"M174 959V720H721V664H170V567H847V803H301V862H867V959Z","_16529":"M137 374V50H394V150H254V277H261Q336 277 403 269V363Q306 374 169 374ZM427 374V50H710V150H543V277H715V374Z","_21575":"M73 558V451H171Q543 454 751 428V531Q522 558 170 558ZM771 579V17H900V579Z","_16411":"M126 782V105H389V215H246V672H261Q333 672 402 662V766Q280 782 166 782ZM430 782V105H708V215H551V672H564Q651 672 732 661V766Q626 782 462 782Z","_16447":"M111 502V64H380V168H230V398H245Q317 398 393 388V487Q266 502 155 502ZM422 502V64H705V168H540V398H555Q647 398 730 387V487Q626 502 456 502Z","_21667":"M780 572V17H910V572Z","_22922":"M230 959V613H910V959ZM357 853H783V719H357Z","_16539":"M109 799V391H439V206H106V97H560V498H230V690H254Q454 690 657 666V768Q414 799 146 799Z","_18542":"M712 971V17H842V391H984V516H842V971Z","_16602":"M101 577V267H468V163H97V62H591V365H224V475H255Q470 475 677 449V544Q548 561 387 569Q226 577 151 577Z","_18496":"M726 632V17H855V277H977V392H855V632Z","_21779":"M193 776V674H855V979H728V776Z","_16555":"M101 615V289H465V171H98V69H589V389H224V513H255Q467 513 675 487V583Q546 600 388 608Q229 615 151 615Z","_18419":"M724 729V17H853V310H975V426H853V729Z","_22004":"M219 951V677H346V842H882V951Z","_16575":"M97 555V256H470V159H94V59H593V353H220V454H253Q472 454 680 428V523Q551 540 390 548Q229 555 149 555Z","_18430":"M726 595V17H855V253H973V369H855V595Z","_22927":"M205 965V634H855V965ZM332 861H728V738H332Z","_16620":"M98 551V253H469V158H95V57H593V350H221V450H254Q470 450 678 424V519Q549 536 390 544Q230 551 150 551Z","_18474":"M726 564V17H855V246H973V363H855V564Z","_23002":"M205 964V597H330V678H730V597H855V964ZM330 862H730V771H330Z","_16543":"M107 796V395H357V211H103V103H478V501H229V689H249Q374 689 531 671V772Q326 796 145 796Z","_18588":"M571 929V43H687V386H786V17H909V971H786V509H687V929Z","_16624":"M108 556V260H387V165H105V65H508V356H230V456H252Q421 456 560 441V536Q366 556 156 556Z","_18654":"M587 564V27H697V249H786V17H906V572H786V363H697V564Z","_23004":"M222 964V606H347V683H781V606H906V964ZM347 864H781V776H347Z","_16540":"M123 804V391H443V200H119V91H565V498H245V695H271Q443 695 644 672V774Q525 789 380 796Q234 804 164 804Z","_19120":"M604 493V373H765V17H896V971H765V493Z","_16576":"M118 560V259H468V160H115V59H592V356H242V460H270Q484 460 654 442V538Q453 560 167 560Z","_19152":"M625 351V237H770V17H900V598H770V351Z","_22928":"M230 965V637H900V965ZM357 862H773V740H357Z","_16621":"M119 558V257H468V159H116V58H592V354H243V457H270Q484 457 654 439V535Q445 558 168 558Z","_19222":"M626 349V235H770V17H900V568H770V349Z","_23003":"M230 964V600H355V680H775V600H900V964ZM355 863H775V773H355Z","_16544":"M107 801V395H334V207H103V99H454V501H228V693H246Q361 693 505 676V778Q311 801 144 801Z","_19347":"M786 971V17H909V971ZM484 497V377H585V43H702V929H585V497Z","_16625":"M108 563V264H370V167H105V66H491V361H229V463H251Q408 463 541 448V543Q355 563 155 563Z","_19456":"M789 572V17H906V572ZM520 356V244H609V27H717V564H609V356Z","_16541":"M123 806V393H421V199H118V90H544V500H246V697H270Q417 697 603 677V779Q363 806 162 806Z","_19575":"M581 652V538H765V354H581V240H765V17H896V971H765V652Z","_16557":"M123 623V293H446V169H119V66H569V392H246V520H272Q457 520 629 502V599Q409 623 169 623Z","_19590":"M605 518V411H770V274H605V168H770V17H900V731H770V518Z","_22005":"M241 953V678H368V844H924V953Z","_16622":"M121 560V259H449V159H118V59H572V356H245V459H271Q471 459 631 442V538Q430 560 170 560Z","_19677":"M607 465V358H770V247H607V142H770V17H900V569H770V465Z","_16628":"M121 596V276H445V161H118V59H568V375H245V494H271Q466 494 628 477V573Q417 596 169 596Z","_19737":"M604 485V378H770V256H604V150H770V17H900V618H770V485Z","_23251":"M160 896Q226 857 276 796Q326 734 326 677V639H452V667Q452 717 487 768Q522 820 560 848Q600 818 634 768Q669 717 669 667V639H795V676Q795 734 845 797Q895 860 961 897L888 976Q843 950 800 906Q757 863 734 821Q711 861 658 908Q606 955 560 975Q516 957 466 910Q415 863 389 822Q329 920 238 976Z","_16634":"M121 581V267H446V159H118V58H569V365H245V480H253Q417 480 626 452V551Q393 581 148 581Z","_19660":"M606 479V374H770V251H606V145H770V17H900V630H770V479Z","_23325":"M206 802Q206 719 304 673Q402 627 561 627Q722 627 820 672Q919 718 919 802Q919 885 820 930Q721 976 561 976Q401 976 304 930Q206 885 206 802ZM346 802Q346 875 562 875Q661 875 720 856Q779 837 779 802Q779 765 721 746Q663 727 562 727Q346 727 346 802Z","_19802":"M480 647V536H591V361H482V251H591V43H704V929H591V647ZM789 971V17H909V971Z","_19911":"M518 473V367H615V259H518V153H615V27H720V571H615V473ZM789 574V17H906V574Z","_16545":"M177 639V303H719V183H171V72H846V409H303V528H858V639Z","_20030":"M44 884V773H448V589H581V773H971V884Z","_16611":"M174 460V203H720V135H168V35H846V291H300V360H859V460Z","_20106":"M45 635V534H445V426H574V534H971V635Z","_21782":"M160 796V696H839V974H712V796Z","_16595":"M173 394V173H719V122H167V30H848V250H300V302H862V394Z","_20076":"M45 541V449H449V360H578V449H971V541Z","_22313":"M173 960V735H722V683H168V590H848V813H299V867H868V960Z","_16656":"M174 438V194H720V133H168V35H846V279H300V340H858V438Z","_20142":"M45 609V511H449V396H578V511H971V609Z","_23005":"M176 959V644H302V708H720V644H845V959ZM302 866H720V793H302Z","_16549":"M135 604V292H512V182H130V76H636V389H258V499H646V604Z","_20189":"M60 838V730H158Q544 730 716 707V813Q518 838 157 838ZM323 772V551H453V772ZM737 971V17H867V422H996V534H867V971Z","_16546":"M169 624V292H723V176H164V65H850V397H296V513H863V624Z","_20599":"M44 888V777H283V614H410V777H609V614H736V777H971V888Z","_16658":"M173 437V193H722V133H167V35H848V278H299V339H861V437Z","_20711":"M45 610V512H289V412H411V512H608V412H730V512H971V610Z","_16548":"M174 534V239H720V146H168V41H847V336H300V428H860V534Z","_20759":"M44 735V628H971V735H571V972H440V735Z","_20821":"M45 621V524H971V621H572V722H446V621Z","_16639":"M174 472V213H719V144H169V44H845V302H300V372H858V472Z","_20771":"M45 644V540H971V644H594V779H467V644Z","_22027":"M177 947V700H304V840H864V947Z","_20811":"M45 594V497H971V594H572V676H446V594Z","_21261":"M44 732V625H971V732H749V972H621V732H398V972H271V732Z","_21313":"M45 589V492H971V589H722V664H600V589H420V664H298V589Z","_16547":"M177 640V311H717V196H171V86H844V415H303V530H856V640Z","_21422":"M44 876V764H971V876Z","_16562":"M174 487V220H720V144H168V43H847V310H300V386H859V487Z","_21428":"M45 665V558H971V665Z","_22045":"M184 948V706H311V842H866V948Z","_16638":"M173 391V170H719V121H167V29H848V248H300V299H862V391Z","_21442":"M45 535V442H971V535Z","_22344":"M175 958V732H721V681H171V587H847V811H302V865H867V958Z","_16582":"M174 443V196H720V134H168V35H846V282H300V345H859V443Z","_21435":"M45 603V505H971V603Z","_22961":"M176 959V665H846V959ZM303 861H719V762H303Z","_16657":"M174 443V196H720V134H168V36H846V282H300V345H858V443Z","_21494":"M45 603V505H971V603Z","_23036":"M176 958V639H302V705H721V639H846V958ZM302 865H721V791H302Z","_16542":"M128 796V389H471V204H124V96H592V495H249V687H274Q490 687 708 662V763Q577 780 414 788Q252 796 168 796Z","_21656":"M761 971V17H891V971Z","_16558":"M125 616V290H504V170H121V68H626V390H247V513H287Q492 513 724 488V584Q600 599 431 608Q262 616 184 616Z","_21663":"M768 731V17H897V731Z","_16578":"M122 556V257H503V159H119V59H627V354H245V455H286Q493 455 726 430V525Q606 539 434 548Q262 556 184 556Z","_21669":"M770 597V17H900V597Z","_16623":"M122 553V255H504V159H118V58H628V352H245V452H286Q494 452 727 427V522Q607 536 434 544Q262 553 184 553Z","_21693":"M770 568V17H900V568Z","_16670":"M109 784V105H559V784ZM234 675H434V214H234Z","_18412":"M712 971V17H842V394H985V518H842V971Z","_16730":"M101 515V71H580V515ZM226 415H456V172H226Z","_18497":"M726 603V17H855V264H978V380H855V603Z","_21762":"M183 751V644H855V975H728V751Z","_16685":"M101 545V75H575V545ZM226 444H451V176H226Z","_18420":"M724 707V17H853V291H974V407H853V707Z","_21987":"M222 945V641H349V833H883V945Z","_16745":"M98 486V64H576V486ZM222 387H452V163H222Z","_18486":"M726 519V17H855V219H973V336H855V519Z","_22143":"M201 952V570H329V846H335Q391 846 499 829V929Q353 952 225 952ZM587 635V552H825V635ZM492 748V666H920V748ZM514 874Q514 824 568 796Q623 768 707 768Q792 768 845 796Q898 824 898 874Q898 926 844 954Q791 981 707 981Q625 981 570 953Q514 925 514 874ZM634 874Q634 890 655 900Q676 910 707 910Q778 910 778 874Q778 858 758 848Q738 839 707 839Q676 839 655 848Q634 857 634 874Z","_22143a":"M201 952V570H329V846H335Q391 846 499 829V929Q353 952 225 952Z","_22143z":"M587 635V552H825V635ZM492 748V666H920V748ZM514 874Q514 824 568 796Q623 768 707 768Q792 768 845 796Q898 824 898 874Q898 926 844 954Q791 981 707 981Q625 981 570 953Q514 925 514 874ZM634 874Q634 890 655 900Q676 910 707 910Q778 910 778 874Q778 858 758 848Q738 839 707 839Q676 839 655 848Q634 857 634 874Z","_16704":"M98 493V64H576V493ZM222 394H452V164H222Z","_18431":"M726 557V17H855V234H973V350H855V557Z","_22218":"M213 959V603H861V714H338V847H878V959Z","_16718":"M94 450V55H583V450ZM218 352H458V153H218Z","_18442":"M730 489V17H858V201H978V317H858V489Z","_22293":"M197 958V696H734V630H192V525H860V785H323V854H886V958Z","_18475":"M726 528V17H855V231H974V348H855V528Z","_22985":"M205 959V562H330V652H730V562H855V959ZM330 852H730V750H330Z","_23382":"M148 879Q258 853 348 804Q437 756 446 706H199V598H875V706H628Q636 752 729 803Q822 854 926 880L865 975Q767 949 676 901Q585 853 538 796Q491 854 400 902Q309 949 209 975Z","_16763":"M94 446V56H583V446ZM218 348H458V154H218Z","_18552":"M730 528V17H858V218H979V333H858V528Z","_23764":"M361 597V511H725V597ZM177 718V635H910V718ZM240 863Q240 832 264 808Q287 785 329 772Q371 759 424 752Q478 746 543 746Q679 746 763 774Q847 803 847 863Q847 923 764 951Q680 979 543 979Q407 979 324 951Q240 923 240 863ZM379 863Q379 900 543 900Q707 900 707 863Q707 826 543 826Q379 826 379 863Z","_16671":"M123 784V105H573V784ZM247 676H449V214H247Z","_19121":"M527 495V373H765V17H896V971H765V495Z","_16731":"M120 531V71H586V531ZM244 431H462V172H244Z","_19257":"M543 360V246H768V17H898V606H768V360Z","_21763":"M210 752V646H898V974H771V752Z","_16686":"M119 558V74H588V558ZM243 457H463V176H243Z","_19136":"M544 376V261H770V17H900V711H770V376Z","_16719":"M115 459V55H595V459ZM239 361H471V154H239Z","_19170":"M572 313V199H774V17H903V498H774V313Z","_16705":"M118 505V64H588V505ZM242 405H464V164H242Z","_19153":"M546 342V228H770V17H900V563H770V342Z","_22911":"M228 958V603H900V958ZM355 851H773V711H355Z","_16746":"M118 497V64H588V497ZM242 398H464V164H242Z","_19223":"M545 339V225H770V17H900V533H770V339Z","_16759":"M119 514V65H585V514ZM243 414H461V165H243Z","_19206":"M545 347V233H770V17H900V596H770V347Z","_16674":"M107 779V108H483V779ZM230 673H360V214H230Z","_19348":"M785 971V17H909V971ZM445 497V375H588V43H705V929H588V497Z","_16749":"M108 515V71H502V515ZM231 417H379V169H231Z","_19457":"M779 549V17H901V549ZM454 348V236H595V27H708V541H595V348Z","_23042":"M223 959V584H348V667H776V584H901V959ZM348 856H776V762H348Z","_19576":"M541 661V547H765V340H541V225H765V17H896V971H765V661Z","_16687":"M122 569V75H581V569ZM246 467H457V177H246Z","_19591":"M530 499V392H770V253H530V147H770V17H900V711H770V499Z","_16747":"M121 500V63H579V500ZM245 401H455V163H245Z","_19678":"M531 441V335H770V231H531V125H770V17H900V534H770V441Z","_16760":"M122 519V64H576V519ZM246 419H452V164H246Z","_19661":"M531 457V351H770V233H531V126H770V17H900V597H770V457Z","_16675":"M177 552V84H844V552ZM304 445H717V191H304Z","_20031":"M44 871V759H443V494H576V759H971V871Z","_16736":"M177 374V38H844V374ZM304 274H717V137H304Z","_16709":"M177 361V38H844V361ZM304 262H717V137H304Z","_20059":"M45 562V456H445V314H574V456H971V562Z","_22924":"M177 959V637H843V959ZM304 857H716V739H304Z","_16777":"M176 355V38H844V355ZM303 256H717V136H303Z","_16787":"M177 392V38H844V392ZM304 291H717V139H304Z","_20089":"M45 615V507H445V337H573V507H971V615Z","_23149":"M108 871Q178 856 252 828Q325 801 385 756Q445 712 445 667V645H572V666Q572 714 634 759Q696 804 768 830Q840 856 910 871L854 967Q758 947 657 898Q556 850 509 793Q461 850 363 898Q265 947 165 968Z","_16681":"M125 529V101H525V529ZM248 432H402V199H248Z","_20317":"M73 819V709H145Q420 709 585 692V798Q409 819 144 819ZM265 751V476H387V751ZM604 937V38H714V401H795V17H915V971H795V514H714V937Z","_16678":"M178 442V53H843V442ZM305 340H716V156H305Z","_16756":"M177 386V46H844V386ZM304 286H717V146H304Z","_20770":"M45 588V478H971V588H594V759H466V588Z","_22026":"M176 947V673H303V838H864V947Z","_20869":"M45 547V440H971V547H572V653H446V547Z","_16677":"M176 554V96H845V554ZM304 448H718V202H304Z","_16691":"M177 403V46H844V403ZM304 302H717V147H304Z","_16755":"M177 318V33H844V318ZM305 224H716V127H305Z","_16680":"M151 523V90H636V523ZM275 423H512V190H275Z","_16672":"M128 784V105H587V784ZM252 675H462V214H252Z","_16733":"M124 518V71H602V518ZM248 418H478V172H248Z","_21704":"M768 604V17H898V604Z","_16688":"M125 552V75H602V552ZM249 450H478V177H249Z","_21662":"M768 709V17H897V709Z","_16721":"M118 451V55H605V451ZM242 353H481V154H242Z","_21674":"M774 493V17H903V493Z","_16748":"M122 489V64H603V489ZM246 390H478V164H246Z","_21692":"M770 533V17H900V533Z","_23612":"M222 958V538H911V640H349V702H909V791H349V856H927V958Z","_16791":"M102 792V86H226V318H439V86H563V792ZM226 677H439V434H226Z","_16849":"M96 553V59H220V201H458V59H582V553ZM220 449H458V303H220Z","_18538":"M726 617V17H855V267H978V383H855V617Z","_21809":"M193 763V658H855V975H727V763Z","_16806":"M97 583V62H220V216H457V62H581V583ZM220 477H457V320H220Z","_18531":"M724 713V17H853V310H974V426H853V713Z","_22041":"M219 945V655H347V835H882V945Z","_16823":"M93 534V51H216V188H455V51H579V534ZM216 430H455V290H216Z","_18532":"M726 579V17H855V248H974V364H855V579Z","_22265":"M208 959V625H860V731H333V852H877V959Z","_16836":"M88 471V41H212V156H461V41H585V471ZM212 370H461V254H212Z","_18533":"M730 507V17H858V213H978V329H858V507Z","_22340":"M197 959V704H733V642H192V540H860V791H323V857H885V959Z","_22418":"M187 958V704H431V638H183V540H555V794H310V859H347Q504 859 614 849V945Q479 958 244 958ZM585 646V542H858V970H732V646Z","_22418a":"M187 958V704H431V638H183V540H555V794H310V859H347Q504 859 614 849V945Q479 958 244 958Z","_22418z":"M585 646V542H858V970H732V646Z","_22572":"M187 959V705H387V639H184V540H503V793H303V861H329Q423 861 523 854V948Q407 959 233 959ZM555 960V539H664V653H750V539H859V960ZM664 857H750V746H664Z","_22572a":"M187 959V705H387V639H184V540H503V793H303V861H329Q423 861 523 854V948Q407 959 233 959Z","_22572z":"M555 960V539H664V653H750V539H859V960ZM664 857H750V746H664Z","_16866":"M93 525V51H216V184H456V51H580V525ZM216 421H456V285H216Z","_18536":"M726 541V17H855V239H973V354H855V541Z","_23032":"M204 959V576H329V662H730V576H855V959ZM329 854H730V758H329Z","_16879":"M92 544V52H216V193H454V52H578V544ZM216 439H454V295H216Z","_18535":"M726 613V17H855V265H973V381H855V613Z","_23354":"M182 791Q182 705 278 658Q375 610 532 610Q691 610 786 658Q882 705 882 791Q882 876 786 923Q689 970 532 970Q374 970 278 924Q182 877 182 791ZM321 791Q321 867 532 867Q628 867 686 848Q744 828 744 791Q744 752 687 732Q630 713 532 713Q433 713 377 733Q321 753 321 791Z","_16794":"M101 787V93H224V320H371V93H494V787ZM224 675H371V434H224Z","_18589":"M577 929V43H692V385H785V17H909V971H785V507H692V929Z","_16853":"M106 575V64H228V212H384V64H506V575ZM228 471H384V315H228Z","_18711":"M581 615V27H694V267H779V17H901V633H779V382H694V615Z","_21811":"M207 772V668H900V975H774V772Z","_16870":"M103 544V59H225V196H382V59H505V544ZM225 442H382V298H225Z","_18709":"M585 559V27H697V242H779V17H901V568H779V356H697V559Z","_23034":"M223 959V601H348V679H776V601H901V959ZM348 859H776V771H348Z","_16792":"M115 792V86H239V318H455V86H580V792ZM239 678H455V435H239Z","_19268":"M529 475V353H765V17H896V971H765V475Z","_16807":"M113 592V60H237V218H468V60H592V592ZM237 486H468V323H237Z","_19269":"M545 377V262H770V17H900V719H770V377Z","_22042":"M242 946V660H369V836H923V946Z","_16824":"M113 537V51H236V190H468V51H592V537ZM236 433H468V292H236Z","_19270":"M546 332V218H770V17H900V582H770V332Z","_22958":"M227 959V621H899V959ZM354 854H773V726H354Z","_16867":"M113 531V52H236V187H468V52H592V531ZM236 428H468V289H236Z","_19274":"M546 338V223H770V17H900V548H770V338Z","_23033":"M227 959V582H352V666H775V582H899V959ZM352 856H775V761H352Z","_16795":"M102 788V92H225V319H366V92H489V788ZM225 675H366V433H225Z","_19349":"M786 971V17H909V971ZM448 483V361H585V43H703V929H585V483Z","_19528":"M779 569V17H901V569ZM453 354V241H596V27H709V570H596V354Z","_19723":"M560 683V569H765V377H560V262H765V17H896V971H765V683Z","_16808":"M116 597V61H240V221H461V61H585V597ZM240 491H461V326H240Z","_19724":"M570 518V411H770V280H570V175H770V17H900V719H770V518Z","_16838":"M111 480V41H235V159H464V41H587V480ZM235 378H464V258H235Z","_19726":"M564 426V319H774V237H564V131H774V17H903V508H774V426Z","_22341":"M219 959V703H777V641H215V538H903V791H346V857H923V959Z","_16868":"M116 537V51H240V189H460V51H584V537ZM240 433H460V291H240Z","_19729":"M569 469V362H770V256H569V149H770V17H900V550H770V469Z","_16873":"M116 567V52H240V202H460V52H584V567ZM240 462H460V306H240Z","_19749":"M559 486V380H770V265H559V159H770V17H900V598H770V486Z","_23282":"M164 890Q231 847 281 783Q331 719 331 659V618H457V649Q457 702 492 757Q528 812 566 840Q606 810 641 756Q676 703 676 649V618H802V658Q802 719 853 786Q904 852 969 891L894 970Q849 943 806 896Q764 850 741 808Q717 850 665 900Q613 949 566 969Q521 950 470 902Q420 853 394 810Q372 850 332 895Q291 940 244 970Z","_16796":"M175 597V71H302V228H718V71H845V597ZM302 487H718V333H302Z","_20032":"M44 873V760H442V533H574V760H971V873Z","_16857":"M175 413V24H301V122H718V24H845V413ZM301 311H718V217H301Z","_20107":"M45 615V508H445V384H574V508H971V615Z","_21801":"M159 795V695H838V975H711V795Z","_16828":"M176 398V25H302V116H717V25H844V398ZM302 297H717V210H302Z","_20062":"M45 587V480H445V366H574V480H971V587Z","_21876":"M155 758V653H497V971H371V758ZM531 758V653H844V971H718V758Z","_16900":"M176 387V25H302V111H717V25H844V387ZM302 286H717V204H302Z","_20143":"M45 578V472H445V353H574V472H971V578Z","_23024":"M176 959V615H302V688H719V615H845V959ZM302 860H719V778H302Z","_16799":"M174 496V38H301V165H718V38H845V496ZM301 390H718V266H301Z","_20902":"M44 715V602H971V715H574V972H445V715Z","_16877":"M176 424V31H302V131H717V31H844V424ZM302 322H717V226H302Z","_20772":"M45 619V507H971V619H594V770H466V619Z","_22030":"M178 948V685H305V840H865V948Z","_16841":"M176 352V20H302V93H718V20H844V352ZM302 252H718V183H302Z","_20792":"M45 509V409H971V509H572V611H446V509Z","_22332":"M173 958V723H722V667H168V571H849V805H299V862H869V958Z","_20812":"M45 558V455H971V558H572V657H446V558Z","_23650":"M176 959V575H848V671H303V725H847V807H303V863H863V959Z","_16798":"M175 599V81H302V234H719V81H847V599ZM302 489H719V339H302Z","_16812":"M177 442V31H303V138H717V31H843V442ZM303 339H717V235H303Z","_21429":"M45 635V529H971V635Z","_22047":"M186 946V684H313V838H864V946Z","_16876":"M176 350V20H302V92H718V20H845V350ZM302 250H718V182H302Z","_21443":"M45 511V409H971V511Z","_22346":"M173 959V722H723V665H169V569H849V804H300V862H869V959Z","_16829":"M177 393V23H303V113H718V23H844V393ZM303 292H718V206H303Z","_21436":"M45 575V468H971V575Z","_22963":"M177 958V648H844V958ZM304 858H717V748H304Z","_16901":"M177 384V25H303V110H718V25H844V384ZM303 283H718V202H303Z","_21495":"M45 564V458H971V564Z","_23038":"M176 959V611H302V686H719V611H844V959ZM302 860H719V776H302Z","_16793":"M122 791V86H246V318H468V86H592V791ZM246 677H468V435H246Z","_16869":"M116 523V52H240V184H483V52H608V523ZM240 419H483V285H240Z","_21719":"M770 546V17H900V546Z","_16914":"M70 798V83H172V327H249V83H350V798ZM172 686H249V438H172ZM396 798V83H496V327H574V83H677V798ZM496 686H574V438H496Z","_18411":"M743 971V17H862V410H989V534H862V971Z","_16972":"M78 579V65H180V222H259V65H358V579ZM180 476H259V320H180ZM403 579V65H503V222H582V65H683V579ZM503 476H582V320H503Z","_18498":"M748 626V17H865V277H984V392H865V626Z","_21788":"M181 771V667H865V974H739V771Z","_16946":"M74 561V58H176V211H256V58H355V561ZM176 459H256V308H176ZM401 561V58H501V211H581V58H683V561ZM501 459H581V308H501Z","_18432":"M748 596V17H865V255H982V370H865V596Z","_22244":"M200 959V638H872V743H326V854H888V959Z","_16959":"M73 508V50H174V184H257V50H357V508ZM174 408H257V278H174ZM403 508V50H503V184H586V50H687V508ZM503 408H586V278H503Z","_18443":"M751 538V17H868V229H982V343H868V538Z","_22319":"M188 959V723H743V668H183V572H870V805H314V863H894V959Z","_16989":"M75 548V60H176V206H257V60H356V548ZM176 447H257V302H176ZM402 548V60H501V206H582V60H684V548ZM501 447H582V302H501Z","_18476":"M748 561V17H865V248H980V363H865V561Z","_23011":"M196 958V596H321V675H740V596H865V958ZM321 857H740V767H321Z","_16915":"M85 798V84H188V327H266V84H367V798ZM188 686H266V438H188ZM414 798V84H515V327H594V84H697V798ZM515 686H594V438H515Z","_19122":"M642 493V371H786V17H909V971H786V493Z","_16930":"M94 613V70H195V239H273V70H373V613ZM195 509H273V339H195ZM418 613V70H517V239H596V70H697V613ZM517 509H596V339H517Z","_19137":"M651 397V283H781V17H910V729H781V397Z","_22014":"M225 947V676H352V838H933V947Z","_16947":"M94 567V59H195V213H275V59H374V567ZM195 464H275V311H195ZM420 567V59H519V213H599V59H701V567ZM519 464H599V311H519Z","_19154":"M653 371V257H781V17H910V596H781V371Z","_22937":"M215 959V637H910V959ZM342 856H784V739H342Z","_16918":"M73 794V88H166V328H223V88H314V794ZM166 686H223V436H166ZM355 794V88H446V328H503V88H596V794ZM446 686H503V436H446Z","_19350":"M811 971V17H924V971ZM538 499V377H653V43H757V929H653V499Z","_19577":"M636 672V558H787V354H636V240H787V17H909V971H787V672Z","_16961":"M94 510V50H195V184H275V50H375V510ZM195 410H275V279H195ZM420 510V50H519V184H600V50H701V510ZM519 410H600V279H519Z","_19626":"M647 439V333H784V235H647V129H784V17H913V538H784V439Z","_22320":"M207 958V723H787V668H203V572H913V805H334V863H932V958Z","_16996":"M97 590V59H198V224H274V59H373V590ZM198 487H274V322H198ZM418 590V59H516V224H593V59H693V590ZM516 487H593V322H516Z","_19739":"M646 498V392H780V268H646V161H780V17H910V621H780V498Z","_23260":"M152 891Q219 852 271 792Q323 731 323 674V637H450V665Q450 715 486 766Q523 817 563 844Q606 814 642 765Q677 716 677 665V637H803V673Q803 731 854 792Q906 854 974 891L901 970Q853 944 810 900Q766 857 743 816Q719 856 664 903Q610 950 563 969Q517 951 464 905Q412 859 386 817Q361 857 320 900Q279 942 231 970Z","_16919":"M139 616V76H254V245H370V76H482V616ZM254 509H370V346H254ZM537 616V76H649V245H766V76H881V616ZM649 509H766V346H649Z","_16951":"M148 439V35H260V146H373V35H483V439ZM260 340H373V237H260ZM535 439V35H645V146H759V35H871V439ZM645 340H759V237H645Z","_20063":"M45 612V512H444V410H573V512H971V612Z","_21857":"M147 775V672H493V971H366V775ZM527 775V672H843V971H717V775Z","_17030":"M148 427V34H260V140H374V34H483V427ZM260 329H374V231H260ZM535 427V34H645V140H759V34H871V427ZM645 329H759V231H645Z","_20144":"M45 604V504H445V406H574V504H971V604Z","_16922":"M142 532V47H256V192H371V47H483V532ZM256 428H371V290H256ZM536 532V47H648V192H765V47H878V532ZM648 428H765V290H648Z","_20760":"M44 718V611H971V718H574V972H445V718Z","_17000":"M146 468V43H259V163H373V43H483V468ZM259 368H373V256H259ZM535 468V43H646V163H760V43H873V468ZM646 368H760V256H646Z","_20773":"M45 637V532H971V637H592V775H465V637Z","_16921":"M142 635V88H257V260H371V88H484V635ZM257 527H371V362H257ZM538 635V88H651V260H766V88H880V635ZM651 527H766V362H651Z","_16935":"M148 483V44H260V170H373V44H484V483ZM260 383H373V264H260ZM536 483V44H646V170H760V44H872V483ZM646 383H760V264H646Z","_21452":"M45 659V552H971V659Z","_16999":"M146 387V31H258V121H374V31H484V387ZM258 291H374V209H258ZM536 387V31H646V121H763V31H875V387ZM646 291H763V209H646Z","_21454":"M45 534V439H971V534Z","_16952":"M148 435V35H260V144H374V35H484V435ZM260 337H374V235H260ZM535 435V35H645V144H760V35H872V435ZM645 337H760V235H645Z","_21453":"M45 602V496H971V602Z","_16916":"M93 798V84H196V327H276V84H377V798ZM196 686H276V438H196ZM424 798V84H525V327H606V84H709V798ZM525 686H606V438H525Z","_21659":"M785 971V17H907V971Z","_17044":"M13 760Q61 721 104 670Q146 618 185 550Q224 481 247 394Q270 306 270 212V70H398V209Q398 299 422 386Q446 472 486 538Q525 605 563 652Q601 700 640 735L546 814Q493 766 428 672Q362 577 337 498Q314 583 248 680Q183 777 114 839Z","_17060":"M15 512Q64 484 108 450Q151 415 192 368Q234 321 258 261Q283 201 283 137V51H409V135Q409 197 435 256Q461 315 503 360Q545 405 584 436Q623 467 664 490L586 575Q528 544 455 476Q382 408 348 344Q313 414 240 484Q168 555 96 597Z","_18522":"M724 697V17H853V307H980V423H853V697Z","_17098":"M13 391Q61 369 104 341Q148 313 189 276Q230 239 254 192Q279 144 279 93V33H405V92Q405 141 431 188Q457 234 499 269Q541 304 580 328Q619 352 658 370L587 456Q529 432 455 378Q381 323 344 268Q306 329 232 386Q159 444 87 477Z","_18524":"M730 474V17H858V194H975V310H858V474Z","_22484":"M186 958V686H395V611H183V506H515V780H306V853H329Q447 853 534 845V946Q413 958 232 958ZM567 958V509H859V958ZM674 856H752V610H674Z","_22484a":"M186 958V686H395V611H183V506H515V780H306V853H329Q447 853 534 845V946Q413 958 232 958Z","_22484z":"M567 958V509H859V958ZM674 856H752V610H674Z","_17082":"M17 449Q65 424 108 393Q151 362 192 320Q232 279 256 226Q280 172 280 115V42H407V113Q407 158 425 202Q443 245 470 278Q496 311 532 342Q567 372 597 392Q627 411 657 427L582 513Q526 486 453 424Q380 363 345 305Q309 370 238 434Q166 497 95 534Z","_18523":"M726 546V17H855V236H976V352H855V546Z","_17136":"M16 444Q64 420 107 389Q150 358 191 316Q232 275 256 222Q280 169 280 112V41H406V111Q406 166 432 218Q458 269 500 309Q542 349 580 376Q618 402 657 423L582 509Q526 482 454 422Q381 361 345 302Q309 367 237 430Q165 493 94 530Z","_18527":"M726 521V17H855V231H980V347H855V521Z","_17129":"M13 466Q126 407 204 318Q283 230 283 125V42H409V123Q409 174 433 224Q457 275 496 314Q535 353 575 382Q615 412 655 432L580 518Q520 488 450 429Q381 370 350 313Q317 379 242 446Q166 513 92 553Z","_18526":"M726 579V17H855V253H980V370H855V579Z","_17048":"M26 761Q113 677 174 538Q234 400 234 225V77H362V223Q362 308 382 392Q402 476 434 542Q467 607 496 653Q525 699 554 732L457 804Q417 759 368 672Q320 585 302 521Q282 596 232 686Q182 775 129 834Z","_18591":"M559 929V43H679V398H783V17H907V971H783V521H679V929Z","_17117":"M29 513Q117 453 181 359Q245 265 245 146V55H371V144Q371 203 392 260Q414 317 449 362Q484 407 514 436Q543 466 572 488L490 567Q447 536 391 474Q335 412 310 360Q281 422 226 487Q171 552 115 592Z","_18679":"M570 596V27H683V270H779V17H901V608H779V385H683V596Z","_17140":"M27 479Q116 422 180 334Q245 245 245 134V51H371V133Q371 188 393 242Q415 296 450 338Q485 380 514 406Q544 433 574 455L494 535Q451 507 394 448Q337 388 310 337Q280 398 224 460Q168 521 111 559Z","_18657":"M574 543V27H687V239H779V17H901V547H779V353H687V543Z","_17133":"M26 501Q120 437 184 344Q249 250 249 147V51H375V144Q375 236 438 323Q502 410 572 458L491 539Q447 509 394 452Q341 394 317 344Q292 404 230 473Q169 542 111 584Z","_18646":"M570 569V27H683V255H779V17H901V609H779V369H683V569Z","_23309":"M197 785Q197 697 296 648Q395 600 556 600Q718 600 818 648Q917 697 917 785Q917 872 816 920Q716 969 556 969Q395 969 296 920Q197 872 197 785ZM337 785Q337 824 394 845Q451 866 556 866Q656 866 717 844Q778 823 778 785Q778 745 718 724Q659 704 556 704Q337 704 337 785Z","_17045":"M23 771Q74 732 117 684Q160 635 200 570Q239 504 262 418Q284 331 284 234V73H409V229Q409 397 482 535Q554 673 650 747L556 825Q501 783 437 692Q373 602 348 526Q324 607 257 700Q190 793 123 849Z","_19123":"M537 473V350H756V17H886V971H756V473Z","_17061":"M31 534Q295 383 295 154V51H421V151Q421 213 444 272Q468 332 506 378Q545 423 584 456Q624 490 666 514L588 597Q531 567 462 501Q392 435 360 373Q328 441 256 510Q183 579 112 618Z","_19138":"M576 344V229H770V17H900V708H770V344Z","_17099":"M33 413Q295 291 295 110V32H421V107Q421 157 445 204Q469 252 508 288Q547 325 585 350Q623 376 663 395L592 481Q535 456 464 402Q393 347 359 293Q324 353 252 410Q179 468 107 500Z","_19172":"M577 285V172H774V17H903V490H774V285Z","_22331":"M221 958V690H777V622H216V516H904V782H347V853H923V958Z","_17137":"M31 459Q295 327 295 127V40H421V125Q421 180 444 232Q468 283 507 323Q546 363 585 392Q624 420 665 441L592 526Q535 499 464 440Q392 381 359 324Q325 387 252 449Q179 511 107 545Z","_19225":"M576 313V199H770V17H900V529H770V313Z","_17130":"M32 488Q81 463 124 432Q167 400 208 358Q248 315 272 259Q295 203 295 141V42H422V140Q422 196 445 248Q468 299 507 338Q546 378 584 405Q621 432 663 455L589 539Q533 515 464 458Q395 402 361 345Q327 412 254 478Q181 543 109 575Z","_19208":"M575 318V203H770V17H900V590H770V318Z","_23345":"M206 777Q206 686 305 634Q404 583 563 583Q723 583 822 634Q921 685 921 777Q921 868 822 918Q722 969 563 969Q403 969 304 918Q206 868 206 777ZM344 777Q344 819 401 841Q458 863 563 863Q663 863 723 840Q783 818 783 777Q783 734 724 712Q665 689 563 689Q458 689 401 712Q344 734 344 777Z","_17049":"M25 768Q234 559 234 251V77H360V245Q360 396 418 532Q477 669 547 740L450 811Q411 771 365 691Q319 611 299 545Q279 614 230 698Q180 783 128 839Z","_19351":"M784 971V17H907V971ZM449 469V347H581V43H698V929H581V469Z","_17065":"M28 539Q244 383 244 171V57H370V167Q370 243 404 318Q439 393 480 438Q520 484 563 517L482 596Q440 567 387 506Q334 444 309 390Q282 450 226 514Q170 579 114 619Z","_19369":"M779 708V17H901V708ZM460 336V223H590V27H704V690H590V336Z","_21989":"M232 946V641H359V834H923V946Z","_17141":"M27 478Q243 337 243 149V49H369V145Q369 243 430 326Q491 408 563 457L485 538Q443 511 388 455Q334 399 308 348Q279 405 222 464Q164 524 107 560Z","_19459":"M779 549V17H901V549ZM462 306V194H591V27H704V545H591V306Z","_17081":"M28 550Q69 521 104 486Q140 452 174 406Q207 359 226 299Q246 239 246 174V50H372V173Q372 249 406 320Q440 391 480 432Q519 474 565 508L483 587Q443 563 391 507Q339 451 312 398Q286 459 227 528Q168 598 113 633Z","_19423":"M779 679V17H901V679ZM463 328V216H590V27H704V601H590V328Z","_23137":"M166 870Q217 857 270 836Q323 815 376 786Q429 757 462 718Q496 680 496 640V611H623V639Q623 680 658 719Q692 758 746 788Q799 817 852 838Q905 858 954 870L893 968Q800 944 703 890Q606 837 560 776Q512 838 418 891Q324 944 227 969Z","_17046":"M23 774Q274 569 274 236V72H400V231Q400 398 470 536Q540 675 631 749L537 826Q485 785 424 696Q362 606 338 531Q314 610 251 702Q188 794 124 851Z","_19578":"M565 635V521H758V358H563V244H758V17H889V971H758V635Z","_17062":"M32 544Q290 391 290 158V50H416V155Q416 274 490 370Q563 467 655 523L576 606Q521 575 453 508Q385 441 355 380Q324 447 254 517Q184 587 115 627Z","_19593":"M585 495V389H770V263H578V157H770V17H900V711H770V495Z","_17138":"M33 465Q290 330 290 131V42H416V128Q416 183 439 235Q462 287 500 327Q538 367 576 396Q614 425 653 446L579 530Q524 503 455 444Q386 385 354 328Q321 391 250 454Q180 516 110 550Z","_19680":"M584 428V322H770V222H582V117H770V17H900V535H770V428Z","_17050":"M89 479Q150 455 210 418Q271 380 325 332Q379 284 413 223Q447 162 447 102V59H575V102Q575 161 609 222Q643 282 698 330Q753 378 812 416Q872 453 932 477L861 571Q766 532 663 452Q560 373 511 288Q464 373 362 452Q260 531 159 573Z","_20033":"M44 872V759H443V526H576V759H971V872Z","_17120":"M93 294Q178 270 254 235Q331 200 389 148Q447 95 447 41V19H574V41Q574 94 634 147Q694 200 770 235Q845 270 927 293L868 387Q775 363 670 308Q566 253 511 187Q458 254 356 308Q255 361 152 389Z","_20109":"M45 579V473H445V328H573V473H971V579Z","_21802":"M160 770V667H837V974H710V770Z","_17066":"M95 328Q179 303 256 264Q332 226 390 168Q447 111 447 52V25H574V52Q574 110 634 168Q693 226 768 264Q844 302 926 327L864 421Q771 393 668 334Q564 276 511 207Q459 277 358 335Q258 393 156 423Z","_20049":"M45 618V510H445V359H573V510H971V618Z","_22031":"M186 949V673H313V840H866V949Z","_17169":"M91 271Q154 255 214 232Q273 208 327 178Q381 149 414 112Q447 74 447 36V18H573V36Q573 73 607 110Q641 148 696 178Q750 208 809 231Q868 254 928 270L872 365Q779 343 672 292Q566 240 510 176Q456 240 354 290Q252 339 147 366Z","_20145":"M45 549V442H445V310H574V442H971V549Z","_23025":"M177 959V595H302V675H719V595H844V959ZM302 858H719V768H302Z","_17051":"M72 459Q136 436 200 400Q263 364 320 318Q376 271 412 212Q447 153 447 94V56H574V94Q574 141 598 189Q622 237 660 276Q699 316 749 352Q799 388 848 414Q898 440 948 459L880 554Q781 517 672 438Q562 360 510 274Q459 360 352 438Q245 516 140 555Z","_20602":"M44 877V763H289V554H416V763H604V554H730V763H971V877Z","_17170":"M90 274Q176 251 253 218Q330 186 388 136Q447 87 447 37V19H573V37Q573 87 634 136Q694 186 770 218Q847 251 930 273L873 368Q780 346 674 294Q567 242 510 178Q456 242 354 292Q252 342 146 369Z","_20714":"M45 553V447H292V337H414V447H605V337H727V447H971V553Z","_17053":"M89 382Q154 361 214 332Q273 303 328 265Q383 227 416 177Q448 127 448 74V28H575V74Q575 126 608 176Q642 225 696 264Q751 303 810 332Q870 362 933 382L869 475Q767 444 664 380Q561 316 512 247Q467 317 361 383Q255 449 152 477Z","_20761":"M44 667V556H971V667H574V972H445V667Z","_17069":"M95 309Q157 292 216 268Q274 245 328 214Q382 182 415 140Q448 99 448 56V26H575V57Q575 112 634 165Q694 218 770 252Q845 286 927 308L868 402Q768 376 666 322Q563 269 512 208Q465 269 360 324Q256 380 153 403Z","_20774":"M45 562V454H971V562H591V758H464V562Z","_22033":"M176 949V662H303V838H865V949Z","_17091":"M92 277Q178 256 254 226Q329 195 389 146Q449 96 449 43V18H575V43Q575 81 609 119Q643 157 698 187Q753 217 812 240Q871 262 930 277L873 371Q771 347 668 296Q564 245 512 186Q463 245 358 298Q252 350 148 372Z","_20784":"M45 517V409H971V517H572V671H446V517Z","_22952":"M177 959V629H844V959ZM304 855H717V733H304Z","_17172":"M94 273Q155 258 214 236Q272 215 326 186Q381 157 414 120Q448 82 448 42V18H575V42Q575 80 609 118Q643 155 698 184Q752 214 811 236Q870 259 928 273L870 367Q769 343 666 292Q564 242 512 184Q463 242 358 294Q252 347 149 368Z","_20814":"M45 509V403H971V509H572V630H446V509Z","_23027":"M177 959V591H302V672H719V591H844V959ZM302 857H719V766H302Z","_17059":"M87 380Q135 359 178 334Q220 308 260 273Q301 238 325 194Q349 149 349 101V45H475V100Q475 146 501 190Q527 233 569 266Q611 299 648 321Q685 343 724 360L654 446Q597 424 524 372Q451 321 414 269Q375 327 304 380Q232 434 160 466Z","_21234":"M776 971V17H907V971ZM67 637V529H173Q552 529 750 505V611Q641 623 470 630V952H340V634Q241 637 172 637Z","_17178":"M95 252Q355 168 355 55V24H480V54Q480 87 506 118Q532 148 574 170Q615 193 652 208Q690 223 727 233L664 322Q607 307 533 268Q459 230 419 187Q376 237 304 278Q233 318 160 340Z","_21230":"M775 583V17H904V583ZM72 470V370H178Q555 370 749 347V445Q636 457 458 464V596H334V468Q212 470 177 470Z","_17052":"M92 501Q152 477 212 440Q272 402 326 354Q379 305 412 244Q446 183 446 122V76H573V121Q573 181 607 242Q641 302 695 350Q749 399 808 437Q867 475 925 499L854 591Q761 552 660 472Q558 393 510 308Q463 394 363 474Q263 553 164 594Z","_17068":"M93 330Q178 304 254 266Q330 227 388 170Q446 112 446 53V26H573V53Q573 97 606 142Q640 186 694 222Q748 257 806 284Q865 311 924 329L863 423Q770 395 666 336Q562 277 509 207Q457 277 356 336Q256 394 154 425Z","_21426":"M45 595V488H971V595Z","_22032":"M185 947V649H312V836H862V947Z","_17106":"M95 233Q181 213 256 185Q332 157 390 114Q448 72 448 28V14H575V28Q575 71 634 114Q694 157 770 185Q845 213 927 232L873 326Q779 307 674 262Q569 218 512 159Q457 218 356 262Q255 305 149 328Z","_21440":"M45 466V363H971V466Z","_22334":"M173 960V700H721V635H169V531H848V789H300V856H868V960Z","_17090":"M93 285Q155 268 214 244Q274 220 328 188Q381 157 414 118Q447 79 447 39V18H574V39Q574 78 608 118Q642 157 696 188Q751 219 810 243Q868 267 927 284L869 378Q776 354 670 301Q565 248 510 183Q456 248 355 300Q254 353 151 380Z","_21433":"M45 531V424H971V531Z","_22951":"M177 959V618H844V959ZM304 854H717V723H304Z","_17171":"M95 278Q155 262 212 240Q270 217 325 187Q380 157 414 118Q447 80 447 40V19H574V41Q574 91 635 142Q696 192 771 224Q846 256 925 277L867 371Q769 346 666 294Q562 243 511 185Q462 244 358 296Q253 349 151 373Z","_21492":"M45 527V420H971V527Z","_23026":"M177 959V579H302V664H719V579H844V959ZM302 855H719V759H302Z","_17047":"M29 757Q79 718 123 667Q167 616 208 548Q249 480 273 392Q297 305 297 211V72H425V208Q425 299 450 385Q475 471 516 537Q558 603 598 650Q637 697 679 732L585 813Q528 765 458 669Q389 573 363 491Q338 578 268 676Q199 775 128 837Z","_17063":"M38 514Q87 486 131 451Q175 416 216 369Q258 322 282 262Q307 201 307 136V50H434V134Q434 196 460 256Q486 315 528 360Q570 406 610 438Q649 469 689 492L611 577Q553 546 480 478Q406 409 372 344Q337 415 264 486Q192 556 120 598Z","_17101":"M40 387Q89 365 132 338Q175 311 216 274Q257 237 282 190Q306 143 306 93V34H433V92Q433 131 451 170Q469 208 496 237Q523 266 559 292Q595 319 626 336Q656 353 686 366L615 453Q557 429 482 375Q408 321 371 266Q332 327 260 384Q187 440 114 473Z","_17155":"M40 382Q89 360 132 334Q175 307 216 270Q257 234 282 188Q306 142 306 92V34H433V91Q433 139 459 184Q485 230 527 264Q569 298 608 322Q646 345 686 362L616 449Q559 426 484 372Q408 317 371 263Q332 324 258 380Q185 437 113 469Z","_21730":"M774 464V17H903V464Z","_22889":"M217 958V681H423V610H213V502H547V774H335V850H345Q475 850 568 839V940Q416 958 244 958ZM637 583V493H878V583ZM562 708V620H952V708ZM580 857Q580 794 631 764Q682 733 758 733Q831 733 883 764Q935 794 935 857Q935 919 885 950Q835 981 758 981Q681 981 630 950Q580 919 580 857ZM692 857Q692 876 710 888Q728 899 758 899Q787 899 804 888Q822 877 822 857Q822 837 804 826Q787 815 758 815Q728 815 710 826Q692 837 692 857Z","_22889a":"M217 958V681H423V610H213V502H547V774H335V850H345Q475 850 568 839V940Q416 958 244 958Z","_22889z":"M637 583V493H878V583ZM562 708V620H952V708ZM580 857Q580 794 631 764Q682 733 758 733Q831 733 883 764Q935 794 935 857Q935 919 885 950Q835 981 758 981Q681 981 630 950Q580 919 580 857ZM692 857Q692 876 710 888Q728 899 758 899Q787 899 804 888Q822 877 822 857Q822 837 804 826Q787 815 758 815Q728 815 710 826Q692 837 692 857Z","_17139":"M37 442Q87 418 131 387Q175 356 217 315Q259 274 284 221Q308 168 308 111V41H434V110Q434 165 460 216Q487 268 530 308Q573 347 612 374Q652 401 693 421L619 507Q560 480 485 420Q410 359 373 299Q335 364 261 428Q187 491 113 528Z","_21723":"M774 505V17H903V505Z","_23822":"M381 577V487H754V577ZM196 704V618H938V704ZM260 857Q260 795 345 764Q430 734 567 734Q703 734 789 765Q875 796 875 857Q875 919 790 950Q704 980 567 980Q430 980 345 950Q260 919 260 857ZM400 857Q400 897 567 897Q734 897 734 857Q734 818 567 818Q400 818 400 857Z","_17185":"M46 765Q188 533 188 241V86H311V191Q311 313 336 447Q360 581 390 635Q421 579 445 452Q469 325 469 191V86H591V229Q591 362 630 512Q670 661 729 760L635 820Q602 775 570 692Q537 609 525 547Q509 621 468 702Q428 784 390 817Q350 778 309 699Q268 620 254 548Q244 610 212 692Q179 775 144 824Z","_17201":"M27 540Q173 365 173 162V64H296V130Q296 214 322 310Q349 406 379 445Q410 404 436 312Q461 220 461 129V64H584V154Q584 253 626 358Q668 462 726 535L642 601Q607 566 570 502Q534 437 519 388Q500 448 458 510Q417 572 379 598Q339 569 298 509Q258 449 239 388Q223 441 186 506Q149 570 114 606Z","_18418":"M734 716V17H863V317H981V432H863V716Z","_21998":"M219 945V652H346V834H891V945Z","_17235":"M22 427Q169 284 169 118V47H292V94Q292 160 320 238Q348 315 377 348Q408 315 434 240Q460 166 460 94V47H582V112Q582 195 624 278Q667 361 727 422L649 491Q612 461 573 406Q534 352 518 308Q498 360 456 412Q415 465 377 488Q336 463 296 412Q256 362 235 308Q217 355 178 410Q139 465 103 496Z","_18440":"M740 496V17H868V206H982V321H868V496Z","_22304":"M198 959V698H744V633H194V529H870V787H325V855H895V959Z","_17189":"M43 768Q155 544 155 250V92H274V193Q274 311 290 442Q307 574 330 625Q354 571 370 451Q386 331 386 193V92H506V237Q506 360 534 508Q562 656 611 760L520 814Q495 773 473 702Q451 632 441 575Q428 639 396 710Q363 780 330 812Q296 776 264 708Q232 641 220 576Q212 634 188 704Q165 774 138 822Z","_18592":"M615 929V43H723V397H805V17H922V971H805V519H723V929Z","_17252":"M43 536Q153 364 153 165V66H272V128Q272 205 289 296Q306 387 329 425Q352 386 368 302Q385 218 385 128V66H505V156Q505 245 534 348Q563 450 608 527L525 586Q500 555 476 500Q451 444 439 399Q424 451 394 504Q363 557 329 583Q295 555 264 504Q232 452 218 399Q207 447 182 502Q157 558 129 594Z","_18680":"M607 612V27H718V271H792V17H911V624H792V385H718V612Z","_21775":"M197 765V659H911V974H785V765Z","_17285":"M39 525Q149 355 149 158V62H269V122Q269 199 286 289Q303 379 326 416Q349 378 366 294Q383 211 383 122V62H503V150Q503 237 533 339Q563 441 608 517L524 575Q472 511 438 390Q423 441 392 494Q360 547 326 573Q292 546 261 495Q230 444 215 390Q203 438 178 494Q153 549 125 584Z","_18647":"M607 588V27H718V265H792V17H911V625H792V380H718V588Z","_23320":"M194 793Q194 708 296 662Q398 615 561 615Q724 615 826 662Q929 708 929 793Q929 877 826 924Q723 970 561 970Q397 970 296 924Q194 878 194 793ZM335 793Q335 868 561 868Q665 868 726 849Q788 830 788 793Q788 717 561 717Q335 717 335 793Z","_17186":"M46 769Q185 534 185 242V85H307V190Q307 312 331 448Q355 583 384 637Q414 581 437 453Q460 325 460 190V85H582V230Q582 364 620 514Q658 665 716 764L622 823Q590 778 558 696Q527 613 516 551Q500 625 460 706Q421 787 384 820Q345 781 304 702Q264 623 251 552Q241 614 210 696Q178 779 144 828Z","_19124":"M640 472V350H774V17H905V971H774V472Z","_17267":"M45 488Q182 326 182 141V54H304V111Q304 185 328 272Q353 359 381 395Q410 358 434 276Q457 194 457 111V54H578V133Q578 222 617 318Q656 413 711 482L630 547Q596 515 562 456Q527 398 513 353Q495 407 456 463Q418 519 381 544Q342 516 304 462Q266 409 248 353Q233 401 198 460Q163 518 129 553Z","_19226":"M644 324V209H781V17H910V549H781V324Z","_17282":"M46 510Q182 340 182 147V55H304V116Q304 194 328 284Q352 375 380 413Q409 374 432 288Q455 203 455 116V55H577V140Q577 232 616 332Q654 431 709 504L626 568Q593 535 560 476Q526 416 512 369Q494 425 456 482Q417 540 380 565Q342 538 304 482Q266 427 248 369Q234 418 200 478Q165 539 132 574Z","_19209":"M643 339V224H781V17H910V607H781V339Z","_17190":"M43 770Q151 551 151 252V92H270V193Q270 310 286 442Q301 574 323 625Q346 571 361 452Q376 333 376 193V92H495V238Q495 361 522 510Q548 658 596 762L506 816Q459 739 431 579Q418 643 386 712Q355 781 323 813Q289 778 258 711Q227 644 216 580Q207 639 186 708Q165 776 139 823Z","_19352":"M803 971V17H922V971ZM534 461V337H627V43H738V929H627V461Z","_17206":"M42 568Q149 389 149 177V70H269V137Q269 220 285 316Q301 413 323 452Q345 411 361 322Q377 233 377 137V70H496V168Q496 260 524 369Q553 478 597 559L512 617Q464 554 431 425Q417 477 386 532Q356 587 323 614Q289 585 258 532Q228 479 215 425Q205 474 181 531Q157 588 130 625Z","_19370":"M796 721V17H911V721ZM534 356V243H629V27H737V703H629V356Z","_22000":"M225 947V657H352V836H932V947Z","_17187":"M45 776Q179 539 179 245V86H300V191Q300 313 322 450Q345 587 372 640Q401 584 422 456Q444 329 444 191V86H565V232Q565 364 601 516Q637 668 693 770L599 828Q569 784 540 704Q512 623 500 561Q485 633 446 712Q408 792 372 825Q334 787 296 710Q257 632 244 562Q235 623 206 703Q176 783 143 833Z","_19579":"M628 635V520H774V352H628V238H774V17H905V971H774V635Z","_17203":"M48 563Q178 379 178 169V64H299V133Q299 218 322 318Q344 417 370 457Q397 415 418 322Q440 228 440 132V64H562V160Q562 258 598 368Q633 479 686 557L601 619Q570 585 540 522Q509 459 496 410Q479 468 442 528Q406 589 370 616Q332 586 296 528Q259 469 243 410Q230 461 199 524Q168 587 136 625Z","_19594":"M635 473V368H781V257H633V151H781V17H910V722H781V473Z","_17191":"M84 515Q272 361 272 165V66H398V149Q398 235 434 317Q471 399 512 439Q554 397 589 316Q624 234 624 149V66H749V159Q749 268 804 359Q858 450 937 514L857 588Q805 549 754 486Q703 424 685 371Q663 435 610 496Q557 558 512 584Q462 553 412 494Q361 435 337 371Q315 425 266 486Q217 548 168 588Z","_20034":"M44 874V762H443V583H576V762H971V874Z","_17257":"M91 348Q275 231 275 89V28H401V78Q401 141 436 202Q472 263 511 293Q551 263 586 202Q620 141 620 78V28H744V85Q744 229 928 346L858 423Q806 394 754 345Q701 296 682 254Q656 306 606 354Q555 401 511 420Q462 395 415 352Q368 308 340 254Q315 300 265 346Q215 393 166 424Z","_20110":"M45 592V486H445V395H574V486H971V592Z","_17194":"M83 419Q272 286 272 116V37H398V103Q398 178 434 248Q471 318 512 354Q554 317 590 246Q625 176 625 102V37H750V111Q750 206 805 284Q860 362 939 418L864 493Q811 459 758 404Q705 348 687 300Q662 358 610 412Q558 467 512 490Q462 462 413 411Q364 360 337 300Q313 351 262 405Q212 459 162 494Z","_20762":"M44 678V567H971V678H574V972H445V678Z","_17193":"M90 528Q274 372 274 176V76H401V159Q401 245 436 328Q472 410 512 450Q553 408 588 326Q622 245 622 159V76H747V170Q747 278 800 370Q853 462 930 526L850 599Q799 560 750 498Q700 437 683 384Q661 447 609 508Q557 570 512 596Q463 565 414 506Q364 448 340 384Q319 438 270 499Q222 560 174 600Z","_17208":"M92 380Q275 256 275 104V35H401V92Q401 159 436 224Q472 288 511 320Q552 287 586 222Q620 158 620 91V35H745V100Q745 253 928 378L856 454Q804 424 752 372Q701 321 682 277Q657 330 606 380Q555 430 511 451Q462 426 415 380Q368 333 340 277Q316 324 266 373Q217 422 168 455Z","_17278":"M92 279Q276 183 276 66V25H402V58Q402 110 438 160Q473 211 511 235Q551 211 586 160Q620 110 620 58V25H744V64Q744 179 928 277L863 355Q810 331 756 289Q702 247 682 210Q655 256 606 296Q556 335 511 352Q398 304 340 210Q313 252 262 292Q210 331 161 356Z","_17228":"M92 330Q276 220 276 83V27H402V73Q402 133 438 191Q473 249 512 277Q552 249 586 191Q621 133 621 73V27H745V80Q745 216 929 328L860 405Q808 378 755 331Q702 284 683 243Q658 293 607 338Q556 383 512 402Q463 379 416 338Q369 296 340 243Q314 287 264 332Q214 377 165 406Z","_21434":"M45 551V444H971V551Z","_22960":"M177 958V629H844V958ZM304 855H717V732H304Z","_17303":"M93 324Q276 217 276 82V29H402V73Q402 132 438 188Q473 245 512 273Q552 246 586 189Q621 132 621 73V29H745V79Q745 213 928 322L860 399Q807 373 754 327Q701 281 682 240Q657 289 606 333Q556 377 512 396Q399 344 341 240Q315 284 264 328Q214 373 165 401Z","_17188":"M49 761Q200 525 200 239V86H323V191Q323 313 350 448Q377 582 408 635Q440 579 466 451Q492 323 492 191V86H615V227Q615 364 658 512Q700 661 761 757L666 818Q631 772 596 686Q562 601 549 538Q533 615 490 698Q447 782 408 815Q367 776 324 694Q280 613 266 539Q255 602 220 688Q184 773 148 822Z","_17251":"M48 513Q197 346 197 152V61H321V122Q321 202 348 294Q376 385 406 423Q437 385 464 297Q490 209 490 122V61H613V144Q613 239 656 339Q699 439 758 509L677 575Q640 541 602 479Q563 417 548 369Q529 427 487 486Q445 546 406 572Q365 543 324 486Q283 428 263 369Q246 419 208 482Q170 545 134 580Z","_21703":"M778 610V17H908V610Z","_17238":"M43 430Q193 284 193 118V46H316V94Q316 161 344 239Q372 317 402 350Q434 317 460 242Q487 166 487 94V46H610V112Q610 196 653 280Q696 364 756 425L678 493Q640 463 600 408Q561 353 545 309Q524 362 482 415Q440 468 402 491Q361 465 320 414Q279 364 258 309Q239 356 200 412Q160 467 124 498Z","_21673":"M784 499V17H913V499Z","_17269":"M46 477Q196 319 196 137V55H319V110Q319 184 347 270Q375 356 405 392Q437 355 464 273Q490 191 490 110V55H612V130Q612 221 656 314Q699 407 759 473L679 540Q642 508 602 448Q563 389 548 343Q528 399 486 456Q444 514 405 538Q364 511 324 456Q283 401 262 343Q245 393 206 452Q167 512 130 545Z","_21691":"M780 546V17H910V546Z","_17316":"M85 439Q85 272 149 169Q213 66 328 66Q443 66 508 169Q572 272 572 439Q572 607 508 710Q443 813 328 813Q213 813 149 710Q85 607 85 439ZM214 439Q214 514 225 570Q236 626 262 662Q288 699 328 699Q387 699 415 626Q443 554 443 439Q443 323 416 252Q388 180 328 180Q287 180 261 217Q235 254 224 310Q214 365 214 439Z","_17376":"M75 291Q75 183 149 117Q223 51 338 51Q453 51 527 117Q601 183 601 291Q601 400 528 465Q454 530 338 530Q221 530 148 465Q75 400 75 291ZM204 291Q204 352 241 390Q278 429 338 429Q398 429 434 390Q471 352 471 291Q471 231 434 192Q398 153 338 153Q279 153 242 192Q204 232 204 291Z","_17331":"M70 305Q70 193 144 124Q218 56 335 56Q452 56 526 124Q601 193 601 305Q601 418 526 486Q452 555 335 555Q218 555 144 486Q70 418 70 305ZM200 305Q200 370 237 412Q274 453 335 453Q396 453 434 411Q471 369 471 305Q471 241 434 200Q396 158 335 158Q275 158 238 200Q200 242 200 305Z","_17350":"M74 277Q74 172 147 108Q220 45 335 45Q450 45 523 108Q596 172 596 277Q596 383 523 447Q450 511 335 511Q220 511 147 447Q74 383 74 277ZM203 277Q203 335 240 372Q276 410 335 410Q394 410 430 372Q467 335 467 277Q467 219 430 182Q394 145 335 145Q276 145 240 182Q203 220 203 277Z","_22068":"M203 945V584H331V835H345Q429 835 516 821V924Q408 945 252 945ZM465 895Q518 865 568 811Q619 757 624 704H500V594H894V704H771Q775 751 823 807Q871 863 929 895L858 972Q811 943 767 902Q723 861 698 816Q647 908 541 974Z","_22068a":"M203 945V584H331V835H345Q429 835 516 821V924Q408 945 252 945Z","_22068z":"M465 895Q518 865 568 811Q619 757 624 704H500V594H894V704H771Q775 751 823 807Q871 863 929 895L858 972Q811 943 767 902Q723 861 698 816Q647 908 541 974Z","_17391":"M73 273Q73 169 146 106Q220 43 335 43Q449 43 523 106Q597 169 597 273Q597 378 524 441Q450 504 335 504Q219 504 146 441Q73 378 73 273ZM203 273Q203 330 240 366Q276 403 335 403Q394 403 430 366Q467 330 467 273Q467 216 430 180Q394 143 335 143Q276 143 240 180Q203 217 203 273Z","_23689":"M181 960V851H314V703H198V596H886V703H772V851H905V960ZM435 851H651V703H435Z","_17409":"M73 247Q73 150 147 92Q221 33 335 33Q449 33 524 92Q598 150 598 247Q598 345 524 403Q450 461 335 461Q220 461 146 403Q73 345 73 247ZM203 247Q203 299 240 330Q276 362 335 362Q394 362 431 330Q468 298 468 247Q468 197 430 164Q393 131 335 131Q277 131 240 164Q203 197 203 247Z","_17319":"M83 443Q83 279 136 178Q190 78 293 78Q395 78 448 178Q502 279 502 443Q502 609 449 708Q396 808 293 808Q189 808 136 708Q83 609 83 443ZM210 443Q210 695 293 695Q376 695 376 443Q376 191 293 191Q210 191 210 443Z","_17395":"M72 286Q72 183 136 119Q200 55 303 55Q406 55 470 119Q533 183 533 286Q533 391 470 454Q407 518 303 518Q199 518 136 454Q72 391 72 286ZM198 286Q198 343 226 380Q254 418 303 418Q352 418 380 381Q407 344 407 286Q407 229 380 192Q352 155 303 155Q254 155 226 192Q198 230 198 286Z","_18659":"M585 538V27H698V235H779V17H901V547H779V351H698V538Z","_18766":"M711 971V17H841V239H978V355H841V584H978V699H841V971Z","_18851":"M726 604V17H855V150H972V253H855V388H972V491H855V604Z","_18829":"M726 528V17H855V126H965V228H855V343H965V445H855V528Z","_17404":"M72 277Q72 171 145 106Q218 42 332 42Q446 42 519 107Q592 172 592 277Q592 384 520 448Q447 512 332 512Q217 512 144 448Q72 384 72 277ZM201 277Q201 336 237 374Q273 411 332 411Q391 411 427 374Q463 336 463 277Q463 219 427 181Q391 143 332 143Q274 143 238 181Q201 219 201 277Z","_18818":"M726 596V17H855V147H967V249H855V381H967V483H855V596Z","_23307":"M182 781Q182 692 278 642Q374 592 531 592Q690 592 786 642Q883 691 883 781Q883 870 786 920Q688 969 531 969Q374 969 278 920Q182 870 182 781ZM320 781Q320 821 376 842Q432 864 532 864Q628 864 686 842Q745 820 745 781Q745 740 688 718Q631 697 532 697Q432 697 376 718Q320 740 320 781Z","_17317":"M99 442Q99 274 164 170Q228 65 344 65Q459 65 524 170Q589 274 589 442Q589 612 524 716Q460 819 344 819Q228 819 164 715Q99 611 99 442ZM228 442Q228 558 256 631Q285 704 344 704Q404 704 432 631Q460 558 460 442Q460 367 450 310Q439 254 412 217Q385 180 344 180Q283 180 256 253Q228 326 228 442Z","_19302":"M531 495V372H765V17H896V971H765V495Z","_17377":"M88 294Q88 185 161 119Q234 53 349 53Q464 53 537 120Q610 186 610 294Q610 404 537 470Q464 536 349 536Q233 536 160 470Q88 404 88 294ZM218 294Q218 356 254 395Q290 434 349 434Q408 434 444 394Q481 355 481 294Q481 233 444 194Q408 154 349 154Q291 154 254 194Q218 234 218 294Z","_19261":"M551 352V238H768V17H898V606H768V352Z","_17365":"M93 253Q93 154 166 94Q239 34 353 34Q467 34 540 94Q613 154 613 253Q613 353 540 413Q467 473 353 473Q238 473 166 414Q93 354 93 253ZM222 253Q222 306 258 340Q295 373 353 373Q411 373 448 340Q484 306 484 253Q484 200 448 166Q411 133 353 133Q296 133 259 167Q222 201 222 253Z","_19174":"M548 310V196H774V17H903V498H774V310Z","_17392":"M92 275Q92 171 164 108Q236 44 349 44Q461 44 533 108Q605 171 605 275Q605 380 534 443Q462 506 349 506Q235 506 164 443Q92 380 92 275ZM221 275Q221 332 256 368Q292 405 349 405Q407 405 442 368Q476 332 476 275Q476 218 441 181Q406 144 349 144Q292 144 256 182Q221 219 221 275Z","_19227":"M547 332V217H770V17H900V533H770V332Z","_23061":"M213 959V560H333V664H473V560H593V959ZM333 860H473V759H333ZM546 903Q604 865 654 786Q705 706 705 625V560H832V625Q832 700 879 781Q926 862 982 905L896 974Q815 908 770 801Q750 848 710 900Q670 952 635 978Z","_23061a":"M213 959V560H333V664H473V560H593V959ZM333 860H473V759H333Z","_23061z":"M546 903Q604 865 654 786Q705 706 705 625V560H832V625Q832 700 879 781Q926 862 982 905L896 974Q815 908 770 801Q750 848 710 900Q670 952 635 978Z","_17346":"M88 298Q88 186 162 118Q235 49 351 49Q466 49 540 118Q614 187 614 298Q614 411 540 479Q467 547 351 547Q234 547 161 479Q88 411 88 298ZM218 298Q218 363 254 404Q291 445 351 445Q411 445 448 404Q484 362 484 298Q484 234 448 192Q411 151 351 151Q291 151 254 193Q218 235 218 298Z","_19192":"M553 355V241H770V17H900V665H770V355Z","_23136":"M177 869Q216 858 257 842Q298 827 343 804Q388 780 423 754Q458 728 480 695Q503 662 503 628V597H630V627Q630 669 664 710Q698 751 751 782Q804 813 856 834Q908 856 957 869L895 968Q804 942 709 887Q614 832 568 769Q521 833 428 887Q335 941 239 968Z","_17397":"M89 290Q89 181 162 114Q236 47 351 47Q465 47 538 114Q612 181 612 290Q612 400 539 466Q466 533 351 533Q235 533 162 466Q89 400 89 290ZM219 290Q219 352 256 392Q292 431 351 431Q411 431 447 392Q483 352 483 290Q483 228 447 188Q411 148 351 148Q292 148 256 188Q219 229 219 290Z","_19287":"M551 347V233H770V17H900V583H770V347Z","_23234":"M158 886Q226 843 276 777Q327 711 327 649V606H453V639Q453 694 490 750Q526 805 564 834Q604 803 640 749Q675 695 675 639V606H801V648Q801 711 852 778Q902 846 969 887L893 966Q847 938 805 892Q763 845 741 802Q718 845 664 895Q611 945 564 965Q518 945 466 896Q415 848 390 804Q367 844 327 890Q287 935 239 966Z","_17320":"M83 442Q83 276 136 175Q188 74 290 74Q392 74 445 175Q498 276 498 442Q498 609 445 710Q392 810 290 810Q187 810 135 710Q83 610 83 442ZM210 442Q210 697 290 697Q371 697 371 442Q371 187 290 187Q266 187 249 207Q232 227 224 265Q216 303 213 344Q210 386 210 442Z","_19353":"M785 971V17H909V971ZM445 497V375H588V43H704V929H588V497Z","_19461":"M779 549V17H901V549ZM463 343V230H600V27H713V541H600V343Z","_19757":"M536 666V552H765V330H536V216H765V17H896V971H765V666Z","_17333":"M82 310Q82 197 156 127Q229 57 345 57Q461 57 534 127Q607 197 607 310Q607 424 534 493Q461 562 345 562Q228 562 155 493Q82 424 82 310ZM212 310Q212 376 248 418Q285 459 345 459Q406 459 442 418Q478 376 478 310Q478 245 442 202Q405 160 345 160Q285 160 248 203Q212 246 212 310Z","_19595":"M530 492V387H770V233H530V126H770V17H900V711H770V492Z","_17366":"M92 254Q92 155 164 94Q236 34 348 34Q460 34 532 94Q604 155 604 254Q604 355 532 415Q461 475 348 475Q235 475 164 415Q92 355 92 254ZM221 254Q221 308 256 342Q291 375 348 375Q405 375 440 342Q475 308 475 254Q475 201 440 167Q405 133 348 133Q292 133 256 168Q221 202 221 254Z","_19629":"M527 409V304H774V205H527V99H774V17H903V498H774V409Z","_17393":"M90 277Q90 172 162 108Q234 44 347 44Q460 44 532 108Q605 172 605 277Q605 383 533 447Q461 511 347 511Q233 511 162 447Q90 383 90 277ZM219 277Q219 336 254 374Q289 411 347 411Q405 411 440 373Q476 335 476 277Q476 219 440 182Q405 144 347 144Q290 144 254 182Q219 220 219 277Z","_19682":"M526 444V338H770V217H526V111H770V17H900V534H770V444Z","_17406":"M89 286Q89 179 160 114Q232 48 345 48Q458 48 530 114Q601 179 601 286Q601 394 530 460Q459 525 345 525Q231 525 160 460Q89 395 89 286ZM218 286Q218 347 252 386Q287 424 345 424Q403 424 438 385Q473 346 473 286Q473 227 438 188Q403 149 345 149Q288 149 253 188Q218 227 218 286Z","_19665":"M521 455V349H770V223H521V117H770V17H900V597H770V455Z","_17352":"M87 282Q87 174 160 108Q233 43 348 43Q463 43 536 108Q609 174 609 282Q609 391 536 456Q463 522 348 522Q232 522 160 456Q87 391 87 282ZM216 282Q216 342 252 381Q289 420 348 420Q407 420 444 382Q480 343 480 282Q480 222 444 183Q407 144 348 144Q290 144 253 184Q216 223 216 282Z","_19612":"M520 454V348H770V217H522V111H770V17H900V564H770V454Z","_23690":"M198 959V851H336V706H215V599H918V706H799V851H937V959ZM458 851H678V706H458Z","_19808":"M454 674V561H593V323H454V211H593V43H709V929H593V674ZM785 971V17H909V971Z","_19916":"M456 456V350H615V223H455V116H615V27H721V546H615V456ZM784 550V17H901V550Z","_17321":"M142 317Q142 201 248 134Q354 67 510 67Q610 67 692 96Q775 124 826 182Q878 239 878 317Q878 433 772 500Q665 568 510 568Q354 568 248 500Q142 433 142 317ZM283 317Q283 385 348 424Q413 464 510 464Q608 464 672 424Q737 384 737 317Q737 250 672 210Q607 171 510 171Q415 171 349 210Q283 250 283 317Z","_20035":"M44 873V760H444V546H576V760H971V873Z","_17369":"M144 174Q144 97 249 58Q354 20 510 20Q583 20 646 29Q710 38 762 56Q814 73 844 104Q875 134 875 174Q875 214 845 244Q815 275 762 292Q710 310 646 319Q583 328 510 328Q408 328 328 313Q249 298 196 262Q144 227 144 174ZM285 174Q285 233 510 233Q734 233 734 174Q734 114 510 114Q285 114 285 174Z","_20081":"M45 487V388H445V296H573V388H971V487Z","_22461":"M170 959V710H384V645H166V547H504V797H289V860H313Q441 860 523 853V948Q409 959 216 959ZM555 959V549H851V959ZM662 862H743V645H662Z","_22461a":"M170 959V710H384V645H166V547H504V797H289V860H313Q441 860 523 853V948Q409 959 216 959Z","_22461z":"M555 959V549H851V959ZM662 862H743V645H662Z","_17355":"M148 199Q148 141 200 100Q252 60 332 42Q411 24 510 24Q607 24 687 42Q767 60 820 101Q872 142 872 199Q872 256 820 297Q767 338 688 356Q608 374 510 374Q355 374 252 329Q148 284 148 199ZM289 199Q289 239 353 258Q417 277 510 277Q604 277 668 258Q731 239 731 199Q731 160 667 140Q603 121 510 121Q419 121 354 140Q289 159 289 199Z","_20066":"M45 562V455H445V330H573V455H971V562Z","_17423":"M148 196Q148 112 252 68Q356 25 510 25Q607 25 687 42Q767 60 820 100Q872 140 872 196Q872 253 820 293Q767 333 688 350Q608 368 510 368Q355 368 252 324Q148 280 148 196ZM288 196Q288 235 352 254Q417 272 510 272Q605 272 668 254Q731 235 731 196Q731 158 667 140Q603 121 510 121Q419 121 354 140Q288 158 288 196Z","_20147":"M45 557V450H445V325H573V450H971V557Z","_17433":"M148 215Q148 124 252 75Q357 26 510 26Q608 26 688 46Q768 66 820 110Q872 154 872 215Q872 276 820 320Q768 364 688 384Q608 404 510 404Q355 404 252 355Q148 306 148 215ZM289 215Q289 246 322 267Q355 288 403 297Q451 306 510 306Q604 306 668 283Q731 260 731 215Q731 185 699 164Q667 143 618 134Q570 124 510 124Q420 124 354 148Q289 171 289 215Z","_20096":"M45 611V503H445V366H573V503H971V611Z","_17325":"M108 305Q108 198 184 132Q259 67 376 67Q493 67 568 132Q644 198 644 305Q644 413 568 478Q493 543 376 543Q257 543 182 478Q108 413 108 305ZM238 305Q238 365 276 403Q315 441 376 441Q438 441 476 403Q514 365 514 305Q514 245 476 206Q438 168 376 168Q315 168 276 207Q238 246 238 305Z","_20292":"M60 817V708H148Q554 708 716 683V789Q498 817 147 817ZM310 750V473H440V750ZM737 971V17H867V419H1000V532H867V971Z","_17339":"M125 230Q125 142 201 90Q277 37 392 37Q507 37 583 90Q659 142 659 230Q659 319 584 371Q508 423 392 423Q275 423 200 371Q125 319 125 230ZM254 230Q254 273 294 300Q333 326 392 326Q452 326 490 300Q529 273 529 230Q529 187 490 160Q451 134 392 134Q334 134 294 161Q254 188 254 230Z","_20282":"M64 628V521H153Q288 521 454 510Q619 500 718 484V589Q623 606 455 617Q287 628 152 628ZM330 565V369H454V565ZM739 730V17H868V337H988V450H868V730Z","_21993":"M221 947V676H349V838H896V947Z","_17426":"M126 205Q126 126 202 80Q278 33 393 33Q507 33 583 80Q659 126 659 205Q659 285 584 330Q508 376 393 376Q276 376 201 330Q126 285 126 205ZM255 205Q255 241 294 262Q334 282 393 282Q452 282 491 262Q530 241 530 205Q530 170 490 148Q451 127 393 127Q336 127 296 149Q255 171 255 205Z","_20287":"M64 570V464H161Q321 464 477 452Q633 440 718 427V531Q474 570 160 570ZM328 513V328H452V513ZM739 578V17H868V269H988V382H868V578Z","_22991":"M212 958V610H337V684H744V610H869V958ZM337 859H744V775H337Z","_17326":"M123 306Q123 198 199 132Q275 66 393 66Q511 66 587 132Q663 198 663 306Q663 415 587 480Q511 546 393 546Q274 546 198 480Q123 415 123 306ZM253 306Q253 367 292 406Q331 444 393 444Q455 444 494 406Q532 367 532 306Q532 245 494 206Q455 168 393 168Q331 168 292 207Q253 246 253 306Z","_20571":"M69 816V707H169Q565 707 749 681V788Q665 799 495 808Q325 816 168 816ZM332 748V484H462V748ZM772 971V17H903V971Z","_17372":"M142 188Q142 112 220 68Q297 25 414 25Q531 25 609 68Q687 112 687 188Q687 265 609 308Q531 352 414 352Q296 352 219 308Q142 265 142 188ZM271 188Q271 221 312 240Q354 258 414 258Q476 258 517 240Q558 221 558 188Q558 156 516 137Q475 118 414 118Q355 118 313 137Q271 156 271 188Z","_20563":"M73 522V421H172Q328 421 498 410Q669 400 755 388V487Q663 499 494 510Q324 522 171 522ZM357 471V304H482V471ZM774 535V17H903V535Z","_17427":"M142 204Q142 125 220 78Q297 32 413 32Q529 32 607 78Q685 125 685 204Q685 284 608 330Q530 376 413 376Q295 376 218 330Q142 285 142 204ZM272 204Q272 240 312 260Q353 281 413 281Q474 281 514 260Q555 240 555 204Q555 169 514 148Q473 127 413 127Q354 127 313 148Q272 169 272 204Z","_20566":"M73 570V464H176Q310 464 493 452Q676 440 751 428V531Q670 544 488 557Q306 570 173 570ZM354 512V327H478V512ZM771 577V17H900V577Z","_17322":"M137 308Q137 232 189 176Q241 119 324 92Q408 64 510 64Q611 64 694 92Q778 119 830 176Q883 232 883 308Q883 384 830 441Q778 498 694 526Q611 553 510 553Q407 553 324 525Q240 497 188 440Q137 384 137 308ZM278 308Q278 374 345 412Q412 450 510 450Q609 450 676 412Q742 373 742 308Q742 243 676 206Q609 168 510 168Q413 168 346 206Q278 243 278 308Z","_20604":"M44 877V764H253V574H381V764H639V574H766V764H971V877Z","_17425":"M142 195Q142 112 248 69Q354 26 510 26Q609 26 690 43Q771 60 824 100Q878 139 878 195Q878 278 772 321Q665 364 510 364Q352 364 247 321Q142 278 142 195ZM284 195Q284 234 350 251Q415 268 510 268Q607 268 672 250Q736 233 736 195Q736 157 670 140Q605 122 510 122Q418 122 351 140Q284 158 284 195Z","_20716":"M45 565V458H266V355H388V458H633V355H756V458H971V565Z","_17357":"M143 197Q143 140 196 100Q249 59 330 42Q411 24 511 24Q610 24 691 42Q772 59 825 100Q878 140 878 197Q878 254 825 294Q772 335 691 352Q610 370 511 370Q353 370 248 326Q143 282 143 197ZM285 197Q285 237 350 256Q416 274 511 274Q607 274 672 256Q736 237 736 197Q736 158 671 139Q606 120 511 120Q419 120 352 139Q285 158 285 197Z","_20732":"M45 579V472H264V366H386V472H634V366H755V472H971V579Z","_17324":"M144 247Q144 148 250 93Q355 38 510 38Q664 38 770 93Q876 148 876 247Q876 346 770 401Q664 456 510 456Q354 456 249 401Q144 346 144 247ZM285 247Q285 300 350 328Q416 356 510 356Q606 356 670 328Q735 299 735 247Q735 196 670 167Q604 138 510 138Q418 138 352 166Q285 195 285 247Z","_20780":"M45 546V439H971V546H572V662H446V546Z","_17329":"M138 235Q138 146 212 93Q287 40 401 40Q514 40 589 94Q664 147 664 235Q664 324 590 376Q515 429 401 429Q286 429 212 377Q138 325 138 235ZM267 235Q267 279 305 306Q343 332 401 332Q460 332 498 306Q535 279 535 235Q535 192 496 164Q458 136 401 136Q344 136 306 164Q267 192 267 235Z","_20906":"M564 788V684H776V17H907V971H776V788ZM67 612V501H168Q510 501 732 466V577Q627 593 444 604V942H314V610Q206 612 167 612Z","_17343":"M146 194Q146 117 222 72Q297 28 411 28Q525 28 601 73Q677 118 677 194Q677 272 602 316Q526 360 411 360Q295 360 220 316Q146 272 146 194ZM274 194Q274 228 314 247Q353 266 411 266Q470 266 509 247Q548 228 548 194Q548 161 508 141Q469 121 411 121Q354 121 314 141Q274 161 274 194Z","_20911":"M579 651V555H775V17H904V742H775V651ZM72 519V417H170Q498 417 738 380V483Q622 501 455 511V680H331V517Q219 519 169 519Z","_21995":"M233 948V696H361V841H927V948Z","_17430":"M142 171Q142 101 219 62Q296 22 412 22Q528 22 605 62Q682 101 682 171Q682 242 605 282Q528 321 412 321Q295 321 218 282Q142 242 142 171ZM271 171Q271 199 312 214Q352 228 412 228Q472 228 512 214Q553 199 553 171Q553 144 512 129Q471 114 412 114Q354 114 312 130Q271 145 271 171Z","_20936":"M583 577V490H775V17H904V605H775V577ZM72 470V375H164Q515 375 738 334V428Q616 448 450 460V608H326V467Q242 470 163 470Z","_17330":"M135 246Q135 153 210 97Q284 41 400 41Q515 41 590 97Q666 153 666 246Q666 340 591 396Q516 451 400 451Q284 451 210 396Q135 340 135 246ZM264 246Q264 294 302 324Q341 353 400 353Q460 353 498 324Q537 294 537 246Q537 199 498 168Q459 138 400 138Q342 138 303 168Q264 199 264 246Z","_21255":"M776 971V17H907V971ZM67 648V539H173Q517 539 751 508V614Q629 633 457 641V952H327V645Q262 648 172 648Z","_17431":"M135 186Q135 112 214 70Q292 28 409 28Q526 28 604 70Q683 112 683 186Q683 261 605 303Q527 345 409 345Q290 345 212 303Q135 261 135 186ZM265 186Q265 217 306 234Q347 251 409 251Q471 251 512 234Q553 217 553 186Q553 156 512 138Q470 121 409 121Q349 121 307 138Q265 156 265 186Z","_21212":"M775 605V17H904V605ZM72 503V403H178Q482 403 749 367V467Q623 484 459 494V615H335V500Q248 503 173 503Z","_21259":"M44 670V558H971V670H747V972H619V670H400V972H273V670Z","_21312":"M45 530V424H971V530H719V629H596V530H424V629H302V530Z","_17323":"M141 325Q141 209 248 142Q354 75 510 75Q610 75 692 104Q775 132 827 190Q879 247 879 325Q879 441 772 508Q665 576 510 576Q353 576 247 508Q141 441 141 325ZM282 325Q282 392 348 432Q413 471 510 471Q608 471 673 432Q738 392 738 325Q738 259 672 219Q607 179 510 179Q414 179 348 218Q282 258 282 325Z","_17337":"M149 224Q149 131 253 80Q357 30 510 30Q608 30 688 51Q768 72 820 117Q872 162 872 224Q872 317 767 368Q662 418 510 418Q355 418 252 368Q149 317 149 224ZM289 224Q289 271 354 295Q418 319 510 319Q604 319 668 295Q731 271 731 224Q731 178 666 153Q602 128 510 128Q420 128 354 153Q289 178 289 224Z","_17401":"M144 174Q144 97 249 58Q354 20 510 20Q583 20 646 29Q710 38 762 56Q815 73 846 104Q876 134 876 174Q876 226 822 262Q769 298 689 312Q609 327 510 327Q435 327 370 318Q306 309 254 292Q203 274 174 244Q144 214 144 174ZM286 174Q286 233 510 233Q735 233 735 174Q735 115 510 115Q286 115 286 174Z","_22806":"M165 958V704H349V639H162V540H470V791H286V857H305Q399 857 487 851V946Q367 958 195 958ZM505 958V857H555V642H509V541H862V642H815V857H866V958ZM654 857H716V642H654Z","_22806a":"M165 958V704H349V639H162V540H470V791H286V857H305Q399 857 487 851V946Q367 958 195 958Z","_22806z":"M505 958V857H555V642H509V541H862V642H815V857H866V958ZM654 857H716V642H654Z","_17356":"M149 201Q149 143 200 102Q252 62 332 44Q411 26 510 26Q607 26 687 44Q767 62 819 103Q871 144 871 201Q871 258 819 299Q767 340 687 358Q607 376 510 376Q355 376 252 331Q149 286 149 201ZM289 201Q289 241 353 260Q417 279 510 279Q604 279 667 260Q730 241 730 201Q730 162 666 142Q602 123 510 123Q420 123 354 142Q289 161 289 201Z","_17424":"M148 198Q148 141 200 100Q252 60 332 42Q411 25 510 25Q607 25 686 43Q766 61 818 101Q871 141 871 198Q871 255 819 296Q767 336 688 354Q608 371 510 371Q410 371 330 353Q250 335 199 295Q148 255 148 198ZM289 198Q289 238 353 256Q417 275 510 275Q604 275 668 256Q731 237 731 198Q731 159 667 140Q603 121 510 121Q420 121 354 140Q289 159 289 198Z","_23739":"M144 959V857H279V728H161V627H857V728H740V857H876V959ZM401 857H619V728H401Z","_21646":"M69 800V692H175Q482 692 749 656V763Q483 800 171 800ZM772 971V17H903V971Z","_21617":"M73 560V453H175Q289 453 457 442Q625 431 751 414V521Q628 539 460 550Q293 560 171 560ZM771 583V17H900V583Z","_17318":"M105 439Q105 273 170 170Q236 66 353 66Q469 66 536 170Q602 273 602 439Q602 607 536 710Q470 813 353 813Q236 813 170 710Q105 607 105 439ZM235 439Q235 554 264 626Q293 698 353 698Q414 698 443 626Q472 553 472 439Q472 324 443 252Q414 180 353 180Q311 180 284 217Q256 254 246 310Q235 365 235 439Z","_17379":"M97 290Q97 182 171 116Q245 51 360 51Q475 51 548 117Q622 183 622 290Q622 399 549 464Q476 530 360 530Q244 530 170 464Q97 399 97 290ZM227 290Q227 351 264 390Q301 428 360 428Q420 428 456 390Q492 351 492 290Q492 230 456 191Q420 152 360 152Q301 152 264 192Q227 231 227 290Z","_17334":"M95 305Q95 193 170 124Q245 55 362 55Q479 55 554 124Q629 193 629 305Q629 418 554 487Q480 556 362 556Q244 556 170 488Q95 419 95 305ZM225 305Q225 370 262 412Q300 453 362 453Q424 453 462 412Q499 370 499 305Q499 241 462 199Q424 157 362 157Q301 157 263 199Q225 241 225 305Z","_17367":"M96 247Q96 150 170 91Q244 32 359 32Q474 32 548 91Q622 150 622 247Q622 345 548 404Q474 462 359 462Q243 462 170 404Q96 346 96 247ZM226 247Q226 299 263 331Q300 363 359 363Q418 363 456 331Q493 299 493 247Q493 196 456 164Q418 131 359 131Q301 131 264 164Q226 197 226 247Z","_22372":"M213 958V698H466V629H209V529H591V789H337V858H374Q540 858 649 847V946Q526 958 277 958ZM621 637V531H904V970H776V637Z","_22372a":"M213 958V698H466V629H209V529H591V789H337V858H374Q540 858 649 847V946Q526 958 277 958Z","_22372z":"M621 637V531H904V970H776V637Z","_17353":"M94 278Q94 173 169 109Q244 45 360 45Q476 45 551 109Q626 173 626 278Q626 384 552 448Q477 512 360 512Q243 512 168 448Q94 384 94 278ZM224 278Q224 337 262 374Q299 411 360 411Q421 411 458 374Q496 336 496 278Q496 220 458 182Q420 145 360 145Q300 145 262 182Q224 220 224 278Z","_21668":"M770 562V17H900V562Z","_17394":"M95 271Q95 168 170 105Q245 42 361 42Q477 42 552 105Q626 168 626 271Q626 375 552 438Q477 501 361 501Q244 501 170 438Q95 375 95 271ZM225 271Q225 328 263 364Q301 400 361 400Q421 400 458 364Q496 328 496 271Q496 214 458 178Q421 142 361 142Q301 142 263 178Q225 215 225 271Z","_17399":"M97 285Q97 177 170 110Q244 44 359 44Q474 44 547 110Q620 177 620 285Q620 394 547 460Q474 526 359 526Q243 526 170 460Q97 394 97 285ZM227 285Q227 346 264 385Q300 424 359 424Q419 424 455 385Q491 346 491 285Q491 224 454 184Q418 145 359 145Q300 145 264 185Q227 225 227 285Z","_21710":"M770 580V17H900V580Z","_17437":"M41 752Q290 573 291 309V223H98V105H615V223H421V306Q421 378 445 448Q469 517 508 571Q546 625 584 664Q621 704 660 732L572 812Q516 771 452 695Q389 619 359 548Q334 620 264 706Q194 793 132 833Z","_18541":"M708 971V17H839V400H981V524H839V971Z","_17502":"M44 506Q87 486 126 462Q164 437 204 402Q245 367 270 322Q296 276 298 227L299 180H100V71H635V180H439L440 225Q445 307 517 376Q589 446 674 488L604 570Q544 543 476 490Q407 437 371 384Q337 441 264 501Q190 561 120 589Z","_18499":"M726 604V17H855V267H977V384H855V604Z","_17474":"M37 480Q80 461 119 438Q158 414 198 381Q239 348 264 305Q290 262 293 216V173H92V65H634V173H436V215Q439 256 464 296Q488 336 525 368Q562 400 598 423Q635 446 672 463L605 545Q543 519 472 468Q402 417 366 365Q331 421 256 479Q182 537 110 563Z","_18433":"M726 557V17H855V246H975V361H855V557Z","_17524":"M40 466Q82 448 121 425Q160 402 200 370Q240 339 266 298Q292 257 295 213V172H96V65H633V172H437L438 212Q441 251 465 290Q489 328 526 358Q563 388 599 410Q635 432 671 449L604 531Q542 506 473 456Q404 407 368 357Q333 412 259 468Q185 524 113 549Z","_18477":"M726 534V17H855V239H975V355H855V534Z","_17518":"M40 494Q138 447 213 380Q288 312 297 230V173H97V65H635V173H439V225Q445 274 484 324Q524 373 570 404Q616 436 667 461L596 545Q534 518 468 468Q402 417 371 369Q338 424 269 482Q200 539 117 578Z","_18466":"M726 593V17H855V263H973V379H855V593Z","_23371":"M182 778Q182 688 278 637Q375 586 532 586Q691 586 787 636Q883 687 883 778Q883 867 786 918Q688 969 532 969Q375 969 278 918Q182 868 182 778ZM320 778Q320 819 376 841Q431 863 532 863Q628 863 686 840Q745 818 745 778Q745 736 688 714Q632 692 532 692Q431 692 376 714Q320 736 320 778Z","_17441":"M38 751Q241 568 241 312V222H86V109H527V222H371V310Q372 443 432 552Q492 661 564 729L471 801Q430 762 383 694Q336 627 310 565Q289 629 236 708Q182 786 135 824Z","_18722":"M572 929V43H688V396H782V17H906V971H782V519H688V929Z","_17478":"M49 510Q84 489 116 464Q148 439 182 403Q215 367 236 322Q256 276 257 228V177H97V72H543V177H387V227Q390 309 447 378Q504 447 573 489L497 566Q454 539 404 490Q353 442 324 396Q296 448 239 504Q182 560 132 587Z","_18714":"M584 561V27H696V251H779V17H901V574H779V365H696V561Z","_22912":"M223 959V611H901V959ZM350 852H774V717H350Z","_17528":"M51 490Q86 470 118 446Q150 422 184 388Q217 354 238 311Q258 268 259 223V176H98V72H545V176H389V222Q392 299 448 364Q505 430 574 470L500 547Q457 520 406 474Q355 428 326 383Q297 434 240 488Q183 542 132 568Z","_18718":"M584 542V27H696V245H779V17H901V545H779V359H696V542Z","_17438":"M53 753Q302 582 302 340V219H112V103H622V219H432V337Q432 408 457 475Q482 542 522 592Q561 643 596 676Q632 710 667 734L581 814Q523 777 459 703Q395 629 370 569Q344 634 276 716Q207 797 144 836Z","_19125":"M570 494V371H761V17H892V971H761V494Z","_17503":"M59 520Q96 505 134 482Q172 458 213 424Q254 390 280 344Q306 297 308 247V176H115V70H633V176H444V245Q446 290 470 334Q494 377 531 410Q568 443 603 466Q638 489 671 505L602 586Q543 561 476 508Q410 455 378 408Q344 461 271 520Q198 578 132 604Z","_19262":"M589 371V257H768V17H898V608H768V371Z","_17454":"M62 545Q100 529 138 505Q176 481 217 445Q258 409 284 360Q311 310 313 257V180H119V73H638V180H448V254Q450 302 474 348Q499 394 536 429Q573 464 608 488Q643 513 677 529L607 611Q547 584 480 528Q413 472 382 424Q349 479 276 540Q203 602 137 629Z","_19141":"M592 385V271H770V17H900V710H770V385Z","_22052":"M240 945V642H367V833H925V945Z","_17490":"M56 427Q107 411 159 382Q211 354 257 306Q303 258 306 207V156H111V53H635V156H445V206Q448 241 472 275Q496 309 532 336Q568 362 602 381Q637 400 670 413L608 495Q547 473 478 428Q410 383 377 341Q339 390 264 440Q190 491 122 512Z","_19175":"M597 325V211H774V17H903V494H774V325Z","_22358":"M219 959V696H777V630H215V525H904V786H346V855H923V959Z","_22506":"M210 959V699H432V628H207V527H552V789H330V857H355Q489 857 571 849V948Q456 959 258 959ZM601 959V530H904V959ZM710 860H794V629H710Z","_22506a":"M210 959V699H432V628H207V527H552V789H330V857H355Q489 857 571 849V948Q456 959 258 959Z","_22506z":"M601 959V530H904V959ZM710 860H794V629H710Z","_17475":"M56 492Q93 478 132 456Q171 434 212 402Q252 369 279 325Q306 281 308 234V169H112V64H637V169H446V232Q448 274 472 315Q497 356 534 388Q571 419 606 441Q641 463 675 478L608 559Q547 534 478 482Q410 431 378 386Q342 439 268 496Q194 553 127 577Z","_19158":"M591 357V243H770V17H900V564H770V357Z","_22975":"M228 959V604H900V959ZM355 851H773V711H355Z","_17525":"M56 478Q93 464 132 442Q171 421 212 390Q253 359 280 317Q306 275 308 230V169H112V64H636V169H445V228Q447 268 472 308Q496 347 533 377Q570 407 604 428Q639 449 673 464L607 546Q547 522 479 472Q411 423 378 378Q342 429 268 484Q194 539 127 563Z","_19228":"M591 349V236H770V17H900V539H770V349Z","_17442":"M38 754Q234 586 234 347V217H88V107H511V217H364V343Q364 413 384 479Q403 545 435 594Q467 644 494 676Q520 707 547 732L458 805Q418 772 371 706Q324 641 303 587Q283 643 230 719Q177 795 133 830Z","_19354":"M782 971V17H907V971ZM452 488V367H581V43H698V929H581V488Z","_17529":"M49 492Q81 478 114 456Q146 433 179 402Q212 370 233 327Q254 284 255 239V171H98V70H538V171H387V237Q388 278 407 318Q426 357 456 388Q485 418 512 439Q540 460 567 475L498 553Q454 530 401 484Q348 438 323 398Q291 446 233 499Q175 552 124 574Z","_19462":"M779 550V17H901V550ZM489 356V243H605V27H712V545H605V356Z","_17439":"M53 758Q292 584 292 342V218H110V102H603V218H421V338Q421 409 445 477Q469 545 508 596Q546 647 580 680Q614 714 647 738L560 817Q505 780 444 708Q383 635 359 576Q335 639 270 720Q204 801 145 840Z","_19580":"M575 642V527H761V380H575V266H761V17H892V971H761V642Z","_17526":"M61 479Q111 460 160 429Q209 398 253 344Q297 289 299 230V167H115V64H615V167H435V228Q437 281 477 332Q517 383 560 413Q604 443 649 464L583 545Q527 522 464 473Q400 424 369 381Q335 431 265 485Q195 539 132 563Z","_19683":"M599 459V353H770V257H599V151H770V17H900V537H770V459Z","_17443":"M103 521Q159 500 210 474Q261 447 310 412Q360 376 394 331Q427 286 434 237V199H171V86H850V199H587L588 237Q598 300 654 359Q710 418 776 455Q842 492 919 521L858 613Q747 575 651 509Q555 443 511 371Q470 439 376 506Q283 572 166 614Z","_20036":"M44 872V760H443V553H576V760H971V872Z","_17572":"M105 316Q211 293 306 250Q402 208 425 158V141H169V38H852V141H596L597 158Q621 208 714 251Q807 294 915 318L867 406Q756 384 660 340Q563 296 511 244Q462 295 369 338Q276 382 157 407Z","_20148":"M45 560V454H445V339H574V454H971V560Z","_17480":"M105 325Q212 301 307 256Q402 212 425 159L426 141H169V37H852V141H595L597 159Q620 211 713 256Q806 301 915 327L867 415Q755 392 658 348Q562 303 511 249Q463 301 369 346Q275 391 157 417Z","_20164":"M45 576V469H445V352H574V469H971V576Z","_17560":"M103 265Q203 249 299 215Q395 181 422 143L423 133H167V33H854V133H598L600 144Q628 182 720 216Q812 249 916 268L872 355Q760 339 662 301Q565 263 511 216Q460 261 366 298Q272 335 151 356Z","_20180":"M45 488V392H445V298H574V392H971V488Z","_23778":"M320 614V530H701V614ZM134 731V650H887V731ZM200 869Q200 810 286 784Q373 757 511 757Q648 757 735 784Q822 811 822 869Q822 928 735 955Q648 982 511 982Q375 982 288 955Q200 928 200 869ZM341 869Q341 905 511 905Q680 905 680 869Q680 835 511 835Q341 835 341 869Z","_17446":"M103 411Q152 399 204 380Q255 361 306 334Q358 308 394 272Q430 235 437 196V161H169V53H852V161H589V196Q594 234 628 270Q663 306 714 333Q764 360 816 380Q869 399 920 411L864 501Q758 477 660 426Q562 374 512 314Q467 370 366 424Q265 477 160 503Z","_17496":"M101 265Q205 252 308 218Q412 184 431 145V132H165V32H855V132H594V145Q609 183 711 218Q813 253 919 266L874 353Q767 342 668 308Q569 274 511 225Q460 269 357 305Q254 341 149 355Z","_20882":"M45 477V376H971V477H572V599H446V477Z","_17482":"M105 323Q214 304 316 260Q418 217 434 164V141H170V38H852V141H592V164Q605 215 706 260Q806 304 916 323L866 411Q761 395 664 354Q566 313 512 259Q464 308 362 351Q260 394 157 413Z","_20880":"M45 541V435H971V541H572V675H446V541Z","_17574":"M104 313Q213 295 315 253Q417 211 433 161V140H168V37H851V140H591V161Q604 210 704 252Q805 294 915 313L866 401Q760 386 663 346Q566 307 511 254Q462 302 360 344Q259 385 156 403Z","_20885":"M45 533V429H971V533H572V642H446V533Z","_20884":"M45 542V438H971V542H572V653H446V542Z","_17445":"M98 529Q149 514 200 491Q252 468 306 434Q361 401 398 355Q435 309 440 259V211H167V98H856V211H586V259Q590 308 626 354Q661 399 714 433Q767 467 820 491Q874 515 927 530L865 621Q758 590 658 528Q558 465 512 397Q468 462 368 526Q267 590 160 623Z","_17573":"M105 315Q213 297 315 254Q417 212 433 162V141H169V38H851V141H592V162Q605 211 706 254Q807 298 916 316L866 404Q761 389 664 348Q566 308 512 255Q463 303 361 346Q259 388 156 406Z","_21526":"M45 547V440H971V547Z","_17440":"M63 750Q322 571 323 307V223H122V104H654V223H453V305Q453 377 478 446Q503 516 542 570Q582 624 622 663Q661 702 701 730L614 811Q556 769 489 692Q422 614 391 543Q365 615 292 702Q218 790 153 831Z","_17505":"M63 504Q107 484 147 460Q187 435 228 400Q270 366 296 321Q322 276 325 227V181H120V71H671V181H468V225Q471 268 496 310Q521 353 560 386Q599 420 636 444Q674 469 712 487L643 570Q579 543 507 490Q435 436 398 381Q362 439 286 500Q211 561 137 588Z","_21744":"M768 603V17H898V603Z","_21828":"M213 750V643H898V975H771V750Z","_17456":"M65 535Q109 514 149 488Q189 462 230 425Q272 388 298 339Q324 290 326 238V187H122V77H669V187H467L468 236Q473 324 548 399Q623 474 711 518L640 600Q577 572 506 516Q435 459 399 402Q365 462 289 526Q213 590 141 619Z","_17492":"M59 417Q118 396 171 368Q224 339 270 292Q317 245 322 196L323 162H116V57H674V162H470L471 194Q478 257 552 312Q627 367 713 401L651 484Q584 461 510 416Q436 370 398 322Q361 374 283 426Q205 477 127 501Z","_17477":"M62 478Q106 460 146 436Q187 413 229 380Q271 347 298 304Q324 262 327 217V174H119V66H677V174H472V215Q476 268 520 320Q565 373 615 405Q665 437 718 461L652 544Q585 518 512 466Q439 415 401 362Q365 419 287 478Q209 536 133 562Z","_17527":"M62 466Q161 425 240 360Q320 295 327 213V173H120V65H677V173H473V212Q479 285 554 348Q630 410 718 449L652 532Q586 507 513 457Q440 407 402 355Q365 411 288 468Q210 524 134 550Z","_17589":"M46 765Q108 673 148 554Q189 435 190 303V215H86V105H378V215H310V273Q310 380 334 480Q359 579 389 628Q419 578 442 478Q466 377 466 272V215H399V105H689V215H587V303Q587 546 726 754L632 815Q598 769 566 697Q533 625 523 574Q507 640 468 710Q430 779 388 816Q347 780 308 711Q270 642 254 575Q243 632 210 710Q176 787 144 825Z","_17652":"M45 529Q180 384 185 226V174H84V71H374V174H308V209Q310 277 334 342Q357 406 386 438Q414 405 438 340Q461 275 462 209V174H397V71H685V174H586V226Q590 380 720 521L641 585Q607 554 573 504Q539 454 522 413Q503 463 464 512Q425 560 385 587Q345 562 306 513Q268 464 249 414Q230 461 196 514Q161 567 129 593Z","_18495":"M736 611V17H865V275H980V390H865V611Z","_21773":"M191 756V650H865V975H738V756Z","_17639":"M37 432Q170 315 178 193V156H77V55H371V156H303L304 182Q307 234 330 285Q354 336 383 362Q411 336 435 284Q459 232 461 181V156H395V55H687V156H587V193Q590 257 629 319Q668 381 722 427L649 493Q614 467 578 426Q542 384 522 346Q501 389 462 430Q423 472 382 494Q342 474 302 432Q263 390 243 346Q221 389 185 433Q149 477 115 500Z","_22535":"M186 959V699H393V631H183V532H510V789H303V860H330Q417 860 530 852V947Q403 959 234 959ZM561 960V531H671V647H760V531H869V960ZM671 856H760V742H671Z","_22535a":"M186 959V699H393V631H183V532H510V789H303V860H330Q417 860 530 852V947Q403 959 234 959Z","_22535z":"M561 960V531H671V647H760V531H869V960ZM671 856H760V742H671Z","_17670":"M38 483Q173 354 180 211V166H78V63H371V166H304V197Q306 257 330 316Q354 374 383 404Q411 374 436 315Q460 256 462 196V166H395V63H687V166H587V211Q591 349 723 477L646 542Q611 513 576 467Q541 421 522 381Q502 428 463 472Q424 517 383 543Q343 520 304 474Q264 428 245 381Q224 427 188 476Q153 525 119 550Z","_18473":"M736 538V17H865V241H980V357H865V538Z","_17685":"M42 504Q176 368 183 216V167H82V64H374V167H307V200Q309 264 332 326Q356 388 385 419Q413 387 438 324Q462 262 463 199V167H397V64H687V167H587V216Q591 362 722 497L644 562Q610 532 576 484Q541 436 523 395Q504 443 465 490Q426 537 385 563Q345 539 306 491Q267 443 248 395Q228 441 193 492Q158 544 125 570Z","_18462":"M736 600V17H865V265H980V381H865V600Z","_23318":"M181 784Q181 695 278 646Q376 596 535 596Q695 596 792 646Q890 695 890 784Q890 872 792 921Q693 970 535 970Q376 970 278 921Q181 872 181 784ZM320 784Q320 865 535 865Q634 865 693 844Q752 823 752 784Q752 743 694 722Q636 701 535 701Q433 701 376 722Q320 744 320 784Z","_17593":"M45 768Q159 563 159 307V215H82V109H324V215H275V273Q275 376 292 471Q309 566 332 612Q355 566 372 469Q388 372 388 271V215H340V109H580V215H505V307Q505 545 611 753L518 807Q493 763 470 701Q448 639 440 593Q429 651 398 712Q367 774 332 808Q296 775 266 714Q235 654 225 594Q215 651 190 720Q165 788 141 823Z","_17674":"M54 508Q162 368 162 219V169H88V71H325V169H279V202Q279 262 296 320Q312 379 334 408Q355 378 372 318Q390 259 390 201V169H344V71H579V169H508V220Q508 359 605 498L526 554Q472 489 444 406Q429 448 398 490Q368 531 334 556Q300 533 270 492Q240 450 226 406Q212 449 187 496Q162 542 137 567Z","_18658":"M608 561V27H719V243H792V17H911V567H792V357H719V561Z","_17590":"M63 770Q199 558 199 303V212H102V103H381V212H318V271Q318 377 340 477Q363 577 391 626Q419 577 440 476Q462 375 462 270V212H400V103H676V212H581V303Q581 544 711 757L617 816Q585 771 556 701Q526 631 517 581Q503 645 466 713Q430 781 390 817Q350 782 314 715Q278 648 264 582Q254 638 222 714Q191 790 161 828Z","_19126":"M644 488V365H777V17H906V971H777V488Z","_17606":"M61 565Q190 409 194 235V176H100V72H377V176H315V215Q316 288 338 358Q361 429 388 464Q414 428 436 357Q459 286 460 214V176H398V72H675V176H582V235Q585 404 708 556L626 618Q594 584 562 532Q531 480 517 438Q500 489 464 540Q427 590 388 619Q350 593 313 542Q276 491 259 439Q242 487 210 543Q177 599 147 628Z","_19142":"M652 391V277H781V17H910V722H781V391Z","_17640":"M58 446Q185 325 190 195V154H96V54H376V154H313L314 182Q316 236 338 289Q360 342 387 369Q414 342 436 288Q459 234 460 181V154H398V54H676V154H584V195Q588 322 709 439L635 503Q602 476 569 434Q536 392 519 355Q500 399 463 440Q426 482 387 505Q348 484 311 442Q274 400 255 356Q236 398 202 442Q169 487 137 511Z","_19176":"M656 326V212H784V17H913V505H784V326Z","_17626":"M61 505Q189 366 194 214V165H99V63H379V165H317V198Q318 261 340 323Q363 385 390 416Q417 384 440 322Q462 259 463 197V165H401V63H680V165H586V214Q588 358 713 497L635 560Q602 530 570 483Q538 436 522 396Q503 443 466 489Q430 535 390 561Q351 537 314 490Q277 444 259 397Q241 442 208 492Q174 543 143 569Z","_19159":"M656 356V242H781V17H910V573H781V356Z","_17671":"M60 494Q189 357 194 212V164H99V63H379V164H316L317 197Q318 259 340 318Q363 377 390 408Q417 377 440 316Q462 256 463 196V164H401V63H679V164H586V212Q590 353 712 486L635 550Q603 521 570 474Q538 428 521 389Q502 436 466 481Q429 526 390 551Q351 528 314 482Q277 436 259 389Q240 433 206 482Q173 532 142 558Z","_19229":"M655 351V237H781V17H910V549H781V351Z","_17594":"M45 769Q155 567 155 305V213H81V107H319V213H271V271Q271 374 288 469Q304 564 326 610Q348 563 364 466Q380 370 380 269V213H333V107H568V213H496V306Q496 543 599 753L506 806Q482 763 460 702Q439 640 431 594Q420 651 390 712Q361 773 326 807Q291 773 262 714Q232 655 222 595Q213 651 188 720Q164 788 140 823Z","_19355":"M803 971V17H922V971ZM537 496V373H628V43H739V929H628V496Z","_17591":"M64 774Q193 560 193 305V213H102V105H369V213H311V272Q311 377 332 476Q353 576 379 625Q405 577 425 476Q445 375 445 271V213H387V105H652V213H564V305Q564 549 686 761L592 818Q562 772 534 704Q507 636 499 587Q485 650 451 716Q417 783 378 819Q339 783 305 718Q271 652 258 588Q248 644 218 718Q189 793 161 831Z","_19581":"M635 644V530H777V384H635V270H777V17H906V971H777V644Z","_17595":"M87 542Q154 492 210 410Q265 329 271 243V195H134V85H496V195H403V229Q407 303 440 372Q474 441 512 475Q549 441 582 372Q615 303 618 229V195H526V85H888V195H750V243Q754 328 810 408Q866 488 935 539L857 615Q809 583 759 524Q709 465 686 415Q661 473 610 530Q558 587 510 615Q463 588 413 530Q363 473 337 416Q311 467 262 527Q213 587 170 616Z","_17661":"M91 375Q154 341 207 286Q260 231 270 174V145H138V40H496V145H405L406 166Q412 215 443 261Q474 307 510 331Q545 308 576 261Q608 214 613 166V145H524V40H881V145H749V173Q755 228 808 284Q862 339 927 373L862 450Q813 427 762 384Q711 342 683 301Q656 346 606 388Q557 429 510 450Q464 431 414 388Q364 345 337 301Q305 345 256 388Q208 430 162 452Z","_20105":"M45 613V505H445V394H574V505H971V613Z","_17716":"M91 346Q154 316 207 268Q260 219 270 168V143H139V39H496V143H406V162Q412 205 444 246Q475 287 510 308Q545 287 576 245Q607 203 613 161V143H524V39H881V143H750V167Q757 215 810 265Q863 315 927 345L864 422Q813 400 762 362Q711 323 683 284Q656 327 606 366Q557 404 510 422Q464 406 414 366Q364 325 337 284Q304 326 255 364Q206 403 159 424Z","_20141":"M45 573V466H445V386H574V466H971V573Z","_17598":"M91 433Q156 393 210 329Q263 265 271 197V159H138V53H496V159H405V186Q410 244 442 299Q475 354 511 381Q546 353 578 298Q609 243 614 186V159H524V53H882V159H748V196Q754 262 808 327Q862 392 928 432L858 508Q810 482 760 433Q709 384 683 340Q656 390 606 438Q557 485 510 508Q464 486 414 437Q363 388 337 340Q306 388 258 437Q210 486 166 510Z","_17597":"M91 546Q158 497 212 418Q266 338 272 254L273 206H138V97H496V206H404L405 240Q409 312 442 380Q474 447 511 480Q548 447 580 379Q613 311 616 240V206H525V97H883V206H748V253Q752 337 807 415Q862 493 930 543L853 619Q805 588 756 530Q706 472 683 423Q657 480 608 535Q558 590 510 618Q463 592 414 535Q364 478 338 423Q311 475 264 534Q216 592 173 620Z","_17592":"M59 764Q123 673 165 554Q207 435 208 303V216H100V104H400V216H329V273Q329 380 354 481Q380 582 411 631Q442 582 467 480Q492 378 492 272V216H421V104H719V216H613V303Q613 544 758 754L663 817Q628 771 594 698Q560 624 549 571Q533 638 493 708Q453 779 410 817Q368 780 328 710Q288 640 272 572Q261 628 226 708Q191 787 158 826Z","_17655":"M65 527Q202 386 209 226V175H105V71H402V175H333V210Q335 278 360 342Q385 407 414 440Q443 407 468 342Q492 276 494 209V175H426V71H722V175H619V226Q623 381 758 520L679 586Q643 556 608 505Q572 454 554 411Q534 462 494 512Q455 561 414 587Q374 562 334 512Q294 462 274 412Q254 459 218 512Q182 566 148 593Z","_17608":"M63 548Q123 486 164 404Q206 322 209 234V180H103V75H403V180H333V217Q335 288 360 356Q385 424 415 458Q444 424 470 355Q495 286 496 216V180H427V75H725V180H621V234Q625 395 762 541L682 607Q646 575 610 522Q574 469 557 425Q537 477 497 528Q457 580 415 608Q374 582 334 530Q293 478 274 426Q255 474 218 530Q181 586 147 614Z","_21661":"M778 718V17H907V718Z","_17628":"M63 495Q122 439 164 366Q205 292 208 214L209 167H104V64H403V167H333V199Q335 262 360 322Q385 383 415 414Q444 383 468 322Q493 261 495 198V167H426V64H724V167H621V214Q624 292 664 364Q704 436 760 489L683 555Q647 526 611 478Q575 429 556 388Q535 437 495 484Q455 531 414 556Q373 533 333 486Q293 438 273 389Q253 435 216 486Q179 536 145 562Z","_17730":"M200 175V62H545V175ZM51 768Q304 622 304 432V385H93V270H635V385H433V423Q433 596 659 750L573 830Q522 796 459 734Q396 673 369 620Q336 684 268 750Q200 817 138 851Z","_18413":"M715 971V17H845V437H987V558H845V971Z","_17794":"M200 138V38H551V138ZM50 545Q110 522 159 495Q208 468 250 425Q293 382 299 336V309H89V208H647V309H448V331Q454 390 520 442Q586 493 670 533L601 614Q547 592 476 546Q406 501 375 460Q338 510 264 558Q190 605 121 628Z","_18500":"M726 633V17H855V296H978V413H855V633Z","_17767":"M197 129V31H550V129ZM45 521Q280 434 295 323L296 298H84V198H648V298H447V319Q458 414 671 509L604 591Q549 570 478 526Q406 481 373 441Q336 490 260 536Q185 582 114 604Z","_18434":"M726 598V17H855V277H972V393H855V598Z","_17819":"M197 128V31H550V128ZM45 507Q278 424 295 318V294H84V195H649V294H448V314Q460 404 672 495L606 576Q550 555 478 513Q406 471 373 431Q336 479 260 524Q184 569 113 590Z","_18478":"M726 564V17H855V265H973V381H855V564Z","_17813":"M199 130V32H551V130ZM46 538Q138 505 214 447Q290 389 299 329V300H85V200H650V300H449V326Q457 373 524 424Q591 474 666 504L597 589Q544 571 477 528Q410 486 378 445Q342 493 268 544Q194 595 118 622Z","_18467":"M726 627V17H855V292H973V409H855V627Z","_23324":"M181 801Q181 717 277 670Q373 624 530 624Q689 624 784 670Q880 716 880 801Q880 885 784 931Q688 977 530 977Q372 977 276 931Q181 885 181 801ZM320 801Q320 837 376 856Q431 876 530 876Q626 876 684 856Q741 837 741 801Q741 763 684 744Q628 725 530 725Q431 725 376 744Q320 764 320 801Z","_17734":"M173 184V72H483V184ZM49 774Q259 622 259 426V379H89V269H544V379H387V416Q387 588 564 754L473 826Q436 794 391 736Q346 678 324 629Q297 688 242 754Q186 819 140 850Z","_18593":"M579 929V41H692V432H787V17H910V971H787V555H692V929Z","_17798":"M180 143V45H488V143ZM59 552Q255 456 263 333V306H94V209H552V306H399V327Q406 428 569 538L494 613Q455 589 406 546Q356 504 333 468Q305 513 245 561Q185 609 135 630Z","_18682":"M589 630V27H702V294H784V17H906V643H784V408H702V630Z","_21781":"M207 784V681H906V978H779V784Z","_17823":"M178 134V38H490V134ZM55 515Q252 427 263 317V292H90V197H557V292H401V312Q410 402 574 502L502 577Q461 555 408 514Q356 473 333 439Q303 482 242 528Q180 573 128 593Z","_18660":"M591 567V27H703V266H784V17H906V572H784V380H703V567Z","_17731":"M207 173V61H550V173ZM61 774Q123 740 177 694Q231 648 272 580Q312 513 312 446V374H103V262H639V374H440V439Q440 488 462 539Q485 590 520 632Q556 673 592 704Q627 735 660 756L576 838Q525 808 464 747Q403 686 377 632Q344 693 276 760Q209 826 151 857Z","_19127":"M580 583V460H766V17H897V971H766V583Z","_17747":"M213 138V36H559V138ZM66 588Q160 551 235 488Q310 426 313 358V311H105V208H654V311H456V354Q459 418 529 480Q599 543 673 576L601 655Q545 632 480 586Q416 539 386 494Q350 545 278 596Q206 646 142 670Z","_19143":"M608 478V364H770V17H900V733H770V478Z","_17782":"M212 115V21H558V115ZM64 454Q151 430 225 386Q299 342 306 296L307 267H101V171H656V267H461V294Q468 336 535 380Q602 423 673 445L611 523Q552 505 485 468Q418 432 385 394Q347 438 272 477Q198 516 129 535Z","_19177":"M627 399V290H774V17H903V518H774V399Z","_22311":"M219 966V712H777V650H215V548H904V799H346V865H923V966Z","_17768":"M212 129V29H558V129ZM64 535Q156 503 230 448Q305 392 310 333V293H103V193H653V293H457V330Q462 386 530 441Q598 496 671 524L604 603Q548 582 482 539Q417 496 385 454Q348 502 275 549Q202 596 137 617Z","_19160":"M609 448V334H770V17H900V599H770V448Z","_17820":"M213 126V28H558V126ZM66 518Q157 488 230 436Q304 383 309 326L310 288H104V188H653V288H458V323Q463 376 530 428Q598 481 671 508L604 586Q548 566 482 524Q416 483 385 442Q348 489 274 534Q201 579 136 600Z","_19230":"M610 442V329H770V17H900V569H770V442Z","_17762":"M215 133V30H558V133ZM66 587Q163 546 236 480Q309 415 312 348L313 306H105V202H652V306H455V346Q458 406 524 464Q591 522 669 556L599 636Q546 615 483 571Q420 527 387 484Q353 535 284 586Q216 638 142 670Z","_19195":"M611 469V355H770V17H900V702H770V469Z","_23153":"M174 876Q224 864 277 844Q330 824 382 797Q434 770 467 734Q500 698 500 661V634H626V659Q626 697 660 734Q694 771 746 798Q798 826 851 846Q904 865 953 876L895 974Q802 951 706 900Q609 850 564 793Q517 851 424 900Q330 950 233 974Z","_17814":"M215 130V30H558V130ZM66 548Q162 511 235 452Q308 393 311 333L312 296H104V195H655V296H458V331Q462 385 528 438Q593 490 671 521L603 600Q548 579 484 539Q421 499 387 458Q351 507 282 554Q213 602 139 631Z","_19213":"M615 453V339H770V17H900V631H770V453Z","_17735":"M167 179V69H469V179ZM50 780Q131 720 192 630Q252 539 252 442V361H90V254H528V361H380V433Q380 526 432 616Q485 705 547 760L458 832Q425 804 380 745Q336 686 317 640Q290 698 239 761Q188 824 147 855Z","_19356":"M789 971V17H910V971ZM470 574V451H594V43H708V929H594V574Z","_17824":"M176 134V36H482V134ZM55 525Q133 492 194 438Q256 383 259 328V286H90V189H549V286H395L394 324Q397 376 450 429Q503 482 564 513L494 585Q454 566 404 526Q353 486 329 450Q298 494 240 537Q182 580 131 601Z","_19464":"M785 575V17H906V575ZM496 440V335H608V27H719V572H608V440Z","_17732":"M200 172V60H531V172ZM62 778Q105 753 145 718Q185 684 220 642Q256 599 278 546Q299 494 299 443V368H104V257H613V368H427V436Q427 501 464 570Q502 639 545 683Q588 727 633 759L547 838Q502 809 445 748Q388 686 364 634Q333 696 270 762Q207 828 154 859Z","_19582":"M594 714V599H766V465H594V351H766V17H897V971H766V714Z","_17821":"M207 127V29H537V127ZM70 521Q156 489 225 435Q294 381 298 325V285H107V187H621V285H442L441 322Q445 374 507 428Q569 481 637 510L570 586Q521 566 461 524Q401 483 372 444Q338 490 270 534Q203 579 143 600Z","_19685":"M610 519V420H770V338H610V238H770V17H900V572H770V519Z","_17827":"M206 130V30H537V130ZM69 552Q156 517 226 458Q296 400 299 338V293H107V193H620V293H440V334Q443 392 506 450Q568 507 637 539L567 616Q517 594 458 550Q399 507 371 466Q337 514 270 562Q203 609 144 631Z","_19745":"M610 538V438H770V346H610V247H770V17H900V623H770V538Z","_17736":"M300 151V44H720V151ZM105 572Q215 542 316 482Q416 423 428 361L429 344H150V235H870V344H591L592 361Q600 402 658 448Q717 493 784 524Q852 554 914 572L851 663Q770 642 664 584Q557 527 511 469Q465 528 368 582Q270 636 169 664Z","_20037":"M44 896V785H443V614H576V785H971V896Z","_17773":"M300 101V7H719V101ZM104 391Q196 377 294 340Q391 302 413 264L414 255H148V159H872V255H605L607 264Q629 300 730 338Q830 375 915 391L863 479Q783 466 672 425Q561 384 511 340Q460 386 362 424Q265 461 158 480Z","_20068":"M45 615V515H445V417H574V515H971V615Z","_22956":"M174 967V672H846V967ZM301 869H719V770H301Z","_17857":"M300 100V8H719V100ZM104 378Q195 365 291 330Q387 295 411 259L413 251H148V156H872V251H606L608 259Q632 293 732 328Q832 364 915 379L864 466Q783 453 672 414Q562 376 511 332Q460 377 362 413Q264 449 157 467Z","_20149":"M45 603V503H445V414H574V503H971V603Z","_23031":"M174 967V634H300V704H721V634H846V967ZM300 871H721V792H300Z","_17739":"M301 119V20H726V119ZM104 474Q175 458 243 434Q311 409 365 374Q419 338 425 304L426 289H147V190H876V289H602L604 305Q613 352 711 401Q809 450 912 473L854 563Q760 538 660 493Q559 448 515 399Q467 450 366 496Q265 542 162 565Z","_20763":"M44 717V606H971V717H574V973H445V717Z","_17838":"M300 99V7H721V99ZM105 398Q210 380 308 342Q407 304 418 265L419 254H147V161H871V254H605L607 265Q619 301 714 340Q809 380 906 398L853 485Q762 466 659 427Q556 388 512 345Q463 391 362 430Q261 468 159 487Z","_20842":"M45 610V512H971V610H572V728H446V610Z","_21808":"M160 810V712H838V982H711V810Z","_17866":"M300 96V7H720V96ZM104 372Q204 358 304 323Q403 288 415 254L416 244H146V154H872V244H607L609 254Q622 285 716 320Q811 355 906 372L856 457Q765 440 661 404Q557 368 512 327Q462 372 362 407Q261 442 156 460Z","_20841":"M45 575V478H971V575H572V667H446V575Z","_17738":"M303 168V62H727V168ZM108 587Q183 567 252 536Q322 505 376 461Q429 417 433 375L434 356H151V249H873V356H596L597 375Q603 434 703 494Q803 555 909 584L846 677Q753 647 656 594Q559 542 516 488Q470 544 372 598Q273 651 172 680Z","_21501":"M44 884V772H971V884Z","_17733":"M221 175V61H576V175ZM66 764Q330 620 330 434V387H109V271H672V387H459V425Q459 596 697 747L613 829Q559 796 492 734Q424 671 395 617Q361 682 290 748Q218 815 152 849Z","_17797":"M226 138V38H580V138ZM73 548Q312 456 326 338V311H113V209H679V311H476V333Q486 436 702 535L633 617Q578 595 506 550Q435 504 403 462Q366 512 290 560Q215 608 144 631Z","_21705":"M768 638V17H898V638Z","_21780":"M213 778V675H898V979H771V778Z","_17749":"M225 139V38H581V139ZM71 572Q315 473 327 348V318H111V214H681V318H474V342Q483 452 705 559L634 641Q579 618 506 570Q434 522 402 478Q365 531 290 582Q214 632 143 656Z","_17770":"M226 130V31H582V130ZM71 522Q311 434 326 325V299H111V199H682V299H478V320Q490 418 706 511L638 592Q582 572 509 528Q436 483 403 442Q365 491 289 538Q213 584 141 606Z","_17822":"M225 130V33H581V130ZM71 507Q308 424 324 320V296H110V197H681V296H477V315Q490 407 704 496L638 577Q583 558 510 515Q436 472 402 432Q364 480 288 524Q211 569 139 590Z","_17874":"M74 744Q188 692 272 615Q357 538 392 470H107V364H436Q447 339 457 294Q467 248 468 217H130V104H598Q596 625 156 831Z","_18540":"M712 971V17H842V397H984V521H842V971Z","_17941":"M58 516Q155 489 243 448Q331 406 372 363H95V265H444Q473 215 477 178H124V70H613Q612 165 582 246Q553 327 506 384Q458 442 392 488Q327 533 260 560Q193 588 119 605Z","_18520":"M726 619V17H855V275H977V390H855V619Z","_17890":"M59 537Q159 509 248 464Q338 420 379 375H96V276H450Q479 227 484 183H125V75H620Q619 171 590 254Q561 337 514 396Q466 456 400 503Q335 550 266 580Q198 609 122 627Z","_18513":"M723 711V17H852V310H975V425H852V711Z","_17927":"M49 436Q140 420 230 390Q321 360 363 323H89V226H447Q477 183 481 160H121V55H620Q619 149 584 226Q549 304 496 354Q443 405 372 442Q302 479 236 498Q171 516 104 525Z","_18515":"M730 507V17H858V213H975V330H858V507Z","_17911":"M55 494Q150 470 238 432Q327 393 368 351H93V253H443Q472 205 476 171H122V64H613Q612 159 582 240Q551 320 502 376Q453 431 386 474Q320 518 254 543Q187 568 115 583Z","_18514":"M726 581V17H855V251H973V367H855V581Z","_22957":"M204 959V620H855V959ZM331 854H728V726H331Z","_17963":"M53 473Q145 453 234 418Q324 382 366 342H91V245H444Q473 199 477 170H122V64H615Q614 158 582 238Q549 317 499 370Q449 423 381 464Q313 505 247 528Q181 550 111 562Z","_18518":"M726 542V17H855V240H974V356H855V542Z","_17877":"M71 744Q156 693 227 610Q298 527 324 464H104V357H358Q379 296 381 221H124V109H509Q509 350 424 527Q340 704 156 825Z","_18594":"M571 929V43H686V390H785V17H909V971H785V512H686V929Z","_17967":"M68 489Q139 467 212 428Q284 389 318 349H99V253H372Q388 223 395 176H125V70H525Q522 463 128 577Z","_18700":"M578 564V27H691V247H779V17H901V570H779V361H691V564Z","_17875":"M86 751Q198 698 281 619Q364 540 398 472H119V365H440Q450 340 460 294Q469 248 471 217H142V104H600Q600 626 169 837Z","_19128":"M562 513V390H765V17H896V971H765V513Z","_17942":"M76 518Q172 491 260 449Q347 407 387 364H112V265H456Q485 215 489 178H141V70H625Q624 187 582 282Q539 378 467 441Q395 504 314 544Q232 584 138 607Z","_19299":"M574 398V285H768V17H898V627H768V398Z","_21810":"M210 768V664H898V974H771V768Z","_17964":"M71 481Q163 459 252 422Q341 386 382 346H109V249H460Q489 203 493 171H139V64H631Q630 159 598 238Q567 318 517 372Q467 427 400 469Q332 511 266 534Q200 558 129 571Z","_19297":"M576 384V270H770V17H900V549H770V384Z","_17878":"M70 746Q156 695 227 611Q298 527 324 464H103V357H359Q381 293 381 220H124V108H510Q510 349 426 528Q341 706 156 828Z","_19357":"M785 971V17H909V971ZM463 513V391H587V43H704V929H587V513Z","_19583":"M562 675V559H765V381H578V267H765V17H896V971H765V675Z","_17960":"M79 522Q171 494 256 450Q342 406 381 361H115V262H447Q473 216 478 172H143V64H613Q612 158 585 239Q558 320 514 378Q471 437 410 484Q348 531 282 561Q217 591 143 611Z","_19751":"M577 488V382H770V276H594V170H770V17H900V616H770V488Z","_23355":"M205 791Q205 706 304 658Q403 611 562 611Q723 611 822 658Q920 705 920 791Q920 876 821 923Q722 970 562 970Q401 970 303 924Q205 877 205 791ZM345 791Q345 867 562 867Q662 867 722 848Q781 828 781 791Q781 752 722 732Q664 713 562 713Q345 713 345 791Z","_19812":"M440 677V564H591V393H456V280H591V43H707V929H591V677ZM785 971V17H909V971Z","_17879":"M151 443V336H728Q736 256 736 194H170V86H864Q864 215 850 382Q835 548 812 672H684Q704 577 718 443Z","_20038":"M44 873V760H368V536H501V760H971V873Z","_17947":"M160 316V221H730Q735 178 735 142H177V38H861Q861 234 824 438H699Q714 374 719 316Z","_20114":"M45 582V475H377V363H506V475H971V582Z","_21806":"M160 771V667H837V975H711V771Z","_17916":"M159 310V216H730Q735 174 735 141H176V37H861Q861 231 825 424H700Q714 360 719 310Z","_20069":"M45 565V458H377V354H506V458H971V565Z","_21881":"M150 744V638H494V970H368V744ZM529 744V638H843V970H717V744Z","_17932":"M160 288V196H730Q734 167 734 134H177V32H861Q861 196 827 378H703Q715 323 719 288Z","_20084":"M45 505V407H384V321H514V407H971V505Z","_22337":"M173 959V718H720V660H169V562H846V801H300V861H867V959Z","_22646":"M166 958V718H387V657H162V563H513V801H292V863H307Q444 863 523 855V946Q383 958 203 958ZM473 894Q539 850 589 778Q639 705 639 620V560H766V620Q766 702 819 777Q872 852 932 895L856 972Q814 943 768 886Q723 829 708 788Q694 829 646 887Q599 945 554 976Z","_22646a":"M166 958V718H387V657H162V563H513V801H292V863H307Q444 863 523 855V946Q383 958 203 958Z","_22646z":"M473 894Q539 850 589 778Q639 705 639 620V560H766V620Q766 702 819 777Q872 852 932 895L856 972Q814 943 768 886Q723 829 708 788Q694 829 646 887Q599 945 554 976Z","_18002":"M159 327V231H729Q735 175 735 142H177V38H861Q861 256 822 464H697Q708 416 718 327Z","_20099":"M45 608V500H386V376H515V500H971V608Z","_23189":"M110 871Q180 856 254 828Q327 801 387 756Q447 710 447 664V642H573V663Q573 711 635 757Q697 803 770 830Q842 857 912 871L855 968Q760 948 659 898Q558 849 511 791Q463 849 365 898Q267 946 167 968Z","_17883":"M123 418V318H514Q518 269 518 198H137V89H642Q642 390 606 611H483Q498 527 506 418Z","_20192":"M60 820V710H158Q305 710 474 703Q643 696 716 687V795Q640 804 470 812Q299 820 157 820ZM247 752V494H376V752ZM737 971V17H867V422H997V535H867V971Z","_17994":"M129 310V220H532Q536 170 536 156H143V50H660Q660 239 631 408H510Q520 358 524 310Z","_20246":"M64 556V449H160Q500 449 718 425V530Q471 556 159 556ZM267 500V348H392V500ZM739 565V17H868V268H988V381H868V565Z","_17886":"M114 414V317H423Q426 263 426 211H126V101H549Q549 421 519 621H397Q413 510 418 414Z","_20322":"M73 822V713H145Q432 713 590 695V802Q393 822 144 822ZM215 755V493H328V755ZM610 937V38H720V413H795V17H915V971H795V526H720V937Z","_17880":"M140 427V321H745Q752 254 752 189H159V82H881Q881 202 866 361Q852 520 829 638H701Q725 526 734 427Z","_20607":"M44 877V764H247V532H374V764H513V532H640V764H971V877Z","_17882":"M160 388V284H720Q727 223 727 163H177V56H855Q855 170 842 321Q829 472 808 585H681Q698 508 710 388Z","_20764":"M44 645V534H971V645H575V972H444V645Z","_17950":"M160 327V230H725Q731 174 731 143H177V38H857Q857 255 818 463H693Q706 404 715 327Z","_20825":"M45 535V430H971V535H572V677H446V535Z","_21805":"M164 756V650H838V974H711V756Z","_17889":"M143 376V278H538Q542 233 542 170H156V62H666Q666 340 632 549H509Q522 481 530 376Z","_21190":"M776 971V17H907V971ZM67 614V505H173Q564 505 750 482V588Q646 601 454 608V951H324V612Q204 614 172 614Z","_18000":"M153 303V213H551Q554 174 554 147H167V41H679Q679 231 650 403H529Q538 362 543 303Z","_21187":"M775 584V17H904V584ZM72 482V381H177Q539 381 749 360V456Q615 469 459 475V600H336V480Q214 482 176 482Z","_17881":"M155 513V399H722Q734 283 734 214H173V102H862Q862 276 843 471Q824 666 791 818H661Q692 689 712 513Z","_17897":"M160 362V261H725Q731 197 731 154H178V48H858Q858 153 846 290Q834 428 815 532H689Q707 447 715 362Z","_21472":"M45 589V482H971V589Z","_22034":"M185 948V662H312V838H863V948Z","_17933":"M159 299V206H727Q732 166 732 135H176V32H858Q858 215 823 405H699Q710 359 716 299Z","_21474":"M45 482V375H971V482Z","_22336":"M172 958V710H722V648H168V548H849V795H299V859H869V958Z","_17918":"M159 325V229H726Q732 173 732 142H176V38H858Q858 253 819 459H694Q706 401 715 325Z","_21473":"M45 532V425H971V532Z","_22953":"M177 959V619H844V959ZM304 854H717V724H304Z","_17992":"M158 322V226H727Q732 181 732 142H176V38H859Q859 238 820 450H696Q706 401 716 322Z","_21498":"M45 525V418H971V525Z","_23028":"M177 959V583H302V667H719V583H844V959ZM302 856H719V761H302Z","_17876":"M94 743Q213 691 300 615Q387 539 423 472H127V365H468Q498 293 502 217H150V104H632Q631 363 516 548Q402 732 175 831Z","_17893":"M83 539Q188 509 280 466Q372 422 413 376H120V277H486Q516 226 521 183H149V75H658Q657 172 626 256Q596 339 546 399Q497 459 430 506Q362 553 292 582Q222 611 145 629Z","_21714":"M768 716V17H897V716Z","_17930":"M72 432Q164 417 256 388Q348 358 391 321H112V225H477Q507 182 511 160H144V55H651Q650 134 625 202Q600 269 558 317Q515 365 463 402Q411 439 350 463Q290 487 235 501Q180 515 126 521Z","_21716":"M774 503V17H903V503Z","_17914":"M77 496Q175 472 267 433Q359 394 401 352H115V253H477Q506 208 511 171H145V64H649Q648 159 616 240Q584 322 534 378Q483 434 414 478Q346 521 278 546Q210 571 137 585Z","_21715":"M770 586V17H900V586Z","_17966":"M78 475Q172 455 263 420Q354 384 396 344H116V246H475Q504 200 508 171H147V64H647Q646 159 613 238Q580 318 529 372Q478 425 408 466Q339 507 272 530Q206 552 136 564Z","_18005":"M120 783V104H588V211H245V386H569V492H245V676H265Q446 676 650 651V751Q425 783 154 783Z","_18055":"M104 480V53H620V151H228V218H598V310H228V382H256Q477 382 681 357V449Q571 463 401 472Q231 480 150 480Z","_18441":"M730 506V17H858V204H977V321H858V506Z","_22370":"M197 965V707H734V643H192V540H860V795H323V862H885V965Z","_18086":"M108 541V62H619V162H233V251H597V346H233V441H259Q483 441 682 416V509Q569 524 400 532Q231 541 152 541Z","_18009":"M118 780V107H502V212H241V386H486V490H241V675H253Q374 675 541 656V754Q325 780 150 780Z","_18006":"M133 791V100H586V207H257V387H556V493H257V683H291Q490 683 662 662V763Q449 791 193 791Z","_19322":"M602 498V377H766V17H896V971H766V498Z","_18022":"M127 607V70H600V172H251V287H565V384H251V505H280Q499 505 675 485V581Q570 594 414 600Q257 607 177 607Z","_19144":"M616 388V274H770V17H900V731H770V388Z","_18056":"M124 487V52H608V150H249V223H570V314H249V389H274Q496 389 681 370V462Q581 474 415 480Q249 487 166 487Z","_19179":"M617 317V203H774V17H903V515H774V317Z","_22542":"M208 965V712H422V646H204V549H540V799H325V868H354Q448 868 560 860V953Q435 965 258 965ZM590 965V548H700V659H793V548H903V965ZM700 863H793V752H700Z","_22542a":"M208 965V712H422V646H204V549H540V799H325V868H354Q448 868 560 860V953Q435 965 258 965Z","_22542z":"M590 965V548H700V659H793V548H903V965ZM700 863H793V752H700Z","_18087":"M127 548V63H598V162H251V257H561V350H251V448H277Q499 448 670 429V523Q568 535 412 542Q255 548 172 548Z","_19231":"M613 359V244H770V17H900V567H770V359Z","_18010":"M116 790V105H481V209H239V390H451V494H239V685H257Q398 685 531 669V768Q353 790 150 790Z","_19358":"M786 971V17H909V971ZM484 501V378H588V43H703V929H588V501Z","_18091":"M116 557V68H511V168H240V264H478V358H240V457H260Q418 457 565 440V535Q377 557 151 557Z","_19466":"M788 572V17H906V572ZM514 367V256H607V27H720V565H607V367Z","_18007":"M133 790V101H567V207H257V387H537V492H257V683H287Q475 683 637 663V764Q438 790 187 790Z","_19777":"M581 634V520H765V354H581V240H765V17H896V971H765V634Z","_18088":"M129 555V62H584V162H253V259H549V354H253V454H279Q487 454 653 436V530Q553 542 400 548Q247 555 173 555Z","_19686":"M609 465V359H770V256H609V150H770V16H900V567H770V465Z","_18100":"M130 577V61H585V161H254V267H550V363H254V473H267Q313 473 432 464Q552 456 652 442V540Q539 556 389 566Q239 577 159 577Z","_19669":"M612 470V364H770V255H612V150H770V17H900V630H770V470Z","_18011":"M175 636V77H859V188H307V304H852V409H307V524H867V636Z","_18077":"M174 456V38H858V135H305V203H851V291H305V360H866V456Z","_18122":"M175 438V39H857V133H305V196H851V281H305V343H865V438Z","_18047":"M174 442V39H856V134H305V197H850V283H305V347H865V442Z","_20158":"M45 613V514H449V396H578V514H971V613Z","_23327":"M150 815Q150 739 248 700Q347 660 510 660Q617 660 696 676Q776 693 824 728Q872 764 872 815Q872 891 773 930Q674 970 510 970Q346 970 248 930Q150 891 150 815ZM294 815Q294 876 511 876Q611 876 670 860Q730 845 730 815Q730 754 511 754Q294 754 294 815Z","_18017":"M128 599V97H551V201H257V301H545V395H257V495H557V599Z","_20319":"M73 840V730H145Q403 730 591 712V821Q392 840 144 840ZM280 771V542H403V771ZM610 937V38H721V418H795V17H915V971H795V531H721V937Z","_18016":"M149 596V83H674V189H279V291H668V388H279V490H681V596Z","_20468":"M68 834V726H169Q544 726 749 703V808Q503 834 168 834ZM349 772V545H479V772ZM772 971V17H903V971Z","_18064":"M164 394V42H686V128H293V179H679V257H293V308H693V394Z","_20495":"M73 556V461H174Q559 461 755 439V531Q547 556 173 556ZM360 505V360H483V505ZM774 571V17H903V571Z","_22315":"M220 964V744H777V693H216V602H904V820H347V873H923V964Z","_18014":"M176 525V50H858V153H307V240H852V335H307V422H866V525Z","_20765":"M44 722V615H971V722H574V972H445V722Z","_18013":"M175 638V91H857V200H307V312H850V416H307V528H865V638Z","_18028":"M176 483V47H858V145H306V220H852V310H306V384H867V483Z","_18104":"M174 390V33H858V123H304V172H851V251H304V300H866V390Z","_18123":"M174 443V38H855V133H305V197H849V283H305V347H863V443Z","_18008":"M141 785V105H620V212H266V388H605V494H266V678H292Q484 678 682 652V752Q561 769 412 777Q262 785 183 785Z","_18071":"M132 570V65H644V167H256V267H627V364H256V469H289Q511 469 708 444V538Q592 553 428 562Q264 570 182 570Z","_18044":"M130 549V62H651V163H254V256H635V351H254V449H288Q510 449 718 423V517Q601 532 434 540Q266 549 182 549Z","_18089":"M130 544V62H651V162H255V253H634V349H255V444H289Q510 444 717 418V512Q601 527 434 536Q267 544 182 544Z","_18136":"M48 796V683H165V218H67V104H652V218H554V675Q578 675 673 666V774Q474 796 226 796ZM285 683 340 682Q415 682 434 681V218H285Z","_18205":"M57 545V443H173V172H76V70H654V172H558V437Q600 437 675 429V527Q509 545 273 545ZM290 443H318Q368 443 440 441V172H290Z","_18175":"M53 518V417H171V165H73V64H657V165H559V411Q603 411 678 403V500Q511 518 275 518ZM289 417H314Q366 417 442 415V165H289Z","_18222":"M53 509V408H170V165H73V64H656V165H558V402Q604 402 677 394V491Q500 509 276 509ZM288 408H312Q365 408 441 406V165H288Z","_18137":"M57 804V695H182V211H80V103H655V211H560V689Q632 687 694 680V782Q488 804 176 804ZM298 695H333Q353 695 443 692V211H298Z","_18153":"M66 591V488H186V177H89V73H644V177H553V483Q631 480 681 475V574Q479 591 182 591ZM300 488H346Q383 488 440 485V177H300Z","_19145":"M627 386V272H770V17H900V712H770V386Z","_18176":"M70 529V428H187V165H92V63H640V165H550V423Q645 419 677 416V513Q487 529 184 529ZM300 428H349Q387 428 438 425V165H300Z","_19162":"M625 345V234H770V17H900V563H770V345Z","_18223":"M70 520V419H188V165H93V63H643V165H552V414Q646 410 679 407V504Q487 520 185 520ZM301 419H351Q392 419 440 416V165H301Z","_19232":"M629 344V230H770V17H900V533H770V344Z","_18141":"M48 796V689H134V215H66V108H518V215H453V684Q488 684 548 677V778Q356 796 140 796ZM242 689H265Q272 689 344 686V215H242Z","_19359":"M786 971V17H909V971ZM496 502V379H597V43H712V929H597V502Z","_18157":"M67 603V500H153V181H85V78H540V181H474V496Q520 496 571 490V587Q385 603 163 603ZM262 500H295Q325 500 365 498V181H262Z","_19377":"M784 708V17H901V708ZM518 393V281H606V27H713V690H606V393Z","_18227":"M68 542V440H153V171H86V70H539V171H473V435Q526 435 569 430V526Q366 542 163 542ZM262 440H298Q327 440 363 438V171H262Z","_19467":"M783 550V17H901V550ZM519 358V246H611V27H718V543H611V358Z","_18138":"M61 799V691H177V210H84V102H630V210H542V686Q608 684 666 677V779Q476 799 174 799ZM292 691H324Q369 691 427 689V210H292Z","_18193":"M71 476V375H175V153H89V52H624V153H538V370Q563 370 643 362V459Q483 476 283 476ZM289 375H312Q390 375 424 374V153H289Z","_19635":"M625 404V298H774V228H625V122H774V17H903V498H774V404Z","_18231":"M75 566V463H178V166H92V62H626V166H540V456Q574 456 645 449V548Q480 566 271 566ZM293 463 324 462Q396 462 425 461V166H293Z","_19747":"M626 464V358H770V255H626V149H770V17H900V583H770V464Z","_18142":"M126 576V467H264V194H146V84H876V193H758V467H896V576ZM386 467H636V194H386Z","_20039":"M44 873V759H444V501H576V759H971V873Z","_18182":"M123 370V272H264V133H143V34H876V133H755V272H896V370ZM385 272H634V133H385Z","_21851":"M154 738V632H496V971H370V738ZM530 738V632H842V971H716V738Z","_18159":"M125 418V317H264V144H146V43H873V144H754V317H893V418ZM386 317H632V144H386Z","_20044":"M45 632V525H445V367H573V525H971V632Z","_22001":"M187 946V683H315V838H865V946Z","_18263":"M123 366V268H264V132H144V34H875V132H754V268H895V366ZM385 268H633V132H385Z","_18143":"M121 553V445H261V188H141V80H879V188H759V445H900V553ZM383 445H636V188H383Z","_20608":"M44 875V765H276V519H403V765H617V519H744V765H971V875Z","_18265":"M123 356V259H264V131H144V34H875V131H754V259H896V356ZM386 259H633V131H386Z","_20709":"M45 561V455H288V334H413V455H606V334H731V455H971V561Z","_18145":"M127 478V373H266V158H148V53H876V158H757V373H896V478ZM388 373H635V158H388Z","_18244":"M131 399V299H268V144H151V44H871V144H753V299H891V399ZM390 299H632V144H390Z","_18198":"M123 321V226H264V124H143V29H875V124H754V226H896V321ZM386 226H633V124H386Z","_18144":"M123 578V470H262V203H143V94H877V203H758V470H897V578ZM384 470H635V203H384Z","_18160":"M128 417V317H266V144H148V43H872V144H753V317H892V417ZM387 317H632V144H387Z","_18243":"M124 321V226H265V124H144V29H875V124H754V226H895V321ZM386 226H633V124H386Z","_18183":"M124 371V273H264V133H144V35H875V133H754V273H895V371ZM386 273H633V133H386Z","_18139":"M71 801V687H190V219H90V105H683V219H582V680Q608 680 704 671V779Q513 801 251 801ZM310 687H368Q423 687 461 685V219H310Z","_18194":"M74 459V361H195V153H94V55H691V153H591V356Q630 356 712 347V441Q532 459 309 459ZM314 361H332Q386 361 472 359V153H314Z","_18225":"M75 511V411H195V164H95V64H690V164H590V405Q636 405 711 397V493Q541 511 302 511ZM314 411H339Q393 411 471 409V164H314Z","_18239":"M78 535V434H196V165H99V65H688V165H591V415Q642 413 710 403V503Q613 517 454 526Q296 535 188 535ZM314 434H322Q389 434 472 425V165H314Z","_21686":"M770 597V17H900V597Z","_18276":"M188 180V64H532V180ZM65 380V265H629V380ZM100 643Q100 551 172 494Q245 437 359 437Q474 437 546 494Q618 551 618 644Q618 736 546 793Q474 850 359 850Q244 850 172 792Q100 735 100 643ZM229 643Q229 689 268 715Q307 741 359 741Q409 741 449 715Q489 689 489 643Q489 596 450 571Q412 546 359 546Q305 546 267 571Q229 596 229 643Z","_18339":"M187 140V42H545V140ZM58 293V196H646V293ZM95 480Q95 408 172 370Q250 331 365 331Q479 331 557 370Q635 409 635 480Q635 551 558 590Q480 630 365 630Q250 630 172 591Q95 552 95 480ZM228 480Q228 510 267 526Q306 541 365 541Q422 541 462 526Q503 510 503 480Q503 449 464 434Q424 420 365 420Q306 420 267 435Q228 450 228 480Z","_18501":"M729 662V17H858V313H982V430H858V662Z","_21791":"M190 801V701H859V984H732V801Z","_18292":"M187 147V47H546V147ZM57 303V205H648V303ZM95 496Q95 423 173 383Q251 343 366 343Q481 343 559 384Q637 424 637 497Q637 570 559 610Q481 651 366 651Q251 651 173 610Q95 569 95 496ZM228 496Q228 528 268 544Q307 560 366 560Q423 560 464 544Q504 528 504 496Q504 464 464 448Q425 433 366 433Q307 433 268 448Q228 464 228 496Z","_18424":"M726 738V17H855V344H976V459H855V738Z","_22016":"M218 954V699H345V847H882V954Z","_18326":"M183 117V25H549V117ZM50 254V163H653V254ZM89 416Q89 351 170 318Q250 286 366 286Q482 286 562 319Q642 352 642 417Q642 482 562 515Q483 548 366 548Q249 548 169 514Q89 481 89 416ZM223 416Q223 465 366 465Q426 465 467 453Q508 441 508 416Q508 369 366 369Q223 369 223 416Z","_18446":"M733 565V17H862V251H982V368H862V565Z","_22322":"M194 968V742H736V689H190V597H863V820H321V875H888V968Z","_22707":"M187 969V743H393V686H184V597H513V820H307V879H331Q421 879 535 871V958Q377 969 228 969ZM564 969V597H870V687H682V743H870V823H682V879H878V969Z","_22707a":"M187 969V743H393V686H184V597H513V820H307V879H331Q421 879 535 871V958Q377 969 228 969Z","_22707z":"M564 969V597H870V687H682V743H870V823H682V879H878V969Z","_18357":"M189 132V36H549V132ZM58 278V184H651V278ZM96 454Q96 408 136 376Q175 343 234 328Q294 314 368 314Q442 314 502 328Q561 343 600 376Q640 408 640 454Q640 522 562 559Q483 596 368 596Q253 596 174 560Q96 523 96 454ZM229 454Q229 482 268 496Q308 510 368 510Q426 510 466 496Q507 482 507 454Q507 399 368 399Q307 399 268 412Q229 426 229 454Z","_18479":"M729 604V17H858V283H978V399H858V604Z","_23014":"M206 970V636H331V706H733V636H859V970ZM331 873H733V794H331Z","_18372":"M184 132V36H547V132ZM52 281V186H649V281ZM91 462Q91 392 170 355Q249 318 365 318Q481 318 560 355Q638 392 638 462Q638 531 560 569Q481 607 365 607Q249 607 170 570Q91 532 91 462ZM224 462Q224 491 264 506Q305 520 365 520Q424 520 464 506Q505 491 505 462Q505 405 365 405Q304 405 264 419Q224 433 224 462Z","_18468":"M730 651V17H858V300H978V416H858V651Z","_23336":"M182 816Q182 736 278 693Q373 650 532 650Q693 650 788 692Q884 735 884 816Q884 896 788 939Q692 982 532 982Q372 982 277 939Q182 896 182 816ZM323 816Q323 884 532 884Q628 884 686 866Q744 849 744 816Q744 748 532 748Q323 748 323 816Z","_23640":"M197 969V603H870V694H324V746H869V823H324V877H888V969Z","_18280":"M172 185V73H465V185ZM70 378V267H547V378ZM95 634Q95 544 158 489Q220 434 316 434Q413 434 476 489Q538 544 538 634Q538 723 476 778Q413 833 316 833Q220 833 158 778Q95 723 95 634ZM219 634Q219 676 246 702Q274 727 316 727Q356 727 385 702Q414 676 414 634Q414 591 386 566Q358 541 316 541Q274 541 246 566Q219 591 219 634Z","_18595":"M594 929V41H708V411H792V17H913V971H792V534H708V929Z","_18361":"M177 138V44H486V138ZM69 284V190H572V284ZM98 461Q98 393 166 356Q233 320 331 320Q428 320 495 356Q562 393 562 461Q562 528 496 565Q429 602 331 602Q233 602 166 565Q98 528 98 461ZM225 461Q225 487 255 502Q285 516 331 516Q375 516 405 502Q435 487 435 461Q435 433 406 420Q376 406 331 406Q285 406 255 420Q225 434 225 461Z","_18661":"M608 610V27H718V300H794V17H911V614H794V415H718V610Z","_23016":"M221 967V644H346V710H787V644H912V967ZM346 872H787V797H346Z","_18767":"M716 971V17H846V288H982V404H846V595H982V711H846V971Z","_18833":"M729 604V17H858V189H970V291H858V407H970V510H858V604Z","_18822":"M730 652V17H858V182H971V284H858V416H971V519H858V652Z","_18277":"M196 179V62H536V179ZM75 381V266H632V381ZM109 648Q109 555 180 497Q251 439 365 439Q479 439 550 497Q621 555 621 649Q621 742 550 800Q479 857 365 857Q251 857 180 799Q109 741 109 648ZM237 648Q237 695 276 721Q314 747 365 747Q415 747 454 720Q493 694 493 648Q493 600 455 574Q417 549 365 549Q312 549 274 575Q237 601 237 648Z","_19129":"M604 590V467H769V17H900V971H769V590Z","_18278":"M194 178V62H523V178ZM77 380V265H616V380ZM109 648Q109 555 178 497Q247 439 357 439Q468 439 536 497Q605 555 605 649Q605 743 536 800Q467 858 357 858Q247 858 178 800Q109 742 109 648ZM236 648Q236 694 272 721Q308 748 357 748Q404 748 441 721Q478 694 478 648Q478 601 442 575Q407 549 357 549Q307 549 272 576Q236 602 236 648Z","_19584":"M606 458V344H769V17H900V971H769V727H615V612H769V458Z","_18359":"M192 131V36H531V131ZM72 279V185H626V279ZM106 460Q106 413 142 380Q179 347 236 332Q292 317 361 317Q468 317 542 354Q616 391 616 460Q616 529 542 566Q469 604 361 604Q253 604 180 566Q106 529 106 460ZM236 460Q236 488 272 502Q307 517 361 517Q413 517 449 502Q485 488 485 460Q485 431 450 417Q414 403 361 403Q307 403 272 418Q236 432 236 460Z","_19688":"M622 537V432H770V338H619V236H770V17H900V606H770V537Z","_23015":"M229 968V635H354V705H775V635H900V968ZM354 872H775V793H354Z","_18374":"M195 132V35H534V132ZM74 283V187H630V283ZM108 467Q108 397 182 359Q256 321 364 321Q434 321 490 336Q547 352 584 386Q620 419 620 467Q620 537 546 576Q472 614 364 614Q256 614 182 576Q108 537 108 467ZM238 467Q238 496 274 511Q310 526 364 526Q416 526 452 511Q489 496 489 467Q489 437 454 422Q418 408 364 408Q310 408 274 423Q238 438 238 467Z","_19671":"M625 546V439H770V340H623V233H770V17H900V661H770V546Z","_23337":"M202 818Q202 739 300 697Q398 655 559 655Q721 655 820 696Q918 738 918 818Q918 896 820 938Q721 979 559 979Q397 979 300 938Q202 897 202 818ZM344 818Q344 883 559 883Q658 883 717 866Q776 850 776 818Q776 751 559 751Q344 751 344 818Z","_18282":"M285 149V46H736V149ZM117 317V216H904V317ZM172 522Q172 470 218 434Q264 397 339 380Q414 363 511 363Q657 363 752 404Q848 446 848 523Q848 600 753 642Q658 683 511 683Q361 683 266 642Q172 601 172 522ZM315 522Q315 591 511 591Q706 591 706 522Q706 455 511 455Q315 455 315 522Z","_20040":"M44 901V789H443V629H576V789H971V901Z","_18393":"M292 96V8H728V96ZM127 228V143H893V228ZM178 373Q178 340 206 317Q235 294 285 282Q335 270 390 264Q445 259 510 259Q574 259 630 264Q685 270 734 282Q784 294 813 318Q842 341 842 373Q842 434 746 462Q650 489 510 489Q445 489 390 484Q335 478 285 466Q235 453 206 430Q178 406 178 373ZM324 373Q324 413 510 413Q696 413 696 373Q696 334 510 334Q324 334 324 373Z","_20151":"M45 641V544H445V453H573V544H971V641Z","_23017":"M174 966V670H300V727H720V670H846V966ZM300 876H720V810H300Z","_18286":"M212 154V56H565V154ZM85 309V212H664V309ZM121 499Q121 427 198 388Q274 348 387 348Q500 348 576 388Q653 427 653 499Q653 571 576 611Q500 651 387 651Q274 651 198 611Q121 571 121 499ZM253 499Q253 529 292 545Q330 561 387 561Q443 561 482 546Q522 530 522 499Q522 467 483 452Q444 437 387 437Q330 437 292 452Q253 468 253 499Z","_20193":"M60 848V739H148Q538 739 716 717V825Q499 848 147 848ZM322 784V622H452V784ZM738 971V17H868V460H998V572H868V971Z","_18351":"M227 107V18H578V107ZM101 238V149H677V238ZM137 389Q137 347 177 318Q217 290 274 279Q331 268 402 268Q472 268 530 280Q587 291 626 320Q666 348 666 390Q666 432 627 460Q588 489 530 501Q473 513 402 513Q291 513 214 482Q137 451 137 389ZM270 389Q270 411 308 422Q345 433 402 433Q534 433 534 389Q534 347 402 347Q270 347 270 389Z","_20256":"M64 670V573H160Q559 573 718 550V645Q650 655 488 662Q325 670 159 670ZM340 610V475H463V610ZM739 684V17H868V339H988V452H868V684Z","_21795":"M184 819V721H868V982H742V819Z","_18396":"M226 105V19H578V105ZM99 229V143H677V229ZM136 369Q136 310 213 283Q290 256 402 256Q454 256 499 262Q544 268 583 280Q622 293 644 316Q667 338 667 369Q667 409 628 436Q588 463 530 474Q473 484 402 484Q350 484 304 478Q259 472 220 459Q181 446 158 423Q136 400 136 369ZM269 369Q269 407 402 407Q534 407 534 369Q534 332 402 332Q269 332 269 369Z","_20247":"M64 636V540H160Q546 540 718 517V610Q494 636 159 636ZM340 579V468H464V579ZM739 634V17H868V313H988V425H868V634Z","_23018":"M202 967V666H328V724H743V666H868V967ZM328 875H743V808H328Z","_18287":"M228 158V60H590V158ZM96 313V216H693V313ZM135 503Q135 430 214 391Q292 352 408 352Q524 352 603 392Q682 432 682 504Q682 576 604 616Q525 655 408 655Q292 655 214 615Q135 575 135 503ZM268 503Q268 534 308 550Q348 566 408 566Q465 566 507 550Q549 534 549 503Q549 471 508 456Q468 442 408 442Q347 442 308 457Q268 472 268 503Z","_20472":"M69 850V741H162Q549 741 749 718V825Q526 850 161 850ZM343 782V615H473V782ZM772 971V17H903V971Z","_18352":"M252 107V18H607V107ZM125 238V150H707V238ZM161 390Q161 347 202 318Q242 290 300 279Q358 268 429 268Q500 268 558 280Q616 291 656 320Q696 348 696 390Q696 432 656 460Q617 489 559 501Q501 513 429 513Q316 513 238 482Q161 452 161 390ZM294 390Q294 433 429 433Q563 433 563 390Q563 347 429 347Q294 347 294 390Z","_20535":"M73 669V573H173Q559 573 751 550V644Q534 669 172 669ZM365 616V474H488V616ZM771 690V17H900V690Z","_21796":"M205 820V721H900V982H774V820Z","_18397":"M254 105V19H610V105ZM126 228V143H710V228ZM163 368Q163 327 204 300Q245 274 302 264Q360 255 431 255Q544 255 622 282Q699 310 699 369Q699 409 658 436Q618 463 560 473Q503 483 431 483Q359 483 302 472Q244 462 204 436Q163 409 163 368ZM296 368Q296 406 431 406Q566 406 566 368Q566 332 431 332Q296 332 296 368Z","_20526":"M73 637V542H173Q557 542 751 518V611Q678 621 505 629Q332 637 172 637ZM367 592V455H490V592ZM771 634V17H900V634Z","_23019":"M224 967V666H349V725H775V666H900V967ZM349 875H775V808H349Z","_18285":"M287 119V20H731V119ZM122 271V175H896V271ZM175 453Q175 416 202 388Q228 359 275 342Q322 326 381 318Q440 310 509 310Q652 310 748 346Q843 383 843 454Q843 502 796 536Q749 569 676 584Q602 598 509 598Q439 598 380 590Q321 581 274 564Q228 547 202 518Q175 490 175 453ZM317 453Q317 511 509 511Q701 511 701 453Q701 397 509 397Q317 397 317 453Z","_20766":"M44 764V660H971V764H574V972H445V764Z","_18348":"M292 98V8H728V98ZM127 232V146H892V232ZM178 382Q178 349 206 325Q235 301 284 288Q333 275 389 270Q445 264 510 264Q575 264 630 270Q685 275 734 288Q784 301 812 325Q841 349 841 382Q841 444 745 472Q649 501 510 501Q445 501 390 495Q334 489 284 476Q235 464 206 440Q178 415 178 382ZM324 382Q324 424 510 424Q695 424 695 382Q695 341 510 341Q324 341 324 382Z","_20826":"M45 643V543H971V643H572V754H446V643Z","_21794":"M161 816V718H836V982H709V816Z","_20816":"M45 616V528H971V616H572V689H446V616Z","_18291":"M241 120V26H600V120ZM111 261V169H701V261ZM149 430Q149 363 228 329Q306 295 420 295Q534 295 612 329Q690 363 690 430Q690 497 612 532Q534 567 420 567Q306 567 228 532Q149 497 149 430ZM282 430Q282 456 321 469Q360 482 420 482Q478 482 518 470Q557 457 557 430Q557 379 420 379Q282 379 282 430Z","_21149":"M776 971V17H907V971ZM67 734V626H179Q555 626 754 601V707Q633 722 474 728V952H344V731Q320 731 260 732Q201 734 178 734Z","_18347":"M246 86V7H600V86ZM117 195V118H700V195ZM155 317Q155 290 178 270Q202 250 242 239Q281 228 327 223Q373 218 425 218Q537 218 614 242Q692 266 692 317Q692 368 616 392Q539 415 425 415Q372 415 326 410Q280 405 240 394Q201 384 178 364Q155 344 155 317ZM290 317Q290 346 425 346Q557 346 557 317Q557 287 425 287Q290 287 290 317Z","_21161":"M779 616V17H907V616ZM72 540V451H177Q543 451 753 427V514Q625 527 462 534V615H337V538Q275 540 176 540Z","_22328":"M205 968V768H781V724H201V640H907V838H332V883H926V968Z","_18401":"M246 96V15H600V96ZM117 211V132H700V211ZM155 344Q155 290 233 264Q311 237 424 237Q536 237 614 264Q692 290 692 344Q692 398 615 424Q538 450 424 450Q310 450 232 424Q155 398 155 344ZM290 344Q290 379 424 379Q557 379 557 344Q557 309 424 309Q290 309 290 344Z","_21173":"M775 649V17H904V649ZM72 581V489H176Q560 489 749 465V554Q624 569 461 575V666H338V579Q218 581 175 581Z","_23020":"M215 967V678H341V733H779V678H905V967ZM341 878H779V815H341Z","_18284":"M289 156V54H731V156ZM124 323V223H896V323ZM178 527Q178 450 271 410Q364 369 510 369Q654 369 748 410Q842 451 842 527Q842 603 748 644Q654 686 510 686Q363 686 270 646Q178 605 178 527ZM320 527Q320 595 510 595Q700 595 700 527Q700 460 510 460Q320 460 320 527Z","_21423":"M44 890V778H971V890Z","_18299":"M293 111V18H727V111ZM128 253V163H892V253ZM179 416Q179 381 207 356Q235 330 283 316Q331 301 388 294Q444 288 510 288Q598 288 670 300Q741 311 791 341Q841 371 841 416Q841 461 791 491Q741 521 670 533Q598 545 510 545Q445 545 388 538Q332 531 284 517Q235 503 207 477Q179 451 179 416ZM324 416Q324 464 510 464Q696 464 696 416Q696 368 510 368Q324 368 324 416Z","_21430":"M45 697V600H971V697Z","_22046":"M184 955V738H311V851H865V955Z","_18319":"M291 98V9H727V98ZM126 233V147H892V233ZM177 384Q177 351 206 327Q234 303 284 290Q333 277 388 272Q444 266 510 266Q575 266 630 272Q685 277 734 290Q784 303 812 327Q841 351 841 384Q841 446 746 474Q650 503 510 503Q445 503 390 498Q334 492 284 479Q234 466 206 442Q177 418 177 384ZM323 384Q323 426 510 426Q695 426 695 384Q695 342 510 342Q323 342 323 384Z","_21437":"M45 643V548H971V643Z","_22962":"M174 966V697H845V966ZM301 875H719V788H301Z","_18394":"M291 96V8H727V96ZM126 229V143H892V229ZM177 375Q177 260 510 260Q575 260 630 266Q685 271 734 283Q784 295 812 318Q841 342 841 375Q841 436 746 464Q650 491 510 491Q445 491 390 486Q335 480 284 468Q234 456 206 432Q177 408 177 375ZM323 375Q323 415 510 415Q695 415 695 375Q695 336 510 336Q323 336 323 375Z","_21497":"M45 633V538H971V633Z","_23037":"M174 966V666H300V725H720V666H846V966ZM300 875H720V808H300Z","_18369":"M291 87V2H728V87ZM127 210V129H893V210ZM177 341Q177 239 510 239Q842 239 842 341Q842 445 510 445Q177 445 177 341ZM324 341Q324 360 370 366Q417 373 510 373Q695 373 695 341Q695 323 650 316Q604 310 510 310Q324 310 324 341Z","_21444":"M45 577V486H971V577Z","_23663":"M173 967V625H850V713H299V758H848V832H299V879H865V967Z","_18279":"M204 179V63H552V179ZM78 378V264H651V378ZM114 642Q114 550 187 493Q260 436 377 436Q494 436 567 492Q640 549 640 642Q640 734 567 791Q494 848 377 848Q260 848 187 791Q114 734 114 642ZM244 642Q244 689 284 714Q323 739 377 739Q429 739 470 714Q510 688 510 642Q510 595 470 570Q431 544 377 544Q322 544 283 570Q244 595 244 642Z","_18360":"M211 132V37H579V132ZM77 278V184H683V278ZM117 455Q117 386 197 350Q277 314 394 314Q469 314 530 328Q592 343 632 376Q672 409 672 455Q672 523 592 560Q512 596 394 596Q276 596 196 560Q117 524 117 455ZM251 455Q251 483 292 496Q332 510 394 510Q454 510 496 496Q538 483 538 455Q538 400 394 400Q332 400 292 414Q251 427 251 455Z","_21695":"M770 603V17H900V603Z","_18381":"M206 117V27H572V117ZM73 251V162H676V251ZM112 408Q112 364 154 335Q195 306 255 294Q315 282 389 282Q463 282 523 294Q583 306 624 336Q665 365 665 408Q665 471 585 503Q505 535 389 535Q272 535 192 504Q112 472 112 408ZM246 408Q246 454 389 454Q531 454 531 408Q531 363 389 363Q246 363 246 408Z","_21729":"M774 595V17H903V595Z","_23794":"M379 652V575H748V652ZM192 759V684H934V759ZM257 883Q257 781 563 781Q869 781 869 883Q869 985 563 985Q257 985 257 883ZM397 883Q397 914 563 914Q729 914 729 883Q729 853 563 853Q397 853 397 883Z"},"B":{"_15856":[60,104,554,839],"_18407":[700,17,980,971],"_15923":[53,71,592,582],"_18491":[726,17,982,593],"_21799":[192,633,854,974],"_15872":[51,75,596,608],"_18414":[724,17,979,697],"_22024":[219,629,883,945],"_15909":[44,55,600,494],"_18436":[730,17,976,473],"_22330":[194,504,884,958],"_15893":[49,64,595,555],"_18425":[726,17,975,545],"_22947":[206,585,854,959],"_15945":[49,65,597,540],"_18469":[726,17,977,518],"_23022":[206,551,855,958],"_23097":[198,549,978,978],"_23097a":[198,549,582,959],"_23097z":[537,549,978,978],"_15888":[58,64,595,607],"_18447":[725,17,978,651],"_23206":[160,572,918,967],"_15940":[51,64,598,570],"_18458":[726,17,977,580],"_23344":[183,571,882,969],"_23648":[202,515,887,959],"_15859":[62,108,486,833],"_18583":[566,17,907,971],"_15927":[75,76,515,597],"_18673":[572,17,901,607],"_21764":[207,646,900,976],"_15949":[71,71,513,564],"_18651":[575,17,901,545],"_22987":[223,581,901,959],"_15857":[70,104,568,842],"_19115":[527,17,884,971],"_15924":[68,71,597,592],"_19251":[555,17,898,600],"_21800":[209,639,897,976],"_15873":[66,75,600,613],"_19130":[554,17,900,708],"_22025":[241,639,926,946],"_15946":[67,64,597,551],"_19217":[555,17,900,528],"_23023":[228,558,900,959],"_15889":[72,63,594,617],"_19182":[557,17,900,664],"_23207":[176,578,949,967],"_15860":[67,108,479,835],"_19342":[442,17,909,971],"_15962":[73,71,503,566],"_19451":[452,17,901,550],"_19570":[529,17,886,971],"_15911":[68,55,590,512],"_19619":[557,17,903,498],"_22294":[218,528,924,959],"_15947":[72,65,588,557],"_19672":[556,17,900,534],"_22986":[228,568,900,958],"_15942":[73,64,585,589],"_19655":[548,17,900,600],"_23308":[203,592,921,969],"_19797":[427,17,909,971],"_19906":[449,17,901,551],"_15861":[164,97,865,630],"_20025":[44,411,971,862],"_15929":[166,49,862,377],"_20101":[45,255,971,538],"_21765":[160,648,837,975],"_15898":[166,49,862,358],"_20056":[45,246,971,511],"_21840":[150,603,842,967],"_15914":[166,40,859,316],"_20071":[45,221,971,456],"_22296":[169,520,868,957],"_22605":[163,519,937,974],"_22605a":[163,522,526,957],"_22605z":[474,519,937,974],"_15981":[166,48,862,356],"_20137":[45,248,971,512],"_22988":[177,566,844,956],"_15993":[166,49,862,396],"_20086":[45,265,971,558],"_23138":[108,595,911,965],"_20153":[45,249,971,524],"_23310":[144,594,874,967],"_15865":[114,101,626,586],"_20185":[49,17,989,971],"_15985":[134,60,647,372],"_20239":[64,17,988,566],"_23044":[211,596,869,957],"_15868":[119,105,540,594],"_20315":[70,17,912,971],"_15862":[152,94,883,639],"_20594":[44,414,971,865],"_15982":[155,48,869,364],"_20706":[45,262,971,520],"_15864":[166,64,862,492],"_20754":[44,478,971,972],"_15932":[167,48,859,376],"_20817":[45,355,971,671],"_21767":[162,632,840,973],"_15880":[167,51,862,393],"_20767":[45,378,971,730],"_21992":[178,625,870,943],"_15984":[168,48,858,368],"_20807":[45,337,971,590],"_22990":[177,553,844,957],"_21256":[44,459,971,972],"_21309":[45,333,971,583],"_15863":[165,112,849,667],"_21420":[44,742,971,853],"_15931":[164,52,860,409],"_21456":[45,375,971,482],"_21766":[160,628,837,975],"_15879":[161,68,856,449],"_21424":[45,431,971,542],"_21991":[184,623,868,936],"_15915":[165,41,856,346],"_21438":[45,314,971,420],"_22297":[170,495,868,957],"_22375":[165,496,852,969],"_22375a":[165,496,601,957],"_22375z":[572,499,852,969],"_15900":[158,52,859,377],"_21431":[45,357,971,464],"_22914":[176,580,845,956],"_15983":[157,52,858,372],"_21490":[45,359,971,465],"_22989":[176,526,845,957],"_15995":[155,53,858,435],"_21445":[45,410,971,518],"_15858":[79,105,583,838],"_21658":[749,17,880,971],"_15875":[75,75,628,606],"_21660":[768,17,897,693],"_22050":[243,624,923,945],"_15912":[67,56,630,493],"_21672":[774,17,903,464],"_22349":[215,501,923,959],"_15896":[71,64,625,555],"_21666":[770,17,900,542],"_22966":[229,583,900,959],"_15948":[72,65,624,543],"_21690":[770,17,900,521],"_23041":[229,553,900,958],"_15996":[42,104,637,840],"_18408":[717,17,987,971],"_16063":[53,71,641,591],"_18492":[726,17,978,602],"_21826":[189,643,855,975],"_16012":[53,75,644,619],"_18415":[724,17,975,708],"_22051":[220,641,883,945],"_16047":[45,55,639,498],"_18437":[730,17,976,489],"_22357":[190,522,885,959],"_16032":[45,64,642,562],"_18426":[726,17,973,557],"_22974":[204,596,854,959],"_16081":[50,64,642,553],"_18470":[726,17,971,531],"_23049":[204,566,854,959],"_15999":[50,108,551,845],"_18584":[597,17,919,971],"_15997":[59,105,651,844],"_19116":[614,17,906,971],"_16064":[73,69,646,590],"_19252":[617,17,898,607],"_21827":[212,647,898,975],"_16082":[70,64,647,559],"_19218":[618,17,900,535],"_23050":[229,569,900,959],"_16000":[50,108,538,846],"_19343":[468,17,919,971],"_19571":[607,17,910,971],"_16093":[75,64,617,575],"_19656":[593,17,900,600],"_19798":[451,17,919,971],"_16001":[135,94,883,621],"_20026":[44,429,971,868],"_16070":[138,43,878,389],"_20102":[45,265,971,561],"_16037":[133,43,871,372],"_20057":[45,251,971,525],"_16052":[139,32,872,324],"_20072":[45,226,971,461],"_16112":[139,43,872,362],"_20138":[45,254,971,522],"_16124":[138,44,871,412],"_20087":[45,281,971,571],"_23385":[110,600,909,973],"_23460":[113,516,906,963],"_16005":[100,97,675,597],"_20186":[60,17,997,971],"_16008":[92,104,577,594],"_20316":[72,17,915,971],"_16002":[129,88,885,600],"_20595":[44,454,971,871],"_16004":[148,60,876,502],"_20755":[44,484,971,972],"_16073":[146,42,869,398],"_20818":[45,365,971,660],"_16040":[149,44,869,366],"_20778":[45,349,971,631],"_22915":[177,591,844,957],"_16115":[148,42,868,373],"_20808":[45,343,971,592],"_16011":[125,76,692,501],"_21216":[67,17,907,971],"_16069":[140,43,703,354],"_21154":[72,17,904,606],"_22968":[225,641,905,959],"_16122":[140,43,702,348],"_21170":[72,17,904,596],"_23043":[225,614,905,958],"_16003":[144,105,868,667],"_16019":[145,63,869,468],"_21425":[45,440,971,547],"_16114":[142,43,864,399],"_21491":[45,363,971,470],"_22147":[171,519,907,982],"_22147a":[171,540,474,952],"_22147z":[467,519,907,982],"_16054":[145,33,864,344],"_21439":[45,317,971,424],"_16039":[143,44,864,403],"_21432":[45,367,971,475],"_23615":[176,503,863,957],"_16103":[145,34,864,342],"_21530":[45,314,971,420],"_23768":[133,474,887,972],"_15998":[58,105,675,841],"_21657":[773,17,904,971],"_16015":[78,76,686,620],"_21737":[768,17,897,708],"_22053":[241,642,924,945],"_16050":[71,56,676,497],"_21739":[774,17,903,486],"_22359":[215,521,923,959],"_16035":[70,64,674,564],"_21738":[770,17,900,559],"_22976":[227,599,900,959],"_16084":[72,64,680,558],"_21742":[770,17,900,536],"_23051":[229,571,900,959],"_16128":[123,90,641,756],"_18409":[700,17,981,971],"_16198":[107,64,674,467],"_18493":[726,17,981,570],"_21829":[190,612,854,975],"_16144":[108,68,671,497],"_18416":[724,17,977,680],"_22060":[217,600,883,946],"_16167":[103,58,674,441],"_18427":[726,17,973,527],"_22977":[206,573,854,958],"_16219":[102,58,674,439],"_18471":[726,17,974,498],"_23052":[206,537,855,959],"_16154":[103,56,673,459],"_18460":[726,17,974,564],"_23374":[181,564,884,969],"_16183":[98,49,675,395],"_18438":[730,17,978,450],"_23678":[194,499,885,959],"_16132":[121,98,509,760],"_18585":[544,17,900,971],"_16202":[122,70,533,497],"_18757":[565,17,901,590],"_21832":[207,631,900,976],"_16223":[119,65,535,464],"_18755":[564,17,901,526],"_23055":[223,558,901,958],"_16230":[119,65,531,492],"_18758":[565,17,901,574],"_23302":[159,586,958,969],"_16218":[118,65,534,484],"_18754":[564,17,901,591],"_23377":[197,581,918,970],"_16129":[137,88,666,763],"_19117":[499,17,890,971],"_16199":[128,61,693,507],"_19253":[504,17,898,585],"_21830":[209,625,898,975],"_16168":[127,57,695,486],"_19149":[505,17,900,551],"_21980":[189,574,981,972],"_21980a":[189,584,532,966],"_21980z":[490,574,981,972],"_16184":[126,45,701,444],"_19166":[516,17,903,483],"_22361":[216,516,923,958],"_22592":[206,516,903,959],"_22592a":[206,517,560,958],"_22592z":[590,516,903,959],"_22978":[228,589,901,959],"_16220":[127,56,694,479],"_19219":[504,17,900,516],"_23053":[227,551,900,959],"_16162":[127,58,694,540],"_19184":[504,17,900,652],"_23225":[176,580,957,969],"_16234":[127,59,695,499],"_19202":[505,17,900,581],"_23375":[208,577,921,969],"_16239":[126,46,700,437],"_19305":[517,17,903,509],"_23833":[188,489,934,980],"_16133":[121,94,525,763],"_19344":[399,17,900,971],"_16224":[118,63,546,492],"_19453":[409,17,901,527],"_19799":[414,17,900,971],"_16134":[184,73,864,522],"_20027":[44,478,971,871],"_16209":[181,24,862,333],"_20103":[45,298,971,564],"_21834":[158,663,839,973],"_16254":[181,23,862,310],"_20139":[45,287,971,530],"_23057":[177,588,845,958],"_16173":[181,24,861,317],"_20155":[45,290,971,544],"_23379":[149,610,871,969],"_16244":[180,20,862,279],"_20171":[45,255,971,469],"_23837":[127,517,893,981],"_16135":[177,71,870,512],"_20596":[44,564,971,876],"_16174":[180,24,864,321],"_20724":[45,310,971,550],"_16137":[184,41,864,412],"_20756":[44,558,971,972],"_20819":[45,434,971,675],"_21836":[161,659,835,973],"_20809":[45,395,971,622],"_23059":[176,587,845,958],"_16136":[183,85,865,527],"_21421":[44,754,971,865],"_16153":[182,32,868,353],"_21543":[45,474,971,582],"_22066":[184,643,871,946],"_16191":[180,21,866,290],"_21545":[45,357,971,465],"_22366":[168,531,868,958],"_16175":[183,23,865,323],"_21544":[45,414,971,521],"_22983":[176,613,845,958],"_16256":[182,24,865,322],"_21548":[45,413,971,519],"_23058":[176,573,845,958],"_23455":[103,609,918,974],"_16139":[156,81,670,502],"_21552":[69,17,903,971],"_16131":[142,92,679,757],"_16147":[132,68,716,497],"_21748":[768,17,897,681],"_22064":[239,600,923,945],"_16170":[128,58,714,441],"_21749":[770,17,900,526],"_22981":[227,571,899,958],"_16222":[128,58,714,440],"_21753":[770,17,900,503],"_23056":[228,538,900,958],"_16268":[123,105,639,764],"_18410":[698,17,976,971],"_16338":[109,71,678,503],"_18494":[726,17,980,594],"_16284":[109,75,669,537],"_18417":[724,17,978,697],"_16323":[102,55,678,417],"_18439":[730,17,976,472],"_22407":[184,506,858,970],"_22407a":[184,506,615,959],"_22407z":[586,509,858,970],"_16359":[105,64,675,469],"_18472":[726,17,972,516],"_16272":[122,108,514,762],"_18586":[551,17,905,971],"_16363":[117,71,534,498],"_18653":[564,17,901,546],"_16269":[134,105,663,777],"_19118":[497,17,887,971],"_16285":[126,75,666,579],"_19133":[521,17,900,711],"_21988":[241,641,924,945],"_16324":[122,55,669,470],"_19167":[532,17,903,496],"_22526":[206,528,903,959],"_22526a":[206,529,560,958],"_22526z":[590,528,903,959],"_16360":[125,64,665,512],"_19220":[528,17,900,533],"_16270":[134,104,656,782],"_19573":[521,17,890,971],"_16375":[128,64,655,551],"_19658":[558,17,900,600],"_16274":[173,84,859,554],"_20028":[44,502,971,873],"_16349":[177,38,852,374],"_20104":[45,327,971,590],"_21776":[160,679,838,974],"_16329":[176,31,852,317],"_20074":[45,293,971,486],"_22307":[168,545,869,959],"_16394":[177,38,853,360],"_20140":[45,315,971,557],"_22999":[177,603,844,959],"_16313":[177,38,854,364],"_20156":[45,313,971,569],"_23321":[150,625,871,971],"_16280":[126,101,533,532],"_20420":[73,17,915,971],"_16399":[139,60,558,367],"_20371":[77,17,912,583],"_22994":[223,615,912,958],"_16279":[151,90,669,525],"_20569":[69,17,903,971],"_16334":[162,46,685,334],"_20493":[73,17,903,534],"_22300":[219,568,924,959],"_16398":[165,50,680,358],"_20520":[73,17,900,577],"_22992":[232,610,899,959],"_16277":[178,53,854,442],"_20757":[44,568,971,972],"_20790":[45,378,971,606],"_20810":[45,432,971,643],"_16283":[159,62,663,430],"_21147":[67,17,907,971],"_16402":[164,41,676,330],"_21171":[72,17,904,614],"_22993":[225,636,905,959],"_16276":[174,96,854,562],"_16293":[178,46,853,404],"_21427":[45,505,971,612],"_22044":[187,677,866,946],"_16331":[176,31,851,317],"_21441":[45,379,971,480],"_22343":[169,540,867,958],"_16396":[177,38,851,359],"_21493":[45,442,971,549],"_23035":[177,597,844,958],"_16315":[177,37,853,362],"_21504":[45,444,971,551],"_23357":[150,618,870,970],"_16271":[146,105,677,764],"_16310":[130,64,716,473],"_16408":[116,105,699,782],"_18557":[737,17,990,971],"_16489":[86,64,701,497],"_18563":[736,17,980,539],"_22996":[207,570,866,958],"_16412":[98,108,571,778],"_18587":[598,17,919,971],"_16493":[96,71,580,522],"_18652":[598,17,911,566],"_22998":[213,599,911,959],"_16409":[116,104,692,788],"_19119":[618,17,904,971],"_16472":[108,71,693,551],"_19255":[615,17,908,611],"_21774":[213,653,908,975],"_16425":[108,74,688,591],"_19134":[615,17,910,722],"_21999":[242,657,935,947],"_16459":[104,54,689,478],"_19168":[618,17,913,506],"_22305":[217,535,932,959],"_22536":[205,538,914,959],"_22536a":[205,538,567,959],"_22536z":[596,538,914,959],"_16490":[107,64,690,524],"_19221":[619,17,910,552],"_22997":[230,583,910,960],"_16410":[115,104,680,789],"_19574":[621,17,904,971],"_16506":[109,64,671,555],"_19659":[623,17,910,612],"_23319":[209,604,927,969],"_16414":[152,84,879,561],"_20029":[44,581,971,873],"_16450":[147,38,871,383],"_20168":[45,351,971,582],"_23352":[148,639,870,970],"_16420":[98,101,580,536],"_20318":[64,17,915,971],"_16419":[118,89,699,536],"_20467":[60,17,903,971],"_16467":[136,46,719,348],"_20494":[69,17,903,535],"_16417":[151,53,873,480],"_20758":[44,592,971,972],"_16464":[148,32,871,346],"_20846":[45,402,971,608],"_22338":[169,568,867,959],"_16516":[148,31,871,337],"_20891":[45,391,971,595],"_22878":[161,558,893,981],"_22878a":[161,566,512,958],"_22878z":[508,558,893,981],"_16525":[146,38,871,373],"_20848":[45,439,971,639],"_23030":[177,614,844,958],"_23809":[133,549,887,983],"_16416":[155,97,873,577],"_16431":[149,46,868,429],"_21484":[45,522,971,628],"_22048":[186,689,863,948],"_16501":[150,32,868,348],"_21486":[45,406,971,508],"_22347":[170,567,867,959],"_16529":[137,50,715,374],"_21575":[73,17,900,579],"_16411":[126,105,732,782],"_16447":[111,64,730,502],"_21667":[780,17,910,572],"_22922":[230,613,910,959],"_16539":[106,97,657,799],"_18542":[712,17,984,971],"_16602":[97,62,677,577],"_18496":[726,17,977,632],"_21779":[193,674,855,979],"_16555":[98,69,675,615],"_18419":[724,17,975,729],"_22004":[219,677,882,951],"_16575":[94,59,680,555],"_18430":[726,17,973,595],"_22927":[205,634,855,965],"_16620":[95,57,678,551],"_18474":[726,17,973,564],"_23002":[205,597,855,964],"_16543":[103,103,531,796],"_18588":[571,17,909,971],"_16624":[105,65,560,556],"_18654":[587,17,906,572],"_23004":[222,606,906,964],"_16540":[119,91,644,804],"_19120":[604,17,896,971],"_16576":[115,59,654,560],"_19152":[625,17,900,598],"_22928":[230,637,900,965],"_16621":[116,58,654,558],"_19222":[626,17,900,568],"_23003":[230,600,900,964],"_16544":[103,99,505,801],"_19347":[484,17,909,971],"_16625":[105,66,541,563],"_19456":[520,17,906,572],"_16541":[118,90,603,806],"_19575":[581,17,896,971],"_16557":[119,66,629,623],"_19590":[605,17,900,731],"_22005":[241,678,924,953],"_16622":[118,59,631,560],"_19677":[607,17,900,569],"_16628":[118,59,628,596],"_19737":[604,17,900,618],"_23251":[160,639,961,976],"_16634":[118,58,626,581],"_19660":[606,17,900,630],"_23325":[206,627,919,976],"_19802":[480,17,909,971],"_19911":[518,17,906,574],"_16545":[171,72,858,639],"_20030":[44,589,971,884],"_16611":[168,35,859,460],"_20106":[45,426,971,635],"_21782":[160,696,839,974],"_16595":[167,30,862,394],"_20076":[45,360,971,541],"_22313":[168,590,868,960],"_16656":[168,35,858,438],"_20142":[45,396,971,609],"_23005":[176,644,845,959],"_16549":[130,76,646,604],"_20189":[60,17,996,971],"_16546":[164,65,863,624],"_20599":[44,614,971,888],"_16658":[167,35,861,437],"_20711":[45,412,971,610],"_16548":[168,41,860,534],"_20759":[44,628,971,972],"_20821":[45,524,971,722],"_16639":[169,44,858,472],"_20771":[45,540,971,779],"_22027":[177,700,864,947],"_20811":[45,497,971,676],"_21261":[44,625,971,972],"_21313":[45,492,971,664],"_16547":[171,86,856,640],"_21422":[44,764,971,876],"_16562":[168,43,859,487],"_21428":[45,558,971,665],"_22045":[184,706,866,948],"_16638":[167,29,862,391],"_21442":[45,442,971,535],"_22344":[171,587,867,958],"_16582":[168,35,859,443],"_21435":[45,505,971,603],"_22961":[176,665,846,959],"_16657":[168,36,858,443],"_21494":[45,505,971,603],"_23036":[176,639,846,958],"_16542":[124,96,708,796],"_21656":[761,17,891,971],"_16558":[121,68,724,616],"_21663":[768,17,897,731],"_16578":[119,59,726,556],"_21669":[770,17,900,597],"_16623":[118,58,727,553],"_21693":[770,17,900,568],"_16670":[109,105,559,784],"_18412":[712,17,985,971],"_16730":[101,71,580,515],"_18497":[726,17,978,603],"_21762":[183,644,855,975],"_16685":[101,75,575,545],"_18420":[724,17,974,707],"_21987":[222,641,883,945],"_16745":[98,64,576,486],"_18486":[726,17,973,519],"_22143":[201,552,920,981],"_22143a":[201,570,499,952],"_22143z":[492,552,920,981],"_16704":[98,64,576,493],"_18431":[726,17,973,557],"_22218":[213,603,878,959],"_16718":[94,55,583,450],"_18442":[730,17,978,489],"_22293":[192,525,886,958],"_18475":[726,17,974,528],"_22985":[205,562,855,959],"_23382":[148,598,926,975],"_16763":[94,56,583,446],"_18552":[730,17,979,528],"_23764":[177,511,910,979],"_16671":[123,105,573,784],"_19121":[527,17,896,971],"_16731":[120,71,586,531],"_19257":[543,17,898,606],"_21763":[210,646,898,974],"_16686":[119,74,588,558],"_19136":[544,17,900,711],"_16719":[115,55,595,459],"_19170":[572,17,903,498],"_16705":[118,64,588,505],"_19153":[546,17,900,563],"_22911":[228,603,900,958],"_16746":[118,64,588,497],"_19223":[545,17,900,533],"_16759":[119,65,585,514],"_19206":[545,17,900,596],"_16674":[107,108,483,779],"_19348":[445,17,909,971],"_16749":[108,71,502,515],"_19457":[454,17,901,549],"_23042":[223,584,901,959],"_19576":[541,17,896,971],"_16687":[122,75,581,569],"_19591":[530,17,900,711],"_16747":[121,63,579,500],"_19678":[531,17,900,534],"_16760":[122,64,576,519],"_19661":[531,17,900,597],"_16675":[177,84,844,552],"_20031":[44,494,971,871],"_16736":[177,38,844,374],"_16709":[177,38,844,361],"_20059":[45,314,971,562],"_22924":[177,637,843,959],"_16777":[176,38,844,355],"_16787":[177,38,844,392],"_20089":[45,337,971,615],"_23149":[108,645,910,968],"_16681":[125,101,525,529],"_20317":[73,17,915,971],"_16678":[178,53,843,442],"_16756":[177,46,844,386],"_20770":[45,478,971,759],"_22026":[176,673,864,947],"_20869":[45,440,971,653],"_16677":[176,96,845,554],"_16691":[177,46,844,403],"_16755":[177,33,844,318],"_16680":[151,90,636,523],"_16672":[128,105,587,784],"_16733":[124,71,602,518],"_21704":[768,17,898,604],"_16688":[125,75,602,552],"_21662":[768,17,897,709],"_16721":[118,55,605,451],"_21674":[774,17,903,493],"_16748":[122,64,603,489],"_21692":[770,17,900,533],"_23612":[222,538,927,958],"_16791":[102,86,563,792],"_16849":[96,59,582,553],"_18538":[726,17,978,617],"_21809":[193,658,855,975],"_16806":[97,62,581,583],"_18531":[724,17,974,713],"_22041":[219,655,882,945],"_16823":[93,51,579,534],"_18532":[726,17,974,579],"_22265":[208,625,877,959],"_16836":[88,41,585,471],"_18533":[730,17,978,507],"_22340":[192,540,885,959],"_22418":[183,540,858,970],"_22418a":[183,540,614,958],"_22418z":[585,542,858,970],"_22572":[184,539,859,960],"_22572a":[184,540,523,959],"_22572z":[555,539,859,960],"_16866":[93,51,580,525],"_18536":[726,17,973,541],"_23032":[204,576,855,959],"_16879":[92,52,578,544],"_18535":[726,17,973,613],"_23354":[182,610,882,970],"_16794":[101,93,494,787],"_18589":[577,17,909,971],"_16853":[106,64,506,575],"_18711":[581,17,901,633],"_21811":[207,668,900,975],"_16870":[103,59,505,544],"_18709":[585,17,901,568],"_23034":[223,601,901,959],"_16792":[115,86,580,792],"_19268":[529,17,896,971],"_16807":[113,60,592,592],"_19269":[545,17,900,719],"_22042":[242,660,923,946],"_16824":[113,51,592,537],"_19270":[546,17,900,582],"_22958":[227,621,899,959],"_16867":[113,52,592,531],"_19274":[546,17,900,548],"_23033":[227,582,899,959],"_16795":[102,92,489,788],"_19349":[448,17,909,971],"_19528":[453,17,901,570],"_19723":[560,17,896,971],"_16808":[116,61,585,597],"_19724":[570,17,900,719],"_16838":[111,41,587,480],"_19726":[564,17,903,508],"_22341":[215,538,923,959],"_16868":[116,51,584,537],"_19729":[569,17,900,550],"_16873":[116,52,584,567],"_19749":[559,17,900,598],"_23282":[164,618,969,970],"_16796":[175,71,845,597],"_20032":[44,533,971,873],"_16857":[175,24,845,413],"_20107":[45,384,971,615],"_21801":[159,695,838,975],"_16828":[176,25,844,398],"_20062":[45,366,971,587],"_21876":[155,653,844,971],"_16900":[176,25,844,387],"_20143":[45,353,971,578],"_23024":[176,615,845,959],"_16799":[174,38,845,496],"_20902":[44,602,971,972],"_16877":[176,31,844,424],"_20772":[45,507,971,770],"_22030":[178,685,865,948],"_16841":[176,20,844,352],"_20792":[45,409,971,611],"_22332":[168,571,869,958],"_20812":[45,455,971,657],"_23650":[176,575,863,959],"_16798":[175,81,847,599],"_16812":[177,31,843,442],"_21429":[45,529,971,635],"_22047":[186,684,864,946],"_16876":[176,20,845,350],"_21443":[45,409,971,511],"_22346":[169,569,869,959],"_16829":[177,23,844,393],"_21436":[45,468,971,575],"_22963":[177,648,844,958],"_16901":[177,25,844,384],"_21495":[45,458,971,564],"_23038":[176,611,844,959],"_16793":[122,86,592,791],"_16869":[116,52,608,523],"_21719":[770,17,900,546],"_16914":[70,83,677,798],"_18411":[743,17,989,971],"_16972":[78,65,683,579],"_18498":[748,17,984,626],"_21788":[181,667,865,974],"_16946":[74,58,683,561],"_18432":[748,17,982,596],"_22244":[200,638,888,959],"_16959":[73,50,687,508],"_18443":[751,17,982,538],"_22319":[183,572,894,959],"_16989":[75,60,684,548],"_18476":[748,17,980,561],"_23011":[196,596,865,958],"_16915":[85,84,697,798],"_19122":[642,17,909,971],"_16930":[94,70,697,613],"_19137":[651,17,910,729],"_22014":[225,676,933,947],"_16947":[94,59,701,567],"_19154":[653,17,910,596],"_22937":[215,637,910,959],"_16918":[73,88,596,794],"_19350":[538,17,924,971],"_19577":[636,17,909,971],"_16961":[94,50,701,510],"_19626":[647,17,913,538],"_22320":[203,572,932,958],"_16996":[97,59,693,590],"_19739":[646,17,910,621],"_23260":[152,637,974,970],"_16919":[139,76,881,616],"_16951":[148,35,871,439],"_20063":[45,410,971,612],"_21857":[147,672,843,971],"_17030":[148,34,871,427],"_20144":[45,406,971,604],"_16922":[142,47,878,532],"_20760":[44,611,971,972],"_17000":[146,43,873,468],"_20773":[45,532,971,775],"_16921":[142,88,880,635],"_16935":[148,44,872,483],"_21452":[45,552,971,659],"_16999":[146,31,875,387],"_21454":[45,439,971,534],"_16952":[148,35,872,435],"_21453":[45,496,971,602],"_16916":[93,84,709,798],"_21659":[785,17,907,971],"_17044":[13,70,640,839],"_17060":[15,51,664,597],"_18522":[724,17,980,697],"_17098":[13,33,658,477],"_18524":[730,17,975,474],"_22484":[183,506,859,958],"_22484a":[183,506,534,958],"_22484z":[567,509,859,958],"_17082":[17,42,657,534],"_18523":[726,17,976,546],"_17136":[16,41,657,530],"_18527":[726,17,980,521],"_17129":[13,42,655,553],"_18526":[726,17,980,579],"_17048":[26,77,554,834],"_18591":[559,17,907,971],"_17117":[29,55,572,592],"_18679":[570,17,901,608],"_17140":[27,51,574,559],"_18657":[574,17,901,547],"_17133":[26,51,572,584],"_18646":[570,17,901,609],"_23309":[197,600,917,969],"_17045":[23,73,650,849],"_19123":[537,17,886,971],"_17061":[31,51,666,618],"_19138":[576,17,900,708],"_17099":[33,32,663,500],"_19172":[577,17,903,490],"_22331":[216,516,923,958],"_17137":[31,40,665,545],"_19225":[576,17,900,529],"_17130":[32,42,663,575],"_19208":[575,17,900,590],"_23345":[206,583,921,969],"_17049":[25,77,547,839],"_19351":[449,17,907,971],"_17065":[28,57,563,619],"_19369":[460,17,901,708],"_21989":[232,641,923,946],"_17141":[27,49,563,560],"_19459":[462,17,901,549],"_17081":[28,50,565,633],"_19423":[463,17,901,679],"_23137":[166,611,954,969],"_17046":[23,72,631,851],"_19578":[563,17,889,971],"_17062":[32,50,655,627],"_19593":[578,17,900,711],"_17138":[33,42,653,550],"_19680":[582,17,900,535],"_17050":[89,59,932,573],"_20033":[44,526,971,872],"_17120":[93,19,927,389],"_20109":[45,328,971,579],"_21802":[160,667,837,974],"_17066":[95,25,926,423],"_20049":[45,359,971,618],"_22031":[186,673,866,949],"_17169":[91,18,928,366],"_20145":[45,310,971,549],"_23025":[177,595,844,959],"_17051":[72,56,948,555],"_20602":[44,554,971,877],"_17170":[90,19,930,369],"_20714":[45,337,971,553],"_17053":[89,28,933,477],"_20761":[44,556,971,972],"_17069":[95,26,927,403],"_20774":[45,454,971,758],"_22033":[176,662,865,949],"_17091":[92,18,930,372],"_20784":[45,409,971,671],"_22952":[177,629,844,959],"_17172":[94,18,928,368],"_20814":[45,403,971,630],"_23027":[177,591,844,959],"_17059":[87,45,724,466],"_21234":[67,17,907,971],"_17178":[95,24,727,340],"_21230":[72,17,904,596],"_17052":[92,76,925,594],"_17068":[93,26,924,425],"_21426":[45,488,971,595],"_22032":[185,649,862,947],"_17106":[95,14,927,328],"_21440":[45,363,971,466],"_22334":[169,531,868,960],"_17090":[93,18,927,380],"_21433":[45,424,971,531],"_22951":[177,618,844,959],"_17171":[95,19,925,373],"_21492":[45,420,971,527],"_23026":[177,579,844,959],"_17047":[29,72,679,837],"_17063":[38,50,689,598],"_17101":[40,34,686,473],"_17155":[40,34,686,469],"_21730":[774,17,903,464],"_22889":[213,493,952,981],"_22889a":[213,502,568,958],"_22889z":[562,493,952,981],"_17139":[37,41,693,528],"_21723":[774,17,903,505],"_23822":[196,487,938,980],"_17185":[46,86,729,824],"_17201":[27,64,726,606],"_18418":[734,17,981,716],"_21998":[219,652,891,945],"_17235":[22,47,727,496],"_18440":[740,17,982,496],"_22304":[194,529,895,959],"_17189":[43,92,611,822],"_18592":[615,17,922,971],"_17252":[43,66,608,594],"_18680":[607,17,911,624],"_21775":[197,659,911,974],"_17285":[39,62,608,584],"_18647":[607,17,911,625],"_23320":[194,615,929,970],"_17186":[46,85,716,828],"_19124":[640,17,905,971],"_17267":[45,54,711,553],"_19226":[644,17,910,549],"_17282":[46,55,709,574],"_19209":[643,17,910,607],"_17190":[43,92,596,823],"_19352":[534,17,922,971],"_17206":[42,70,597,625],"_19370":[534,17,911,721],"_22000":[225,657,932,947],"_17187":[45,86,693,833],"_19579":[628,17,905,971],"_17203":[48,64,686,625],"_19594":[633,17,910,722],"_17191":[84,66,937,588],"_20034":[44,583,971,874],"_17257":[91,28,928,424],"_20110":[45,395,971,592],"_17194":[83,37,939,494],"_20762":[44,567,971,972],"_17193":[90,76,930,600],"_17208":[92,35,928,455],"_17278":[92,25,928,356],"_17228":[92,27,929,406],"_21434":[45,444,971,551],"_22960":[177,629,844,958],"_17303":[93,29,928,401],"_17188":[49,86,761,822],"_17251":[48,61,758,580],"_21703":[778,17,908,610],"_17238":[43,46,756,498],"_21673":[784,17,913,499],"_17269":[46,55,759,545],"_21691":[780,17,910,546],"_17316":[85,66,572,813],"_17376":[75,51,601,530],"_17331":[70,56,601,555],"_17350":[74,45,596,511],"_22068":[203,584,929,974],"_22068a":[203,584,516,945],"_22068z":[465,594,929,974],"_17391":[73,43,597,504],"_23689":[181,596,905,960],"_17409":[73,33,598,461],"_17319":[83,78,502,808],"_17395":[72,55,533,518],"_18659":[585,17,901,547],"_18766":[711,17,978,971],"_18851":[726,17,972,604],"_18829":[726,17,965,528],"_17404":[72,42,592,512],"_18818":[726,17,967,596],"_23307":[182,592,883,969],"_17317":[99,65,589,819],"_19302":[531,17,896,971],"_17377":[88,53,610,536],"_19261":[551,17,898,606],"_17365":[93,34,613,473],"_19174":[548,17,903,498],"_17392":[92,44,605,506],"_19227":[547,17,900,533],"_23061":[213,560,982,978],"_23061a":[213,560,593,959],"_23061z":[546,560,982,978],"_17346":[88,49,614,547],"_19192":[553,17,900,665],"_23136":[177,597,957,968],"_17397":[89,47,612,533],"_19287":[551,17,900,583],"_23234":[158,606,969,966],"_17320":[83,74,498,810],"_19353":[445,17,909,971],"_19461":[463,17,901,549],"_19757":[536,17,896,971],"_17333":[82,57,607,562],"_19595":[530,17,900,711],"_17366":[92,34,604,475],"_19629":[527,17,903,498],"_17393":[90,44,605,511],"_19682":[526,17,900,534],"_17406":[89,48,601,525],"_19665":[521,17,900,597],"_17352":[87,43,609,522],"_19612":[520,17,900,564],"_23690":[198,599,937,959],"_19808":[454,17,909,971],"_19916":[455,17,901,550],"_17321":[142,67,878,568],"_20035":[44,546,971,873],"_17369":[144,20,875,328],"_20081":[45,296,971,487],"_22461":[166,547,851,959],"_22461a":[166,547,523,959],"_22461z":[555,549,851,959],"_17355":[148,24,872,374],"_20066":[45,330,971,562],"_17423":[148,25,872,368],"_20147":[45,325,971,557],"_17433":[148,26,872,404],"_20096":[45,366,971,611],"_17325":[108,67,644,543],"_20292":[60,17,1000,971],"_17339":[125,37,659,423],"_20282":[64,17,988,730],"_21993":[221,676,896,947],"_17426":[126,33,659,376],"_20287":[64,17,988,578],"_22991":[212,610,869,958],"_17326":[123,66,663,546],"_20571":[69,17,903,971],"_17372":[142,25,687,352],"_20563":[73,17,903,535],"_17427":[142,32,685,376],"_20566":[73,17,900,577],"_17322":[137,64,883,553],"_20604":[44,574,971,877],"_17425":[142,26,878,364],"_20716":[45,355,971,565],"_17357":[143,24,878,370],"_20732":[45,366,971,579],"_17324":[144,38,876,456],"_20780":[45,439,971,662],"_17329":[138,40,664,429],"_20906":[67,17,907,971],"_17343":[146,28,677,360],"_20911":[72,17,904,742],"_21995":[233,696,927,948],"_17430":[142,22,682,321],"_20936":[72,17,904,608],"_17330":[135,41,666,451],"_21255":[67,17,907,971],"_17431":[135,28,683,345],"_21212":[72,17,904,615],"_21259":[44,558,971,972],"_21312":[45,424,971,629],"_17323":[141,75,879,576],"_17337":[149,30,872,418],"_17401":[144,20,876,327],"_22806":[162,540,866,958],"_22806a":[162,540,487,958],"_22806z":[505,541,866,958],"_17356":[149,26,871,376],"_17424":[148,25,871,371],"_23739":[144,627,876,959],"_21646":[69,17,903,971],"_21617":[73,17,900,583],"_17318":[105,66,602,813],"_17379":[97,51,622,530],"_17334":[95,55,629,556],"_17367":[96,32,622,462],"_22372":[209,529,904,970],"_22372a":[209,529,649,958],"_22372z":[621,531,904,970],"_17353":[94,45,626,512],"_21668":[770,17,900,562],"_17394":[95,42,626,501],"_17399":[97,44,620,526],"_21710":[770,17,900,580],"_17437":[41,105,660,833],"_18541":[708,17,981,971],"_17502":[44,71,674,589],"_18499":[726,17,977,604],"_17474":[37,65,672,563],"_18433":[726,17,975,557],"_17524":[40,65,671,549],"_18477":[726,17,975,534],"_17518":[40,65,667,578],"_18466":[726,17,973,593],"_23371":[182,586,883,969],"_17441":[38,109,564,824],"_18722":[572,17,906,971],"_17478":[49,72,573,587],"_18714":[584,17,901,574],"_22912":[223,611,901,959],"_17528":[51,72,574,568],"_18718":[584,17,901,545],"_17438":[53,103,667,836],"_19125":[570,17,892,971],"_17503":[59,70,671,604],"_19262":[589,17,898,608],"_17454":[62,73,677,629],"_19141":[592,17,900,710],"_22052":[240,642,925,945],"_17490":[56,53,670,512],"_19175":[597,17,903,494],"_22358":[215,525,923,959],"_22506":[207,527,904,959],"_22506a":[207,527,571,959],"_22506z":[601,530,904,959],"_17475":[56,64,675,577],"_19158":[591,17,900,564],"_22975":[228,604,900,959],"_17525":[56,64,673,563],"_19228":[591,17,900,539],"_17442":[38,107,547,830],"_19354":[452,17,907,971],"_17529":[49,70,567,574],"_19462":[489,17,901,550],"_17439":[53,102,647,840],"_19580":[575,17,892,971],"_17526":[61,64,649,563],"_19683":[599,17,900,537],"_17443":[103,86,919,614],"_20036":[44,553,971,872],"_17572":[105,38,915,407],"_20148":[45,339,971,560],"_17480":[105,37,915,417],"_20164":[45,352,971,576],"_17560":[103,33,916,356],"_20180":[45,298,971,488],"_23778":[134,530,887,982],"_17446":[103,53,920,503],"_17496":[101,32,919,355],"_20882":[45,376,971,599],"_17482":[105,38,916,413],"_20880":[45,435,971,675],"_17574":[104,37,915,403],"_20885":[45,429,971,642],"_20884":[45,438,971,653],"_17445":[98,98,927,623],"_17573":[105,38,916,406],"_21526":[45,440,971,547],"_17440":[63,104,701,831],"_17505":[63,71,712,588],"_21744":[768,17,898,603],"_21828":[213,643,898,975],"_17456":[65,77,711,619],"_17492":[59,57,713,501],"_17477":[62,66,718,562],"_17527":[62,65,718,550],"_17589":[46,105,726,825],"_17652":[45,71,720,593],"_18495":[736,17,980,611],"_21773":[191,650,865,975],"_17639":[37,55,722,500],"_22535":[183,531,869,960],"_22535a":[183,532,530,959],"_22535z":[561,531,869,960],"_17670":[38,63,723,550],"_18473":[736,17,980,538],"_17685":[42,64,722,570],"_18462":[736,17,980,600],"_23318":[181,596,890,970],"_17593":[45,109,611,823],"_17674":[54,71,605,567],"_18658":[608,17,911,567],"_17590":[63,103,711,828],"_19126":[644,17,906,971],"_17606":[61,72,708,628],"_19142":[652,17,910,722],"_17640":[58,54,709,511],"_19176":[656,17,913,505],"_17626":[61,63,713,569],"_19159":[656,17,910,573],"_17671":[60,63,712,558],"_19229":[655,17,910,549],"_17594":[45,107,599,823],"_19355":[537,17,922,971],"_17591":[64,105,686,831],"_19581":[635,17,906,971],"_17595":[87,85,935,616],"_17661":[91,40,927,452],"_20105":[45,394,971,613],"_17716":[91,39,927,424],"_20141":[45,386,971,573],"_17598":[91,53,928,510],"_17597":[91,97,930,620],"_17592":[59,104,758,826],"_17655":[65,71,758,593],"_17608":[63,75,762,614],"_21661":[778,17,907,718],"_17628":[63,64,760,562],"_17730":[51,62,659,851],"_18413":[715,17,987,971],"_17794":[50,38,670,628],"_18500":[726,17,978,633],"_17767":[45,31,671,604],"_18434":[726,17,972,598],"_17819":[45,31,672,590],"_18478":[726,17,973,564],"_17813":[46,32,666,622],"_18467":[726,17,973,627],"_23324":[181,624,880,977],"_17734":[49,72,564,850],"_18593":[579,17,910,971],"_17798":[59,45,569,630],"_18682":[589,17,906,643],"_21781":[207,681,906,978],"_17823":[55,38,574,593],"_18660":[591,17,906,572],"_17731":[61,61,660,857],"_19127":[580,17,897,971],"_17747":[66,36,673,670],"_19143":[608,17,900,733],"_17782":[64,21,673,535],"_19177":[627,17,903,518],"_22311":[215,548,923,966],"_17768":[64,29,671,617],"_19160":[609,17,900,599],"_17820":[66,28,671,600],"_19230":[610,17,900,569],"_17762":[66,30,669,670],"_19195":[611,17,900,702],"_23153":[174,634,953,974],"_17814":[66,30,671,631],"_19213":[615,17,900,631],"_17735":[50,69,547,855],"_19356":[470,17,910,971],"_17824":[55,36,564,601],"_19464":[496,17,906,575],"_17732":[62,60,633,859],"_19582":[594,17,897,971],"_17821":[70,29,637,600],"_19685":[610,17,900,572],"_17827":[69,30,637,631],"_19745":[610,17,900,623],"_17736":[105,44,914,664],"_20037":[44,614,971,896],"_17773":[104,7,915,480],"_20068":[45,417,971,615],"_22956":[174,672,846,967],"_17857":[104,8,915,467],"_20149":[45,414,971,603],"_23031":[174,634,846,967],"_17739":[104,20,912,565],"_20763":[44,606,971,973],"_17838":[105,7,906,487],"_20842":[45,512,971,728],"_21808":[160,712,838,982],"_17866":[104,7,906,460],"_20841":[45,478,971,667],"_17738":[108,62,909,680],"_21501":[44,772,971,884],"_17733":[66,61,697,849],"_17797":[73,38,702,631],"_21705":[768,17,898,638],"_21780":[213,675,898,979],"_17749":[71,38,705,656],"_17770":[71,31,706,606],"_17822":[71,33,704,590],"_17874":[74,104,598,831],"_18540":[712,17,984,971],"_17941":[58,70,613,605],"_18520":[726,17,977,619],"_17890":[59,75,620,627],"_18513":[723,17,975,711],"_17927":[49,55,620,525],"_18515":[730,17,975,507],"_17911":[55,64,613,583],"_18514":[726,17,973,581],"_22957":[204,620,855,959],"_17963":[53,64,615,562],"_18518":[726,17,974,542],"_17877":[71,109,509,825],"_18594":[571,17,909,971],"_17967":[68,70,525,577],"_18700":[578,17,901,570],"_17875":[86,104,600,837],"_19128":[562,17,896,971],"_17942":[76,70,625,607],"_19299":[574,17,898,627],"_21810":[210,664,898,974],"_17964":[71,64,631,571],"_19297":[576,17,900,549],"_17878":[70,108,510,828],"_19357":[463,17,909,971],"_19583":[562,17,896,971],"_17960":[79,64,613,611],"_19751":[577,17,900,616],"_23355":[205,611,920,970],"_19812":[440,17,909,971],"_17879":[151,86,864,672],"_20038":[44,536,971,873],"_17947":[160,38,861,438],"_20114":[45,363,971,582],"_21806":[160,667,837,975],"_17916":[159,37,861,424],"_20069":[45,354,971,565],"_21881":[150,638,843,970],"_17932":[160,32,861,378],"_20084":[45,321,971,505],"_22337":[169,562,867,959],"_22646":[162,560,932,976],"_22646a":[162,563,523,958],"_22646z":[473,560,932,976],"_18002":[159,38,861,464],"_20099":[45,376,971,608],"_23189":[110,642,912,968],"_17883":[123,89,642,611],"_20192":[60,17,997,971],"_17994":[129,50,660,408],"_20246":[64,17,988,565],"_17886":[114,101,549,621],"_20322":[73,17,915,971],"_17880":[140,82,881,638],"_20607":[44,532,971,877],"_17882":[160,56,855,585],"_20764":[44,534,971,972],"_17950":[160,38,857,463],"_20825":[45,430,971,677],"_21805":[164,650,838,974],"_17889":[143,62,666,549],"_21190":[67,17,907,971],"_18000":[153,41,679,403],"_21187":[72,17,904,600],"_17881":[155,102,862,818],"_17897":[160,48,858,532],"_21472":[45,482,971,589],"_22034":[185,662,863,948],"_17933":[159,32,858,405],"_21474":[45,375,971,482],"_22336":[168,548,869,958],"_17918":[159,38,858,459],"_21473":[45,425,971,532],"_22953":[177,619,844,959],"_17992":[158,38,859,450],"_21498":[45,418,971,525],"_23028":[177,583,844,959],"_17876":[94,104,632,831],"_17893":[83,75,658,629],"_21714":[768,17,897,716],"_17930":[72,55,651,521],"_21716":[774,17,903,503],"_17914":[77,64,649,585],"_21715":[770,17,900,586],"_17966":[78,64,647,564],"_18005":[120,104,650,783],"_18055":[104,53,681,480],"_18441":[730,17,977,506],"_22370":[192,540,885,965],"_18086":[108,62,682,541],"_18009":[118,107,541,780],"_18006":[133,100,662,791],"_19322":[602,17,896,971],"_18022":[127,70,675,607],"_19144":[616,17,900,731],"_18056":[124,52,681,487],"_19179":[617,17,903,515],"_22542":[204,548,903,965],"_22542a":[204,549,560,965],"_22542z":[590,548,903,965],"_18087":[127,63,670,548],"_19231":[613,17,900,567],"_18010":[116,105,531,790],"_19358":[484,17,909,971],"_18091":[116,68,565,557],"_19466":[514,17,906,572],"_18007":[133,101,637,790],"_19777":[581,17,896,971],"_18088":[129,62,653,555],"_19686":[609,16,900,567],"_18100":[130,61,652,577],"_19669":[612,17,900,630],"_18011":[175,77,867,636],"_18077":[174,38,866,456],"_18122":[175,39,865,438],"_18047":[174,39,865,442],"_20158":[45,396,971,613],"_23327":[150,660,872,970],"_18017":[128,97,557,599],"_20319":[73,17,915,971],"_18016":[149,83,681,596],"_20468":[68,17,903,971],"_18064":[164,42,693,394],"_20495":[73,17,903,571],"_22315":[216,602,923,964],"_18014":[176,50,866,525],"_20765":[44,615,971,972],"_18013":[175,91,865,638],"_18028":[176,47,867,483],"_18104":[174,33,866,390],"_18123":[174,38,863,443],"_18008":[141,105,682,785],"_18071":[132,65,708,570],"_18044":[130,62,718,549],"_18089":[130,62,717,544],"_18136":[48,104,673,796],"_18205":[57,70,675,545],"_18175":[53,64,678,518],"_18222":[53,64,677,509],"_18137":[57,103,694,804],"_18153":[66,73,681,591],"_19145":[627,17,900,712],"_18176":[70,63,677,529],"_19162":[625,17,900,563],"_18223":[70,63,679,520],"_19232":[629,17,900,533],"_18141":[48,108,548,796],"_19359":[496,17,909,971],"_18157":[67,78,571,603],"_19377":[518,17,901,708],"_18227":[68,70,569,542],"_19467":[519,17,901,550],"_18138":[61,102,666,799],"_18193":[71,52,643,476],"_19635":[625,17,903,498],"_18231":[75,62,645,566],"_19747":[626,17,900,583],"_18142":[126,84,896,576],"_20039":[44,501,971,873],"_18182":[123,34,896,370],"_21851":[154,632,842,971],"_18159":[125,43,893,418],"_20044":[45,367,971,632],"_22001":[187,683,865,946],"_18263":[123,34,895,366],"_18143":[121,80,900,553],"_20608":[44,519,971,875],"_18265":[123,34,896,356],"_20709":[45,334,971,561],"_18145":[127,53,896,478],"_18244":[131,44,891,399],"_18198":[123,29,896,321],"_18144":[123,94,897,578],"_18160":[128,43,892,417],"_18243":[124,29,895,321],"_18183":[124,35,895,371],"_18139":[71,105,704,801],"_18194":[74,55,712,459],"_18225":[75,64,711,511],"_18239":[78,65,710,535],"_21686":[770,17,900,597],"_18276":[65,64,629,850],"_18339":[58,42,646,630],"_18501":[729,17,982,662],"_21791":[190,701,859,984],"_18292":[57,47,648,651],"_18424":[726,17,976,738],"_22016":[218,699,882,954],"_18326":[50,25,653,548],"_18446":[733,17,982,565],"_22322":[190,597,888,968],"_22707":[184,597,878,969],"_22707a":[184,597,535,969],"_22707z":[564,597,878,969],"_18357":[58,36,651,596],"_18479":[729,17,978,604],"_23014":[206,636,859,970],"_18372":[52,36,649,607],"_18468":[730,17,978,651],"_23336":[182,650,884,982],"_23640":[197,603,888,969],"_18280":[70,73,547,833],"_18595":[594,17,913,971],"_18361":[69,44,572,602],"_18661":[608,17,911,614],"_23016":[221,644,912,967],"_18767":[716,17,982,971],"_18833":[729,17,970,604],"_18822":[730,17,971,652],"_18277":[75,62,632,857],"_19129":[604,17,900,971],"_18278":[77,62,616,858],"_19584":[606,17,900,971],"_18359":[72,36,626,604],"_19688":[619,17,900,606],"_23015":[229,635,900,968],"_18374":[74,35,630,614],"_19671":[623,17,900,661],"_23337":[202,655,918,979],"_18282":[117,46,904,683],"_20040":[44,629,971,901],"_18393":[127,8,893,489],"_20151":[45,453,971,641],"_23017":[174,670,846,966],"_18286":[85,56,664,651],"_20193":[60,17,998,971],"_18351":[101,18,677,513],"_20256":[64,17,988,684],"_21795":[184,721,868,982],"_18396":[99,19,677,484],"_20247":[64,17,988,636],"_23018":[202,666,868,967],"_18287":[96,60,693,655],"_20472":[69,17,903,971],"_18352":[125,18,707,513],"_20535":[73,17,900,690],"_21796":[205,721,900,982],"_18397":[126,19,710,483],"_20526":[73,17,900,637],"_23019":[224,666,900,967],"_18285":[122,20,896,598],"_20766":[44,660,971,972],"_18348":[127,8,892,501],"_20826":[45,543,971,754],"_21794":[161,718,836,982],"_20816":[45,528,971,689],"_18291":[111,26,701,567],"_21149":[67,17,907,971],"_18347":[117,7,700,415],"_21161":[72,17,907,616],"_22328":[201,640,926,968],"_18401":[117,15,700,450],"_21173":[72,17,904,666],"_23020":[215,678,905,967],"_18284":[124,54,896,686],"_21423":[44,778,971,890],"_18299":[128,18,892,545],"_21430":[45,600,971,697],"_22046":[184,738,865,955],"_18319":[126,9,892,503],"_21437":[45,548,971,643],"_22962":[174,697,845,966],"_18394":[126,8,892,491],"_21497":[45,538,971,633],"_23037":[174,666,846,966],"_18369":[127,2,893,445],"_21444":[45,486,971,577],"_23663":[173,625,865,967],"_18279":[78,63,651,848],"_18360":[77,37,683,596],"_21695":[770,17,900,603],"_18381":[73,27,676,535],"_21729":[774,17,903,595],"_23794":[192,575,934,985]},"S":{"가":["_15856","_18407",0,0],"각":["_15923","_18491","_21799",0],"간":["_15872","_18414","_22024",0],"갈":["_15909","_18436","_22330",0],"감":["_15893","_18425","_22947",0],"갑":["_15945","_18469","_23022",0],"값":["_15945","_18469","_23097",["_23097a","_23097z"]],"갓":["_15888","_18447","_23206",0],"강":["_15940","_18458","_23344",0],"같":["_15909","_18436","_23648",0],"개":["_15859","_18583",0,0],"객":["_15927","_18673","_21764",0],"갭":["_15949","_18651","_22987",0],"거":["_15857","_19115",0,0],"걱":["_15924","_19251","_21800",0],"건":["_15873","_19130","_22025",0],"겁":["_15946","_19217","_23023",0],"것":["_15889","_19182","_23207",0],"게":["_15860","_19342",0,0],"겝":["_15962","_19451","_22987",0],"겨":["_15857","_19570",0,0],"결":["_15911","_19619","_22294",0],"겹":["_15947","_19672","_22986",0],"경":["_15942","_19655","_23308",0],"계":["_15860","_19797",0,0],"곕":["_15962","_19906","_22987",0],"고":["_15861","_20025",0,0],"곡":["_15929","_20101","_21765",0],"곢":["_15898","_20056","_21840",0],"골":["_15914","_20071","_22296",0],"곬":["_15914","_20071","_22605",["_22605a","_22605z"]],"곱":["_15981","_20137","_22988",0],"곳":["_15993","_20086","_23138",0],"공":["_15898","_20153","_23310",0],"과":["_15865","_20185",0,0],"괍":["_15985","_20239","_23044",0],"괘":["_15868","_20315",0,0],"교":["_15862","_20594",0,0],"굡":["_15982","_20706","_22988",0],"구":["_15864","_20754",0,0],"국":["_15932","_20817","_21767",0],"군":["_15880","_20767","_21992",0],"굽":["_15984","_20807","_22990",0],"규":["_15864","_21256",0,0],"귭":["_15984","_21309","_22990",0],"그":["_15863","_21420",0,0],"극":["_15931","_21456","_21766",0],"근":["_15879","_21424","_21991",0],"글":["_15915","_21438","_22297",0],"긁":["_15915","_21438","_22375",["_22375a","_22375z"]],"금":["_15900","_21431","_22914",0],"급":["_15983","_21490","_22989",0],"긋":["_15995","_21445","_23138",0],"기":["_15858","_21658",0,0],"긴":["_15875","_21660","_22050",0],"길":["_15912","_21672","_22349",0],"김":["_15896","_21666","_22966",0],"깁":["_15948","_21690","_23041",0],"까":["_15996","_18408",0,0],"깍":["_16063","_18492","_21826",0],"깐":["_16012","_18415","_22051",0],"깔":["_16047","_18437","_22357",0],"깜":["_16032","_18426","_22974",0],"깝":["_16081","_18470","_23049",0],"깨":["_15999","_18584",0,0],"꺼":["_15997","_19116",0,0],"꺽":["_16064","_19252","_21827",0],"껍":["_16082","_19218","_23050",0],"께":["_16000","_19343",0,0],"껴":["_15997","_19571",0,0],"꼉":["_16093","_19656","_23308",0],"꼐":["_16000","_19798",0,0],"꼬":["_16001","_20026",0,0],"꼭":["_16070","_20102","_21765",0],"꼮":["_16037","_20057","_21840",0],"꼴":["_16052","_20072","_22296",0],"꼸":["_16052","_20072","_22605",["_22605a","_22605z"]],"꼽":["_16112","_20138","_22988",0],"꼿":["_16124","_20087","_23138",0],"꽂":["_16037","_20057","_23385",0],"꽃":["_16052","_20072","_23460",0],"꽈":["_16005","_20186",0,0],"꽤":["_16008","_20316",0,0],"꾜":["_16002","_20595",0,0],"꾸":["_16004","_20755",0,0],"꾹":["_16073","_20818","_21767",0],"꿈":["_16040","_20778","_22915",0],"꿉":["_16115","_20808","_22990",0],"뀌":["_16011","_21216",0,0],"뀜":["_16069","_21154","_22968",0],"뀝":["_16122","_21170","_23043",0],"끄":["_16003","_21420",0,0],"끈":["_16019","_21425","_21991",0],"끊":["_16114","_21491","_22147",["_22147a","_22147z"]],"끌":["_16054","_21439","_22297",0],"끔":["_16039","_21432","_22914",0],"끕":["_16114","_21491","_22989",0],"끝":["_16054","_21439","_23615",0],"끟":["_16103","_21530","_23768",0],"끼":["_15998","_21657",0,0],"낀":["_16015","_21737","_22053",0],"낄":["_16050","_21739","_22359",0],"낌":["_16035","_21738","_22976",0],"낍":["_16084","_21742","_23051",0],"나":["_16128","_18409",0,0],"낙":["_16198","_18493","_21829",0],"난":["_16144","_18416","_22060",0],"남":["_16167","_18427","_22977",0],"납":["_16219","_18471","_23052",0],"낭":["_16154","_18460","_23374",0],"낱":["_16183","_18438","_23678",0],"내":["_16132","_18585",0,0],"낵":["_16202","_18757","_21832",0],"냅":["_16223","_18755","_23055",0],"냈":["_16230","_18758","_23302",0],"냉":["_16218","_18754","_23377",0],"너":["_16129","_19117",0,0],"넉":["_16199","_19253","_21830",0],"넋":["_16168","_19149","_21980",["_21980a","_21980z"]],"널":["_16184","_19166","_22361",0],"넓":["_16184","_19166","_22592",["_22592a","_22592z"]],"넘":["_16168","_19149","_22978",0],"넙":["_16220","_19219","_23053",0],"넛":["_16162","_19184","_23225",0],"넝":["_16234","_19202","_23375",0],"넣":["_16239","_19305","_23833",0],"네":["_16133","_19344",0,0],"넵":["_16224","_19453","_23055",0],"녜":["_16133","_19799",0,0],"노":["_16134","_20027",0,0],"녹":["_16209","_20103","_21834",0],"놉":["_16254","_20139","_23057",0],"농":["_16173","_20155","_23379",0],"놓":["_16244","_20171","_23837",0],"뇨":["_16135","_20596",0,0],"뇽":["_16174","_20724","_23379",0],"누":["_16137","_20756",0,0],"눅":["_16209","_20819","_21836",0],"눕":["_16254","_20809","_23059",0],"느":["_16136","_21421",0,0],"는":["_16153","_21543","_22066",0],"늘":["_16191","_21545","_22366",0],"늠":["_16175","_21544","_22983",0],"늡":["_16256","_21548","_23058",0],"늦":["_16175","_21544","_23455",0],"늬":["_16139","_21552",0,0],"니":["_16131","_21658",0,0],"닌":["_16147","_21748","_22064",0],"님":["_16170","_21749","_22981",0],"닙":["_16222","_21753","_23056",0],"다":["_16268","_18410",0,0],"닥":["_16338","_18494","_21799",0],"단":["_16284","_18417","_22024",0],"달":["_16323","_18439","_22330",0],"닭":["_16323","_18439","_22407",["_22407a","_22407z"]],"답":["_16359","_18472","_23022",0],"대":["_16272","_18586",0,0],"댑":["_16363","_18653","_22987",0],"더":["_16269","_19118",0,0],"던":["_16285","_19133","_21988",0],"덜":["_16324","_19167","_22294",0],"덟":["_16324","_19167","_22526",["_22526a","_22526z"]],"덥":["_16360","_19220","_22986",0],"뎌":["_16270","_19573",0,0],"뎡":["_16375","_19658","_23308",0],"도":["_16274","_20028",0,0],"독":["_16349","_20104","_21776",0],"돌":["_16329","_20074","_22307",0],"돕":["_16394","_20140","_22999",0],"동":["_16313","_20156","_23321",0],"돼":["_16280","_20420",0,0],"됍":["_16399","_20371","_22994",0],"되":["_16279","_20569",0,0],"될":["_16334","_20493","_22300",0],"됩":["_16398","_20520","_22992",0],"두":["_16277","_20757",0,0],"둘":["_16329","_20790","_22307",0],"둡":["_16394","_20810","_22999",0],"뒤":["_16283","_21147",0,0],"뒵":["_16402","_21171","_22993",0],"드":["_16276","_21421",0,0],"든":["_16293","_21427","_22044",0],"들":["_16331","_21441","_22343",0],"듭":["_16396","_21493","_23035",0],"등":["_16315","_21504","_23357",0],"디":["_16271","_21658",0,0],"딤":["_16310","_21666","_22966",0],"따":["_16408","_18557",0,0],"땁":["_16489","_18563","_22996",0],"때":["_16412","_18587",0,0],"땝":["_16493","_18652","_22998",0],"떠":["_16409","_19119",0,0],"떡":["_16472","_19255","_21774",0],"떤":["_16425","_19134","_21999",0],"떨":["_16459","_19168","_22305",0],"떫":["_16459","_19168","_22536",["_22536a","_22536z"]],"떱":["_16490","_19221","_22997",0],"뗘":["_16410","_19574",0,0],"뗭":["_16506","_19659","_23319",0],"또":["_16414","_20029",0,0],"똥":["_16450","_20168","_23352",0],"뙈":["_16420","_20318",0,0],"뙤":["_16419","_20467",0,0],"뙬":["_16467","_20494","_22300",0],"뚜":["_16417","_20758",0,0],"뚤":["_16464","_20846","_22338",0],"뚫":["_16516","_20891","_22878",["_22878a","_22878z"]],"뚭":["_16525","_20848","_23030",0],"뚷":["_16516","_20891","_23809",0],"뜨":["_16416","_21421",0,0],"뜬":["_16431","_21484","_22048",0],"뜰":["_16501","_21486","_22347",0],"띄":["_16419","_21552",0,0],"띕":["_16529","_21575","_22992",0],"띠":["_16411","_21657",0,0],"띰":["_16447","_21667","_22922",0],"라":["_16539","_18542",0,0],"락":["_16602","_18496","_21779",0],"란":["_16555","_18419","_22004",0],"람":["_16575","_18430","_22927",0],"랍":["_16620","_18474","_23002",0],"래":["_16543","_18588",0,0],"랩":["_16624","_18654","_23004",0],"러":["_16540","_19120",0,0],"럼":["_16576","_19152","_22928",0],"럽":["_16621","_19222","_23003",0],"레":["_16544","_19347",0,0],"렙":["_16625","_19456","_23004",0],"려":["_16541","_19575",0,0],"련":["_16557","_19590","_22005",0],"렵":["_16622","_19677","_23003",0],"렸":["_16628","_19737","_23251",0],"령":["_16634","_19660","_23325",0],"례":["_16544","_19802",0,0],"롑":["_16625","_19911","_23004",0],"로":["_16545","_20030",0,0],"록":["_16611","_20106","_21782",0],"롤":["_16595","_20076","_22313",0],"롭":["_16656","_20142","_23005",0],"롸":["_16549","_20189",0,0],"료":["_16546","_20599",0,0],"룝":["_16658","_20711","_23005",0],"루":["_16548","_20759",0,0],"룩":["_16611","_20821","_21782",0],"룬":["_16639","_20771","_22027",0],"룹":["_16656","_20811","_23005",0],"류":["_16548","_21261",0,0],"륩":["_16658","_21313","_23005",0],"르":["_16547","_21422",0,0],"른":["_16562","_21428","_22045",0],"를":["_16638","_21442","_22344",0],"름":["_16582","_21435","_22961",0],"릅":["_16657","_21494","_23036",0],"리":["_16542","_21656",0,0],"린":["_16558","_21663","_22005",0],"림":["_16578","_21669","_22928",0],"립":["_16623","_21693","_23003",0],"마":["_16670","_18412",0,0],"막":["_16730","_18497","_21762",0],"만":["_16685","_18420","_21987",0],"많":["_16745","_18486","_22143",["_22143a","_22143z"]],"맏":["_16704","_18431","_22218",0],"말":["_16718","_18442","_22293",0],"맙":["_16745","_18475","_22985",0],"맞":["_16704","_18431","_23382",0],"맣":["_16763","_18552","_23764",0],"머":["_16671","_19121",0,0],"먹":["_16731","_19257","_21763",0],"먼":["_16686","_19136","_21988",0],"멀":["_16719","_19170","_22294",0],"멈":["_16705","_19153","_22911",0],"멉":["_16746","_19223","_22986",0],"멍":["_16759","_19206","_23308",0],"메":["_16674","_19348",0,0],"멥":["_16749","_19457","_23042",0],"며":["_16671","_19576",0,0],"면":["_16687","_19591","_21988",0],"몁":["_16747","_19678","_22986",0],"명":["_16760","_19661","_23308",0],"모":["_16675","_20031",0,0],"목":["_16736","_20104","_21776",0],"몸":["_16709","_20059","_22924",0],"몹":["_16777","_20140","_22999",0],"못":["_16787","_20089","_23149",0],"뫠":["_16681","_20317",0,0],"무":["_16678","_20757",0,0],"문":["_16756","_20770","_22026",0],"뭅":["_16777","_20810","_22999",0],"뭉":["_16709","_20869","_23321",0],"므":["_16677","_21421",0,0],"믄":["_16691","_21427","_22044",0],"믈":["_16755","_21441","_22343",0],"믜":["_16680","_21552",0,0],"미":["_16672","_21656",0,0],"믹":["_16733","_21704","_21763",0],"민":["_16688","_21662","_21988",0],"밀":["_16721","_21674","_22294",0],"밉":["_16748","_21692","_22986",0],"밑":["_16721","_21674","_23612",0],"바":["_16791","_18542",0,0],"박":["_16849","_18538","_21809",0],"반":["_16806","_18531","_22041",0],"받":["_16823","_18532","_22265",0],"발":["_16836","_18533","_22340",0],"밝":["_16836","_18533","_22418",["_22418a","_22418z"]],"밟":["_16836","_18533","_22572",["_22572a","_22572z"]],"밥":["_16866","_18536","_23032",0],"방":["_16879","_18535","_23354",0],"배":["_16794","_18589",0,0],"백":["_16853","_18711","_21811",0],"뱁":["_16870","_18709","_23034",0],"버":["_16792","_19268",0,0],"번":["_16807","_19269","_22042",0],"범":["_16824","_19270","_22958",0],"법":["_16867","_19274","_23033",0],"베":["_16795","_19349",0,0],"벱":["_16870","_19528","_23034",0],"벼":["_16792","_19723",0,0],"변":["_16808","_19724","_22042",0],"별":["_16838","_19726","_22341",0],"볍":["_16868","_19729","_23033",0],"볐":["_16873","_19749","_23282",0],"보":["_16796","_20032",0,0],"복":["_16857","_20107","_21801",0],"볶":["_16828","_20062","_21876",0],"봅":["_16900","_20143","_23024",0],"부":["_16799","_20902",0,0],"분":["_16877","_20772","_22030",0],"불":["_16841","_20792","_22332",0],"붑":["_16900","_20812","_23024",0],"붙":["_16841","_20792","_23650",0],"브":["_16798","_21421",0,0],"븐":["_16812","_21429","_22047",0],"블":["_16876","_21443","_22346",0],"븜":["_16829","_21436","_22963",0],"븝":["_16901","_21495","_23038",0],"비":["_16793","_21656",0,0],"빕":["_16869","_21719","_23033",0],"빠":["_16914","_18411",0,0],"빡":["_16972","_18498","_21788",0],"빧":["_16946","_18432","_22244",0],"빨":["_16959","_18443","_22319",0],"빱":["_16989","_18476","_23011",0],"뻐":["_16915","_19122",0,0],"뻔":["_16930","_19137","_22014",0],"뻠":["_16947","_19154","_22937",0],"뻬":["_16918","_19350",0,0],"뼈":["_16915","_19577",0,0],"뼐":["_16961","_19626","_22320",0],"뼜":["_16996","_19739","_23260",0],"뽀":["_16919","_20029",0,0],"뽂":["_16951","_20063","_21857",0],"뽑":["_17030","_20144","_23005",0],"뿌":["_16922","_20760",0,0],"뿐":["_17000","_20773","_22027",0],"쁘":["_16921","_21422",0,0],"쁜":["_16935","_21452","_22045",0],"쁠":["_16999","_21454","_22344",0],"쁨":["_16952","_21453","_22961",0],"삐":["_16916","_21659",0,0],"사":["_17044","_18407",0,0],"산":["_17060","_18522","_22024",0],"살":["_17098","_18524","_22330",0],"삶":["_17098","_18524","_22484",["_22484a","_22484z"]],"삼":["_17082","_18523","_22947",0],"삽":["_17136","_18527","_23022",0],"상":["_17129","_18526","_23344",0],"새":["_17048","_18591",0,0],"색":["_17117","_18679","_21764",0],"샙":["_17140","_18657","_22987",0],"생":["_17133","_18646","_23309",0],"서":["_17045","_19123",0,0],"선":["_17061","_19138","_22025",0],"설":["_17099","_19172","_22331",0],"섭":["_17137","_19225","_23023",0],"성":["_17130","_19208","_23345",0],"세":["_17049","_19351",0,0],"센":["_17065","_19369","_21989",0],"셉":["_17141","_19459","_22987",0],"셋":["_17081","_19423","_23137",0],"셔":["_17046","_19578",0,0],"션":["_17062","_19593","_21988",0],"셥":["_17138","_19680","_22986",0],"소":["_17050","_20033",0,0],"속":["_17120","_20109","_21802",0],"손":["_17066","_20049","_22031",0],"솝":["_17169","_20145","_23025",0],"쇼":["_17051","_20602",0,0],"숍":["_17170","_20714","_23025",0],"수":["_17053","_20761",0,0],"순":["_17069","_20774","_22033",0],"숨":["_17091","_20784","_22952",0],"숩":["_17172","_20814","_23027",0],"쉬":["_17059","_21234",0,0],"쉽":["_17178","_21230","_23043",0],"스":["_17052","_21421",0,0],"슨":["_17068","_21426","_22032",0],"슬":["_17106","_21440","_22334",0],"슴":["_17090","_21433","_22951",0],"습":["_17171","_21492","_23026",0],"시":["_17047","_21658",0,0],"신":["_17063","_21660","_22050",0],"실":["_17101","_21672","_22349",0],"싫":["_17155","_21730","_22889",["_22889a","_22889z"]],"십":["_17139","_21690","_23041",0],"싷":["_17155","_21723","_23822",0],"싸":["_17185","_18411",0,0],"싼":["_17201","_18418","_21998",0],"쌀":["_17235","_18440","_22304",0],"쌔":["_17189","_18592",0,0],"쌕":["_17252","_18680","_21775",0],"쌩":["_17285","_18647","_23320",0],"써":["_17186","_19124",0,0],"썹":["_17267","_19226","_22997",0],"썽":["_17282","_19209","_23319",0],"쎄":["_17190","_19352",0,0],"쎈":["_17206","_19370","_22000",0],"쎠":["_17187","_19579",0,0],"쎤":["_17203","_19594","_21999",0],"쏘":["_17191","_20034",0,0],"쏙":["_17257","_20110","_21776",0],"쑤":["_17194","_20762",0,0],"쓰":["_17193","_21421",0,0],"쓴":["_17208","_21427","_22044",0],"쓸":["_17278","_21441","_22343",0],"씀":["_17228","_21434","_22960",0],"씁":["_17303","_21493","_23035",0],"씨":["_17188","_21657",0,0],"씩":["_17251","_21703","_21774",0],"씰":["_17238","_21673","_22305",0],"씹":["_17269","_21691","_22997",0],"아":["_17316","_18412",0,0],"악":["_17376","_18497","_21762",0],"안":["_17331","_18420","_21987",0],"앉":["_17350","_18431","_22068",["_22068a","_22068z"]],"않":["_17391","_18486","_22143",["_22143a","_22143z"]],"압":["_17391","_18475","_22985",0],"앚":["_17350","_18431","_23382",0],"앞":["_17350","_18431","_23689",0],"앟":["_17409","_18552","_23764",0],"애":["_17319","_18589",0,0],"앱":["_17395","_18659","_23042",0],"야":["_17316","_18766",0,0],"약":["_17376","_18851","_21762",0],"얍":["_17391","_18829","_22985",0],"양":["_17404","_18818","_23307",0],"어":["_17317","_19302",0,0],"억":["_17377","_19261","_21763",0],"얼":["_17365","_19174","_22294",0],"업":["_17392","_19227","_22986",0],"없":["_17392","_19227","_23061",["_23061a","_23061z"]],"엇":["_17346","_19192","_23136",0],"었":["_17397","_19287","_23234",0],"에":["_17320","_19353",0,0],"엡":["_17395","_19461","_23042",0],"여":["_17317","_19757",0,0],"연":["_17333","_19595","_21988",0],"열":["_17366","_19629","_22294",0],"엽":["_17393","_19682","_22986",0],"영":["_17406","_19665","_23308",0],"옆":["_17352","_19612","_23690",0],"예":["_17320","_19808",0,0],"옙":["_17395","_19916","_23042",0],"오":["_17321","_20035",0,0],"올":["_17369","_20081","_22307",0],"옮":["_17369","_20081","_22461",["_22461a","_22461z"]],"옴":["_17355","_20066","_22924",0],"옵":["_17423","_20147","_22999",0],"옷":["_17433","_20096","_23149",0],"와":["_17325","_20292",0,0],"완":["_17339","_20282","_21993",0],"왑":["_17426","_20287","_22991",0],"외":["_17326","_20571",0,0],"욀":["_17372","_20563","_22300",0],"욉":["_17427","_20566","_22992",0],"요":["_17322","_20604",0,0],"욥":["_17425","_20716","_22999",0],"용":["_17357","_20732","_23321",0],"우":["_17324","_20757",0,0],"움":["_17355","_20780","_22924",0],"웁":["_17423","_20810","_22999",0],"워":["_17329","_20906",0,0],"원":["_17343","_20911","_21995",0],"웝":["_17430","_20936","_22993",0],"위":["_17330","_21255",0,0],"윕":["_17431","_21212","_22993",0],"유":["_17324","_21259",0,0],"윱":["_17425","_21312","_22999",0],"으":["_17323","_21421",0,0],"은":["_17337","_21427","_22044",0],"을":["_17401","_21441","_22343",0],"읊":["_17401","_21441","_22806",["_22806a","_22806z"]],"음":["_17356","_21434","_22960",0],"읍":["_17424","_21493","_23035",0],"읖":["_17356","_21434","_23739",0],"의":["_17326","_21646",0,0],"읩":["_17427","_21617","_22992",0],"이":["_17318","_21656",0,0],"익":["_17379","_21704","_21763",0],"인":["_17334","_21662","_21988",0],"일":["_17367","_21674","_22294",0],"읽":["_17367","_21674","_22372",["_22372a","_22372z"]],"임":["_17353","_21668","_22911",0],"입":["_17394","_21692","_22986",0],"있":["_17399","_21710","_23234",0],"자":["_17437","_18541",0,0],"작":["_17502","_18499","_21826",0],"잠":["_17474","_18433","_22974",0],"잡":["_17524","_18477","_23049",0],"장":["_17518","_18466","_23371",0],"재":["_17441","_18722",0,0],"잼":["_17478","_18714","_22912",0],"잽":["_17528","_18718","_22987",0],"저":["_17438","_19125",0,0],"적":["_17503","_19262","_21827",0],"전":["_17454","_19141","_22052",0],"절":["_17490","_19175","_22358",0],"젊":["_17490","_19175","_22506",["_22506a","_22506z"]],"점":["_17475","_19158","_22975",0],"접":["_17525","_19228","_23050",0],"제":["_17442","_19354",0,0],"젭":["_17529","_19462","_22987",0],"져":["_17439","_19580",0,0],"졉":["_17526","_19683","_22986",0],"조":["_17443","_20036",0,0],"좁":["_17572","_20148","_22999",0],"종":["_17480","_20164","_23321",0],"좋":["_17560","_20180","_23778",0],"주":["_17446","_20761",0,0],"줄":["_17496","_20882","_22307",0],"줌":["_17482","_20880","_22924",0],"줍":["_17574","_20885","_22999",0],"중":["_17482","_20884","_23321",0],"즈":["_17445","_21421",0,0],"즙":["_17573","_21526","_23035",0],"지":["_17440","_21656",0,0],"직":["_17505","_21744","_21828",0],"진":["_17456","_21737","_22053",0],"질":["_17492","_21739","_22359",0],"짐":["_17477","_21738","_22976",0],"집":["_17527","_21742","_23051",0],"짜":["_17589","_18411",0,0],"짝":["_17652","_18495","_21773",0],"짤":["_17639","_18440","_22304",0],"짧":["_17639","_18440","_22535",["_22535a","_22535z"]],"짭":["_17670","_18473","_22996",0],"짱":["_17685","_18462","_23318",0],"째":["_17593","_18592",0,0],"쨉":["_17674","_18658","_22998",0],"쩌":["_17590","_19126",0,0],"쩐":["_17606","_19142","_21999",0],"쩔":["_17640","_19176","_22305",0],"쩜":["_17626","_19159","_22922",0],"쩝":["_17671","_19229","_22997",0],"쩨":["_17594","_19355",0,0],"쪄":["_17591","_19581",0,0],"쪼":["_17595","_20034",0,0],"쪽":["_17661","_20105","_21801",0],"쫍":["_17716","_20141","_23024",0],"쭈":["_17598","_20762",0,0],"쯔":["_17597","_21421",0,0],"찌":["_17592","_21657",0,0],"찍":["_17655","_21703","_21774",0],"찐":["_17608","_21661","_21999",0],"찜":["_17628","_21667","_22922",0],"차":["_17730","_18413",0,0],"착":["_17794","_18500","_21779",0],"참":["_17767","_18434","_22927",0],"찹":["_17819","_18478","_23002",0],"창":["_17813","_18467","_23324",0],"채":["_17734","_18593",0,0],"책":["_17798","_18682","_21781",0],"챕":["_17823","_18660","_23004",0],"처":["_17731","_19127",0,0],"천":["_17747","_19143","_22005",0],"철":["_17782","_19177","_22311",0],"첨":["_17768","_19160","_22928",0],"첩":["_17820","_19230","_23003",0],"첫":["_17762","_19195","_23153",0],"청":["_17814","_19213","_23325",0],"체":["_17735","_19356",0,0],"쳅":["_17824","_19464","_23004",0],"쳐":["_17732","_19582",0,0],"쳡":["_17821","_19685","_23003",0],"쳤":["_17827","_19745","_23251",0],"초":["_17736","_20037",0,0],"촘":["_17773","_20068","_22956",0],"촙":["_17857","_20149","_23031",0],"추":["_17739","_20763",0,0],"축":["_17838","_20842","_21808",0],"춥":["_17866","_20841","_23031",0],"츠":["_17738","_21501",0,0],"치":["_17733","_21656",0,0],"칙":["_17797","_21705","_21780",0],"친":["_17749","_21663","_22005",0],"침":["_17770","_21669","_22928",0],"칩":["_17822","_21693","_23003",0],"카":["_17874","_18540",0,0],"칵":["_17941","_18520","_21809",0],"칸":["_17890","_18513","_22041",0],"칼":["_17927","_18515","_22340",0],"캄":["_17911","_18514","_22957",0],"캅":["_17963","_18518","_23032",0],"캐":["_17877","_18594",0,0],"캡":["_17967","_18700","_23034",0],"커":["_17875","_19128",0,0],"컥":["_17942","_19299","_21810",0],"컵":["_17964","_19297","_23033",0],"케":["_17878","_19357",0,0],"켜":["_17875","_19583",0,0],"켱":["_17960","_19751","_23355",0],"켸":["_17878","_19812",0,0],"코":["_17879","_20038",0,0],"콕":["_17947","_20114","_21806",0],"콖":["_17916","_20069","_21881",0],"콜":["_17932","_20084","_22337",0],"콠":["_17932","_20084","_22646",["_22646a","_22646z"]],"콧":["_18002","_20099","_23189",0],"콰":["_17883","_20192",0,0],"쾁":["_17994","_20246","_23044",0],"쾌":["_17886","_20322",0,0],"쿄":["_17880","_20607",0,0],"쿠":["_17882","_20764",0,0],"쿡":["_17950","_20825","_21805",0],"퀴":["_17889","_21190",0,0],"큅":["_18000","_21187","_23043",0],"크":["_17881","_21420",0,0],"큰":["_17897","_21472","_22034",0],"클":["_17933","_21474","_22336",0],"큼":["_17918","_21473","_22953",0],"큽":["_17992","_21498","_23028",0],"키":["_17876","_21656",0,0],"킨":["_17893","_21714","_22042",0],"킬":["_17930","_21716","_22341",0],"킴":["_17914","_21715","_22958",0],"킵":["_17966","_21719","_23033",0],"타":["_18005","_18542",0,0],"탈":["_18055","_18441","_22370",0],"탑":["_18086","_18474","_23002",0],"태":["_18009","_18588",0,0],"터":["_18006","_19322",0,0],"턴":["_18022","_19144","_22005",0],"털":["_18056","_19179","_22311",0],"턻":["_18056","_19179","_22542",["_22542a","_22542z"]],"텁":["_18087","_19231","_23003",0],"테":["_18010","_19358",0,0],"텝":["_18091","_19466","_23004",0],"텨":["_18007","_19777",0,0],"텹":["_18088","_19686","_23003",0],"텽":["_18100","_19669","_23325",0],"토":["_18011","_20030",0,0],"톡":["_18077","_20106","_21782",0],"톱":["_18122","_20142","_23005",0],"통":["_18047","_20158","_23327",0],"퇘":["_18017","_20319",0,0],"퇴":["_18016","_20468",0,0],"퇼":["_18064","_20495","_22315",0],"투":["_18014","_20765",0,0],"트":["_18013","_21422",0,0],"튼":["_18028","_21428","_22045",0],"틀":["_18104","_21442","_22344",0],"틉":["_18123","_21494","_23036",0],"티":["_18008","_21656",0,0],"틱":["_18071","_21705","_21780",0],"팀":["_18044","_21669","_22928",0],"팁":["_18089","_21693","_23003",0],"파":["_18136","_18412",0,0],"팍":["_18205","_18497","_21762",0],"팓":["_18175","_18431","_22218",0],"팝":["_18222","_18475","_22985",0],"퍼":["_18137","_19119",0,0],"펀":["_18153","_19145","_21988",0],"펌":["_18176","_19162","_22911",0],"펍":["_18223","_19232","_22986",0],"페":["_18141","_19359",0,0],"펜":["_18157","_19377","_21989",0],"펩":["_18227","_19467","_23042",0],"펴":["_18138","_19574",0,0],"펼":["_18193","_19635","_22294",0],"폈":["_18231","_19747","_23234",0],"포":["_18142","_20039",0,0],"폮":["_18182","_20059","_21851",0],"폰":["_18159","_20044","_22001",0],"폽":["_18263","_20140","_22999",0],"표":["_18143","_20608",0,0],"푭":["_18265","_20709","_22999",0],"푸":["_18145","_20758",0,0],"푼":["_18244","_20770","_22026",0],"풀":["_18198","_20790","_22307",0],"품":["_18182","_20780","_22924",0],"풉":["_18263","_20810","_22999",0],"프":["_18144","_21421",0,0],"픈":["_18160","_21427","_22044",0],"플":["_18243","_21441","_22343",0],"픔":["_18183","_21434","_22960",0],"피":["_18139","_21656",0,0],"필":["_18194","_21674","_22294",0],"핍":["_18225","_21692","_22986",0],"핑":["_18239","_21686","_23308",0],"하":["_18276","_18413",0,0],"학":["_18339","_18501","_21791",0],"한":["_18292","_18424","_22016",0],"할":["_18326","_18446","_22322",0],"핥":["_18326","_18446","_22707",["_22707a","_22707z"]],"합":["_18357","_18479","_23014",0],"항":["_18372","_18468","_23336",0],"핱":["_18326","_18446","_23640",0],"해":["_18280","_18595",0,0],"햅":["_18361","_18661","_23016",0],"햐":["_18276","_18767",0,0],"햡":["_18357","_18833","_23014",0],"향":["_18372","_18822","_23336",0],"허":["_18277","_19129",0,0],"혀":["_18278","_19584",0,0],"협":["_18359","_19688","_23015",0],"형":["_18374","_19671","_23337",0],"호":["_18282","_20040",0,0],"홉":["_18393","_20151","_23017",0],"화":["_18286","_20193",0,0],"확":["_18351","_20256","_21795",0],"홥":["_18396","_20247","_23018",0],"회":["_18287","_20472",0,0],"획":["_18352","_20535","_21796",0],"횝":["_18397","_20526","_23019",0],"후":["_18285","_20766",0,0],"훅":["_18348","_20826","_21794",0],"훕":["_18393","_20816","_23017",0],"휘":["_18291","_21149",0,0],"휠":["_18347","_21161","_22328",0],"휩":["_18401","_21173","_23020",0],"흐":["_18284","_21423",0,0],"흔":["_18299","_21430","_22046",0],"흠":["_18319","_21437","_22962",0],"흡":["_18394","_21497","_23037",0],"흩":["_18369","_21444","_23663",0],"히":["_18279","_21656",0,0],"힙":["_18360","_21695","_23015",0],"힣":["_18381","_21729","_23794",0]}}, GBOX = PRON_GLY.box;
  /* ═════════ 100단계: Unit 7 · Basic Pronunciation Rules (Linking Sounds · Double Batchim · The Sound of ㅎ · Review) ═════════
     짧은 영어 설명 → 큰 글자 → 음성 비교 → 직접 해 보기 → 짧은 확인. 철자(Written)는 늘 그대로 두고,
     그 아래 발음 그림(Sounds like)에서 자음이 움직이거나 사라지거나 합쳐짐. 움직이는 자음은 같은 색(산호색)을 끝까지 유지.
     소리: 자연 발음 = 발음 표기 그대로(예: 보끔밥)를 읽음 (선생님 녹음이 있으면 녹음, 없으면 기기 음성),
           끊어 읽기 = 철자의 음절을 하나씩 따로 읽고 사이를 띄움 (일부러 만든 비교용 시범) */
  /* 104단계: 위·아래로 밀기 (손가락 · 마우스 끌기 · 휠 · 화살표 키). 끌기 조각·고르기 조각 위에서 시작하면 밀기 아님.
     화면 안이 길어 스크롤이 남아 있으면 먼저 스크롤 */
  function Swipe(el, o, offs) {
    const NO = '.pt.drag, .pt.pick, .pt.target, input, textarea, [data-noswipe]';
    let st = null;
    const canScroll = (dir) => { const sc = o.scroller && o.scroller(); if (!sc) return false; return dir > 0 ? sc.scrollTop + sc.clientHeight < sc.scrollHeight - 2 : sc.scrollTop > 2; };
    const start = (x, y, target) => { if (target && target.closest && target.closest(NO)) { st = null; return; } st = { x, y, t: Date.now(), dy: 0, on: false, dead: false }; };
    const move = (x, y, ev) => {
      if (!st || st.dead) return;
      const dx = x - st.x, dy = y - st.y;
      if (!st.on) {
        if (Math.abs(dy) < 10 && Math.abs(dx) < 10) return;
        if (Math.abs(dx) > Math.abs(dy) || canScroll(dy < 0 ? 1 : -1)) { st.dead = true; return; }
        st.on = true;
      }
      st.dy = dy; if (ev && ev.cancelable) ev.preventDefault();
      o.drag(dy * 0.55);
    };
    const end = () => {
      if (!st) return; const s2 = st; st = null; if (!s2.on) return;
      const v = Math.abs(s2.dy) / Math.max(1, Date.now() - s2.t);
      if (s2.dy < -70 || (s2.dy < -25 && v > 0.45)) o.next(); else if (s2.dy > 70 || (s2.dy > 25 && v > 0.45)) o.prev(); else o.cancel();
      if (Math.abs(s2.dy) > 8) { const kill = (e) => { e.stopPropagation(); e.preventDefault(); }; el.addEventListener('click', kill, true); setTimeout(() => el.removeEventListener('click', kill, true), 60); }
    };
    const add = (t, ev, f, op) => { t.addEventListener(ev, f, op); offs.push(() => t.removeEventListener(ev, f, op)); };
    add(el, 'touchstart', (e) => { if (e.touches.length === 1) start(e.touches[0].clientX, e.touches[0].clientY, e.target); else st = null; }, { passive: true });
    add(el, 'touchmove', (e) => { if (e.touches.length === 1) move(e.touches[0].clientX, e.touches[0].clientY, e); }, { passive: false });
    add(el, 'touchend', end); add(el, 'touchcancel', () => { st = null; o.cancel(); });
    add(el, 'pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0) start(e.clientX, e.clientY, e.target); });
    add(window, 'pointermove', (e) => { if (e.pointerType === 'mouse' && st) move(e.clientX, e.clientY, e); });
    add(window, 'pointerup', (e) => { if (e.pointerType === 'mouse') end(); });
    let acc = 0, lastW = 0, cool = 0;
    add(el, 'wheel', (e) => {
      const dir = e.deltaY > 0 ? 1 : -1; if (canScroll(dir)) return;
      e.preventDefault(); const t = Date.now(); if (t < cool) return;
      if (t - lastW > 260) acc = 0; lastW = t; acc += e.deltaY;
      if (Math.abs(acc) > 60) { cool = t + 650; acc = 0; if (dir > 0) o.next(); else o.prev(); }
    }, { passive: false });
    add(document, 'keydown', (e) => {
      if (!el.isConnected || (e.target && /input|textarea/i.test(e.target.tagName))) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); o.next(); } else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); o.prev(); }
    });
  }
  const Pron = (() => {
    const SPLIT = { 'ㄳ': ['ㄱ', 'ㅅ'], 'ㄵ': ['ㄴ', 'ㅈ'], 'ㄶ': ['ㄴ', 'ㅎ'], 'ㄺ': ['ㄹ', 'ㄱ'], 'ㄻ': ['ㄹ', 'ㅁ'], 'ㄼ': ['ㄹ', 'ㅂ'], 'ㄽ': ['ㄹ', 'ㅅ'], 'ㄾ': ['ㄹ', 'ㅌ'], 'ㄿ': ['ㄹ', 'ㅍ'], 'ㅀ': ['ㄹ', 'ㅎ'], 'ㅄ': ['ㅂ', 'ㅅ'] };
    const VV = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅣ', VH = 'ㅗㅛㅜㅠㅡ';
    const CHECK_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const ko = (t) => `<span lang="ko">${esc(t)}</span>`;
    const kb = (t) => String(t).replace(/\{([^}]+)\}/g, (m, a) => `<b lang="ko">${esc(a)}</b>`);      // 설명 속 {한국어}
    /* ───────── 예시: w 철자 · p 발음 · ops 움직임 ─────────
       link i(→i+1) [second: 겹받침의 두 번째만, to: 옮긴 뒤 바뀌는 소리] · split i · drop i [which: 0 첫째 / 1 둘째 / 'all'] · keep i (겹받침에서 하나만 남기고 나머지는 흐려짐)
       merge i (i의 받침 + i+1의 첫소리 → into) · morph i (남은 받침의 소리 표시, 예: ㅍ→ㅂ) · note: 옆에 붙는 작은 참고 */
    const E = {
      '볶음밥': { p: '보끔밥', ops: [['link', 0]], cap: '{ㄲ} moves as one sound into the empty {ㅇ} spot.' },
      '국이': { p: '구기', ops: [['link', 0]] },
      '외국은': { p: '외구근', ops: [['link', 1]], cap: 'The last {ㄱ} links to {은}.' },
      '밥을': { p: '바블', ops: [['link', 0]] },
      '먹어요': { p: '머거요', ops: [['link', 0]] },
      '옷이': { p: '오시', ops: [['link', 0]], cap: 'The written {ㅅ} moves to the next syllable.' },
      '집에': { p: '지베', ops: [['link', 0]] },
      '외국인': { p: '외구긴', ops: [['link', 1]] },
      '떡볶이': { p: '떡뽀끼', ops: [['link', 1]], tense: 1 },
      '군인': { p: '구닌', ops: [['link', 0]] },
      '한국인': { p: '한구긴', ops: [['link', 1]] },
      '독일': { p: '도길', ops: [['link', 0]] },
      '밑에': { p: '미테', ops: [['link', 0]] },
      '단어': { p: '다너', ops: [['link', 0]] },
      '직업': { p: '지겁', ops: [['link', 0]] },
      '발음': { p: '바름', ops: [['link', 0]] },
      '한국어': { p: '한구거', ops: [['link', 1]] },
      '음악': { p: '으막', ops: [['link', 0]] },
      '꽃이': { p: '꼬치', ops: [['link', 0]] },
      // 겹받침: 단어 끝 · 자음 앞 (하나만 들림)
      '닭': { p: '닥', ops: [['split', 0], ['drop', 0, 0]] },
      '삶': { p: '삼', ops: [['split', 0], ['drop', 0, 0]] },
      '읊다': { p: '읍따', ops: [['split', 0], ['drop', 0, 0], ['morph', 0, 'ㅂ']], tense: 1, cap: 'At the bottom, {ㅍ} sounds like {ㅂ}.' },
      '넋': { p: '넉', ops: [['split', 0], ['drop', 0, 1]] },
      '앉다': { p: '안따', ops: [['split', 0], ['drop', 0, 1]], tense: 1 },
      '여덟': { p: '여덜', ops: [['split', 1], ['drop', 1, 1]] },
      '외곬': { p: '외골', ops: [['split', 1], ['drop', 1, 1]] },
      '핥다': { p: '할따', ops: [['split', 0], ['drop', 0, 1]], tense: 1 },
      '값': { p: '갑', ops: [['split', 0], ['drop', 0, 1]] },
      '밟다': { p: '밥따', ops: [['split', 0], ['drop', 0, 0]], tense: 1 },
      '읽고': { p: '일꼬', ops: [['split', 0], ['drop', 0, 1]], tense: 1 },
      // 겹받침 + 모음: 첫째는 남고 둘째가 옮겨 감
      '읽어요': { p: '일거요', ops: [['split', 0], ['link', 0, 1]] },
      '닭이': { p: '달기', ops: [['split', 0], ['link', 0, 1]] },
      '앉아요': { p: '안자요', ops: [['split', 0], ['link', 0, 1]] },
      '젊어요': { p: '절머요', ops: [['split', 0], ['link', 0, 1]] },
      '넓어요': { p: '널버요', ops: [['split', 0], ['link', 0, 1]] },
      '핥아요': { p: '할타요', ops: [['split', 0], ['link', 0, 1]] },
      '읊어요': { p: '을퍼요', ops: [['split', 0], ['link', 0, 1]] },
      '밟아요': { p: '발바요', ops: [['split', 0], ['link', 0, 1]] },
      '긁어요': { p: '글거요', ops: [['split', 0], ['link', 0, 1]] },
      '값이': { p: '갑씨', ops: [['split', 0], ['link', 0, 1, 'ㅆ']], cap: '{ㅂ} stays. {ㅅ} moves and sounds like {ㅆ}.' },
      '없어요': { p: '업써요', ops: [['split', 0], ['link', 0, 1, 'ㅆ']], cap: '{ㅂ} stays. {ㅅ} moves and sounds like {ㅆ}.' },
      '밝아요': { p: '발가요', ops: [['split', 0], ['link', 0, 1]] },
      // ㅎ이 사라짐
      '좋아요': { p: '조아요', ops: [['drop', 0, 'all']] },
      '좋아하다': { p: '조아하다', ops: [['drop', 0, 'all']], cap: 'Only the {ㅎ} in {좋} disappears. {하} keeps its {ㅎ}.' },
      '놓아요': { p: '노아요', ops: [['drop', 0, 'all']] },
      '많아요': { p: '마나요', ops: [['split', 0], ['drop', 0, 1], ['link', 0]], cap: '{ㄶ} splits. {ㅎ} fades, and {ㄴ} links to the vowel.' },
      '싫어요': { p: '시러요', ops: [['split', 0], ['drop', 0, 1], ['link', 0]], cap: '{ㅀ} splits. {ㅎ} fades, and {ㄹ} links to the vowel.' },
      '넣어요': { p: '너어요', ops: [['drop', 0, 'all']] },
      // ㅎ + 자음 → 거센소리
      '백화점': { p: '배콰점', ops: [['merge', 0, 'ㅋ']], cap: '{ㄱ} + {ㅎ} → {ㅋ}, so {화} sounds like {콰}.' },
      '산책하다': { p: '산채카다', ops: [['merge', 1, 'ㅋ']] },
      // 116단계: 읽기 연습 단어 · 문장 낱말
      '좋아해요': { p: '조아해요', ops: [['drop', 0, 'all']] },
      '교실에서': { p: '교시레서', ops: [['link', 1]] },
      '앉아서': { p: '안자서', ops: [['split', 0], ['link', 0, 1]] },
      '책을': { p: '채글', ops: [['link', 0]] },
      '읽으세요': { p: '일그세요', ops: [['split', 0], ['link', 0, 1]] },
      '백화점에서': { p: '배콰저메서', ops: [['merge', 0, 'ㅋ'], ['link', 2]] },
      '쇼핑하는': { p: '쇼핑하는', ops: [] },
      '것을': { p: '거슬', ops: [['link', 0]] },
      '공원에서': { p: '공워네서', ops: [['link', 1]] },
      '산책해요': { p: '산채캐요', ops: [['merge', 1, 'ㅋ']] },
      '좋다': { p: '조타', ops: [['merge', 0, 'ㅌ']], cap: '{ㅎ} + {ㄷ} → {ㅌ}' },
      '맏형': { p: '마텽', ops: [['merge', 0, 'ㅌ']] },
      '입학': { p: '이팍', ops: [['merge', 0, 'ㅍ']] },
      '좁히다': { p: '조피다', ops: [['merge', 0, 'ㅍ']] },
      '좋지': { p: '조치', ops: [['merge', 0, 'ㅊ']], cap: '{ㅎ} + {ㅈ} → {ㅊ}' },
      '꽂히다': { p: '꼬치다', ops: [['merge', 0, 'ㅊ']] },
      '축하해요': { p: '추카해요', ops: [['merge', 0, 'ㅋ']] },
    };
    const ex = (w) => Object.assign({ w }, E[w]);

    /* ───────── 소리 ───────── */
    let L = null;
    const tts = (t, key) => { setListening(1); return HUB.audio.say({ text: t, lang: 'ko', key, noRec: true }).then((r) => { setListening(-1); return r === true; }); };
    const allRec = (e) => !!VOICE[e.p] && [...e.w].every((c) => !!VOICE[c]);                 // 비교 두 소리를 같은 목소리로: 다 녹음돼 있을 때만 녹음
    const natural = (e, same) => (same && !allRec(e) ? tts(e.p, 'pr:' + e.w) : speak(e.p, 'pr:' + e.w));      // 자연 발음 (발음 표기 그대로)
    async function separate(e) {                                                            // 일부러 끊어 읽기 (비교용 시범)
      const ss = [...e.w], run = L, rec = allRec(e);
      for (let i = 0; i < ss.length; i++) { if (!run || !run.alive) return; await (rec ? speak(ss[i], 'prs:' + e.w + i) : tts(ss[i], 'prs:' + e.w + i)); if (i < ss.length - 1) await run.wait(420); }
    }

    /* ───────── 발음 그림: 음절 블록 속 자모 조각이 움직임 ───────── */
    function slots(v, nf) {
      const k = VV.includes(v) ? 'V' : VH.includes(v) ? 'H' : 'C';
      if (!nf) return k === 'V' ? { cho: [.06, .1, .46, .8], jung: [.5, .05, .44, .9] } : k === 'H' ? { cho: [.2, .03, .6, .5], jung: [.06, .42, .88, .54] } : { cho: [.06, .04, .46, .46], jung: [.08, .06, .9, .9] };
      const s = k === 'V' ? { cho: [.08, .03, .44, .5], jung: [.5, .01, .42, .54] } : k === 'H' ? { cho: [.24, .01, .52, .34], jung: [.08, .25, .84, .32] } : { cho: [.08, .02, .4, .36], jung: [.08, .03, .86, .52] };
      s.jong = nf === 1 ? [[.22, .55, .56, .42]] : [[.08, .57, .42, .4], [.5, .57, .42, .4]];
      return s;
    }
    /* 103단계: 자모 조각 = 실제 글꼴(Gothic A1 Bold)의 음절 부품 그대로 (build/make_glyphs.py → PRON_GLY).
       음절이 바뀌면(받침이 넘어감·빠짐 등) 그 순간의 완성형 음절 모양으로 조각마다 자리·모양이 바뀜 */
    const PAIR = Object.fromEntries(Object.entries(SPLIT).map(([k, v]) => [v.join(''), k]));
    const curCh = (s) => { const js = s.jong.map((t) => t.dataset.t), j = js.length === 2 ? PAIR[js.join('')] : js[0] || ''; return j === undefined ? null : compose([s.cho ? s.cho.dataset.t : 'ㅇ', s.jung.dataset.t, j]); };
    function Vis(box, e, bare, maxB) {
      box.innerHTML = '<div class="pv-blocks"></div><svg class="pv-arrow" aria-hidden="true"></svg>'; box.classList.toggle('bare', !!bare);
      const blocks = box.firstElementChild, svg = box.lastElementChild;
      let uid = 0; const tiles = [];
      const tile = (t, cls) => { const el = h('span', 'pt' + (cls ? ' ' + cls : ''), esc(t)); el.lang = 'ko'; el.dataset.t = t; el.dataset.id = ++uid; box.appendChild(el); tiles.push(el); return el; };
      const S = [...e.w].map((ch) => { const d = decompose(ch); return { ch, cho: tile(d.cho, d.cho === 'ㅇ' ? 'mute' : ''), jung: tile(d.jung, 'v'), jong: d.jong ? (e.sp && SPLIT[d.jong] ? SPLIT[d.jong].map((j) => tile(j, 'pair')) : [tile(d.jong)]) : [] }; });
      const bel = S.map(() => blocks.appendChild(h('i', 'pb')));
      let geo = null;
      function measure() {
        const W = box.clientWidth || 300, n = S.length, gap = bare ? 0 : n > 3 ? 8 : 12;
        const b = Math.max(bare ? 28 : 52, Math.min(maxB || (bare ? 96 : 92), Math.floor((W - 8 - gap * (n - 1)) / n)));
        const x0 = (W - (n * b + (n - 1) * gap)) / 2;
        const fk = (bare ? 1 : 0.8) * b / GBOX[2];
        geo = { b, gap, x0, y0: 8, fk, fx: (b - GBOX[2] * fk) / 2, fy: (b - GBOX[3] * fk) / 2 }; box.style.height = (b + 16) + 'px';
        return geo;
      }
      /* 글꼴 부품 하나를 조각에: 부품 테두리 상자 + 여유(pd) 자리로 옮기고, 모양이 바뀌면 겹쳐서 바꿈 */
      function shape(el, key, i, instant) {
        const { b, gap, x0, y0, fk, fx, fy } = geo, [a0, b0, a1, b1] = PRON_GLY.B[key], pd = Math.max(3, Math.round(b * 0.05));
        const first = !el.dataset.k;
        if (instant || first) el.style.transition = 'none';
        el.style.left = (x0 + i * (b + gap) + fx + a0 * fk - pd).toFixed(1) + 'px'; el.style.top = (y0 + fy + b0 * fk - pd).toFixed(1) + 'px';
        el.style.width = ((a1 - a0) * fk + pd * 2).toFixed(1) + 'px'; el.style.height = ((b1 - b0) * fk + pd * 2).toFixed(1) + 'px'; el.style.setProperty('--pd', pd + 'px'); el.style.fontSize = '';
        if (el.dataset.k !== key && !el.dataset.hold) {      // hold: 자리만 옮기고 모양은 도착한 뒤에 바꿈
          const g = `<svg class="pg" viewBox="${a0} ${b0} ${a1 - a0} ${b1 - b0}" preserveAspectRatio="none" aria-hidden="true"><path d="${PRON_GLY.P[key]}"/></svg>`;
          if (first || instant) el.innerHTML = g;
          else { el.querySelectorAll('svg.pg').forEach((o) => { o.classList.add('out'); setTimeout(() => o.remove(), 520); }); el.insertAdjacentHTML('beforeend', g); const nw = el.lastElementChild; nw.classList.add('out'); void nw.getBoundingClientRect(); nw.classList.remove('out'); }
          el.dataset.k = key;
        }
        if (instant || first) { void el.offsetWidth; el.style.transition = ''; }
      }
      function unshape(el) { if (el.dataset.k) { el.textContent = el.dataset.t; delete el.dataset.k; } }
      function place(el, r, i, instant) {
        const { b, gap, x0, y0 } = geo, bx = x0 + i * (b + gap);
        if (bare) { const q = 0.84; r = [0.5 + (r[0] + r[2] / 2 - 0.5) * q - r[2] / 2, 0.5 + (r[1] + r[3] / 2 - 0.5) * q - r[3] / 2, r[2], r[3]]; }   // 글자처럼 촘촘하게
        const fs = Math.max(r[3] * b * (bare ? 1.04 : 0.86), 12);
        if (instant) el.style.transition = 'none';
        el.style.left = (bx + r[0] * b).toFixed(1) + 'px'; el.style.top = (y0 + r[1] * b).toFixed(1) + 'px';
        el.style.width = (r[2] * b).toFixed(1) + 'px'; el.style.height = (r[3] * b).toFixed(1) + 'px'; el.style.fontSize = fs.toFixed(1) + 'px';
        if (instant) { void el.offsetWidth; el.style.transition = ''; }
      }
      function layout(instant) {
        measure();
        S.forEach((s, i) => {
          const { b, gap, x0, y0 } = geo; bel[i].style.cssText = `left:${(x0 + i * (b + gap)).toFixed(1)}px;top:${y0}px;width:${b}px;height:${b}px`;
          const ch = curCh(s), G = ch && PRON_GLY.S[ch];
          if (G && (s.jong.length < 2 || G[3])) {
            s.ch = ch; shape(s.cho, G[0], i, instant); shape(s.jung, G[1], i, instant);
            if (s.jong.length === 2) { shape(s.jong[0], G[3][0], i, instant); shape(s.jong[1], G[3][1], i, instant); } else if (s.jong.length === 1) shape(s.jong[0], G[2], i, instant);
            return;
          }
          [s.cho, s.jung, ...s.jong].forEach(unshape);      // 자료에 없는 음절: 예전처럼 글자 조각
          const sl = slots(s.jung.dataset.t, s.jong.length);
          if (s.cho) place(s.cho, sl.cho, i, instant); place(s.jung, sl.jung, i, instant);
          s.jong.forEach((t, k) => place(t, sl.jong[k], i, instant));
        });
      }
      const center = (el) => { const l = parseFloat(el.style.left), t = parseFloat(el.style.top); return [l + parseFloat(el.style.width) / 2, t + parseFloat(el.style.height) / 2]; };
      function arrow(a, z) {
        if (e.na) return;                                    // 104단계: 화살표 없이 글자만 바뀌는 그림
        const [x1, y1] = center(a), [x2, y2] = center(z), mx = (x1 + x2) / 2, my = Math.min(y1, y2) - geo.b * 0.42;
        svg.setAttribute('viewBox', `0 0 ${box.clientWidth} ${box.clientHeight}`);
        svg.innerHTML = `<path d="M${x1.toFixed(1)} ${(y1 - 6).toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${(x2 - 4).toFixed(1)} ${(y2 - 10).toFixed(1)}" pathLength="1"/><circle cx="${(x2 - 4).toFixed(1)}" cy="${(y2 - 10).toFixed(1)}" r="3.6"/>`;
        svg.classList.remove('on'); void svg.getBoundingClientRect(); svg.classList.add('on');
      }
      const clearArrow = () => svg.classList.remove('on');
      function puff(el) {
        const [x, y] = center(el);
        for (let k = 0; k < 4; k++) { const p = h('i', 'pv-puff'); p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.setProperty('--dx', (14 + k * 7) + 'px'); p.style.setProperty('--dy', (-10 + k * 7) + 'px'); p.style.animationDelay = (k * 70) + 'ms'; box.appendChild(p); setTimeout(() => p.remove(), 1300); }
      }
      const W8 = (ms) => (L ? L.wait(ms) : new Promise((r) => setTimeout(r, ms)));
      /* 106단계: ㅎ에서 바람 줄기가 옆 자음 쪽으로 불고, 그 자음이 바람 방향으로 휘청휘청 */
      async function wind(hT, oT) {
        const [hx, hy] = center(hT), [ox, oy] = center(oT), d = ox >= hx ? 1 : -1, b = geo.b;
        const x0 = hx + d * parseFloat(hT.style.width) * 0.32, x1 = ox + d * parseFloat(oT.style.width) * 0.15, cy = (hy + oy) / 2;
        const ws = [-0.2, 0, 0.2].map((k, j) => {
          const w = h('i', 'pv-wind'); w.style.setProperty('--d', d);
          w.style.left = Math.min(x0, x1).toFixed(1) + 'px'; w.style.width = Math.max(18, Math.abs(x1 - x0)).toFixed(1) + 'px';
          w.style.top = (cy + k * b).toFixed(1) + 'px'; w.style.animationDelay = (j * 120) + 'ms'; box.appendChild(w); return w;
        });
        hT.style.setProperty('--d', d); oT.style.setProperty('--d', d);
        hT.classList.add('blow'); oT.classList.add('sway');
        await W8(1500);
        hT.classList.remove('blow'); oT.classList.remove('sway'); ws.forEach((w) => w.remove());
        await W8(120);
      }
      /* 움직임 하나씩 (각 1.5–2.5초) */
      async function op(o) {
        const [k, i] = o, s = S[i];
        if (k === 'split') {
          const t = s.jong[0], [a, z] = SPLIT[t.dataset.t];
          const A = tile(a), Z = tile(z); [A, Z].forEach((x) => { x.style.transition = 'none'; x.style.cssText += `;left:${t.style.left};top:${t.style.top};width:${t.style.width};height:${t.style.height};font-size:${t.style.fontSize};opacity:0`; });
          t.classList.add('gone'); s.jong = [A, Z]; void A.offsetWidth; A.style.transition = Z.style.transition = ''; A.style.opacity = Z.style.opacity = '';
          A.classList.add('pair'); Z.classList.add('pair');
          layout(); await W8(800); t.remove(); return;
        }
        if (k === 'drop') {
          const which = o[2], list = which === 'all' ? s.jong.slice() : [s.jong[which]];
          list.forEach((t) => t.classList.add('fade'));
          await W8(650);
          list.forEach((t) => t.classList.add('gone'));
          await W8(550);
          s.jong = s.jong.filter((t) => !list.includes(t)); list.forEach((t) => t.remove());
          s.jong.forEach((t) => t.classList.add('keep'));
          layout(); await W8(650); return;
        }
        if (k === 'morph') { const t = s.jong[0]; t.classList.add('swap'); await W8(260); t.dataset.t = o[2]; layout(); t.classList.remove('swap'); await W8(500); return; }
        if (k === 'link') {
          const n = S[i + 1], idx = o[2] === 1 ? 1 : (s.jong.length - 1), t = s.jong[idx], to = o[3];
          if (o[2] === 1 && s.jong[0]) s.jong[0].classList.add('keep');
          t.classList.add('hl'); await W8(380);
          n.cho.classList.add('silent'); await W8(420);
          arrow(t, n.cho); await W8(380);
          n.cho.classList.add('gone'); const old = n.cho;
          s.jong.splice(idx, 1); n.cho = t; layout();
          await W8(820); old.remove(); clearArrow();
          if (to) { t.classList.add('swap'); await W8(240); t.dataset.t = to; layout(); t.classList.remove('swap'); t.classList.add('tense'); await W8(420); }
          return;
        }
        if (k === 'merge') {
          /* 123단계: 두 자음을 겹쳐 뭉개지 않음 — ㅎ은 바람이 되어 흩어지고, 남은 자음 하나가 제자리(다음 음절 첫소리)로 들어가며 거센소리로 모양이 바뀜 */
          const n = S[i + 1], a = s.jong[s.jong.length - 1], z = n.cho;
          a.classList.add('hl'); z.classList.add('hl'); await W8(420);
          const hT = z.dataset.t === 'ㅎ' ? z : a.dataset.t === 'ㅎ' ? a : null;
          if (hT) await wind(hT, hT === z ? a : z);           // 106단계: ㅎ이 바람을 훅 불고 옆 자음이 흔들림
          const go = hT || a, keep = go === a ? z : a;
          go.style.setProperty('--d', parseFloat(keep.style.left) >= parseFloat(go.style.left) ? 1 : -1);
          puff(go); go.classList.add('poof'); await W8(240);
          s.jong.pop(); n.cho = keep; keep.dataset.t = o[2];
          if (keep === a) { keep.dataset.hold = 1; layout(); await W8(820); }      // 받침이 다음 음절 첫소리 자리로 먼저 미끄러져 들어감
          delete keep.dataset.hold; keep.classList.add('mold'); layout();          // 그 자리에서 거센소리 모양으로 스르르
          await W8(640); keep.classList.remove('mold'); keep.classList.add('grow');
          await W8(520); keep.classList.remove('grow');
          go.remove(); tiles.splice(tiles.indexOf(go), 1); return;
        }
      }
      layout(true);
      return {
        S, tiles, box, layout, op,
        splitNow(i) { const s = S[i], t = s.jong[0], pr = t && SPLIT[t.dataset.t]; if (!pr || s.jong.length !== 1) return; t.remove(); tiles.splice(tiles.indexOf(t), 1); s.jong = pr.map((j) => tile(j, 'pair')); layout(true); },
        async run(ops) { for (const o of ops) { if (L && !L.alive) return; await op(o); } },
        changed() { return S.map((s) => [s.cho, ...s.jong].some((t) => t && t.classList.contains('hl'))); },
        center,
      };
    }

    /* ───────── 한 단어 보기: Written · Sounds like ───────── */
    function wordView(e, o = {}) {
      const el = h('div', 'pw' + (o.bare ? ' bare' : ''));
      el.innerHTML = o.bare ? `<div class="pw-vis-wrap bare"><div class="pw-vis"></div><p class="pw-res" aria-live="polite"></p></div>
        ${o.btns === false ? '' : `<div class="pw-btns"><button class="pill2" type="button" data-a="listen">${ICN_SPK} Listen</button><button class="pill2 ghost2" type="button" data-a="replay">${ICN_RE} Replay</button></div>`}`
        : `<div class="pw-row"><span class="pw-lab">Written</span><span class="pw-word" lang="ko">${esc(e.w)}</span></div>
        <div class="pw-vis-wrap"><span class="pw-lab">Sounds like</span><div class="pw-vis"></div><p class="pw-res" aria-live="polite"></p></div>
        ${o.noCap ? '' : `<p class="pw-cap">${e.cap ? kb(e.cap) : ''}</p>`}
        ${o.btns === false ? '' : `<div class="pw-btns"><button class="pill2" type="button" data-a="listen">${ICN_SPK} Listen</button><button class="pill2 ghost2" type="button" data-a="replay">${ICN_RE} Replay</button></div>`}`;
      let V = null, run = 0;
      const res = el.querySelector('.pw-res');
      function result() {
        const ch = V.changed(), p = [...e.p].map((c, i) => (ch[i] ? `<b>${esc(c)}</b>` : esc(c))).join('');
        res.innerHTML = o.bare      // 118단계: 글자가 이미 읽는 소리대로 바뀌었으니 밑에 [발음]은 다시 쓰지 않고 스피커만
          ? `<span class="pw-pron only"><button class="pw-spk" type="button" aria-label="Listen: ${esc(e.w)}">${ICN_SPK}</button></span>`
          : `<span class="pw-pron">[<span lang="ko">${p}</span>]<button class="pw-spk" type="button" aria-label="Listen: ${esc(e.w)}">${ICN_SPK}</button></span>` + (e.tense ? '<small>The tense sound in the next syllable is a different rule.</small>' : '');
        res.querySelector('.pw-spk').addEventListener('click', (ev) => { ev.stopPropagation(); Speech.stop(); const b = ev.currentTarget; b.classList.add('on'); Promise.resolve(natural(e)).then(() => b.classList.remove('on')); });      // 109단계: 누르면 소리
        res.classList.add('on');
      }
      const api = {
        el,
        reset() { run++; res.classList.remove('on'); res.innerHTML = ''; V = Vis(el.querySelector('.pw-vis'), e, o.bare, o.max); return V; },
        async play(withSound = true) {
          const my = ++run; res.classList.remove('on'); res.innerHTML = '';
          V = Vis(el.querySelector('.pw-vis'), e, o.bare, o.max);      // 125단계: 저절로 재생될 때는 영어 설명을 끊지 않음 (끊는 건 Replay를 누를 때만)
          await (L ? L.wait(350) : null);
          for (const o2 of e.ops) { if (my !== run || (L && !L.alive)) return; await V.op(o2); }
          if (my !== run) return;
          result(); if (withSound) natural(e);
        },
        result, get V() { return V; },
      };
      const b = (a) => el.querySelector(`[data-a="${a}"]`);
      if (o.btns !== false) { b('listen').addEventListener('click', () => { Speech.stop(); natural(e); }); b('replay').addEventListener('click', () => { Speech.stop(); api.play(); }); }
      return api;
    }
    const ICN_SPK = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9.5h3.2L12 5.6v12.8l-4.8-3.9H4z"/><path d="M15.4 8.6a4.6 4.6 0 0 1 0 6.8M17.9 6.2a8 8 0 0 1 0 11.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    const ICN_RE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5"/><path d="M4.5 4.5v4h4"/></svg>';

    /* ───────── 단계 종류 ───────── */
    // 설명 (+ 큰 글자)
    const say = (title, html, extra) => ({ kind: 'say', title, html, extra });
    // 한 단어 애니메이션
    const watch = (w, title, html) => ({ kind: 'watch', w, title, html });
    // 예시 여러 개 (단어를 누르면 그 단어의 움직임)
    const examples = (ws, title, html, more) => ({ kind: 'examples', ws, title, html, more });
    // 끊어 읽기 ↔ 자연 발음
    const hear = (w) => ({ kind: 'hear', w });
    // 직접 해 보기
    const tryIt = (w, mode, title, html) => ({ kind: 'try', w, mode, title, html });
    // 짧은 확인 문제
    const check = (qs, title) => ({ kind: 'check', qs, title });
    // 101단계: 규칙 한 줄 + 단어 위 애니메이션 + Compare(끊어 읽기 칸 ↔ 이어 읽기 한 단어)
    const rule = (w, html) => ({ kind: 'rule', w, html });
    const title = (t) => ({ kind: 'title', t });
    const one = (w) => ({ kind: 'one', w });                     // 한 화면에 한 단어 (애니메이션 + 소리)
    const drag = (w, html, mode) => ({ kind: 'drag', w, html, mode: mode || 'link' });       // 받침을 끌어 ㅇ 자리에
    // 102단계: 겹받침 — 종류 → 셋만 기억 → 예시(삶 · 나머지) → 연음
    const DB = ['ㄳ', 'ㄵ', 'ㄶ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅄ'], DB3 = ['ㄺ', 'ㄻ', 'ㄿ'];
    const DB_REST = [['넋', '넉'], ['앉', '안'], ['많', '만'], ['넓', '널'], ['곬', '골'], ['핥', '할'], ['뚫', '뚤'], ['값', '갑']];
    const dbStep = (kind) => ({ kind });
    const guess = (w, p, k) => ({ kind: 'dguess', w, p, k });            // 104단계: 어느 쪽을 읽을까? (k = 읽는 자음 0 앞 · 1 뒤)
    const rword = (w, pic, en) => ({ kind: 'rword', w, pic, en });
    const pq = (w, pic, en, rule, opts, a, why) => ({ kind: 'quiz', pron: true, w, pic, en, rule, opts: opts.map((t) => ({ t })), a, why, say: 'Choose the correct pronunciation.' });      // 130단계: 발음 고르기
    const iq = (q, opts, a, why) => ({ kind: 'quiz', q, opts: opts.map(([t, ic]) => ({ t, ic })), a, why });      // 130단계: 한글 입문 문제
    const QUIZ_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.3 9.4a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.4-2.7 4"/><circle cx="12" cy="17.4" r=".6" fill="currentColor"/></svg>';       // 116단계: Read 누르면 글자가 읽는 소리대로 움직임
    const ICN_BULB = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z" fill="#FFD66B" stroke="#C99400"/><path d="M12 7.5v3" stroke="#C99400"/></svg>';
    const dbTile = (j) => { const [a, z] = SPLIT[j], el = h('div', 'db', `<span class="a" lang="ko">${a}</span><span class="z" lang="ko">${z}</span>`); el.dataset.j = j; return el; };

    const LESSONS = [
      { id: 'link', title: 'Linking Sounds', desc: 'A final consonant moves to the next syllable.', min: 3, steps: [
        rule('볶음밥', 'A final consonant moves into the next {ㅇ}.'),
        title('Let’s see more examples'),
        one('외국인'), one('떡볶이'), one('군인'),
        title('Let’s practice'),
        drag('한국인', 'Drag the final consonant into the {ㅇ}.'),
        drag('독일', 'Drag the final consonant into the {ㅇ}.'),
        drag('밑에', 'Drag the final consonant into the {ㅇ}.'),
        drag('음악', 'Drag the final consonant into the {ㅇ}.'), drag('단어', 'Drag the final consonant into the {ㅇ}.'),
        drag('직업', 'Drag the final consonant into the {ㅇ}.'), drag('발음', 'Drag the final consonant into the {ㅇ}.'),
      ] },
      { id: 'double', title: 'Double Batchim', desc: 'Two final consonants. Which one do you hear?', min: 3, steps: [
        dbStep('dlist'), dbStep('dpanic'), dbStep('dmem'),
        title('Let’s practice'),
        guess('앉', '안', 0), guess('삶', '삼', 1), guess('값', '갑', 0), guess('닭', '닥', 1), guess('넓', '널', 0), guess('읊', '읍', 1),
        dbStep('dnomem'), dbStep('dlink'),
        title('Let’s practice'),
        drag('읊어요', 'Drag the consonant that moves into the {ㅇ}.', 'second'),
        drag('긁어요', 'Drag the consonant that moves into the {ㅇ}.', 'second'),
        drag('없어요', 'Drag the consonant that moves into the {ㅇ}.', 'second'),
      ] },
      { id: 'h', title: 'The Sound of ㅎ', desc: 'ㅎ is weak: it disappears, or it adds air.', min: 3, steps: [
        { kind: 'hdyk', v: 'weak' },
        { kind: 'hdrop', ws: ['좋아하다', '많아요'], html: 'So {ㅎ} doesn’t link like other consonants.<br>It often just disappears.' },
        { kind: 'hdyk', v: 'air' },
        { kind: 'hasp', a: 'ㄱ', z: 'ㅋ', w: '백화점' },
        { kind: 'hasp', a: 'ㄷ', z: 'ㅌ', w: '좋다', note: 'The order doesn’t matter: {ㅎ} + {ㄷ} = {ㅌ}, too.' },
        { kind: 'hasp', a: 'ㅂ', z: 'ㅍ', w: '입학' },
        { kind: 'hasp', a: 'ㅈ', z: 'ㅊ', w: '좋지' },
      ] },
      { id: 'review', title: 'Review', desc: 'Flip word cards, then read three sentences aloud.', min: 4, review: true, steps: [
        { kind: 'rtitle', t: 'Reading practice', sub: 'First, guess how each word sounds. Then read sentences aloud.' },
        rword('외국인', '🧳', 'foreigner'), rword('군인', '🪖', 'soldier'), rword('앉아요', '🪑', 'sit down'),
        rword('좋아해요', '❤️', 'like'), rword('백화점', '🛍️', 'department store'),
        { kind: 'rtitle', t: 'Now read a sentence', sub: 'Read it aloud. Link the sounds!' },
        { kind: 'read', s: '교실에서 앉아서 책을 읽으세요.', p: '교시레서 안자서 채글 일그세요', en: 'Sit in the classroom and read a book.' },
        { kind: 'read', s: '백화점에서 쇼핑하는 것을 좋아해요.', p: '배콰저메서 쇼핑하는 거슬 조아해요', en: 'I like shopping at the department store.' },
        { kind: 'read', s: '좋아요! 공원에서 산책해요.', p: '조아요 공워네서 산채캐요', en: 'Sounds good! Let’s take a walk in the park.' },
      ] },
      /* 130단계: 마지막 퀴즈 — 위로 밀며 한 문제씩. 보기 [발음]을 누르면 그 소리가 남. 다 풀면 +50 (한 번) */
      { id: 'quiz', title: 'Quiz', desc: 'Choose the right pronunciation. 12 questions.', min: 4, quiz: true, coin: 'pron:quiz', steps: [
        { kind: 'qtitle', t: 'Pronunciation Quiz', sub: 'Choose the correct pronunciation.' },
        pq('한국어', '🇰🇷', 'Korean (language)', 'Linking', ['한국어', '한구거', '항구거'], 1, 'The final {ㄱ} moves into the next syllable: 한국어 → [한구거].'),
        pq('음악', '🎵', 'music', 'Linking', ['으막', '음막', '음악'], 0, 'The final {ㅁ} moves into {악}: 음악 → [으막].'),
        pq('직업', '💼', 'job', 'Linking', ['직컵', '직업', '지겁'], 2, 'The final {ㄱ} moves into {업}: 직업 → [지겁].'),
        pq('볶음밥', '🍳', 'fried rice', 'Linking', ['보끔밥', '복음밥', '보금밥'], 0, '{ㄲ} moves as one sound: 볶음밥 → [보끔밥].'),
        pq('단어', '📝', 'word', 'Linking', ['단너', '다너', '단어'], 1, 'The final {ㄴ} moves into {어}: 단어 → [다너].'),
        pq('앉아요', '🪑', 'sit down', 'Double batchim', ['안아요', '안자요', '앉아요'], 1, '{ㄵ}: {ㄴ} stays and {ㅈ} moves into {아}: [안자요].'),
        pq('읽어요', '📖', 'read', 'Double batchim', ['일거요', '이러요', '익거요'], 0, '{ㄺ}: {ㄹ} stays and {ㄱ} moves into {어}: [일거요].'),
        pq('닭', '🐔', 'chicken', 'Double batchim', ['달', '닥', '다'], 1, 'Alone, {ㄺ} sounds like {ㄱ}: 닭 → [닥].'),
        pq('넓어요', '🏞️', 'wide', 'Double batchim', ['널버요', '넙버요', '너버요'], 0, '{ㄼ}: {ㄹ} stays and {ㅂ} moves into {어}: [널버요].'),
        pq('좋아요', '👍', 'good', 'The sound of ㅎ', ['조하요', '조아요', '조타요'], 1, '{ㅎ} before a vowel is silent: 좋아요 → [조아요].'),
        pq('백화점', '🛍️', 'department store', 'The sound of ㅎ', ['배과점', '배하점', '배콰점'], 2, '{ㄱ} + {ㅎ} becomes {ㅋ}: 백화점 → [배콰점].'),
        pq('축하해요', '🎉', 'congratulations', 'The sound of ㅎ', ['추카해요', '추가해요', '추하해요'], 0, '{ㄱ} + {ㅎ} becomes {ㅋ}: 축하해요 → [추카해요].'),
      ] },
    ];
    const INTRO_QUIZ = { id: 'quiz', group: 'intro', title: 'Hangul Quiz', desc: 'Check what you learned. 10 questions.', min: 3, quiz: true, coin: 'intro:quiz',
      back: () => Shell.go(Intro.Home), next: { label: 'Start Unit 1', go: () => Shell.go(Activities, UNITS[0]) }, steps: [
        { kind: 'qtitle', t: 'Hangul Quiz', sub: '' },      // 228단계: 안내 글 없음
        iq('Who created Hangul?', [['King Sejong the Great', '👑'], ['A Buddhist monk', '🧘'], ['A Chinese scholar', '📜']], 0, 'King Sejong the Great, the fourth king of Joseon, created Hangul.'),
        iq('Why did King Sejong create Hangul?', [['To keep writing secret', '🔒'], ['So everyone could read and write', '📖'], ['To write Chinese faster', '✍️']], 1, 'Chinese characters were too hard for most people, so he made letters anyone could learn.'),
        iq('When was Hangul created?', [['1592', '📅'], ['1910', '📅'], ['1443', '📅']], 2, 'He created it in 1443 and shared it with the people in 1446, in the book Hunminjeongeum.'),
        iq('Where do the consonant shapes come from?', [['The mouth and throat making each sound', '👄'], ['Chinese characters', '🈶'], ['Animals and plants', '🌿']], 0, 'Each basic consonant is a picture of the mouth. {ㄱ} shows the back of the tongue blocking the throat.'),
        iq('Vowels are made from three shapes. What do they stand for?', [['Fire, water, and wind', '🔥'], ['Heaven, earth, and a person', '☀️'], ['The sun, the moon, and a star', '🌙']], 1, 'The dot is heaven, the flat line {ㅡ} is earth, and the standing line {ㅣ} is a person.'),
        iq('How many letters does Hangul use today?', [['24', '🔤'], ['26', '🔤'], ['28', '🔤']], 0, 'King Sejong made 28 letters. Four are no longer used, so today there are 24: 14 consonants and 10 vowels.'),
        iq('Which syllable shape does NOT exist in Korean?', [['{가}', 'CV'], ['{산}', 'CVC'], ['{ㅅㅂㅏ}', 'CCV']], 2, 'A Korean syllable never starts with two consonant sounds. Every block is CV or CVC.'),
        iq('A syllable starts with a vowel sound, like “a”. What goes first?', [['{ㅎ}', '하'], ['Nothing. Just write {ㅏ}.', 'ㅏ'], ['{ㅇ}, which is silent here', '아']], 2, 'A block always starts with a consonant letter. {ㅇ} is silent at the start, so “a” is written {아}.'),
        iq('Which vowel goes BELOW the consonant?', [['{ㅓ}', ''], ['{ㅣ}', ''], ['{ㅜ}', '']], 2, 'Flat vowels like {ㅜ} go below: {구}. Tall vowels like {ㅓ} and {ㅣ} go on the right: {거} {기}.'),      // 228단계: 답이 보이던 문제를 바꿈
        iq('What is the consonant at the bottom of a block called?', [['Hanja', '漢'], ['Batchim', '산'], ['Hunminjeongeum', '📜']], 1, 'The bottom consonant is called batchim, like {ㄴ} in {산}.'),
      ] };
    const st = (l) => Progress.get('pron', l.id);

    /* ───────── 목록 화면 ───────── */
    const Home = {
      id: 'pron',
      mount(v) {
        Shell.title(''); Shell.back(() => Shell.go(Units)); Sound.song('calm');
        v.classList.add('scroll');
        const wrap = h('section', 'list', `<h2 class="h-title">Basic Pronunciation Rules</h2><p class="h-sub">Watch, listen, and try: three short lessons, a review, and a quiz. Earn ${SecCoin.N} coins for each lesson and 50 for the quiz!</p>`);
        LESSONS.forEach((l, i) => {
          const s = st(l);
          const c = h('button', 'card unit chap', `<span class="u-num${l.review || l.quiz ? ' rv-ic' : ''}">${l.quiz ? QUIZ_IC : l.review ? REVIEW_IC : i + 1}</span><span class="tx"><b>${esc(l.title)}</b><span class="u-desc">${esc(l.desc)}</span><span class="meta">${status(s)}<span class="min">${l.min} min</span>${l.quiz ? SecCoin.tag(l.coin, 50) : SecCoin.tag('pron:' + l.id)}</span></span><span class="go-ic" aria-hidden="true">${CHEV_R}</span>`);
          c.type = 'button'; c.style.setProperty('--i', i);
          c.setAttribute('aria-label', `${l.quiz ? 'Quiz' : l.review ? 'Review' : 'Lesson ' + (i + 1)}: ${l.title}. ${l.desc} ${STATUS[s]}.`);
          c.addEventListener('click', () => Shell.go(Lesson, i));
          wrap.appendChild(c);
        });
        v.appendChild(wrap);
      },
    };

    /* ───────── 수업 화면 ───────── */
    const Lesson = (() => {
      // 104단계: 틱톡처럼 위로 밀면 다음 화면, 아래로 밀면 이전 화면 (한 화면 = 한 장면)
      let li, les, root, S, stage, hint, offs = [];
      function mount(v, index) {
        if (index && typeof index === 'object') { les = index; li = LESSONS.indexOf(index); } else { li = index; les = LESSONS[li]; }      // 130단계: 퀴즈는 객체로도 열림 (한글 입문 퀴즈)
        L = Life(); S = { i: -1, done: new Set(), busy: false, end: false, ans: {}, right: 0 };
        Progress.start(les.group || 'pron', les.id);
        Shell.title(les.title); Shell.back(() => (les.back ? les.back() : Shell.go(Home))); Sound.hold(true); Sound.song('calm'); Sound.duck(true);      // 138단계: 강의·퀴즈 중에는 배경음악 없음
        v.classList.remove('scroll');
        v.innerHTML = `<section class="ip pr sw">
          <div class="ip-top"><span class="ip-ch">${les.quiz ? 'Quiz' : les.review ? 'Reading Practice' : `Lesson ${li + 1} of 3`}</span><span class="ip-bar" aria-hidden="true"><i></i></span><span class="ip-n"></span></div>
          <div class="pr-stage"><button class="pr-hint" type="button" aria-label="Next"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 14l6-6 6 6"/></svg><span>Swipe up</span></button></div>
        </section>`;
        root = v.firstElementChild; stage = root.querySelector('.pr-stage'); hint = root.querySelector('.pr-hint');
        hint.addEventListener('click', () => next());
        Swipe(stage, { next, prev, scroller: () => stage.querySelector('.pr-card.cur'), drag: (dy) => { const c = stage.querySelector('.pr-card.cur'); if (c) { c.style.transition = 'none'; c.style.transform = `translateY(${dy}px)`; } }, cancel: () => { const c = stage.querySelector('.pr-card.cur'); if (c) { c.style.transition = ''; c.style.transform = ''; } } }, offs);
        go(0, 0);
      }
      const on = (el, ev, f, o) => { el.addEventListener(ev, f, o); return () => el.removeEventListener(ev, f, o); };
      function fit() {
        if (!root || !root.isConnected) return;
        const vh = (window.visualViewport && window.visualViewport.height) || window.innerHeight, top = root.getBoundingClientRect().top;
        root.style.height = Math.max(420, Math.round(vh - Math.max(0, top) - 10)) + 'px';
      }
      function unmount() { if (L) L.end(); L = null; Speech.stop(); Sound.duck(false); Sound.hold(false); offs.forEach((f) => f()); offs = []; }
      const needs = (stp) => stp.kind === 'try' || stp.kind === 'check' || stp.kind === 'drag' || stp.kind === 'read' || stp.kind === 'quiz';
      const locked = () => !S.end && S.i >= 0 && needs(les.steps[S.i]) && !S.done.has(S.i);
      function nav() {
        const n = les.steps.length, i = Math.min(S.i, n - 1);
        root.querySelector('.ip-bar i').style.width = (S.end ? 100 : (i + 1) / n * 100) + '%';
        root.querySelector('.ip-n').textContent = S.end ? '' : `${i + 1}/${n}`;
        hint.hidden = S.end || (S.i !== 0 && !S.flash); hint.classList.toggle('lock', locked()); hint.classList.toggle('first', S.i === 0);      // 106단계: 안내는 첫 화면에만 (못 넘어갈 때만 잠깐)
        hint.querySelector('span').textContent = locked() ? (les.steps[S.i].kind === 'read' ? 'Read it aloud first' : les.steps[S.i].kind === 'quiz' ? 'Choose an answer first' : 'Finish this first') : S.i === n - 1 ? 'Swipe up to finish' : 'Swipe up';
      }
      const ready = () => { S.done.add(S.i); nav(); };
      function next() {
        if (S.busy || S.end) return;
        if (locked()) { bounce(); return; }
        if (S.i < les.steps.length - 1) go(S.i + 1, 1); else finish();
      }
      function prev() { if (S.busy) return; if (S.end) { go(les.steps.length - 1, -1); return; } if (S.i > 0) go(S.i - 1, -1); else bounce(true); }
      function bounce(top) {
        const c = stage.querySelector('.pr-card.cur'); if (!c) return;
        c.style.transition = ''; c.style.transform = ''; c.classList.remove('nudge', 'nudge-d'); void c.offsetWidth; c.classList.add(top ? 'nudge-d' : 'nudge');
        if (!top) { S.flash = true; nav(); clearTimeout(S.ft); S.ft = setTimeout(() => { S.flash = false; if (root && root.isConnected) nav(); }, 1800); hint.classList.remove('shake'); void hint.offsetWidth; hint.classList.add('shake'); }
      }
      /* 새 화면을 아래(위)에서 밀어 올림(내림) */
      function page(dir, fill) {
        const old = stage.querySelector('.pr-card.cur'), card = h('div', 'pr-card cur'), inner = h('div', 'pr-in');
        card.appendChild(inner);
        if (dir) { card.style.transition = 'none'; card.style.transform = `translateY(${dir > 0 ? 100 : -100}%)`; }
        stage.insertBefore(card, hint);
        fill(inner, card);
        if (old) {
          old.classList.remove('cur'); S.busy = true;
          void card.offsetWidth; card.style.transition = ''; card.style.transform = '';
          old.style.transition = ''; old.style.transform = `translateY(${dir > 0 ? -100 : 100}%)`; old.style.opacity = '0.4';
          setTimeout(() => { old.remove(); S.busy = false; }, 460);
        } else { card.style.transition = ''; card.style.transform = ''; }
        return inner;
      }
      function go(i, dir) {
        if (L) L.end(); L = Life(); Speech.stop();
        S.i = i; S.end = false; const stp = les.steps[i];
        page(dir, (card) => {
          if (stp.title && stp.kind !== 'check') card.appendChild(h('h3', 'pr-h', kb(stp.title.replace(/ㅎ/g, '{ㅎ}'))));
          if (stp.html && stp.kind !== 'examples') card.appendChild(h('p', 'pr-say' + (['rule', 'drag', 'hpage'].includes(stp.kind) ? ' one' : ''), kb(stp.html)));
          R[stp.kind](card, stp);
        });
        nav();
      }
      function finish() {
        if (les.quiz) { quizEnd(); return; }
        if (L) L.end(); L = Life(); Speech.stop();
        Progress.done('pron', les.id);
        const won = SecCoin.give('pron:' + les.id, 'Hangul · ' + les.title);      // 103단계: 처음 마치면 +10
        const nx = LESSONS[li + 1]; S.end = true;
        const card = page(1, (c) => {
          c.innerHTML = `<div class="pr-end"><div class="pr-end-ic" aria-hidden="true">${CHECK_IC}</div><h3 class="pr-h">${les.review ? 'Practice complete!' : 'Lesson complete!'}</h3>${won ? `<p class="pr-coin">${SecCoin.COIN}+${SecCoin.N} coins</p>` : ''}
            <p class="pr-say">${les.review ? 'Great reading! Keep linking the sounds.' : 'Keep the spelling. Connect the sounds.'}</p>
            <div class="pr-end-btns">${nx ? `<button class="cta" type="button" data-a="nx">${nx.review ? 'Reading Practice' : 'Next: ' + kb(nx.title.replace(/ㅎ/g, '{ㅎ}'))}</button>` : ''}<button class="ghost" type="button" data-a="list">All lessons</button></div></div>`;
        });
        nav();
        const n2 = card.querySelector('[data-a="nx"]'); if (n2) n2.addEventListener('click', () => Shell.go(Lesson, li + 1));
        card.querySelector('[data-a="list"]').addEventListener('click', () => Shell.go(Home));
        setTimeout(() => { try { confetti(card); } catch (err) { /* 무시 */ } }, 350);
        L.later(() => nar(les.review ? 'Practice complete! Great reading!' : 'Lesson complete!'), 500);
      }
      /* 130단계: 퀴즈 끝 — 점수, 처음 마치면 +50 */
      function quizEnd() {
        if (L) L.end(); L = Life(); Speech.stop();
        Progress.done(les.group || 'pron', les.id);
        const n = les.steps.filter((x) => x.kind === 'quiz').length, right = Object.values(S.ans).filter((a) => a.ok).length;
        const miss = Object.keys(S.ans).filter((k) => !S.ans[k].ok).map((k) => les.steps[+k]).filter(Boolean);      // 228단계: 틀린 문제만 오답 노트
        const won = SecCoin.give(les.coin, 'Hangul · ' + les.title, 50);
        const nx = les.next || (LESSONS[li + 1] ? { label: 'Next: ' + LESSONS[li + 1].title, go: () => Shell.go(Lesson, li + 1) } : null);
        S.end = true;
        const msg = right === n ? 'Perfect score! Amazing!' : right >= n * 0.7 ? 'Great job! You really know this.' : 'Good try! Review the lessons and try again.';
        const card = page(1, (c) => {
          c.innerHTML = `<div class="pr-end qz-end"><div class="pr-end-ic" aria-hidden="true">${CHECK_IC}</div><h3 class="pr-h">Quiz complete!</h3>
            <p class="qz-score"><b>${right}</b><span>/ ${n}</span></p>${won ? `<p class="pr-coin">${SecCoin.COIN}+50 coins</p>` : ''}
            <p class="pr-say">${esc(msg)}</p>${miss.length ? `<div class="qz-notes"><h4>Review</h4>${miss.map((x) => `<div class="qz-note"><p class="qz-nq">${x.pron ? `<span lang="ko">${esc(x.w)}</span> · ${esc(x.en)}` : kb(x.q)}</p><p class="qz-na"><b>${x.pron ? '[' + esc(x.opts[x.a].t) + ']' : kb(x.opts[x.a].t)}</b></p><p class="qz-nw">${kb(x.why)}</p></div>`).join('')}</div>` : ''}
            <div class="pr-end-btns">${nx ? `<button class="cta" type="button" data-a="nx">${esc(nx.label)}</button>` : ''}<button class="ghost" type="button" data-a="again">Try Again</button><button class="ghost" type="button" data-a="list">${les.back ? 'Back to lessons' : 'All lessons'}</button></div></div>`;
        });
        nav();
        const n2 = card.querySelector('[data-a="nx"]'); if (n2) n2.addEventListener('click', () => nx.go());
        card.querySelector('[data-a="again"]').addEventListener('click', () => Shell.go(Lesson, les));
        card.querySelector('[data-a="list"]').addEventListener('click', () => (les.back ? les.back() : Shell.go(Home)));
        setTimeout(() => { try { confetti(card); } catch (err) { /* 무시 */ } }, 350);
        L.later(() => nar(`Quiz complete! You got ${right} out of ${n}.`), 500);
      }
      /* 단계별 그리기 */
      const R = {
        /* 130단계: 퀴즈 */
        qtitle(card, stp) {
          card.appendChild(h('div', 'qz-hero', `<span class="qz-hero-ic" aria-hidden="true">${QUIZ_IC}</span><h3 class="pr-h">${kb(stp.t)}</h3>${stp.sub ? `<p class="pr-say">${kb(stp.sub)}</p>` : ''}`));
          L.later(() => nar(stp.sub ? stp.t + '. ' + stp.sub : stp.t), 300);
        },
        quiz(card, stp) {
          const qi = les.steps.filter((x, k) => x.kind === 'quiz' && k < S.i).length + 1, total = les.steps.filter((x) => x.kind === 'quiz').length, my = S.i;
          const L1 = 'ABC';
          const box = h('div', 'qz' + (stp.pron ? ' pron' : ''));
          box.innerHTML = `<p class="qz-n">Question ${qi} of ${total}${stp.rule ? ` · <span>${kb(stp.rule.replace(/ㅎ/g, '{ㅎ}'))}</span>` : ''}</p>
            ${stp.pron ? `<div class="qz-word"><span class="qz-pic" aria-hidden="true">${stp.pic}</span><span class="qz-w" lang="ko">${esc(stp.w)}</span><span class="qz-en">${esc(stp.en)}</span></div><p class="qz-q">Choose the correct pronunciation.</p>` : `<p class="qz-q">${kb(stp.q)}</p>`}
            <div class="qz-opts">${stp.opts.map((o, k) => `<button class="qz-o" type="button" data-i="${k}"><span class="qz-l">${L1[k]}</span>${stp.pron ? `<span class="qz-t" lang="ko">[${esc(o.t)}]</span><span class="qz-spk" aria-hidden="true">${ICN_SPK}</span>` : `<span class="qz-ic" aria-hidden="true">${o.ic && /^[A-Z]{2,3}$/.test(o.ic) ? `<i class="qz-tag">${o.ic}</i>` : esc(o.ic || '')}</span><span class="qz-t">${kb(o.t)}</span>`}</button>`).join('')}</div>
            <p class="qz-why" hidden></p>`;
          card.appendChild(box);
          const btns = [...box.querySelectorAll('.qz-o')], why = box.querySelector('.qz-why');
          const playP = (k) => { const t = stp.opts[k].t; return VOICE[t] ? speak(t, 'qz:' + my + ':' + k) : tts(t, 'qz:' + my + ':' + k); };
          const show = (k, fresh) => {
            const ok = k === stp.a;
            btns.forEach((b, j) => { b.disabled = true; b.classList.toggle('right', j === stp.a); b.classList.toggle('wrong', j === k && !ok); b.classList.toggle('pick', j === k); });
            why.hidden = false; why.className = 'qz-why ' + (ok ? 'ok' : 'no');
            why.innerHTML = ok ? '<b>Correct!</b>' : `<b>Not quite.</b> ${kb(stp.why)}`;      // 228단계: 맞으면 Correct!만, 틀리면 설명(끝 화면 오답 노트에도)
            if (fresh) {
              S.ans[my] = { k, ok };
              if (ok) { Sound.success(); try { confetti(btns[k]); } catch (err) { /* 무시 */ } } else Sound.pop ? Sound.pop() : Sound.tap();
              Speech.stop();
              const adv = () => L.later(() => { if (S.i === my && !S.end && !S.busy) next(); }, 1000);      // 228단계: 1초 뒤 다음 문제로
              L.later(() => { nar(ok ? 'Correct!' : 'Not quite.').then(() => (stp.pron && S.i === my ? playP(stp.a) : null)).then(adv, adv); }, 120);
            }
            ready();
          };
          if (S.ans[my]) { show(S.ans[my].k, false); return; }      // 이미 푼 문제로 돌아옴: 결과만 보여 줌
          btns.forEach((b, k) => b.addEventListener('click', () => { if (!S.ans[my]) show(k, true); }));      // 누르면 바로 채점
          L.later(() => nar(stp.pron ? 'Choose the correct pronunciation.' : plainQ(stp.q)), 250);
        },
        say(card, stp) {
          if (stp.extra === 'silent') {
            const box = h('div', 'pr-big');
            box.innerHTML = ['아', '이', '오'].map((s) => `<button class="pr-syl" type="button" data-s="${s}" aria-label="Listen: ${s}"><span class="pr-syl-v"></span><span class="tag">silent ㅇ</span></button>`).join('');
            card.appendChild(box);
            box.querySelectorAll('.pr-syl').forEach((b) => { const V = Vis(b.querySelector('.pr-syl-v'), { w: b.dataset.s }); V.S[0].cho.classList.add('silent'); b.addEventListener('click', () => { Speech.stop(); speak(b.dataset.s); }); });
          } else if (stp.extra === 'rule1') {
            card.appendChild(h('p', 'pr-motto', 'Keep the spelling.<br>Connect the sounds.'));
            card.appendChild(h('p', 'pr-note', kb('Note: a final {ㅇ} stays where it is. {ㅎ} and a few other pairs follow their own rules.')));
          } else if (stp.extra === 'kinds') {
            const box = h('div', 'pr-kinds');
            box.innerHTML = `<div class="pr-kind"><b class="pr-kind-t">Same letter twice</b><span class="pr-kind-l" lang="ko">ㄲ ㅆ</span><span class="pr-kind-d">One tense sound.<br>It moves as one.</span></div>
              <div class="pr-kind b"><b class="pr-kind-t">Two different letters</b><span class="pr-kind-l" lang="ko">ㄺ ㄵ ㅄ</span><span class="pr-kind-d">A double batchim.<br>It can split in two.</span></div>`;
            card.appendChild(box);
            const pair = h('div', 'pr-pair');
            card.appendChild(pair);
            const a = wordView(ex('볶음밥'), { noCap: true }), b = wordView(ex('읽어요'), { noCap: true });
            pair.append(a.el, b.el); L.later(() => a.play(false), 300); L.later(() => b.play(false), 2600);
          } else if (stp.extra === 'watchout') {
            const box = h('div', 'pr-watch');
            box.innerHTML = `<p class="pr-watch-t">Watch out</p>
              <p>${kb('{ㄼ} is usually {ㄹ}, but {밟다} → [{밥따}].')}</p>
              <p>${kb('In verbs and adjectives, {ㄺ} before {ㄱ} can keep {ㄹ}: {읽고} → [{일꼬}].')}</p>
              <p class="pr-note">${kb('{ㄶ} and {ㅀ} have {ㅎ} inside. They come in The Sound of {ㅎ}.')}</p>`;
            card.appendChild(box);
            const chips = h('div', 'pr-chips'); card.appendChild(chips);
            const area = h('div', 'pr-area'); card.appendChild(area);
            pick(chips, area, ['밟다', '읽고'], 0);
          } else if (stp.extra === 'combos') {
            card.appendChild(h('p', 'pr-term', 'Aspiration <span lang="ko">(거센소리되기)</span>'));
            const grid = h('div', 'pr-combos');
            const C1 = [['ㄱ', 'ㅋ'], ['ㄷ', 'ㅌ'], ['ㅂ', 'ㅍ'], ['ㅈ', 'ㅊ']], C2 = [['ㄱ', 'ㅋ'], ['ㄷ', 'ㅌ'], ['ㅈ', 'ㅊ']];
            grid.innerHTML = `<div class="pr-combo-col">${C1.map(([a, r]) => `<button class="pr-combo" type="button" data-a="${a}" data-b="ㅎ" data-r="${r}"><span lang="ko"><i>${a}</i> + <i>ㅎ</i> → <b>${r}</b></span></button>`).join('')}</div>
              <div class="pr-combo-col">${C2.map(([a, r]) => `<button class="pr-combo" type="button" data-a="ㅎ" data-b="${a}" data-r="${r}"><span lang="ko"><i>ㅎ</i> + <i>${a}</i> → <b>${r}</b></span></button>`).join('')}</div>`;
            card.appendChild(grid);
            grid.querySelectorAll('.pr-combo').forEach((b) => b.addEventListener('click', () => { const spans = b.querySelectorAll('i, b'); b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); Speech.stop(); speak(b.dataset.r === 'ㅋ' ? '카' : b.dataset.r === 'ㅌ' ? '타' : b.dataset.r === 'ㅍ' ? '파' : '차'); }));
          }
        },
        hear(card, stp) {
          const e = ex(stp.w);
          card.appendChild(h('h3', 'pr-h', 'Listen first'));
          card.appendChild(h('p', 'pr-big-w', ko(e.w)));
          const box = h('div', 'pr-hear');
          box.innerHTML = `<button class="pr-hb" type="button" data-a="sep"><span class="pr-hb-t">Separate syllables</span><span class="pr-hb-s" lang="ko">${[...e.w].join(' / ')}</span><span class="pr-hb-n">Demo: each syllable read on its own</span></button>
            <button class="pr-hb nat" type="button" data-a="nat"><span class="pr-hb-t">Natural pronunciation</span><span class="pr-hb-s" lang="ko">[${esc(e.p)}]</span><span class="pr-hb-n">The way people say it</span></button>`;
          card.appendChild(box);
          card.appendChild(h('div', 'pw-btns', `<button class="pill2" type="button" data-a="cmp">${ICN_SPK} Compare</button>`));
          card.appendChild(h('p', 'pr-say small', 'Notice how the sounds connect in natural speech.'));
          const mark = (b, on) => b.classList.toggle('playing', on);
          const sep = box.querySelector('[data-a="sep"]'), nat = box.querySelector('[data-a="nat"]');
          sep.addEventListener('click', async () => { Speech.stop(); mark(sep, true); await separate(e); mark(sep, false); });
          nat.addEventListener('click', async () => { Speech.stop(); mark(nat, true); await natural(e, true); mark(nat, false); });
          card.querySelector('[data-a="cmp"]').addEventListener('click', async () => {
            Speech.stop(); const run = L;
            mark(sep, true); await separate(e); mark(sep, false); if (!run.alive) return;
            await run.wait(700); if (!run.alive) return;
            mark(nat, true); await natural(e, true); mark(nat, false);
          });
        },
        watch(card, stp) {
          const W = wordView(ex(stp.w)); card.appendChild(W.el); L.later(() => W.play(), 300);
        },
        examples(card, stp) {
          if (stp.html) card.appendChild(h('p', 'pr-say', kb(stp.html)));
          const chips = h('div', 'pr-chips'); card.appendChild(chips);
          const area = h('div', 'pr-area'); card.appendChild(area);
          pick(chips, area, stp.ws, 0);
          if (stp.more) {
            const mb = h('button', 'pr-more', 'More examples'); mb.type = 'button'; card.insertBefore(mb, area);
            mb.addEventListener('click', () => { mb.remove(); stp.more.forEach((w) => chips.appendChild(chip(w, chips, area))); });
          }
          if (stp.more || stp.ws.includes('닭')) card.appendChild(groupsNote());
        },
        try(card, stp) { tryStep(card, stp, ready); },
        drag(card, stp) { tryStep(card, Object.assign({}, stp, { bare: true }), ready); },
        dlist(card) {
          card.appendChild(h('p', 'pr-say one', 'Some syllables have <b>two</b> final consonants.'));
          card.appendChild(h('p', 'pr-say db-sub', 'They are called double batchim (<span lang="ko">겹받침</span>).'));
          const g = h('div', 'db-grid'); DB.forEach((j, k) => { const t = dbTile(j); t.classList.add('pop'); t.style.animationDelay = (k * 55) + 'ms'; g.appendChild(t); }); card.appendChild(g);
          L.later(async () => { await nar('Some syllables have two final consonants.'); await nar('They are called double batchim.'); }, 300);
        },
        dpanic(card) {
          card.appendChild(h('p', 'pr-say one', 'Looks hard? Don’t panic!'));
          const g = h('div', 'db-grid'), l2 = h('p', 'db-line', 'The rest → say the <b>first</b> one.');
          const mem = h('div', 'db-mem', `<div class="db-mem-h">${ICN_BULB}<span>Just remember these 3</span></div><div class="db-mem-row"></div><p class="db-line">These 3 → say the <b>second</b> one.</p><p class="db-line db-exc">There are a few exceptions.</p>`);
          const re = h('button', 'pr-re', `${ICN_RE}<span>Replay</span>`); re.type = 'button';
          card.append(g, l2, mem, re);
          const row = mem.querySelector('.db-mem-row'), l1 = mem.querySelector('.db-line'), exc = mem.querySelector('.db-exc');
          let run = 0;
          const flip = (els, mutate, ms) => {
            const r0 = new Map(els.map((x) => [x, x.getBoundingClientRect()])); mutate();
            els.forEach((x) => { const a = r0.get(x), b2 = x.getBoundingClientRect(); x.style.transition = 'none'; x.style.transform = `translate(${(a.left - b2.left).toFixed(1)}px,${(a.top - b2.top).toFixed(1)}px)`; });
            void g.offsetWidth;
            els.forEach((x, k) => { x.style.transition = `transform ${ms}ms cubic-bezier(.3,.75,.25,1) ${x.dataset.d || 0}ms`; x.style.transform = ''; });
          };
          async function play() {
            const my = ++run, ok = () => my === run && L && L.alive;
            g.innerHTML = ''; row.innerHTML = ''; mem.classList.remove('on'); [l1, l2, exc].forEach((x) => x.classList.remove('on'));
            const tiles = DB.map((j) => g.appendChild(dbTile(j)));
            await L.wait(250); await nar('Looks hard? Don’t panic!'); if (!ok()) return;
            const three = tiles.filter((t) => DB3.includes(t.dataset.j));
            three.forEach((t, k) => { t.dataset.d = k * 140; t.classList.add('pick3'); });
            mem.classList.add('on');
            flip(tiles, () => three.forEach((t) => row.appendChild(t)), 950);
            await nar('Just remember these three.'); await L.wait(200); if (!ok()) return;
            l1.classList.add('on'); three.forEach((t) => { t.querySelector('.a').classList.add('dim'); t.querySelector('.z').classList.add('blink'); });
            await nar('For these three, say the second one.'); if (!ok()) return;
            exc.classList.add('on'); await nar('There are a few exceptions.'); await L.wait(300); if (!ok()) return;
            l2.classList.add('on'); tiles.filter((t) => !three.includes(t)).forEach((t) => { t.querySelector('.z').classList.add('dim'); t.querySelector('.a').classList.add('blink'); });
            await nar('For the rest, say the first one.');
          }
          re.addEventListener('click', play);
          L.later(play, 60);
        },
        // 104단계: 어느 자음을 읽을까? — 1초 뒤 질문 · 누르면 소리 + 읽는 자음이 반짝
        dguess(card, stp) {
          const e = { w: stp.w, p: stp.p, ops: [], sp: 1 }, W = wordView(e, { bare: true, noCap: true, btns: false, max: 120 });
          W.el.classList.add('dg-big'); card.appendChild(W.el);
          const q = h('p', 'db-line dg-q', 'Guess which one you should read.'), tap = h('button', 'dg-tap', `${ICN_SPK}<span>Tap</span>`);
          tap.type = 'button'; tap.setAttribute('aria-label', 'Tap to listen'); card.append(q, tap);
          const rec = !!VOICE[stp.p];
          L.later(() => { q.classList.add('on'); tap.classList.add('on'); nar('Guess which one you should read.'); }, 1000);
          tap.addEventListener('click', async () => {
            Speech.stop(); const V = W.V || W.reset(), [A, Z] = V.S[0].jong, say = stp.k ? Z : A, mute = stp.k ? A : Z;
            say.classList.remove('blink'); void say.offsetWidth; say.classList.add('blink'); mute.classList.add('dim');
            W.result(); tap.classList.add('played'); tap.querySelector('span').textContent = 'Again';
            await (rec ? speak(stp.p) : tts(stp.p));
          });
          W.reset();
        },
        dnomem(card) {
          card.classList.add('pr-title');
          card.appendChild(h('p', 'hk-dyk', 'Good news!'));
          card.appendChild(h('h3', 'pr-big-t mn-t', 'Actually, you don’t need to memorize this.'));
          card.appendChild(h('p', 'pr-say', 'The best way is to pick it up naturally from real sentences.'));
          L.later(async () => { await nar('Good news! Actually, you don’t need to memorize this.'); await nar('The best way is to pick it up naturally from real sentences.'); }, 300);
          card.appendChild(h('div', 'nm-ic', '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="12" width="48" height="34" rx="10" fill="#E6F7F1"/><path d="M20 46l-6 10 14-10" fill="#E6F7F1"/><path d="M20 26h24M20 34h15" stroke="#1E9E6A" stroke-width="4" stroke-linecap="round"/></svg>'));
        },
        // 104단계: ㅎ — 아주 약한 소리 / 숨이 많이 나오는 소리
        hdyk(card, stp) {
          card.classList.add('pr-title');
          if (stp.v === 'air') {      // 107단계: 두 번째 규칙 — 선생님이 빨간 펜으로 체크하고 'Also' 라고 적은 것처럼
            card.appendChild(h('div', 'hk-top', `<p class="hk-dyk">Did you know?</p>${ALSO_HTML()}`));
            L.later(async () => { await nar('Also! Did you know? When you say H, you push out a lot of air.'); await nar('That air changes the consonant next to it.'); }, 300);
          } else { card.appendChild(h('p', 'hk-dyk', 'Did you know?')); L.later(() => nar('Did you know? H is a very weak sound.'), 300); }
          if (stp.v === 'weak') {
            card.appendChild(h('h3', 'pr-big-t mn-t', kb('{ㅎ} is a very weak sound.')));
            card.appendChild(h('div', 'hk-weak', '<i class="hk-sw l" aria-hidden="true"></i><span class="hk-h" lang="ko">ㅎ</span><i class="hk-sw r" aria-hidden="true"></i>'));
          } else {
            card.appendChild(h('h3', 'pr-big-t mn-t', kb('When you say {ㅎ}, you push out a lot of air.')));
            card.appendChild(h('p', 'pr-say', 'That air changes the consonant next to it.'));
            card.appendChild(h('div', 'hk-air', '<span class="hk-h big" lang="ko">ㅎ</span><span class="hk-wind" aria-hidden="true"><i></i><i></i><i></i></span>'));
          }
        },
        hdrop(card, stp) { twoWords(card, stp.ws, 80, () => lead('So H doesn’t link like other consonants. It often just disappears.')); },
        hasp(card, stp) {
          card.appendChild(h('div', 'hk-eq', `<b lang="ko">${stp.a}</b><i>+</i><b lang="ko">ㅎ</b><i>=</i><b class="r" lang="ko">${stp.z}</b>`));
          const W = wordView(Object.assign({}, ex(stp.w), { na: 1 }), { bare: true, noCap: true, btns: false, max: 92 }), re = h('button', 'pr-re', `${ICN_RE}<span>Replay</span>`);
          re.type = 'button'; W.el.appendChild(re); re.addEventListener('click', () => { Speech.stop(); W.play(); }); card.appendChild(W.el); W.reset();
          if (stp.note) card.appendChild(h('p', 'pr-note', kb(stp.note)));
          L.later(async () => { await lead(`${EN_J[stp.a]} plus H becomes ${EN_J[stp.z]}.`); await W.play(); if (stp.note) { await L.wait(700); nar('The order doesn’t matter. H plus D becomes T, too.'); } }, 350);
        },
        // 104단계: Review = 읽기 연습
        rtitle(card, stp) { card.classList.add('pr-title'); card.appendChild(h('h3', 'pr-big-t', esc(stp.t))); if (stp.sub) card.appendChild(h('p', 'pr-say', esc(stp.sub))); L.later(async () => { await nar(stp.t + '.'); await nar(stp.sub); }, 300); },
        // 116단계: Read 누르면 원래 글자 → 읽는 발음으로 자모가 부드럽게 이동, 동시에 소리
        rword(card, stp) {
          card.appendChild(h('div', 'rw-pic', stp.pic));
          const e = ex(stp.w), n = [...stp.w].length, row = h('div', 'rw-row'), vb = h('div', 'pw-vis'), spk = h('button', 'pw-spk rw-spk', ICN_SPK);
          spk.type = 'button'; spk.setAttribute('aria-label', 'Listen: ' + stp.w);
          row.append(vb, spk); card.appendChild(row);
          const avail = Math.max(200, (card.clientWidth || 330) - 52), b = Math.max(40, Math.min(96, Math.floor((avail - 8) / n)));
          vb.style.width = (n * b + 8) + 'px';
          let V = Vis(vb, e, true, b);
          card.appendChild(h('p', 'rw-en', esc(stp.en)));
          card.appendChild(h('p', 'db-line dg-q on', 'Guess how it’s pronounced.'));
          const rb = readBtn(); card.appendChild(rb);
          const sound = () => (VOICE[e.p] ? speak(e.p) : tts(stp.w));
          spk.addEventListener('click', () => { Speech.stop(); spk.classList.add('on'); Promise.resolve(sound()).then(() => spk.classList.remove('on')); });      // 117단계: 단어 옆 작은 스피커 (소리만)
          L.later(() => nar('Guess how it’s pronounced. Then tap Read.'), 300);
          rb.addEventListener('click', async () => {
            if (rb.classList.contains('busy')) return; rb.classList.add('busy'); Speech.stop();
            V = Vis(vb, e, true, b); await L.wait(120);
            await Promise.all([allAtOnce(V, e.ops), sound()]);
            rb.classList.remove('busy'); rb.querySelector('b').textContent = 'Read again';
          });
        },
        read(card, stp) {
          card.appendChild(h('h3', 'pr-h', 'Read it aloud.'));
          const box = h('div', 'rd-s2'), B = 44, words = stp.s.split(' ');
          card.appendChild(box); card.appendChild(h('p', 'rd-en', esc(stp.en)));
          const parts = words.map((w) => {
            const ko = w.replace(/[^가-힣]/g, ''), pn = w.slice(w.indexOf(ko) + ko.length), wd = h('span', 'rd-wd');
            const vb = h('div', 'pw-vis'); vb.style.width = (ko.length * B + 8) + 'px'; wd.appendChild(vb);
            if (pn) wd.appendChild(h('span', 'rd-pn', esc(pn)));
            box.appendChild(wd);
            const e = ex(ko); return { ko, e, vb, V: Vis(vb, e, true, B) };
          });
          const rb = readBtn(); card.appendChild(rb);
          L.later(() => nar('Read it aloud. Then tap Read.'), 300);
          rb.addEventListener('click', async () => {
            if (rb.classList.contains('busy')) return; rb.classList.add('busy'); Speech.stop();
            parts.forEach((q) => { q.V = Vis(q.vb, q.e, true, B); }); await L.wait(120);
            const au = VOICE[stp.s] ? speak(stp.s) : tts(stp.s);
            await Promise.all([...parts.map((q) => allAtOnce(q.V, q.e.ops)), au]);      // 117단계: 모든 변동이 한꺼번에
            rb.classList.remove('busy'); rb.querySelector('b').textContent = 'Read again'; ready();
          });
        },
        // 103단계: 쉽게 외우기 — ㄹㅁ → 20, ㄹㄱ → 27, ㄹㅍ → 2Ⅱ → 22
        dmem(card) {
          const ROMAN2 = '<svg viewBox="0 0 50 60" aria-label="Roman numeral two"><rect x="3" y="5" width="44" height="8" rx="1.5"/><rect x="3" y="47" width="44" height="8" rx="1.5"/><rect x="12" y="5" width="8.5" height="50"/><rect x="29.5" y="5" width="8.5" height="50"/></svg>';
          card.appendChild(h('h3', 'pr-big-t mn-t', 'Easy way to remember'));
          const rows = [['ㄹㅁ', ['2', '0']], ['ㄹㄱ', ['2', '7']], ['ㄹㅍ', ['2', 'Ⅱ'], '2']];
          const list = h('div', 'mn-list'); card.appendChild(list);
          const say = h('p', 'mn-say', 'Just remember <b>20, 27, 22</b>!'); card.appendChild(say);
          const re = h('button', 'pr-re', `${ICN_RE}<span>Replay</span>`); re.type = 'button'; card.appendChild(re);
          let run = 0;
          async function play() {
            const my = ++run, ok = () => my === run && L && L.alive;
            list.innerHTML = ''; say.classList.remove('on');
            const NUMS = ['Twenty.', 'Twenty-seven.', 'Two, and two in Roman numerals.'];
            const R2 = rows.map(([pr, nums, late]) => {
              const r = h('div', 'mn-row');
              r.innerHTML = `<span class="db" lang="ko"><span>${pr[0]}</span><span>${pr[1]}</span></span><span class="mn-ar" aria-hidden="true">→</span>
                <span class="mn-big">${[...pr].map((j, k) => `<span class="mn-c"><i class="j" lang="ko">${j}</i><i class="n${nums[k] === 'Ⅱ' ? ' ro' : ''}">${nums[k] === 'Ⅱ' ? ROMAN2 : nums[k]}</i>${late && k === 1 ? `<i class="n n2">${late}</i>` : ''}</span>`).join('')}</span>
                ${late ? `<small class="mn-note">${ROMAN2} = 2 in Roman numerals</small>` : ''}`;
              list.appendChild(r); return r;
            });
            await nar('Here is an easy way to remember.'); if (!ok()) return;
            for (const [k, r] of R2.entries()) {
              await L.wait(k ? 400 : 200); if (!ok()) return;
              r.classList.add('in'); await L.wait(550); if (!ok()) return;
              r.classList.add('on'); await nar(NUMS[k]); if (!ok()) return;
              if (rows[k][2]) { await L.wait(300); r.classList.add('on2'); await nar('Twenty-two.'); if (!ok()) return; }
            }
            await L.wait(400); if (!ok()) return; say.classList.add('on'); await nar('Just remember twenty, twenty-seven, twenty-two!');
          }
          re.addEventListener('click', play);
          L.later(play, 60);
        },
        dex(card) {
          card.appendChild(h('p', 'pr-say one', 'For example:'));
          const e = { w: '삶', p: '삼', ops: [], sp: 0 }, W = wordView(e, { bare: true, noCap: true, btns: false, max: 92 });
          W.el.classList.add('db-big'); card.appendChild(W.el);
          const note = h('p', 'db-line', '<span lang="ko">ㄹㅁ</span> → say the <b>second</b> one.'); card.appendChild(note);
          const re = h('button', 'pr-re', `${ICN_RE}<span>Replay</span>`); re.type = 'button'; card.appendChild(re);
          const rest = h('div', 'db-rest'); rest.innerHTML = '<p class="db-line on">The rest → say the <b>first</b> one. Tap each.</p><div class="db-cards"></div>'; card.appendChild(rest);
          const all = [['삶', '삼'], ...DB_REST], rec = all.every(([, q]) => !!VOICE[q]);
          const say1 = (q) => (rec ? speak(q) : tts(q));
          let run = 0;
          async function big() {
            const my = ++run, V = W.reset(); note.classList.remove('on'); Speech.stop();
            await L.wait(500); if (my !== run) return;
            await V.op(['split', 0]); if (my !== run) return;
            await L.wait(250);
            const [A, Z] = V.S[0].jong; A.classList.add('dim'); Z.classList.add('blink');
            W.result(); note.classList.add('on'); await say1('삼');
          }
          re.addEventListener('click', big);
          L.later(big, 200);
          L.later(() => {
            rest.classList.add('on'); const box = rest.querySelector('.db-cards');
            DB_REST.forEach(([w, q], k) => {
              const c = h('button', 'db-card'); c.type = 'button'; c.setAttribute('aria-label', `Listen: ${w}`);
              c.innerHTML = '<div class="pw-vis"></div><span class="db-q" lang="ko"></span>'; c.style.animationDelay = (k * 70) + 'ms'; box.appendChild(c);
              const V = Vis(c.querySelector('.pw-vis'), { w, p: q, ops: [], sp: 1 }, true, 56), [A, Z] = V.S[0].jong;
              c.addEventListener('click', async () => {
                Speech.stop(); box.querySelectorAll('.db-card').forEach((x) => x.classList.remove('playing')); c.classList.add('playing');
                A.classList.remove('blink'); void A.offsetWidth; A.classList.add('blink'); Z.classList.add('dim');
                c.querySelector('.db-q').textContent = `[${q}]`; c.classList.add('heard');
                await say1(q); c.classList.remove('playing');
              });
            });
          }, 3600);
        },
        dlink(card) {
          card.appendChild(h('div', 'hk-top up', `<p class="pr-say one">${kb('When it links, the <b>second</b> consonant moves into the {ㅇ}.')}</p>${ALSO_HTML()}`));
          twoWords(card, ['읽어요', '밟아요'], 84, () => lead('Also! When it links, the second consonant moves into the silent circle.'));
        },
        title(card, stp) { card.classList.add('pr-title'); card.appendChild(h('h3', 'pr-big-t', esc(stp.t))); L.later(() => nar(stp.t), 300); },
        one(card, stp) {
          const e = ex(stp.w), W = wordView(e, { bare: true, noCap: true }); card.appendChild(W.el); W.reset(); L.later(() => W.play(), 600);
        },
        rule(card, stp) {
          const e = ex(stp.w), W = wordView(e, { bare: true, noCap: true, btns: false }); card.appendChild(W.el);
          const re = h('button', 'pr-re', `${ICN_RE}<span>Replay</span>`); re.type = 'button'; W.el.appendChild(re);
          re.addEventListener('click', () => { Speech.stop(); W.play(false); });
          W.reset(); L.later(async () => { await lead('A final consonant moves into the silent circle of the next syllable.'); await W.play(false); await L.wait(500); nar('Tap to compare the separate sound and the natural sound.'); }, 350);
          const cmp = h('div', 'pr-cmp');
          cmp.innerHTML = `<p class="pr-cmp-t">Compare</p>
            <svg class="pr-cmp-ar" viewBox="0 0 220 36" aria-hidden="true"><path d="M100 6L48 30M56.9 31.1L48 30L52.9 22.5"/><path d="M120 6L172 30M163.1 31.1L172 30L167.1 22.5"/></svg>
            <div class="pr-cmp-cols">
              <div class="pr-cmp-col"><span class="pr-cmp-lab">Separate sound</span><div class="pr-boxes">${[...e.w].map((c, i) => `<button class="pr-box" type="button" data-i="${i}" lang="ko" aria-label="Listen: ${c}">${esc(c)}</button>`).join('')}</div></div>
              <div class="pr-cmp-col"><span class="pr-cmp-lab">Natural sound</span><button class="pr-nat" type="button" aria-label="Listen: ${esc(e.w)}"><span lang="ko">${esc(e.w)}</span>${ICN_SPK}</button></div>
            </div>`;
          card.appendChild(cmp);
          cmp.querySelectorAll('.pr-box').forEach((b) => b.addEventListener('click', async () => {
            Speech.stop(); cmp.querySelectorAll('.pr-box, .pr-nat').forEach((x) => x.classList.remove('playing')); b.classList.add('playing');
            await (allRec(e) ? speak(e.w[+b.dataset.i]) : tts(e.w[+b.dataset.i])); b.classList.remove('playing');
          }));
          const nat = cmp.querySelector('.pr-nat');
          nat.addEventListener('click', async () => { Speech.stop(); cmp.querySelectorAll('.pr-box').forEach((x) => x.classList.remove('playing')); nat.classList.add('playing'); await natural(e, true); nat.classList.remove('playing'); });
        },
        check(card, stp) { checkStep(card, stp, ready); },
      };
      function chip(w, chips, area) {
        const b = h('button', 'pr-chip', ko(w)); b.type = 'button';
        b.addEventListener('click', () => { Speech.stop(); chips.querySelectorAll('.pr-chip').forEach((c) => c.classList.toggle('on', c === b)); area.innerHTML = ''; const W = wordView(ex(w)); area.appendChild(W.el); W.play(); });
        return b;
      }
      function pick(chips, area, ws, first) {
        ws.forEach((w) => chips.appendChild(chip(w, chips, area)));
        L.later(() => { const c = chips.children[first]; if (c) c.click(); }, 300);
      }
      function groupsNote() {
        const d = h('div', 'pr-groups');
        d.innerHTML = `<div><b>Usually the second one</b><span lang="ko">ㄺ→ㄱ · ㄻ→ㅁ · ㄿ→ㅂ</span></div><div><b>Usually the first one</b><span lang="ko">ㄳ→ㄱ · ㄵ→ㄴ · ㄼ→ㄹ · ㄽ→ㄹ · ㄾ→ㄹ · ㅄ→ㅂ</span></div>`;
        return d;
      }
      return { id: 'pron-lesson', mount, unmount };
    })();

    /* 117단계: 한 단어 안의 변동도 한꺼번에 — 겹받침은 먼저 바로 나누고, 나머지 변동을 동시에 */
    function allAtOnce(V, ops) {
      ops = ops || [];
      ops.filter((o) => o[0] === 'split').forEach((o) => V.splitNow(o[1]));
      return Promise.all(ops.filter((o) => o[0] !== 'split').map((o) => V.op(o)));
    }
    const readBtn = () => { const b = h('button', 'rd-mic rd-play', `<span class="rd-ring"></span>${ICN_SPK}<b>Read</b>`); b.type = 'button'; return b; };
    /* 110단계: 영어 설명 나레이션 — 읽는 동안 기다렸다가 애니메이션 (소리가 안 나면 길이만큼 기다림) */
    // 113단계: 빨간 크레용으로 쓴 'Also' + 체크 (거친 테두리 · 얼룩진 크레용 결)
    let alsoN = 0;
    const CRAYON = (id) => `<filter id="${id}" x="-10%" y="-20%" width="120%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency="1.7" numOctaves="1" seed="7" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.75" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>`;
    /* 122단계: 'Also'를 글꼴 없이 손으로 쓴 획(SVG 선)으로 — 폰마다 필기체 글꼴로 바뀌던 것. 체크 바로 옆에 붙여, 체크를 먼저 긋고 A·l·s·o를 차례로 씀 */
    const ALSO_STROKES = [
      'M4 27c3 2 6 5 8.5 9.5 1 1.8 2.6 1.9 3.6.2C21 26 29 16.5 39 8',                   // 체크
      'M46 40.5c2.8-10 6-20.5 9.6-31.2.4-1.2 1.2-1.2 1.6 0 3.4 10.2 6.4 20.6 8.6 31',     // A
      'M50.2 28.6c4.2-.6 8.4-.9 12.6-.8',                                                // A 가로획
      'M73.4 7.5c-.6 10.8-.5 21.6.6 32.8',                                               // l
      'M90.6 24.4c-2.8-2.6-10.2-2.8-10.4 1.8-.2 4.6 10.6 4.2 10.4 9.4-.2 5.4-8.6 5.6-12 2.6', // s
      'M105.4 22.8c-6.2-.6-9.4 5-8.8 10.2.6 5.4 5.8 8 10 5.4 4.6-2.8 4.4-11.4-1.4-15.6',  // o
    ];
    const ALSO_AT = [0.35, 0.95, 1.2, 1.32, 1.5, 1.72];
    const ALSO_HTML = () => { const id = 'rpc' + (++alsoN); return `<span class="rp2" aria-label="Also"><svg viewBox="0 0 114 46" aria-hidden="true"><defs>${CRAYON(id)}</defs><g filter="url(#${id})">${ALSO_STROKES.map((d, k) => `<path pathLength="1" d="${d}" style="animation-delay:${ALSO_AT[k]}s${k ? ';animation-duration:.2s' : ''}"/>`).join('')}</g></svg></span>`; };
    const EN_J = { 'ㄱ': 'G', 'ㄷ': 'D', 'ㅂ': 'B', 'ㅈ': 'J', 'ㅋ': 'K', 'ㅌ': 'T', 'ㅍ': 'P', 'ㅊ': 'CH', 'ㅎ': 'H' };
    const plain = (t) => String(t || '').replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/\{ㅇ\}|ㅇ/g, 'silent circle').replace(/\{([ㄱ-ㅎ])\}/g, (m, j) => EN_J[j] || j).replace(/[ㄱ-ㅎ]/g, (j) => EN_J[j] || '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
    /* 121단계: 설명이 이미 화면에 있는 장면 — 설명을 끝까지 다 읽을 때까지 기다리지 않고, 읽기 시작하고 잠깐 뒤 애니메이션 (설명은 계속 읽음) */
    const lead = (text, ms = 900) => Promise.race([nar(text), L.wait(ms)]);
    async function nar(text) {
      if (!text || !L || !L.alive) return;
      /* 120단계 → 129단계: 기다리는 시간은 '실제로 읽기 시작한 때'부터 잼. 요청한 때부터 재면 아이폰처럼 음성이 늦게 시작하는 기기에서
         설명이 끝나기 전에 다음 장면·다음 설명이 시작돼 소리가 점점 밀리고 겹쳤음. '끝' 신호가 끝내 안 오는 기기만 넉넉한 시간 뒤에 넘어감 */
      const my = L, t0 = Date.now(), est = text.split(/\s+/).length * 380 + 700; let ok = false, began = 0;
      const said = Speech.say(text, 'en', undefined, () => { began = Date.now(); });
      const cap = new Promise((r) => { const f = () => { if (!my.alive) return; const n = Date.now(); if (began ? n - began > est * 1.8 + 1500 : n - t0 > 5000) r('cap'); else setTimeout(f, 200); }; setTimeout(f, 200); });
      try { ok = await my.guard(Promise.race([said, cap])); } catch (err) { ok = false; }
      if (!my.alive) return new Promise(() => {});
      if (ok !== true && ok !== 'cap') await my.wait(Math.max(0, est - (Date.now() - t0)));      // 음성을 못 냈으면 읽는 시간만큼은 글을 보여 줌
    }
    /* 105단계: 단어 두 개 — 첫 단어는 처음부터 보이고 애니메이션, 끝나면 둘째 단어가 그 밑에 부드럽게 나타난 뒤 애니메이션 */
    function twoWords(card, ws, max, pre) {
      const Ws = ws.map((w, k) => {
        const W = wordView(ex(w), { bare: true, noCap: true, btns: false, max }), re = h('button', 'pr-re', `${ICN_RE}<span>Replay</span>`);
        re.type = 'button'; W.el.appendChild(re); re.addEventListener('click', () => { Speech.stop(); W.play(); }); card.appendChild(W.el);
        if (k) W.el.classList.add('later');
        W.reset(); return W;
      });
      L.later(async () => {
        if (pre) await pre();
        await Ws[0].play(); await L.wait(700); if (!L.alive) return;
        Ws[1].el.classList.add('in'); await L.wait(700); if (L.alive) Ws[1].play();
      }, 400);
    }
    function tryStep(card, stp, ready) {
      const e = ex(stp.w), li = (e.ops.find((o) => o[0] === 'link' || o[0] === 'merge') || [0, 0])[1];      // 움직이는 받침이 있는 음절
      const W = wordView(e, { btns: false, noCap: true, bare: !!stp.bare }); card.appendChild(W.el);
      if (stp.html) L.later(() => nar(plain(stp.html)), 300);
      const msg = h('p', 'pr-msg', stp.mode === 'merge' || stp.bare ? '' : 'Drag it, or tap it and then tap the empty spot.'); card.appendChild(msg);
      let busy = false, sel = null;
      function setup() {
        const V = W.reset(); sel = null; busy = false;
        if (stp.mode === 'second') V.splitNow(li);
        const S = V.S, target = S[li + 1] && S[li + 1].cho;
        if (stp.mode === 'merge') {
          const cons = []; S.forEach((s) => { if (s.cho && s.cho.dataset.t !== 'ㅇ') cons.push(s.cho); s.jong.forEach((t) => cons.push(t)); });
          cons.forEach((t) => { t.classList.add('pick'); t.setAttribute('role', 'button'); t.tabIndex = 0;
            const go = () => { if (busy) return; t.classList.toggle('sel'); const chosen = cons.filter((x) => x.classList.contains('sel')); if (chosen.length === 2) judgeMerge(chosen); };
            t.addEventListener('click', go); t.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(); } }); });
          return;
        }
        target.classList.add('target');
        const movers = stp.mode === 'second' ? S[li].jong.slice() : [S[li].jong[S[li].jong.length - 1]];
        movers.forEach((t) => {
          t.classList.add('drag'); t.setAttribute('role', 'button'); t.tabIndex = 0;
          let pd = null;
          t.addEventListener('pointerdown', (ev) => { if (busy) return; pd = { x: ev.clientX, y: ev.clientY, moved: 0 }; try { t.setPointerCapture(ev.pointerId); } catch (err) { /* 무시 */ } t.classList.add('grab'); });
          t.addEventListener('pointermove', (ev) => { if (!pd) return; const dx = ev.clientX - pd.x, dy = ev.clientY - pd.y; pd.moved = Math.max(pd.moved, Math.hypot(dx, dy)); t.style.transition = 'none'; t.style.transform = `translate(${dx}px,${dy}px)`; });
          const up = (ev) => {
            if (!pd) return; const moved = pd.moved; pd = null; t.classList.remove('grab');
            if (moved < 8) { t.style.transform = ''; t.style.transition = ''; tap(t); return; }
            const r = t.getBoundingClientRect(), g = target.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - g.left - g.width / 2, r.top + r.height / 2 - g.top - g.height / 2);
            t.style.transition = ''; t.style.transform = '';
            if (d < Math.max(34, g.width * 0.9)) judge(t); else msg.textContent = 'Drop it on the empty ㅇ spot.';
          };
          t.addEventListener('pointerup', up); t.addEventListener('pointercancel', () => { pd = null; t.style.transform = ''; t.style.transition = ''; });
          t.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); tap(t); } });
        });
        target.setAttribute('role', 'button'); target.tabIndex = 0;
        const hit = () => { if (sel && !busy) judge(sel); };
        target.addEventListener('click', hit); target.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); hit(); } });
        function tap(t) { if (busy) return; if (sel) sel.classList.remove('sel'); sel = sel === t ? null : t; if (sel) { sel.classList.add('sel'); msg.textContent = 'Now tap the empty ㅇ spot.'; } }
      }
      async function judge(t) {
        busy = true; const V = W.V, S = V.S, okIdx = stp.mode === 'second' ? 1 : S[li].jong.length - 1, ok = S[li].jong.indexOf(t) === okIdx;
        V.tiles.forEach((x) => x.classList.remove('sel', 'drag', 'target'));
        if (ok) {
          msg.textContent = 'Great!'; msg.className = 'pr-msg ok';
          const lk = e.ops.find((o) => o[0] === 'link') || [];
          await V.op(['link', li, stp.mode === 'second' ? 1 : undefined, lk[3]]); W.result(); natural(e); ready();
        } else {
          msg.textContent = 'Keep the first. Move the second. Watch:'; msg.className = 'pr-msg no';
          t.classList.add('shake'); await L.wait(500);
          await W.play(); await L.wait(1400); msg.className = 'pr-msg'; msg.textContent = 'Now you try.'; setup();
        }
      }
      async function judgeMerge(chosen) {
        busy = true; const V = W.V, S = V.S, want = [S[li].jong[S[li].jong.length - 1], S[li + 1].cho];
        const ok = chosen.every((x) => want.includes(x));
        V.tiles.forEach((x) => x.classList.remove('sel', 'pick'));
        if (ok) { msg.textContent = `${chosen[0].dataset.t} + ${chosen[1].dataset.t} → ${e.ops[0][2]}`; msg.className = 'pr-msg ok'; await V.op(e.ops[0]); W.result(); speak(e.p); ready(); }
        else { msg.textContent = 'Not those two. Watch:'; msg.className = 'pr-msg no'; chosen.forEach((x) => x.classList.add('shake')); await L.wait(500); await W.play(); await L.wait(1400); msg.className = 'pr-msg'; msg.textContent = 'Now you try.'; setup(); }
      }
      setup();
    }

    /* ───────── 확인 문제 (오답 보기는 문제 안에서만) ───────── */
    function checkStep(card, stp, ready) {
      let qi = 0;
      const head = h('div', 'pr-qhead'); card.appendChild(head);
      const body = h('div', 'pr-q'); card.appendChild(body);
      function q() {
        const Q = stp.qs[qi], e = ex(Q.w);
        head.innerHTML = `<h3 class="pr-h">${stp.title || 'Quick check'}</h3><span class="pr-qn">${qi + 1} / ${stp.qs.length}</span>`;
        body.innerHTML = '';
        body.appendChild(h('p', 'pr-say', esc(Q.q).replace('ㅎ', '<b lang="ko">ㅎ</b>')));
        let W = null;
        if (Q.t === 'listen') {
          const lb = h('button', 'pr-listen', `${ICN_SPK}<span>Listen</span>`); lb.type = 'button'; body.appendChild(lb);
          lb.addEventListener('click', () => { Speech.stop(); natural(e); });
          L.later(() => natural(e), 450);
        } else { W = wordView(e, { btns: false, noCap: true }); body.appendChild(W.el); W.reset(); }
        const opts = h('div', 'pr-opts' + (Q.t === 'h' ? ' wide' : '')); body.appendChild(opts);
        const fb = h('p', 'pr-msg'); body.appendChild(fb);
        Q.opts.forEach((o) => {
          const b = h('button', 'pr-opt', Q.t === 'sound' || Q.t === 'listen' ? `[${ko(o)}]` : Q.t === 'h' ? esc(o) : ko(o)); b.type = 'button';
          b.addEventListener('click', async () => {
            if (opts.classList.contains('lock')) return;
            if (o === Q.a) {
              opts.classList.add('lock'); b.classList.add('right'); fb.textContent = ['Nice!', 'Correct!', 'Great!'][qi % 3]; fb.className = 'pr-msg ok';
              if (W) await W.play(); else natural(e);
              await L.wait(900);
              if (qi < stp.qs.length - 1) { qi++; q(); } else { fb.textContent = 'All done!'; ready(); }
            } else {
              b.classList.add('wrong'); b.disabled = true; fb.textContent = 'Watch again, then try again.'; fb.className = 'pr-msg no';
              opts.classList.add('lock');
              if (W) await W.play(); else { await L.wait(300); await natural(e); }
              if (W) { await L.wait(1200); W.reset(); }
              opts.classList.remove('lock');
            }
          });
          opts.appendChild(b);
        });
      }
      q();
    }
    const allStatus = () => { const v = LESSONS.map(st); return v.every((x) => x === 2) ? 2 : v.some((x) => x > 0) ? 1 : 0; };
    window.__pronDemo = (w, box) => { if (!E[w]) return false; const W = wordView(ex(w)); box.innerHTML = ''; box.appendChild(W.el); W.play(false); return true; };      // 확인용
    const plainQ = (t) => String(t).replace(/\{([^}]+)\}/g, '$1').replace(/ㅏ/g, 'ah').replace(/ㅇ/g, 'ieung');
    return { Home, Lesson, LESSONS, E, status: allStatus, QUIZ: { intro: INTRO_QUIZ }, QUIZ_IC };
  })();
  window.__pron = Pron;      // 확인용

  /* ═════════ 131단계: Learn to Type in Korean — 한컴 타자처럼 (단모음 → 단자음 → 경음 → 격음 → 이중모음 → 받침 → 60초 타수 도전) ═════════
     · 218단계: 휴대폰 자판은 쓰지 않음 — 화면 아래에 그린 두벌식 자판을 눌러 침 (다음에 누를 키가 반짝, Show/Hide Hint). 위 = 쳐야 할 자모·글자
     · 컴퓨터에서는 실제 자판도 됨 (같은 자리 키 → 자모)
     · 글자 조합 방식에 휘둘리지 않게 '누른 키의 차례'(자모 열)로만 비교 → 앞 글자에 받침으로 붙어도(앙 → 아야) 맞게 셈
     · 하나 다 치면 한국어 소리 + 위로 밀리며 다음 화면. 단계를 처음 마치면 +10
     · 60초 도전: 한글 앱의 낱말이 쉬지 않고 이어서 나옴. 타수 = 1분 동안 맞게 친 키 수 (한컴 방식: 자음·모음 1타,
       복합 모음·겹받침 2타, 쌍자음 1타 — 시프트는 따로 세지 않음) */
  const Typing = (() => {
    /* ── 두벌식 자판 ── */
    const ROWS = [['ㅂ', 'ㅈ', 'ㄷ', 'ㄱ', 'ㅅ', 'ㅛ', 'ㅕ', 'ㅑ', 'ㅐ', 'ㅔ'], ['ㅁ', 'ㄴ', 'ㅇ', 'ㄹ', 'ㅎ', 'ㅗ', 'ㅓ', 'ㅏ', 'ㅣ'], ['ㅋ', 'ㅌ', 'ㅊ', 'ㅍ', 'ㅠ', 'ㅜ', 'ㅡ']];
    const LATIN = 'qwertyuiop|asdfghjkl|zxcvbnm'.split('|');
    const SHIFTED = { 'ㅂ': 'ㅃ', 'ㅈ': 'ㅉ', 'ㄷ': 'ㄸ', 'ㄱ': 'ㄲ', 'ㅅ': 'ㅆ', 'ㅐ': 'ㅒ', 'ㅔ': 'ㅖ' };
    const BASE = Object.fromEntries(Object.entries(SHIFTED).map(([a, b]) => [b, a]));
    const L2J = {}; ROWS.forEach((r, i) => r.forEach((j, k) => { L2J[LATIN[i][k]] = j; const up = LATIN[i][k].toUpperCase(); L2J[up] = SHIFTED[j] || j; }));
    const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
    const JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
    const VV = { 'ㅘ': 'ㅗㅏ', 'ㅙ': 'ㅗㅐ', 'ㅚ': 'ㅗㅣ', 'ㅝ': 'ㅜㅓ', 'ㅞ': 'ㅜㅔ', 'ㅟ': 'ㅜㅣ', 'ㅢ': 'ㅡㅣ' };
    const CC = { 'ㄳ': 'ㄱㅅ', 'ㄵ': 'ㄴㅈ', 'ㄶ': 'ㄴㅎ', 'ㄺ': 'ㄹㄱ', 'ㄻ': 'ㄹㅁ', 'ㄼ': 'ㄹㅂ', 'ㄽ': 'ㄹㅅ', 'ㄾ': 'ㄹㅌ', 'ㄿ': 'ㄹㅍ', 'ㅀ': 'ㄹㅎ', 'ㅄ': 'ㅂㅅ' };
    const VJ = Object.fromEntries(Object.entries(VV).map(([a, b]) => [b, a])), CJ = Object.fromEntries(Object.entries(CC).map(([a, b]) => [b, a]));
    const isV = (k) => JUNG.includes(k) && !VV[k];
    const NOJONG = new Set(['ㄸ', 'ㅃ', 'ㅉ']);
    /* 글자 → 누른 키의 차례 */
    function keysOf(s) {
      const out = [];
      for (const ch of String(s || '')) {
        const c = ch.charCodeAt(0) - 0xAC00;
        if (c >= 0 && c < 11172) {
          const a = CHO[Math.floor(c / 588)], b = JUNG[Math.floor((c % 588) / 28)], f = JONG[c % 28];
          out.push(a); out.push(...(VV[b] || b)); if (f) out.push(...(CC[f] || f));
        } else if (VV[ch]) out.push(...VV[ch]);
        else if (CC[ch]) out.push(...CC[ch]);
        else if (CHO.includes(ch) || JUNG.includes(ch)) out.push(ch);
        else if (L2J[ch]) out.push(L2J[ch]);
      }
      return out;
    }
    const syl = (a, b, f) => String.fromCharCode(0xAC00 + (CHO.indexOf(a) * 21 + JUNG.indexOf(b)) * 28 + JONG.indexOf(f || ''));
    /* 키의 차례 → 화면에 보일 글자 (두벌식 조합) */
    function compose(keys) {
      let out = '', c = null, v = null, f = null;
      const flush = () => { if (c && v) out += syl(c, v, f); else { if (c) out += c; if (v) out += v; } c = v = f = null; };
      for (const k of keys) {
        if (JUNG.includes(k)) {
          if (f) { const sp = CC[f]; const move = sp ? sp[1] : f, keep = sp ? sp[0] : null; f = keep; flush(); c = move; v = k; continue; }      // 받침이 다음 글자로 넘어감
          if (v) { const vv = VJ[v + k]; if (vv) { v = vv; continue; } flush(); v = k; continue; }
          v = k; continue;
        }
        if (c && v && !f) { if (!NOJONG.has(k) && JONG.includes(k)) { f = k; continue; } flush(); c = k; continue; }
        if (c && v && f) { const cc = CJ[f + k]; if (cc) { f = cc; continue; } flush(); c = k; continue; }
        flush(); c = k;
      }
      flush(); return out;
    }
    /* 타수 (한컴 방식) */
    const strokes = (s) => keysOf(s).length;
    const NAME = { 'ㄱ': '기역', 'ㄴ': '니은', 'ㄷ': '디귿', 'ㄹ': '리을', 'ㅁ': '미음', 'ㅂ': '비읍', 'ㅅ': '시옷', 'ㅇ': '이응', 'ㅈ': '지읒', 'ㅊ': '치읓', 'ㅋ': '키읔', 'ㅌ': '티읕', 'ㅍ': '피읖', 'ㅎ': '히읗', 'ㄲ': '쌍기역', 'ㄸ': '쌍디귿', 'ㅃ': '쌍비읍', 'ㅆ': '쌍시옷', 'ㅉ': '쌍지읒' };
    const soundOf = (t) => (t.length === 1 && JUNG.includes(t) ? syl('ㅇ', t, '') : t.length === 1 && NAME[t] ? NAME[t] : t);      // 모음 하나 = 그 소리, 자음 하나 = 이름
    const say = (t, key) => { const s = soundOf(t); return HUB.audio.say({ text: s, lang: 'ko', rec: VOICE[s] || null, key }); };

    /* ── 단계 ── */
    const STAGES = [
      { id: 'vowels', title: 'Simple Vowels', ko: '단모음', desc: 'ㅏ ㅑ ㅓ ㅕ ㅗ ㅛ ㅜ ㅠ ㅡ ㅣ', items: ['ㅏ', 'ㅑ', 'ㅓ', 'ㅕ', 'ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ', 'ㅣ', '아야', '어여', '오요', '우유', '오이', '아이', '이유', '여우'], tip: 'Vowels are on the right side. A syllable starts with ㅇ when there is no consonant sound.' },
      { id: 'consonants', title: 'Basic Consonants', ko: '단자음', desc: 'ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅅ ㅈ ㅎ', items: ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅈ', 'ㅎ', '나무', '바다', '모자', '아기', '가수', '하마', '지도', '나비', '머리', '우리'], tip: 'Consonants are on the left side.' },
      { id: 'tense', title: 'Tense Consonants', ko: '경음', desc: 'ㄲ ㄸ ㅃ ㅆ ㅉ with Shift', items: ['ㄲ', 'ㄸ', 'ㅃ', 'ㅆ', 'ㅉ', '아빠', '오빠', '꼬리', '뿌리', '아저씨', '가짜', '이따가', '싸요'], tip: 'Hold Shift (⇧), then tap ㄱ ㄷ ㅂ ㅅ ㅈ.' },
      { id: 'aspirated', title: 'Aspirated Consonants', ko: '격음', desc: 'ㅋ ㅌ ㅍ ㅊ', items: ['ㅋ', 'ㅌ', 'ㅍ', 'ㅊ', '코', '기차', '치마', '포도', '토마토', '피아노', '커피', '우표', '스키', '고추'], tip: 'These four are on the bottom row.' },
      { id: 'compound', title: 'Compound Vowels', ko: '이중모음', desc: 'ㅐ ㅔ ㅒ ㅖ ㅘ ㅝ ㅚ ㅟ ㅢ…', items: ['ㅐ', 'ㅔ', 'ㅒ', 'ㅖ', 'ㅘ', 'ㅝ', 'ㅚ', 'ㅟ', 'ㅢ', '개', '얘기', '시계', '사과', '돼지', '회사', '뭐', '웨이터', '귀', '의자'], tip: 'ㅘ = ㅗ + ㅏ, ㅝ = ㅜ + ㅓ. Tap the two vowels one after the other.' },
      { id: 'finals', title: 'Final Consonants', ko: '받침', desc: 'Batchim: 산 · 밥 · 한국 · 선생님', items: ['산', '밥', '물', '집', '책', '강', '곰', '꽃', '한국', '친구', '학생', '선생님', '닭', '앉다', '있어요', '없어요'], tip: 'Type the bottom consonant right after the vowel.' },
    ];
    const ST = (id) => Progress.get('type', id);
    const KB_ON = 'lrh-type-hint';
    const hintOn = () => store.get(KB_ON) !== '0';
    const KB_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12.5" rx="2.5"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M6.5 14.5h11"/></svg>';
    const BOLT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2 4.5 13.5H11L9.8 22l9.2-12h-6.6z" fill="currentColor"/></svg>';
    const BS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5h11v14H9l-6-7z"/><path d="m12.5 9.5 5 5M17.5 9.5l-5 5"/></svg>';

    /* ── 그림 자판 (누르면 입력됨) ── */
    function Keyboard(host, onKey) {
      const el = h('div', 'tk-kb');
      el.innerHTML = ROWS.map((r, i) => `<div class="tk-row r${i}">${i === 2 ? '<button class="tk-k sh" type="button" data-k="⇧" aria-label="Shift">⇧</button>' : ''}${r.map((j) => `<button class="tk-k" type="button" data-k="${j}"><span class="b">${j}</span>${SHIFTED[j] ? `<span class="s">${SHIFTED[j]}</span>` : ''}</button>`).join('')}${i === 2 ? `<button class="tk-k bs" type="button" data-k="⌫" aria-label="Delete">${BS}</button>` : ''}</div>`).join('');
      host.appendChild(el);
      let shift = false;
      const keyEl = (j) => el.querySelector(`[data-k="${j}"]`);
      el.addEventListener('pointerdown', (e) => { if (e.target.closest('.tk-k')) e.preventDefault(); });      // 입력칸의 포커스(휴대폰 자판)를 빼앗지 않음
      el.addEventListener('click', (e) => {
        const b = e.target.closest('.tk-k'); if (!b) return;
        const k = b.dataset.k;
        if (k === '⇧') { shift = !shift; el.classList.toggle('shift', shift); return; }
        b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
        onKey(k === '⌫' ? k : shift && SHIFTED[k] ? SHIFTED[k] : k);
        if (shift) { shift = false; el.classList.remove('shift'); }
      });
      return {
        el,
        mark(next, bad) {                                            // 다음 키 반짝 · 틀렸을 때는 지우기 키
          el.querySelectorAll('.tk-k.on, .tk-k.bad').forEach((b) => b.classList.remove('on', 'bad'));
          if (bad) { const b = keyEl('⌫'); if (b) b.classList.add('bad'); return; }
          if (!next) return;
          const base = BASE[next] || next, b = keyEl(base);
          if (b) b.classList.add('on');
          if (BASE[next]) { const s = keyEl('⇧'); if (s) s.classList.add('on'); }
        },
      };
    }

    /* ── 입력: 숨은 입력칸 하나를 계속 씀 (휴대폰 자판이 화면 바뀔 때마다 닫히지 않게) ── */
    function Stream(host, onChange) {
      const inp = h('textarea', 'tk-in');
      inp.setAttribute('autocapitalize', 'off'); inp.setAttribute('autocomplete', 'off'); inp.setAttribute('autocorrect', 'off'); inp.setAttribute('spellcheck', 'false');
      inp.setAttribute('aria-label', 'Type here'); inp.rows = 1; inp.lang = 'ko';
      inp.readOnly = true; inp.setAttribute('inputmode', 'none'); inp.tabIndex = -1;      // 218단계: 휴대폰 자판이 뜨지 않게 (화면 자판만)
      host.appendChild(inp);
      let base = 0, composing = false;
      const K = () => keysOf(inp.value);
      const trim = () => {                                           // 이미 끝낸 부분은 지움 (조합 중이 아닐 때만 — 아이폰 자판이 꼬이지 않게)
        if (composing || !base) return;
        const v = inp.value; let n = 0, j = 0;
        for (const ch of v) { const k = keysOf(ch).length; if (n + k > base) break; n += k; j += ch.length; if (n === base) break; }
        if (n === base && j > 0) { inp.value = v.slice(j); base = 0; }
      };
      const fire = () => { const all = K(); if (all.length < base) base = all.length; onChange(all.slice(base)); };
      inp.addEventListener('compositionstart', () => { composing = true; });
      inp.addEventListener('compositionend', () => { composing = false; setTimeout(() => { trim(); }, 0); });
      inp.addEventListener('input', (e) => { if (e && e.isComposing === false) composing = false; fire(); if (!composing) trim(); });
      return {
        inp,
        keys: () => K().slice(base),
        reset() { base = K().length; trim(); },                      // 다음 문제: 지금까지 친 것은 끝난 것으로
        push(k) {                                                   // 그림 자판
          const all = K();
          if (k === '⌫') { if (all.length > base) all.pop(); } else all.push(k);
          inp.value = compose(all); composing = false; fire(); trim();
        },
        focus() { /* 218단계: 휴대폰 자판을 띄우지 않음 */ },
        blur() { inp.blur(); },
      };
    }

    /* 218단계: 컴퓨터 자판 (같은 자리 키 → 자모 · Backspace) */
    function hardKeys(L, onKey) {
      L.on(document, 'keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === 'Backspace') { e.preventDefault(); onKey('⌫'); return; }
        const m = /^Key([A-Z])$/.exec(e.code || ''); if (!m) return;
        const j = L2J[e.shiftKey ? m[1] : m[1].toLowerCase()]; if (!j) return;
        e.preventDefault(); onKey(j);
      });
    }
    /* ── 목록 ── */
    const Home = {
      id: 'type',
      mount(v) {
        Shell.title(''); Shell.back(() => Shell.go(Units)); Sound.song('calm');
        v.classList.add('scroll');
        const best = +store.get('lrh-type-best') || 0;
        const wrap = h('section', 'list', `<h2 class="h-title">Learn to Type in Korean</h2>`);
        STAGES.forEach((s, i) => {
          const st = ST(s.id), c = h('button', 'card unit chap', `<span class="u-num">${i + 1}</span><span class="tx"><b>${esc2(s.title)} <span class="tk-ko" lang="ko">${s.ko}</span></b><span class="u-desc">${esc2(s.desc)}</span><span class="meta">${status(st)}<span class="min">${s.items.length} items</span>${SecCoin.tag('type:' + s.id)}</span></span>`);
          c.type = 'button'; c.style.setProperty('--i', i);
          c.setAttribute('aria-label', `Step ${i + 1}: ${s.title}. ${STATUS[st]}.`);
          c.addEventListener('click', () => Shell.go(Stage, i));
          wrap.appendChild(c);
        });
        const ch = h('button', 'card unit chap tk-chc', `<span class="u-num rv-ic">${BOLT}</span><span class="tx"><b>Challenge Your Typing Speed</b><span class="u-desc">Type as many words as you can in 60 seconds.</span><span class="meta">${best ? `<span class="tk-best">Best: ${best} 타</span>` : ''}<span class="sc-tag" aria-label="Earn 20 coins each time">${SecCoin.COIN}<b>+20</b></span></span></span>`);
        ch.type = 'button'; ch.style.setProperty('--i', STAGES.length);
        ch.addEventListener('click', () => Shell.go(Challenge));
        wrap.appendChild(ch);
        v.appendChild(wrap);
      },
    };
    const esc2 = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

    /* ── 단계 화면: 위로 밀며 하나씩 ── */
    const Stage = (() => {
      let L, S, root, stage, kb, io, offs = [];
      function mount(v, idx) {
        const sg = STAGES[idx]; L = Life(); offs = [];
        S = { sg, idx, i: 0, busy: false, ok: new Set(), err: false, errs: 0 };
        Progress.start('type', sg.id);
        Shell.title(sg.title); Shell.back(() => Shell.go(Home)); Sound.song('calm');
        v.classList.remove('scroll');
        v.innerHTML = `<section class="tk">
          <div class="ip-top"><span class="ip-ch">Step ${idx + 1} · ${sg.ko}</span><span class="ip-bar" aria-hidden="true"><i></i></span><span class="ip-n"></span></div>
          <div class="tk-stage"></div>
          <div class="tk-type" aria-hidden="true"></div>
          <div class="tk-kbw"><div class="tk-kbh"><button class="tk-hint" type="button" aria-pressed="true"></button></div></div>
        </section>`;
        root = v.firstElementChild; stage = root.querySelector('.tk-stage');
        kb = Keyboard(root.querySelector('.tk-kbw'), (k) => io.push(k));
        io = Stream(root.querySelector('.tk-type'), onKeys);
        hardKeys(L, (k) => { if (!root.classList.contains('ended')) io.push(k); });
        const hb = root.querySelector('.tk-hint');
        const syncHint = () => { const on = hintOn(); hb.textContent = on ? 'Hide Hint' : 'Show Hint'; hb.setAttribute('aria-pressed', String(on)); root.classList.toggle('nohint', !on); };
        hb.addEventListener('pointerdown', (e) => e.preventDefault());
        hb.addEventListener('click', () => { store.set(KB_ON, hintOn() ? '0' : '1'); syncHint(); Sound.tap(); });
        syncHint();
        Swipe(stage, { next: () => go(S.i + 1, 1), prev: () => go(S.i - 1, -1), scroller: () => null, drag: () => {}, cancel: () => {} }, offs);
        if (window.visualViewport) { const fit = () => { if (!root.isConnected) return; const vv = window.visualViewport, top = root.getBoundingClientRect().top; root.style.height = Math.max(300, Math.round(vv.height + vv.offsetTop - Math.max(0, top) - 6)) + 'px'; }; L.on(window.visualViewport, 'resize', fit); fit(); }
        go(0, 0);
      }
      function unmount() { if (L) L.end(); L = null; offs.forEach((f) => f()); offs = []; if (io) io.blur(); HUB.audio.voiceReset(); }
      function go(i, dir) {
        if (S.busy || i < 0) return;
        if (i > S.i && !S.ok.has(S.i)) { nudge(); return; }      // 다 치기 전에는 못 넘어감
        if (i >= S.sg.items.length) { finish(); return; }
        S.i = i; S.err = false; io.reset();
        const t = S.sg.items[i], card = h('div', 'tk-card cur');
        const single = [...t].length === 1;
        card.innerHTML = `<p class="tk-tgt${single ? ' one' : ''}" lang="ko">${esc2(t)}</p><p class="tk-got" lang="ko" aria-live="polite"></p><p class="tk-msg"></p>`;
        const old = stage.querySelector('.tk-card.cur');
        if (old && dir) { old.classList.remove('cur'); old.classList.add(dir > 0 ? 'up' : 'down'); setTimeout(() => old.remove(), 420); card.classList.add(dir > 0 ? 'from-b' : 'from-t'); S.busy = true; setTimeout(() => { S.busy = false; }, 380); }
        else if (old) old.remove();
        stage.appendChild(card); void card.offsetWidth; card.classList.remove('from-b', 'from-t');
        nav(); onKeys(io.keys());
      }
      function nav() {
        const n = S.sg.items.length;
        root.querySelector('.ip-bar i').style.width = ((S.i + (S.ok.has(S.i) ? 1 : 0)) / n * 100) + '%';
        root.querySelector('.ip-n').textContent = `${S.i + 1}/${n}`;
      }
      function nudge() { const c = stage.querySelector('.tk-card.cur'); if (!c) return; c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); }
      function onKeys(cur) {
        if (!L || !L.alive) return;
        const t = S.sg.items[S.i], T = keysOf(t), card = stage.querySelector('.tk-card.cur'); if (!card) return;
        const got = card.querySelector('.tk-got'), msg = card.querySelector('.tk-msg');
        if (S.ok.has(S.i)) { kb.mark(null); return; }
        let m = 0; while (m < cur.length && m < T.length && cur[m] === T[m]) m++;
        const bad = m < cur.length;
        got.innerHTML = cur.length ? `<span class="ok">${esc2(compose(cur.slice(0, m)))}</span>${bad ? `<span class="no">${esc2(compose(cur).slice(compose(cur.slice(0, m)).length) || cur.slice(m).join(''))}</span>` : ''}` : '';
        if (bad) {
          if (!S.err) { S.err = true; S.errs++; Sound.error ? Sound.error() : Sound.pop(); }
          msg.textContent = ''; msg.className = 'tk-msg bad';      // 219단계: 영어 설명 없이 — 빨간 글자와 반짝이는 ⌫ 키로 알려 줌
          kb.mark(null, true); return;
        }
        S.err = false;
        if (m === T.length) { win(card); return; }
        if (msg.classList.contains('bad')) { msg.textContent = ''; msg.className = 'tk-msg'; }
        kb.mark(T[m]);
      }
      function win(card) {
        S.ok.add(S.i); kb.mark(null); nav();
        const t = S.sg.items[S.i], my = S.i;
        card.classList.add('won'); card.querySelector('.tk-msg').textContent = ''; card.querySelector('.tk-got').innerHTML = `<span class="ok">${esc2(t)}</span>`;
        Sound.success(); HUB.audio.voiceReset(); say(t, 'tk:' + my);
        try { confetti(card.querySelector('.tk-tgt')); } catch (e) { /* 무시 */ }
        L.later(() => { if (S.i === my) go(my + 1, 1); }, 900);      // 위로 밀리며 다음
      }
      function finish() {
        Progress.done('type', S.sg.id);
        const won = SecCoin.give('type:' + S.sg.id, 'Hangul · Typing · ' + S.sg.title);
        const nx = STAGES[S.idx + 1];
        const card = h('div', 'tk-card cur tk-end');
        card.innerHTML = `<div class="pr-end-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></div>
          <h3 class="pr-h">Step complete!</h3>${won ? `<p class="pr-coin">${SecCoin.COIN}+${SecCoin.N} coins</p>` : ''}<p class="pr-say">${S.errs ? `${S.errs} mistake${S.errs > 1 ? 's' : ''}. ` : 'No mistakes! '}Great typing.</p>
          <div class="pr-end-btns">${nx ? `<button class="cta" type="button" data-a="nx">Next: ${esc2(nx.title)}</button>` : '<button class="cta" type="button" data-a="ch">Challenge Your Typing Speed</button>'}<button class="ghost" type="button" data-a="list">All steps</button></div>`;
        const old = stage.querySelector('.tk-card.cur'); if (old) { old.classList.remove('cur'); old.classList.add('up'); setTimeout(() => old.remove(), 420); }
        card.classList.add('from-b'); stage.appendChild(card); void card.offsetWidth; card.classList.remove('from-b');
        root.querySelector('.ip-bar i').style.width = '100%'; root.querySelector('.ip-n').textContent = '';
        io.blur(); root.classList.add('ended'); kb.mark(null);
        const b = card.querySelector('[data-a="nx"]'); if (b) b.addEventListener('click', () => Shell.go(Stage, S.idx + 1));
        const c2 = card.querySelector('[data-a="ch"]'); if (c2) c2.addEventListener('click', () => Shell.go(Challenge));
        card.querySelector('[data-a="list"]').addEventListener('click', () => Shell.go(Home));
        setTimeout(() => { try { confetti(card); } catch (e) { /* 무시 */ } }, 300);
      }
      return { id: 'type-stage', mount, unmount };
    })();

    /* ── 60초 타수 도전 ── */
    const Challenge = (() => {
      const SEC = 60;
      let L, S, root, kb, io, offs = [];
      function words() {
        const seen = new Set(), out = [];
        const add = (ko) => { const w = String(ko || '').replace(/[^가-힣]/g, ''); if (w.length >= 1 && w.length <= 4 && !seen.has(w)) { seen.add(w); out.push(w); } };
        UNITS.forEach((u) => (u.words || []).forEach((w) => add(w.ko)));
        try { REVIEW.forEach((r) => r.words.forEach((w) => add(w.ko))); } catch (e) { /* 없음 */ }
        STAGES.forEach((s) => s.items.forEach((t) => { if ([...t].length > 1) add(t); }));
        return shuffle(out);
      }
      function mount(v) {
        L = Life(); offs = [];
        S = { phase: 'ready', list: words(), qi: 0, keys: 0, wrong: 0, done: 0, err: false, t0: 0, combo: 0, best: +store.get('lrh-type-best') || 0 };
        Shell.title('Typing Speed'); Shell.back(() => Shell.go(Home)); Sound.song('calm');
        v.classList.remove('scroll');
        v.innerHTML = `<section class="tk tkc" data-phase="ready">
          <div class="tkc-top"><span class="tkc-time"><b>${SEC}</b>s</span><span class="tkc-bar"><i></i></span><span class="tkc-spd"><b>0</b> 타</span></div>
          <div class="tkc-stage"><div class="tkc-q"></div><p class="tk-got" lang="ko"></p><p class="tkc-next" lang="ko"></p></div>
          <div class="tk-type" aria-hidden="true"></div>
          <div class="tk-kbw"><div class="tk-kbh"><span class="tkc-cnt">0 words</span><button class="tk-hint" type="button"></button></div></div>
          <div class="tkc-intro"><div class="tkc-ic" aria-hidden="true">${BOLT}</div><h3 class="pr-h">Challenge Your Typing Speed</h3><p class="pr-coin" aria-label="+20 coins">${SecCoin.COIN}+20</p>${S.best ? `<p class="tk-best big">Best: ${S.best} 타</p>` : ''}<button class="cta tkc-go" type="button">Start</button></div>
          <div class="tkc-end" hidden></div>
        </section>`;
        root = v.firstElementChild;
        kb = Keyboard(root.querySelector('.tk-kbw'), (k) => { if (S.phase === 'run') io.push(k); });
        io = Stream(root.querySelector('.tk-type'), onKeys);
        const hb = root.querySelector('.tk-hint');
        const syncHint = () => { const on = hintOn(); hb.textContent = on ? 'Hide Hint' : 'Show Hint'; root.classList.toggle('nohint', !on); };
        hb.addEventListener('pointerdown', (e) => e.preventDefault());
        hb.addEventListener('click', () => { store.set(KB_ON, hintOn() ? '0' : '1'); syncHint(); });
        syncHint();
        root.querySelector('.tkc-go').addEventListener('click', start);
        hardKeys(L, (k) => { if (S.phase === 'run') io.push(k); });
        if (window.visualViewport) { const fit = () => { if (!root.isConnected) return; const vv = window.visualViewport, top = root.getBoundingClientRect().top; root.style.height = Math.max(300, Math.round(vv.height + vv.offsetTop - Math.max(0, top) - 6)) + 'px'; }; L.on(window.visualViewport, 'resize', fit); fit(); }
        L.on(document, 'visibilitychange', () => { if (document.hidden && S.phase === 'run') end(true); });
      }
      function unmount() { if (L) L.end(); L = null; cancelAnimationFrame(S && S.raf); offs.forEach((f) => f()); offs = []; if (io) io.blur(); HUB.audio.voiceReset(); }
      function start() {
        if (S.phase !== 'ready') return;
        Sound.unlock && Sound.unlock();
        root.dataset.phase = 'run'; S.phase = 'run'; S.t0 = performance.now(); io.reset(); show();
        const tick = () => {
          if (!L || !L.alive || S.phase !== 'run') return;
          const left = Math.max(0, SEC - (performance.now() - S.t0) / 1000);
          root.querySelector('.tkc-time b').textContent = Math.ceil(left);
          root.querySelector('.tkc-bar i').style.width = (left / SEC * 100) + '%';
          root.classList.toggle('late', left < 10);
          const el = (performance.now() - S.t0) / 60000;
          root.querySelector('.tkc-spd b').textContent = el > 0.05 ? Math.round(S.keys / el) : 0;
          if (left <= 0) { end(false); return; }
          S.raf = requestAnimationFrame(tick);
        };
        S.raf = requestAnimationFrame(tick);
      }
      function show() {                                              // 다음 낱말: 기다리지 않고 바로
        if (S.qi >= S.list.length) { S.list = S.list.concat(shuffle(S.list.slice())); }
        const w = S.list[S.qi], q = root.querySelector('.tkc-q');
        q.innerHTML = `<span class="tkc-w" lang="ko">${esc2(w)}</span>`;
        q.classList.remove('pop'); void q.offsetWidth; q.classList.add('pop');
        root.querySelector('.tkc-next').textContent = S.list.slice(S.qi + 1, S.qi + 3).join('  ·  ');
        S.err = false; onKeys(io.keys());
      }
      function onKeys(cur) {
        if (!S || S.phase !== 'run') return;
        const w = S.list[S.qi], T = keysOf(w), got = root.querySelector('.tk-got');
        let m = 0; while (m < cur.length && m < T.length && cur[m] === T[m]) m++;
        const bad = m < cur.length;
        got.innerHTML = cur.length ? `<span class="ok">${esc2(compose(cur.slice(0, m)))}</span>${bad ? `<span class="no">${esc2(cur.slice(m).join(''))}</span>` : ''}` : '';
        if (bad) { if (!S.err) { S.err = true; Sound.error ? Sound.error() : Sound.pop(); } S.wrong++; S.combo = 0; kb.mark(null, true); root.classList.add('oops'); return; }
        root.classList.remove('oops'); S.err = false;
        S.partial = m;
        if (m === T.length) {
          S.keys += T.length; S.done++; S.combo++; S.qi++; S.partial = 0;
          root.querySelector('.tkc-cnt').textContent = `${S.done} word${S.done > 1 ? 's' : ''}${S.combo >= 3 ? ` · ${S.combo} combo!` : ''}`;
          HUB.audio.voiceReset(); HUB.audio.say({ text: w, lang: 'ko', rec: VOICE[w] || null, key: 'tkc:' + S.qi });      // 친 낱말 소리 (앞 소리는 끊고 지금 것만)
          Sound.tap(); io.reset(); show(); return;
        }
        kb.mark(T[m]);
      }
      function end(hidden) {
        if (S.phase !== 'run') return;
        S.phase = 'end'; root.dataset.phase = 'end'; cancelAnimationFrame(S.raf); io.blur(); kb.mark(null);
        const keys = S.keys + (S.partial || 0), spd = Math.round(keys / (SEC / 60)), acc = keys + S.wrong ? Math.round(keys / (keys + S.wrong) * 100) : 100;
        const rec = !hidden && spd > S.best; if (rec) store.set('lrh-type-best', String(spd));
        const coins = hidden || !S.done ? 0 : 20;      // 134단계: 타수와 관계없이 한 판(60초)을 끝내면 +20 (한 낱말도 안 쳤거나 도중에 나가면 없음)
        if (coins) { try { HUB.bonus('type:ch:' + Date.now().toString(36), 'Hangul · Typing Speed', coins); } catch (e) { /* 무시 */ } }
        const lv = spd >= 500 ? 'Typing master!' : spd >= 350 ? 'Very fast!' : spd >= 200 ? 'Nice speed!' : spd >= 100 ? 'Good start!' : 'Keep practicing!';
        const e = root.querySelector('.tkc-end'); e.hidden = false;
        e.innerHTML = `<p class="tkc-lv">${lv}</p><p class="tkc-big"><b>${spd}</b><span>타</span></p>${rec ? '<p class="tkc-rec">New record!</p>' : S.best ? `<p class="tk-best">Best: ${S.best} 타</p>` : ''}
          <div class="tkc-stats"><span><b>${S.done}</b>words</span><span><b>${acc}%</b>accuracy</span><span><b>${keys}</b>keys</span></div>
          ${coins ? `<p class="pr-coin">${SecCoin.COIN}+${coins} coins</p>` : ''}
          <div class="pr-end-btns"><button class="cta" type="button" data-a="again">Try Again</button><button class="ghost" type="button" data-a="list">All steps</button></div>`;
        e.querySelector('[data-a="again"]').addEventListener('click', () => Shell.go(Challenge));
        e.querySelector('[data-a="list"]').addEventListener('click', () => Shell.go(Home));
        Sound.fanfare ? Sound.fanfare() : Sound.success();
        setTimeout(() => { try { confetti(e); } catch (x) { /* 무시 */ } }, 250);
        window.__typeResult = { spd, keys, done: S.done, acc };
      }
      return { id: 'type-ch', mount, unmount };
    })();
    window.__type = { keysOf, compose, strokes };      // 확인용
    return { Home, Stage, Challenge, STAGES, status: () => { const v = STAGES.map((s) => ST(s.id)); return v.every((x) => x === 2) ? 2 : v.some((x) => x > 0) ? 1 : 0; } };
  })();

  window.__hgGo = (k) => Shell.go(k === 'type' ? Typing.Home : k === 'type-ch' ? Typing.Challenge : Typing.Home);      // 확인용
  const JR_IMG = {"track": {"w": 724, "h": 1990, "rows": [141, 389.5, 638, 886.5, 1134.8, 1382.3, 1632, 1880.5], "cr": 541, "cl": 184, "x0": 34, "x1": 693, "tie": 36.5, "ml": 231, "mw": 159, "mr": 509}, "train": {"w": 600, "h": 297, "ground": 295.5242236024845}};      // 조각 그림 크기와 잇는 자리 (journey/meta.json)
  const JR_COL = [['#EE9A7E', '#D86A4E'], ['#A9C49A', '#7A9E6B'], ['#F1C66D', '#D9A23A'], ['#9DBCD6', '#6E96BA'], ['#C3A6CB', '#9A7BA6'], ['#E8A3A3', '#C87878'], ['#B5CFA0', '#86A970'], ['#F2B07C', '#D9864A']];
  const jrEsc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const JR_BR = { 'Aspirated & Double Consonants': 'Aspirated &amp; Double<br>Consonants' };      // 두 줄로 나눌 자리 (의미 단위)
  const JR_T = {"box": [72, 160, 1700, 830], "split": 768, "scale": 0.5, "wagon": {"w": 348, "h": 335, "wheels": [[157.5, 542, 106], [449, 543.5, 106]], "rim": 304, "seat": [78, 583]}, "loco": {"x0": 628, "w": 500, "h": 335, "wheels": [[269, 539, 126], [656.5, 538.5, 126]], "chimney": [699, 76]}, "ground": 666, "steam": [[220, 178], [220, 195], [220, 206]], "ride": {"maltese": {"w": 338, "h": 280, "cx": 0.572}, "greyhound": {"w": 288, "h": 280, "cx": 0.611}, "shihtzu": {"w": 319, "h": 280, "cx": 0.564}, "pom": {"w": 319, "h": 280, "cx": 0.58}, "korshort": {"w": 278, "h": 280, "cx": 0.591}, "british": {"w": 271, "h": 280, "cx": 0.585}, "siamese": {"w": 276, "h": 280, "cx": 0.576}, "ragdoll": {"w": 313, "h": 280, "cx": 0.564}, "minirex": {"w": 267, "h": 280, "cx": 0.579}, "lop": {"w": 317, "h": 280, "cx": 0.557}, "hamster": {"w": 291, "h": 280, "cx": 0.572}, "djungarian": {"w": 338, "h": 280, "cx": 0.58}, "giraffe": {"w": 224, "h": 280, "cx": 0.546}, "sloth": {"w": 298, "h": 280, "cx": 0.531}, "chihuahua": {"w": 253, "h": 280, "cx": 0.543}, "yorkie": {"w": 250, "h": 280, "cx": 0.569}, "jrt": {"w": 218, "h": 280, "cx": 0.551}, "golden": {"w": 273, "h": 280, "cx": 0.501}}};      // 132단계: 기차 그림 크기·바퀴·굴뚝·탑승 펫 자리
  /* ═════════ 132단계: 한글 학습 진도 지도 — 기차 여행 ═════════
     · 꼬불꼬불 세로 기찻길(SVG로 그림 · 화면 폭이 바뀌어도 기차·정차역·길이 한 몸) 위에 정차역 1~8 + 종착역 Last Day
     · 기차 = 실제 진도: 앞에서부터 이어서 끝낸 챕터 수만큼의 정차역에 섬 (건너뛴 챕터는 완료로 치지 않음, 뒤로는 안 감).
       지도에 돌아왔을 때 진도가 늘었으면 그 역까지 기찻길을 따라 달려감 (천천히 출발 → 달림 → 천천히 멈춤)
     · 기관차·객차·바퀴·연결봉·증기·탑승 펫이 모두 따로 움직임. 펫 = My Pet에서 고른 펫
     · 소리: 출발 뿌우~ · 달리는 동안 칙칙폭폭(바퀴 도는 빠르기에 맞춤) · 멈출 때 치익 · 누르면 짧은 기적 · 종착역 팡파르 (효과음 설정을 따름) */
  const Units = (() => {
    const T = JR_T, SW = T.box[2] - T.box[0];
    const KEY = 'lrh-jr-at';
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);      // 천천히 출발 · 천천히 멈춤
    const RIDE = T.ride;
    const FIT = { hamster: [0.74, 0.1], djungarian: [0.7, 0.1], minirex: [1.02, 0.12], lop: [0.95, 0.12], giraffe: [1.5, 0.3], sloth: [0.98, 0.12], maltese: [0.94, 0.12], pom: [0.92, 0.12], shihtzu: [0.94, 0.12], greyhound: [1.02, 0.12], korshort: [0.92, 0.12], british: [0.92, 0.12], siamese: [0.92, 0.12], ragdoll: [0.94, 0.12] };
    const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
    const STAR_D = 'M50 8.0L65.3 32.0L92.8 39.1L74.7 61.0L76.5 89.4L50 79.0L23.5 89.4L25.3 61.0L7.2 39.1L34.7 32.0Z';      // 226단계: 마지막 역 별 버튼
    const STAR = `<svg class="jr-star" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="jrStarG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE680"/><stop offset=".55" stop-color="#FFC93A"/><stop offset="1" stop-color="#F5A51E"/></linearGradient></defs>`
      + `<path class="sh" d="${STAR_D}" transform="translate(0 5)" fill="#D9861A" stroke="#D9861A" stroke-width="9" stroke-linejoin="round"/>`
      + `<path d="${STAR_D}" fill="url(#jrStarG)" stroke="#fff" stroke-width="6" stroke-linejoin="round" paint-order="stroke"/>`
      + `<path d="M38 37.5 49.8 17 54 28" fill="none" stroke="#FFF7D6" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/></svg>`;
    let L = null, V = null, S = null;

    function stops() {
      return [{ t: 'Introduction to Hangul', html: 'Introduction to Hangul', go: () => Shell.go(Intro.Home), st: () => Intro.status() }]
        .concat(UNITS.map((u) => ({ t: u.title, html: JR_BR[u.title] || jrEsc(u.title), go: () => Shell.go(Activities, u), st: () => Progress.unit(u.id) })))
        .concat([{ t: 'Basic Pronunciation Rules', html: 'Basic Pronunciation<br>Rules', go: () => Shell.go(Pron.Home), st: () => Pron.status() },
          { t: 'Learn to Type in Korean', html: 'Learn to Type<br>in Korean', go: () => Shell.go(Typing.Home), st: () => Typing.status() }]);
    }

    /* ── 기찻길 모양: 줄(가로 곧은 길) + 양 끝 굽이(¼원 · 세로 곧은 길 · ¼원) ── */
    function geo(M, n) {
      const pad = 10, dot0 = clamp(Math.round(M * 0.15), 44, 58), dot = clamp(Math.round(M * 0.19), 52, 74), big = Math.round(dot * 1.6), R = clamp(Math.round(M * 0.115), 30, 50);      // 226단계: 번호 버튼을 키움 · 마지막(8번)은 더 큰 별
      const xL = pad + R, xR = M - pad - R, rowLen = xR - xL;
      const trW = Math.round(clamp(Math.min(M * 0.5, rowLen - dot0 - 14), 120, 205)), k = trW / SW, trH = (T.box[3] - T.box[1]) * k;
      const above = Math.round(trH * 1.32), gap = Math.max(150, above + 76), top = above + 12;
      const rows = Array.from({ length: n }, (_, r) => top + r * gap);      // 137단계: 8번 역 줄이 마지막 (8번 = Last Day)
      const segs = []; let len = 0;
      const line = (x0, y0, x1, y1, extra) => { const l = Math.hypot(x1 - x0, y1 - y0); segs.push(Object.assign({ t: 'L', x0, y0, x1, y1, s0: len, len: l }, extra)); len += l; };
      const arc = (cx, cy, r, a0, a1, extra) => { const l = Math.abs(a1 - a0) * r; segs.push(Object.assign({ t: 'A', cx, cy, r, a0, a1, s0: len, len: l }, extra)); len += l; };
      const P = Math.PI / 2;
      line(pad - 2, rows[0], xR, rows[0], { row: 0, dir: 1 });
      for (let r = 0; r < n - 1; r++) {
        const y0 = rows[r], y1 = rows[r + 1], d0 = r % 2 ? -1 : 1, tn = { turn: r, from: d0 };
        if (d0 > 0) { arc(xR, y0 + R, R, -P, 0, Object.assign({ tu: [0, 0.25] }, tn)); line(xR + R, y0 + R, xR + R, y1 - R, Object.assign({ tu: [0.25, 0.75] }, tn)); arc(xR, y1 - R, R, 0, P, Object.assign({ tu: [0.75, 1] }, tn)); }
        else { arc(xL, y0 + R, R, -P, -2 * P, Object.assign({ tu: [0, 0.25] }, tn)); line(xL - R, y0 + R, xL - R, y1 - R, Object.assign({ tu: [0.25, 0.75] }, tn)); arc(xL, y1 - R, R, 2 * P, P, Object.assign({ tu: [0.75, 1] }, tn)); }
        const d1 = -d0, last = r + 1 === n - 1, xe = last ? (d1 > 0 ? M - pad - big / 2 - 2 : pad + big / 2 + 2) : d1 > 0 ? xR : xL;      // 226단계: 마지막 줄은 별 버튼 가운데에서 끝 (끝이 별에 가려 안 보임)
        line(d1 > 0 ? xL : xR, y1, xe, y1, { row: r + 1, dir: d1 });
      }
      return { M, pad, dot, big, R, xL, xR, rowLen, trW, k, trH, above, gap, top, rows, segs, len, n };
    }
    function at(G, s) {                                              // 길이 s 지점: 위치 · 방향 · 바라보는 쪽(f: 1 오른쪽, -1 왼쪽)
      const segs = G.segs; let sg = segs[0];
      if (s <= 0) sg = segs[0]; else if (s >= G.len) sg = segs[segs.length - 1]; else { for (const x of segs) { if (s <= x.s0 + x.len) { sg = x; break; } } }
      const u = (s - sg.s0) / sg.len;
      let x, y, tx, ty;
      if (sg.t === 'L') { x = sg.x0 + (sg.x1 - sg.x0) * u; y = sg.y0 + (sg.y1 - sg.y0) * u; tx = (sg.x1 - sg.x0) / sg.len; ty = (sg.y1 - sg.y0) / sg.len; }
      else { const a = sg.a0 + (sg.a1 - sg.a0) * u, sd = Math.sign(sg.a1 - sg.a0); x = sg.cx + sg.r * Math.cos(a); y = sg.cy + sg.r * Math.sin(a); tx = -Math.sin(a) * sd; ty = Math.cos(a) * sd; }
      let f;
      if (sg.tu) { const tu = sg.tu[0] + (sg.tu[1] - sg.tu[0]) * clamp(u, 0, 1), c = Math.cos(Math.PI * clamp((tu - 0.3) / 0.4, 0, 1)); f = sg.from * (Math.abs(c) < 0.14 ? Math.sign(c || 1) * 0.14 : c); }      // 굽이 가운데에서 돌아섬
      else f = sg.dir;
      return { x, y, tx, ty, f };
    }
    const sOnRow = (G, r, x) => { const sg = G.segs.find((q) => q.row === r); return sg.s0 + Math.abs(x - sg.x0); };
    function railD(G, off) {                                         // 가운데 선에서 off만큼 떨어진 레일
      let d = '';
      G.segs.forEach((sg, i) => {
        const p0 = at(G, sg.s0 + 0.01), p1 = at(G, sg.s0 + sg.len - 0.01);
        const o0 = [p0.x - p0.ty * off, p0.y + p0.tx * off], o1 = [p1.x - p1.ty * off, p1.y + p1.tx * off];
        if (!i) d += `M${o0[0].toFixed(1)} ${o0[1].toFixed(1)}`;
        if (sg.t === 'L') d += `L${o1[0].toFixed(1)} ${o1[1].toFixed(1)}`;
        else { const r = Math.hypot(o0[0] - sg.cx, o0[1] - sg.cy); d += `A${r.toFixed(1)} ${r.toFixed(1)} 0 0 ${sg.a1 > sg.a0 ? 1 : 0} ${o1[0].toFixed(1)} ${o1[1].toFixed(1)}`; }
      });
      return d;
    }
    function trackSVG(G, H) {
      const tw = clamp(G.trW * 0.15, 20, 28), tt = clamp(tw * 0.27, 5.5, 8), gapT = tt * 2.6, rh = tw * 0.27;
      let ties = '';
      for (let s = gapT * 0.5; s < G.len; s += gapT) { const p = at(G, s), deg = Math.atan2(p.ty, p.tx) * 180 / Math.PI; ties += `<rect x="${(-tt / 2).toFixed(1)}" y="${(-tw / 2).toFixed(1)}" width="${tt.toFixed(1)}" height="${tw.toFixed(1)}" rx="${(tt * 0.32).toFixed(1)}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${deg.toFixed(1)})"/>`; }
      const end = at(G, G.len), st = at(G, 0);
      return `<svg class="jt-track" width="${G.M}" height="${H}" viewBox="0 0 ${G.M} ${H}" aria-hidden="true"><defs><linearGradient id="jtTie" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F7C474"/><stop offset=".55" stop-color="#EFA64B"/><stop offset="1" stop-color="#E39439"/></linearGradient></defs>
        <g fill="url(#jtTie)" stroke="#D88A35" stroke-width=".6">${ties}</g>
        <g fill="none" stroke-linecap="round"><path d="${railD(G, -rh)}" stroke="#8E4A22" stroke-width="5.2" opacity=".35" transform="translate(0 1.4)"/><path d="${railD(G, rh)}" stroke="#8E4A22" stroke-width="5.2" opacity=".35" transform="translate(0 1.4)"/>
        <path d="${railD(G, -rh)}" stroke="#B8642F" stroke-width="4.2"/><path d="${railD(G, rh)}" stroke="#B8642F" stroke-width="4.2"/><path d="${railD(G, -rh)}" stroke="#D98A52" stroke-width="1.3" opacity=".7" transform="translate(0 -.9)"/><path d="${railD(G, rh)}" stroke="#D98A52" stroke-width="1.3" opacity=".7" transform="translate(0 -.9)"/></g>
        <rect x="${(st.x - 6).toFixed(1)}" y="${(st.y - tw * 0.62).toFixed(1)}" width="8" height="${(tw * 1.24).toFixed(1)}" rx="3" fill="#C9583D"/>
        </svg>`;      // 226단계: 끝 멈춤대 없음 (별 버튼이 기찻길 끝을 덮음)
    }

    /* ── 기차 ── */
    function trainHTML(G) {
      const k = G.k, W = T.wagon, Lo = T.loco, H = (T.box[3] - T.box[1]) * k, S2 = T.scale;
      const wh = (w, img, cls) => `<img class="jt-wh${cls || ''}" src="journey/train/${img}" alt="" draggable="false" style="left:${((w[0] - w[2]) * k).toFixed(1)}px;top:${((w[1] - w[2]) * k).toFixed(1)}px;width:${(w[2] * 2 * k).toFixed(1)}px;height:${(w[2] * 2 * k).toFixed(1)}px">`;
      const id = HUB.petBreed ? HUB.petBreed() : null, rd = id && RIDE[id], fit = (id && FIT[id]) || [1.5, 0.44];
      const petH = H * 0.92 * fit[0], seatH = petH * 1.25, rim = W.rim * k, seatC = (W.seat[0] + W.seat[1]) / 2 * k;
      let pet = '';
      const bb = id && window.__baby && window.__baby.is(id) ? window.__baby.ride(id) : null;      // 197단계: 아기는 아기 기차 칸(앉기·손 흔들기)
      if (bb) {
        const sz = petH * 0.95, left = seatC - bb.cx * sz, st = `background-image:url(${bb.src});background-size:${bb.size}`;
        pet = `<div class="jt-pet baby" style="left:${left.toFixed(1)}px;bottom:${(-(1 - bb.cut) * sz).toFixed(1)}px;width:${sz.toFixed(1)}px;height:${sz.toFixed(1)}px"><i class="f0" style="${st};background-position:${bb.p0}"></i><i class="f1" style="${st};background-position:${bb.p1}"></i></div>`;
      } else if (id) {
        if (rd) {
          const pw = petH * rd.w / rd.h, left = seatC - rd.cx * pw;
          pet = `<div class="jt-pet" style="left:${left.toFixed(1)}px;bottom:${(-fit[1] * petH).toFixed(1)}px;width:${pw.toFixed(1)}px;height:${petH.toFixed(1)}px"><i class="f0" style="background-image:url(journey/ride2/${id}.webp)"></i><i class="f1" style="background-image:url(journey/ride2/${id}.webp)"></i></div>`;
        } else if (HUB.petFig) {                                      // 탑승 그림이 아직 없는 펫: 펫 시트의 그림(가만히 · 기쁨)
          const pw = petH * 0.9, left = seatC - pw / 2;
          pet = `<div class="jt-pet fig" style="left:${left.toFixed(1)}px;bottom:${(-fit[1] * petH).toFixed(1)}px;width:${pw.toFixed(1)}px;height:${petH.toFixed(1)}px"><span class="f0">${HUB.petFig(id, '')}</span><span class="f1">${HUB.petFig(id, 'happy')}</span></div>`;
        }
      }
      const rodY = Lo.wheels[0][1] * k, rodL = Lo.wheels[0][0] * k, rodW = (Lo.wheels[1][0] - Lo.wheels[0][0]) * k;
      return `<div class="jt-car jt-wagon" style="width:${(W.w / S2 * k).toFixed(1)}px;height:${H.toFixed(1)}px"><div class="jt-in"><img class="jt-body" src="journey/train/wagon.webp" alt="" draggable="false">
          <div class="jt-seat" style="top:${(rim - seatH).toFixed(1)}px;height:${seatH.toFixed(1)}px">${pet}</div>${W.wheels.map((w) => wh(w, 'wheel_s.webp')).join('')}</div></div>
        <div class="jt-car jt-loco" style="width:${(Lo.w / S2 * k).toFixed(1)}px;height:${H.toFixed(1)}px"><div class="jt-in"><img class="jt-body" src="journey/train/loco.webp" alt="" draggable="false">${Lo.wheels.map((w) => wh(w, 'wheel_l.webp', ' l')).join('')}
          <i class="jt-rod" style="left:${rodL.toFixed(1)}px;top:${rodY.toFixed(1)}px;width:${rodW.toFixed(1)}px;height:${Math.max(4, 16 * k * 2.2).toFixed(1)}px"></i></div></div>`;
    }

    function mount(v) {
      Shell.title('Hangul'); Shell.back(() => HUB.exit()); Sound.song('calm');
      v.classList.add('scroll', 'jr-view'); V = v; L = Life();      // 136단계: 지도 배경이 화면 전체 (테두리·둥근 틀 없음)
      full(true);      // 137단계: 바깥 틀(앱 여백·overflow)이 양옆·아래를 잘라서, 지도가 있는 동안 바깥 틀을 화면 끝까지 넓힘
      const list = stops();
      const wrap = h('section', 'jr', '<div class="jr-bg"><div class="jr-map jt-map"></div></div>');
      v.appendChild(wrap);
      const map = wrap.querySelector('.jr-map');
      const sts = list.map((s) => { try { return s.st(); } catch (e) { return 0; } });
      let p = sts.findIndex((x) => x !== 2); if (p < 0) p = list.length;       // 앞에서부터 이어서 끝낸 챕터까지
      if (typeof window.__jrForce === 'number') p = window.__jrForce;      // 확인용 (시험에서만)
      const savedRaw = store.get(KEY), saved = savedRaw == null || savedRaw === '' ? null : clamp(+savedRaw, 0, list.length);
      const from = saved == null || saved > p ? p : saved;             // 진도가 줄었으면(새 기록) 지금 진도로 · 늘었으면 그 전 역에서 출발
      S = { list, sts, p, from, map, G: null, s: 0, moving: false, follow: true, busy: false, idleT: 0, steamT: 0, raf: 0, travel: 0, chuff: 0, puffAt: 0, pos: from };
      draw();
      place(sPark(S.pos));
      scrollTo(true);
      L.on(map, 'click', (e) => { const b = e.target.closest('[data-i]'); if (b) { Sound.tap(); list[+b.dataset.i].go(); return; } if (e.target.closest('.jt-car')) tapTrain(); if (e.target.closest('.jt-last')) lastTap(); });
      const stopFollow = () => { if (S.moving) S.follow = false; };
      ['touchstart', 'wheel', 'pointerdown'].forEach((ev) => L.on(v, ev, stopFollow, { passive: true }));
      let lastW = map.clientWidth;
      if ('ResizeObserver' in window) { S.ro = new ResizeObserver(() => { const w = map.clientWidth; if (w && Math.abs(w - lastW) > 2) { lastW = w; if (S.moving) finishTravel(true); draw(); place(sPark(S.pos)); } }); S.ro.observe(map); }
      idleLoop();
      if (S.from < S.p) L.later(() => travel(S.from, S.p), 700);
      else store.set(KEY, String(S.p));
    }
    let OUTER = null;
    function full(on) {
      try {
        if (on) {
          const host = V.getRootNode && V.getRootNode().host, outer = host && host.closest ? host.closest('.view') : null, app = outer && outer.parentElement;
          if (!outer || !app) return;
          const cs = getComputedStyle(app); OUTER = outer;
          outer.style.margin = `0 -${cs.paddingRight} -${cs.paddingBottom} -${cs.paddingLeft}`; outer.classList.add('jr-full');
          V.style.marginLeft = V.style.marginRight = '0';
        } else if (OUTER) { OUTER.style.margin = ''; OUTER.classList.remove('jr-full'); OUTER = null; if (V) V.style.marginLeft = V.style.marginRight = ''; }
      } catch (err) { /* 무시 */ }
    }
    function unmount() { if (S) { cancelAnimationFrame(S.raf); if (S.ro) S.ro.disconnect(); } full(false); if (V) V.classList.remove('jr-view'); if (L) L.end(); L = null; S = null; }

    function draw() {
      const map = S.map, M = Math.min(map.clientWidth || 360, 460), n = S.list.length;
      const G = S.G = geo(M, n), H = Math.ceil(G.rows[n - 1] + G.big / 2 + 84);
      let st = '';
      S.list.forEach((s, i) => {
        const r = i, y = G.rows[r], dir = r % 2 ? -1 : 1, star = i === n - 1, D = star ? G.big : G.dot;      // 226단계: 마지막 역 = 기찻길 끝을 덮는 큰 별
        const xs = star ? at(G, G.len).x : dir > 0 ? G.xR - G.dot / 2 - 2 : G.xL + G.dot / 2 + 2, [c1, c2] = JR_COL[i % JR_COL.length];
                const done = S.sts[i] === 2, cur = i === S.p;
        const side = dir > 0 ? `right:${(G.M - (xs + D / 2)).toFixed(1)}px` : `left:${(xs - D / 2).toFixed(1)}px`;      // 135단계: 글자 길이만큼만 (빈칸 없이) · 동그라미 쪽 끝에 붙임
        st += `<button class="jr-t jt-lab ${dir > 0 ? 'ar' : 'al'}" type="button" data-i="${i}" aria-label="${i + 1}. ${jrEsc(s.t)}${done ? ', completed' : ''}" style="${side};top:${(y + (star ? D * 0.47 + 2 : D * 0.5 + 6)).toFixed(1)}px"><span>${s.html}</span></button>`
          + `<button class="jr-n${star ? ' star' : ''}${cur ? ' next' : ''}${done ? ' done' : ''}" type="button" data-i="${i}" tabindex="-1" aria-hidden="true" style="left:${xs.toFixed(1)}px;top:${y.toFixed(1)}px;width:${D}px;height:${D}px;--dot:${D}px;--c1:${c1};--c2:${c2};--c3:${dark(c2, 0.78)}">${star ? STAR : i + 1}${done ? `<span class="jr-ok">${CHECK}</span>` : ''}</button>`;
        s.xs = xs; s.y = y; s.dir = dir; s.D = D;
      });
      const end = at(G, G.len), allDone = S.p >= n;
      { const l8 = S.list[n - 1];      // 176단계: 깃발 없이 8번 역 동그라미 바로 위에 'Last Day' 글자만
        st += `<button class="jt-last${allDone ? ' done' : ''}" type="button" aria-label="Last Day${allDone ? ', you arrived!' : ''}" style="left:${l8.xs.toFixed(1)}px;top:${(l8.y - l8.D * 0.42 - 4).toFixed(1)}px"><span>Last Day</span></button>`; }
      S.map.style.height = H + 'px'; S.map.style.setProperty('--fs', (M < 330 ? 13.5 : 14.5) + 'px');
      S.map.innerHTML = trackSVG(G, H) + st + `<div class="jt" aria-label="Your train. Tap to say hello!" role="img">${trainHTML(G)}</div><div class="jt-fx"></div>`;
      S.wagon = S.map.querySelector('.jt-wagon'); S.loco = S.map.querySelector('.jt-loco'); S.pet = S.map.querySelector('.jt-pet');
      S.wheels = [...S.map.querySelectorAll('.jt-wh')]; S.rod = S.map.querySelector('.jt-rod'); S.fx = S.map.querySelector('.jt-fx');
    }
    const dark = (hex, f) => '#' + [1, 3, 5].map((j) => Math.round(parseInt(hex.slice(j, j + 2), 16) * f).toString(16).padStart(2, '0')).join('');
    /* 정차 자리: 기관차 앞머리가 정차역 동그라미 바로 앞 (역 단추를 가리지 않음) */
    function sPark(i) {
      const G = S.G, k = G.k, front = (T.box[2] - 4 - (T.box[0] + T.loco.x0 + T.loco.w / T.scale / 2)) * k;
      if (i >= S.list.length) i = S.list.length - 1;      // 다 끝냄 = 8번(Last Day) 역에 섬
      if (i <= 0) {      // 177단계: 처음(아직 1단원 전)에는 기찻길 맨 앞(왼쪽 끝 멈춤대 바로 앞)에서 출발 — 객차 뒤끝이 선로 시작점
        const wagonAx = (T.wagon.w / T.scale / 2) * k, sep = ((T.box[0] + T.loco.x0 + T.loco.w / T.scale / 2) - (T.box[0] + T.wagon.w / T.scale / 2)) * k;
        return Math.min(sep + wagonAx + 6, sOnRow(G, 0, S.list[0].xs) - S.list[0].D / 2 - 8 - front);
      }
      const s = S.list[i]; return sOnRow(G, i, s.xs) - s.D * (i === S.list.length - 1 ? 0.44 : 0.5) - 8 - front;
    }
    /* 기차를 길이 s 지점에 (기관차 = s, 객차 = 뒤따라옴) */
    function place(s) {
      const G = S.G, k = G.k, H = (T.box[3] - T.box[1]) * k;
      S.s = s;
      const locoAx = T.loco.w / T.scale / 2 * k, wagonAx = (T.wagon.w / T.scale / 2) * k;
      const sep = ((T.box[0] + T.loco.x0 + T.loco.w / T.scale / 2) - (T.box[0] + T.wagon.w / T.scale / 2)) * k;
      const bob = S.moving ? Math.sin(s * 0.35) * 1.1 : 0;
      const put = (el, ss, ax, b) => {
        const q = at(G, ss); let ang = Math.atan2(q.ty, q.tx); if (q.f < 0) ang = ang > 0 ? ang - Math.PI : ang + Math.PI;
        const tilt = 0.33 * Math.tanh(ang / 0.33);
        el.style.transformOrigin = `${ax.toFixed(1)}px ${H.toFixed(1)}px`;
        el.style.transform = `translate(${(q.x - ax).toFixed(1)}px,${(q.y - H + 2 + b).toFixed(1)}px) rotate(${tilt.toFixed(3)}rad) scaleX(${q.f.toFixed(3)})`;
        return q;
      };
      const ql = put(S.loco, s, locoAx, bob), qw = put(S.wagon, s - sep, wagonAx, -bob * 0.8);
      const rot = s / (T.loco.wheels[0][2] * k), rotS = s / (T.wagon.wheels[0][2] * k);
      S.wheels.forEach((w) => { w.style.transform = `rotate(${(w.classList.contains('l') ? rot : rotS).toFixed(3)}rad)`; });
      const pr = T.loco.wheels[0][2] * k * 0.5; S.rod.style.transform = `translate(${(Math.cos(rot) * pr).toFixed(1)}px,${(Math.sin(rot) * pr - 2).toFixed(1)}px)`;
      S.ql = ql; S.qw = qw;
    }
    function chimney() {                                             // 굴뚝 위치 (지도 좌표)
      const G = S.G, k = G.k, H = (T.box[3] - T.box[1]) * k, q = S.ql, ax = T.loco.w / T.scale / 2 * k;
      const cx = T.loco.chimney[0] * k - ax, cy = T.loco.chimney[1] * k - H;
      let ang = Math.atan2(q.ty, q.tx); if (q.f < 0) ang = ang > 0 ? ang - Math.PI : ang + Math.PI; const t = 0.33 * Math.tanh(ang / 0.33);
      const x = cx * q.f, c = Math.cos(t), sn = Math.sin(t);
      return { x: q.x + x * c - cy * sn, y: q.y + 2 + x * sn + cy * c, f: q.f };
    }
    function puff(big, dx) {
      if (!S || !S.fx) return;
      const c = chimney(), G = S.G, n = big ? 3 : 1 + Math.floor(Math.random() * 2), sz = G.trW * (big ? 0.42 : 0.3);
      const im = h('img', 'jt-puff'); im.src = `journey/train/steam${n}.webp`; im.alt = ''; im.draggable = false;
      im.style.left = (c.x - sz / 2) + 'px'; im.style.top = (c.y - sz * 0.75) + 'px'; im.style.width = sz + 'px';
      S.fx.appendChild(im);
      const drift = (dx != null ? dx : -c.f * G.trW * 0.22) * (0.7 + Math.random() * 0.6), up = G.trW * (big ? 0.5 : 0.36);
      const a = im.animate([{ transform: 'translate(0,0) scale(.35)', opacity: 0 }, { transform: `translate(${drift * 0.25}px,${-up * 0.3}px) scale(.75)`, opacity: 0.95, offset: 0.18 },
        { transform: `translate(${drift}px,${-up}px) scale(${big ? 1.7 : 1.35})`, opacity: 0 }], { duration: big ? 1800 : 1300 + Math.random() * 300, easing: 'cubic-bezier(.2,.6,.4,1)' });
      a.onfinish = () => im.remove();
    }
    function sparkle(x, y, n, kinds) {
      for (let i = 0; i < n; i++) {
        const e = h('i', 'jt-spk ' + (kinds ? kinds[i % kinds.length] : 'star')); e.style.left = x + 'px'; e.style.top = y + 'px'; S.fx.appendChild(e);
        const a = Math.random() * Math.PI * 2, d = 26 + Math.random() * 34;
        e.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d * 0.5}px),calc(-50% + ${Math.sin(a) * d * 0.5 - 10}px)) scale(1)`, opacity: 1, offset: 0.35 },
          { transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d - 26}px)) scale(.6)`, opacity: 0 }], { duration: 900 + Math.random() * 500, delay: i * 40, easing: 'ease-out' }).onfinish = () => e.remove();
      }
    }
    /* ── 펫의 표정·동작 (탑승 그림 두 장: 가만히 / 손 흔들며 웃기) ── */
    function petDo(kind, ms) {
      const p = S && S.pet; if (!p) return;
      const A = (fr, o) => p.animate(fr, Object.assign({ easing: 'ease-in-out' }, o));
      const smile = (t) => { p.classList.add('alt'); clearTimeout(p._t); p._t = setTimeout(() => p.classList.remove('alt'), t); };
      if (kind === 'wave') { smile(ms || 1400); A([{ transform: 'rotate(0)' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(0)' }], { duration: ms || 1400 }); }
      else if (kind === 'smile') smile(ms || 1000);
      else if (kind === 'tilt') A([{ transform: 'rotate(0)' }, { transform: 'rotate(11deg)', offset: 0.3 }, { transform: 'rotate(11deg)', offset: 0.7 }, { transform: 'rotate(0)' }], { duration: 1500 });
      else if (kind === 'look') A([{ transform: 'translateX(0)' }, { transform: 'translateX(-5%) rotate(-4deg)', offset: 0.3 }, { transform: 'translateX(5%) rotate(4deg)', offset: 0.7 }, { transform: 'translateX(0)' }], { duration: 1800 });
      else if (kind === 'bounce') A([{ transform: 'translateY(0)' }, { transform: 'translateY(-12%)', offset: 0.25 }, { transform: 'translateY(0)', offset: 0.5 }, { transform: 'translateY(-9%)', offset: 0.75 }, { transform: 'translateY(0)' }], { duration: 900 });
      else if (kind === 'peek') A([{ transform: 'translateY(0)' }, { transform: 'translateY(-20%) scale(1.04)', offset: 0.25 }, { transform: 'translateY(-20%) scale(1.04)', offset: 0.75 }, { transform: 'translateY(0)' }], { duration: 1700 });
      else if (kind === 'cheer') { smile(2600); A([{ transform: 'translateY(0)' }, { transform: 'translateY(-22%) rotate(-6deg)', offset: 0.2 }, { transform: 'translateY(0)', offset: 0.4 }, { transform: 'translateY(-22%) rotate(6deg)', offset: 0.6 }, { transform: 'translateY(0)', offset: 0.8 }, { transform: 'translateY(-10%)', offset: 0.9 }, { transform: 'translateY(0)' }], { duration: 2400 }); }
    }
    function idleLoop() {                                            // 서 있는 동안: 펫이 가끔 움직이고 굴뚝에서 김이 조금씩
      if (!L || !L.alive) return;
      const tick = () => {
        if (!S || S.moving || S.busy || document.hidden) return;
        const r = Math.random(); petDo(r < 0.24 ? 'wave' : r < 0.38 ? 'smile' : r < 0.52 ? 'tilt' : r < 0.68 ? 'look' : r < 0.84 ? 'bounce' : 'peek');
      };
      L.every(() => { if (Math.random() < 0.6) tick(); }, 3200);
      L.every(() => { if (S && !S.moving && !document.hidden) puff(false, 6); }, 2900);
    }
    function tapTrain() {                                            // 서 있는 기차를 누르면: 김 · 짧은 기적 · 펫이 웃으며 인사 · 들썩 · 하트와 별 (진도는 그대로)
      if (!S || S.moving || S.busy) return;
      S.busy = true; L.later(() => { if (S) S.busy = false; }, 1500);
      Sound.trainWhistle && Sound.trainWhistle(false);
      puff(true); L.later(() => puff(false), 160); L.later(() => puff(false), 330);
      petDo('wave', 1500);
      [S.loco, S.wagon].forEach((c, i) => c.firstElementChild.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-7px)', offset: 0.35 }, { transform: 'translateY(0)', offset: 0.7 }, { transform: 'translateY(-2px)', offset: 0.85 }, { transform: 'translateY(0)' }], { duration: 520, delay: i * 70 }));
      const q = S.qw, G = S.G; sparkle(q.x, q.y - G.trH * 1.1, 6, ['heart', 'star']);
    }
    function lastTap() { if (!S) return; Sound.tap(); const e = S.map.querySelector('.jt-last'); if (S.p >= S.list.length) { finale(false); return; } e.classList.remove('nudge'); void e.offsetWidth; e.classList.add('nudge'); }
    /* ── 달리기: from 역 → to 역 (중간 역은 지나감) ── */
    function travel(from, to) {
      if (!S || S.moving) return;
      const s0 = sPark(from), s1 = sPark(to), dist = s1 - s0;
      if (dist <= 1) { S.pos = to; store.set(KEY, String(to)); if (to >= S.list.length) L.later(() => finale(true), 300); return; }
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      S.moving = true; S.follow = true; S.pos = to; S.tFrom = from; S.tTo = to;
      const D = reduce ? 600 : clamp(1300 + dist * 2.1, 2600, 9000), t0 = performance.now() + 450;
      Sound.trainWhistle && Sound.trainWhistle(true); petDo('wave', 1600); puff(true);
      const circ = 2 * Math.PI * T.loco.wheels[0][2] * S.G.k, PAT = ['chi', 'chi', 'pok', 'pok'];
      let lastS = s0, nextChuff = s0 + circ / 4, nextPuff = s0 + circ * 0.5, k = 0;
      const step = (now) => {
        if (!S || !L || !L.alive) return;
        const u = clamp((now - t0) / D, 0, 1), s = s0 + dist * ease(u);
        place(s);
        const spd = (s - lastS); lastS = s;
        while (s >= nextChuff) { Sound.trainChuff && Sound.trainChuff(PAT[k++ % 4], clamp(spd / 3, 0.3, 1)); nextChuff += circ / 4; }      // 바퀴 ¼바퀴마다 한 번: 칙 칙 폭 폭
        if (s >= nextPuff) { puff(false); nextPuff += circ * 0.62; }
        if (S.follow) scrollTo(false);
        if (u >= 1) { finishTravel(false); return; }
        S.raf = requestAnimationFrame(step);
      };
      S.raf = requestAnimationFrame(step);
    }
    function finishTravel(cut) {
      cancelAnimationFrame(S.raf); S.moving = false;
      place(sPark(S.pos)); store.set(KEY, String(S.pos));
      if (cut) return;
      Sound.trainHiss && Sound.trainHiss(); puff(true, 20); puff(true, -20);
      const n = S.list.length, G = S.G;
      if (S.pos >= n) { L.later(() => finale(true), 500); return; }
      const st = S.list[S.pos]; sparkle(st.xs, st.y, 10); Sound.success && Sound.success(); petDo('cheer');
      S.map.querySelectorAll('.jr-n.next').forEach((b) => b.classList.remove('next'));
      const nb = S.map.querySelector(`.jr-n[data-i="${S.pos}"]`); if (nb) { nb.classList.add('next', 'arrive'); L.later(() => nb.classList.remove('arrive'), 1600); }
      const prev = S.map.querySelector(`.jr-n[data-i="${S.pos - 1}"]`); if (prev) sparkle(S.list[S.pos - 1].xs, S.list[S.pos - 1].y, 6);
      void G;
    }
    function finale(first) {                                         // 종착역: 색종이 · 별 · 만세 · 기적 · 많은 김 · 축하 글
      if (!S) return;
      Sound.trainWhistle && Sound.trainWhistle(true); L.later(() => { if (Sound.fanfare) Sound.fanfare(); else if (Sound.success) Sound.success(); }, 700);
      for (let i = 0; i < 6; i++) L.later(() => puff(true, (i % 2 ? 1 : -1) * 30), i * 220);
      petDo('cheer'); L.later(() => petDo('cheer'), 2500);
      const end = at(S.G, S.G.len); sparkle(end.x, end.y - 30, 16, ['star', 'heart', 'star']);
      const ov = h('div', 'jt-fin', `<div class="jt-fin-c"><p class="jt-fin-t">Congratulations!</p><p class="jt-fin-s">You completed your Hangul journey!</p><button class="cta" type="button">Yay!</button></div>`);
      S.map.closest('.jr').appendChild(ov);
      try { confetti(ov.querySelector('.jt-fin-c')); L.later(() => confetti(ov.querySelector('.jt-fin-c')), 600); L.later(() => confetti(ov.querySelector('.jt-fin-c')), 1200); } catch (e) { /* 무시 */ }
      ov.querySelector('button').addEventListener('click', () => { Sound.tap(); ov.remove(); });
      void first;
    }
    function scrollTo(instant) {                                     // 기차가 화면 가운데쯤 오게 (직접 스크롤하면 따라가지 않음)
      const v = V; if (!v || !S || !S.ql) return;
      const vr = v.getBoundingClientRect(), mr = S.map.getBoundingClientRect(), y = mr.top - vr.top + v.scrollTop + S.ql.y - S.G.trH * 0.6;
      const want = clamp(y - v.clientHeight * 0.45, 0, v.scrollHeight - v.clientHeight);
      if (instant) v.scrollTop = want; else v.scrollTop += (want - v.scrollTop) * 0.12;
    }
    return { id: 'units', mount, unmount, get state() { return S ? { p: S.p, pos: S.pos, s: Math.round(S.s), moving: S.moving } : null; } };
  })();
  window.__jr = () => Units.state;      // 확인용


  /* ───────── Choose an Activity ───────── */
  /* 단원 화면: 위 = 공부(가로로 긴 상자, 원래 순서) · 아래 = 게임(정사각형 2열, 동작 아이콘). 진도 표시와 이동 경로는 그대로 */
  const STUDY_IDS = ['sounds', 'learn16', 'write', 'cards'];
  const GAME_KIND = { letter: 'letter', word: 'syllable', build: 'jamo', sort: 'sort', listen: 'listen', bread: 'bread' };
  const playSyllable = (u) => { Progress.start(u.id, 'word'); HUB.syllable({ id: u.id, title: u.title, words: connectWords(u.words), game: 'hg-word', cap: 12, decoys: (ko) => decoysFor(u, ko), done: () => Progress.done(u.id, 'word') }); };      // 79단계: 한 판 12문제
  const Activities = {
    id: 'acts',
    mount(v, u) {
      Shell.title(u.title); Shell.back(() => Shell.go(Units)); Sound.song('calm');
      v.classList.add('scroll');
      const acts = actsFor(u), study = acts.filter((a) => STUDY_IDS.includes(a.id)), games = acts.filter((a) => !STUDY_IDS.includes(a.id));
      const F = { learn16: Fin16.Learn, sort: Fin16.Sort, listen: Fin16.Listen, bread: Fin16.Read };
      const open = (a) => { if (a.id === 'word') { playSyllable(u); return; }
        if (a.id === 'cards') { Progress.start(u.id, 'cards'); HUB.swipe({ id: u.id, title: u.title, words: u.words.map((w) => ({ ko: w.ko, en: w.en, art: w.art, pic: artHTML(w.art) })), done: () => Progress.done(u.id, 'cards') }); return; }      /* 78단계: Learn Words = 어휘와 같은 넘기기 카드 */
        Shell.go(F[a.id] || (a.id === 'build' ? Build.Game : a.id === 'write' ? Write.Game : u.kind === 'final' && a.id === 'sounds' ? Finals.Lessons : SCREENS[a.id]), u); };
      const wrap = h('section', 'list', `<h2 class="h-title">Learn</h2><div class="act-list"></div><h2 class="g-h">Games</h2><div class="ggrid"></div>`);
      study.forEach((a, i) => {
        const s = Progress.get(u.id, a.id), desc = u.kind === 'final' && a.id === 'sounds' ? 'The 7 final sounds, with all 16 letters.' : a.desc;
        const c = h('button', 'card act step', `<span class="a-n">${i + 1}</span><span class="a-ic">${a.icon}</span><span class="tx"><b>${a.name}</b><span class="u-desc">${desc}</span>${status(s)}</span><span class="go-ic" aria-hidden="true">${CHEV_R}</span>`);
        c.dataset.act = a.id; c.type = 'button'; c.style.setProperty('--i', i);
        c.setAttribute('aria-label', `${a.name}. ${desc} ${STATUS[s]}.`);
        c.addEventListener('click', () => open(a));
        wrap.querySelector('.act-list').appendChild(c);
      });
      if (study.some((a) => a.id === 'cards') && (u.words || []).length) {      /* 231단계: Learn Words 바로 아래 Test Yourself (그림만 보고 떠올린 뒤 뒤집어 확인 · 진도와 따로) */
        const c = h('button', 'card act step ty-act', `<span class="a-n">${study.length + 1}</span><span class="a-ic">${HUB.tyIcon || ''}</span><span class="tx"><b>Test Yourself</b><span class="u-desc">Picture first. Tap to check.</span></span><span class="go-ic" aria-hidden="true">${CHEV_R}</span>`);
        c.type = 'button'; c.style.setProperty('--i', study.length); c.setAttribute('aria-label', 'Test Yourself');
        c.addEventListener('click', () => HUB.swipeTest({ id: u.id, title: u.title, words: u.words.map((w) => ({ ko: w.ko, en: w.en, art: w.art, pic: artHTML(w.art) })) }));
        wrap.querySelector('.act-list').appendChild(c);
      }
      const grid = wrap.querySelector('.ggrid'), has = (u.words || []).length > 0;
      grid.innerHTML = games.map((a) => HUB.gameCard(GAME_KIND[a.id], { status: Progress.get(u.id, a.id), attrs: `data-act="${a.id}"` })).join('')
        + HUB.gameCard('connect', { disabled: !has, desc: has ? '' : 'No words available yet.', attrs: 'data-act="connect"' })
        + HUB.gameCard('say', { disabled: !has, desc: has ? '' : 'No words available yet.', attrs: 'data-act="say"' })
        + HUB.gameCard('beat', { disabled: !has, desc: has ? '' : 'No words available yet.', attrs: 'data-act="beat"' });
      grid.querySelectorAll('.gcard').forEach((c) => c.addEventListener('click', () => {
        const id = c.dataset.act;
        if (id === 'connect') { if (has) HUB.connect({ id: u.id, title: u.title, words: connectWords(u.words) }); return; }
        if (id === 'beat') { if (has) HUB.beat({ id: u.id, title: u.title, words: connectWords(u.words) }); return; }
        if (id === 'say') { if (has) HUB.say({ id: u.id, title: u.title, words: connectWords(u.words) }); return; }
        open(acts.find((a) => a.id === id));
      }));
      v.appendChild(wrap); HUB.artWatch(grid);
    },
  };

  /* ───────── 1. Learn Sounds: tap a card (again) to hear it; one Play All ───────── */
  const LearnSounds = (() => {
    let L, u, S, root;
    function mount(v, unit) {
      u = unit; L = Life(); Progress.start(u.id, 'sounds');
      Shell.title(u.title); Shell.back(() => Shell.go(Activities, u)); Sound.song('calm');
      S = { heard: new Set(), total: 0, run: 0, page: 0 };
      v.classList.add('scroll');
      const main = u.kind === 'grid' ? 'Tap a card to hear the sound.' : u.kind === 'compare' ? 'Tap each card. Listen to the difference.' : 'Watch the letters join. Then tap to listen.';
      v.innerHTML = `<section class="ls"><div class="head-row">${instr(main)}<button class="pill" type="button" data-a="all">${PLAY}<span>Play All</span></button></div><div class="ls-body"></div></section>`;
      root = v.firstElementChild;
      const body = root.querySelector('.ls-body');
      if (u.kind === 'grid') grid(body); else if (u.kind === 'compare') compare(body); else join(body);
      root.querySelector('[data-a="all"]').addEventListener('click', (e) => playAll(e.currentTarget));
    }
    function unmount() { L.end(); }
    const card = (it) => `<button class="snd" type="button" data-s="${it.s}" aria-label="Listen: ${it.s}"><span class="lt" lang="ko">${it.l}</span><span class="bk" lang="ko">${it.s}</span></button>`;
    function heard(s) {
      S.heard.add(s);
      root.querySelectorAll(`[data-s="${s}"]`).forEach((b) => b.classList.add('heard'));
      if (S.heard.size >= S.total) Progress.done(u.id, 'sounds');
    }
    async function play(s, el) {
      S.run++; try { if (HUB.tapCoin) HUB.tapCoin(u.id, s, 'Hangul · ' + u.title + ' Learn Sounds'); } catch (e) { /* 무시 */ }
      root.querySelectorAll('.playing').forEach((b) => b.classList.remove('playing'));
      if (el) el.classList.add('playing');
      heard(s);
      await L.guard(speak(s));
      if (el) el.classList.remove('playing');
    }
    async function playAll(btn) {
      const run = ++S.run;
      btn.disabled = true;
      const list = u.kind === 'join' ? u.joins.map((j, i) => ({ i, s: soundOf(j[2]) })) : [...root.querySelectorAll('.snd')].map((el) => ({ el, s: el.dataset.s }));
      for (const x of list) {
        if (run !== S.run) break;
        let el = x.el;
        if (u.kind === 'join') { show(x.i, true); el = root.querySelector('.jn-block'); await L.wait(SLOW_JOIN.has(u.joins[x.i][2]) ? 5000 : 2900); if (run !== S.run) break; }      // 느린 네 모음은 완성 글자가 다 나온 뒤 발음
        root.querySelectorAll('.playing').forEach((b) => b.classList.remove('playing'));
        el.classList.add('playing'); el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        heard(x.s);
        await L.guard(speak(x.s));
        el.classList.remove('playing');
        if (run !== S.run) break;
        await L.wait(u.kind === 'compare' ? 420 : 320);
      }
      btn.disabled = false;
    }
    function grid(body) {
      const items = soundItems(u); S.total = items.length;
      body.innerHTML = `${u.silentO ? `<p class="note"><span class="ex" lang="ko">ㅇ + ㅏ = 아</span><span>At the start of a block, ${ko('ㅇ')} has no sound.</span></p>` : ''}<div class="snd-grid">${items.map(card).join('')}</div>`;
      body.querySelectorAll('.snd').forEach((b) => b.addEventListener('click', () => play(b.dataset.s, b)));
    }
    function compare(body) {
      S.total = soundItems(u).length;
      body.innerHTML = `<div class="cmp"><div class="cmp-head"><span>Basic</span><span>Aspirated</span><span>Double</span></div>${u.rows.map((r) => `<div class="cmp-row">${r.map((l) => (l ? card({ l, s: soundOf(l) }) : '<span class="cmp-empty" aria-hidden="true"></span>')).join('')}</div>`).join('')}</div>`;
      body.querySelectorAll('.snd').forEach((b) => b.addEventListener('click', () => play(b.dataset.s, b)));
    }
    const SLOW_JOIN = new Set(['ㅐ', 'ㅔ', 'ㅙ', 'ㅞ']);      // 300단계: 애·에·왜·웨
    function join(body) {
      S.total = u.joins.length;
      body.innerHTML = `<div class="jn-stage"><div class="jn-eq" lang="ko" aria-hidden="true"><span class="pa"></span><span class="plus">+</span><span class="pb"></span><span class="arrow">→</span><span class="res"></span></div>
          <button class="jn-block" type="button" lang="ko"></button></div>
        <div class="jn-strip">${u.joins.map((j, i) => `<button class="chip" type="button" data-i="${i}" data-s="${soundOf(j[2])}" aria-label="Listen: ${soundOf(j[2])}" lang="ko">${soundOf(j[2])}</button>`).join('')}</div>`;
      const block = body.querySelector('.jn-block');
      block.addEventListener('click', () => play(block.dataset.s, block));
      body.querySelectorAll('.chip').forEach((b) => b.addEventListener('click', () => { show(+b.dataset.i); play(b.dataset.s, block); }));
      show(0);
    }
    function show(i, keepRun) {
      if (!keepRun) S.run++;
      S.page = i;
      const [a, b, r] = u.joins[i], s = soundOf(r);
      const eq = root.querySelector('.jn-eq'), block = root.querySelector('.jn-block'), slow = SLOW_JOIN.has(r);
      eq.classList.toggle('slow', slow); block.classList.toggle('slow', slow);
      eq.querySelector('.pa').textContent = a; eq.querySelector('.pb').textContent = b; eq.querySelector('.res').textContent = r;
      eq.classList.remove('play'); void eq.offsetWidth; eq.classList.add('play');
      block.textContent = s; block.dataset.s = s; block.setAttribute('aria-label', 'Listen: ' + s);
      block.classList.remove('show'); void block.offsetWidth; block.classList.add('show');
      root.querySelectorAll('.chip').forEach((x) => x.classList.toggle('cur', +x.dataset.i === i));
    }
    return { id: 'sounds', mount, unmount };
  })();

  /* ───────── 2. Word Cards: tap the word or a block; arrows or swipe to move ───────── */
  /* Word Cards: 그림 하나 + 한글 단어 한 줄.
     · 단어의 음절(완성형 글자)을 누르면 그 음절만: 음절 녹음이 있으면 녹음, 없으면 그 음절의 기기 음성 (전체 음원을 잘라 쓰지 않음)
     · 단어 오른쪽의 빈 곳(뜻·스피커)을 누르면 단어 전체: 두 음절 이상은 기기 음성으로 단어를 통째로, 한 음절 단어는 녹음 (음절을 이어 붙이지 않음)
     · 새로 누르면 앞의 소리는 멈추고 마지막에 누른 것만. 재생 중인 음절(또는 단어 한 줄)만 살짝 강조 — 글자를 따로 복제하지 않음 */
  const WordCards = (() => {
    let L, u, S, root;
    const SPK2 = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6.5 9H3v6h3.5L11 19z" fill="currentColor"/><path d="M15.5 8.8a4.6 4.6 0 0 1 0 6.4"/></svg>';
    function mount(v, unit) {
      u = unit; L = Life(); Progress.start(u.id, 'cards');
      Shell.title(u.title); Shell.back(() => Shell.go(Activities, u)); Sound.song('calm');
      S = { order: u.words.slice(), i: 0, run: 0, moved: false };
      v.classList.add('scroll');
      v.innerHTML = `<section class="wc">${instr('Tap a syllable to hear it.')}
        <div class="wc-card">
          <button class="wc-pic" type="button"></button>
          <div class="be-tiles wc-syls" lang="ko"></div><p class="wc-en"></p><button class="be-spk big wc-all" type="button">${SPK2}</button>
        </div>
        <div class="wc-nav"><button class="round" type="button" data-a="prev" aria-label="Previous">${CHEV_L}</button><span class="p-txt"></span><button class="round fill" type="button" data-a="next" aria-label="Next">${CHEV_R}</button><button class="cta slim" type="button" data-a="done" hidden>Done</button></div></section>`;
      root = v.firstElementChild;
      root.querySelector('.wc-all').addEventListener('click', () => { if (!S.moved) hearAll(); });
      root.querySelector('.wc-pic').addEventListener('click', () => { if (!S.moved) hearAll(); });
      root.querySelector('[data-a="prev"]').addEventListener('click', () => go(S.i - 1));
      root.querySelector('[data-a="next"]').addEventListener('click', () => go(S.i + 1));
      root.querySelector('[data-a="done"]').addEventListener('click', () => { Progress.done(u.id, 'cards'); Shell.go(Activities, u); });
      // swipe left / right on the card (a swipe is not a tap: it does not play a sound)
      const card = root.querySelector('.wc-card');
      let sx = null, sy = 0;
      card.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; S.moved = false; });
      card.addEventListener('pointermove', (e) => { if (sx != null && Math.hypot(e.clientX - sx, e.clientY - sy) > 12) S.moved = true; });
      card.addEventListener('pointerup', (e) => {
        if (sx == null) return;
        const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { S.moved = true; go(S.i + (dx < 0 ? 1 : -1)); }
        if (S.moved) L.later(() => { S.moved = false; }, 350);      // 넘기기 직후의 click만 무시 (그 뒤 키보드 조작은 정상)
      });
      card.addEventListener('pointercancel', () => { sx = null; S.moved = false; });
      go(0);
    }
    function unmount() { S.run++; L.end(); }
    const mark = (el, all) => { const box = root.querySelector('.wc-syls'); box.classList.toggle('all', !!all); box.querySelectorAll('.be-t').forEach((x) => x.classList.toggle('on', x === el)); root.querySelector('.wc-all').classList.toggle('on', !!all); };
    function hearAll() {         // 단어 전체 (한 줄 전체를 강조)
      const run = ++S.run, w = S.order[S.i];
      mark(null, true);
      Promise.all([L.guard(sayWord(w.ko)), L.wait(450)]).then(() => { if (run === S.run) mark(null, false); });
    }
    function hearPart(b) {        // 그 음절만
      const run = ++S.run;
      mark(b, false);
      Promise.all([L.guard(speak(b.dataset.s)), L.wait(350)]).then(() => { if (run === S.run) mark(null, false); });
    }
    function go(i) {
      if (i < 0 || i >= S.order.length) return;
      const dir = i >= S.i ? 1 : -1;
      S.run++; S.i = i; Speech.stop();
      const w = S.order[i], n = S.order.length;
      root.querySelector('.p-txt').textContent = `${i + 1}/${n}`;
      const pic = root.querySelector('.wc-pic');
      pic.innerHTML = artHTML(w.art); pic.setAttribute('aria-label', 'Listen: ' + w.ko);
      const box = root.querySelector('.wc-syls');
      box.classList.remove('all'); box.dataset.n = String(hsylls(w.ko).length);
      { const tmp = document.createElement('div'); tmp.innerHTML = SylTiles.html(w.ko); box.replaceChildren(...tmp.firstElementChild.childNodes); }      // 66단계: 음절마다 네모 칸 (띄어쓰기·문장 부호는 칸이 아님)
      SylTiles.wire(box, (ch, k, b) => { if (!S.moved) hearPart(b); });      // 음절 누르기는 단어 전체 재생으로 번지지 않음
      requestAnimationFrame(() => SylTiles.fit(box, w.ko, 64, 30, 460));
      const all = root.querySelector('.wc-all');
      all.setAttribute('aria-label', 'Listen to the whole word: ' + w.ko);
      root.querySelector('.wc-en').textContent = w.en;
      const card = root.querySelector('.wc-card');
      card.classList.remove('in-l', 'in-r'); void card.offsetWidth; card.classList.add(dir > 0 ? 'in-r' : 'in-l');
      const last = i >= n - 1;
      root.querySelector('[data-a="prev"]').disabled = i === 0;
      root.querySelector('[data-a="next"]').hidden = last;
      root.querySelector('[data-a="done"]').hidden = !last;
      if (last) Progress.done(u.id, 'cards');
    }
    return { id: 'cards', mount, unmount };
  })();

  /* ───────── shared by both games ───────── */
  const progLine = () => '<div class="prog"><span class="p-txt"></span><div class="bar" aria-hidden="true"><i></i></div></div>';
  const speakBtn = () => `<button class="speak" type="button" aria-label="Listen Again"><span class="sp-c">${SPK}</span><span class="sp-t">Listen Again</span></button>`;

  /* ───────── 3. Letter Game: starts right away; a right answer moves on by itself ───────── */
  const LetterGame = (() => {
    let L, u, S, root;
    function mount(v, unit) {
      u = unit; L = Life(); Progress.start(u.id, 'letter');
      Shell.title(u.title); Shell.back(() => Shell.go(Activities, u)); Sound.song('uke');
      S = { qs: HUB.deck(soundItems(u), 10), i: 0, correct: 0, tries: 0, done: false };
      v.innerHTML = `<section class="game">${progLine()}${instr('Listen. Tap the letter you hear.')}
        <div class="g-mid">${speakBtn()}<p class="fb" aria-live="polite"></p><p class="help" aria-live="polite"></p></div>
        <div class="choices"></div></section>`;
      root = v.firstElementChild;
      root.querySelector('.speak').addEventListener('click', () => speak(S.qs[S.i].s));
      ask(0);
    }
    function unmount() { L.end(); closeAtt(S); }
    function ask(i) {
      S.i = i; S.tries = 0; S.done = false;
      const q = S.qs[i];
      let set = null; for (let k = 0; k < 6 && !set; k++) set = choicesFor(u, q);
      if (!set) {                 // 무효 문항: 채점·코인·오답 기록 없이 빼고 다음 문제로
        S.qs.splice(i, 1);
        if (i < S.qs.length) { ask(i); return; }
        if (!S.qs.length) { Shell.go(Activities, u); return; }
        HUB.done('hg-letter'); Shell.go(Result, u, { act: 'letter', correct: S.correct, total: S.qs.length }); return;
      }
      const n = S.qs.length;
      closeAtt(S); S.A = HUB.attempt({ game: 'hg-letter', cid: u.id + ':' + q.s, kind: 'choice', bar: root.querySelector('.prog') });
      root.querySelector('.p-txt').textContent = `${i + 1}/${n}`;
      root.querySelector('.bar i').style.width = (i / n * 100) + '%';
      const fb = root.querySelector('.fb'); fb.textContent = ''; fb.className = 'fb';
      root.querySelector('.help').textContent = '';
      root.querySelector('.choices').replaceChildren(...set.map((c, k) => {
        const b = h('button', 'choice', c.s); b.type = 'button'; b.lang = 'ko'; b.dataset.s = c.s;
        b.style.setProperty('--i', k); b.setAttribute('aria-label', 'Choose ' + c.s);
        b.addEventListener('click', () => choose(b));
        return b;
      }));
      L.later(() => S.A.start(speak(q.s), audioBroken), 420);
    }
    function choose(b) {
      if (S.done || b.disabled) return;
      const q = S.qs[S.i], fb = root.querySelector('.fb');
      if (b.dataset.s === q.s) {
        S.done = true; S.A.right();
        if (S.tries === 0) S.correct++;
        b.classList.add('right');
        root.querySelectorAll('.choice').forEach((x) => { if (x !== b) x.disabled = true; });
        fb.textContent = "That's right!"; fb.className = 'fb ok'; L.later(() => speak(b.dataset.s, 'pick:' + S.i), 280);      // 57단계: 고른 카드 소리
        root.querySelector('.help').textContent = '';
        root.querySelector('.bar i').style.width = ((S.i + 1) / S.qs.length * 100) + '%';
        Sound.success();
        L.later(() => { if (S.i + 1 >= S.qs.length) HUB.done('hg-letter'), Shell.go(Result, u, { act: 'letter', correct: S.correct, total: S.qs.length }); else ask(S.i + 1); }, 1150);
      } else {
        S.tries++; S.A.wrong(); rvHg('hg-letter', { ko: q.s }, b.dataset.s, { kind: 'letter', en: q.l && q.l !== q.s ? 'Letter ' + q.l : '', voice: { [q.s]: VOICE[q.s] || null, [b.dataset.s]: VOICE[b.dataset.s] || null } });
        b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); b.disabled = true;
        fb.textContent = 'Try again.'; fb.className = 'fb no'; L.later(() => speak(b.dataset.s, 'pick:' + S.i + ':' + S.tries), 320);      // 57단계: 고른(틀린) 카드 소리 → 들린 소리와 비교
        if (S.tries >= 2) root.querySelector('.help').textContent = 'Listen again. Then choose a card.';
        Sound.ddaeng();
      }
    }
    return { id: 'letter', mount, unmount };
  })();

  /* ───────── 4. Word Game: tap the blocks in order to fill the blanks; moves on by itself ───────── */
  const WordGame = (() => {
    let L, u, S, root;
    function mount(v, unit) {
      u = unit; L = Life(); Progress.start(u.id, 'word');
      Shell.title(u.title); Shell.back(() => Shell.go(Activities, u)); Sound.song('uke');
      S = { order: HUB.deck(u.words), i: 0, correct: 0, pos: 0, miss: 0, done: false };
      v.innerHTML = `<section class="game">${progLine()}${instr('Listen. Tap the letters in order.', 'Build the word from left to right.')}
        <div class="wg-top"><div class="wg-pic"></div>${speakBtn()}</div>
        <div class="area"><p class="area-t">Your Word</p><div class="slots"></div><p class="wg-en"></p></div>
        <p class="fb" aria-live="polite"></p>
        <div class="area"><p class="area-t">Choose a Letter</p><div class="choices wg-ch"></div></div></section>`;
      root = v.firstElementChild;
      root.querySelector('.speak').addEventListener('click', () => speak(S.order[S.i].ko));
      ask(0);
    }
    function unmount() { L.end(); closeAtt(S); }
    function ask(i) {
      S.i = i; S.pos = 0; S.miss = 0; S.done = false; S.voice = Promise.resolve();
      const w = S.order[i], n = S.order.length, parts = sylls(w.ko);
      closeAtt(S); S.A = HUB.attempt({ game: 'hg-word', cid: u.id + ':' + w.ko, kind: 'build', bar: root.querySelector('.prog') });
      root.querySelector('.p-txt').textContent = `${i + 1}/${n}`;
      root.querySelector('.bar i').style.width = (i / n * 100) + '%';
      root.querySelector('.wg-pic').innerHTML = artHTML(w.art);
      const fb = root.querySelector('.fb'); fb.textContent = ''; fb.className = 'fb';
      root.querySelector('.wg-en').textContent = '';
      const slots = root.querySelector('.slots');
      slots.classList.remove('done');
      slots.replaceChildren(...parts.map((_, k) => { const s = h('span', 'slot'); s.setAttribute('aria-label', 'Blank ' + (k + 1)); return s; }));
      root.querySelector('.wg-ch').replaceChildren(...shuffle(parts.concat(decoysFor(u, w.ko))).map((ch, k) => {
        const b = h('button', 'choice', ch); b.type = 'button'; b.lang = 'ko'; b.dataset.s = ch;
        b.style.setProperty('--i', k); b.setAttribute('aria-label', 'Choose ' + ch);
        b.addEventListener('click', () => tap(b));
        return b;
      }));
      L.later(() => S.A.start(speak(w.ko), audioBroken), 420);
    }
    function tap(b) {
      if (S.done || b.disabled) return;
      const w = S.order[S.i], parts = sylls(w.ko), fb = root.querySelector('.fb');
      if (b.dataset.s === parts[S.pos]) {
        const slot = root.querySelectorAll('.slot')[S.pos];
        S.pos++;
        b.classList.add('used'); b.disabled = true;
        const run = S.i;
        flyTo(b, slot).then(() => { slot.textContent = b.dataset.s; slot.lang = 'ko'; slot.classList.add('filled'); });
        S.voice = S.voice.then(() => (run === S.i && L.alive ? L.guard(speak(b.dataset.s, 'blk:' + vid(b))) : null));      // each block, as it is put in
        if (S.pos >= parts.length) finishWord(w);
        else { fb.textContent = 'Nice!'; fb.className = 'fb ok'; Sound.syllable(); }
      } else {
        S.miss++; S.A.wrong(); rvHg('hg-word', w, parts.slice(0, S.pos).join('') + b.dataset.s);
        b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
        fb.textContent = 'Try a different letter.'; fb.className = 'fb no'; L.later(() => speak(b.dataset.s, 'miss:' + S.i + ':' + S.miss), 320);      // 57단계: 누른 블록 소리
        Sound.ddaeng();
      }
    }
    async function finishWord(w) {
      S.done = true; S.A.right();
      if (S.miss === 0) S.correct++;
      const fb = root.querySelector('.fb'), i = S.i;
      fb.textContent = 'You got it!'; fb.className = 'fb ok big';
      root.querySelectorAll('.wg-ch .choice').forEach((x) => { x.disabled = true; });
      root.querySelector('.bar i').style.width = ((i + 1) / S.order.length * 100) + '%';
      await S.voice; if (S.i !== i) return;
      await L.wait(200);
      root.querySelector('.slots').classList.add('done'); root.querySelector('.wg-en').textContent = '— ' + w.en; Sound.word();
      await L.guard(speak(w.ko));
      const cg = HUB.cheer.gate();
      await L.wait(900);
      await L.guard(cg);
      if (S.i !== i) return;
      if (i + 1 >= S.order.length) HUB.done('hg-word'), Shell.go(Result, u, { act: 'word', correct: S.correct, total: S.order.length }); else ask(i + 1);
    }
    function flyTo(b, slot) {
      const a = b.getBoundingClientRect(), t = slot.getBoundingClientRect();
      const f = h('div', 'flyer2', b.dataset.s); f.lang = 'ko';
      Object.assign(f.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
      $('flyLayer').appendChild(f);
      const k = t.width / a.width;
      const an = f.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${t.left - a.left}px,${t.top - a.top}px) scale(${k})` }],
        { duration: 280, easing: 'cubic-bezier(.35,.6,.3,1)', fill: 'forwards' });
      return new Promise((res) => { const end = () => { f.remove(); res(); }; an.onfinish = end; an.oncancel = end; });
    }
    return { id: 'word', mount, unmount };
  })();

  /* ───────── Results: two buttons ───────── */
  const Result = {
    id: 'result',
    mount(v, u, r) {
      Progress.done(u.id, r.act);
      const back = () => (r.back ? Shell.go(r.back) : Shell.go(Activities, u));
      Shell.title(u.title); Shell.back(back); Sound.song('calm');
      v.classList.add('scroll');
      v.innerHTML = `<section class="res"><div class="res-ic" aria-hidden="true">${ICON.check}</div><h2>Done!</h2><p class="res-score fin-sum">${Math.max(0, r.total - r.correct)} wrong out of ${r.total}</p>
        <div class="res-btns"><button class="cta wide" type="button" data-a="again">Play Again</button><button class="ghost wide" type="button" data-a="acts">${r.backLabel || 'Choose an Activity'}</button></div></section>`;
      v.querySelector('[data-a="again"]').addEventListener('click', () => Shell.go(r.again || (r.act === 'letter' ? LetterGame : WordGame), u));
      v.querySelector('[data-a="acts"]').addEventListener('click', back);
      if (HUB.coins) HUB.coins(v.querySelector('.res-score'), r);
      setTimeout(() => { confetti(v.querySelector('.res-ic')); if (HUB.fanfare) HUB.fanfare(); else Sound.fanfare(); }, 120);
    },
  };
  const SCREENS = { sounds: LearnSounds, cards: WordCards, letter: LetterGame, word: WordGame };

  /* ═════════ Introduction to Hangul: four short animated lessons with English narration ═════════
     Each chapter is a list of steps. A step has a caption, English narration (v) and an animation (run).
     Steps can be replayed or skipped: a scene is rebuilt and the earlier steps are fast-forwarded. */
  const Intro = (() => {
    const NS = 'http://www.w3.org/2000/svg';
    const C = { ink: '#18202A', ink2: '#55606B', mute: '#9AA4AE', line: '#E3E7EB', c1: '#3D7BF7', c1s: '#EAF1FF', c2: '#F08A24', c2s: '#FFF1E2', c3: '#16B38A', c3s: '#E4F6EF',
      hl: '#FF5A3C', skin: '#F7D2B2', skin2: '#EDBA92', hair: '#2F2A28', lip: '#E07587', cav: '#8C3047', tongue: '#F391A4', paper: '#FBF3DF', red: '#C8372D', gold: '#EDB83F', sky: '#DCEBFF' };
    let clipN = 0;
    function el(tag, attrs, parent) { const e = document.createElementNS(NS, tag); if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
    function txt(parent, x, y, s, o = {}) {
      const t = el('text', { x, y, 'text-anchor': o.anchor || 'middle', 'dominant-baseline': 'central', class: o.cls || 'en', 'font-size': o.size || 14, fill: o.fill || C.ink }, parent);
      if (o.weight) t.setAttribute('font-weight', o.weight);
      if (o.cls === 'kr' || o.ko) t.setAttribute('lang', 'ko');
      t.textContent = s; return t;
    }
    const at = (parent, x, y, extra) => el('g', { transform: `translate(${x} ${y})${extra || ''}` }, parent);
    const ag = (parent) => el('g', { class: 'ag' }, parent);              // layer that WAAPI animates
    const hide = (...els) => els.forEach((e) => { e.style.opacity = 0; });
    const circ = (cx, cy, r) => `M${cx} ${cy - r}a${r} ${r} 0 1 1 0 ${2 * r}a${r} ${r} 0 1 1 0 ${-2 * r}`;

    /* Letters drawn as strokes in a 40×40 box (b = strokes, a = the stroke that was added) */
    const GL = {
      'ㄱ': { b: ['M8 9H31V34'] }, 'ㅋ': { b: ['M8 9H31V34'], a: ['M8 21.5H31'] },
      'ㄴ': { b: ['M9 6V31H33'] }, 'ㄷ': { b: ['M9 9V31H33'], a: ['M9 9H32'] }, 'ㅌ': { b: ['M9 9V31H33', 'M9 9H32'], a: ['M9 20H31'] },
      'ㄹ': { b: ['M8 7H31V20H9V33H33'] },
      'ㅁ': { b: ['M9 9H31V31H9Z'] }, 'ㅂ': { b: ['M9 19H31V32H9Z'], a: ['M9 19V6', 'M31 19V6'] },
      'ㅍ': { b: ['M14 9H26V31H14Z'], a: ['M6 9H14', 'M26 9H34', 'M6 31H14', 'M26 31H34'] },
      'ㅅ': { b: ['M7 33L20 7L33 33'] }, 'ㅈ': { b: ['M8 34L20 10L32 34'], a: ['M7 10H33'] }, 'ㅊ': { b: ['M7 13H33', 'M8 35L20 13L32 35'], a: ['M20 3.5V9'] },
      'ㅇ': { b: [circ(20, 20, 12.5)] }, 'ㅎ': { b: [circ(20, 25.5, 9.5)], a: ['M20 3V7.5', 'M8.5 11H31.5'] },
      'ㆁ': { b: [circ(20, 23, 11), 'M20 3V12'] }, 'ㆆ': { b: ['M8.5 9H31.5', circ(20, 25, 10)] }, 'ㅿ': { b: ['M20 7L33 33H7Z'] },
      'ㆍ': { dots: [[20, 20]] }, 'ㅡ': { b: ['M5 20H35'] }, 'ㅣ': { b: ['M20 4V36'] },
      'ㅏ': { b: ['M16 4V36', 'M16 20H28.5'] }, 'ㅓ': { b: ['M24 4V36', 'M11.5 20H24'] }, 'ㅗ': { b: ['M5 28H35', 'M20 15.5V28'] }, 'ㅜ': { b: ['M5 13H35', 'M20 13V25.5'] },
      'ㅑ': { b: ['M15 4V36', 'M15 14H27.5'], a: ['M15 26H27.5'] }, 'ㅕ': { b: ['M25 4V36', 'M12.5 14H25'], a: ['M12.5 26H25'] },
      'ㅛ': { b: ['M5 29H35', 'M14 16.5V29'], a: ['M26 16.5V29'] }, 'ㅠ': { b: ['M5 12H35', 'M14 12V24.5'], a: ['M26 12V24.5'] },
    };
    const DBL = { 'ㄲ': 'ㄱ', 'ㄸ': 'ㄷ', 'ㅃ': 'ㅂ', 'ㅆ': 'ㅅ', 'ㅉ': 'ㅈ' };
    function squeeze(d, k, off) {   // scale x by k and move by off (paths with M/L/H/V/Z only)
      let cmd = '', n = 0;
      return d.replace(/([MLHVZ])|(-?\d*\.?\d+)/g, (m, c, num) => {
        if (c) { cmd = c; n = 0; return c; }
        const v = parseFloat(num), isX = cmd === 'H' || ((cmd === 'M' || cmd === 'L') && n % 2 === 0);
        n++; return isX ? String(+(v * k + off).toFixed(2)) + ' ' : num + ' ';
      }).replace(/\s+/g, ' ').trim();
    }
    function gdef(ch) {
      if (!DBL[ch]) return GL[ch];
      const s = GL[DBL[ch]], all = [...s.b, ...(s.a || [])];
      return { b: all.map((p) => squeeze(p, 0.5, 1.5)), a: all.map((p) => squeeze(p, 0.5, 18.5)) };
    }
    function glyph(parent, ch, o = {}) {
      const s = o.s || 40, P = at(parent, o.x || 0, o.y || 0, ` scale(${s / 40})`), g = ag(P), def = gdef(ch), sw = o.sw || 4.4;
      const mk = (d, col) => el('path', { d, fill: 'none', stroke: col, 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
      const base = (def.b || []).map((d) => mk(d, o.color || C.ink));
      const add = (def.a || []).map((d) => mk(d, o.hl || o.color || C.ink));
      const dots = (def.dots || []).map(([x, y]) => el('circle', { cx: x, cy: y, r: 4.8, fill: o.color || C.ink }, g));
      return { P, g, base, add, dots, all: [...base, ...add] };
    }
    function tile(parent, x, y, s, o = {}) {
      const P = at(parent, x, y), g = ag(P);
      el('rect', { x: s * 0.02, y: s * 0.07, width: s, height: s, rx: s * 0.27, fill: '#1E3248', opacity: 0.08 }, g);      // 115단계: 살짝 뜬 그림자
      const bg = el('rect', { x: 0, y: 0, width: s, height: s, rx: s * 0.27, fill: o.fill || '#fff', stroke: o.stroke || '#E4E9EE', 'stroke-width': 1.5 }, g);
      const t = { P, g, bg, s, x, y };
      if (o.ch) { const pad = s * (o.pad || 0.17); t.gl = glyph(g, o.ch, { x: pad, y: pad, s: s - 2 * pad, color: o.color, hl: o.hl }); }
      if (o.text) t.tx = txt(g, s / 2, s / 2 + (o.dy || 0), o.text, { cls: o.cls || 'kr', size: o.size || s * 0.56, fill: o.color || C.ink, weight: 700 });
      return t;
    }
    function arrow(parent, x1, y1, x2, y2, col) {
      const a = Math.atan2(y2 - y1, x2 - x1), hx = (r) => (x2 - 7 * Math.cos(a + r)).toFixed(1), hy = (r) => (y2 - 7 * Math.sin(a + r)).toFixed(1);
      return el('path', { d: `M${x1} ${y1}L${x2} ${y2}M${hx(0.6)} ${hy(0.6)}L${x2} ${y2}L${hx(-0.6)} ${hy(-0.6)}`, fill: 'none', stroke: col || '#B8C0C8', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, parent);
    }
    function pill(parent, cx, cy, label, o = {}) {
      const P = at(parent, cx, cy), g = ag(P), w = o.w || label.length * 7.4 + 26;
      el('rect', { x: -w / 2, y: -14, width: w, height: 28, rx: 14, fill: o.fill || C.ink }, g);
      txt(g, 0, 0.5, label, { size: o.size || 12.5, fill: o.color || '#fff', weight: 700 });
      return g;
    }
    function lerpPath(a, b, t) {
      const na = a.match(/-?\d*\.?\d+/g).map(Number); let i = 0;
      return b.replace(/-?\d*\.?\d+/g, (m) => { const v = na[i] + (parseFloat(m) - na[i]) * t; i++; return v.toFixed(2); });
    }
    function sparkles(parent, pts) {
      return pts.map(([x, y, r], i) => { const P = at(parent, x, y), g = ag(P); el('path', { d: `M0 ${-r}Q0 0 ${r} 0Q0 0 0 ${r}Q0 0 ${-r} 0Q0 0 0 ${-r}Z`, fill: [C.gold, C.c1, C.c2, C.c3][i % 4] }, g); hide(g); return g; });
    }

    /* ─── 115단계: 다시 그린 그림 (동화책 느낌 — 그라데이션 · 부드러운 그림자 · 표정) ─── */
    function G(parent, stops, o = {}) {            // 그라데이션 하나 만들고 url(#id) 돌려줌
      const id = 'ia' + (++clipN), d = el('defs', null, parent);
      const gr = o.r ? el('radialGradient', { id, cx: o.cx || '50%', cy: o.cy || '40%', r: o.rr || '65%', fx: o.fx || o.cx || '50%', fy: o.fy || o.cy || '40%' }, d)
        : el('linearGradient', { id, x1: o.x1 || 0, y1: o.y1 || 0, x2: o.x2 == null ? 0 : o.x2, y2: o.y2 == null ? 1 : o.y2 }, d);
      stops.forEach(([off, col, op]) => el('stop', { offset: off, 'stop-color': col, 'stop-opacity': op == null ? 1 : op }, gr));
      return `url(#${id})`;
    }
    const BGS = { cool: ['#F8FBFE', '#E9F0F8', '#DCE8F5'], mint: ['#F4FCF8', '#E2F5EC', '#CDEBDD'], warm: ['#FFF9EF', '#FBEBD2', '#F3D9B0'], rose: ['#FFF8F4', '#FBE8DF', '#F4D3C6'] };
    function bgD(g, kind) {                         // 배경: 은은한 그라데이션 + 빛 번짐 + 옅은 점무늬
      const k = BGS[kind || 'cool'];
      el('rect', { x: 0, y: 0, width: 320, height: 240, fill: G(g, [[0, k[0]], [1, k[1]]]) }, g);
      el('circle', { cx: 292, cy: 18, r: 92, fill: G(g, [[0, '#fff', 0.75], [1, '#fff', 0]], { r: 1, cx: '50%', cy: '50%', rr: '50%' }) }, g);
      el('circle', { cx: 18, cy: 232, r: 80, fill: G(g, [[0, k[2], 0.55], [1, k[2], 0]], { r: 1, cx: '50%', cy: '50%', rr: '50%' }) }, g);
      const pid = 'ip' + (++clipN), d = el('defs', null, g), pt = el('pattern', { id: pid, width: 16, height: 16, patternUnits: 'userSpaceOnUse' }, d);
      el('circle', { cx: 2, cy: 2, r: 1, fill: '#7A8CA0', opacity: 0.11 }, pt);
      el('rect', { x: 0, y: 0, width: 320, height: 240, fill: `url(#${pid})` }, g);
    }
    const shadowE = (g, cx, cy, rx, ry, op) => el('ellipse', { cx, cy, rx, ry, fill: G(g, [[0, '#3A2A1A', op || 0.22], [1, '#3A2A1A', 0]], { r: 1, cx: '50%', cy: '50%', rr: '50%' }) }, g);
    function face(g, cx, cy, r, o = {}) {           // 동글동글 얼굴 (눈 반짝 · 볼 터치 · 눈썹)
      el('circle', { cx: cx - r * 0.98, cy: cy + r * 0.08, r: r * 0.22, fill: C.skin2 }, g);
      el('circle', { cx: cx + r * 0.98, cy: cy + r * 0.08, r: r * 0.22, fill: C.skin2 }, g);
      el('circle', { cx, cy, r, fill: G(g, [[0, '#FFE6D2'], [0.7, '#F8D0B0'], [1, '#EFBC97']], { r: 1, cx: '42%', cy: '36%', rr: '70%' }) }, g);
      const ex = r * 0.36, ey = cy + r * 0.08;
      [-1, 1].forEach((s) => {
        el('ellipse', { cx: cx + s * ex, cy: ey, rx: r * 0.1, ry: r * 0.13, fill: '#2A2120' }, g);
        el('circle', { cx: cx + s * ex + r * 0.035, cy: ey - r * 0.05, r: r * 0.04, fill: '#fff' }, g);
        el('path', { d: `M${cx + s * ex - r * 0.16} ${ey - r * 0.3}Q${cx + s * ex} ${ey - r * 0.4} ${cx + s * ex + r * 0.16} ${ey - r * 0.3}`, fill: 'none', stroke: o.brow || '#3A2C26', 'stroke-width': r * 0.075, 'stroke-linecap': 'round' }, g);
        el('ellipse', { cx: cx + s * r * 0.6, cy: ey + r * 0.32, rx: r * 0.17, ry: r * 0.11, fill: '#F59AA0', opacity: 0.55 }, g);
      });
      el('path', { d: `M${cx - r * 0.05} ${ey + r * 0.2}q${r * 0.05} ${r * 0.07} ${r * 0.1} 0`, fill: 'none', stroke: '#D9967A', 'stroke-width': r * 0.06, 'stroke-linecap': 'round' }, g);
    }

    /* ─── 마을 사람 (한복 · 상투 · 흰 동정 · 고름), local box ~100×160 ─── */
    function person(g, R) {
      shadowE(g, 50, 161, 44, 7);
      const robe = G(g, [[0, '#9BCBF0'], [1, '#5E97D2']]);
      el('path', { d: 'M10 162Q11 116 30 102Q40 96 50 95Q60 96 70 102Q89 116 90 162Z', fill: robe }, g);
      el('path', { d: 'M14 162Q16 128 26 112L30 162Z', fill: '#4F86C2', opacity: 0.5 }, g);
      el('path', { d: 'M86 162Q84 128 74 112L70 162Z', fill: '#4F86C2', opacity: 0.35 }, g);
      el('path', { d: 'M22 150Q18 126 30 106L36 112Q30 130 32 150Z', fill: '#86BBE8' }, g);          // 소매
      el('path', { d: 'M78 150Q82 126 70 106L64 112Q70 130 68 150Z', fill: '#86BBE8' }, g);
      el('circle', { cx: 27, cy: 152, r: 6.5, fill: C.skin }, g); el('circle', { cx: 73, cy: 152, r: 6.5, fill: C.skin }, g);
      el('path', { d: 'M36 97L50 122L64 97', fill: 'none', stroke: '#fff', 'stroke-width': 7, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, g);   // 동정
      el('path', { d: 'M50 122L50 162', stroke: '#4F86C2', 'stroke-width': 1.6, opacity: 0.6 }, g);
      el('path', { d: 'M52 122q9 4 12 13M52 122q4 9 1 19', fill: 'none', stroke: '#E8667A', 'stroke-width': 3.6, 'stroke-linecap': 'round' }, g);   // 고름
      el('circle', { cx: 52, cy: 122, r: 3.4, fill: '#E8667A' }, g);
      el('rect', { x: 43, y: 86, width: 14, height: 12, rx: 4, fill: C.skin2 }, g);
      face(g, 50, 62, 28);
      el('path', { d: 'M21 60Q19 30 50 29Q81 30 79 60Q73 47 61 44Q55 49 50 44Q44 49 38 44Q27 47 21 60Z', fill: G(g, [[0, '#3C3431'], [1, '#221C1A']]) }, g);   // 머리
      el('path', { d: 'M30 41Q40 34 52 34', fill: 'none', stroke: '#fff', 'stroke-width': 2.4, 'stroke-linecap': 'round', opacity: 0.25 }, g);
      el('path', { d: 'M22 47Q50 39 78 47', fill: 'none', stroke: '#1A1514', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);   // 망건
      el('ellipse', { cx: 50, cy: 24, rx: 9, ry: 10, fill: '#2A2321' }, g); el('path', { d: 'M46 19q4-3 8 0', fill: 'none', stroke: '#fff', 'stroke-width': 1.6, opacity: 0.3, 'stroke-linecap': 'round' }, g);   // 상투
      R.mouth = el('path', { d: 'M42 75Q50 83 58 75', fill: 'none', stroke: '#7A3B36', 'stroke-width': 2.6, 'stroke-linecap': 'round' }, g);
    }

    /* ─── 세종대왕 (익선관 · 곤룡포 · 금빛 용 보 · 옥대 · 수염), local box ~130×218 ─── */
    function king(g) {
      shadowE(g, 65, 216, 60, 8);
      const hatG = G(g, [[0, '#3A3A42'], [1, '#141418']]);
      el('path', { d: 'M44 46Q41 27 54 26Q64 27 63 42Z', fill: hatG }, g);          // 익선 (뒤에 둥글게 솟은 두 날개)
      el('path', { d: 'M86 46Q89 27 76 26Q66 27 67 42Z', fill: hatG }, g);
      el('path', { d: 'M48 32Q53 29 58 31M72 31Q77 29 82 32', fill: 'none', stroke: '#fff', 'stroke-width': 1.4, opacity: 0.22, 'stroke-linecap': 'round' }, g);
      const robe = G(g, [[0, '#E2554A'], [0.55, '#C8372D'], [1, '#A42820']]);
      el('path', { d: 'M5 218Q6 150 26 132Q44 118 65 116Q86 118 104 132Q124 150 125 218Z', fill: robe }, g);
      el('path', { d: 'M10 218Q12 168 24 146L34 218Z', fill: '#9C241D', opacity: 0.55 }, g);
      el('path', { d: 'M120 218Q118 168 106 146L96 218Z', fill: '#9C241D', opacity: 0.4 }, g);
      el('path', { d: 'M30 210Q26 176 34 150', fill: 'none', stroke: '#F07A6E', 'stroke-width': 2, opacity: 0.45, 'stroke-linecap': 'round' }, g);
      el('path', { d: 'M100 210Q104 176 96 150', fill: 'none', stroke: '#F07A6E', 'stroke-width': 2, opacity: 0.35, 'stroke-linecap': 'round' }, g);
      const gold = G(g, [[0, '#FFE6A0'], [0.5, '#F2C24E'], [1, '#C99224']], { r: 1, cx: '40%', cy: '35%', rr: '70%' });
      const roundel = (cx, cy, r) => {             // 금빛 용 무늬 보
        el('circle', { cx, cy, r: r + 1.5, fill: '#8E1F18', opacity: 0.35 }, g);
        el('circle', { cx, cy, r, fill: gold }, g);
        el('circle', { cx, cy, r: r * 0.78, fill: 'none', stroke: '#B07A16', 'stroke-width': Math.max(1, r * 0.08) }, g);
        el('path', { d: `M${cx - r * 0.45} ${cy + r * 0.2}q${r * 0.25} ${-r * 0.65} ${r * 0.6} ${-r * 0.3}q${r * 0.35} ${r * 0.3} ${-r * 0.05} ${r * 0.5}q${-r * 0.3} ${r * 0.1} ${-r * 0.2} ${-r * 0.2}`, fill: 'none', stroke: '#A36D12', 'stroke-width': Math.max(1.2, r * 0.13), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
        el('circle', { cx: cx + r * 0.3, cy: cy - r * 0.32, r: r * 0.08, fill: '#A36D12' }, g);
      };
      roundel(28, 142, 9); roundel(102, 142, 9); roundel(65, 162, 19);
      el('path', { d: 'M18 186Q65 196 112 186L112 196Q65 206 18 196Z', fill: G(g, [[0, '#3A3A40'], [1, '#1E1E22']]) }, g);   // 옥대
      [32, 48, 82, 98].forEach((x) => { el('rect', { x: x - 4, y: 188 + (x < 65 ? (x - 32) * 0.12 : (98 - x) * 0.12), width: 8, height: 6, rx: 1.5, fill: '#9FD9C0' }, g); });
      el('rect', { x: 59, y: 193, width: 12, height: 8, rx: 2, fill: '#F2C24E' }, g);
      el('path', { d: 'M42 122Q65 140 88 122', fill: 'none', stroke: '#8E1F18', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);       // 둥근 깃
      el('path', { d: 'M47 123Q65 135 83 123', fill: 'none', stroke: '#fff', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, g);
      el('rect', { x: 55, y: 100, width: 20, height: 20, rx: 5, fill: C.skin2 }, g);
      face(g, 65, 80, 28, { brow: '#2B2220' });
      el('path', { d: 'M37 70Q36 41 65 40Q94 41 93 70Z', fill: hatG }, g);                                 // 익선관 몸체
      el('path', { d: 'M34 64Q65 58 96 64L96 73Q65 67 34 73Z', fill: '#101013' }, g);
      el('path', { d: 'M46 50Q56 44 66 44', fill: 'none', stroke: '#fff', 'stroke-width': 2.2, opacity: 0.22, 'stroke-linecap': 'round' }, g);
      el('path', { d: 'M65 98.5Q58 96 54 100Q52 101 51 99.5Q55 101.5 59 100.5Q62 100 65 101Q68 100 71 100.5Q75 101.5 79 99.5Q78 101 76 100Q72 96 65 98.5Z', fill: '#2B2220' }, g);           // 콧수염 (끝이 살짝 올라감)
      el('path', { d: 'M58 104Q65 124 72 104Q65 108 58 104Z', fill: '#2B2220' }, g);                     // 턱수염
      el('path', { d: 'M61 100q4 3 8 0', fill: 'none', stroke: '#B5585A', 'stroke-width': 1.8, 'stroke-linecap': 'round' }, g);
    }


    /* ─── block building (chapter 4) ─── */
    const LAY = {
      side: [[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]], stack: [[0, 0, 1, 0.56], [0, 0.56, 1, 0.44]],
      side3: [[0, 0, 0.5, 0.6], [0.5, 0, 0.5, 0.6], [0, 0.6, 1, 0.4]], stack3: [[0, 0, 1, 0.38], [0, 0.38, 1, 0.28], [0, 0.66, 1, 0.34]],
    };
    const ROLE = [[C.c1, C.c1s], [C.c2, C.c2s], [C.c3, C.c3s]];
    function blockDemo(g, cx, o) {   // o: { parts, lay, res, s, y, ty, gloss, anat, labels }
      const s = o.s || 96, bx = cx - s / 2, by = o.y || 74, ts = 36, n = o.parts.length, tw = n * ts + (n - 1) * 16, R = { cells: [], srcs: [], plus: [] };
      const B = at(g, bx, by);
      R.frame = ag(B);
      el('rect', { x: 0, y: 0, width: s, height: s, rx: 16, fill: '#fff', stroke: '#CBD2D9', 'stroke-width': 1.6 }, R.frame);
      LAY[o.lay].forEach((c, i) => {
        const cell = el('rect', { x: c[0] * s + 4, y: c[1] * s + 4, width: c[2] * s - 8, height: c[3] * s - 8, rx: 9, fill: ROLE[i][1], stroke: ROLE[i][0], 'stroke-width': 1.4, 'stroke-dasharray': '4 4' }, R.frame);
        R.cells.push(cell);
        if (o.anat) { const lb = txt(R.frame, (c[0] + c[2] / 2) * s, (c[1] + c[3] / 2) * s, 'C V C'.split(' ')[i], { size: 22, fill: ROLE[i][0], weight: 800 }); R.cells.push(lb); }
      });
      R.res = txt(R.frame, s / 2, s / 2 + 2, o.res, { cls: 'kr', size: s * 0.72, weight: 700 }); hide(R.res);
      const sy = o.ty == null ? 18 : o.ty;
      o.parts.forEach((p, i) => {
        const x = cx - tw / 2 + i * (ts + 16);
        const t = tile(g, x, sy, ts, { text: p, color: (o.silent && i === 0) ? C.mute : ROLE[i][0], fill: (o.silent && i === 0) ? '#F1F3F5' : ROLE[i][1], stroke: 'none', size: 22, dy: 1 });
        const c = LAY[o.lay][i], tx = bx + (c[0] + c[2] / 2) * s - (x + ts / 2), ty = by + (c[1] + c[3] / 2) * s - (sy + ts / 2);
        t.move = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${(c[2] * s * 0.98 / ts).toFixed(2)},${(c[3] * s * 0.98 / ts).toFixed(2)})`;
        hide(t.g); R.srcs.push(t);
        if (i) { const pl = txt(g, x - 8, sy + ts / 2, '+', { size: 16, fill: C.mute, weight: 700 }); hide(pl); R.plus.push(pl); }
      });
      if (o.silent) { R.sil = txt(g, cx - tw / 2 + ts / 2, sy + ts + 11, 'silent', { size: 10.5, fill: C.mute, weight: 700 }); hide(R.sil); }
      if (o.gloss) { R.gloss = txt(g, cx, by + s + 22, o.gloss, { size: 14, fill: C.ink2, weight: 800 }); hide(R.gloss); }
      hide(R.frame);
      R.showFrame = (ctx, o2) => { if (R.framed) return Promise.resolve(); R.framed = true; return ctx.pop(R.frame, Object.assign({ d: 380 }, o2)); };
      R.build = async (ctx, say) => {
        await R.showFrame(ctx);
        R.srcs.forEach((t, i) => ctx.pop(t.g, { delay: i * 160, d: 380 })); R.plus.forEach((p, i) => ctx.show(p, { delay: 100 + i * 160 }));
        if (R.sil) ctx.show(R.sil, { delay: 200 });
        await ctx.wait(R.srcs.length * 160 + 500);
        if (R.sil) ctx.hide(R.sil, { d: 200 });
        R.plus.forEach((p) => ctx.hide(p, { d: 200 }));
        await Promise.all(R.srcs.map((t, i) => ctx.a(t.g, [{ transform: 'none', opacity: 1 }, { transform: t.move, opacity: (o.silent && i === 0) ? 0.55 : 1 }], { d: 700, delay: i * 220, e: 'cubic-bezier(.5,0,.2,1)' })));
        await ctx.wait(250);
        R.cells.forEach((c) => ctx.hide(c, { d: 300 }));
        R.srcs.forEach((t) => ctx.hide(t.g, { d: 450 }));
        await ctx.a(R.res, [{ opacity: 0, transform: 'scale(.85)' }, { opacity: 1, transform: 'none' }], { d: 450 });
        if (R.gloss) ctx.show(R.gloss, { d: 300, delay: 100 });
        if (say !== false) await ctx.ko(o.res);
      };
      return R;
    }

    /* ═════════ Scenes: draw(g) → refs ═════════ */
    const SC = {
      past(g) {
        const R = {};
        bgD(g, 'warm');
        el('rect', { x: 0, y: 200, width: 320, height: 40, fill: G(g, [[0, '#E7CB9C'], [1, '#D9B47D']]) }, g);          // 마루
        [0, 1, 2, 3, 4, 5].forEach((k) => el('path', { d: `M${k * 64 - 10} 200L${k * 64 + 20} 240`, stroke: '#C9A26C', 'stroke-width': 1.2, opacity: 0.6 }, g));
        el('path', { d: 'M0 200H320', stroke: '#C59B62', 'stroke-width': 2 }, g);
        R.rain = '金土門王中大小上下心手目耳口田石雨花草竹馬牛羊魚鳥文書語言字道生'.split('').map((c, i) => { const t = txt(g, 14 + ((i * 53) % 292), 14 + ((i * 41) % 214), c, { cls: 'hz', size: 12 + (i % 4) * 3, fill: '#B89A68' }); hide(t); return t; });
        R.person = ag(at(g, 18, 70)); person(R.person, R); hide(R.person);
        R.bub = ag(at(g, 0, 0));
        el('path', { d: 'M108 57h60a14 14 0 0 1 14 14v12a14 14 0 0 1-14 14h-40l-12 12 2-12h-10a14 14 0 0 1-14-14v-12a14 14 0 0 1 14-14z', fill: '#3A2A1A', opacity: 0.08, transform: 'translate(-12 0)' }, R.bub);
        el('path', { d: 'M108 54h60a14 14 0 0 1 14 14v12a14 14 0 0 1-14 14h-40l-12 12 2-12h-10a14 14 0 0 1-14-14v-12a14 14 0 0 1 14-14z', fill: '#fff', stroke: '#E9DCC4', 'stroke-width': 1.5, transform: 'translate(-14 0)' }, R.bub);
        R.waves = el('g', { class: 'pulse' }, R.bub);
        ['M120 66Q126 74 120 82', 'M130 61Q139 74 130 87', 'M140 57Q152 74 140 91'].forEach((d) => el('path', { d, fill: 'none', stroke: C.c1, 'stroke-width': 3, 'stroke-linecap': 'round' }, R.waves));
        R.q2 = txt(R.bub, 132, 75, '?', { size: 26, fill: C.hl, weight: 800 }); hide(R.q2, R.bub);
        const sc = at(g, 186, 34); R.scroll = ag(sc); R.scroll.style.transformOrigin = '50% 0%'; R.scroll.style.transform = 'scaleY(0)';
        el('rect', { x: 4, y: 12, width: 116, height: 158, rx: 3, fill: '#3A2A1A', opacity: 0.12 }, R.scroll);
        el('rect', { x: 0, y: 6, width: 116, height: 158, rx: 3, fill: G(R.scroll, [[0, '#FFFBF0'], [1, '#F3E5C4']]) }, R.scroll);
        el('path', { d: 'M6 12V158M110 12V158', stroke: '#E6D3A6', 'stroke-width': 1.2 }, R.scroll);
        const wood = G(R.scroll, [[0, '#B98656'], [0.5, '#8A5A33'], [1, '#6B4426']]);
        [0, 160].forEach((y) => {
          el('rect', { x: -6, y, width: 128, height: 11, rx: 5.5, fill: wood }, R.scroll);
          el('rect', { x: -2, y: y + 2, width: 120, height: 2.4, rx: 1.2, fill: '#fff', opacity: 0.2 }, R.scroll);
          el('circle', { cx: -8, cy: y + 5.5, r: 6.5, fill: '#5A3820' }, R.scroll); el('circle', { cx: 124, cy: y + 5.5, r: 6.5, fill: '#5A3820' }, R.scroll);
        });
        R.q = txt(R.scroll, 58, 86, '?', { size: 60, fill: '#D8C7A3', weight: 800 }); hide(R.q);
        R.hz = '天地人山水木日月火'.split('').map((c, i) => { const t = txt(R.scroll, 22 + (i % 3) * 36, 42 + Math.floor(i / 3) * 44, c, { cls: 'hz', size: 30, fill: '#3B2F2A' }); hide(t); return t; });
        R.tag = pill(g, 160, 216, 'thousands of characters', { fill: C.hl }); hide(R.tag);
        return R;
      },
      king(g) {
        const R = {};
        bgD(g, 'rose');
        // 일월오봉도 병풍 (해 · 달 · 다섯 봉우리) — 왕 뒤
        const scr = at(g, 6, 18), so = el('g', { opacity: 0.62 }, scr);
        el('rect', { x: 0, y: 0, width: 150, height: 182, rx: 6, fill: G(so, [[0, '#2F5D8C'], [1, '#1E3F66']]) }, so);
        [37.5, 75, 112.5].forEach((x) => el('path', { d: `M${x} 0V182`, stroke: '#0F2744', 'stroke-width': 1.5, opacity: 0.6 }, so));
        el('circle', { cx: 30, cy: 34, r: 12, fill: '#E24A3B' }, so); el('circle', { cx: 120, cy: 34, r: 11, fill: '#F4F1E6' }, so);
        el('path', { d: 'M0 150L16 104L30 126L48 78L66 120L75 60L86 120L104 78L120 126L134 104L150 150V182H0Z', fill: G(so, [[0, '#4FA889'], [1, '#2E7A63']]) }, so);
        el('path', { d: 'M0 160Q20 150 40 160T80 160T120 160T150 160V182H0Z', fill: '#E9F2F5', opacity: 0.8 }, so);
        el('rect', { x: -4, y: 176, width: 158, height: 10, rx: 3, fill: '#7A4A2A' }, scr);
        R.king = ag(at(g, 14, 22)); king(R.king); hide(R.king);
        R.name = ag(at(g, 0, 0));
        txt(R.name, 230, 88, 'King Sejong', { size: 21, weight: 800 }); txt(R.name, 230, 113, 'the Great', { size: 15, fill: C.ink2, weight: 700 }); txt(R.name, 230, 140, '1397–1450', { size: 13, fill: C.mute, weight: 700 });
        hide(R.name);
        R.year = txt(g, 236, 70, '1443', { size: 42, fill: C.red, weight: 800 }); hide(R.year);
        const L = ['ㄱ', 'ㄴ', 'ㅁ', 'ㅅ', 'ㅇ', 'ㅏ', 'ㅓ', 'ㅗ', 'ㅜ', 'ㅡ', 'ㅣ'];
        R.jamo = L.map((ch, i) => {
          const x = i < 10 ? 172 + (i % 5) * 33 : 238, y = i < 5 ? 128 : i < 10 ? 166 : 204;
          const P = at(g, x, y), t = ag(P);
          el('circle', { cx: 0.8, cy: 2.2, r: 15, fill: '#6A2A1A', opacity: 0.1 }, t);
          el('circle', { cx: 0, cy: 0, r: 15, fill: '#fff', stroke: '#F0DCD3', 'stroke-width': 1.4 }, t);
          glyph(t, ch, { x: -10, y: -10, s: 20, color: i < 5 ? C.c1 : C.c2, sw: 4.8 });
          hide(t); return { g: t, dx: 92 - x, dy: 170 - y };
        });
        return R;
      },
      book(g) {
        const R = {};
        bgD(g, 'warm');
        R.book = ag(at(g, 30, 36));
        el('rect', { x: 6, y: 9, width: 112, height: 160, rx: 6, fill: '#3A2A1A', opacity: 0.16 }, R.book);
        [3, 2, 1].forEach((k) => el('rect', { x: k * 1.6, y: k * 1.6, width: 112, height: 160, rx: 5, fill: '#F7EEDB', stroke: '#E2D2AE', 'stroke-width': 0.8 }, R.book));   // 책장 두께
        el('rect', { x: 0, y: 0, width: 112, height: 160, rx: 5, fill: G(R.book, [[0, '#E6C77E'], [0.6, '#D6B05E'], [1, '#C29A45']], { x2: 1, y2: 1 }) }, R.book);
        el('rect', { x: 0, y: 0, width: 112, height: 160, rx: 5, fill: 'none', stroke: '#B88E3C', 'stroke-width': 1.4 }, R.book);
        el('path', { d: 'M97 0V160', stroke: '#B88E3C', 'stroke-width': 1.4 }, R.book);
        [16, 48, 80, 112, 144].forEach((y) => { el('circle', { cx: 104, cy: y, r: 2.2, fill: '#8A6A2A' }, R.book); el('path', { d: `M104 ${y}H113`, stroke: '#B3342B', 'stroke-width': 3, 'stroke-linecap': 'round' }, R.book); });
        el('path', { d: 'M104 16V144', stroke: '#B3342B', 'stroke-width': 1.6, opacity: 0.7 }, R.book);
        el('rect', { x: 12, y: 12, width: 34, height: 120, rx: 2, fill: '#FFFDF6', stroke: '#CDB77A', 'stroke-width': 1.2 }, R.book);
        el('rect', { x: 15, y: 15, width: 28, height: 114, fill: 'none', stroke: '#E2D3A8', 'stroke-width': 0.8 }, R.book);
        const HZ = '訓民正音'.split('');
        HZ.forEach((c, i) => txt(R.book, 29, 32 + i * 26, c, { cls: 'hz', size: 20, fill: '#2B2521' }));
        el('path', { d: 'M8 6Q40 2 60 10', fill: 'none', stroke: '#fff', 'stroke-width': 3, opacity: 0.25, 'stroke-linecap': 'round' }, R.book);
        hide(R.book);
        R.badge = ag(at(g, 152, 42));
        el('circle', { cx: 1, cy: 2.5, r: 24, fill: '#6A1A14', opacity: 0.18 }, R.badge);
        el('circle', { cx: 0, cy: 0, r: 24, fill: G(R.badge, [[0, '#E0544A'], [1, '#B02A22']], { r: 1, cx: '40%', cy: '35%' }) }, R.badge);
        el('circle', { cx: 0, cy: 0, r: 19.5, fill: 'none', stroke: '#fff', 'stroke-width': 1.2, opacity: 0.55 }, R.badge);
        txt(R.badge, 0, 1, '1446', { size: 13.5, fill: '#fff', weight: 800 }); hide(R.badge);
        const GLOSS = ['teach', 'people', 'correct', 'sounds'];
        R.gloss = HZ.map((c, i) => {
          const cx = i % 2 ? 272 : 206, cy = i < 2 ? 80 : 168, P = at(g, cx, cy), t = ag(P);
          el('rect', { x: -29, y: -35, width: 60, height: 76, rx: 14, fill: '#3A2A1A', opacity: 0.08 }, t);
          el('rect', { x: -30, y: -38, width: 60, height: 76, rx: 14, fill: '#fff', stroke: '#EADFC9', 'stroke-width': 1.4 }, t);
          txt(t, 0, -9, c, { cls: 'hz', size: 30, fill: '#2B2521' }); txt(t, 0, 23, GLOSS[i], { size: 12.5, fill: C.ink2, weight: 700 });
          hide(t); return { g: t, dx: 30 + 29 - cx, dy: 36 + 32 + i * 26 - cy };
        });
        const cid = 'ipc' + (++clipN), cp = el('clipPath', { id: cid }, g); el('rect', { x: 170, y: 20, width: 140, height: 92 }, cp);
        R.morn = ag(at(g, 0, 0));
        el('rect', { x: 174, y: 24, width: 132, height: 88, rx: 14, fill: G(R.morn, [[0, '#FFE9C7'], [1, '#FFD9A8']]) }, R.morn);
        const sunWrap = el('g', { 'clip-path': `url(#${cid})` }, R.morn);
        R.sun = ag(sunWrap);
        el('circle', { cx: 240, cy: 112, r: 40, fill: G(R.sun, [[0, '#FFE08A', 0.8], [1, '#FFE08A', 0]], { r: 1, cx: '50%', cy: '50%', rr: '50%' }) }, R.sun);
        el('circle', { cx: 240, cy: 112, r: 22, fill: G(R.sun, [[0, '#FFE58F'], [1, '#F2A93B']], { r: 1, cx: '40%', cy: '35%' }) }, R.sun);
        [0, 1, 2, 3, 4].forEach((k) => { const a = Math.PI * (0.1 + k * 0.2); el('path', { d: `M${240 + 30 * Math.cos(a)} ${112 - 30 * Math.sin(a)}L${240 + 40 * Math.cos(a)} ${112 - 40 * Math.sin(a)}`, stroke: '#F2B23E', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, R.sun); });
        R.sun.style.transform = 'translateY(40px)';
        el('path', { d: 'M174 112Q200 96 222 108Q246 92 270 106Q290 98 306 108V112H174Z', fill: '#8CC79A' }, R.morn);
        el('path', { d: 'M176 112H304', stroke: '#6FAF7E', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, R.morn);
        txt(R.morn, 240, 130, 'one morning', { size: 13, fill: C.ink2, weight: 700 });
        hide(R.morn);
        R.cal = ag(at(g, 240, 188));
        el('rect', { x: -33, y: -25, width: 68, height: 56, rx: 12, fill: '#3A2A1A', opacity: 0.1 }, R.cal);
        el('rect', { x: -34, y: -28, width: 68, height: 56, rx: 12, fill: '#fff', stroke: '#EADFC9', 'stroke-width': 1.5 }, R.cal);
        el('path', { d: 'M-34 -16V-16a12 12 0 0 1 12-12h44a12 12 0 0 1 12 12V-14H-34Z', fill: G(R.cal, [[0, '#E0544A'], [1, '#C0372D']]) }, R.cal);
        [-16, 16].forEach((x) => { el('rect', { x: x - 2.5, y: -33, width: 5, height: 11, rx: 2.5, fill: '#6B7580' }, R.cal); });
        txt(R.cal, 0, 6, '10', { size: 22, weight: 800 }); txt(R.cal, 0, 22, 'days', { size: 10.5, fill: C.ink2, weight: 700 });
        hide(R.cal);
        return R;
      },
      letters(g) {
        const R = { tiles: [] };
        bgD(g);
        const OLD = ['ㄱ', 'ㅋ', 'ㆁ', 'ㄷ', 'ㅌ', 'ㄴ', 'ㅂ', 'ㅍ', 'ㅁ', 'ㅈ', 'ㅊ', 'ㅅ', 'ㆆ', 'ㅎ', 'ㅇ', 'ㄹ', 'ㅿ', 'ㆍ', 'ㅡ', 'ㅣ', 'ㅗ', 'ㅏ', 'ㅜ', 'ㅓ', 'ㅛ', 'ㅑ', 'ㅠ', 'ㅕ'];
        const GONE = new Set(['ㆁ', 'ㆆ', 'ㅿ', 'ㆍ']), CONS = 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'.split(''), VOW = 'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'.split('');
        OLD.forEach((ch, i) => {
          const x = 23 + (i % 7) * 40, y = 26 + Math.floor(i / 7) * 40, t = tile(g, x, y, 34, { ch, pad: 0.18 });
          t.ch = ch; t.gone = GONE.has(ch);
          if (!t.gone) {
            const ci = CONS.indexOf(ch), vi = VOW.indexOf(ch);
            const tx = ci >= 0 ? 23 + (ci % 7) * 40 : 63 + (vi % 5) * 40, ty = ci >= 0 ? 14 + Math.floor(ci / 7) * 40 : 128 + Math.floor(vi / 5) * 40;
            t.to = `translate(${tx - x}px,${ty - y}px)`; t.col = ci >= 0 ? [C.c1, C.c1s] : [C.c2, C.c2s];
          }
          hide(t.g); R.tiles.push(t);
        });
        R.l28 = txt(g, 160, 202, '28 letters', { size: 16, weight: 800 }); hide(R.l28);
        R.l14 = txt(g, 160, 104, '14 consonants', { size: 14, fill: C.c1, weight: 800 }); hide(R.l14);
        R.l10 = txt(g, 160, 218, '10 vowels', { size: 14, fill: C.c2, weight: 800 }); hide(R.l10);
        return R;
      },
      today(g) {
        const R = {};
        bgD(g, 'mint');
        el('path', { d: 'M0 214Q60 196 120 210T240 206T320 210V240H0Z', fill: '#BFE6D2', opacity: 0.6 }, g);
        [[36, 30, '#FFC94D'], [290, 34, '#7EB6F5'], [48, 150, '#F59AA0'], [276, 146, '#9ED8B8'], [120, 18, '#F2A65A'], [206, 22, '#B79BF2']].forEach(([x, y, c], i) => el('rect', { x, y, width: 7, height: 7, rx: 1.5, fill: c, opacity: 0.55, transform: `rotate(${i * 27} ${x + 3.5} ${y + 3.5})` }, g));
        R.word = txt(g, 160, 92, '한글', { cls: 'kr', size: 78, weight: 800, fill: G(g, [[0, '#1E9E6A'], [1, '#1C6FB5']]) }); hide(R.word);
        R.cal = ag(at(g, 160, 184));
        el('rect', { x: -92, y: -28, width: 188, height: 64, rx: 18, fill: '#1A4A3A', opacity: 0.1 }, R.cal);
        el('rect', { x: -94, y: -32, width: 188, height: 64, rx: 18, fill: '#fff', stroke: '#D8EDE3', 'stroke-width': 1.4 }, R.cal);
        el('rect', { x: -84, y: -23, width: 46, height: 46, rx: 12, fill: G(R.cal, [[0, '#E0544A'], [1, '#C0372D']]) }, R.cal);
        txt(R.cal, -61, -9, 'OCT', { size: 10.5, fill: '#fff', weight: 800 }); txt(R.cal, -61, 9, '9', { size: 21, fill: '#fff', weight: 800 });
        txt(R.cal, -26, -8, 'Hangul Day', { size: 15.5, weight: 800, anchor: 'start' }); txt(R.cal, -26, 12, 'every year', { size: 12.5, fill: C.ink2, weight: 700, anchor: 'start' });
        hide(R.cal);
        R.sp = sparkles(g, [[64, 46, 9], [262, 58, 7], [84, 128, 6], [248, 124, 10], [160, 22, 6]]);
        return R;
      },

      /* chapter 2 */
      mouth(g) {
        const R = {};
        bgD(g, 'cool');
        const H = at(g, 4, 6); R.head = ag(H); hide(R.head);
        const skin = G(R.head, [[0, '#FFE3CE'], [0.6, '#F8CDAB'], [1, '#EDB892']], { x2: 1, y2: 0.3 });
        el('path', { d: 'M70 12C44 16 30 40 30 60L22 79Q18 87 28 89L31 92L29 99L33 105L29 112L33 118Q33 138 47 146Q63 154 86 150L88 234L158 234L158 174Q194 152 196 100Q198 26 128 10Q98 4 70 12Z', fill: skin }, R.head);
        el('path', { d: 'M88 196L88 234L158 234L158 186Q130 200 88 196Z', fill: '#E2A985', opacity: 0.55 }, R.head);                // 목 그늘
        el('path', { d: 'M70 12C44 16 34 34 32 46Q62 30 112 30Q150 32 182 62Q170 18 128 10Q98 4 70 12Z', fill: G(R.head, [[0, '#3C3431'], [1, '#1F1A18']]) }, R.head);
        el('path', { d: 'M62 20Q96 12 132 22', fill: 'none', stroke: '#fff', 'stroke-width': 3, opacity: 0.18, 'stroke-linecap': 'round' }, R.head);
        el('ellipse', { cx: 162, cy: 88, rx: 11, ry: 16, fill: '#F0BE9C' }, R.head);                                             // 귀
        el('path', { d: 'M160 78Q168 84 164 96Q160 100 158 94', fill: 'none', stroke: '#D9987A', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, R.head);
        el('ellipse', { cx: 58, cy: 56, rx: 3.6, ry: 4.4, fill: '#2A2120' }, R.head); el('circle', { cx: 59.4, cy: 54.4, r: 1.3, fill: '#fff' }, R.head);
        el('path', { d: 'M50 46q8-5 16 0', fill: 'none', stroke: '#2F2522', 'stroke-width': 3, 'stroke-linecap': 'round' }, R.head);
        el('ellipse', { cx: 66, cy: 76, rx: 9, ry: 6, fill: '#F59AA0', opacity: 0.4 }, R.head);
        el('path', { d: 'M38 99L47 92Q64 72 92 72Q116 72 130 86L141 98L143 234L116 234L116 152Q104 130 82 128L50 120L40 112Z', fill: G(R.head, [[0, '#A23D57'], [1, '#6E2236']], { x2: 1, y2: 1 }) }, R.head);
        el('path', { d: 'M124 84Q131 89 131 99Q128 104 124 99Q122 92 124 84Z', fill: '#C05C74' }, R.head);
        R.tongue = el('path', { d: 'M46 113Q52 108 64 108Q94 104 112 110Q124 118 122 142L120 190L104 190Q100 148 82 132L52 124Z', fill: G(R.head, [[0, '#F9A8B8'], [1, '#E57C93']]) }, R.head);
        el('path', { d: 'M41 95L48 92L50 103L44 103Z', fill: '#fff' }, R.head); el('path', { d: 'M44 95L48 93L49 100Z', fill: '#E8EDF2' }, R.head);
        el('path', { d: 'M42 108L48 107L49 115L43 115Z', fill: '#fff' }, R.head);
        el('path', { d: 'M27 91Q36 88 44 94L41 101Q32 101 28 98Z', fill: '#E4738A' }, R.head);
        el('path', { d: 'M28 113Q32 107 41 108L44 114Q37 119 30 117Z', fill: '#E4738A' }, R.head);
        el('path', { d: 'M30 93Q35 91 40 94', fill: 'none', stroke: '#fff', 'stroke-width': 1.3, opacity: 0.45, 'stroke-linecap': 'round' }, R.head);
        R.parts = {};
        [['lips', 34, 104, 58], ['teeth', 47, 99, 90], ['tongue', 86, 114, 122], ['throat', 130, 196, 154]].forEach(([name, tx, ty, ly]) => {
          const gg = ag(at(g, 0, 0));
          el('path', { d: `M222 ${ly}H${tx + 30}L${tx + 4} ${ty + 6}`, fill: 'none', stroke: '#fff', 'stroke-width': 4, 'stroke-linejoin': 'round' }, gg);
          el('path', { d: `M222 ${ly}H${tx + 30}L${tx + 4} ${ty + 6}`, fill: 'none', stroke: C.ink, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, gg);
          el('circle', { cx: tx + 4, cy: ty + 6, r: 3.5, fill: C.ink, stroke: '#fff', 'stroke-width': 1.5 }, gg);
          el('rect', { x: 224, y: ly - 12, width: name.length * 9 + 14, height: 24, rx: 12, fill: '#fff', opacity: 0.9 }, gg);
          txt(gg, 231, ly, name, { size: 15, weight: 800, anchor: 'start' });
          hide(gg); R.parts[name] = gg;
        });
        const trace = (d) => { const G2 = at(g, 4, 6), w = el('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, G2), m = el('path', { d, fill: 'none', stroke: C.c1, 'stroke-width': 5.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, G2); hide(w, m); return { G: G2, p: [w, m] }; };
        R.trK = trace('M98 79H124V128'); R.trN = trace('M54 88V117H106');
        R.glow = ag(at(g, 0, 0)); el('circle', { cx: 119, cy: 83, r: 12, fill: 'none', stroke: C.c1, 'stroke-width': 3 }, R.glow);
        R.glowN = ag(at(g, 0, 0)); el('circle', { cx: 57, cy: 95, r: 11, fill: 'none', stroke: C.c1, 'stroke-width': 3 }, R.glowN);
        hide(R.glow, R.glowN);
        R.tK = tile(g, 230, 22, 72, { ch: 'ㄱ' }); R.sK = txt(g, 266, 110, '가', { cls: 'kr', size: 17, fill: C.ink2, weight: 700 });
        R.tN = tile(g, 230, 128, 72, { ch: 'ㄴ' }); R.sN = txt(g, 266, 216, '나', { cls: 'kr', size: 17, fill: C.ink2, weight: 700 });
        hide(R.tK.g, R.sK, R.tN.g, R.sN); R.tK.gl.all.forEach((p) => hide(p)); R.tN.gl.all.forEach((p) => hide(p));
        return R;
      },
      front(g) {
        const R = { p: [] };
        bgD(g, 'cool');
        ['ㅁ', 'ㅅ', 'ㅇ'].forEach((ch, i) => {
          const P = at(g, 8 + i * 104, 12), card = ag(P), p = { card };
          el('rect', { x: 1.5, y: 3.5, width: 96, height: 216, rx: 18, fill: '#1E3248', opacity: 0.07 }, card);
          el('rect', { x: 0, y: 0, width: 96, height: 216, rx: 18, fill: '#fff', stroke: '#E4E9EE', 'stroke-width': 1.4 }, card);
          el('rect', { x: 8, y: 10, width: 80, height: 102, rx: 14, fill: G(card, [[0, ['#FFF1E6', '#F2F7FF', '#FFF1F3'][i]], [1, ['#FFE4D2', '#E3EEFC', '#FCE0E6'][i]]]) }, card);
          if (i === 0) {
            el('ellipse', { cx: 48, cy: 64, rx: 36, ry: 40, fill: G(card, [[0, '#FFE3CE'], [1, '#F1C19C']], { r: 1, cx: '45%', cy: '35%' }) }, card);
            el('path', { d: 'M18 64Q33 46 48 54Q63 46 78 64Q63 90 48 90Q33 90 18 64Z', fill: G(card, [[0, '#EC8A9C'], [1, '#CF5E77']]) }, card);
            el('rect', { x: 30, y: 53, width: 36, height: 23, rx: 7, fill: G(card, [[0, '#9A3550'], [1, '#6E2236']]) }, card);
            el('rect', { x: 32, y: 53, width: 32, height: 6, rx: 2, fill: '#fff' }, card);
            el('path', { d: 'M33 76Q48 64 63 76Z', fill: '#F6A1B2' }, card);
            el('path', { d: 'M28 58Q38 52 46 56', fill: 'none', stroke: '#fff', 'stroke-width': 1.6, opacity: 0.5, 'stroke-linecap': 'round' }, card);
            p.tr = el('path', { d: 'M27 50H69V79H27Z', fill: 'none', stroke: C.hl, 'stroke-width': 4.5, 'stroke-linejoin': 'round' }, card);
          } else if (i === 1) {
            el('path', { d: 'M14 90Q48 80 82 90V106Q48 112 14 106Z', fill: G(card, [[0, '#F6AEBB'], [1, '#E58598']]) }, card);       // 잇몸
            el('path', { d: 'M48 22Q52 23 54 29L71 92Q48 102 25 92L42 29Q44 23 48 22Z', fill: G(card, [[0, '#FFFFFF'], [1, '#E9EEF3']], { x2: 1, y2: 0.4 }) }, card);
            el('path', { d: 'M48 22Q52 23 54 29L71 92Q48 102 25 92L42 29Q44 23 48 22Z', fill: 'none', stroke: '#CDD5DE', 'stroke-width': 2 }, card);
            el('path', { d: 'M44 38Q40 58 37 80', fill: 'none', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round' }, card);
            el('path', { d: 'M56 44Q59 64 62 82', fill: 'none', stroke: '#DCE3EA', 'stroke-width': 3, 'stroke-linecap': 'round' }, card);
            p.tr = el('path', { d: 'M27 90L48 25L69 90', fill: 'none', stroke: C.hl, 'stroke-width': 4.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, card);
          } else {
            el('rect', { x: 20, y: 16, width: 56, height: 96, rx: 22, fill: G(card, [[0, '#FFE3CE'], [1, '#F1C19C']], { x2: 1, y2: 0 }) }, card);
            el('circle', { cx: 48, cy: 64, r: 22, fill: '#EE8FA2' }, card);
            el('circle', { cx: 48, cy: 64, r: 18, fill: G(card, [[0, '#4A1424'], [1, '#8C3047']], { r: 1, cx: '50%', cy: '45%' }) }, card);
            el('path', { d: 'M38 56Q44 50 52 51', fill: 'none', stroke: '#fff', 'stroke-width': 1.6, opacity: 0.35, 'stroke-linecap': 'round' }, card);
            p.tr = el('path', { d: circ(48, 64, 25), fill: 'none', stroke: C.hl, 'stroke-width': 4.5 }, card);
          }
          hide(p.tr);
          p.t = tile(card, 16, 122, 64, { ch }); p.t.gl.all.forEach((q) => hide(q)); hide(p.t.g);
          p.lb = txt(card, 48, 202, ['mouth', 'tooth', 'throat'][i], { size: 13, fill: C.ink2, weight: 700 }); hide(p.lb);
          hide(card); R.p.push(p);
        });
        return R;
      },
      five(g) {
        const R = {};
        bgD(g);
        R.t = ['ㄱ', 'ㄴ', 'ㅁ', 'ㅅ', 'ㅇ'].map((ch, i) => { const t = tile(g, 15 + i * 60, 34, 50, { ch, color: C.c1 }); hide(t.g); return t; });
        R.lbl = txt(g, 160, 104, 'basic consonants', { size: 13, fill: C.c1, weight: 800 }); hide(R.lbl);
        R.r = tile(g, 128, 136, 64, { ch: 'ㄹ', color: C.c2 }); hide(R.r.g);
        R.badge = pill(g, 160, 222, 'its own shape', { fill: C.c2 }); hide(R.badge);
        return R;
      },
      strokes(g) {
        const R = { rows: [] };
        bgD(g);
        const ROWS = [['ㄱ', 'ㅋ'], ['ㄴ', 'ㄷ', 'ㅌ'], ['ㅁ', 'ㅂ', 'ㅍ'], ['ㅅ', 'ㅈ', 'ㅊ'], ['ㅇ', 'ㅎ']];
        const SOUND = { 'ㄱ': '가', 'ㅋ': '카', 'ㄴ': '나', 'ㄷ': '다', 'ㅌ': '타', 'ㅁ': '마', 'ㅂ': '바', 'ㅍ': '파', 'ㅅ': '사', 'ㅈ': '자', 'ㅊ': '차', 'ㅇ': '', 'ㅎ': '하' };
        ROWS.forEach((row, r) => {
          const y = 8 + r * 46, items = row.map((ch, c) => {
            const X = 26 + c * 102, t = tile(g, X, y, 40, { ch, hl: C.hl, pad: 0.16 }); hide(t.g);
            if (c) { t.gl.add.forEach((p) => hide(p)); t.ar = arrow(g, X - 32, y + 20, X - 9, y + 20); hide(t.ar); }
            t.snd = SOUND[ch];
            if (t.snd) { t.sl = txt(g, X + 55, y + 20, t.snd, { cls: 'kr', size: 14, fill: C.mute, weight: 700 }); hide(t.sl); }
            return t;
          });
          R.rows.push(items);
        });
        return R;
      },
      double(g) {
        const R = { cols: [] };
        bgD(g);
        [['ㄱ', 'ㄲ', '까'], ['ㄷ', 'ㄸ', '따'], ['ㅂ', 'ㅃ', '빠'], ['ㅅ', 'ㅆ', '싸'], ['ㅈ', 'ㅉ', '짜']].forEach(([a, b, s], i) => {
          const x = 16 + i * 60, top = tile(g, x, 30, 48, { ch: a }), bot = tile(g, x, 124, 48, { ch: b, hl: C.hl });
          const ar = arrow(g, x + 24, 86, x + 24, 114);
          bot.gl.add.forEach((p) => hide(p)); const sl = txt(g, x + 24, 194, s, { cls: 'kr', size: 16, fill: C.ink2, weight: 700 });
          hide(top.g, bot.g, ar, sl); R.cols.push({ top, bot, ar, sl, s });
        });
        return R;
      },

      /* chapter 3 */
      tci(g) {
        const R = { p: [] };
        bgD(g, 'cool');
        ['heaven', 'earth', 'person'].forEach((name, i) => {
          const P = at(g, 8 + i * 104, 12), card = ag(P), p = { card };
          el('rect', { x: 1.5, y: 3.5, width: 96, height: 216, rx: 18, fill: '#1E3248', opacity: 0.07 }, card);
          el('rect', { x: 0, y: 0, width: 96, height: 216, rx: 18, fill: '#fff', stroke: '#E4E9EE', 'stroke-width': 1.4 }, card);
          const pic = ag(at(card, 0, 0)); p.pic = pic;
          const cid = 'ipc' + (++clipN), cp = el('clipPath', { id: cid }, pic); el('rect', { x: 10, y: 12, width: 76, height: 88, rx: 14 }, cp);
          const box = el('g', { 'clip-path': `url(#${cid})` }, pic);
          if (i === 0) {
            el('rect', { x: 10, y: 12, width: 76, height: 88, fill: G(box, [[0, '#9CCBFF'], [1, '#E4F1FF']]) }, box);
            el('path', { d: 'M8 88Q18 80 28 86Q36 78 46 86Q56 80 64 88V100H8Z', fill: '#fff', opacity: 0.85 }, box);
            el('path', { d: 'M54 34q4-6 10-3q5-4 9 1q5 0 5 5H54Z', fill: '#fff', opacity: 0.9 }, box);
            p.ob = ag(at(pic, 0, 0));
            el('circle', { cx: 48, cy: 54, r: 28, fill: G(p.ob, [[0, '#FFE58F', 0.6], [1, '#FFE58F', 0]], { r: 1, cx: '50%', cy: '50%', rr: '50%' }) }, p.ob);
            el('circle', { cx: 48, cy: 54, r: 17, fill: G(p.ob, [[0, '#FFE89A'], [1, '#F2A93B']], { r: 1, cx: '40%', cy: '35%' }) }, p.ob);
            for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; el('path', { d: `M${48 + 23 * Math.cos(a)} ${54 + 23 * Math.sin(a)}L${48 + 29 * Math.cos(a)} ${54 + 29 * Math.sin(a)}`, stroke: '#F2B23E', 'stroke-width': 3, 'stroke-linecap': 'round' }, p.ob); }
            p.ghost = el('circle', { cx: 48, cy: 54, r: 17, fill: C.ink, class: 'ag' }, card);
            p.to = 'translate(0px,110px) scale(.3)';
          } else if (i === 1) {
            el('rect', { x: 10, y: 12, width: 76, height: 88, fill: G(box, [[0, '#BFE2FF'], [1, '#EEF8FF']]) }, box);
            el('path', { d: 'M10 70Q30 52 48 62Q66 50 86 66V70H10Z', fill: '#B7DDA4' }, box);
            el('path', { d: 'M10 70H86V100H10Z', fill: G(box, [[0, '#93CF7E'], [1, '#6DB35A']]) }, box);
            [[22, 82], [40, 90], [64, 84], [76, 92]].forEach(([x, y]) => { el('circle', { cx: x, cy: y, r: 2.4, fill: '#FFF3B0' }, box); el('circle', { cx: x, cy: y, r: 1, fill: '#F2A93B' }, box); });
            p.ob = el('path', { d: 'M14 70H82', stroke: '#4E9A3E', 'stroke-width': 4, 'stroke-linecap': 'round' }, pic);
            p.ghost = el('path', { d: 'M14 70H82', stroke: C.ink, 'stroke-width': 6, 'stroke-linecap': 'round', class: 'ag' }, card);
            p.to = 'translate(0px,94px) scale(.46,1)';
          } else {
            el('rect', { x: 10, y: 12, width: 76, height: 88, fill: G(box, [[0, '#FFE9D2'], [1, '#FFF6EC']]) }, box);
            el('path', { d: 'M10 92H86V100H10Z', fill: '#E9CFA6' }, box);
            p.ob = ag(at(pic, 0, 0));
            el('ellipse', { cx: 48, cy: 97, rx: 16, ry: 3, fill: '#3A2A1A', opacity: 0.16 }, p.ob);
            el('path', { d: 'M38 94L41 76H55L58 94Z', fill: G(p.ob, [[0, '#9BCBF0'], [1, '#5E97D2']]) }, p.ob);
            el('path', { d: 'M34 72Q36 56 48 54Q60 56 62 72L58 78H38Z', fill: G(p.ob, [[0, '#FFB4A0'], [1, '#F08A6E']]) }, p.ob);
            el('path', { d: 'M43 55L48 63L53 55', fill: 'none', stroke: '#fff', 'stroke-width': 2.4, 'stroke-linejoin': 'round' }, p.ob);
            el('circle', { cx: 35, cy: 73, r: 3, fill: C.skin }, p.ob); el('circle', { cx: 61, cy: 73, r: 3, fill: C.skin }, p.ob);
            face(p.ob, 48, 40, 11);
            el('path', { d: 'M37 39Q37 27 48 27Q59 27 59 39Q55 33 48 33Q41 33 37 39Z', fill: '#2F2725' }, p.ob);
            el('circle', { cx: 48, cy: 25, r: 4, fill: '#2F2725' }, p.ob);
            p.ghost = el('path', { d: 'M48 30V96', stroke: C.ink, 'stroke-width': 6, 'stroke-linecap': 'round', class: 'ag' }, card);
            p.to = 'translate(0px,101px) scale(1,.51)';
          }
          hide(p.ghost);
          p.lb = txt(card, 48, 114, name, { size: 13.5, fill: C.ink2, weight: 800 });
          p.t = tile(card, 16, 132, 64, { ch: ['ㆍ', 'ㅡ', 'ㅣ'][i] }); hide(p.t.g);
          if (i) { p.sl = txt(card, 48, 208, ['', '으', '이'][i], { cls: 'kr', size: 15, fill: C.mute, weight: 700 }); hide(p.sl); }
          hide(card); R.p.push(p);
        });
        return R;
      },
      mix(g) {
        const R = { t: [] };
        bgD(g);
        const DOT = { 'ㅏ': [28.5, 20], 'ㅓ': [11.5, 20], 'ㅗ': [20, 15.5], 'ㅜ': [20, 25.5] };
        ['ㅏ', 'ㅓ', 'ㅗ', 'ㅜ'].forEach((ch, i) => {
          const x = 44 + (i % 2) * 136, y = 14 + Math.floor(i / 2) * 116, s = 96, t = tile(g, x, y, s, { ch, pad: 0.14 });
          const k = (s * 0.72) / 40, ox = x + s * 0.14, oy = y + s * 0.14;
          t.short = t.gl.base[1]; hide(t.short);
          t.dot = el('circle', { cx: ox + DOT[ch][0] * k, cy: oy + DOT[ch][1] * k, r: 4.8 * k, fill: C.hl }, g); hide(t.dot);
          t.fly = `translate(${(160 - (ox + DOT[ch][0] * k)).toFixed(1)}px,${(122 - (oy + DOT[ch][1] * k)).toFixed(1)}px)`;
          t.snd = txt(g, x + s - 14, y + s - 14, ['아', '어', '오', '우'][i], { cls: 'kr', size: 13, fill: C.mute, weight: 700 }); hide(t.snd);
          hide(t.g); R.t.push(t);
        });
        R.src = el('circle', { cx: 160, cy: 122, r: 8.5, fill: C.hl }, g); hide(R.src);
        return R;
      },
      ydot(g) {
        const R = { t: [] };
        bgD(g);
        [['ㅏ', 'ㅑ', '야'], ['ㅓ', 'ㅕ', '여'], ['ㅗ', 'ㅛ', '요'], ['ㅜ', 'ㅠ', '유']].forEach(([a, b, s], i) => {
          const x = 14 + i * 76, t = tile(g, x, 64, 64, { ch: a, pad: 0.16 });
          t.next = glyph(t.g, b, { x: 64 * 0.16, y: 64 * 0.16, s: 64 * 0.68, hl: C.hl }); hide(t.next.g); t.next.add.forEach((p) => hide(p));
          t.sl = txt(g, x + 32, 156, s, { cls: 'kr', size: 17, fill: C.ink2, weight: 700 }); hide(t.sl, t.g);
          R.t.push(t);
        });
        return R;
      },
      yy(g) {
        const R = {};
        bgD(g, 'cool');
        const side = (x, bg, label, chs, icon) => {
          const P = at(g, x, 14), card = ag(P);
          el('rect', { x: 1.5, y: 3.5, width: 140, height: 212, rx: 20, fill: '#1E3248', opacity: 0.07 }, card);
          el('rect', { x: 0, y: 0, width: 140, height: 212, rx: 20, fill: G(card, [[0, bg[0]], [1, bg[1]]]) }, card);
          icon(card);
          txt(card, 70, 96, label, { size: 16, weight: 800, fill: bg[2] });
          chs.forEach((ch, i) => { const t = tile(card, 14 + i * 62, 120, 50, { ch, pad: 0.16 }); t.gl.base[1].setAttribute('stroke', C.hl); });
          hide(card); return card;
        };
        R.b = side(14, ['#FFF6DC', '#FFE6A8', '#8A5A00'], 'bright', ['ㅏ', 'ㅗ'], (c) => {
          el('circle', { cx: 70, cy: 50, r: 34, fill: G(c, [[0, '#FFF3B8', 0.9], [1, '#FFF3B8', 0]], { r: 1, cx: '50%', cy: '50%', rr: '50%' }) }, c);
          for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; el('path', { d: `M${70 + 22 * Math.cos(a)} ${50 + 22 * Math.sin(a)}L${70 + (k % 2 ? 27 : 31) * Math.cos(a)} ${50 + (k % 2 ? 27 : 31) * Math.sin(a)}`, stroke: '#F2B23E', 'stroke-width': 3, 'stroke-linecap': 'round' }, c); }
          el('circle', { cx: 70, cy: 50, r: 17, fill: G(c, [[0, '#FFE89A'], [1, '#F2A93B']], { r: 1, cx: '40%', cy: '35%' }) }, c);
          el('path', { d: 'M64 49q2-2 4 0M72 49q2-2 4 0', fill: 'none', stroke: '#8A5A00', 'stroke-width': 1.8, 'stroke-linecap': 'round' }, c);
          el('path', { d: 'M65 55q5 4 10 0', fill: 'none', stroke: '#8A5A00', 'stroke-width': 1.8, 'stroke-linecap': 'round' }, c);
        });
        R.d = side(166, ['#EEF0FC', '#D7DCF6', '#3F4A9E'], 'dark', ['ㅓ', 'ㅜ'], (c) => {
          el('path', { d: 'M76 28A23 23 0 1 0 92 64A18 18 0 1 1 76 28Z', fill: G(c, [[0, '#9AA4F0'], [1, '#5E68C2']]) }, c);
          [[40, 30, 3.4], [104, 40, 2.6], [96, 72, 2], [44, 70, 2.4]].forEach(([x, y, r]) => el('path', { d: `M${x} ${y - r * 2}Q${x} ${y} ${x + r * 2} ${y}Q${x} ${y} ${x} ${y + r * 2}Q${x} ${y} ${x - r * 2} ${y}Q${x} ${y} ${x} ${y - r * 2}Z`, fill: '#FFE08A' }, c));
        });
        return R;
      },

      /* chapter 4 */
      line(g) {
        const R = {};
        bgD(g);
        R.en = txt(g, 20, 22, 'English', { size: 12.5, fill: C.mute, weight: 800, anchor: 'start' });
        R.ko = txt(g, 20, 124, 'Korean', { size: 12.5, fill: C.mute, weight: 800, anchor: 'start' });
        hide(R.en, R.ko);
        R.lat = ['B', 'A', 'N'].map((ch, i) => { const t = tile(g, 20 + i * 44, 38, 38, { text: ch, cls: 'en', color: ROLE[i][0], fill: ROLE[i][1], stroke: 'none', size: 20, dy: 1 }); hide(t.g); return t; });
        R.ar1 = arrow(g, 160, 57, 192, 57); hide(R.ar1);
        R.ban = txt(g, 250, 57, 'BAN', { size: 30, weight: 800 }); hide(R.ban);
        const bx = 206, by = 130, s = 90;
        R.kor = ['ㅂ', 'ㅏ', 'ㄴ'].map((ch, i) => {
          const t = tile(g, 20 + i * 44, 150, 38, { text: ch, color: ROLE[i][0], fill: ROLE[i][1], stroke: 'none', size: 22, dy: 1 });
          const c = LAY.side3[i], tx = bx + (c[0] + c[2] / 2) * s - (20 + i * 44 + 19), ty = by + (c[1] + c[3] / 2) * s - (150 + 19);
          t.move = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${(c[2] * s / 38).toFixed(2)},${(c[3] * s / 38).toFixed(2)})`;
          hide(t.g); return t;
        });
        R.ar2 = arrow(g, 160, 169, 192, 169); hide(R.ar2);
        R.box = el('rect', { x: bx, y: by, width: s, height: s, rx: 14, fill: '#fff', stroke: '#CBD2D9', 'stroke-width': 1.6 }, g); hide(R.box);
        R.kor.forEach((t) => g.appendChild(t.P));      // 조각(자리 잡은 바깥 묶음째)을 상자 앞으로 (합쳐지는 모습이 보이게)
        R.res = txt(g, bx + s / 2, by + s / 2 + 2, '반', { cls: 'kr', size: 66, weight: 700 }); hide(R.res);
        return R;
      },
      anat(g) {
        const R = {};
        bgD(g);
        R.box = ag(at(g, 100, 22));
        el('rect', { x: 0, y: 0, width: 120, height: 120, rx: 18, fill: '#fff', stroke: '#CBD2D9', 'stroke-width': 1.6 }, R.box);
        R.c = ag(at(R.box, 0, 0)); el('rect', { x: 6, y: 6, width: 52, height: 108, rx: 11, fill: C.c1s, stroke: C.c1, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, R.c); txt(R.c, 32, 60, 'C', { size: 30, fill: C.c1, weight: 800 });
        R.v = ag(at(R.box, 0, 0)); el('rect', { x: 62, y: 6, width: 52, height: 108, rx: 11, fill: C.c2s, stroke: C.c2, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, R.v); txt(R.v, 88, 60, 'V', { size: 30, fill: C.c2, weight: 800 });
        hide(R.box, R.c, R.v);
        R.pc = pill(g, 92, 182, 'C = consonant', { fill: C.c1, w: 132 }); R.pv = pill(g, 230, 182, 'V = vowel', { fill: C.c2, w: 112 });
        R.syl = txt(g, 160, 220, '1 block = 1 syllable', { size: 13.5, fill: C.ink2, weight: 800 });
        hide(R.pc, R.pv, R.syl);
        return R;
      },
      cv(g) {
        bgD(g);
        return { a: blockDemo(g, 82, { parts: ['ㄱ', 'ㅏ'], lay: 'side', res: '가', s: 92, y: 76 }), b: blockDemo(g, 238, { parts: ['ㄱ', 'ㅗ'], lay: 'stack', res: '고', s: 92, y: 76 }) };
      },
      silent(g) {
        bgD(g);
        return { a: blockDemo(g, 82, { parts: ['ㅇ', 'ㅏ'], lay: 'side', res: '아', s: 92, y: 76, silent: true }), b: blockDemo(g, 238, { parts: ['ㅇ', 'ㅗ'], lay: 'stack', res: '오', s: 92, y: 76, silent: true }) };
      },
      cvc(g) {
        bgD(g);
        const R = { a: blockDemo(g, 82, { parts: ['ㅅ', 'ㅏ', 'ㄴ'], lay: 'side3', res: '산', s: 92, y: 68, gloss: 'mountain', anat: true }), b: blockDemo(g, 238, { parts: ['ㄱ', 'ㅗ', 'ㅁ'], lay: 'stack3', res: '곰', s: 92, y: 68, gloss: 'bear', anat: true }) };
        R.tag = pill(g, 160, 34, 'last consonant = batchim', { fill: C.c3, w: 190 }); hide(R.tag);
        return R;
      },
      hg(g) {
        bgD(g, 'mint');
        const R = { a: blockDemo(g, 98, { parts: ['ㅎ', 'ㅏ', 'ㄴ'], lay: 'side3', res: '한', s: 92, y: 72 }), b: blockDemo(g, 222, { parts: ['ㄱ', 'ㅡ', 'ㄹ'], lay: 'stack3', res: '글', s: 92, y: 72 }) };
        R.ul = el('path', { d: 'M56 186H264', stroke: C.c3, 'stroke-width': 5, 'stroke-linecap': 'round' }, g); hide(R.ul);
        R.sp = sparkles(g, [[30, 40, 9], [292, 46, 8], [26, 200, 7], [296, 196, 10], [160, 26, 6]]);
        return R;
      },
    };

    window.__introDraw = (name, svg) => { const g = el('g', null, svg); return SC[name](g); };      // 시험용: 장면 하나 그리기
    /* ═════════ Chapters ═════════ */
    const s = (sc, cap, v, run) => ({ sc, cap, v: v == null ? [cap] : (Array.isArray(v) ? v : [v]), run });
    const CH = [
      { id: 'story', title: 'The Story of Hangul', desc: 'Who made it, when, and why.', next: 'Consonant Shapes', steps: [
        s('past', 'Long ago, people spoke Korean, but they had no letters to write it.', null, async (c, R) => {
          c.a(R.person, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { d: 600 });
          await c.a(R.scroll, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { d: 700, delay: 250 });
          await c.pop(R.bub, { d: 420 }); await c.show(R.q, { d: 400 });
        }),
        s('past', 'They wrote with Chinese characters, called Hanja.', null, async (c, R) => {
          c.hide(R.q, { d: 250 });
          R.hz.forEach((t, i) => c.pop(t, { delay: 200 + i * 120, d: 420 }));
          await c.wait(200 + 9 * 120 + 420);
        }),
        s('past', 'There were thousands of characters, so most people could not read or write.', null, async (c, R) => {
          R.rain.forEach((t, i) => c.a(t, [{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 0.5, transform: 'none' }], { d: 500, delay: i * 45 }));
          c.morph(R.mouth, 'M42 80Q50 73 58 80', 600);
          c.hide(R.waves, { d: 250 }); c.show(R.q2, { d: 300, delay: 250 });
          await c.pop(R.tag, { delay: 900 });
        }),
        s('king', 'King Sejong the Great, the fourth king of Joseon, wanted to help his people.', 'King Sejong the Great, the fourth king of Jo-sun, wanted to help his people.', async (c, R) => {
          c.a(R.king, [{ opacity: 0, transform: 'translateX(-30px)' }, { opacity: 1, transform: 'none' }], { d: 700 });
          await c.a(R.name, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { d: 500, delay: 500 });
        }),
        s('king', 'In 1443, he created a new alphabet that anyone could learn.', 'In fourteen forty-three, he created a new alphabet that anyone could learn.', async (c, R) => {
          c.hide(R.name, { d: 300 });
          c.pop(R.year, { delay: 250 });
          R.jamo.forEach((j, i) => c.a(j.g, [{ opacity: 0, transform: `translate(${j.dx}px,${j.dy}px) scale(.3)` }, { opacity: 1, transform: 'none' }], { d: 650, delay: 700 + i * 90, e: 'cubic-bezier(.2,.9,.3,1.2)' }));
          await c.wait(700 + 11 * 90 + 650);
        }),
        s('book', 'In 1446, he shared it with the people in a book called Hunminjeongeum.', 'In fourteen forty-six, he shared it with the people in a book called Hoon-min-jung-um.', async (c, R) => {
          await c.a(R.book, [{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { d: 650 });
          await c.pop(R.badge);
        }),
        s('book', 'The name means “the correct sounds to teach the people.”', 'The name means: the correct sounds to teach the people.', async (c, R) => {
          c.hide(R.badge, { d: 250 });
          R.gloss.forEach((t, i) => c.a(t.g, [{ opacity: 0, transform: `translate(${t.dx}px,${t.dy}px) scale(.35)` }, { opacity: 1, transform: 'none' }], { d: 650, delay: 200 + i * 450, e: 'cubic-bezier(.2,.9,.3,1.1)' }));
          await c.wait(200 + 4 * 450 + 650);
        }),
        s('book', 'The book says a wise person can learn it in one morning, and anyone can learn it in ten days.', null, async (c, R) => {
          R.gloss.forEach((t) => c.hide(t.g, { d: 300 }));
          await c.show(R.morn, { d: 300, delay: 250 });
          await c.a(R.sun, [{ transform: 'translateY(40px)' }, { transform: 'none' }], { d: 1300, e: 'cubic-bezier(.2,.7,.3,1)' });
          await c.pop(R.cal, { delay: 1200 });
        }),
        s('letters', 'King Sejong made 28 letters.', 'King Sejong made twenty-eight letters.', async (c, R) => {
          R.tiles.forEach((t, i) => c.pop(t.g, { delay: i * 45, d: 380 }));
          await c.show(R.l28, { delay: 28 * 45 + 100 });
        }),
        s('letters', 'Four are no longer used. Today, Korean has 24 letters: 14 consonants and 10 vowels.', 'Four of them are no longer used. Today, Korean has twenty-four letters: fourteen consonants and ten vowels.', async (c, R) => {
          c.hide(R.l28, { d: 250 });
          await Promise.all(R.tiles.filter((t) => t.gone).map((t) => c.a(t.g, [{ opacity: 1, transform: 'none' }, { opacity: 0.15, transform: 'scale(.8)' }, { opacity: 0, transform: 'scale(.3)' }], { d: 900 })));
          R.tiles.filter((t) => !t.gone).forEach((t, i) => {
            c.a(t.g, [{ transform: 'none' }, { transform: t.to }], { d: 800, delay: 200 + i * 18, e: 'cubic-bezier(.5,0,.2,1)' });
            c.a(t.bg, [{ fill: '#fff' }, { fill: t.col[1] }], { d: 500, delay: 900 });
            t.gl.all.forEach((p) => c.a(p, [{ stroke: C.ink }, { stroke: t.col[0] }], { d: 500, delay: 900 }));
          });
          c.show(R.l14, { delay: 1300 }); await c.show(R.l10, { delay: 1500 });
        }),
        s('today', 'Today we call it 한글. South Korea celebrates Hangul Day every year on October 9.', ['Today, we call it Hangul.', 'South Korea celebrates Hangul Day every year on October ninth.'], async (c, R) => {
          await c.a(R.word, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1.06)', offset: 0.7 }, { opacity: 1, transform: 'none' }], { d: 700 });
          R.sp.forEach((p, i) => c.pop(p, { delay: i * 110 }));
          await c.pop(R.cal, { delay: 1400 });
        }),
      ] },
      { id: 'consonants', title: 'Consonant Shapes', desc: 'Letters drawn from the mouth and throat.', next: 'Vowel Shapes', steps: [
        s('mouth', 'Hangul is special: its consonants are pictures of the mouth making each sound.', null, async (c, R) => {
          await c.a(R.head, [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { d: 700 });
        }),
        s('mouth', 'Here is the inside of the mouth: lips, teeth, tongue, and throat.', 'Here is the inside of the mouth. The lips. The teeth. The tongue. And the throat.', async (c, R) => {
          for (const [k, d] of [['lips', 1500], ['teeth', 700], ['tongue', 700], ['throat', 700]]) await c.a(R.parts[k], [{ opacity: 0, transform: 'translateX(8px)' }, { opacity: 1, transform: 'none' }], { d: 400, delay: d });
        }),
        s('mouth', 'The back of the tongue rises and blocks the throat. That shape became {ㄱ}.', 'The back of the tongue rises and blocks the throat. That shape became this letter.', async (c, R) => {
          Object.values(R.parts).forEach((p) => c.hide(p, { d: 300 }));
          await c.morph(R.tongue, 'M46 113Q52 110 64 110Q92 106 104 92Q116 60 126 98L120 190L104 190Q100 148 82 132L52 124Z', 1100);
          await c.a(R.glow, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.2)' }, { opacity: 0, transform: 'scale(1.6)' }], { d: 900 });
          await Promise.all(R.trK.p.map((p) => c.draw(p, { d: 900 })));
          await c.pop(R.tK.g, { d: 420 });
          for (const p of R.tK.gl.all) await c.draw(p, { d: 500 });
          await c.show(R.sK, { d: 300 });
          await c.ko('가');
        }),
        s('mouth', 'The tip of the tongue touches the ridge behind the top teeth. That shape became {ㄴ}.', 'The tip of the tongue touches the ridge behind the top teeth. That shape became this letter.', async (c, R) => {
          c.hide(R.trK.G, { d: 300 });
          await c.morph(R.tongue, 'M50 94Q50 88 58 92Q88 104 112 110Q124 118 122 142L120 190L104 190Q100 148 82 132L52 124Z', 1100);
          await c.a(R.glowN, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.2)' }, { opacity: 0, transform: 'scale(1.6)' }], { d: 900 });
          await Promise.all(R.trN.p.map((p) => c.draw(p, { d: 900 })));
          await c.pop(R.tN.g, { d: 420 });
          for (const p of R.tN.gl.all) await c.draw(p, { d: 600 });
          await c.show(R.sN, { d: 300 });
          await c.ko('나');
        }),
        ...[['ㅁ', 'This square is the shape of the mouth.', '마'], ['ㅅ', 'This one is the shape of a tooth.', '사'], ['ㅇ', 'And this circle is the round shape of the throat.', '']].map(([ch, v, snd], i) => s('front',
          ['{ㅁ} is the shape of the mouth.', '{ㅅ} is the shape of a tooth.', '{ㅇ} is the round shape of the throat.'][i], v, async (c, R) => {
            const p = R.p[i];
            await c.a(p.card, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { d: 550 });
            await c.draw(p.tr, { d: 1000, delay: 300 });
            await c.pop(p.t.g, { d: 420 });
            for (const q of p.t.gl.all) await c.draw(q, { d: 700 });
            await c.show(p.lb, { d: 300 });
            if (snd) await c.ko(snd);
          })),
        s('five', 'These five shapes are the basic consonants.', null, async (c, R) => {
          R.t.forEach((t, i) => c.pop(t.g, { delay: i * 180 }));
          await c.show(R.lbl, { delay: 5 * 180 + 300 });
        }),
        s('five', '{ㄹ} is special. It has a shape of its own.', 'One more letter is special. It has a shape of its own.', async (c, R) => {
          await c.pop(R.r.g, { d: 500 }); await c.pop(R.badge, { delay: 200 });
          await c.ko('라');
        }),
        s('strokes', 'Add a stroke, and the sound becomes stronger.', null, async (c, R) => {
          R.rows.forEach((row, r) => { c.pop(row[0].g, { delay: r * 150 }); if (row[0].sl) c.show(row[0].sl, { delay: r * 150 + 200 }); });
          await c.wait(5 * 150 + 500);
        }),
        ...['{ㄱ} → {ㅋ}', '{ㄴ} → {ㄷ} → {ㅌ}', '{ㅁ} → {ㅂ} → {ㅍ}', '{ㅅ} → {ㅈ} → {ㅊ}', '{ㅇ} → {ㅎ}'].map((cap, r) => s('strokes', 'One more stroke: ' + cap, [], async (c, R) => {
          const row = R.rows[r];
          if (row[0].snd) { await c.a(row[0].g, [{ transform: 'none' }, { transform: 'scale(1.12)' }, { transform: 'none' }], { d: 420 }); await c.ko(row[0].snd); }
          for (const t of row.slice(1)) {
            await c.draw(t.ar, { d: 300 });
            await c.pop(t.g, { d: 380 });
            for (const p of t.gl.add) await c.draw(p, { d: 450 });
            if (t.sl) c.show(t.sl, { d: 250 });
            await c.ko(t.snd);
          }
        })),
        s('double', 'Write a letter twice for a tight, tense sound: {ㄲ} {ㄸ} {ㅃ} {ㅆ} {ㅉ}', 'Write a letter twice for a tight, tense sound.', async (c, R) => {
          R.cols.forEach((k, i) => c.pop(k.top.g, { delay: i * 120 }));
          await c.wait(5 * 120 + 300);
          R.cols.forEach((k, i) => { c.draw(k.ar, { d: 300, delay: i * 120 }); c.pop(k.bot.g, { delay: 250 + i * 120 }); k.bot.gl.add.forEach((p) => c.draw(p, { d: 500, delay: 600 + i * 120 })); });
          await c.wait(600 + 5 * 120 + 500);
          for (const k of R.cols) { c.show(k.sl, { d: 200 }); c.a(k.bot.g, [{ transform: 'none' }, { transform: 'scale(1.12)' }, { transform: 'none' }], { d: 420 }); await c.ko(k.s); }
        }),
      ] },
      { id: 'vowels', title: 'Vowel Shapes', desc: 'Heaven, earth, and a person.', next: 'Building Syllables', steps: [
        s('tci', 'Every vowel is made from three simple shapes.', null, async (c, R) => {
          R.p.forEach((p, i) => c.a(p.card, [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { d: 550, delay: i * 180 }));
          await c.wait(3 * 180 + 550);
        }),
        ...[['A round dot for heaven, the sky.', null, ''], ['A flat line {ㅡ} for the earth.', 'A flat line for the earth.', '으'], ['A standing line {ㅣ} for a person.', 'A standing line for a person.', '이']].map(([cap, v, snd], i) => s('tci', cap, v, async (c, R) => {
          const p = R.p[i];
          await c.a(p.pic, [{ transform: 'none' }, { transform: 'scale(1.06)' }, { transform: 'none' }], { d: 600 });
          await c.a(p.ghost, [{ opacity: 0, transform: 'none' }, { opacity: 1, transform: 'none', offset: 0.2 }, { opacity: 1, transform: p.to }], { d: 1100, e: 'cubic-bezier(.5,0,.2,1)' });
          c.pop(p.t.g, { d: 380 }); await c.hide(p.ghost, { d: 380 });
          if (p.sl) { c.show(p.sl, { d: 250 }); await c.ko(snd); }
        })),
        s('mix', 'Put the dot next to a line: {ㅏ} {ㅓ} {ㅗ} {ㅜ}', 'Put the dot next to a line to make new vowels.', async (c, R) => {      // 228단계: 점 찍기 네 장을 한 장으로
          R.t.forEach((t, i) => c.pop(t.g, { delay: i * 150 }));
          await c.pop(R.src, { delay: 4 * 150 + 200 });
          for (const [i, snd] of ['아', '어', '오', '우'].entries()) {
            const t = R.t[i];
            await c.a(t.dot, [{ opacity: 1, transform: t.fly }, { opacity: 1, transform: 'none' }], { d: 700, e: 'cubic-bezier(.5,0,.2,1)' });
            await c.draw(t.short, { d: 420 });
            c.a(t.dot, [{ opacity: 1 }, { opacity: 0 }], { d: 300 });
            await c.show(t.snd, { d: 250 });
            await c.ko(snd);
          }
        }),
        s('ydot', 'Today the dot is a short stroke. Add a second one for a “y” sound: {ㅑ} {ㅕ} {ㅛ} {ㅠ}', 'Today, the dot is written as a short stroke. Add a second stroke for a y sound.', async (c, R) => {
          R.t.forEach((t, i) => c.pop(t.g, { delay: i * 140 }));
          await c.wait(4 * 140 + 600);
          for (const t of R.t) {
            c.hide(t.gl.g, { d: 200 }); await c.show(t.next.g, { d: 200 });
            for (const p of t.next.add) await c.draw(p, { d: 420 });
            c.show(t.sl, { d: 250 });
            await c.ko(t.sl.textContent);
          }
        }),
        s('yy', 'Dot outside or on top: “bright” vowels like {ㅏ} {ㅗ}. Dot inside or below: “dark” vowels like {ㅓ} {ㅜ}.', 'When the dot is outside or on top, it is a bright vowel. When the dot is inside or below, it is a dark vowel.', async (c, R) => {
          await c.a(R.b, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { d: 600 });
          await c.a(R.d, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { d: 600, delay: 2600 });
        }),
      ] },
      { id: 'blocks', title: 'Building Syllables', desc: 'Put letters together: CV and CVC.', next: null, steps: [
        s('line', 'English letters go in a line. Korean letters are packed into square blocks.', null, async (c, R) => {
          c.show(R.en, { d: 300 });
          R.lat.forEach((t, i) => c.pop(t.g, { delay: 150 + i * 130 }));
          await c.draw(R.ar1, { d: 350, delay: 700 }); await c.show(R.ban, { d: 350 });
          c.show(R.ko, { d: 300, delay: 500 });
          R.kor.forEach((t, i) => c.pop(t.g, { delay: 700 + i * 130 }));
          await c.draw(R.ar2, { d: 350, delay: 1300 }); await c.show(R.box, { d: 300 });
          await Promise.all(R.kor.map((t, i) => c.a(t.g, [{ transform: 'none' }, { transform: t.move }], { d: 750, delay: i * 220, e: 'cubic-bezier(.5,0,.2,1)' })));
          await c.wait(450);
          R.kor.forEach((t) => c.hide(t.g, { d: 450 }));
          await c.a(R.res, [{ opacity: 0, transform: 'scale(.85)' }, { opacity: 1, transform: 'none' }], { d: 450 });
          await c.ko('반');
        }),
        s('anat', 'Each block is one syllable: a consonant (C) plus a vowel (V).', 'Each block is one syllable. It starts with a consonant, and it has a vowel.', async (c, R) => {
          await c.pop(R.box, { d: 450 });
          await c.show(R.c, { d: 350, delay: 300 }); c.pop(R.pc);
          await c.show(R.v, { d: 350, delay: 1200 }); c.pop(R.pv);
          await c.show(R.syl, { delay: 500 });
        }),
        s('cv', 'Tall vowel → right: {가} · Flat vowel → below: {고}', ['A tall vowel goes on the right.', 'A flat vowel goes below.'], async (c, R) => { await R.a.build(c); await R.b.build(c); }),      // 228단계: 두 장을 한 장으로
        s('silent', 'No consonant sound? Start with {ㅇ}. It is silent here: {아} {오}', 'No consonant sound? Start with this circle. It is silent at the start of a block.', async (c, R) => { await R.a.build(c); await R.b.build(c); }),
        s('cvc', 'A block can also end with a consonant at the bottom. This is called batchim.', 'A block can also end with a consonant at the bottom. This is called baht-chim.', async (c, R) => {
          R.a.showFrame(c); await R.b.showFrame(c, { delay: 250 });
          await c.pop(R.tag, { delay: 400 });
          for (const cell of [R.a.cells[4], R.a.cells[5], R.b.cells[4], R.b.cells[5]]) c.a(cell, [{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }], { d: 900 });
          await c.wait(900);
        }),
        s('cvc', '{ㅅ} + {ㅏ} + {ㄴ} = {산} mountain', 'This word means mountain.', async (c, R) => { c.hide(R.tag, { d: 250 }); await R.a.build(c); }),
        s('cvc', '{ㄱ} + {ㅗ} + {ㅁ} = {곰} bear', 'This word means bear.', async (c, R) => { await R.b.build(c); }),
        s('hg', 'Now read the name of the alphabet: {한} + {글}', 'Now, read the name of the alphabet.', async (c, R) => {
          await R.a.build(c); await R.b.build(c);
          await c.draw(R.ul, { d: 600 });
          c.a(R.a.res, [{ transform: 'none' }, { transform: 'scale(1.1)' }, { transform: 'none' }], { d: 500 }); c.a(R.b.res, [{ transform: 'none' }, { transform: 'scale(1.1)' }, { transform: 'none' }], { d: 500 });
          await c.ko('한글');
        }),
        s('hg', 'You just read 한글! Start Unit 1 to learn every letter.', ['You just read Hangul.', 'Now, start Unit 1 to learn every letter.'], async (c, R) => {
          R.sp.forEach((p, i) => c.pop(p, { delay: i * 120 }));
          await c.wait(5 * 120 + 500);
        }),
      ] },
    ];

    /* minutes, measured with a normal speaking speed: about 72 s, 96 s, 60 s and 70 s */
    [1, 2, 1, 1].forEach((m, i) => { CH[i].min = m; });

    const ICN = {
      play: PLAY,
      pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.4"/><rect x="13.5" y="5" width="4" height="14" rx="1.4"/></svg>',
      replay: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v5h5"/></svg>',
      prev: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 6.2v11.6a1 1 0 0 1-1.6.8L8.4 12.8a1 1 0 0 1 0-1.6l7.5-5.8a1 1 0 0 1 1.6.8z"/><rect x="5" y="5.5" width="2.6" height="13" rx="1.1"/></svg>',
      next: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.5 6.2v11.6a1 1 0 0 0 1.6.8l7.5-5.8a1 1 0 0 0 0-1.6L8.1 5.4a1 1 0 0 0-1.6.8z"/><rect x="16.4" y="5.5" width="2.6" height="13" rx="1.1"/></svg>',
    };
    const capHTML = (t) => t.replace(/[&<>]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m])).replace(/\{([^}]+)\}/g, '<b lang="ko">$1</b>').replace(/한글/g, (m, off, str) => (str[off - 1] === '>' ? m : `<b lang="ko">${m}</b>`));
    const estEn = (t) => t.split(/\s+/).length * 360 + 500;
    const chStatus = (ch) => Progress.get('intro', ch.id);
    const introStatus = () => { const v = CH.map(chStatus); return v.every((x) => x === 2) ? 2 : v.some((x) => x > 0) ? 1 : 0; };

    /* ─── Contents ─── */
    const Home = {
      id: 'intro',
      mount(v) {
        Shell.title(''); Shell.back(() => Shell.go(Units)); Sound.song('calm');
        v.classList.add('scroll');
        const wrap = h('section', 'list', `<h2 class="h-title">Introduction to Hangul</h2><p class="h-sub">Watch and listen: four short lessons, then a quiz. Earn ${SecCoin.N} coins for each lesson and 50 for the quiz!</p>`);
        CH.forEach((ch, i) => {
          const st = chStatus(ch);
          const c = h('button', 'card unit chap', `<span class="u-num">${i + 1}</span><span class="tx"><b>${ch.title}</b><span class="u-desc">${ch.desc}</span><span class="meta">${status(st)}<span class="min">${ch.min} min</span>${SecCoin.tag('intro:' + ch.id)}</span></span><span class="play-ic" aria-hidden="true">${PLAY}</span>`);
          c.type = 'button'; c.style.setProperty('--i', i);
          c.setAttribute('aria-label', `Lesson ${i + 1}: ${ch.title}. ${ch.desc} ${STATUS[st]}. About ${ch.min} minute${ch.min > 1 ? 's' : ''}.`);
          c.addEventListener('click', () => Shell.go(Player, i));
          wrap.appendChild(c);
        });
        { const qz = Pron.QUIZ.intro, st = Progress.get('intro', qz.id), c = h('button', 'card unit chap', `<span class="u-num rv-ic">${Pron.QUIZ_IC}</span><span class="tx"><b>Quiz</b><span class="u-desc">${qz.desc}</span><span class="meta">${status(st)}<span class="min">${qz.min} min</span>${SecCoin.tag(qz.coin, 50)}</span></span>`);
          c.type = 'button'; c.style.setProperty('--i', CH.length);
          c.setAttribute('aria-label', `Quiz: ${qz.desc} ${STATUS[st]}.`);
          c.addEventListener('click', () => Shell.go(Pron.Lesson, qz));
          wrap.appendChild(c); }
        v.appendChild(wrap);
      },
    };

    /* ─── Player ─── */
    const Player = (() => {
      let L, ch, ci, svg, root, S;
      function mount(v, index) {
        ci = index; ch = CH[ci]; L = Life();
        S = { run: 0, i: 0, at: 0, sc: null, dirty: false, layer: null, R: null, playing: false, ended: false };
        Progress.start('intro', ch.id);
        Shell.title(ch.title); Shell.back(() => Shell.go(Home)); Sound.hold(true); Sound.song('calm'); Sound.duck(true);      // 138단계: 강의 중에는 배경음악 없음
        v.innerHTML = `<section class="ip">
          <div class="ip-top"><span class="ip-ch">Lesson ${ci + 1} of ${CH.length}</span><span class="ip-bar" aria-hidden="true"><i></i></span><span class="ip-n"></span></div>
          <div class="ip-pg"><div class="ip-stage"><svg viewBox="0 0 320 240" role="img" aria-label="${ch.title}"></svg></div>
          <p class="ip-cap" aria-live="polite"></p></div>
          <div class="ip-ctrl"><button class="pr-hint ip-hint" type="button" data-a="next" aria-label="Next"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 14l6-6 6 6"/></svg><span>Swipe up</span></button></div>
          <div class="ip-end" hidden>
            <button class="ip-btn" type="button" data-a="replay" aria-label="Watch Again">${ICN.replay}</button>
            <button class="cta" type="button" data-a="go">${ch.next ? 'Next: ' + ch.next : 'Next: Quiz'}</button>
          </div>
        </section>`;
        root = v.firstElementChild; svg = root.querySelector('svg');
        const btn = (a) => root.querySelector(`[data-a="${a}"]`);
        btn('next').addEventListener('click', () => step(1));
        root.querySelector('.ip-stage').addEventListener('click', () => { if (!S.ended && !S.sliding) play(S.i); });      // 화면을 누르면 이 장면을 다시
        const pg = root.querySelector('.ip-pg'); S.sw = [];
        Swipe(root, { next: () => step(1), prev: () => step(-1), scroller: () => null,
          drag: (dy) => { if (S.sliding) return; pg.getAnimations().forEach((a) => a.cancel()); pg.style.transition = 'none'; pg.style.transform = `translateY(${dy}px)`; pg.style.opacity = String(Math.max(0.35, 1 - Math.abs(dy) / 500)); },
          cancel: () => { pg.style.transition = 'transform .3s cubic-bezier(.3,.7,.3,1),opacity .3s'; pg.style.transform = ''; pg.style.opacity = ''; } }, S.sw);
        btn('replay').addEventListener('click', () => play(0));
        btn('go').addEventListener('click', () => { if (ch.next) Shell.go(Player, ci + 1); else Shell.go(Pron.Lesson, Pron.QUIZ.intro); });
        L.on(document, 'visibilitychange', () => { if (document.hidden && S.playing) pause(); });
        play(0);
      }
      function unmount() { S.run++; L.end(); Speech.stop(); Sound.duck(false); Sound.hold(false); (S.sw || []).forEach((f) => f()); }
      /* 104단계: 밀어서 장면 넘기기 (위로 = 다음, 아래로 = 이전). 화면이 위·아래로 빠지고 새 장면이 들어옴 */
      async function step(dir) {
        if (S.sliding) return;
        const n = ch.steps.length, pg = root.querySelector('.ip-pg');
        if (dir > 0 && S.ended) return;
        if (dir > 0 && S.i + 1 >= n) { slideOut(pg, dir).then(() => { slideIn(pg, dir); end(); }); return; }
        if (dir < 0 && S.i <= 0 && !S.ended) { pg.style.transition = ''; pg.style.transform = ''; pg.style.opacity = ''; pg.animate([{ transform: 'none' }, { transform: 'translateY(18px)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); return; }
        const to = S.ended ? n - 1 : S.i + dir;
        S.sliding = true; S.run++; Speech.stop();
        await slideOut(pg, dir);
        S.ended = false; play(to); slideIn(pg, dir);
        S.sliding = false;
      }
      function slideOut(pg, dir) {
        const from = pg.style.transform || 'none', op = pg.style.opacity || '1';
        pg.style.transition = 'none'; pg.style.transform = ''; pg.style.opacity = '';
        return pg.animate([{ transform: from, opacity: op }, { transform: `translateY(${dir > 0 ? -70 : 70}px)`, opacity: 0 }], { duration: 200, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
      }
      function slideIn(pg, dir) {
        pg.getAnimations().forEach((a) => a.cancel());
        const an = pg.animate([{ transform: `translateY(${dir > 0 ? 70 : -70}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.8,.3,1)' });
        return an.finished.catch(() => {});
      }
      function sync() {
        const n = ch.steps.length, done = S.ended ? n : S.i + (S.at > S.i ? 1 : 0);
        root.querySelector('.ip-bar i').style.width = (100 * Math.max(done, S.i + 0.35) / n).toFixed(1) + '%';
        root.querySelector('.ip-n').textContent = `${Math.min(S.i + 1, n)}/${n}`;
        const hb = root.querySelector('.ip-hint'); if (hb) { hb.hidden = S.i !== 0; hb.classList.toggle('first', S.i === 0); hb.classList.toggle('wait', S.playing); hb.querySelector('span').textContent = S.i + 1 >= n ? 'Swipe up to finish' : 'Swipe up'; }
        root.querySelector('.ip-ctrl').hidden = S.ended; root.querySelector('.ip-end').hidden = !S.ended;
        root.dataset.at = S.ended ? ch.steps.length : S.at;
      }
      function caption(t) {
        const p = root.querySelector('.ip-cap');
        if (p.dataset.t === t) return;
        p.dataset.t = t; p.innerHTML = capHTML(t);
        p.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' });
      }
      function makeCtx(run, instant, voiceP) {
        const live = () => run === S.run && L.alive, hang = () => new Promise(() => {});
        const ok = () => (live() ? undefined : hang());
        return {
          a(node, kf, o = {}) {
            if (!node) return Promise.resolve();
            const an = node.animate(kf, { duration: instant ? 0 : (o.d == null ? 500 : o.d), delay: instant ? 0 : (o.delay || 0), easing: o.e || 'cubic-bezier(.3,.7,.3,1)', fill: 'both' });
            if (instant) { an.finish(); return Promise.resolve(); }
            return an.finished.then(ok, hang);
          },
          wait(ms) { return instant ? Promise.resolve() : L.wait(ms).then(ok); },
          show(n, o) { return this.a(n, [{ opacity: 0 }, { opacity: 1 }], Object.assign({ d: 350 }, o)); },
          hide(n, o) { return this.a(n, [{ opacity: 1 }, { opacity: 0 }], Object.assign({ d: 350 }, o)); },
          pop(n, o) { return this.a(n, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.08)', offset: 0.7 }, { opacity: 1, transform: 'none' }], Object.assign({ d: 460, e: 'ease-out' }, o)); },
          draw(p, o = {}) {
            const len = (p.getTotalLength ? p.getTotalLength() : 200) + 2;
            p.style.strokeDasharray = `${len} ${len}`;
            return this.a(p, [{ strokeDashoffset: len, opacity: 1 }, { strokeDashoffset: 0, opacity: 1 }], Object.assign({ d: 650, e: 'ease-in-out' }, o));
          },
          morph(p, to, d = 800) {
            if (instant) { p.setAttribute('d', to); return Promise.resolve(); }
            const from = p.getAttribute('d');
            return new Promise((res) => {
              const t0 = performance.now();
              const f = (now) => {
                if (!live() || !p.isConnected) return;
                const t = Math.min(1, (now - t0) / d), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
                p.setAttribute('d', lerpPath(from, to, e));
                if (t < 1) requestAnimationFrame(f); else res();
              };
              requestAnimationFrame(f);
            }).then(ok);
          },
          async ko(text) {
            if (instant) return;
            await voiceP; if (!live()) return hang();
            const t0 = Date.now(), good = await speak(text);
            if (!live()) return hang();
            if (!good) await L.wait(Math.max(0, 700 - (Date.now() - t0)));
            return ok();
          },
        };
      }
      async function voice(list, run) {
        for (const seg of list) {
          if (run !== S.run || !L.alive) return;
          const t0 = Date.now();
          if (typeof seg === 'string') {
            const good = await Speech.say(seg, 'en');
            if (run !== S.run || !L.alive) return;
            if (!good) {
              await L.wait(Math.max(0, estEn(seg) - (Date.now() - t0)));
            }
          } else {
            const good = await speak(seg.ko);
            if (run !== S.run || !L.alive) return;
            if (!good) await L.wait(Math.max(0, 700 - (Date.now() - t0)));
          }
          await L.wait(140);
        }
      }
      async function prepare(k, run) {
        const st = ch.steps[k];
        if (S.sc === st.sc && S.at === k && !S.dirty) return;
        const fresh = S.sc !== st.sc, old = S.layer;
        const layer = el('g', {}, svg);
        S.R = SC[st.sc](layer); S.layer = layer; S.sc = st.sc;
        const ff = makeCtx(run, true);
        const first = ch.steps.findIndex((x) => x.sc === st.sc);
        for (let j = first; j < k; j++) if (ch.steps[j].run) await ch.steps[j].run(ff, S.R);
        S.at = k; S.dirty = false;
        if (old) {
          if (fresh) {
            layer.style.opacity = 0;
            await old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }).finished.catch(() => {});
            old.remove();
            layer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, fill: 'forwards' });
            layer.style.opacity = '';
          } else old.remove();
        }
      }
      async function play(i) {
        const run = ++S.run;
        Speech.stop(); Toast.hide();
        S.playing = true; S.ended = false; S.i = i; sync();
        for (let k = i; k <= i; k++) {      // 104단계: 한 장면만 재생하고 멈춤 (다음 장면은 위로 밀기)
          S.i = k; caption(ch.steps[k].cap); sync();
          await prepare(k, run);
          if (run !== S.run || !L.alive) return;
          const st = ch.steps[k];
          S.dirty = true;
          const vp = voice(st.v, run);
          await Promise.all([vp, st.run ? st.run(makeCtx(run, false, vp), S.R) : null]);
          if (run !== S.run || !L.alive) return;
          S.dirty = false; S.at = k + 1; sync();
        }
        if (i >= ch.steps.length - 1) end(); else { S.playing = false; sync(); }
      }
      function pause() {
        S.run++; Speech.stop(); S.playing = false;
        try { svg.getAnimations({ subtree: true }).forEach((a) => a.pause()); } catch (e) { /* older browsers */ }
        sync();
      }
      async function end() {
        const run = ++S.run;
        Speech.stop();
        if (S.at < ch.steps.length) { await prepare(ch.steps.length - 1, run); const ff = makeCtx(run, true); await ch.steps[ch.steps.length - 1].run(ff, S.R); S.at = ch.steps.length; }
        if (run !== S.run) return;
        S.playing = false; S.ended = true; S.i = ch.steps.length - 1;
        Progress.done('intro', ch.id); SecCoin.give('intro:' + ch.id, 'Hangul · ' + ch.title); Sound.success(); sync();
        root.querySelector('[data-a="go"]').focus({ preventScroll: true });
      }
      return { id: 'intro-play', mount, unmount };
    })();

    return { Home, Player, CH, status: introStatus };
  })();

  /* ═════════ Final Consonants (batchim) ═════════
     Lessons: a short intro, then for each of the 7 ending sounds a comparison screen (English ending ↔ Korean batchim)
     and a drag activity that builds one real syllable (사 + ㄴ → 산). The games after this use the usual screens. */
  const Finals = (() => {
    const FONT = '"Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR","Malgun Gothic","Gothic A1",sans-serif';   // system Korean fonts first: they join jamo (see byJamo)
    const INK = '#18202A', HL = '#0FA57D';

    /* One Hangul block drawn on a canvas. The ink is split into connected shapes: the lowest shape is the batchim,
       so only that consonant takes the highlight colour, and its box tells where the batchim sits. */
    function shapes(img, W) {
      const a = img.data, lab = new Int32Array(W * W), out = [], st = [];
      for (let i = 0; i < W * W; i++) {
        if (lab[i] || a[i * 4 + 3] < 24) continue;
        const id = out.length + 1; let x0 = W, y0 = W, x1 = 0, y1 = 0, n = 0;
        lab[i] = id; st.push(i);
        while (st.length) {
          const p = st.pop(), x = p % W, y = (p - x) / W; n++;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          if (x > 0 && !lab[p - 1] && a[(p - 1) * 4 + 3] >= 24) { lab[p - 1] = id; st.push(p - 1); }
          if (x < W - 1 && !lab[p + 1] && a[(p + 1) * 4 + 3] >= 24) { lab[p + 1] = id; st.push(p + 1); }
          if (y > 0 && !lab[p - W] && a[(p - W) * 4 + 3] >= 24) { lab[p - W] = id; st.push(p - W); }
          if (y < W - 1 && !lab[p + W] && a[(p + W) * 4 + 3] >= 24) { lab[p + W] = id; st.push(p + W); }
        }
        out.push({ id, x0, y0, x1, y1, n });
      }
      return { lab, parts: out.filter((c) => c.n > W * 0.3) };
    }
    const unite = (list) => list.reduce((m, c) => ({ x0: Math.min(m.x0, c.x0), y0: Math.min(m.y0, c.y0), x1: Math.max(m.x1, c.x1), y1: Math.max(m.y1, c.y1) }), { x0: 1e9, y0: 1e9, x1: -1, y1: -1 });
    const frac = (b, W) => [b.x0 / W, b.y0 / W, (b.x1 + 1) / W, (b.y1 + 1) / W].map((v) => +v.toFixed(4)).join(',');
    function paint(cv, ch, px, o) {
      const dpr = Math.min(3, window.devicePixelRatio || 1), W = Math.round(px * dpr);
      cv.width = W; cv.height = W; cv.style.width = px + 'px'; cv.style.height = px + 'px';
      const g = cv.getContext('2d', { willReadFrequently: true });
      g.clearRect(0, 0, W, W);
      if (byJamo(cv, g, ch, W, o)) return;
      g.font = `700 ${Math.round(W * 0.84)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const m = g.measureText(ch), a = m.actualBoundingBoxAscent || W * 0.4, b = m.actualBoundingBoxDescent || W * 0.4;
      const ty = W / 2 + (a - b) / 2;
      g.fillStyle = o.color || INK; g.fillText(ch, W / 2, ty);
      let img; try { img = g.getImageData(0, 0, W, W); } catch (e) { return; }
      const { lab, parts } = shapes(img, W);
      if (!parts.length) return;
      cv.dataset.ink = frac(unite(parts), W);
      const d = decompose(ch);
      if (!d || !d.jong) return;
      const low = parts.reduce((m, c) => (c.y1 > m.y1 ? c : m));                       // the batchim's lowest shape
      let cut = low.y0;
      if (low.y0 < W * 0.52) {      // the vowel touches the batchim (e.g. 북): cut where the vowel's short stem ends
        const wid = new Int32Array(W); for (let i = 0; i < W * W; i++) if (lab[i] === low.id) wid[(i / W) | 0]++;
        let mx = 0; for (let y = low.y0; y <= low.y1; y++) mx = Math.max(mx, wid[y]);
        let y = low.y0;
        while (y <= low.y1 && wid[y] <= mx * 0.45) y++;
        while (y <= low.y1 && wid[y] >= mx * 0.3) y++;
        while (y <= low.y1 && wid[y] < mx * 0.3) y++;
        if (y < low.y1 - W * 0.05) cut = y;
      }
      let inBat = (i) => { const l = lab[i]; if (!l) return false; if (l === low.id) return ((i / W) | 0) >= cut; const c = parts.find((q) => q.id === l); return !!c && c.y0 >= cut - W * 0.03 && c.y0 > W * 0.42; };
      if (LOOSE.includes(d.jong)) {     // ㅊ ㅎ come in loose pieces: everything that the same block ending in ㄴ does not have on top
        const top = topOf(compose([d.cho, d.jung, 'ㄴ']), W, g.font, ty);
        if (top) inBat = (i) => !!lab[i] && !top[i] && i >= W * Math.round(W * 0.34);
      }
      const bb = { x0: W, y0: W, x1: -1, y1: -1 }, tb = { x0: W, y0: W, x1: -1, y1: -1 }, mask = new Uint8Array(W * W);
      for (let i = 0; i < W * W; i++) {
        if (!lab[i]) continue;
        const x = i % W, y = (i - x) / W, box = inBat(i) ? (mask[i] = 1, bb) : tb;
        if (x < box.x0) box.x0 = x; if (x > box.x1) box.x1 = x; if (y < box.y0) box.y0 = y; if (y > box.y1) box.y1 = y;
      }
      if (bb.x1 < 0) return;
      cv.dataset.bat = frac(bb, W); if (tb.x1 >= 0) cv.dataset.top = frac(tb, W);
      if (o.hl) {
        const px4 = img.data, rgb = [1, 3, 5].map((k) => parseInt(o.hl.slice(k, k + 2), 16));
        for (let i = 0; i < W * W; i++) if (mask[i]) { px4[i * 4] = rgb[0]; px4[i * 4 + 1] = rgb[1]; px4[i * 4 + 2] = rgb[2]; }
        g.putImageData(img, 0, 0);
      }
    }
    /* Batchim by the font itself: Hangul can also be typed as separate jamo (first consonant + vowel + final), and fonts that
       join them draw exactly the same block. With an empty first consonant, the vowel + final are drawn in place; the parts
       shared with two other finals are the vowel, the rest is the batchim. Fonts that do not join jamo use the shape method. */
    const SYS = '"Noto Sans CJK KR","Noto Sans KR",sans-serif';
    const CJ = (d, f) => String.fromCharCode(0x1100 + CHO.indexOf(d.cho)) + String.fromCharCode(0x1161 + JUNG.indexOf(d.jung)) + (f ? String.fromCharCode(0x11A7 + JONG.indexOf(f)) : '');
    function inkOf(t, W, font, ty, tx) {
      const c = document.createElement('canvas'); c.width = W; c.height = W;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.font = font; g.textBaseline = 'middle'; g.fillStyle = '#000';
      if (tx === undefined) { g.textAlign = 'center'; g.fillText(t, W / 2, ty); } else { g.textAlign = 'left'; g.fillText(t, tx, ty); }
      const a = g.getImageData(0, 0, W, W).data, m = new Uint8Array(W * W);
      for (let i = 0; i < W * W; i++) if (a[i * 4 + 3] >= 24) m[i] = 1;
      return m;
    }
    function grow(m, W, r) {
      const m1 = new Uint8Array(W * W), m2 = new Uint8Array(W * W);
      for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { if (!m[y * W + x]) continue; for (let k = Math.max(0, x - r); k <= Math.min(W - 1, x + r); k++) m1[y * W + k] = 1; }
      for (let x = 0; x < W; x++) for (let y = 0; y < W; y++) { if (!m1[y * W + x]) continue; for (let k = Math.max(0, y - r); k <= Math.min(W - 1, y + r); k++) m2[k * W + x] = 1; }
      return m2;
    }
    function shrink(m, W, r) {
      const inv = new Uint8Array(W * W); for (let i = 0; i < W * W; i++) inv[i] = m[i] ? 0 : 1;
      const g2 = grow(inv, W, r), out = new Uint8Array(W * W); for (let i = 0; i < W * W; i++) out[i] = g2[i] ? 0 : 1;
      return out;
    }
    const count = (m) => { let n = 0; for (let i = 0; i < m.length; i++) n += m[i]; return n; };
    function byJamo(cv, g, ch, W, o) {
      const d = decompose(ch);
      if (!d || !d.jong) return false;
      for (const fam of [FONT, SYS]) {
        try {
          const font = `700 ${Math.round(W * 0.84)}px ${fam}`;
          g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
          const mt = g.measureText(ch), ty = W / 2 + ((mt.actualBoundingBoxAscent || W * 0.4) - (mt.actualBoundingBoxDescent || W * 0.4)) / 2, tx = (W - mt.width) / 2;
          const P = inkOf(ch, W, font, ty, tx), D = inkOf(CJ(d, d.jong), W, font, ty, tx), nP = count(P);
          let diff = 0; for (let i = 0; i < W * W; i++) if (P[i] !== D[i]) diff++;
          if (!nP || diff > nP * 0.01) continue;                            // this font does not join jamo
          const V = String.fromCharCode(0x1161 + JUNG.indexOf(d.jung)), T = String.fromCharCode(0x11A7 + JONG.indexOf(d.jong));
          const A = inkOf('\u115F' + V + T, W, font, ty, tx), F0 = inkOf('\u115F\u1160' + T, W, font, ty, tx);   // vowel + final; the final alone
          // these may be drawn a little off the block: slide each one onto the block where it fits best
          const fit = (M) => {
            const pts = []; for (let i = 0; i < W * W; i += 2) if (M[i]) pts.push(i);
            const score = (dx, dy) => { let n = 0; for (const i of pts) { const x = i % W + dx, y = ((i / W) | 0) + dy; if (x >= 0 && x < W && y >= 0 && y < W && P[y * W + x]) n++; } return n; };
            const R = Math.round(W * 0.18); let best = [0, 0], bs = -1;
            for (let dy = -R; dy <= R; dy += 3) for (let dx = -R; dx <= R; dx += 3) { const v = score(dx, dy); if (v > bs) { bs = v; best = [dx, dy]; } }
            const [cx, cy] = best;
            for (let dy = cy - 3; dy <= cy + 3; dy++) for (let dx = cx - 3; dx <= cx + 3; dx++) { const v = score(dx, dy); if (v > bs) { bs = v; best = [dx, dy]; } }
            return { d: best, ok: pts.length > 8 && bs >= pts.length * 0.8 };
          };
          const move = (M, [dx, dy]) => { const o = new Uint8Array(W * W); for (let i = 0; i < W * W; i++) if (M[i]) { const x = i % W + dx, y = ((i / W) | 0) + dy; if (x >= 0 && x < W && y >= 0 && y < W) o[y * W + x] = 1; } return o; };
          const fA = fit(A), fF = fit(F0);
          if (!fF.ok) continue;                                           // the final alone does not match the block well
          const fm = grow(move(F0, fF.d), W, Math.max(2, Math.round(W * 0.045))), mask = new Uint8Array(W * W);
          if (fA.ok) {   // plus: the vowel + final drawing without the vowel (what it shares with four other finals). This catches ticks (ㅊ ㅎ).
            const Cs = ['ㅇ', 'ㅅ', 'ㄱ', 'ㄴ', 'ㄹ'].filter((q) => q !== d.jong).slice(0, 4).map((q) => inkOf('\u115F' + V + String.fromCharCode(0x11A7 + JONG.indexOf(q)), W, font, ty, tx));
            const vow = new Uint8Array(W * W); for (let i = 0; i < W * W; i++) if (A[i] && Cs.every((c) => c[i])) vow[i] = 1;
            const vg = grow(vow, W, Math.max(1, Math.round(W * 0.015))), only = new Uint8Array(W * W);
            for (let i = 0; i < W * W; i++) if (A[i] && !vg[i]) only[i] = 1;
            const mv = move(only, fA.d); for (let i = 0; i < W * W; i++) if (mv[i]) fm[i] = 1;
          }
          const bb = { x0: W, y0: W, x1: -1, y1: -1 }, tb = { x0: W, y0: W, x1: -1, y1: -1 }, ib = { x0: W, y0: W, x1: -1, y1: -1 };
          for (let i = 0; i < W * W; i++) {
            if (!P[i]) continue;
            const x = i % W, y = (i - x) / W, inB = !!fm[i];
            for (const box of inB ? [bb, ib] : [tb, ib]) { if (x < box.x0) box.x0 = x; if (x > box.x1) box.x1 = x; if (y < box.y0) box.y0 = y; if (y > box.y1) box.y1 = y; }
            if (inB) mask[i] = 1;
          }
          g.fillStyle = o.color || INK; g.textAlign = 'left'; g.fillText(ch, tx, ty);
          cv.dataset.ink = frac(ib, W); cv.dataset.bat = frac(bb, W); if (tb.x1 >= 0) cv.dataset.top = frac(tb, W);
          cv.dataset.how = 'jamo';
          if (o.hl) {
            const img = g.getImageData(0, 0, W, W), px4 = img.data, rgb = [1, 3, 5].map((k) => parseInt(o.hl.slice(k, k + 2), 16));
            for (let i = 0; i < W * W; i++) if (mask[i]) { px4[i * 4] = rgb[0]; px4[i * 4 + 1] = rgb[1]; px4[i * 4 + 2] = rgb[2]; }
            g.putImageData(img, 0, 0);
          }
          return true;
        } catch (e) { /* try the next font */ }
      }
      g.clearRect(0, 0, W, W);
      return false;
    }
    const LOOSE = ['ㅊ', 'ㅎ'];
    function topOf(ref, W, font, ty) {      // ink of a reference block without its batchim, a little thicker
      const c = document.createElement('canvas'); c.width = W; c.height = W;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(ref, W / 2, ty);
      let img; try { img = g.getImageData(0, 0, W, W); } catch (e) { return null; }
      const { lab, parts } = shapes(img, W);
      if (parts.length < 2) return null;
      const low = parts.reduce((m, q) => (q.y1 > m.y1 ? q : m));
      const m0 = new Uint8Array(W * W);
      for (let i = 0; i < W * W; i++) if (lab[i] && lab[i] !== low.id) m0[i] = 1;
      const r = Math.max(2, Math.round(W * 0.025)), m1 = new Uint8Array(W * W), m2 = new Uint8Array(W * W);
      for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { if (!m0[y * W + x]) continue; for (let k = Math.max(0, x - r); k <= Math.min(W - 1, x + r); k++) m1[y * W + k] = 1; }
      for (let x = 0; x < W; x++) for (let y = 0; y < W; y++) { if (!m1[y * W + x]) continue; for (let k = Math.max(0, y - r); k <= Math.min(W - 1, y + r); k++) m2[k * W + x] = 1; }
      return m2;
    }
    function syl(ch, px, o = {}) {
      const cv = document.createElement('canvas');
      cv.className = 'syl'; cv.setAttribute('aria-hidden', 'true');
      paint(cv, ch, px, o);
      try { document.fonts.load(`700 ${Math.round(px)}px "Gothic A1"`, ch).then(() => { paint(cv, ch, px, o); if (o.onPaint) o.onPaint(cv); }, () => {}); } catch (e) { /* no font API */ }
      return cv;
    }
    function koWord(f, px) {      // the Korean example; only the batchim of one block is highlighted
      const box = h('span', 'fl-ko', `<span class="sr" lang="ko">${f.ko}</span>`);
      sylls(f.ko).forEach((ch, i) => { const c = syl(ch, px, { hl: i === f.koHi ? HL : null }); if (i) c.style.marginLeft = -Math.round(px * 0.17) + 'px'; box.appendChild(c); });
      return box;
    }
    const enWord = (f) => `<span class="fl-enw">${f.en.slice(0, f.en.length - f.hi.length)}<b>${f.hi}</b></span>`;
    const chips = (u, k) => `<div class="fl-chips" role="group" aria-label="Final sounds">${u.finals.map((f, i) => `<button type="button" class="${i < k ? 'done' : i === k ? 'cur' : ''}" data-k="${i}" lang="ko" aria-label="Go to ${f.l} (${f.end})"${i === k ? ' aria-current="step"' : ''}>${f.l}</button>`).join('')}</div>`;
    const STOP = `<svg viewBox="0 0 96 56" aria-hidden="true"><path d="M6 28Q22 15 38 28Q22 41 6 28Z" fill="#E98A99"/><path d="M8 28Q22 25 36 28" stroke="#B4475A" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <g stroke="#9DB3C8" stroke-width="3.4" stroke-linecap="round"><path d="M50 19h14"/><path d="M50 28h20"/><path d="M50 37h14"/></g>
      <circle cx="62" cy="28" r="17" fill="none" stroke="#E5534B" stroke-width="3.4"/><path d="M50 40L74 16" stroke="#E5534B" stroke-width="3.4" stroke-linecap="round"/></svg>`;
    const LIPS = `<svg class="lips" viewBox="0 0 60 36" aria-hidden="true"><path class="lp-top" d="M6 18Q18 6 30 11Q42 6 54 18Q30 16 6 18Z" fill="#E07587"/><ellipse class="lp-in" cx="30" cy="19" rx="18" ry="6" fill="#8C3047"/><path class="lp-bot" d="M6 18Q30 20 54 18Q42 31 30 31Q18 31 6 18Z" fill="#E07587"/></svg>`;

    const Lessons = (() => {
      let L, u, S, root, v0;
      function mount(v, unit) {
        u = unit; v0 = v; L = Life(); Progress.start(u.id, 'sounds');
        Shell.title(u.title); Shell.back(() => Shell.go(Activities, u)); Sound.song('calm');
        S = { step: 0, run: 0, guided: false };
        // intro, then for each final sound: the comparison, then one drag step for every letter with that sound (16 in all)
        S.steps = [{ t: 'intro' }];
        u.finals.forEach((f, k) => { S.steps.push({ t: 'cmp', k }); FIN16.filter((x) => x.g === f.l).forEach((x, j, all) => S.steps.push({ t: 'put', k, x, j, n: all.length })); });
        v.classList.add('scroll');
        show(0);
      }
      function unmount() { S.run++; L.end(); closeAtt(S); }
      function show(step) {
        S.step = step; S.run++; Speech.stop(); Toast.hide();
        const st = S.steps[step];
        if (st.t === 'intro') intro();
        else if (st.t === 'cmp') compare(st.k, u.finals[st.k]);
        else build(st);
        v0.scrollTop = 0;
      }
      const nav = (back, label, dis) => `<div class="fl-nav">${back ? '<button class="ghost" type="button" data-a="back">Back</button>' : ''}<button class="cta" type="button" data-a="next"${dis ? ' disabled' : ''}>${label}</button></div>`;
      function wire() {
        const b = root.querySelector('[data-a="back"]'); if (b) b.addEventListener('click', () => show(S.step - 1));
        root.querySelectorAll('.fl-chips [data-k]').forEach((c) => c.addEventListener('click', () => { const i = S.steps.findIndex((x) => x.t === 'cmp' && x.k === +c.dataset.k); if (i > 0 && i !== S.step) show(i); }));
        root.querySelectorAll('.fl-lets [data-j]').forEach((c) => c.addEventListener('click', () => { const cur = S.steps[S.step] || {}, i = S.steps.findIndex((x) => x.t === 'put' && x.k === cur.k && x.j === +c.dataset.j); if (i > 0 && i !== S.step) show(i); }));
        root.querySelector('[data-a="next"]').addEventListener('click', () => {
          if (S.step >= S.steps.length - 1) { Progress.done(u.id, 'sounds'); Shell.go(Activities, u); } else show(S.step + 1);
        });
      }

      /* ── intro ── */
      function intro() {
        v0.innerHTML = `<section class="fl fl-intro">
          <button class="fl-hero" type="button" aria-label="Listen"><span class="fl-hero-in"><span class="fl-tag">batchim</span></span></button>
          <h2 class="h-title">Final Consonants</h2>
          <p class="fl-lead">A batchim is a consonant at the bottom of a Korean syllable.</p>
          <p class="fl-lead strong">Let’s learn the seven basic final sounds!</p>
          <div class="fl-seven">${u.finals.map((f) => `<span><b lang="ko">${f.l}</b><i>${f.end}</i></span>`).join('')}</div>
          ${nav(false, 'Continue')}</section>`;
        root = v0.firstElementChild;
        const hero = root.querySelector('.fl-hero-in');
        const cv = syl('산', 150, { hl: HL, onPaint: placeTag }); hero.prepend(cv); placeTag(cv);
        function placeTag(c) { const t = root && root.querySelector('.fl-tag'), bb = (c.dataset.bat || '').split(',').map(Number); if (t && bb.length === 4) t.style.top = ((bb[1] + bb[3]) / 2 * 100) + '%'; }
        root.querySelector('.fl-hero').addEventListener('click', () => speak('산'));
        wire();
      }

      /* ── compare: English ending ↔ Korean batchim ── */
      function compare(k, f) {
        const grp = FIN16.filter((x) => x.g === f.l).map((x) => x.l);
        const extra = (grp.length > 1 ? `<div class="fl-group"><p class="fl-gt">Different letters can have the same final ${f.end} sound.</p><div class="fl-gl">${grp.map((l) => `<span lang="ko">${l}</span>`).join('<i>·</i>')}</div></div>` : '')
          + '';
        v0.innerHTML = `<section class="fl">${chips(u, k)}
          <div class="fl-head"><button class="fl-big" type="button" aria-label="Listen: ${f.ko}"><b lang="ko">${f.l}</b><i>${f.end} ending</i></button><p class="fl-note">${f.note}</p></div>
          <div class="fl-pair">
            <button class="fl-ex en" type="button" aria-label="Listen: ${f.en}"><span class="fl-lang">English</span>${enWord(f)}</button>
            <button class="fl-ex ko" type="button" aria-label="Listen: ${f.ko}"><span class="fl-lang">Korean</span><span class="fl-kw"></span>${f.lips ? LIPS : ''}</button>
          </div>
          ${extra}
          ${nav(true, 'Try It')}</section>`;
        root = v0.firstElementChild;
        root.querySelector('.fl-kw').appendChild(koWord(f, f.ko.length > 1 ? 46 : 64));
        const run = S.run;
        root.querySelector('.fl-ex.en').addEventListener('click', () => one(++S.run, f, 'en'));
        root.querySelector('.fl-ex.ko').addEventListener('click', () => one(++S.run, f, 'ko'));
        root.querySelector('.fl-big').addEventListener('click', () => one(++S.run, f, 'ko'));
        wire();
        L.later(() => { if (run === S.run) pair(run, f); }, 450);
      }
      async function one(run, f, which) {
        Speech.stop();
        const card = root.querySelector('.fl-ex.' + which);
        root.querySelectorAll('.fl-ex').forEach((c) => c.classList.toggle('playing', c === card));
        if (which === 'en') { const t0 = Date.now(), ok = await L.guard(HUB.audio.say({ text: f.en, lang: 'en', rec: (typeof REC_EN !== 'undefined' && REC_EN[f.en]) || null }).then((r) => r === true)); if (!ok) await L.wait(Math.max(0, 700 - (Date.now() - t0))); }
        else {
          const lips = card.querySelector('.lips');
          if (lips) { lips.classList.remove('talk'); void lips.getBoundingClientRect(); lips.classList.add('talk'); }
          await L.guard(speak(f.ko));
        }
        if (run === S.run) card.classList.remove('playing');
      }
      async function pair(run, f) {
        await one(run, f, 'en'); if (run !== S.run) return;
        await L.wait(1000); if (run !== S.run) return;
        await one(run, f, 'ko');
      }

      /* ── build: drag the batchim to the bottom ── */
      function build(st) {
        const k = st.k, x = st.x, last = S.step === S.steps.length - 1, ss = sylls(x.ex), lastB = ss[ss.length - 1], dd = decompose(lastB), base = compose([dd.cho, dd.jung]);
        const f = { l: x.l, base, res: lastB, ex: x.ex, pr: x.pr, x };
        const lets = st.n > 1 ? `<div class="fl-lets" aria-label="Letter ${st.j + 1} of ${st.n}">${FIN16.filter((y) => y.g === x.g).map((y, i) => `<button type="button" class="${i < st.j ? 'done' : i === st.j ? 'cur' : ''}" data-j="${i}" lang="ko" aria-label="Go to ${y.l}"${i === st.j ? ' aria-current="step"' : ''}>${y.l}</button>`).join('')}</div>` : '';
        v0.innerHTML = `<section class="fl">${chips(u, k)}${lets}
          ${instr('Drag the consonant to the bottom.')}
          <div class="dz${ss.length > 1 ? ' two' : ''}">
            <div class="dz-word"><span class="dz-pre"></span><div class="dz-block" aria-label="Block: ${base}"><span class="dz-cv"></span><span class="dz-res"></span><span class="dz-slot" aria-hidden="true"></span></div></div>
            <button class="dz-tile" type="button" aria-label="Drag ${x.l} to the bottom of ${base}"><span lang="ko">${x.l}</span></button>
          </div>
          <p class="fb" aria-live="polite"></p>
          <div class="fl-said"></div>
          ${nav(true, last ? 'Continue' : 'Next', true)}</section>`;
        root = v0.firstElementChild;
        const block = root.querySelector('.dz-block'), size = Math.round(block.getBoundingClientRect().width) || 180;
        ss.slice(0, -1).forEach((ch) => root.querySelector('.dz-pre').appendChild(syl(ch, Math.round(size * 0.86))));
        const cv = syl(f.base, size), res = syl(f.res, size, { hl: HL, onPaint: fitSlot });
        root.querySelector('.dz-cv').appendChild(cv); root.querySelector('.dz-res').appendChild(res);
        const slot = root.querySelector('.dz-slot'), tile = root.querySelector('.dz-tile');
        function fitSlot(c) {
          const bb = (c.dataset.bat || '').split(',').map(Number); if (bb.length !== 4) return;
          const p = 0.05;
          Object.assign(slot.style, { left: Math.max(0.03, bb[0] - p) * 100 + '%', top: Math.max(0.3, bb[1] - p) * 100 + '%', right: Math.max(0.03, 1 - bb[2] - p) * 100 + '%', bottom: Math.max(0.02, 1 - bb[3] - p) * 100 + '%' });
        }
        fitSlot(res);
        S.solved = false;
        wire();
        block.addEventListener('click', () => { if (S.solved) sayWord(f.ex); });
        tile.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !S.solved) { e.preventDefault(); done(f, 0, 0); } });
        dragging(f);
        if (k === 0 && !S.guided) { S.guided = true; L.later(() => guide(), 700); }
      }
      function near(tile, slot) {   // magnet: the tile's centre is close to the empty bottom place
        const a = tile.getBoundingClientRect(), b = slot.getBoundingClientRect(), cx = a.left + a.width / 2, cy = a.top + a.height / 2, m = 38;
        return cx > b.left - m && cx < b.right + m && cy > b.top - m && cy < b.bottom + m;
      }
      function dragging(f) {
        const tile = root.querySelector('.dz-tile'), slot = root.querySelector('.dz-slot');
        let d = null;
        tile.addEventListener('pointerdown', (e) => {
          if (S.solved || d) return;
          e.preventDefault();
          try { tile.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
          d = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
          tile.getAnimations().forEach((a) => a.cancel());
          tile.classList.add('drag'); stopGuide(); Sound.pop();
        });
        tile.addEventListener('pointermove', (e) => {
          if (!d || e.pointerId !== d.id) return;
          d.dx = e.clientX - d.x; d.dy = e.clientY - d.y;
          tile.style.transform = `translate(${d.dx}px,${d.dy}px) scale(1.06)`;
          slot.classList.toggle('hot', near(tile, slot));
        });
        const up = (e) => {
          if (!d || e.pointerId !== d.id) return;
          const moved = Math.hypot(d.dx, d.dy) > 6, ok = moved && near(tile, slot), dx = d.dx, dy = d.dy;
          d = null; tile.classList.remove('drag'); slot.classList.remove('hot');
          if (ok) done(f, dx, dy); else back(dx, dy, moved);
        };
        tile.addEventListener('pointerup', up); tile.addEventListener('pointercancel', up);
      }
      function back(dx, dy, moved) {
        const tile = root.querySelector('.dz-tile'), fb = root.querySelector('.fb');
        tile.style.transform = '';
        if (dx || dy) tile.animate([{ transform: `translate(${dx}px,${dy}px) scale(1.06)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,1.3,.5,1)' });
        fb.textContent = 'Try dragging it to the bottom.'; fb.className = 'fb no';
        if (moved) Sound.error();
      }
      async function done(f, dx, dy) {
        if (S.solved) return;
        S.solved = true;
        const run = S.run, tile = root.querySelector('.dz-tile'), slot = root.querySelector('.dz-slot'), fb = root.querySelector('.fb');
        const cvBox = root.querySelector('.dz-cv'), resBox = root.querySelector('.dz-res');
        const a = tile.getBoundingClientRect(), b = slot.getBoundingClientRect();
        const tx = dx + (b.left + b.width / 2) - (a.left + a.width / 2), ty = dy + (b.top + b.height / 2) - (a.top + a.height / 2), sc = Math.min(1, (b.height * 0.95) / a.height);
        tile.style.transform = '';
        tile.disabled = true; tile.classList.add('in');
        await tile.animate([{ transform: `translate(${dx}px,${dy}px) scale(1.06)` }, { transform: `translate(${tx}px,${ty}px) scale(${sc})` }], { duration: 230, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' }).finished.catch(() => {});
        if (run !== S.run) return;
        Sound.merge();
        cvBox.animate([{ transform: 'none' }, { transform: squash(cvBox.firstChild, resBox.firstChild) }], { duration: 300, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
        tile.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, delay: 120, fill: 'forwards' });
        await L.wait(260);
        if (run !== S.run) return;
        cvBox.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' });
        if (root.querySelector('.dz.two')) tile.style.display = 'none';      // (two blocks: the letter sat in its own row)
        slot.classList.add('gone');
        resBox.classList.add('on');
        resBox.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'scale(1.05)', offset: 0.6 }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'ease-out', fill: 'forwards' });
        root.querySelector('.dz-block').classList.add('made');
        fb.innerHTML = `You made <span lang="ko">${f.ex}</span>!`; fb.className = 'fb ok big';
        const said = root.querySelector('.fl-said');
        said.innerHTML = (f.x.practice ? '<span class="fl-pt">Practice syllable</span>' : `<span class="fl-me">${f.x.en}</span>`)
          + `<span class="fl-sl">It sounds like</span><span class="fl-pr"><i aria-hidden="true">[</i><span class="sr" lang="ko">${f.pr}</span><i aria-hidden="true">]</i></span><span class="fl-fs">Final sound <b lang="ko">${f.x.g}</b></span>`
          + (f.x.special ? '<p class="fl-sp"><b>Special case:</b> ㅎ can change depending on the next sound.</p>' : '');
        const prs = sylls(f.pr), pb = said.querySelector('.fl-pr'), close = pb.lastElementChild;
        prs.forEach((ch, i) => { const c = syl(ch, 34, { hl: i === prs.length - 1 ? '#2F6FDB' : null }); if (i) c.style.marginLeft = '-6px'; pb.insertBefore(c, close); });
        said.classList.add('on');
        root.querySelector('[data-a="next"]').disabled = false;
        await L.wait(200);
        if (run === S.run) sayWord(f.ex);
      }
      function squash(cv, res) {   // move and shrink the open block onto the top part of the finished block
        const c = (cv.dataset.ink || '').split(',').map(Number), r = (res.dataset.top || '').split(',').map(Number), W = cv.getBoundingClientRect().width || 1;
        if (c.length !== 4 || r.length !== 4) return 'scale(.94,.6)';
        const sx = (r[2] - r[0]) / (c[2] - c[0]), sy = (r[3] - r[1]) / (c[3] - c[1]);
        return `translate(${((r[0] - c[0] * sx) * W).toFixed(1)}px,${((r[1] - c[1] * sy) * W).toFixed(1)}px) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
      }
      function guide() {      // a hand shows the move once (first block only)
        const tile = root && root.querySelector('.dz-tile'), slot = root && root.querySelector('.dz-slot');
        if (!tile || S.solved) return;
        const a = tile.getBoundingClientRect(), b = slot.getBoundingClientRect();
        const g = h('div', 'dz-guide', `<span class="dz-ghost" lang="ko">${tile.textContent.trim()}</span><span class="dz-hand">${ART.hand}</span>`);
        Object.assign(g.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
        $('flyLayer').appendChild(g); S.guide = g;
        const dx = (b.left + b.width / 2) - (a.left + a.width / 2), dy = (b.top + b.height / 2) - (a.top + a.height / 2);
        const an = g.animate([
          { transform: 'translate(0,0)', opacity: 0 }, { transform: 'translate(0,0)', opacity: 1, offset: 0.15 },
          { transform: 'translate(0,0)', opacity: 1, offset: 0.3 }, { transform: `translate(${dx}px,${dy}px)`, opacity: 1, offset: 0.75 },
          { transform: `translate(${dx}px,${dy}px)`, opacity: 0 }], { duration: 2200, easing: 'ease-in-out' });
        an.onfinish = stopGuide;
      }
      function stopGuide() { if (S.guide) { S.guide.remove(); S.guide = null; } }
      return { id: 'finals', mount, unmount: () => { stopGuide(); unmount(); } };
    })();

    return { Lessons, syl };
  })();

  /* ═════════ Build a Syllable: like the jamo game — a word with its picture, letter blocks scattered like wooden blocks.
     Drag each letter onto its block (first consonant → vowel → batchim). Each finished block plays its sound;
     the finished word is read again, then its English meaning. ═════════ */
  const Build = (() => {
    function scatter(W, H, count, t, gapK = 1.1, gapPx = 10) {
      for (let attempt = 0; attempt < 8; attempt++) {
        const pad = t * 0.56 + 4, sep = t * gapK + gapPx, pts = [];
        let ok = true;
        for (let i = 0; i < count && ok; i++) {
          let best = null, bestScore = -1;
          for (let k = 0; k < 40; k++) {
            const x = pad + Math.random() * Math.max(0, W - 2 * pad), y = pad + Math.random() * Math.max(0, H - 2 * pad);
            let dmin = Infinity, clash = false;
            for (const p of pts) { const dx = Math.abs(p.x - x), dy = Math.abs(p.y - y); if (dx < sep && dy < sep) { clash = true; break; } dmin = Math.min(dmin, Math.hypot(dx, dy)); }
            if (clash) continue;
            const wall = Math.min(x - pad, W - pad - x, y - pad, H - pad - y), score = Math.min(dmin, sep * 0.95 + wall * 1.4);
            if (score > bestScore) { bestScore = score; best = { x, y }; }
          }
          if (!best) ok = false; else pts.push(best);
        }
        if (ok) return { pts, t };
      t = Math.max(34, t * 0.9);
    }
    /* 296단계: 그래도 안 되면 한 줄로 늘어놓지 않고, 칸을 나눠 칸마다 살짝 흔들어 흩뜨림 */
    const cols = Math.max(1, Math.min(count, Math.round(Math.sqrt(count * W / Math.max(1, H))))), rows = Math.ceil(count / cols), cw = W / cols, ch = H / rows, cells = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push([c, r]);
    for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
    t = Math.max(30, Math.min(t, cw * 0.86, ch * 0.86));
    return { pts: cells.slice(0, count).map(([c, r]) => ({ x: (c + 0.5) * cw + (Math.random() - 0.5) * Math.max(0, cw - t) * 0.7, y: (r + 0.5) * ch + (Math.random() - 0.5) * Math.max(0, ch - t) * 0.7 })), t };
  }
    /* each letter is drawn in its own shape, like a cut-out wooden piece (strokes from Write Letters) */
    const WOOD_DEFS = `<svg class="bw-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>
      <linearGradient id="bwWood" gradientUnits="userSpaceOnUse" x1="10" y1="8" x2="90" y2="96"><stop offset="0" stop-color="#F8E0AE"/><stop offset=".5" stop-color="#EBC584"/><stop offset="1" stop-color="#DBA965"/></linearGradient>
      <pattern id="bwGrain" patternUnits="userSpaceOnUse" width="7" height="100" patternTransform="rotate(78)"><rect width="7" height="100" fill="none"/><rect x="0" width="1.1" height="100" fill="rgba(140,88,32,.16)"/><rect x="3.6" width=".6" height="100" fill="rgba(140,88,32,.1)"/></pattern>
    </defs></svg>`;
    const shapeCache = {};
    function shapeSVG(ch) {
      if (shapeCache[ch]) return shapeCache[ch];
      const st = (Write.STK[ch] || []), pts = st.flat();
      if (!pts.length) return `<svg viewBox="0 0 100 100"><text x="50" y="68" text-anchor="middle" font-size="60">${ch}</text></svg>`;
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const k = Math.min(62 / Math.max(x1 - x0, 1), 62 / Math.max(y1 - y0, 1), 1.15), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      const d = st.map((s) => 'M' + s.map(([x, y]) => `${(50 + (x - cx) * k).toFixed(1)} ${(47 + (y - cy) * k).toFixed(1)}`).join('L')).join('');
      return (shapeCache[ch] = `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <path class="side" d="${d}" transform="translate(0 4.5)"/><path class="face" d="${d}"/><path class="grain" d="${d}"/><path class="shine" d="${d}" transform="translate(-.8 -1.8)"/></svg>`);
    }

    function planOf(u, w) {       // blocks of the word + 2 look-alike letters from this unit (spaces and . ? are shown, not built)
      const toks = sylls(w.ko).map((c) => (isSyl(c) ? { s: c } : { p: c }));
      const sy = toks.filter((t) => t.s).map(({ s }) => { const d = decompose(s); return { s, need: [d.cho, d.jung].concat(d.jong ? [d.jong] : []) }; });
      const need = sy.flatMap((y) => y.need), pool = [...new Set(u.words.flatMap((x) => hsylls(x.ko)).flatMap((s) => { const d = decompose(s); return [d.cho, d.jung].concat(d.jong ? [d.jong] : []); }))];
      const decoys = [];
      for (const j of shuffle(need.slice())) for (const c of ((JUNG.includes(j) ? CONFUSE_V : CONFUSE_C)[j] || [])) if (decoys.length < 8 && pool.includes(c) && !need.includes(c) && !decoys.includes(c)) decoys.push(c);
      for (const c of shuffle(pool.slice())) if (decoys.length < 8 && !need.includes(c) && !decoys.includes(c) && c !== 'ㅇ') decoys.push(c);
      return { sy, toks, decoys: listenSafe(decoys, need).slice(0, 2) };
    }

    const Game = (() => {
      let L, S, root, u, E;
      function mount(v, unit) {
        u = unit; L = Life(); Progress.start(u.id, 'build');
        Shell.title(u.title); Shell.back(() => (u.home ? Shell.go(u.home) : Shell.go(Activities, u))); Sound.song('uke');
        S = { words: HUB.deck(u.words, 12), i: 0, clean: 0, misses: 0, tiles: [], blocks: [], sel: null, drag: null, run: 0, locked: false, voice: Promise.resolve() };
        v.classList.add('scroll');
        v.innerHTML = `<section class="game bw">${progLine()}
          <div class="bw-top"><div class="bw-pic"></div><div class="bw-blocks"></div>
            <p class="bw-res" hidden><span class="ko" lang="ko"></span><span class="dash">—</span><span class="en"></span><button class="round bw-rep" type="button" aria-label="Listen Again">${SPK}</button></p>
            <p class="i-sub bw-instr" aria-hidden="true"></p></div>
          <div class="bw-field" aria-label="Letters">${WOOD_DEFS}</div></section>`;
        root = v.firstElementChild;
        E = { pic: root.querySelector('.bw-pic'), blocks: root.querySelector('.bw-blocks'), field: root.querySelector('.bw-field'), res: root.querySelector('.bw-res'), instr: root.querySelector('.bw-instr') };
        root.querySelector('.bw-rep').addEventListener('click', replay);
        E.pic.addEventListener('click', () => { const w = S.words[S.i]; if (w) sayWord(w.ko); });
        L.on(HROOT, 'pointerdown', (e) => { if (S.sel && !e.target.closest('.bw-tile') && !e.target.closest('.bw-slot')) deselect(); });
        setWord(0);
      }
      function unmount() { S.run++; L.end(); closeAtt(S); }
      function setWord(i) {
        S.run++; S.i = i; S.misses = 0; S.sel = null; S.drag = null; S.locked = false; S.voice = Promise.resolve();
        const w = S.words[i], n = S.words.length, plan = planOf(u, w);
        closeAtt(S); S.A = HUB.attempt({ game: u.home ? 'hg-rv-build' : 'hg-build', cid: u.id + ':' + w.ko, kind: 'build', bar: root.querySelector('.prog') });
        root.querySelector('.p-txt').textContent = `${i + 1}/${n}`;
        root.querySelector('.bar i').style.width = (i / n * 100) + '%';
        E.pic.innerHTML = artHTML(w.art); E.pic.setAttribute('aria-label', 'Listen: ' + w.ko); E.pic.setAttribute('role', 'button'); E.pic.classList.add('aud');
        E.res.hidden = true; E.instr.hidden = false; E.blocks.classList.remove('is-word');
        E.blocks.replaceChildren();
        const extra = plan.toks.filter((t) => !t.s).length * 0.42, nb = plan.sy.length + extra, W = E.blocks.clientWidth || 340, gap = nb >= 4 ? 6 : 10;
        E.blocks.style.setProperty('--blk', Math.floor(Math.min(84, (W - (Math.ceil(nb) - 1) * gap) / nb)) + 'px');
        S.blocks = [];
        plan.toks.forEach((tk) => {
          if (!tk.s) { E.blocks.appendChild(h('span', tk.p === ' ' ? 'bw-gap' : 'bw-punct', tk.p === ' ' ? '' : tk.p)); return; }
          const y = plan.sy[S.blocks.length], k = S.blocks.length;
          const el = h('button', 'bw-slot', `<span class="gh" lang="ko">${y.s}</span><span class="cur" lang="ko"></span>`);
          el.type = 'button'; el.style.setProperty('--i', k); el.setAttribute('aria-label', 'Block ' + (k + 1));
          const b = { s: y.s, need: y.need, parts: [], incoming: 0, done: false, el };
          el.addEventListener('click', () => onSlotTap(b));
          E.blocks.appendChild(el);
          S.blocks.push(b);
        });
        S.tiles.forEach((t) => t.el.remove());
        const letters = shuffle(plan.sy.flatMap((y) => y.need).concat(plan.decoys));
        S.tiles = letters.map((ch, k) => tileOf(ch, k));
        { const t = window.innerWidth <= 420 ? 56 : 62, pad = t * 0.56 + 4, sep = t * 1.08 + 8, Wf = E.field.clientWidth || 340, per = Math.max(1, Math.floor((Wf - 2 * pad) / (sep * 1.1)) + 1), rows = Math.ceil(letters.length / per);
          E.field.style.height = Math.round(2 * pad + sep * (rows - 1) + Math.max(sep * 1.15, t)) + 'px'; }      // 23단계: 낱자 수만큼의 띠
        L.later(layout, 30);
        L.later(() => S.A.start(sayWord(w.ko), audioBroken), 420);
      }
      function tileOf(ch, k) {
        const el = h('div', 'bw-tile ' + (JUNG.includes(ch) ? 'v' : 'c'), `<span class="g" lang="ko">${ch}</span>`);
        el.dataset.j = ch;
        el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0'); el.setAttribute('aria-label', 'Letter ' + ch);
        const r = Math.round((Math.random() * 2 - 1) * 8);
        el.style.setProperty('--r', r + 'deg'); el.style.setProperty('--d', (k * 0.05).toFixed(2) + 's');
        const t = { ch, el, r, x: 0, y: 0, used: false, busy: false };
        el.addEventListener('pointerdown', (e) => down(e, t)); el.addEventListener('pointermove', (e) => move(e, t));
        el.addEventListener('pointerup', (e) => up(e, t)); el.addEventListener('pointercancel', (e) => up(e, t, true));
        el.addEventListener('lostpointercapture', (e) => { if (S.drag && S.drag.t === t && S.drag.id === e.pointerId) up(e, t, !S.drag.moved); });
        el.addEventListener('contextmenu', (e) => e.preventDefault());
        el.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); select(t); } });
        E.field.appendChild(el);
        return t;
      }
      function layout() {
        const Wd = E.field.clientWidth, Hd = E.field.clientHeight, idle = S.tiles.filter((t) => !t.used);
        if (!Wd || !Hd || !idle.length) return;
        const { pts, t } = scatter(Wd, Hd, idle.length, window.innerWidth <= 420 ? 56 : 62, 1.08, 8);
        E.field.style.setProperty('--tile', Math.round(t) + 'px');
        idle.forEach((tile, i) => { tile.x = pts[i].x; tile.y = pts[i].y; tile.el.style.left = tile.x.toFixed(1) + 'px'; tile.el.style.top = tile.y.toFixed(1) + 'px'; });
      }
      const nextOf = (b) => (b.done ? null : b.need[b.parts.length + b.incoming] || null);
      const left = (b) => { const r = b.need.slice(); b.parts.concat(b.pend || []).forEach((c) => { const k = r.indexOf(c); if (k >= 0) r.splice(k, 1); }); return r; };
      const takes = (b, ch) => !!b && !b.done && left(b).includes(ch);
      const shown = (b) => { const got = b.need.map(() => null), rest = b.parts.slice(); b.need.forEach((c, k) => { const j = rest.indexOf(c); if (j >= 0) { got[k] = c; rest.splice(j, 1); } }); const n = got.indexOf(null), pre = n < 0 ? got : got.slice(0, n);
        return got.slice(pre.length).some(Boolean) ? got.filter(Boolean).join('') : pre.length === 1 ? pre[0] : compose(pre); };
      function slotAt(x, y) { for (const b of S.blocks) { const r = b.el.getBoundingClientRect(), m = 26; if (x >= r.left - m && x <= r.right + m && y >= r.top - m && y <= r.bottom + m) return b; } return null; }
      function mark(b) { S.blocks.forEach((o) => o.el.classList.toggle('hot', o === b)); }
      function down(e, t) {
        if (S.locked || t.busy || t.used || S.drag) return;
        e.preventDefault();
        try { t.el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        S.drag = { t, id: e.pointerId, sx: e.clientX, sy: e.clientY, dx: 0, dy: 0, moved: false };
        t.el.style.animation = 'none';           // the entrance animation would otherwise hold the piece in place
        t.el.classList.add('lift'); Sound.pop();
      }
      function move(e, t) {
        const d = S.drag; if (!d || d.t !== t || e.pointerId !== d.id) return;
        e.preventDefault();
        d.dx = e.clientX - d.sx; d.dy = e.clientY - d.sy;
        if (!d.moved && Math.hypot(d.dx, d.dy) > 7) { d.moved = true; if (S.sel && S.sel !== t) deselect(); }
        t.el.style.transform = `translate(${d.dx}px,${d.dy}px) rotate(0deg) scale(1.18)`;
        if (d.moved) { const b = slotAt(e.clientX, e.clientY); mark(takes(b, t.ch) ? b : null); }
      }
      function up(e, t, cancel) {
        const d = S.drag; if (!d || d.t !== t || e.pointerId !== d.id) return;
        S.drag = null; mark(null); t.el.classList.remove('lift');
        if (!d.moved && !cancel) { t.el.style.transform = ''; select(t); return; }
        const b = cancel ? null : slotAt(e.clientX, e.clientY);
        if (b && !b.done && !S.locked) { if (takes(b, t.ch)) absorb(t, b, d.dx, d.dy); else reject(t, b, d.dx, d.dy); }
        else home(t, d.dx, d.dy);
      }
      function anim(t, frames, opt) { t.busy = true; const a = t.el.animate(frames, Object.assign({ fill: 'forwards' }, opt)); return new Promise((res) => { a.onfinish = () => { res(); a.cancel(); }; a.oncancel = res; }); }
      function home(t, dx, dy) {
        anim(t, [{ transform: `translate(${dx}px,${dy}px) scale(1.18)` }, { transform: `rotate(${t.r}deg)` }], { duration: 300, easing: 'cubic-bezier(.25,.8,.35,1)' }).then(() => { t.busy = false; t.el.style.transform = ''; });
      }
      function reject(t, b, dx, dy) {
        S.misses++; S.A.wrong(); Sound.error(); { const w = S.words[S.i]; let y = ''; try { y = compose(b.parts.concat(t.ch)); } catch (e) { y = ''; } rvHg('hg-build', w, y || t.ch); }
        b.el.classList.remove('nope'); void b.el.offsetWidth; b.el.classList.add('nope');
        anim(t, [{ transform: `translate(${dx}px,${dy}px) scale(1.18)` }, { transform: `translate(${dx - 8}px,${dy}px) rotate(-6deg) scale(1.1)`, offset: 0.14 }, { transform: `translate(${dx + 7}px,${dy}px) rotate(5deg) scale(1.1)`, offset: 0.28 }, { transform: `rotate(${t.r}deg)` }], { duration: 600, easing: 'ease-out' })
          .then(() => { t.busy = false; t.el.style.transform = ''; });
      }
      function absorb(t, b, dx, dy) {
        if (S.sel === t) deselect();
        b.incoming++; (b.pend = b.pend || []).push(t.ch);
        const a = t.el.getBoundingClientRect(), c = b.el.getBoundingClientRect();
        const tx = dx + (c.left + c.width / 2) - (a.left + a.width / 2), ty = dy + (c.top + c.height / 2) - (a.top + a.height / 2), run = S.run;
        anim(t, [{ transform: `translate(${dx}px,${dy}px) rotate(0deg) scale(${dx || dy ? 1.18 : 1})`, opacity: 1 },
          { transform: `translate(${(dx + tx) / 2}px,${(dy + ty) / 2}px) rotate(0deg) scale(.7)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${tx}px,${ty}px) rotate(0deg) scale(.12)`, opacity: 0 }], { duration: 300, easing: 'cubic-bezier(.55,0,.85,.35)' }).then(() => {
          if (run !== S.run || !L.alive) return;
          t.used = true; t.el.remove();
          b.incoming--; { const k = (b.pend || []).indexOf(t.ch); if (k >= 0) b.pend.splice(k, 1); } b.parts.push(t.ch);
          const cur = b.el.querySelector('.cur'); cur.textContent = shown(b);
          cur.classList.remove('morph'); void cur.offsetWidth; cur.classList.add('morph');
          b.el.classList.remove('gulp'); void b.el.offsetWidth; b.el.classList.add('gulp');
          Sound.merge();
          if (b.parts.length === b.need.length) blockDone(b);
        });
      }
      function deselect() { if (S.sel) S.sel.el.classList.remove('sel'); S.sel = null; }
      function select(t) {
        if (S.locked || t.used || t.busy) return;
        if (S.sel === t) { deselect(); return; }
        deselect(); S.sel = t; t.el.classList.add('sel'); Sound.pop();
      }
      function onSlotTap(b) {
        if (b.done && !S.sel) { if (!S.locked) speak(b.s); return; }
        const t = S.sel; if (!t || S.locked || t.busy) return;
        if (takes(b, t.ch)) absorb(t, b, 0, 0); else { deselect(); reject(t, b, 0, 0); }
      }
      function blockDone(b) {
        b.done = true; b.el.classList.add('done', 'aud'); b.el.setAttribute('aria-label', 'Listen: ' + b.s);
        Sound.syllable();
        const run = S.run;
        S.voice = S.voice.then(() => L.wait(200)).then(() => (run === S.run ? L.guard(speak(b.s, 'blk:' + vid(b))) : null));
        if (S.blocks.every((o) => o.done)) wordDone();
      }
      async function wordDone() {
        S.locked = true; deselect(); S.A.right();
        const run = S.run, w = S.words[S.i];
        S.tiles.forEach((t) => { if (!t.used) { t.el.style.animation = ''; t.el.classList.add('gone'); } });
        await S.voice; if (run !== S.run) return;
        await L.wait(150);
        E.blocks.classList.add('is-word');
        root.querySelector('.bar i').style.width = ((S.i + 1) / S.words.length * 100) + '%';
        if (S.misses === 0) S.clean++;
        Sound.word ? Sound.word() : Sound.success();
        confetti(E.blocks);
        await L.wait(650); if (run !== S.run) return;
        await L.guard(sayWord(w.ko)); if (run !== S.run) return;          // ① Korean, once more
        E.res.querySelector('.ko').textContent = w.ko; E.res.querySelector('.en').textContent = w.en;
        E.instr.hidden = true; E.res.hidden = false;
        await L.wait(220);
        const t0 = Date.now(); const ok = await L.guard(Speech.say(w.en, 'en'));   // ② its meaning in English
        if (!ok) await L.wait(Math.max(0, 900 - (Date.now() - t0)));
        if (run !== S.run) return;
        const cg = HUB.cheer.gate();
        await L.wait(1400); await L.guard(cg); if (run !== S.run) return;
        if (S.i + 1 >= S.words.length) HUB.done(u.home ? 'hg-rv-build' : 'hg-build'), Shell.go(Result, u, { act: 'build', correct: S.clean, total: S.words.length, again: Game, back: u.home, backLabel: u.home ? 'Choose a Game' : undefined });
        else setWord(S.i + 1);
      }
      async function replay() { const w = S.words[S.i]; if (!w) return; await L.guard(sayWord(w.ko)); await L.wait(200); Speech.say(w.en, 'en'); }
      return { id: 'build', mount, unmount };
    })();

    return { Game, scatter, shape: shapeSVG, defs: WOOD_DEFS };
  })();

  /* ═════════ Write Letters: watch the stroke order (arrows), then trace each letter with a finger ═════════
     Strokes are drawn in a 100×100 box for each letter and placed in the block like real Hangul
     (consonant left or top, vowel right or below, batchim at the bottom). Horizontal strokes go left → right,
     vertical strokes top → bottom, ㅇ counterclockwise from the top. */
  const Write = (() => {
    const ring = (cx, cy, rx, ry) => { const p = []; for (let k = 0; k <= 40; k++) { const a = -Math.PI / 2 - (k / 40) * Math.PI * 2; p.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } return p; };
    const STK = {
      'ㄱ': [[[14, 16], [82, 16], [82, 88]]],
      'ㄴ': [[[18, 12], [18, 84], [88, 84]]],
      'ㄷ': [[[16, 16], [84, 16]], [[16, 16], [16, 84], [86, 84]]],
      'ㄹ': [[[16, 12], [82, 12], [82, 48]], [[18, 48], [82, 48]], [[18, 48], [18, 88], [86, 88]]],
      'ㅁ': [[[18, 16], [18, 84]], [[18, 16], [82, 16], [82, 84]], [[18, 84], [82, 84]]],
      'ㅂ': [[[18, 10], [18, 88]], [[82, 10], [82, 88]], [[18, 48], [82, 48]], [[18, 88], [82, 88]]],
      'ㅅ': [[[50, 12], [12, 88]], [[40, 34], [88, 88]]],
      'ㅇ': [ring(50, 50, 34, 36)],
      'ㅈ': [[[14, 14], [80, 14], [16, 88]], [[50, 52], [88, 88]]],
      'ㅊ': [[[50, 2], [50, 16]], [[14, 24], [80, 24], [16, 92]], [[50, 60], [88, 92]]],
      'ㅋ': [[[14, 14], [82, 14], [82, 88]], [[16, 50], [82, 50]]],
      'ㅌ': [[[16, 14], [84, 14]], [[16, 48], [82, 48]], [[16, 14], [16, 86], [86, 86]]],
      'ㅍ': [[[10, 16], [90, 16]], [[34, 16], [34, 84]], [[66, 16], [66, 84]], [[10, 84], [90, 84]]],
      'ㅎ': [[[50, 2], [50, 16]], [[14, 26], [86, 26]], ring(50, 64, 26, 24)],
      'ㅏ': [[[40, 6], [40, 94]], [[40, 50], [82, 50]]],
      'ㅑ': [[[36, 6], [36, 94]], [[36, 36], [80, 36]], [[36, 64], [80, 64]]],
      'ㅓ': [[[18, 50], [60, 50]], [[60, 6], [60, 94]]],
      'ㅕ': [[[18, 36], [62, 36]], [[18, 64], [62, 64]], [[62, 6], [62, 94]]],
      'ㅗ': [[[50, 18], [50, 60]], [[6, 60], [94, 60]]],
      'ㅛ': [[[34, 20], [34, 60]], [[66, 20], [66, 60]], [[6, 60], [94, 60]]],
      'ㅜ': [[[6, 36], [94, 36]], [[50, 36], [50, 84]]],
      'ㅠ': [[[6, 34], [94, 34]], [[34, 34], [34, 82]], [[66, 34], [66, 82]]],
      'ㅡ': [[[6, 50], [94, 50]]],
      'ㅣ': [[[50, 6], [50, 94]]],
      'ㅐ': [[[28, 6], [28, 94]], [[28, 50], [56, 50]], [[72, 6], [72, 94]]],
      'ㅔ': [[[14, 50], [44, 50]], [[44, 6], [44, 94]], [[76, 6], [76, 94]]],
      'ㅒ': [[[26, 6], [26, 94]], [[26, 36], [54, 36]], [[26, 64], [54, 64]], [[72, 6], [72, 94]]],
      'ㅖ': [[[12, 36], [42, 36]], [[12, 64], [42, 64]], [[44, 6], [44, 94]], [[76, 6], [76, 94]]],
      /* vowels that wrap around the consonant: drawn in the whole block (consonant sits top-left) */
      'ㅘ': [[[32, 50], [32, 64]], [[6, 66], [62, 66]], [[76, 4], [76, 96]], [[76, 50], [94, 50]]],
      'ㅙ': [[[30, 50], [30, 64]], [[6, 66], [58, 66]], [[68, 4], [68, 96]], [[68, 50], [82, 50]], [[90, 4], [90, 96]]],
      'ㅚ': [[[32, 50], [32, 64]], [[6, 66], [64, 66]], [[80, 4], [80, 96]]],
      'ㅝ': [[[6, 54], [60, 54]], [[32, 54], [32, 80]], [[64, 66], [78, 66]], [[80, 4], [80, 96]]],
      'ㅞ': [[[6, 54], [56, 54]], [[30, 54], [30, 80]], [[60, 66], [70, 66]], [[72, 4], [72, 96]], [[90, 4], [90, 96]]],
      'ㅟ': [[[6, 58], [64, 58]], [[32, 58], [32, 80]], [[80, 4], [80, 96]]],
      'ㅢ': [[[6, 62], [66, 62]], [[80, 4], [80, 96]]],
    };
    const DBL = { 'ㄲ': 'ㄱ', 'ㄸ': 'ㄷ', 'ㅃ': 'ㅂ', 'ㅆ': 'ㅅ', 'ㅉ': 'ㅈ' };
    Object.keys(DBL).forEach((d) => {
      const b = STK[DBL[d]];
      STK[d] = b.map((s) => s.map(([x, y]) => [4 + x * 0.45, y])).concat(b.map((s) => s.map(([x, y]) => [51 + x * 0.45, y])));
    });
    const REPLAY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v5h5"/></svg>';
    const WRAP = 'ㅘㅙㅚㅝㅞㅟㅢ', FLAT = 'ㅗㅛㅜㅠㅡ', WIDE = 'ㅐㅔㅒㅖ';
    /* the consonant's sound on its own (never the letter's name): ㄱ → 그, ㄴ → 느 … ; a starting ㅇ has no sound */
    const C_SOUND = (c) => (c === 'ㅇ' ? '' : compose([c, 'ㅡ']));
    function cells(syl) {
      const d = decompose(syl), v = d.jung, f = !!d.jong;
      if (WRAP.includes(v)) return f ? { c: [10, 4, 44, 30], v: [0, 0, 100, 62], f: [18, 64, 64, 34] } : { c: [10, 6, 44, 44], v: [0, 0, 100, 100] };
      if (FLAT.includes(v)) return f ? { c: [24, 2, 52, 32], v: [6, 30, 88, 30], f: [18, 62, 64, 34] } : { c: [22, 4, 56, 46], v: [4, 44, 92, 52] };
      if (WIDE.includes(v)) return f ? { c: [4, 4, 40, 52], v: [40, 2, 58, 56], f: [16, 60, 68, 36] } : { c: [2, 12, 42, 76], v: [40, 4, 58, 92] };
      return f ? { c: [6, 4, 46, 52], v: [50, 2, 44, 56], f: [16, 60, 68, 36] } : { c: [4, 10, 50, 80], v: [50, 4, 46, 92] };
    }
    function plan(syl) {        // letters of one block, each with its strokes in block coordinates
      const d = decompose(syl), cl = cells(syl), out = [];
      const put = (j, box, role) => out.push({ j, role, strokes: STK[j].map((s) => s.map(([x, y]) => [box[0] + x * box[2] / 100, box[1] + y * box[3] / 100])) });
      put(d.cho, cl.c, 'c'); put(d.jung, cl.v, 'v'); if (d.jong) put(d.jong, cl.f, 'f');
      return out;
    }
    const dpath = (pts) => 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
    function resample(pts, step) {   // evenly spaced points along a stroke
      const out = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], L0 = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L0 / step));
        for (let k = 1; k <= n; k++) out.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n]);
      }
      return out;
    }
    const len = (pts) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
    /* did the finger follow this stroke, from its start, in the right direction? */
    function judge(stroke, user) {
      if (user.length < 3) return 'short';
      const P = resample(stroke, 2), U = resample(user, 2), d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
      const near = (p, list) => list.reduce((m, q) => Math.min(m, d2(p, q)), 1e9);
      const tOf = (u) => { let bi = 0, bd = 1e9; P.forEach((p, i) => { const dd = d2(u, p); if (dd < bd) { bd = dd; bi = i; } }); return bi / (P.length - 1); };
      const cover = P.filter((p) => near(p, U) < 13).length / P.length;
      const startOk = d2(U[0], P[0]) < 17, endOk = d2(U[U.length - 1], P[P.length - 1]) < 19;
      const ts = [0.25, 0.5, 0.8].map((f) => tOf(U[Math.round(f * (U.length - 1))]));
      const forward = ts[0] <= ts[1] + 0.05 && ts[1] <= ts[2] + 0.05;
      if (!startOk && d2(U[0], P[P.length - 1]) < 17 && len(stroke) > 12) return 'back';
      if (!startOk) return 'start';
      if (!forward) return 'back';
      if (cover < 0.7 || !endOk || len(user) < len(stroke) * 0.55) return 'short';
      return 'ok';
    }
    function items(u) {
      if (u.kind === 'final') return u.finals.map((f) => f.res);
      if (u.kind === 'compare') return u.rows.flatMap((r) => r.slice(1)).filter(Boolean).map((l) => compose([l, 'ㅏ']));
      return soundItems(u).map((x) => x.s);
    }

    const Game = (() => {
      let L, S, root, u, LIST, svg;
      const NS = 'http://www.w3.org/2000/svg';
      const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
      function mount(v, unit) {
        u = unit; LIST = items(u); L = Life(); Progress.start(u.id, 'write');
        Shell.title(u.title); Shell.back(() => Shell.go(Activities, u)); Sound.song('calm');
        S = { i: 0, k: 0, s: 0, run: 0, busy: false, ink: null, pts: [], misses: 0, clean: 0 };
        v.classList.add('scroll');
        v.innerHTML = `<section class="game wr">${progLine()}
          <div class="wr-top"><p class="i-main sr">Watch the arrows. Then trace.</p>
            <div class="wr-goal-row"><button class="wr-goal aud" type="button" lang="ko"></button><button class="pill wr-again" type="button" data-a="again">${REPLAY}<span>Watch Again</span></button></div></div>
          <div class="wr-pad"><svg viewBox="0 0 100 100" aria-hidden="true"></svg></div>
          <p class="fb" aria-live="polite"></p></section>`;
        root = v.firstElementChild; svg = root.querySelector('.wr-pad svg');
        root.querySelector('.wr-goal').addEventListener('click', () => speak(LIST[S.i]));
        root.querySelector('[data-a="again"]').addEventListener('click', () => { if (!S.busy) demo(); });
        const pad = root.querySelector('.wr-pad');
        pad.addEventListener('pointerdown', down); pad.addEventListener('pointermove', move);
        pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
        start(0);
      }
      function unmount() { S.run++; L.end(); closeAtt(S); }
      function start(i) {
        S.i = i; S.k = 0; S.s = 0; S.misses = 0; S.run++;
        const syl = LIST[i], n = LIST.length;
        S.plan = plan(syl);
        closeAtt(S); S.A = HUB.attempt({ game: 'hg-write', cid: u.id + ':' + syl, kind: 'build', timer: false, why: 'Hangul · Write Letters' });
        root.querySelector('.p-txt').textContent = `${i + 1}/${n}`;
        root.querySelector('.bar i').style.width = (i / n * 100) + '%';
        const g = root.querySelector('.wr-goal'); g.textContent = syl; g.setAttribute('aria-label', 'Listen: ' + syl);
        g.classList.remove('in'); void g.offsetWidth; g.classList.add('in');
        const fb = root.querySelector('.fb'); fb.textContent = ''; fb.className = 'fb';
        svg.replaceChildren();
        el('path', { d: 'M50 2V98M2 50H98', class: 'wr-grid' }, svg);
        S.plan.forEach((let_) => { let_.paths = let_.strokes.map((s) => el('path', { d: dpath(s), class: 'wr-guide' }, svg)); });
        S.layer = el('g', {}, svg);
        S.dot = el('g', { class: 'wr-dot' }, svg); el('circle', { cx: 0, cy: 0, r: 4.6 }, S.dot); S.dotN = el('text', { x: 0, y: 0.4 }, S.dot);
        S.dot.style.display = 'none';
        L.later(() => speak(syl), 350);
        L.later(demo, 1000);
      }
      async function demo() {     // arrows show the strokes of the current letter, one by one
        const run = ++S.run, let_ = S.plan[S.k];
        if (!let_) return;
        S.busy = true; S.dot.style.display = 'none';
        for (let s = S.s; s < let_.strokes.length; s++) {
          const pts = let_.strokes[s], p = el('path', { d: dpath(pts), class: 'wr-demo' }, S.layer), Lp = p.getTotalLength();
          p.style.strokeDasharray = Lp + ' ' + Lp; p.style.strokeDashoffset = Lp;
          const head = el('path', { d: 'M-4.5 -3.6L4 0L-4.5 3.6Z', class: 'wr-head' }, S.layer);
          const t0 = performance.now(), dur = Math.max(520, Lp * 9);
          await new Promise((res) => {
            const f = (now) => {
              if (run !== S.run || !L.alive) { res(); return; }
              const t = Math.min(1, (now - t0) / dur), at = Lp * t, q = p.getPointAtLength(at), q2 = p.getPointAtLength(Math.min(Lp, at + 0.6)), q1 = p.getPointAtLength(Math.max(0, at - 0.6));
              p.style.strokeDashoffset = Lp - at;
              head.setAttribute('transform', `translate(${q.x} ${q.y}) rotate(${Math.atan2(q2.y - q1.y, q2.x - q1.x) * 180 / Math.PI})`);
              if (t < 1) requestAnimationFrame(f); else res();
            };
            requestAnimationFrame(f);
          });
          if (run !== S.run) return;
          head.remove();
          await L.wait(160);
        }
        if (run !== S.run) return;
        await L.wait(300);
        S.layer.querySelectorAll('.wr-demo').forEach((x) => x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }));
        await L.wait(260);
        if (run !== S.run) return;
        S.layer.replaceChildren();
        S.busy = false;
        ready();
      }
      function ready() {          // show the green start dot of the next stroke
        const let_ = S.plan[S.k]; if (!let_) return;
        const p0 = let_.strokes[S.s][0];
        S.dot.setAttribute('transform', `translate(${p0[0]} ${p0[1]})`); S.dotN.textContent = String(S.s + 1);
        S.dot.style.display = '';
        let_.paths.forEach((p, i) => p.classList.toggle('next', i === S.s));
      }
      function at(e) { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100]; }
      function down(e) {
        if (S.busy || !S.plan[S.k] || S.ink) return;
        e.preventDefault();
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        S.id = e.pointerId; S.pts = [at(e)];
        S.ink = el('path', { d: dpath(S.pts), class: 'wr-ink' }, svg);
      }
      function move(e) {
        if (!S.ink || e.pointerId !== S.id) return;
        e.preventDefault();
        const p = at(e), q = S.pts[S.pts.length - 1];
        if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.8) { S.pts.push(p); S.ink.setAttribute('d', dpath(S.pts)); }
      }
      function up(e) {
        if (!S.ink || e.pointerId !== S.id) return;
        const ink = S.ink, pts = S.pts; S.ink = null;
        const let_ = S.plan[S.k], fb = root.querySelector('.fb'), r = judge(let_.strokes[S.s], pts);
        if (r === 'ok') {
          ink.remove();
          let_.paths[S.s].classList.remove('next'); let_.paths[S.s].classList.add('done', 'r-' + let_.role);
          fb.textContent = ''; fb.className = 'fb';
          Sound.pop();
          S.s++;
          if (S.s >= let_.strokes.length) letterDone(); else ready();
        } else {
          S.misses++;
          ink.animate([{ opacity: 0.9 }, { opacity: 0 }], { duration: 420, fill: 'forwards' }).onfinish = () => ink.remove();
          fb.textContent = r === 'back' ? 'Follow the arrow.' : r === 'start' ? 'Start at the green dot.' : 'Try again.';
          fb.className = 'fb no';
          Sound.error();
        }
      }
      async function letterDone() {
        const run = S.run, let_ = S.plan[S.k];
        S.dot.style.display = 'none'; S.busy = true;
        const say = let_.role === 'c' ? C_SOUND(let_.j) : let_.role === 'v' ? compose(['ㅇ', let_.j]) : '';
        Sound.syllable();
        if (say) await L.guard(speak(say)); else await L.wait(350);
        if (run !== S.run) return;
        S.k++; S.s = 0; S.busy = false;
        if (S.k < S.plan.length) { await L.wait(200); if (run === S.run) demo(); return; }
        // the whole block is written
        if (S.A) S.A.right();
        const fb = root.querySelector('.fb'); fb.textContent = 'Nice!'; fb.className = 'fb ok';
        if (S.misses === 0) S.clean++;
        root.querySelector('.bar i').style.width = ((S.i + 1) / LIST.length * 100) + '%';
        root.querySelector('.wr-pad').classList.remove('won'); void root.offsetWidth; root.querySelector('.wr-pad').classList.add('won');
        Sound.success();
        await L.wait(250);
        await L.guard(speak(LIST[S.i]));
        await L.wait(900);
        if (run !== S.run) return;
        if (S.i + 1 >= LIST.length) Shell.go(Result, u, { act: 'write', correct: S.clean, total: LIST.length, again: Game });
        else start(S.i + 1);
      }
      return { id: 'write', mount, unmount };
    })();

    return { Game, STK, plan, judge, items };
  })();

  /* ═════════ Total Review: every word from the class list (한글 1-1 … 3-2) in three games.
     Jamo Game = the wooden-letter Build game with these words; Syllable Game and Word Rain come from the class vocabulary app. ═════════ */
  const Review = (() => {
    const KEY = 'lrh-review-set', ALL = REVIEW.flatMap((g) => g.words), GAME_IDS = ['build', 'syl', 'meaning', 'rain'];
    let pick = store.get(KEY) || 'all';
    if (pick !== 'all' && !REVIEW.some((g) => g.id === pick)) pick = 'all';
    const wordsOf = () => (pick === 'all' ? ALL : REVIEW.find((g) => g.id === pick).words);
    const plain = (t) => hsylls(t).join('');
    const unit = () => ({ id: 'review', title: 'Total Review', words: wordsOf(), home: Home });
    const overall = () => { const v = GAME_IDS.map((a) => Progress.get('review', a)); return v.every((x) => x === 2) ? 2 : v.some((x) => x > 0) ? 1 : 0; };
    const RAIN_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 15a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 17.7 8 3.6 3.6 0 0 1 17 15H7z"/><path d="M8 18.5 7 21M12.5 18.5l-1 2.5M17 18.5l-1 2.5"/></svg>';
    const GAMES = [
      { id: 'build', name: 'Jamo Game', desc: 'Drag letters to build each word.', icon: () => ACTS.find((a) => a.id === 'build').icon },
      { id: 'syl', name: 'Picture Game', desc: 'Match the word with the picture.', icon: () => ACTS.find((a) => a.id === 'word').icon },
      { id: 'meaning', name: 'Check the Meaning', desc: 'Match the word with the meaning.', icon: () => ACTS.find((a) => a.id === 'word').icon },
      { id: 'rain', name: 'Word Rain', desc: 'Type the falling words before they land.', icon: () => RAIN_IC },
    ];

    /* ───────── Total Review: choose words, then a game ───────── */
    const Home = {
      id: 'review',
      mount(v) {
        Shell.title('Total Review'); Shell.back(() => Shell.go(Units)); Sound.song('calm');
        v.classList.add('scroll');
        const wrap = h('section', 'list rv', `<h2 class="h-title">Choose a Game</h2><p class="h-sub">Words from class. Pick the words, then a game.</p>
          <div class="rv-sets" role="group" aria-label="Words"></div><div class="act-list"></div>
          <h3 class="rv-h">Words <span class="rv-n"></span></h3><div class="rv-words"></div>`);
        const sets = wrap.querySelector('.rv-sets'), list = wrap.querySelector('.act-list'), grid = wrap.querySelector('.rv-words');
        [{ id: 'all', label: 'All' }].concat(REVIEW.map((g) => ({ id: g.id, label: g.id }))).forEach((o) => {
          const b = h('button', 'rv-set', o.label);
          b.type = 'button'; b.dataset.set = o.id;
          b.addEventListener('click', () => { pick = o.id; store.set(KEY, pick); Sound.tap(); paint(); });
          sets.appendChild(b);
        });
        list.className = 'ggrid';
        list.innerHTML = [['build', 'jamo'], ['syl', 'syllable'], ['meaning', 'build'], ['rain', 'rain']].map(([id, kind]) => HUB.gameCard(kind, { status: Progress.get('review', id), attrs: `data-game="${id}"` })).join('') + HUB.gameCard('connect', { attrs: 'data-game="connect"' }) + HUB.gameCard('beat', { attrs: 'data-game="beat"' }) + HUB.gameCard('say', { attrs: 'data-game="say"' });
        list.querySelectorAll('.gcard').forEach((c) => c.addEventListener('click', () => {
          const id = c.dataset.game, ws = wordsOf(); if (!ws.length) return;
          if (id === 'beat') { HUB.beat({ id: 'review-' + pick, title: 'Total Review' + (pick === 'all' ? '' : ' ' + pick), words: connectWords(ws) }); return; }
          if (id === 'say') { HUB.say({ id: 'review-' + pick, title: 'Total Review' + (pick === 'all' ? '' : ' ' + pick), words: connectWords(ws) }); return; }
          if (id === 'connect') HUB.connect({ id: 'review-' + pick, title: 'Total Review' + (pick === 'all' ? '' : ' ' + pick), words: connectWords(ws) });
          else if (id === 'meaning') { Progress.start('review', 'meaning'); const mw = connectWords(ws).filter((w) => w.en); HUB.meaning({ id: 'review-' + pick, title: 'Total Review', words: mw, game: 'hg-meaning', cap: 12, backLabel: 'Choose a Game', done: () => Progress.done('review', 'meaning'),
            decoys: (ko) => { const ans = hsylls(ko); return shuffle([...new Set(ws.flatMap((w) => hsylls(w.ko)))].filter((c) => !ans.includes(c))).slice(0, 2); } }); }
          else if (id === 'syl') { Progress.start('review', 'syl'); HUB.syllable({ id: 'review-' + pick, title: 'Total Review', words: connectWords(ws), game: 'hg-syl', cap: 12, backLabel: 'Choose a Game', done: () => Progress.done('review', 'syl'),
            decoys: (ko) => { const ans = hsylls(ko); return listenSafe(shuffle([...new Set(ws.flatMap((w) => hsylls(w.ko)))].filter((c) => !ans.includes(c))), ans).slice(0, 2); } }); }
          else Shell.go({ build: Build.Game, rain: RainGame }[id], unit());
        }));
        HUB.artWatch(list);
        function paint() {
          sets.querySelectorAll('.rv-set').forEach((b) => { const on = b.dataset.set === pick; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
          const ws = wordsOf();
          wrap.querySelector('.rv-n').textContent = '(' + ws.length + ')';
          list.querySelectorAll('.gcard').forEach((c) => { c.disabled = !ws.length; });
          grid.replaceChildren(...ws.map((w) => {
            const c = h('button', 'rv-word aud', `<span class="rv-pic">${artHTML(w.art)}</span><b lang="ko">${w.ko}</b><span class="rv-en">${w.en}</span>`);
            c.type = 'button'; c.setAttribute('aria-label', 'Listen: ' + w.ko);
            c.addEventListener('click', async () => { grid.querySelectorAll('.rv-word').forEach((x) => x.classList.toggle('on', x === c)); if (await sayWord(w.ko)) Speech.say(w.en, 'en'); });
            return c;
          }));
        }
        paint();
        v.appendChild(wrap);
      },
    };

    /* ═════════ Syllable Game: hear the word, tap the scattered blocks in order ═════════ */
    const SylGame = (() => {
      let L, u, S, E, ro;
      const ROUND = 12, DECOYS = 2;
      function mount(v, unit) {
        u = unit; L = Life(); Progress.start(u.id, 'syl');
        Shell.title(u.title); Shell.back(() => Shell.go(Home)); Sound.song('uke');
        v.classList.add('scroll');
        S = { order: HUB.deck(u.words, ROUND), idx: 0, word: null, tiles: [], slots: [], sel: [], flying: 0, locked: false, run: 0, t: 64, s: 64, fw: 0, fh: 0, clean: 0, miss: false };
        v.innerHTML = `<section class="game sy">${progLine()}
          <div class="sy-top"><div class="bw-pic sy-pic aud" role="button" tabindex="0"></div>
            <div class="sy-answer"><div class="sy-slots"></div><p class="sy-meaning" aria-live="polite"></p></div>
            <p class="i-sub sy-instr sr">Listen. Tap the blocks in order.</p></div>
          <div class="sy-field"></div></section>`;
        const root = v.firstElementChild;
        E = { root, pic: root.querySelector('.sy-pic'), slots: root.querySelector('.sy-slots'), meaning: root.querySelector('.sy-meaning'), field: root.querySelector('.sy-field'), instr: root.querySelector('.sy-instr') };
        E.pic.addEventListener('click', () => { if (S.word) sayWord(S.word.ko); });
        if ('ResizeObserver' in window) { ro = new ResizeObserver(() => L.later(() => { if (Math.abs(E.field.clientWidth - S.fw) > 8 || Math.abs(E.field.clientHeight - S.fh) > 8) layoutTiles(); }, 120)); ro.observe(E.field); }
        setQuestion(0);
      }
      function unmount() { S.run++; L.end(); if (ro) ro.disconnect(); closeAtt(S); }

      function buildTiles(word) {
        const ans = hsylls(word.ko);
        const all = [...new Set(u.words.flatMap((w) => hsylls(w.ko)))].filter((c) => !ans.includes(c));
        const related = shuffle([...new Set(u.words.filter((w) => w !== word && hsylls(w.ko).some((c) => ans.includes(c))).flatMap((w) => hsylls(w.ko)))].filter((c) => !ans.includes(c)));
        const decoys = RecSyl.pick(listenSafe(related.slice(0, 1).concat(shuffle(all.slice())), ans), ans, DECOYS);      // 68단계: 녹음 있는 음절만   // 정답 블록과 소리가 같은 블록(개/게)은 넣지 않음
        return shuffle(ans.concat(decoys));
      }
      function layoutTiles() {
        const Wd = E.field.clientWidth, Hd = E.field.clientHeight;
        if (!Wd || !Hd || !S.tiles.length) return;
        S.fw = Wd; S.fh = Hd;
        const base = Math.sqrt((Wd * Hd) / (S.tiles.length * 3.2));
        const { pts, t } = Build.scatter(Wd, Hd, S.tiles.length, Math.max(52, Math.min(76, base)), 1.12, 12);
        S.t = Math.round(t);
        const nS = S.slots.length, extra = S.word.toks.filter((x) => !x.s).length * 0.4, Wr = E.root.clientWidth || 340, sg = nS >= 5 ? 6 : 10;
        S.s = Math.round(Math.min(Math.max(56, Math.min(74, S.t * 1.04)), (Wr - 4 - (nS - 1) * sg) / (nS + extra)));
        E.slots.style.gap = sg + 'px';
        E.root.style.setProperty('--t', S.t + 'px');
        E.root.style.setProperty('--s', S.s + 'px');
        S.tiles.forEach((tile, i) => { tile.x = pts[i].x; tile.y = pts[i].y; tile.el.style.left = tile.x.toFixed(1) + 'px'; tile.el.style.top = tile.y.toFixed(1) + 'px'; });
      }
      function setQuestion(i) {
        S.run++;
        const w = S.order[i];
        S.idx = i; S.word = Object.assign({}, w, { toks: sylls(w.ko).map((c) => (isSyl(c) ? { s: c } : { p: c })) });
        S.sel = []; S.flying = 0; S.locked = false; S.miss = false; S.voice = Promise.resolve();
        closeAtt(S); S.A = HUB.attempt({ game: 'hg-syl', cid: 'review:' + w.ko, kind: 'build', bar: E.root.querySelector('.prog') });
        const n = S.order.length;
        E.root.querySelector('.p-txt').textContent = `${i + 1}/${n}`;
        E.root.querySelector('.bar i').style.width = (i / n * 100) + '%';
        E.pic.innerHTML = artHTML(w.art); E.pic.setAttribute('aria-label', 'Listen: ' + w.ko);
        E.slots.replaceChildren(); E.slots.classList.remove('shake');
        S.slots = [];
        S.word.toks.forEach((tk) => {
          if (!tk.s) { E.slots.appendChild(h('span', tk.p === ' ' ? 'sy-gap' : 'sy-punct', tk.p === ' ' ? '' : tk.p)); return; }
          const el = h('div', 'sy-slot'); E.slots.appendChild(el); S.slots.push(el);
        });
        E.meaning.textContent = ''; E.meaning.classList.remove('show'); E.instr.hidden = false;
        E.field.replaceChildren();
        E.field.classList.add('placing');
        S.tiles = buildTiles(w).map((ch, idx) => {
          const el = h('button', 'sy-tile', `<span>${ch}</span>`);
          el.type = 'button'; el.lang = 'ko'; el.setAttribute('aria-label', 'Block ' + ch);
          const r = Math.round((Math.random() * 2 - 1) * 60) / 10;
          el.style.setProperty('--r', r + 'deg');
          el.style.setProperty('--d', (idx * 45) + 'ms');
          el.addEventListener('click', () => pick(idx));
          E.field.appendChild(el);
          return { ch, el, r, used: false, x: 0, y: 0 };
        });
        layoutTiles();
        void E.field.offsetWidth;
        E.field.classList.remove('placing');
        L.later(() => S.A.start(sayWord(w.ko), audioBroken), 420);
      }
      function fly(ch, from, to, sizeFrom, sizeTo, r0, r1) {
        const f = h('div', 'flyer sy-flyer', `<span>${ch}</span>`);
        f.style.left = (from.x - sizeFrom / 2) + 'px'; f.style.top = (from.y - sizeFrom / 2) + 'px';
        f.style.width = f.style.height = sizeFrom + 'px'; f.style.fontSize = (sizeFrom * 0.46) + 'px';
        $('flyLayer').appendChild(f);
        const dx = to.x - from.x, dy = to.y - from.y, k = sizeTo / sizeFrom;
        const a = f.animate([
          { transform: `translate(0px,0px) rotate(${r0}deg) scale(1)` },
          { transform: `translate(${dx}px,${dy}px) rotate(${r1}deg) scale(${k})` },
        ], { duration: 300, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
        return new Promise((res) => { const end = () => { f.remove(); res(); }; a.onfinish = end; a.oncancel = end; });
      }
      function refreshLast() {
        S.slots.forEach((slot, k) => {
          const chip = slot.firstElementChild;
          if (!chip) return;
          const last = !S.locked && S.flying === 0 && k === S.sel.length - 1;
          chip.classList.toggle('last', last);
          chip.tabIndex = last ? 0 : -1;
          chip.setAttribute('aria-label', last ? 'Take back ' + chip.textContent : chip.textContent);
        });
      }
      function setUsed(tile, used) { tile.used = used; tile.el.classList.toggle('used', used); tile.el.tabIndex = used ? -1 : 0; }
      function pick(i) {
        if (S.locked) return;
        const tile = S.tiles[i], n = S.slots.length;
        if (!tile || tile.used || S.sel.length >= n) return;
        const k = S.sel.length, slot = S.slots[k];
        const from = centerOf(tile.el), to = centerOf(slot);
        setUsed(tile, true); S.sel.push(i);
        slot.classList.add('rsv');
        S.flying++; refreshLast();
        Sound.tap();
        const run = S.run;
        fly(tile.ch, from, to, S.t, S.s, tile.r, 0).then(() => {
          if (run !== S.run || !L.alive) return;
          S.flying--;
          if (S.sel[k] === i) {
            S.voice = S.voice.then(() => (run === S.run && L.alive ? L.guard(speak(tile.ch, 'blk:' + vid(tile))) : null));     // each block, as it is put in
            const chip = h('button', 'sy-chip', tile.ch);
            chip.type = 'button'; chip.lang = 'ko';
            chip.addEventListener('click', () => undo(k));
            slot.replaceChildren(chip);
          }
          refreshLast();
          if (S.sel.length === n && S.flying === 0 && !S.locked) check();
        });
      }
      function undo(k) {
        if (S.locked || S.flying || k !== S.sel.length - 1) return;
        const i = S.sel.pop(), tile = S.tiles[i], slot = S.slots[k];
        const fb = E.field.getBoundingClientRect(), from = centerOf(slot);
        slot.replaceChildren(); slot.classList.remove('rsv');
        S.flying++; refreshLast();
        Sound.back();
        const run = S.run;
        fly(tile.ch, from, { x: fb.left + tile.x, y: fb.top + tile.y }, S.s, S.t, 0, tile.r).then(() => {
          if (run !== S.run || !L.alive) return;
          S.flying--; setUsed(tile, false); refreshLast();
        });
      }
      async function check() {
        S.locked = true; refreshLast();
        const run = S.run, w = S.word;
        const guess = S.sel.map((i) => S.tiles[i].ch).join('');
        if (guess === plain(w.ko)) {
          S.slots.forEach((s, k) => { s.style.setProperty('--i', k); s.classList.add('right'); });
          E.root.querySelector('.bar i').style.width = ((S.idx + 1) / S.order.length * 100) + '%';
          S.A.right();
          if (!S.miss) S.clean++;
          Sound.success();
          await S.voice; if (run !== S.run) return;
          await L.wait(300); if (run !== S.run) return;
          await L.guard(sayWord(w.ko)); if (run !== S.run) return;      // ① Korean
          E.instr.hidden = true; E.meaning.textContent = w.en; E.meaning.classList.add('show');
          const shownAt = performance.now();
          await L.wait(220);
          await L.say(w.en, 'en'); if (run !== S.run) return;           // ② English
          const cg = HUB.cheer.gate();
          await L.wait(Math.max(900, 1900 - (performance.now() - shownAt))); await L.guard(cg); if (run !== S.run) return;
          if (S.idx + 1 >= S.order.length) { HUB.done('hg-syl'), Shell.go(Result, u, { act: 'syl', correct: S.clean, total: S.order.length, again: SylGame, back: Home, backLabel: 'Choose a Game' }); return; }
          setQuestion(S.idx + 1);
        } else {
          S.miss = true; S.A.wrong(); rvHg('hg-syl', w, guess);
          S.slots.forEach((s) => s.classList.add('wrong'));
          E.slots.classList.remove('shake'); void E.slots.offsetWidth; E.slots.classList.add('shake');
          Sound.fail();
          await L.wait(800);
          if (run !== S.run) return;
          E.slots.classList.remove('shake');
          const fb = E.field.getBoundingClientRect(), jobs = [];
          for (let k = S.sel.length - 1, j = 0; k >= 0; k--, j++) {
            const tile = S.tiles[S.sel[k]], slot = S.slots[k];
            jobs.push(L.wait(j * 70).then(() => {
              const from = centerOf(slot);
              slot.replaceChildren(); slot.classList.remove('wrong', 'rsv');
              return fly(tile.ch, from, { x: fb.left + tile.x, y: fb.top + tile.y }, S.s, S.t, 0, tile.r).then(() => { if (run === S.run) setUsed(tile, false); });
            }));
          }
          await L.guard(Promise.all(jobs));
          if (run !== S.run) return;
          S.sel = []; S.locked = false; refreshLast();
        }
      }
      return { id: 'syl', mount, unmount };
    })();

    /* ═════════ Word Rain: type a falling word before it lands (Korean keyboard + Enter) ═════════ */
    const RainGame = (() => {
      const CFG = { spawnEvery: 4000, fallTime: 36000, points: 10, doneAt: 10 };
      const C = { sayKoAt: 120, koHold: 850, flipOut: 150, flipIn: 240, showEnglish: 1000, popTime: 460, landTime: 420, edge: 12, topInset: 10, bottomInset: 10, gap: 12, retry: 120 };
      let L, u, words, E, S, ro, raf = 0, Wd = 0, Hd = 0, lanes = [], voiceTok = 0, btnPause, btnRestart, scoreEl;
      function mount(v, unit) {
        u = unit; L = Life();
        words = u.words.map((w) => ({ ko: w.ko.normalize('NFC'), key: plain(w.ko), en: w.en }));
        Shell.title(u.title); Shell.back(() => Shell.go(Home)); Sound.song('rain');
        btnPause = iconBtn(ICON.pause, 'Pause'); btnRestart = iconBtn(ICON.restart, 'Restart');
        btnPause.disabled = btnRestart.disabled = true;
        Shell.tools(btnPause, btnRestart);
        const sc = h('div', 'score rv-score', 'Words <b>0</b><small></small>'); scoreEl = sc.querySelector('b'); Shell.sub(sc);
        v.innerHTML = `<div class="rn"><div class="rn-play"><div class="rn-floor" aria-hidden="true"></div><div class="rn-stage" aria-hidden="true"></div>
          <div class="rn-over start"><div class="rn-how"><p>Words fall from the top.<br>Type each word in Korean and press Enter<br>before it reaches the bottom.</p><button class="cta" type="button">Start</button></div></div>
          <div class="rn-over dim pause" hidden><button class="cta" type="button">Continue</button></div></div>
          <form class="rn-input" autocomplete="off" novalidate><div class="rn-field"><input type="text" lang="ko" inputmode="text" enterkeyhint="enter" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Type the word, then press Enter" aria-label="Type the word" disabled></div></form></div>`;
        const root = v.firstElementChild;
        E = { root, play: root.querySelector('.rn-play'), stage: root.querySelector('.rn-stage'), start: root.querySelector('.start'), pause: root.querySelector('.pause'), form: root.querySelector('form'), field: root.querySelector('.rn-field'), input: root.querySelector('input') };
        S = { phase: 'ready', t: 0, nextSpawn: 0, last: performance.now(), score: 0, hits: 0, cards: [], deck: [], lastLane: -1 };
        E.start.querySelector('button').addEventListener('click', begin);
        E.pause.querySelector('button').addEventListener('click', resume);
        btnPause.addEventListener('click', () => (S.phase === 'paused' ? resume() : pause()));
        btnRestart.addEventListener('click', begin);
        for (const b of [btnPause, btnRestart]) b.addEventListener('mousedown', (e) => e.preventDefault());
        E.play.addEventListener('pointerdown', (e) => { if (S.phase === 'running' && !e.target.closest('button')) L.later(focusInput, 0); });
        L.on(document, 'keydown', (e) => { if (e.key !== 'Escape' || e.isComposing) return; if (S.phase === 'running') pause(); else if (S.phase === 'paused') resume(); });
        L.on(document, 'visibilitychange', () => { if (document.hidden) pause(); });
        wireInput(); if (window.OSK) window.OSK.rain(E, 'ko');      // 218단계: 휴대폰 자판 대신 화면 자판
        if ('ResizeObserver' in window) { ro = new ResizeObserver(measure); ro.observe(E.stage); }
        measure();
        raf = requestAnimationFrame(frame);
      }
      function unmount() {
        L.end(); cancelAnimationFrame(raf); raf = 0; if (ro) ro.disconnect();
        if (HROOT.activeElement === E.input) E.input.blur();
        S.phase = 'gone'; Sound.setActive(true); S.cards.forEach((c) => c.A && c.A.close());
      }

      const clampX = (cx, w) => Math.max(C.edge, Math.min(cx - w / 2, Wd - C.edge - w));
      const travel = (c) => Math.max(0, Hd - c.h - C.topInset - C.bottomInset);
      const yOf = (c) => (c.state === 'fall' || c.state === 'landed') ? C.topInset + c.p * travel(c) : c.y;
      function fitCard(c) {
        c.card.style.fontSize = '';
        let w = c.el.offsetWidth;
        const max = Wd - C.edge * 2;
        if (w > max && w > 0) { c.card.style.fontSize = 'calc(var(--word) * ' + (max / w).toFixed(3) + ')'; w = c.el.offsetWidth; }
        c.w = w; c.h = c.el.offsetHeight;
      }
      function measure() {
        const r = E.stage.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const oldW = Wd;
        Wd = r.width; Hd = r.height;
        let size = Wd >= 760 ? 30 : Wd >= 540 ? 27 : Wd >= 400 ? 24 : 22;
        if (Hd < 320) size = Math.min(size, 21);
        E.play.style.setProperty('--word', size + 'px');
        E.play.style.setProperty('--en-max', Math.max(120, Math.min(Wd - C.edge * 2 - 44, 240)) + 'px');
        const n = Math.max(3, Math.min(7, Math.round(Wd / 130)));
        lanes = Array.from({ length: n }, (_, i) => (i + 0.5) * Wd / n);
        for (const c of S.cards) {
          if (oldW && oldW !== Wd) c.cx *= Wd / oldW;
          fitCard(c);
          c.x = clampX(c.cx, c.w);
          if (c.state === 'hit') c.y = Math.max(C.topInset, Math.min(c.y, Hd - c.h - C.bottomInset));
        }
        render();
      }
      function render() { for (const c of S.cards) c.el.style.transform = 'translate3d(' + c.x.toFixed(2) + 'px,' + yOf(c).toFixed(2) + 'px,0)'; }
      function drawWord() {
        const onScreen = new Set(S.cards.map((c) => c.word.key));
        const i = S.deck.findIndex((w) => !onScreen.has(w.key));     // 이 판의 문제 묶음에서만 (다 쓰면 더 내지 않음)
        return i >= 0 ? S.deck.splice(i, 1)[0] : null;
      }
      function resolved() {       // 맞히거나 바닥에 닿으면 그 문제는 끝. 묶음을 다 풀면 결과 화면
        S.out++; scoreEl.nextElementSibling.textContent = ' · ' + S.out + '/' + S.total;
        if (S.out >= S.total && !S.ending) { S.ending = true; L.later(() => { if (S.phase === 'gone') return; S.phase = 'done'; voiceTok++; if (HROOT.activeElement === E.input) E.input.blur(); HUB.done('hg-rain'); Shell.go(Result, u, { act: 'rain', correct: S.clean, total: S.total, again: RainGame, back: Home, backLabel: 'Choose a Game' }); }, 2600); }
      }
      function wrongTyped(val) {  // 틀린 철자: 떨어지는 단어 가운데 가장 비슷한 단어의 오답 (문제당 한 번만 −1)
        if (S.cards.some((o) => o.state !== 'fall' && o.word.key === val)) return;      // 방금 바닥에 닿았거나 이미 맞힌 단어를 한발 늦게 친 것: 또 깎지 않음
        const fall = S.cards.filter((o) => o.state === 'fall').sort((a, b) => b.p - a.p);
        const c = fall[HUB.nearest(val, fall.map((o) => o.word.key))];
        Sound.error();
        if (!c) return;
        c.miss = true;
        c.el.classList.remove('nope'); void c.el.offsetWidth; c.el.classList.add('nope');
        if (c.A) c.A.wrong();
        rvHg('hg-rain', c.word.ko ? c.word : { ko: c.word.key, en: c.word.en, art: c.word.art }, val);
      }
      function isFree(x, y, w, hh) {
        for (const o of S.cards) { const oy = yOf(o); if (x < o.x + o.w + C.gap && x + w + C.gap > o.x && y < oy + o.h + C.gap && y + hh + C.gap > oy) return false; }
        return true;
      }
      function spawn() {
        if (!Wd || !Hd || !lanes.length) return false;
        const word = drawWord();
        if (!word) return false;
        const el = h('div', 'rn-word'), card = h('div', 'rn-card'), txt = h('span', 'ko', word.ko);
        txt.lang = 'ko';
        card.appendChild(txt); el.appendChild(card);
        el.style.visibility = 'hidden';
        E.stage.appendChild(el);
        const c = { word, el, card, txt, state: 'fall', p: 0, x: 0, cx: 0, y: 0, w: 0, h: 0, at: 0 };
        fitCard(c);
        const order = shuffle(lanes.map((_, i) => i)).sort((a, b) => (a === S.lastLane) - (b === S.lastLane));
        for (const i of order) {
          const x = clampX(lanes[i], c.w);
          if (isFree(x, C.topInset, c.w, c.h)) {
            c.cx = lanes[i]; c.x = x; S.lastLane = i; S.cards.push(c);
            c.A = HUB.attempt({ game: 'hg-rain', cid: 'review:' + word.key, kind: 'rain', timer: false });
            el.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + C.topInset + 'px,0)';
            el.style.visibility = '';
            return true;
          }
        }
        el.remove(); S.deck.unshift(word);
        return false;
      }
      function update(dt) {
        const tFlip = C.koHold, tEn = tFlip + C.flipOut, tPop = tEn + C.flipIn + C.showEnglish;
        for (let i = S.cards.length - 1; i >= 0; i--) {
          const c = S.cards[i];
          if (c.state === 'fall') {
            c.p += dt / CFG.fallTime;
            if (c.p >= 1) { c.p = 1; land(c); }
          } else if (c.state === 'hit') {
            const e = S.t - c.at;
            if (!c.saidKo && e >= C.sayKoAt) {
              c.saidKo = true;
              const my = ++voiceTok; c.tok = my;
              L.guard(sayWord(c.word.ko)).then(() => { c.koDone = true; if (c.enWanted && my === voiceTok) Speech.say(c.word.en, 'en'); });
            }
            if (!c.flipped && e >= tFlip) { c.flipped = true; c.card.classList.remove('pulse'); c.card.classList.add('flip-out'); }
            if (!c.swapped && e >= tEn) toEnglish(c);
            if (!c.popped && e >= tPop) popCard(c);
            if (c.popped && e >= tPop + C.popTime) { c.el.remove(); S.cards.splice(i, 1); }
          } else if (c.state === 'landed') {
            if (S.t - c.at >= C.landTime) { c.el.remove(); S.cards.splice(i, 1); }
          }
        }
      }
      function land(c) {
        c.state = 'landed'; c.at = S.t; if (c.A) c.A.miss(); resolved();
        c.el.classList.add('landed');
        const r = h('span', 'ripple');
        r.style.left = (c.x + c.w / 2).toFixed(1) + 'px';
        E.stage.appendChild(r);
        r.addEventListener('animationend', () => r.remove(), { once: true });
      }
      function solve(c) {
        c.y = yOf(c); c.state = 'hit'; c.at = S.t; if (c.A) c.A.right();
        c.el.classList.add('hit'); c.card.classList.add('pulse');
        S.score += CFG.points; S.hits++;
        if (!c.miss) S.clean++;       // 결과 화면의 correct = 철자를 틀리지 않고 제때 친 단어
        resolved();
        scoreEl.textContent = String(S.hits);
        scoreEl.classList.remove('bump'); void scoreEl.offsetWidth; scoreEl.classList.add('bump');
        c.el.appendChild(h('span', 'plus', '✓'));
        Sound.bloop();
      }
      function toEnglish(c) {
        c.swapped = true;
        const oldW = c.w, oldH = c.h;
        c.card.style.minWidth = oldW + 'px'; c.card.style.minHeight = oldH + 'px';
        c.txt.className = 'en'; c.txt.lang = 'en'; c.txt.textContent = c.word.en;
        c.el.classList.add('en');
        c.card.classList.remove('flip-out'); c.card.classList.add('flip-in');
        c.w = c.el.offsetWidth; c.h = c.el.offsetHeight;
        c.x = clampX(c.cx, c.w);
        c.y = Math.max(C.topInset, Math.min(c.y - (c.h - oldH) / 2, Hd - c.h - C.bottomInset));
        if (c.tok === voiceTok) { if (c.koDone) Speech.say(c.word.en, 'en'); else c.enWanted = true; }
      }
      function popCard(c) {
        c.popped = true;
        c.card.classList.remove('flip-in');
        c.el.classList.add('pop');
        c.el.appendChild(h('span', 'ring'));
        const colors = ['#2FC09A', '#8EC5FF', '#FFC94D'];
        for (let i = 0; i < 9; i++) {
          const s = h('span', 'spark'), ang = (i / 9) * Math.PI * 2 + Math.random() * 0.5, dist = 26 + Math.random() * 22 + Math.min(c.w, 180) * 0.22;
          s.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(1) + 'px');
          s.style.setProperty('--dy', (Math.sin(ang) * dist * 0.7).toFixed(1) + 'px');
          s.style.setProperty('--s', (4 + Math.random() * 4).toFixed(1) + 'px');
          s.style.setProperty('--c', colors[i % 3]);
          c.el.appendChild(s);
        }
        Sound.sparkle();
      }

      /* typing: Enter while a Hangul block is still being composed submits once, after composition ends */
      function feedback(cls, ms) {
        E.field.classList.remove('wrong', 'right'); void E.field.offsetWidth; E.field.classList.add(cls);
        L.later(() => E.field.classList.remove(cls), ms);
      }
      function submit() {
        if (S.phase !== 'running') return;
        const val = plain(E.input.value);          // spaces, . and ? do not matter
        if (!val) return;
        const c = S.cards.find((o) => o.state === 'fall' && o.word.key === val);
        if (c) { solve(c); E.input.value = ''; feedback('right', 260); }
        else { feedback('wrong', 360); wrongTyped(val); E.input.value = ''; }
      }
      function wireInput() {
        let composing = false, pending = false, pendingAt = 0, lastFire = -1e9;
        const isEnter = (e) => e.key === 'Enter' || e.code === 'Enter' || e.code === 'NumpadEnter' || e.keyCode === 13;
        const fire = () => { const now = performance.now(); if (now - lastFire < 150) return; lastFire = now; submit(); };
        const flush = () => { if (!pending) return; pending = false; if (performance.now() - pendingAt > 800) return; fire(); };
        E.input.addEventListener('compositionstart', () => { composing = true; });
        E.input.addEventListener('compositionend', () => { composing = false; if (pending) L.later(flush, 0); });
        E.input.addEventListener('blur', () => { composing = false; });
        E.input.addEventListener('keydown', (e) => {
          if (!isEnter(e)) return;
          if (e.isComposing || composing) { pending = true; pendingAt = performance.now(); if (!composing) L.later(flush, 0); return; }
          e.preventDefault(); pending = false; fire();
        });
        E.form.addEventListener('submit', (e) => { e.preventDefault(); if (composing) { pending = true; pendingAt = performance.now(); return; } fire(); });
      }
      function focusInput() { try { E.input.focus({ preventScroll: true }); } catch (e) { E.input.focus(); } }
      function setButtons() {
        btnPause.disabled = btnRestart.disabled = S.phase === 'ready';
        btnPause.dataset.alt = String(S.phase === 'paused');
        const l = S.phase === 'paused' ? 'Continue' : 'Pause';
        btnPause.setAttribute('aria-label', l); btnPause.title = l;
      }
      function begin() {
        for (const c of S.cards) c.el.remove();
        S.cards = []; E.stage.replaceChildren();
        S.cards.forEach((c) => c.A && c.A.close());
        S.score = 0; S.hits = 0; scoreEl.textContent = '0';
        S.deck = HUB.deck(words, 12); S.total = S.deck.length; S.out = 0; S.clean = 0; S.ending = false; scoreEl.nextElementSibling.textContent = ' · 0/' + S.total; S.lastLane = -1;
        S.t = 0; S.nextSpawn = 250; S.last = performance.now();
        S.phase = 'running';
        voiceTok++; Speech.stop();
        Progress.start(u.id, 'rain');
        E.play.classList.remove('paused'); E.start.hidden = true; E.pause.hidden = true;
        E.input.disabled = false; E.input.value = '';
        Sound.setActive(true);
        setButtons(); measure(); focusInput();
      }
      function pause() {
        if (S.phase !== 'running') return;
        S.phase = 'paused';
        E.play.classList.add('paused'); E.pause.hidden = false;
        voiceTok++; Speech.stop();
        setButtons();
      }
      function resume() {
        if (S.phase !== 'paused') return;
        S.phase = 'running'; S.last = performance.now();
        E.play.classList.remove('paused'); E.pause.hidden = true;
        setButtons(); focusInput();
      }
      function frame(now) {
        if (!L.alive) return;
        raf = requestAnimationFrame(frame);
        const dt = Math.min(100, Math.max(0, now - S.last));
        S.last = now;
        if (S.phase !== 'running') return;
        if (HUB.cheer.passing()) return;
        S.t += dt;
        if (!S.ending && S.t >= S.nextSpawn) {
          if (spawn()) { S.nextSpawn = S.t + CFG.spawnEvery; Sound.tick(); }
          else S.nextSpawn = S.t + C.retry;
        }
        update(dt);
        render();
      }
      return { id: 'rain', mount, unmount };
    })();

    return { Home, SylGame, RainGame, status: overall, ALL };
  })();

  /* ═════════ Final consonants, all 16 letters → the 7 final sounds.
     Learn Letters (open a sound, tap a letter) → Sort (drag letters into sound groups) → Listen (hear a word, pick its final sound)
     → Build & Read (put the batchim in, then hear it).
     Words are said on their own; liaison and other sound changes are not taught here. ═════════ */
  const Fin16 = (() => {
    const HL = '#0FA57D', SND = '#2F6FDB';
    const GROUPS = FIN_GROUPS, ITEMS = FIN16;
    const gEn = (g) => GROUPS.find((x) => x.g === g).en;
    const KEY = 'lrh-fin16';
    const mem = (() => { let d = {}; try { d = JSON.parse(store.get(KEY) || '{}') || {}; } catch (e) { d = {}; } d.seen = d.seen || []; d.miss = d.miss || []; return d; })();
    const save = () => store.set(KEY, JSON.stringify(mem));
    const markSeen = (l) => { if (!mem.seen.includes(l)) { mem.seen.push(l); save(); } };
    const markMiss = (l) => { if (!mem.miss.includes(l)) { mem.miss.push(l); save(); } };
    const markFixed = (l) => { const i = mem.miss.indexOf(l); if (i >= 0) { mem.miss.splice(i, 1); save(); } };
    const sayEx = (x) => sayWord(x.ex);
    const back = (u) => () => Shell.go(Activities, u);
    const after = (u, act, correct, total, again) => Shell.go(Result, u, { act, correct, total, again });

    /* the spelled word (final consonant of the last block in colour) and how it sounds, shown apart */
    function word(t, px, color) {
      const box = h('span', 'f6-w'), ss = sylls(t);
      ss.forEach((ch, i) => { const c = Finals.syl(ch, px, { hl: i === ss.length - 1 ? color : null }); if (i) c.style.marginLeft = -Math.round(px * 0.17) + 'px'; box.appendChild(c); });
      box.appendChild(h('span', 'sr', t)); box.lastChild.lang = 'ko';
      return box;
    }
    function spellBox(x, px) {
      const el = h('div', 'f6-spell', `<span class="f6-lab">Spelling</span>`);
      el.appendChild(word(x.ex, px, HL));
      return el;
    }
    function soundBox(x, px) {
      const el = h('div', 'f6-sound', `<span class="f6-lab">Sounds like</span><span class="f6-br"><i aria-hidden="true">[</i><i aria-hidden="true">]</i></span>`);
      el.querySelector('.f6-br').insertBefore(word(x.pr, px, SND), el.querySelector('.f6-br i:last-child'));
      return el;
    }
    const meaning = (x) => (x.practice ? '<span class="f6-tag">Practice syllable</span>' : `<span class="f6-en">${x.en}</span>`);
    const gChip = (g, cls = '') => `<span class="f6-g ${cls}"><b lang="ko">${g}</b><small>${gEn(g)}</small></span>`;
    const SPECIAL = '<div class="f6-special"><b>Special case:</b> ㅎ can change depending on the next sound.</div>';
    const NOTE = 'This lesson practices words said on their own. Sounds may change when another syllable follows.';
    function reveal(x) {      // 꽃 → [꼳] → Final sound: ㄷ
      const el = h('div', 'f6-reveal');
      el.appendChild(spellBox(x, 64));
      el.appendChild(h('span', 'f6-arrow', '→'));
      el.appendChild(soundBox(x, 44));
      el.appendChild(h('span', 'f6-arrow', '→'));
      el.appendChild(h('div', 'f6-final', `<span class="f6-lab">Final sound</span>${gChip(x.g, 'big')}`));
      return el;
    }

    /* wooden letter pieces to drag (or tap, then tap a place) */
    function Pieces(L, field, o) {
      const P = { tiles: [], drag: null, sel: null };
      const tgtAt = (x, y) => { for (const t of o.targets()) { const r = t.el.getBoundingClientRect(), m = 22; if (x >= r.left - m && x <= r.right + m && y >= r.top - m && y <= r.bottom + m) return t; } return null; };
      function anim(t, frames, opt) { t.busy = true; const a = t.el.animate(frames, Object.assign({ fill: 'forwards' }, opt)); return new Promise((res) => { a.onfinish = () => { res(); a.cancel(); }; a.oncancel = res; }); }
      function home(t, dx, dy) { anim(t, [{ transform: `translate(${dx}px,${dy}px) scale(1.18)` }, { transform: `rotate(${t.r}deg)` }], { duration: 300, easing: 'cubic-bezier(.25,.8,.35,1)' }).then(() => { t.busy = false; t.el.style.transform = ''; }); }
      function shake(t, dx, dy) {
        anim(t, [{ transform: `translate(${dx}px,${dy}px) scale(1.18)` }, { transform: `translate(${dx - 8}px,${dy}px) rotate(-6deg) scale(1.1)`, offset: 0.14 }, { transform: `translate(${dx + 7}px,${dy}px) rotate(5deg) scale(1.1)`, offset: 0.28 }, { transform: `rotate(${t.r}deg)` }], { duration: 600, easing: 'ease-out' })
          .then(() => { t.busy = false; t.el.style.transform = ''; });
      }
      function suck(t, tg, dx, dy) {    // pulled straight into the middle of the place
        const a = t.el.getBoundingClientRect(), c = (tg.at || tg.el).getBoundingClientRect();
        const tx = dx + (c.left + c.width / 2) - (a.left + a.width / 2), ty = dy + (c.top + c.height / 2) - (a.top + a.height / 2);
        t.used = true;
        return anim(t, [{ transform: `translate(${dx}px,${dy}px) rotate(0deg) scale(${dx || dy ? 1.18 : 1})`, opacity: 1 },
          { transform: `translate(${(dx + tx) / 2}px,${(dy + ty) / 2}px) rotate(0deg) scale(.7)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${tx}px,${ty}px) rotate(0deg) scale(.12)`, opacity: 0 }], { duration: 300, easing: 'cubic-bezier(.55,0,.85,.35)' }).then(() => t.el.remove());
      }
      function drop(t, tg, dx, dy) {
        if (o.judge(t.ch, tg)) { if (P.sel === t) deselect(); o.taking && o.taking(t, tg); suck(t, tg, dx, dy).then(() => o.right(t, tg)); }
        else { deselect(); shake(t, dx, dy); o.wrong(t, tg); }
      }
      function deselect() { if (P.sel) P.sel.el.classList.remove('sel'); P.sel = null; }
      function select(t) { if (o.locked() || t.used || t.busy) return; if (P.sel === t) { deselect(); return; } deselect(); P.sel = t; t.el.classList.add('sel'); Sound.pop(); if (o.pick) o.pick(t); }
      function tap(tg) { const t = P.sel; if (!t || o.locked() || t.busy) return false; drop(t, tg, 0, 0); return true; }
      function down(e, t) {
        if (o.locked() || t.busy || t.used || P.drag) return;
        e.preventDefault();
        try { t.el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        P.drag = { t, id: e.pointerId, sx: e.clientX, sy: e.clientY, dx: 0, dy: 0, moved: false };
        t.el.style.animation = 'none'; t.el.classList.add('lift'); Sound.pop(); if (o.pick) o.pick(t);
      }
      function move(e, t) {
        const d = P.drag; if (!d || d.t !== t || e.pointerId !== d.id) return;
        e.preventDefault();
        d.dx = e.clientX - d.sx; d.dy = e.clientY - d.sy;
        if (!d.moved && Math.hypot(d.dx, d.dy) > 7) { d.moved = true; if (P.sel && P.sel !== t) deselect(); }
        t.el.style.transform = `translate(${d.dx}px,${d.dy}px) rotate(0deg) scale(1.18)`;
        if (d.moved && o.hover) o.hover(tgtAt(e.clientX, e.clientY));
      }
      function up(e, t, cancel) {
        const d = P.drag; if (!d || d.t !== t || e.pointerId !== d.id) return;
        P.drag = null; if (o.hover) o.hover(null); t.el.classList.remove('lift');
        if (!d.moved && !cancel) { t.el.style.transform = ''; select(t); return; }
        const tg = cancel ? null : tgtAt(e.clientX, e.clientY);
        if (tg && !o.locked()) drop(t, tg, d.dx, d.dy); else home(t, d.dx, d.dy);
      }
      function make(ch, k) {
        const el = h('div', 'bw-tile ' + (JUNG.includes(ch) ? 'v' : 'c'), `<span class="g" lang="ko">${ch}</span>`);      // 25단계: 나무 블록 대신 일반 글자
        el.dataset.j = ch; el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0'); el.setAttribute('aria-label', 'Letter ' + ch);
        const r = Math.round((Math.random() * 2 - 1) * 8);
        el.style.setProperty('--r', r + 'deg'); el.style.setProperty('--d', (k * 0.05).toFixed(2) + 's');
        const t = { ch, el, r, x: 0, y: 0, used: false, busy: false };
        el.addEventListener('pointerdown', (e) => down(e, t)); el.addEventListener('pointermove', (e) => move(e, t));
        el.addEventListener('pointerup', (e) => up(e, t)); el.addEventListener('pointercancel', (e) => up(e, t, true));
        el.addEventListener('lostpointercapture', (e) => { if (P.drag && P.drag.t === t && P.drag.id === e.pointerId) up(e, t, !P.drag.moved); });
        el.addEventListener('contextmenu', (e) => e.preventDefault());
        el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(t); } });
        field.appendChild(el);
        return t;
      }
      function layout() {
        const W = field.clientWidth, H = field.clientHeight, idle = P.tiles.filter((t) => !t.used);
        if (!W || !H || !idle.length) return;
        const { pts, t } = Build.scatter(W, H, idle.length, o.size || (window.innerWidth <= 420 ? 56 : 62), 1.08, 8);
        field.style.setProperty('--tile', Math.round(t) + 'px');
        idle.forEach((tile, i) => { tile.x = pts[i].x; tile.y = pts[i].y; tile.el.style.left = tile.x.toFixed(1) + 'px'; tile.el.style.top = tile.y.toFixed(1) + 'px'; });
      }
      function set(list) { P.tiles.forEach((t) => t.el.remove()); deselect(); P.tiles = list.map(make); L.later(layout, 30); }
      L.on(HROOT, 'pointerdown', (e) => { if (P.sel && !e.target.closest('.bw-tile') && !e.target.closest('.f6-drop')) deselect(); });
      return { set, tap, layout, deselect, holding: (ch) => !!((P.drag && P.drag.t.ch === ch) || (P.sel && P.sel.ch === ch)), get tiles() { return P.tiles; }, get sel() { return P.sel; } };
    }

    /* ═════════ Learn Letters: 7 sound cards; open one to see its letters; tap a letter for its example ═════════ */
    const Learn = {
      id: 'f6-learn',
      mount(v, u) {
        const L = Life(); this.L = L;
        Progress.start(u.id, 'learn16');
        Shell.title(u.title); Shell.back(back(u)); Sound.song('calm');
        v.classList.add('scroll');
        v.innerHTML = `<section class="f6 f6-learn">
          <p class="f6-lead">Different letters can have the same final sound.</p>
          <p class="f6-count" aria-live="polite"></p>
          <div class="f6-groups"></div>
          <button class="cta wide f6-next" type="button" data-a="next" hidden>Next</button></section>`;
        const root = v.firstElementChild, list = root.querySelector('.f6-groups'), cnt = root.querySelector('.f6-count'), next = root.querySelector('.f6-next');
        let open = null;
        const count = () => {
          const n = ITEMS.filter((x) => mem.seen.includes(x.l)).length;
          cnt.innerHTML = `<b>${n}</b> of 16 letters learned`;
          list.querySelectorAll('.f6-gc').forEach((c) => { const ls = ITEMS.filter((x) => x.g === c.dataset.g); c.classList.toggle('all', ls.every((x) => mem.seen.includes(x.l))); c.querySelector('.f6-gn').textContent = ls.filter((x) => mem.seen.includes(x.l)).length + '/' + ls.length; });
          list.querySelectorAll('.f6-l').forEach((b) => b.classList.toggle('seen', mem.seen.includes(b.dataset.l)));
          if (n === 16) { Progress.done(u.id, 'learn16'); next.hidden = false; }
        };
        GROUPS.forEach(({ g, en }, i) => {
          const ls = ITEMS.filter((x) => x.g === g);
          const c = h('div', 'card f6-gc', `<button class="f6-gh" type="button" aria-expanded="false">${gChip(g)}<span class="f6-gt"><b>Final sound <span lang="ko">${g}</span></b><span class="u-desc">${ls.length === 1 ? '1 letter' : ls.length + ' letters'}: <span lang="ko">${ls.map((x) => x.l).join(' ')}</span></span></span><span class="f6-gn"></span><span class="go-ic" aria-hidden="true">${CHEV_R}</span></button>
            <div class="f6-gb" hidden><div class="f6-ls">${ls.map((x) => `<button class="f6-l" type="button" data-l="${x.l}" aria-label="Letter ${x.l}"><span lang="ko">${x.l}</span></button>`).join('')}</div><div class="f6-detail"></div></div>`);
          c.dataset.g = g; c.style.setProperty('--i', i);
          const head = c.querySelector('.f6-gh'), body = c.querySelector('.f6-gb'), det = c.querySelector('.f6-detail');
          head.addEventListener('click', () => {
            const was = open === c;
            if (open) { open.classList.remove('open'); open.querySelector('.f6-gb').hidden = true; open.querySelector('.f6-gh').setAttribute('aria-expanded', 'false'); }
            open = was ? null : c;
            if (open) { c.classList.add('open'); body.hidden = false; head.setAttribute('aria-expanded', 'true'); Sound.tap(); if (ls.length === 1) pick(ls[0]); }
          });
          function pick(x) {
            c.querySelectorAll('.f6-l').forEach((b) => b.classList.toggle('on', b.dataset.l === x.l));
            det.replaceChildren();
            const card = h('div', 'f6-ex', `<div class="f6-ex-top"><span class="f6-big" lang="ko">${x.l}</span><span class="f6-ex-m">${meaning(x)}</span></div>`);
            const pair = h('div', 'f6-pair'); pair.appendChild(spellBox(x, 84)); pair.appendChild(soundBox(x, 52)); card.appendChild(pair);
            card.appendChild(h('p', 'f6-snd', `Final sound: ${gChip(x.g)}`));
            if (x.special) card.insertAdjacentHTML('beforeend', SPECIAL);
            const lb = h('button', 'pill f6-listen', `${SPK}<span>Listen</span>`); lb.type = 'button';
            lb.addEventListener('click', () => sayEx(x));
            card.appendChild(lb);
            det.appendChild(card);
            markSeen(x.l); count();
            L.later(() => sayEx(x), 250);
          }
          c.querySelectorAll('.f6-l').forEach((b) => b.addEventListener('click', () => pick(ITEMS.find((x) => x.l === b.dataset.l))));
          list.appendChild(c);
        });
        next.addEventListener('click', () => Shell.go(Sort, u));
        count();
      },
      unmount() { if (this.L) this.L.end(); },
    };

    /* ═════════ Sort: drag each letter into its final-sound basket (3 rounds: 6, 5, 5 letters) ═════════ */
    const Sort = (() => {
      let L, u, S, E, P;
      function mount(v, unit) {
        u = unit; L = Life(); Progress.start(u.id, 'sort');
        Shell.title(u.title); Shell.back(back(u)); Sound.song('uke');
        v.classList.add('scroll');
        const order = shuffle(ITEMS.slice());
        S = { rounds: [order.slice(0, 6), order.slice(6, 11), order.slice(11)], r: 0, left: 0, first: {}, run: 0, locked: false };
        v.innerHTML = `<section class="game f6-sort">${progLine()}
          <p class="i-sub sr">Drag each final consonant to its sound group.</p>
          <div class="f6-baskets">${GROUPS.map(({ g }) => `<button class="f6-bk f6-drop" type="button" data-g="${g}" aria-label="Final sound ${g}">${gChip(g)}<span class="f6-in"></span></button>`).join('')}</div>
          <p class="fb" aria-live="polite"></p>
          <div class="bw-field f6-field">${Build.defs}</div></section>`;
        const root = v.firstElementChild;
        E = { root, field: root.querySelector('.f6-field'), fb: root.querySelector('.fb'), bks: [...root.querySelectorAll('.f6-bk')].map((el) => ({ el, g: el.dataset.g })) };
        P = Pieces(L, E.field, {
          targets: () => E.bks, locked: () => S.locked,
          judge: (ch, tg) => ITEMS.find((x) => x.l === ch).g === tg.g,
          pick: (t) => { const a = S.att && S.att[t.ch]; if (a) a.start(true); },
          hover: (tg) => E.bks.forEach((b) => b.el.classList.toggle('hot', b === tg)),
          right: (t, tg) => {
            const x = ITEMS.find((y) => y.l === t.ch);
            if (S.first[t.ch] === undefined) S.first[t.ch] = true;
            if (S.att[t.ch]) S.att[t.ch].right();
            const chip = h('span', 'f6-chip', t.ch); chip.lang = 'ko'; tg.el.querySelector('.f6-in').appendChild(chip);
            tg.el.classList.remove('gulp'); void tg.el.offsetWidth; tg.el.classList.add('gulp');
            Sound.merge(); E.fb.className = 'fb ok'; E.fb.innerHTML = `<span lang="ko">${x.l}</span> → final sound <span lang="ko">${x.g}</span>`;
            sayEx(x);
            if (--S.left === 0) roundDone();
          },
          wrong: (t, tg) => { if (S.att[t.ch]) S.att[t.ch].wrong(); { const x = ITEMS.find((y) => y.l === t.ch); if (x) rvFin('hg-fin-sort', x, tg.g, x.g); } S.first[t.ch] = false; markMiss(t.ch); Sound.error(); E.fb.className = 'fb no'; E.fb.textContent = 'Try again.'; tg.el.classList.remove('nope'); void tg.el.offsetWidth; tg.el.classList.add('nope'); },
        });
        E.bks.forEach((b) => b.el.addEventListener('click', () => P.tap(b)));
        setRound(0);
      }
      function unmount() { S.run++; L.end(); closeAtt(S); }
      function setRound(r) {
        S.r = r; S.left = S.rounds[r].length; S.locked = false;
        E.root.querySelector('.p-txt').textContent = `Round ${r + 1} of ${S.rounds.length}`;
        E.root.querySelector('.bar i').style.width = (r / S.rounds.length * 100) + '%';
        P.set(S.rounds[r].map((x) => x.l));
        closeAtt(S); S.att = {}; S.rounds[r].forEach((x) => { S.att[x.l] = HUB.attempt({ game: 'hg-f6-sort', cid: 'f6:' + x.l, kind: 'choice', paused: () => !P.holding(x.l) }); });
      }
      async function roundDone() {
        S.locked = true; const run = S.run;
        E.root.querySelector('.bar i').style.width = ((S.r + 1) / S.rounds.length * 100) + '%';
        await L.wait(1100); if (run !== S.run) return;
        if (S.r + 1 < S.rounds.length) { E.fb.textContent = ''; setRound(S.r + 1); return; }
        Object.keys(S.first).forEach((l) => { if (S.first[l]) markFixed(l); });
        HUB.done('hg-f6-sort'); after(u, 'sort', Object.values(S.first).filter(Boolean).length, 16, Sort);
      }
      return { id: 'f6-sort', mount, unmount };
    })();

    /* ═════════ Listen: hear a word and pick its final sound ═════════ */
    const Quiz = (() => {
      let L, u, S, E;
      function mount(v, unit, mode) {
        u = unit; L = Life();
        Progress.start(u.id, 'listen');
        Shell.title(u.title); Shell.back(back(u)); Sound.song('calm');
        v.classList.add('scroll');
        const qs = HUB.deck(ITEMS).map((x) => ({ x }));
        S = { qs, i: 0, run: 0, sel: null, state: 'pick', wrong: {}, right: 0 };
        v.innerHTML = `<section class="game f6-q">${progLine()}
          <p class="i-sub f6-ask"></p>
          <div class="f6-stim"></div>
          <div class="f6-opts" role="group" aria-label="Final sounds">${GROUPS.map(({ g }) => `<button class="f6-opt" type="button" data-g="${g}" aria-label="Final sound ${g}">${gChip(g)}</button>`).join('')}</div>
          <div class="f6-rv"></div>
          <p class="fb" aria-live="polite"></p>
          <button class="cta wide f6-cta" type="button" disabled>Check</button></section>`;
        const root = v.firstElementChild;
        E = { root, ask: root.querySelector('.f6-ask'), stim: root.querySelector('.f6-stim'), opts: [...root.querySelectorAll('.f6-opt')], rv: root.querySelector('.f6-rv'), fb: root.querySelector('.fb'), cta: root.querySelector('.f6-cta') };
        E.opts.forEach((b) => b.addEventListener('click', () => choose(b)));
        E.cta.addEventListener('click', act);
        setQ(0);
      }
      function unmount() { S.run++; L.end(); closeAtt(S); }
      function setQ(i) {
        S.run++; S.i = i; S.sel = null; S.state = 'pick';
        closeAtt(S); S.A = HUB.attempt({ game: 'hg-f6-listen', cid: 'f6:' + S.qs[i].x.l, kind: 'choice', bar: E.root.querySelector('.prog') });
        const q = S.qs[i], n = S.qs.length;
        E.root.querySelector('.p-txt').textContent = `${i + 1}/${n}`;
        E.root.querySelector('.bar i').style.width = (i / n * 100) + '%';
        E.opts.forEach((b) => { b.className = 'f6-opt'; b.disabled = false; });
        E.rv.replaceChildren(); E.fb.textContent = ''; E.fb.className = 'fb';
        E.cta.textContent = 'Check'; E.cta.disabled = true;
        E.stim.replaceChildren();
        E.ask.textContent = 'Listen. Which final sound do you hear?';
        const b = h('button', 'f6-play', `${SPK}<span>Listen Again</span>`); b.type = 'button';
        b.addEventListener('click', () => sayEx(q.x));
        E.stim.appendChild(b);
        L.later(() => S.A.start(sayEx(q.x), audioBroken), 420);
      }
      function choose(b) {
        if (S.state !== 'pick') return;
        S.sel = b.dataset.g; Sound.tap();
        E.opts.forEach((o) => o.classList.toggle('sel', o === b));
        E.cta.disabled = false;
      }
      async function act() {
        const q = S.qs[S.i], run = S.run;
        if (S.state === 'wrong') {          // Try again
          S.state = 'pick'; S.sel = null;
          E.opts.forEach((o) => { o.classList.remove('sel', 'no'); o.disabled = false; });
          E.fb.textContent = ''; E.cta.textContent = 'Check'; E.cta.disabled = true;
          sayEx(q.x);
          return;
        }
        if (S.state === 'done') { if (S.i + 1 < S.qs.length) setQ(S.i + 1); else finish(); return; }
        if (!S.sel) return;
        const b = E.opts.find((o) => o.dataset.g === S.sel);
        E.opts.forEach((o) => { o.disabled = true; });
        if (S.sel === q.x.g) {
          S.state = 'done'; S.A.right();
          if (!q.miss) S.right++;
          b.classList.remove('sel'); b.classList.add('ok');
          E.fb.className = 'fb ok'; E.fb.textContent = 'Nice!'; Sound.success();
          E.rv.replaceChildren(reveal(q.x));
          E.root.querySelector('.bar i').style.width = ((S.i + 1) / S.qs.length * 100) + '%';
          E.cta.textContent = 'Next'; E.cta.disabled = false;
          await L.wait(250); if (run === S.run) sayEx(q.x);
        } else {
          S.state = 'wrong'; S.A.wrong(); rvFin('hg-fin-listen', q.x, S.sel, q.x.g);
          if (!q.miss) { q.miss = true; S.wrong[q.x.l] = true; markMiss(q.x.l); }
          b.classList.remove('sel'); b.classList.add('no');
          E.fb.className = 'fb no'; E.fb.textContent = 'Try again.'; Sound.error();
          E.cta.textContent = 'Try Again'; E.cta.disabled = false;
        }
      }
      function finish() {
        const letters = [...new Set(S.qs.map((q) => q.x.l))];
        letters.forEach((l) => { if (!S.wrong[l]) markFixed(l); });
        HUB.done('hg-f6-listen'); after(u, 'listen', S.right, S.qs.length, Listen);
      }
      return { mount, unmount };
    })();
    const Listen = { id: 'f6-listen', mount: (v, u) => Quiz.mount(v, u, 'listen'), unmount: () => Quiz.unmount() };

    /* ═════════ Build & Read: see the word, put the batchim into the open block, then hear it ═════════ */
    const Read = (() => {
      let L, u, S, E, P;
      function mount(v, unit) {
        u = unit; L = Life(); Progress.start(u.id, 'bread');
        Shell.title(u.title); Shell.back(back(u)); Sound.song('uke');
        v.classList.add('scroll');
        S = { list: HUB.deck(ITEMS), i: 0, run: 0, locked: false, miss: false, right: 0, wrong: {} };
        v.innerHTML = `<section class="game f6-read">${progLine()}
          <p class="i-sub sr">Complete the word. Then listen.</p>
          <div class="f6-target"></div>
          <div class="f6-make"></div>
          <div class="f6-after"></div>
          <p class="fb" aria-live="polite"></p>
          <div class="bw-field f6-field small">${Build.defs}</div>
          <div class="f6-btns" hidden><button class="pill" type="button" data-a="again">${SPK}<span>Listen Again</span></button><button class="cta" type="button" data-a="next">Next</button></div></section>`;
        const root = v.firstElementChild;
        E = { root, target: root.querySelector('.f6-target'), make: root.querySelector('.f6-make'), after: root.querySelector('.f6-after'), fb: root.querySelector('.fb'), field: root.querySelector('.f6-field'), btns: root.querySelector('.f6-btns') };
        E.btns.querySelector('[data-a="again"]').addEventListener('click', () => sayEx(S.list[S.i]));
        E.btns.querySelector('[data-a="next"]').addEventListener('click', () => (S.i + 1 < S.list.length ? setItem(S.i + 1) : finish()));
        P = Pieces(L, E.field, {
          targets: () => (S.block ? [S.block] : []), locked: () => S.locked,
          judge: (ch) => ch === S.list[S.i].l,
          hover: (tg) => { if (S.block) S.block.slot.classList.toggle('hot', !!tg); },
          taking: () => { S.locked = true; },
          right: () => made(),
          wrong: (t) => { S.A.wrong(); rvFin('hg-fin-build', S.list[S.i], t && t.ch ? t.ch : '', S.list[S.i].l); if (!S.miss) { S.miss = true; S.wrong[S.list[S.i].l] = true; markMiss(S.list[S.i].l); } Sound.error(); E.fb.className = 'fb no'; E.fb.textContent = 'Try again.'; },
        });
        setItem(0);
      }
      function unmount() { S.run++; L.end(); closeAtt(S); }
      function others(x) {       // two more letters: same final sound first (spelling practice), then any
        const same = shuffle(ITEMS.filter((y) => y.g === x.g && y.l !== x.l)).map((y) => y.l);
        const any = shuffle(ITEMS.filter((y) => y.g !== x.g)).map((y) => y.l);
        return same.concat(any).slice(0, 2);
      }
      function setItem(i) {
        S.run++; S.i = i; S.locked = false; S.miss = false;
        closeAtt(S); S.A = HUB.attempt({ game: 'hg-f6-read', cid: 'f6:' + S.list[i].l, kind: 'build', bar: E.root.querySelector('.prog') });
        const x = S.list[i], n = S.list.length, ss = sylls(x.ex), last = ss[ss.length - 1], d = decompose(last), base = compose([d.cho, d.jung]);
        E.root.querySelector('.p-txt').textContent = `${i + 1}/${n}`;
        E.root.querySelector('.bar i').style.width = (i / n * 100) + '%';
        E.target.replaceChildren(h('span', 'f6-lab', 'Make this word'));
        E.target.appendChild(word(x.ex, 64, HL)); E.target.insertAdjacentHTML('beforeend', meaning(x));
        E.make.replaceChildren(); E.after.replaceChildren(); E.fb.textContent = ''; E.fb.className = 'fb'; E.btns.hidden = true; E.field.hidden = false;
        const size = Math.min(170, Math.round((E.root.clientWidth || 340) * 0.42));
        ss.slice(0, -1).forEach((ch) => { const c = Finals.syl(ch, Math.round(size * 0.8)); c.classList.add('f6-pre'); E.make.appendChild(c); });
        const blk = h('div', 'dz-block f6-blk f6-drop', '<span class="dz-cv"></span><span class="dz-res"></span><span class="dz-slot" aria-hidden="true"></span>');
        blk.style.width = size + 'px'; blk.setAttribute('aria-label', 'Block ' + base + ' without its last letter'); blk.setAttribute('role', 'button');
        E.make.appendChild(blk);
        const cv = Finals.syl(base, size), res = Finals.syl(last, size, { hl: HL, onPaint: fit });
        blk.querySelector('.dz-cv').appendChild(cv); blk.querySelector('.dz-res').appendChild(res);
        const slot = blk.querySelector('.dz-slot');
        function fit(c) {
          const bb = (c.dataset.bat || '').split(',').map(Number); if (bb.length !== 4) return;
          const p = 0.05;
          Object.assign(slot.style, { left: Math.max(0.03, bb[0] - p) * 100 + '%', top: Math.max(0.3, bb[1] - p) * 100 + '%', right: Math.max(0.03, 1 - bb[2] - p) * 100 + '%', bottom: Math.max(0.02, 1 - bb[3] - p) * 100 + '%' });
        }
        fit(res);
        S.block = { el: blk, at: slot, slot, cv, res };
        blk.addEventListener('click', () => { if (S.block && S.block.done) sayEx(x); else P.tap(S.block); });
        P.set(shuffle([x.l].concat(others(x))));
        S.A.start(L.wait(400).then(() => true));
      }
      function squash(cv, res) {
        const c = (cv.dataset.ink || '').split(',').map(Number), r = (res.dataset.top || '').split(',').map(Number), W = cv.getBoundingClientRect().width || 1;
        if (c.length !== 4 || r.length !== 4) return 'scale(.94,.6)';
        const sx = (r[2] - r[0]) / (c[2] - c[0]), sy = (r[3] - r[1]) / (c[3] - c[1]);
        return `translate(${((r[0] - c[0] * sx) * W).toFixed(1)}px,${((r[1] - c[1] * sy) * W).toFixed(1)}px) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
      }
      async function made() {
        const x = S.list[S.i], run = S.run, b = S.block, blk = b.el;
        b.done = true; S.A.right();
        if (!S.miss) S.right++;
        Sound.merge();
        P.tiles.forEach((t) => { if (!t.used) { t.el.style.animation = ''; t.el.classList.add('gone'); } });
        const cvBox = blk.querySelector('.dz-cv'), resBox = blk.querySelector('.dz-res');
        cvBox.animate([{ transform: 'none' }, { transform: squash(b.cv, b.res) }], { duration: 300, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
        await L.wait(260); if (run !== S.run) return;
        cvBox.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' });
        b.slot.classList.add('gone'); resBox.classList.add('on');
        resBox.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'scale(1.05)', offset: 0.6 }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'ease-out', fill: 'forwards' });
        blk.classList.add('made');
        E.root.querySelector('.bar i').style.width = ((S.i + 1) / S.list.length * 100) + '%';
        await L.wait(300); if (run !== S.run) return;
        E.field.hidden = true;
        const row = h('div', 'f6-heard');
        row.appendChild(soundBox(x, 48));
        row.appendChild(h('div', 'f6-final', `<span class="f6-lab">Final sound</span>${gChip(x.g, 'big pulse')}`));
        E.after.appendChild(row);
        if (x.special) E.after.insertAdjacentHTML('beforeend', SPECIAL);
        E.fb.className = 'fb ok'; E.fb.textContent = 'Nice!';
        E.btns.hidden = false;
        await L.guard(sayEx(x));
      }
      function finish() {
        S.list.forEach((x) => { if (!S.wrong[x.l]) markFixed(x.l); });
        HUB.done('hg-f6-read'); after(u, 'bread', S.right, S.list.length, Read);
      }
      return { id: 'f6-read', mount, unmount };
    })();

    return { Learn, Sort, Listen, Read, mem, ITEMS };
  })();

  /* 첫 터치로 소리 풀기·백그라운드 처리는 호스트가 한 번만 함 */

  return {
    enter(where) { if (where === 'resume') Shell.resume(Units); else Shell.go(Units); },      // 78단계: Total Review 없음
    leave() { Shell.leave(); },
    get current() { return Shell.current; },
    setMusic() {}, setSfx() {},
    stopVoice() { Speech.stop(); },
    testResult: (o) => Shell.go(Result, UNITS[0], Object.assign({ act: 'letter', correct: 5, total: 5 }, o || {})),      // test hook: go to the result screen now
    Sound, Speech, Progress, UNITS, actsFor, REVIEW, T: { soundKey, listenSafe, choicesFor, choiceSetOk, decoysFor, soundItems, soundOf }, introStatus: () => Intro.status(), pronStatus: () => Pron.status(), reviewStatus: () => Review.status(),
  };
}

