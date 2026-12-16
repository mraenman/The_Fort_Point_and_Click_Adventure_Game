import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
with sync_playwright() as p:
    b=p.chromium.launch(); page=b.new_page(viewport={'width':1000,'height':860})
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    page.evaluate("() => { Object.assign(Fort.state.flags, {isSentry:true, seenLamp4:true, cartArrived:true, signed:true, lamp4Lit:true, pikeHere:true, noticeTaken:true}); Fort.render(); }")
    act(page, 'talk', 'sergeant')
    page.locator('#dialogue .choices button', has_text='gift').click()
    time.sleep(0.5)
    page.screenshot(path='v3_pike.png')
    b.close()
