import time
from playwright.sync_api import sync_playwright
exec(open('c3.py').read().split('with sync_playwright() as p:\n    b = p.chromium')[0])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.wait_for_selector('text=New game', timeout=60000)
    for i in range(200):
        if page.locator('#overlay button:has-text("New game")').is_enabled(): break
        time.sleep(0.2)
    page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); drain(page)
    page.evaluate("Fort.hideOverlay(); Fort.startBeat3B(null)")
    for i in range(30):
        page.evaluate("Fort.skipLine && Fort.skipLine()"); time.sleep(0.1)
        if page.evaluate("Fort.state.flags.brannHere"): break
    shots=[]
    for k in range(4):
        time.sleep(0.35); page.screenshot(path='/home/claude/review/walk_%d.png' % k, clip={'x': 0, 'y': 260, 'width': 700, 'height': 300})
        vis = page.evaluate("Array.from(document.querySelectorAll('[data-cycle]')).map(c => c.getAttribute('display') + ':' + Array.from(c.children).findIndex(g => g.getAttribute('display') !== 'none'))")
        shots.append(vis)
    print(shots); print('ERRORS', errors); b.close()
