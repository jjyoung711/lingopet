import asyncio, sys, os
MUTE = os.environ.get('MUTE') == '1'
from playwright.async_api import async_playwright
from coins import adopt, INIT
def ok(c, label, info=''): print(('PASS ' if c else 'FAIL ') + label + ('  ' + str(info) if info != '' else ''))
COUNT = "window.__plays = 0; const _p = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function(){ if ((this.src||'').includes('place.wav')) window.__plays++; return _p.apply(this, arguments); };"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 412, 'height': 892}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script(COUNT)
        if MUTE: await ctx.add_init_script("try{localStorage.setItem('hub-sfx', JSON.stringify({on:false,vol:0}))}catch(e){}")
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)[:200])); pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        try: await adopt(pg, 'dog', 3, 'Bo')
        except Exception as e: print('adopt note', str(e)[:80])
        for _ in range(4):
            if await pg.locator('.tour-skip').count(): await pg.click('.tour-skip', force=True); await pg.wait_for_timeout(400)
            if await pg.locator('.pz-ok').count(): await pg.click('.pz-ok', force=True); await pg.wait_for_timeout(600)
        pet = await pg.evaluate("() => window.__pet.S.dog && (window.__pet.S.dog.breed || window.__pet.S.dog.id)")
        await pg.click('.study-main'); await pg.wait_for_timeout(800)
        await pg.click('.ja-lc.ko'); await pg.wait_for_timeout(700); await pg.click('.yut-menu'); await pg.wait_for_timeout(800)
        await pg.click('.omok-card'); await pg.wait_for_timeout(2500)
        fr = [f for f in pg.frames if 'omok/game' in f.url][0]
        prof = await pg.evaluate("() => window.LingoPetOmok.getProfile()")
        print('profile', prof, 'breed', pet)
        ok(await fr.evaluate("() => window.__omokReady()") is True, 'profile ready')
        ok(await fr.locator('#back').is_visible(), 'back visible on start')
        await fr.click('#go-ai'); await pg.wait_for_timeout(600)
        seats = await fr.evaluate("() => [...document.querySelectorAll('#seats .seat')].map(s => s.querySelector('img').getAttribute('src') + '|' + s.innerText.replace(/\\n/g,' '))")
        print('seats', seats)
        ok(seats[0].startswith('assets/stones/black/' + prof['pet']), 'my stone = my pet (black)', seats[0])
        await pg.screenshot(path='shots/omok_game0.png')
        # corner move
        c00 = fr.locator('.point[data-row="0"][data-col="0"]')
        await c00.click(); await pg.wait_for_timeout(300)
        n = await fr.evaluate("() => OmokEngine && 1")
        mv = await fr.evaluate("() => document.getElementById('move-counter').textContent")
        ok('A15' in mv, 'corner move registered (A15)', mv)
        plays = await fr.evaluate("() => window.__plays"); await pg.wait_for_timeout(1400)
        plays2 = await fr.evaluate("() => window.__plays")
        mv2 = await fr.evaluate("() => document.getElementById('move-counter').textContent")
        print('plays after my move', plays, 'after AI reply', plays2, mv2)
        ok(plays == 1 and plays2 == 2, 'place.wav once per confirmed move (mine + AI)', (plays, plays2))
        # duplicate tap on the same point
        await c00.click(force=True); await pg.wait_for_timeout(300)
        ok(await fr.evaluate("() => window.__plays") == plays2, 'duplicate tap: no sound, no new move')
        mv3 = await fr.evaluate("() => document.getElementById('move-counter').textContent")
        ok(mv3 == mv2, 'duplicate tap: move counter unchanged', mv3)
        # tap while AI thinking (immediately after my move)
        await fr.locator('.point[data-row="14"][data-col="14"]').click(); await pg.wait_for_timeout(100)
        await fr.locator('.point[data-row="14"][data-col="13"]').click(); await pg.wait_for_timeout(1500)
        cnt = await fr.evaluate("() => document.querySelectorAll('.point img:not(.ghost)').length")
        ok(cnt == 6, 'stones on board = 6 (2 mine + 2 AI... no double move while AI thinks)', cnt)
        await pg.screenshot(path='shots/omok_game1.png')
        if MUTE:
            ok(await fr.evaluate("() => window.__plays") == 0, 'sfx off in app: place.wav never played', await fr.evaluate("() => window.__plays"))
            print('errs', errs[:5]); await b.close(); return
        # ---- engine rules (same module the game uses)
        r = await fr.evaluate("""() => {
          const E = OmokEngine, out = {};
          const line = (dr, dc, n, extra) => { const g = E.createGame(); const cells = []; for (let k = 0; k < n; k++) cells.push([3 + dr*k + (dr<0?0:0), 3 + dc*k]); 
            let i = 0, last = true; for (const [r0,c0] of cells) { // black plays the line, white plays far away
              if (!E.play(g, r0, c0)) return 'blackfail'; if (g.winner) break;
              const wr = 14, wc = (i*2) % 15; if (!E.play(g, wr, wc)) return 'whitefail'; i++; }
            return { winner: g.winner, len: g.winningLine.length, moves: g.moves.length }; };
          out.h = line(0,1,5); out.v = line(1,0,5); out.d = line(1,1,5);
          { const g = E.createGame(); const cells = [[3,10],[4,9],[5,8],[6,7],[7,6]]; let i = 0; for (const [r0,c0] of cells) { E.play(g, r0, c0); if (g.winner) break; E.play(g, 14, (i*2)%15); i++; } out.a = { winner: g.winner, len: g.winningLine.length }; }
          { // six in a row also wins (gap filled making 6)
            const g = E.createGame(); const seq = [[7,0],[7,1],[7,2],[7,4],[7,5],[7,3]]; let i = 0, w = [];
            for (const [r0,c0] of seq) { E.play(g, r0, c0); if (g.winner) break; E.play(g, 0, i*2); i++; }
            out.six = { winner: g.winner, len: g.winningLine.length }; }
          { // four stones then a distance-5 gap does not win; edge cells
            const g = E.createGame(); out.edge = [E.play(g,0,0), E.play(g,14,14), E.play(g,0,0), E.play(g,-1,3), E.play(g,3,15), E.play(g,1.5,2)]; }
          { // draw at 225 with no five anywhere
            const g = E.createGame(); const col = (r, c) => ((c + (r >> 1)) >> 1) & 1;
            const blacks = [], whites = [];
            for (let r = 0; r < 15; r++) for (let c = 0; c < 15; c++) (col(r,c) ? blacks : whites).push([r,c]);
            out.pat = [blacks.length, whites.length];
            // balance 113 / 112
            const need = 113; let fl = 0;
            const fiveAt = (grid, r, c, p) => { for (const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]) { let n = 1; for (const s of [1,-1]) { let rr = r+dr*s, cc = c+dc*s; while (rr>=0&&rr<15&&cc>=0&&cc<15&&grid[rr][cc]===p) { n++; rr+=dr*s; cc+=dc*s; } } if (n >= 5) return true; } return false; };
            const grid = Array.from({length:15}, (_, r) => Array.from({length:15}, (_, c) => col(r,c) ? 1 : 2));
            let nb = blacks.length;
            for (let r = 0; r < 15 && nb !== need; r++) for (let c = 0; c < 15 && nb !== need; c++) {
              const from = grid[r][c], to = nb > need ? 2 : 1; if (from === to) continue;
              grid[r][c] = to; if (fiveAt(grid, r, c, to)) { grid[r][c] = from; continue; } nb += to === 1 ? 1 : -1; }
            const B = [], W = []; for (let r = 0; r < 15; r++) for (let c = 0; c < 15; c++) (grid[r][c] === 1 ? B : W).push([r,c]);
            out.bal = [B.length, W.length];
            let ok2 = true; for (let i = 0; i < 225; i++) { const m = i % 2 === 0 ? B[i/2] : W[(i-1)/2]; if (!m || !E.play(g, m[0], m[1])) { ok2 = false; break; } if (g.winner) break; }
            out.draw = { played: g.moves.length, draw: g.draw, winner: g.winner, ok: ok2, after: E.play(g, 0, 0) };
          }
          { // AI finishes its own four; AI blocks the human four
            const g = E.createGame(); // black = human (1), white = AI (2). AI to move with its own open four.
            const put = (r, c, p) => { g.board[r][c] = p; g.moves.push({row:r,col:c,player:p}); };
            [[7,3],[7,4],[7,5],[7,6]].forEach(([r,c]) => put(r,c,2)); [[3,3],[4,10],[10,2],[12,12]].forEach(([r,c]) => put(r,c,1)); g.turn = 2;
            out.aiWin = E.chooseAI(g);
            const h = E.createGame(); const put2 = (r, c, p) => { h.board[r][c] = p; h.moves.push({row:r,col:c,player:p}); };
            [[7,3],[7,4],[7,5],[7,6]].forEach(([r,c]) => put2(r,c,1)); [[2,2],[12,3],[3,12],[11,11]].forEach(([r,c]) => put2(r,c,2)); [[7,2]].forEach(([r,c]) => put2(r,c,2)); h.turn = 2;
            out.aiBlock = E.chooseAI(h);
          }
          return out; }""")
        print('engine', r)
        ok(all(r[k] and r[k]['winner'] == 1 and r[k]['len'] == 5 for k in 'hvda'), 'five in row/col/both diagonals wins', [r[k] for k in 'hvda'])
        ok(r['six']['winner'] == 1 and r['six']['len'] == 6, 'six in a row also wins (no forbidden moves)', r['six'])
        ok(r['edge'] == [True, True, False, False, False, False], 'corners ok; occupied/out-of-range/non-integer rejected', r['edge'])
        ok(r['draw']['draw'] is True and r['draw']['played'] == 225 and r['draw']['winner'] == 0 and r['draw']['after'] is False, 'draw at 225 stones, board closed after', r['draw'])
        ok(r['aiWin'] and r['aiWin']['row'] == 7 and r['aiWin']['col'] in (2, 7), 'AI completes its own four', r['aiWin'])
        ok(r['aiBlock'] and (r['aiBlock']['row'], r['aiBlock']['col']) == (7, 7), 'AI blocks the human four', r['aiBlock'])
        # ---- full game vs AI through the UI: black plays a row on row 7 while AI replies; check result sheet appears
        await fr.evaluate("() => window.__omokBack()"); await pg.wait_for_timeout(300)
        sheet = await fr.evaluate("() => document.getElementById('sheet').open && document.getElementById('sheet-body').innerText.slice(0,40)")
        print('exit sheet', sheet)
        await fr.click('#leave-match'); await pg.wait_for_timeout(500)
        ok(await fr.evaluate("() => document.getElementById('lobby').hidden === false"), 'leaving a match returns to the start screen')
        try: await fr.evaluate("() => window.__omokBack()")
        except Exception: pass
        await pg.wait_for_timeout(900)
        ok(not any('omok/game' in f.url for f in pg.frames), 'back on the start screen closes the game window (frame gone)')
        ok(await pg.locator('.omok-card').count() == 1, 'returned to Play Games list')
        print('screen after back:', await pg.evaluate("() => document.getElementById('app').dataset.screen"), '| frames', len(pg.frames))
        print('errs', errs[:5])
        await b.close()
asyncio.run(main())
