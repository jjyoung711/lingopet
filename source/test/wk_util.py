"""WebKit(사파리 엔진) 확인용 — WebKitGTK MiniBrowser를 아이폰 크기·아이폰 UA로 띄움 (Xvfb 안에서 실행)"""
import time
from selenium import webdriver
from selenium.webdriver.common.by import By
UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
def start(w=390, h=844):
    o = webdriver.WebKitGTKOptions()
    o.binary_location = '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser'
    o.add_argument('--automation'); o.add_argument('--user-agent=' + UA)
    d = webdriver.WebKitGTK(options=o)
    d.set_window_size(w, h + 80)
    return d
def js(d, s, *a): return d.execute_script(s, *a)
def wait(ms): time.sleep(ms / 1000)
def click(d, sel, n=0):
    els = d.find_elements(By.CSS_SELECTOR, sel); js(d, 'arguments[0].scrollIntoView({block:"center"}); arguments[0].click();', els[n])
def bal(d): return int(d.find_element(By.CSS_SELECTOR, '#btnMe').get_attribute('aria-label').rsplit(':', 1)[1].strip())
