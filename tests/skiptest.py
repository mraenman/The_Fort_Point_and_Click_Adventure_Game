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
    page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); drain(page); quiet(page)
    page.evaluate("Fort.hideOverlay(); Fort.startBeat3B(null)"); time.sleep(0.3)
    box = page.locator('#stage').bounding_box()
    seen = []
    for k in range(6):
        cap = page.evaluate("(document.getElementById('caption').textContent || '') + '|' + (document.getElementById('speech').textContent || '')")
        busy = page.evaluate("Fort.ui.busy"); talking = page.evaluate("Fort.ui.talking")
        seen.append((round(time.time() % 100, 1), busy, talking, cap[:50]))
        page.mouse.click(box['x'] + 150, box['y'] + box['height'] - 60)   # empty ground, bottom left
        time.sleep(0.25)
    for s in seen: print(s)
    print('after clicks: busy', page.evaluate("Fort.ui.busy"), 'talking', page.evaluate("Fort.ui.talking"), 'scene', page.evaluate("Fort.state.scene"), 'edgar x', page.evaluate("Math.round(Fort.state.edgar.x)"))
    print('ERRORS', errors); b.close()
