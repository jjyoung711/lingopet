"""204단계: WebKit(아이폰 크기)에서 — 펫 고르기 · 병음 6단계 · 성모 예시 · 코인 · More finals"""
import sys, traceback
from wk_util import *
from selenium.webdriver.common.by import By
SHOT = '/home/claude/hub/test/shots/wk_'
d = start()
try:
    d.get('http://127.0.0.1:8766/index.html'); wait(2500)
    js(d, "sessionStorage.setItem('ig-seen','1')"); d.refresh(); wait(2500)
    print('UA iPhone?', js(d, "return /iPhone/.test(navigator.userAgent)"), 'viewport', js(d, "return [innerWidth, innerHeight]"), 'screen', js(d, "return document.getElementById('app').dataset.screen"))
    d.save_screenshot(SHOT + '0.png')
    if js(d, "return !!document.querySelector('.hub-shop, .hub-pet')"): click(d, '.hub-shop, .hub-pet'); wait(1500)
    click(d, '.j-next'); wait(500)
    inp = d.find_element(By.CSS_SELECTOR, '.j-field input'); inp.send_keys('Mina'); click(d, '.j-next'); wait(900)
    d.save_screenshot(SHOT + '1_pick.png')
    print('picker labels', js(d, "return [...document.querySelectorAll('.j-sp, .j-breed')].map(e => e.innerText.trim()).filter(Boolean)"), 'icons', js(d, "return [...document.querySelectorAll('.j-sp .av')].map(e => Math.round(e.getBoundingClientRect().width))"))
    click(d, '.j-sp[data-sp="other"]'); wait(800); click(d, '.j-breed', 4); wait(600)
    d.save_screenshot(SHOT + '2_other.png')
    click(d, '.j-next'); wait(600)
    inp = d.find_element(By.CSS_SELECTOR, '.j-field input'); inp.send_keys('Bebe'); click(d, '.j-next'); wait(1200)
    if js(d, "return !!document.querySelector('.j-next')"): click(d, '.j-next'); wait(2500)
    d.save_screenshot(SHOT + '3_room.png')
    print('room', js(d, "return document.getElementById('app').dataset.screen"), 'baby', js(d, "return !!document.querySelector('.rm-dog.baby')"))
    # 중국어 병음
    js(d, "document.getElementById('btnWork').click()"); wait(900)
    click(d, '.ja-lc.zh'); wait(1000)
    js(d, "[...document.querySelectorAll('button')].find(b => /Pinyin/.test(b.textContent)).click()"); wait(1500)
    print('menu', js(d, "return [...document.querySelectorAll('.py-stage b')].map(e => e.textContent)"), js(d, "return document.querySelector('.ip-n').textContent"))
    d.save_screenshot(SHOT + '4_menu.png')
    click(d, '.py-stage', 2); wait(1500)
    click(d, '.py-cell[data-sound="ge1"]'); wait(2500)
    print('more g', js(d, "return [...document.querySelectorAll('.py-more:not([hidden]) .py-cell')].map(e => e.textContent)"))
    b0 = bal(d)
    for k in ('gao1', 'gou3', 'gua1'):
        click(d, f'.py-more .py-cell[data-sound="{k}"]'); wait(2600)
    print('coins after 3 taps', b0, '->', bal(d), 'note', js(d, "return document.querySelector('.py-note').textContent"))
    d.save_screenshot(SHOT + '5_init.png')
    js(d, "document.getElementById('btnBack').click()"); wait(1200)
    click(d, '.py-stage', 3); wait(1500)
    print('tabs', js(d, "return [...document.querySelectorAll('.py-tab')].map(e => [e.textContent, Math.round(e.getBoundingClientRect().top)])"))
    d.save_screenshot(SHOT + '6_fin.png')
    click(d, '.py-tab', 1); wait(600)
    click(d, '.py-start .cta'); wait(2000)
    print('practice', js(d, "return [...document.querySelectorAll('.ja-o')].map(e => e.textContent.trim())"))
    d.save_screenshot(SHOT + '7_q.png')
    print('console errors?', js(d, "return window.__errs || null"))
except Exception:
    traceback.print_exc()
finally:
    d.quit()
