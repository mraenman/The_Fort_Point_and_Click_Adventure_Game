import time
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); page=b.new_page(viewport={'width':1000,'height':860})
    errs=[]; page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto('file:///home/claude/fort/index.html'); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3)
    page.click('#notebook-btn'); time.sleep(0.2)
    print(page.locator('#overlay button').all_inner_texts())
    page.locator('#overlay button', has_text='Think it through').click(); time.sleep(0.2)
    print(page.locator('#overlay').inner_text()[:400]); print(errs)
    b.close()
