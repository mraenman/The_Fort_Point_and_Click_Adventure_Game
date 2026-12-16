import time
from playwright.sync_api import sync_playwright
URL='file:///home/claude/fort/index.html'
with sync_playwright() as p:
    b=p.chromium.launch(); page=b.new_page(viewport={'width':1280,'height':900}); errs=[]
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(URL); page.evaluate("localStorage.setItem('fort-meta', JSON.stringify({endings:{kicked:1,'held':1,'breathing':1}, beat1Done:1}))"); page.reload()
    page.wait_for_selector('#overlay button:has-text("New game"):not([disabled])', timeout=60000)
    page.click('#overlay button:has-text("Endings")'); time.sleep(0.2)
    page.locator('.hint-btn').nth(1).click(); time.sleep(0.1)
    page.screenshot(path='m_endings1.png'); print(page.locator('#overlay h2').inner_text(), errs)
