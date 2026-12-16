import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    page.evaluate("() => { Fort.hideOverlay(); Fort.startBeat2(null); }"); settle(page)
    act(page, 'voice', 'tully')
    print('active after voice:', page.evaluate("!!Fort.Procedure.active"), page.evaluate("Fort.state.log.slice(-2).map(e=>e.text)"))
    for i in range(120):
        if page.evaluate("Fort.flag('procWindow')"): break
        time.sleep(0.25)
    print('window:', page.evaluate("Fort.flag('procWindow')"), page.evaluate("Fort.flag('procName')"), page.locator('#scene [data-hs="coffin4"]').count())
    page.evaluate("v => Fort.setVerb(v)", 'use')
    page.locator('#scene [data-hs="coffin4"]').first.click(force=True)
    time.sleep(0.5)
    print('after click:', page.evaluate("!!Fort.Procedure.active"), page.evaluate("Fort.state.log.slice(-3).map(e=>e.text)"))
    print(errors)
