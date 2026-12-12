import asyncio, sys
sys.path.insert(0,'/home/claude/hub/test')
from coins import INIT, URL
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(1500)
        r = await pg.evaluate("""() => { const T = window.__wordArt.topics(); const out = {}; T.forEach(t => t.words.forEach(w => { if (['밖','여기','거기','옆'].includes(w.ko)) out[w.ko] = w.art; })); 
          const html = ['밖','여기','거기','옆'].map(ko => { const tmp = {}; WordArt.apply([[{ ko, en: '' }]], tmp, 'il'); const w = Object.values(tmp)[0]; return `<div style="display:inline-block;width:170px;height:130px;margin:6px;background:#FFF6E8;border-radius:14px">${w || ''}</div>`; }).join('');
          document.body.innerHTML = '<div style="padding:10px;background:#fff">' + html + '</div>'; return out; }""")
        print(r)
        await pg.wait_for_timeout(800)
        await pg.screenshot(path='/tmp/wa3.png', clip={'x':0,'y':0,'width':390,'height':330})
        print(errs); await b.close()
asyncio.run(main())
