import asyncio, sys, json
sys.path.insert(0,'/home/claude/hub/test')
from coins import INIT, URL
from playwright.async_api import async_playwright
JS = """() => { const SC = window.__streakCore, out = {}; const DAY = 864e5, base = new Date(2026, 5, 10, 12).getTime();
  const mk = (status) => ({ album: { v: 2, cards: [] }, dog: { id: 'p1', breed: 'pom', name: 'Pomi', born: base - DAY * 40, at: base, status, xp: { v: 150, seg: base, nx: base + DAY, at: base, src: 'born' } }, grad: { v: 1, list: [], tix: {}, cur: null }, coins: { balance: 0, earned: 0, spent: 0 }, ledger: [], inv: {}, careLog: [], days: {} });
  const seq = (S, n) => { const r = []; for (let i = 0; i < n; i++) { const m = SC.mark(S, base + DAY * i); r.push([S.streak.n, m.card ? 'CARD' : m.reward ? 'coins' : '-', SC.view(S, base + DAY * i).run]); } return r; };
  let S = mk('home'); out.fresh = seq(S, 7); out.cards = S.album.cards.map((c) => c.breed + ':' + c.grant.slice(7));
  // skipped a day -> restarts at Day 1, run restarts too
  S = mk('home'); SC.mark(S, base); SC.mark(S, base + DAY); const m3 = SC.mark(S, base + DAY * 3); out.gap = [S.streak.n, !!m3.card, SC.view(S, base + DAY * 3).run];
  // view the morning after a finished cycle: day cells restart but the flame keeps counting
  S = mk('home'); seq(S, 3); out.morningAfter = SC.view(S, base + DAY * 3);
  // legacy 7-day progress: 5 of 7 done yesterday, no card yet -> today's study finishes it
  S = mk('home'); const t = (i) => SC.today(base - DAY * i); S.streak = { n: 5, last: t(1), days: [t(1), t(2), t(3), t(4), t(5)], rewards: [] };
  out.legacyView = SC.view(S, base); const ml = SC.mark(S, base); out.legacyMark = [S.streak.n, !!ml.card, SC.view(S, base).run];
  // legacy finished 7/7 yesterday (card already given): new cycle
  S = mk('home'); S.streak = { n: 7, last: t(1), days: [t(1), t(2), t(3), t(4), t(5), t(6), t(7)], rewards: [t(1)] };
  const mf = SC.mark(S, base); out.legacyDone = [S.streak.n, !!mf.card];
  // pet states: card is for the pet being raised, whatever its state
  out.status = {}; for (const st of ['home', 'departing', 'grad']) { const X = mk(st); SC.mark(X, base); SC.mark(X, base + DAY); SC.mark(X, base + DAY * 2); const c = X.album.cards[0]; out.status[st] = c ? c.breed : null; }
  // no active pet at all (graduated + not adopted yet): last graduate's breed
  S = mk('grad'); S.dog = null; S.grad.list = [{ gid: 'g1', pid: 'p0', breed: 'golden', name: 'Goldie', born: base - DAY * 90, t: base - DAY * 5, done: base - DAY * 5 }]; SC.mark(S, base); SC.mark(S, base + DAY); SC.mark(S, base + DAY * 2); out.noDog = S.album.cards.map((c) => c.breed);
  // a new breed after adoption: next cycle draws for the new pet; the old card stays
  S = mk('home'); seq(S, 3); S.dog = { id: 'p2', breed: 'ragdoll', name: 'Rag', born: base + DAY * 3, at: base, status: 'home', xp: { v: 10, seg: base, nx: base + DAY, at: base, src: 'born' } }; for (let i = 3; i < 6; i++) SC.mark(S, base + DAY * i);
  out.twoPets = S.album.cards.map((c) => c.breed + '/' + c.st); return out; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':390,'height':844}); await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(1500)
        r = await pg.evaluate(JS)
        for k,v in r.items(): print(k, json.dumps(v, ensure_ascii=False))
        print('errs', errs); await b.close()
asyncio.run(main())
