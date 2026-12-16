import time
from playwright.sync_api import sync_playwright
URL='file:///home/claude/fort/index.html'
def drain(page): page.evaluate("() => { let n = 0; while (Fort.ui.talking && n < 300) { Fort.skipLine(); n++; } }")
with sync_playwright() as p:
    b=p.chromium.launch(); page=b.new_page(viewport={'width':1280,'height':900}); errs=[]
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(URL); page.wait_for_selector('#overlay button:has-text("New game"):not([disabled])', timeout=60000)
    page.click('#overlay button:has-text("New game")'); page.click('.slide-skip'); time.sleep(0.6); drain(page)
    page.evaluate("Fort.setVerb('voice')"); page.locator('#scene [data-hs="sentry"]').click(force=True)
    for i in range(100):
        if page.evaluate("!!document.querySelector('#scene [data-key=\"soldierA\"]')"): break
        time.sleep(0.1)
    time.sleep(0.3); page.screenshot(path='/tmp/sold_a.png', clip={'x':500,'y':200,'width':400,'height':400})
    time.sleep(1.2); page.screenshot(path='/tmp/sold_b.png', clip={'x':500,'y':200,'width':400,'height':400})
    print('ERR', errs or 'none')
