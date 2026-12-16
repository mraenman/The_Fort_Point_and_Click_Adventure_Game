import time
from playwright.sync_api import sync_playwright
exec(open('b3lib.py').read().replace("exec(open('play2.py').read().split(\"with sync_playwright() as p:\")[0])", open('play2.py').read().split("with sync_playwright() as p:")[0]))
with sync_playwright() as p:
    b=p.chromium.launch(); page=b.new_page(viewport={'width':1280,'height':900})
    page.goto(URL); page.wait_for_selector('#overlay button:has-text("New game"):not([disabled])', timeout=60000)
    start(page); page.evaluate("Fort.go('tent')"); time.sleep(1); drain(page)
    page.evaluate("Fort.flag('watching',false); Fort.flag('examLamp','lean'); Fort.render()"); time.sleep(0.3)
    print(page.evaluate("[...document.querySelectorAll('.b3-flame')].map(e=>e.outerHTML+' | '+e.parentNode.getAttribute('transform'))"))
    print(page.evaluate("document.querySelector('#scene svg').innerHTML.slice(0,400)"))
