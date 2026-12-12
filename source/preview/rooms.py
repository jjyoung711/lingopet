import asyncio, sys
from playwright.async_api import async_playwright
JS = open('/home/claude/hub/src/home_rooms.js', encoding='utf-8').read() + open('/home/claude/hub/src/home_items.js', encoding='utf-8').read()
EXTRA = open(sys.argv[2], encoding='utf-8').read() if len(sys.argv) > 2 else ''
BODY = sys.argv[3] if len(sys.argv) > 3 else "['dog','cat','hamster','rabbit'].map(k => `<div class=b>${ROOM_SVG[k]}</div>`).join('')"
HTML = """<!doctype html><style>body{margin:0;background:#fff;display:grid;grid-template-columns:repeat(2,400px);gap:8px;padding:8px;font:12px sans-serif}
.b{position:relative;width:400px;height:300px;overflow:hidden;border-radius:12px}.b>svg{position:absolute;inset:0;width:100%;height:100%}
.t{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;width:190px;height:150px;background:#F6F8F9;border-radius:14px;padding:8px;box-sizing:border-box}.t svg{max-width:100%;max-height:110px;width:100%}
</style><body><script>const spOf=()=>({id:'dog'});""" + JS + EXTRA + """;document.body.innerHTML = """ + BODY + """;</script>"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 830, 'height': 640}, device_scale_factor=1.5)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.set_content(HTML); await pg.wait_for_timeout(400)
        await pg.screenshot(path=sys.argv[1], full_page=True); print('errors', errs)
        await b.close()
asyncio.run(main())
