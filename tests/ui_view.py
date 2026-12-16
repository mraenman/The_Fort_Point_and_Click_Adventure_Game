import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860}, device_scale_factor=2)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    act(page, 'look', 'board') if False else None
    page.evaluate("Fort.setVerb('look')")
    page.evaluate("Fort.ui.disabled = {voice:true}; Fort.render()")
    page.evaluate("Fort.give('mirror')"); drain(page)
    page.screenshot(path='/home/claude/review/ui_main.png', full_page=True)
    page.evaluate("Fort.ui.disabled = {}; Fort.render()")
    page.click('#notebook-btn'); time.sleep(0.3)
    page.screenshot(path='/home/claude/review/ui_card.png')
    print('ERRORS', errors or 'none')
    b.close()
