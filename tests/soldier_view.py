import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
with sync_playwright() as p:
    b=p.chromium.launch(); page=b.new_page(viewport={'width':1000,'height':860}, device_scale_factor=2)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    page.evaluate("v => Fort.setVerb(v)", 'voice')
    page.locator('#scene [data-hs="sentry"]').first.click(force=True)
    for i in range(80):
        time.sleep(0.25); drain(page)
        if page.evaluate("Fort.flag('procStep') >= 1"): break
    time.sleep(1.8)
    page.locator('#stage').screenshot(path='soldiers.png')
    print('step', page.evaluate("Fort.flag('procStep')"), 'ERRORS', errors)
