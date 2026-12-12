"""감자밭 검사 6 (⑩): 22종 × (유아·청년) — 서 있는 그림·동작 시트 9장이 모두 있고, 화면이 품종·단계에 맞는 파일을 쓰고, 도구 등급에 맞는 시트로 그려지는지"""
import asyncio, time, json
from farm_common import *
ROSTER = ['maltese', 'greyhound', 'shihtzu', 'pom', 'golden', 'yorkie', 'jrt', 'chihuahua', 'white_poodle', 'korshort', 'british', 'siamese', 'ragdoll', 'minirex', 'lop', 'hamster', 'djungarian', 'giraffe', 'sloth', 'capybara', 'panda', 'red_panda']
SHEETS = ['approach', 'till-worn', 'till-silver', 'till-gold', 'sow', 'water-worn', 'water-silver', 'water-gold', 'harvest']
async def main():
    async with async_playwright() as p:
        b, ctx, pg, errs = await setup(p, coins=100)
        # 1) 파일: 44 × (서 있는 1 + 시트 9)
        bad = await pg.evaluate("""async ([roster, sheets]) => {
          const load = (u) => new Promise((res) => { const i = new Image(); i.onload = () => res([u, i.naturalWidth, i.naturalHeight]); i.onerror = () => res([u, 0, 0]); i.src = u; });
          const out = [];
          for (const id of roster) for (const st of ['baby', 'young']) {
            const k = id + '-' + st; const r = [await load('assets/farm/pets/idle/' + k + '.webp')];
            for (const s of sheets) r.push(await load('assets/farm/pets/motion/' + k + '/' + s + '.webp'));
            for (const [u, w, h] of r) { const want = u.includes('/motion/') ? [960, 640] : [320, 320]; if (w !== want[0] || h !== want[1]) out.push([u, w, h]); }
          }
          return out; }""", [ROSTER, SHEETS])
        check('44종 서 있는 그림(320²) + 동작 9장(960×640) 모두 있음·크기 맞음', not bad, bad[:5])
        # 2) 화면이 맞는 파일을 쓰는지 + 도구 등급 시트
        mock('/__set', {'uid': UID, 'patch': {'tools': {'hoe': {'basic': 99, 'silver': 99, 'gold': 99}, 'can': {'basic': 99, 'silver': 99, 'gold': 99}}, 'seeds': 99}, 'bump': True})
        stages = {'baby': "{v:5,seg:now,nx:now+864e5,at:now,src:'born',told:1}", 'young': "{v:80,seg:now,nx:now+864e5,at:now,src:'born',told:1}"}
        tiers = ['silver', 'silver', 'silver']; fails = []; n = 0; frames = []
        used = set()
        for bi, br in enumerate(ROSTER):
            for si, (stg, xp) in enumerate(stages.items()):
                await pg.evaluate("([br, xp]) => { const now = Date.now(); const S = window.__pet.S; S.dog.breed = br; S.dog.xp = eval('(' + xp + ')'); S.dog.status = 'home'; }", [br, xp])
                await pg.wait_for_timeout(120)
                await to_farm(pg)
                idle = await pg.evaluate("() => document.querySelector('.fm-art').style.backgroundImage")
                want = f'pets/idle/{br}-{stg}.webp'
                if want not in idle: fails.append(('idle', br, stg, idle))
                tier = tiers[(bi + si) % 3]; act = ['hoe', 'seeds', 'can', 'potato'][(bi * 2 + si) % 4]
                # 칸 상태를 그 동작이 되게: 새 밭 → 갈기 필요하면 그대로, 심기는 갈아둔 칸, 물/수확은 심은·익은 칸
                t = int(time.time() * 1000); cells = {}
                if act == 'seeds': cells = {str(i): {'tilled': True, 'plantedAt': None, 'waters': []} for i in range(10)}
                elif act == 'can': cells = {str(i): {'tilled': True, 'plantedAt': t - 3600000, 'waters': []} for i in range(10)}
                elif act == 'potato': cells = {str(i): {'tilled': True, 'plantedAt': t - 80 * 3600000, 'waters': [t - 79 * 3600000, t - 55 * 3600000, t - 30 * 3600000]} for i in range(10)}
                else: cells = {str(i): {'tilled': False, 'plantedAt': None, 'waters': []} for i in range(10)}
                mock('/__set', {'uid': UID, 'patch': {'cells': cells, 'potatoes': 0, 'seeds': 99}, 'bump': True})
                await pg.evaluate("() => document.dispatchEvent(new Event('visibilitychange'))"); await pg.wait_for_timeout(700)
                await pick_mode(pg, act)
                pass
                if act in ('seeds', 'potato'): await pg.wait_for_timeout(1); await pg.wait_for_timeout(80)
                await pg.locator('.fm-plot').nth(4).click()
                seen = set(); urls = set()
                for k in range(34):
                    await pg.wait_for_timeout(55)
                    bgi = await pg.evaluate("() => document.querySelector('.fm-art').style.backgroundImage")
                    urls.add(bgi)
                    if k == 15 and (bi in (0, 17, 19) and si == 1): frames.append((br, stg, act, await pg.screenshot(clip={'x': 0, 'y': 200, 'width': 412, 'height': 420})))
                key = {'hoe': 'till-' + ('worn' if tier == 'basic' else tier), 'seeds': 'sow', 'can': 'water-' + ('worn' if tier == 'basic' else tier), 'potato': 'harvest'}[act]
                used.add(key)
                mo = [u for u in urls if '/motion/' in u]
                names = {u.split('/')[-1].split('.')[0] for u in mo}
                if 'approach' not in names or key not in names: fails.append(('anim', br, stg, act, tier, sorted(names)))
                if any(f'/motion/{br}-{stg}/' not in u for u in mo): fails.append(('wrong-pet-dir', br, stg, [u for u in mo if f'/motion/{br}-{stg}/' not in u][:2]))
                other = names - {'approach', key}
                if other: fails.append(('wrong-tool-sheet', br, stg, act, tier, sorted(other)))
                n += 1
                await pg.click('#btnBack'); await pg.wait_for_timeout(450)
        check(f'⑩ 22종×2단계({n}조합) 모두: 서 있는 그림=품종·단계 · 접근→동작 시트=도구 등급', not fails, fails[:5])
        check('동작 시트 종류 모두 사용됨', used == {'till-silver', 'sow', 'water-silver', 'harvest'}, sorted(used))
        from PIL import Image; import io
        if frames:
            ims = [Image.open(io.BytesIO(f[3])) for f in frames]; w = sum(i.width for i in ims); h = max(i.height for i in ims)
            sh = Image.new('RGB', (w, h), 'white'); x = 0
            for i in ims: sh.paste(i, (x, 0)); x += i.width
            sh.save(OUT + 'm_contact.png'); print('   접촉 순간 사진:', [(f[0], f[1], f[2]) for f in frames])
        print('errors:', errs[:5]); summary(); await b.close()
asyncio.run(main())
