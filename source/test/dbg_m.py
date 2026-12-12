import asyncio
from playwright.async_api import async_playwright
from coins import adopt
from match2 import FAKE, open_unit
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 393, 'height': 852}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE); pg = await ctx.new_page(); await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(900); await pg.mouse.click(5, 300); await adopt(pg, 'dog', 1, 'Bo')
        await open_unit(pg, 0)
        print(await pg.evaluate("() => [...document.querySelectorAll('.wm-card')].map(e => { const t = e.querySelector('.wm-txt'); return [t.textContent, t.style.fontSize, e.classList.contains('brk'), t.scrollWidth, t.clientWidth, t.scrollHeight, e.offsetWidth, e.offsetHeight]; })"))
        print(await pg.evaluate("() => { const t = [...document.querySelectorAll('.wm-txt')].sort((a, b) => b.textContent.length - a.textContent.length)[0]; t.textContent = 'the United States'; const o = [t.textContent]; for (const px of [22, 18, 16, 14, 12, 11]) { t.style.fontSize = px + 'px'; o.push([px, t.scrollWidth, t.clientWidth, t.scrollHeight, t.getBoundingClientRect().width, getComputedStyle(t).whiteSpace, getComputedStyle(t.parentNode).width]); } return o; }"))
        await pg.evaluate("document.querySelectorAll('.wm-card').forEach(e => e.classList.add('up'))"); await pg.wait_for_timeout(600)
        await pg.screenshot(path='shots/m_393_faces.png')
        await b.close()
asyncio.run(main())
