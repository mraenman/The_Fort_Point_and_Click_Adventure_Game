import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    page.evaluate("() => { Fort.hideOverlay(); Fort.startBeat2(null); }"); settle(page)
    act(page, 'voice', 'dunmore')
    for i in range(30):
        time.sleep(2); drain(page)
        st = page.evaluate("[!!Fort.Procedure.active, Fort.flag('procStep'), document.querySelector('#overlay').className]")
        print(i, st)
        if not st[0]: break
    print(page.evaluate("document.querySelector('#overlay').innerText.slice(0,200)"))
    print(errors)
