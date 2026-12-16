import time
from playwright.sync_api import sync_playwright
URL='file:///home/claude/fort/index.html'
with sync_playwright() as p:
    b=p.chromium.launch(); page=b.new_page(viewport={'width':1280,'height':900}); errs=[]
    page.on('pageerror', lambda e: errs.append(str(e))); page.on('console', lambda m: m.type=='error' and errs.append(m.text))
    page.goto(URL); page.wait_for_selector('#overlay button:has-text("New game"):not([disabled])', timeout=60000)
    page.click('#overlay button:has-text("New game")'); time.sleep(0.8)
    page.screenshot(path='sl1.png')
    for i in range(4): page.locator('#slides').click(position={'x':500,'y':200}); time.sleep(0.5)
    page.screenshot(path='sl5.png')
    print('ERR', errs or 'none')
