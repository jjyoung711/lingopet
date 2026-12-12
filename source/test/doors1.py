"""문 따로 구매: 처음엔 낡은 문 · 문마다 따로 사기 · 벽지 사도 문은 그대로 · 옛 계정 안전하게 이전 · 모든 동물"""
import asyncio, sys, json
sys.path.insert(0, '/home/claude/hub/packs/farm/test')
from playwright.async_api import async_playwright
from farm_common import setup, check, summary, mock
OUT = '/home/claude/hub/test/shots/'
import os; os.makedirs(OUT, exist_ok=True)
DOORS = "() => { const f = document.querySelector('.rm-ent.front img.rm-img'), b = document.querySelector('.rm-ent.bath img.rm-img'); return [f ? f.src.split('/room-doors/')[1] : null, b ? b.src.split('/room-doors/')[1] : null]; }"
async def open_decor(pg):
    await pg.locator('.pr-farm').click(); await pg.wait_for_timeout(900)
    await pg.click('.fm-shopb'); await pg.wait_for_timeout(700)
    await pg.click('.sh-tabs button[data-k="decor"]'); await pg.wait_for_timeout(900)
async def cards(pg):
    return await pg.evaluate("() => [...document.querySelectorAll('.dr-card')].map(c => ({ id: c.dataset.door, on: c.classList.contains('on'), act: (c.querySelector('.dc-eq,.dc-apply,.dc-buy') || {}).className || '', txt: (c.querySelector('.dc-eq,.dc-apply,.dc-buy') || {}).textContent || '' }))")
async def main():
    async with async_playwright() as p:
        b, ctx, pg, errs = await setup(p, coins=300, login=False)
        await pg.evaluate("() => { window.__pet.S.coins.balance = 300; window.__pet.S.tutorialDone = true; }")
        await pg.wait_for_timeout(500)
        # 1) 새 계정: 낡은 문
        th = await pg.evaluate("() => [__pet.doorTheme('front'), __pet.doorTheme('bath'), __pet.S.deco && __pet.S.deco.doorsV2]")
        check('새 계정: 두 문 모두 낡은 문(default)', th[0] == 'default' and th[1] == 'default', th)
        await pg.wait_for_timeout(1500)
        d = await pg.evaluate(DOORS); check('방에 그려진 문 그림 = 낡은 문', d and d[0] and d[0].startswith('default/') and d[1].startswith('default/'), d)
        await open_decor(pg)
        cs = await cards(pg)
        ids = [c['id'] for c in cs]
        check('문 카드가 18종', len(cs) == 18, len(cs))
        check('맨 앞이 낡은 문 · Equipped', cs[0]['id'] == 'default' and cs[0]['on'] and 'dc-eq' in cs[0]['act'], cs[0])
        prices = [0 if c['id'] == 'default' else int(c['txt'].split('·')[-1]) for c in cs]
        check('싼 것부터 정렬 (0 → 40 → 80)', prices == sorted(prices) and set(prices) == {0, 40, 80}, prices)
        check('낡은 문 말고는 모두 Buy', all('dc-buy' in c['act'] for c in cs[1:]), [c['act'] for c in cs[1:4]])
        await pg.screenshot(path=OUT + 'door_shop.png')
        # 2) 사기 (basic 40) → 두 문 모두 적용 · 40 차감
        before = await pg.evaluate("() => __pet.S.coins.balance")
        await pg.locator('.dr-card[data-door="basic"] .dc-buy').click(); await pg.wait_for_timeout(700)
        after = await pg.evaluate("() => ({ c: __pet.S.coins.balance, f: __pet.doorTheme('front'), b: __pet.doorTheme('bath'), own: __pet.ownsDoor('basic'), led: __pet.S.ledger[0], pur: __pet.S.purchases[0] })")
        check('basic 문: 40코인 차감 · 두 문에 바로 적용 · 소유', before - after['c'] == 40 and after['f'] == 'basic' and after['b'] == 'basic' and after['own'], after)
        check('장부·구매 기록', after['led']['d'] == -40 and 'Basic Doors' in after['led']['w'] and after['pur']['id'] == 'door:basic', (after['led'], after['pur']))
        cs = await cards(pg); me = [c for c in cs if c['id'] == 'basic'][0]; check('basic = Equipped', me['on'])
        # 3) 두 번 눌러도 한 번만 — 이미 가진 것은 Apply
        old = [c for c in cs if c['id'] == 'default'][0]; check('낡은 문 = Apply (가진 것)', 'dc-apply' in old['act'], old['act'])
        # 4) 범위: 현관문만 → oak 사기
        await pg.locator('.dr-scope .sty-chip[data-k="front"]').click(); await pg.wait_for_timeout(400)
        await pg.locator('.dr-card[data-door="oak"] .dc-buy').click(); await pg.wait_for_timeout(700)
        th = await pg.evaluate("() => [__pet.doorTheme('front'), __pet.doorTheme('bath'), __pet.S.coins.balance]")
        check('현관문만 oak으로 · 화장실문은 basic 그대로 · 코인 40 더 차감', th[0] == 'oak' and th[1] == 'basic' and th[2] == after['c'] - 40, th)
        # 5) 코인 부족: 80짜리
        await pg.evaluate("() => { __pet.S.coins.balance = 30; }"); await open_decor(pg) if False else None
        await pg.click('.sh-tabs button[data-k="care"]'); await pg.click('.sh-tabs button[data-k="decor"]'); await pg.wait_for_timeout(700)
        await pg.locator('.dr-card[data-door="gothic"] .dc-buy').click(); await pg.wait_for_timeout(500)
        st = await pg.evaluate("() => ({ c: __pet.S.coins.balance, own: __pet.ownsDoor('gothic'), th: __pet.doorTheme('front') })")
        check('코인 부족이면 안 사짐 · 문 안 바뀜', st['c'] == 30 and not st['own'] and st['th'] == 'oak', st)
        # 6) 벽지를 사도 문은 안 따라옴
        await pg.evaluate("() => { __pet.S.coins.balance = 500; }")
        r = await pg.evaluate("() => { const r = __pet.buyDeco('wall-forest', 'test-w1'); return [r.ok, __pet.doorTheme('front'), __pet.doorTheme('bath'), __pet.ownsDoor('forest')]; }")
        check('벽지(forest)를 사도 문은 그대로 · forest 문은 안 생김', r[0] and r[1] == 'oak' and r[2] == 'basic' and r[3] is False, r)
        # 7) 안 가진 문은 적용 안 됨 (코드로 밀어도)
        r = await pg.evaluate("() => __pet.applyDoors('both', 'royal')"); check('안 가진 문 적용 거절', r['ok'] is False and r['why'] == 'notowned', r)
        # 8) 방 화면 반영
        await pg.click('#btnBack'); await pg.wait_for_timeout(900)
        await pg.evaluate("() => 0"); await pg.wait_for_timeout(1500)
        d = await pg.evaluate(DOORS); check('방의 문 그림: 현관 oak · 화장실 basic', d and d[0].startswith('oak/front') and d[1].startswith('basic/bath'), d)
        await pg.screenshot(path=OUT + 'door_room.png')
        print('errors:', errs[:4]); await b.close()
        # ── 이전(옛 계정) ──
        b, ctx, pg, errs = await setup(p, coins=300, login=False)
        R = await pg.evaluate("""() => { const S = __pet.S, t = Date.now();
          S.coins.balance = 321;
          S.deco = { wall: 'wall-oak', floor: 'floor-default', owned: { 'wall-oak': t - 5, 'wall-forest': t - 4, 'wall-ribbon': t - 3 }, doors: { front: null, bath: 'gothic' } };
          S.village = { v: 1, houses: [{ id: 'h0', first: 1, t, x: .5, y: .5, th: 'default' }, { id: 'h1', t, x: .3, y: .3, th: 'default', home: {}, deco: { wall: 'wall-ribbon', floor: 'floor-default', doors: {} }, beq: {} }], res: 'h0', done: {} };
          const before = JSON.stringify([S.coins.balance, S.deco.owned]);
          const d = __pet.deco();
          return { v2: S.deco.doorsV2, doors: S.deco.doors, own: Object.keys(S.deco.doorOwn).sort(), h1: S.village.houses[1].deco.doors, coins: S.coins.balance, ownedSame: JSON.stringify([S.coins.balance, S.deco.owned]) === before, front: __pet.doorTheme('front'), bath: __pet.doorTheme('bath') }; }""")
        check('옛 계정: 이전 표식 · 안 골랐던 현관문은 벽지(oak)를 따라가던 모습 그대로 고정', R['v2'] == 1 and R['doors']['front'] == 'oak' and R['doors']['bath'] == 'gothic', R['doors'])
        check('옛 계정: 산 벽지(oak·forest·ribbon)의 문 + 쓰던 문(gothic)을 가진 것으로', R['own'] == ['forest', 'gothic', 'oak', 'ribbon'], R['own'])
        check('옛 계정: 다른 집의 문도 그 집 벽지(ribbon) 모습 그대로', R['h1'] == {'front': 'ribbon', 'bath': 'ribbon'}, R['h1'])
        check('옛 계정: 코인·산 벽지 그대로', R['ownedSame'] and R['coins'] == 321)
        check('옛 계정: 지금 문이 그대로 보임', R['front'] == 'oak' and R['bath'] == 'gothic')
        R2 = await pg.evaluate("""() => { const S = __pet.S; S.village = null; S.deco = { wall: 'wall-default', floor: 'floor-default', owned: {} }; __pet.deco(); return { own: Object.keys(S.deco.doorOwn), f: __pet.doorTheme('front'), b: __pet.doorTheme('bath'), doors: S.deco.doors }; }""")
        check('옛 계정(산 것 없음): 낡은 문 · 가진 문 없음(낡은 문은 기본)', R2['own'] == [] and R2['f'] == 'default' and R2['b'] == 'default', R2)
        # 두 번 이전해도 같은 결과 (표식)
        R3 = await pg.evaluate("() => { const S = __pet.S; const a = JSON.stringify(S.deco); __pet.deco(); __pet.deco(); return JSON.stringify(S.deco) === a; }"); check('이전은 한 번만', R3)
        # 모든 동물
        for sp, n in [('cat', 0), ('rabbit', 0), ('hamster', 0)]:
            b2, c2, pg2, e2 = await setup(p, coins=200, login=False, sp=sp, breed_nth=n)
            await pg2.evaluate("() => { __pet.S.coins.balance = 200; }")
            r = await pg2.evaluate("() => { const a = __pet.doorTheme('front'); const r = __pet.buyDoor('modern', 'm1'); __pet.applyDoors('both', 'modern'); return [a, r.ok, r.price, __pet.doorTheme('bath'), __pet.S.coins.balance]; }")
            check(f'{sp}: 낡은 문 시작 → modern 80코인 구입·적용', r[0] == 'default' and r[1] and r[2] == 80 and r[3] == 'modern' and r[4] == 120, r)
            await b2.close()
        print('errors2:', errs[:4]); summary(); await b.close()
asyncio.run(main())
