import asyncio, time, io
from farm_common import *
from PIL import Image
CASES = [('maltese', 'baby', 'hoe', 'silver'), ('giraffe', 'young', 'potato', ''), ('capybara', 'young', 'can', 'gold'), ('greyhound', 'baby', 'seeds', ''), ('panda', 'young', 'hoe', 'basic'), ('hamster', 'baby', 'can', 'basic')]
async def main():
    async with async_playwright() as p:
        b, ctx, pg, errs = await setup(p, coins=100)
        stages = {'baby': "{v:5,seg:now,nx:now+864e5,at:now,src:'born',told:1}", 'young': "{v:80,seg:now,nx:now+864e5,at:now,src:'born',told:1}"}
        ims = []
        for br, stg, act, tier in CASES:
            await pg.evaluate("([br, xp]) => { const now = Date.now(); const S = window.__pet.S; S.dog.breed = br; S.dog.xp = eval('(' + xp + ')'); S.dog.status = 'home'; }", [br, stages[stg]])
            t = int(time.time() * 1000)
            if act == 'seeds': cells = {str(i): {'tilled': True, 'plantedAt': None, 'waters': []} for i in range(10)}
            elif act == 'can': cells = {str(i): {'tilled': True, 'plantedAt': t - 3600000, 'waters': []} for i in range(10)}
            elif act == 'potato': cells = {str(i): {'tilled': True, 'plantedAt': t - 80 * 3600000, 'waters': [t - 79 * 3600000, t - 55 * 3600000, t - 30 * 3600000]} for i in range(10)}
            else: cells = {str(i): {'tilled': False, 'plantedAt': None, 'waters': []} for i in range(10)}
            mock('/__set', {'uid': UID, 'patch': {'cells': cells, 'potatoes': 0, 'seeds': 99, 'tools': {'hoe': {'basic': 9, 'silver': 9, 'gold': 9}, 'can': {'basic': 9, 'silver': 9, 'gold': 9}}}, 'bump': True})
            await to_farm(pg)
            await pick_mode(pg, act)
            if act in ('seeds', 'potato'): await pg.wait_for_timeout(1)
            await pg.locator('.fm-plot').nth(2).click()
            await pg.wait_for_timeout(860)
            im = Image.open(io.BytesIO(await pg.screenshot(clip={'x': 60, 'y': 130, 'width': 290, 'height': 190}))); ims.append(im)
            await pg.wait_for_timeout(1800)
            await pg.click('#btnBack'); await pg.wait_for_timeout(400)
        w = ims[0].width; h = ims[0].height; sh = Image.new('RGB', (w * 3, h * 2), 'white')
        for i, im in enumerate(ims): sh.paste(im, ((i % 3) * w, (i // 3) * h))
        sh.save(OUT + 'n_contact.png'); await b.close(); print('saved')
asyncio.run(main())
