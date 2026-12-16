import time
from playwright.sync_api import sync_playwright
exec(open('handlines.py').read().split('with sync_playwright() as p:\n    b = p.chromium')[0])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.goto(URL)
    page.wait_for_selector('text=New game', timeout=60000)
    for i in range(200):
        if page.locator('#overlay button:has-text("New game")').is_enabled(): break
        time.sleep(0.2)
    page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); drain(page)
    start(page); coat(page); time.sleep(3); page.screenshot(path='/home/claude/review/hl_1_question.png')
    choose(page, 'sign of the Lamp')
    for i in range(30):
        if page.evaluate("Fort.ui.talking"): break
        time.sleep(0.1)
    time.sleep(2.5); page.screenshot(path='/home/claude/review/hl_3_sign.png')
    b.close()
