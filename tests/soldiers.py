import time
from playwright.sync_api import sync_playwright
URL='file:///home/claude/fort/index.html'
def drain(page): page.evaluate("() => { let n = 0; while (Fort.ui.talking && n < 300) { Fort.skipLine(); n++; } }")
with sync_playwright() as p:
    b=p.chromium.launch(); page=b.new_page(viewport={'width':1280,'height':900}); errs=[]
    page.on('pageerror', lambda e: errs.append(str(e))); page.on('console', lambda m: m.type=='error' and errs.append(m.text))
    page.goto(URL); page.wait_for_selector('#overlay button:has-text("New game"):not([disabled])', timeout=60000)
    page.click('#overlay button:has-text("New game")'); page.click('.slide-skip'); time.sleep(0.6); drain(page)
    page.evaluate("Fort.setVerb('voice')"); page.locator('#scene [data-hs="sentry"]').click(force=True)
    shots=0
    for i in range(80):
        n=page.evaluate("document.querySelectorAll('#scene [data-key=\"soldierB\"] [data-cycle] image:not([display=none]), #scene [data-key=\"soldierB\"]').length")
        if page.evaluate("!!document.querySelector('#scene [data-key=\"soldierB\"]')") and shots<2:
            time.sleep(0.25); page.screenshot(path='sold%d.png'%shots, clip={'x':160,'y':56,'width':960,'height':540}); shots+=1
        if page.evaluate("!!Fort.flag('procWindow')"): break
        time.sleep(0.2)
    print('cycles', page.evaluate("[...document.querySelectorAll('#scene [data-key^=\"soldier\"]')].map(e=>e.getAttribute('data-key')+':'+!!e.querySelector('[data-cycle]'))"))
    print('ERR', errs or 'none')
