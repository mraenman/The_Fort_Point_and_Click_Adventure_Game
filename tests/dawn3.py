import time
from playwright.sync_api import sync_playwright
exec(open('dawn.py').read().split('with sync_playwright() as p:\n    b = p.chromium')[0])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.goto(URL); time.sleep(1.5)
    after_fire(page)
    act(page, 'talk', 'dunmore'); choose(page, 'stand vigil until dawn'); quiet(page); time.sleep(0.5); quiet(page)
    page.click('.exit.right')
    for i in range(80):
        if page.evaluate("Fort.state.scene") == 'gatedawn': break
        time.sleep(0.1)
    time.sleep(1.2); page.screenshot(path='/home/claude/review/gd_1.png')
    shots = 1
    for i in range(30):
        if not page.evaluate("Fort.ui.talking"): break
        page.evaluate("Fort.skipLine()"); time.sleep(1.4); shots += 1
        if shots in (2, 3, 5): page.screenshot(path='/home/claude/review/gd_%d.png' % shots)
    quiet(page); time.sleep(1); page.screenshot(path='/home/claude/review/gd_end.png')
    print('edgar', page.evaluate("Fort.state.edgar"), 'ERRORS', errors); b.close()
