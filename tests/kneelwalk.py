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
    for k, fl in enumerate([{'kneelWindow': True}, {'riteOver': False}]):
        page.evaluate("""fl => { var s = JSON.parse(Fort.snapshot()); s.beat = 2; s.scene = 'burial';
          Object.assign(s.flags, {gaveMirror: true, diggersAway: true, seenBurial: true}, fl); Fort.restore(JSON.stringify(s)); }""", fl)
        time.sleep(2.5); drain(page)
        page.evaluate("Fort.flag('diggersAway', false); Fort.flag('diggersBack', true); Fort.render()")
        shots = []
        for j in range(3):
            time.sleep(0.45)
            page.screenshot(path='/home/claude/review/kw_%d_%d.png' % (k, j), clip={'x': 0, 'y': 200, 'width': 1000, 'height': 420})
            shots.append(page.evaluate("Array.from(document.querySelectorAll('[data-cycle]')).filter(c => c.getAttribute('display') !== 'none' && c.closest('[data-who]')).map(c => c.closest('[data-who]').getAttribute('data-who')).join(',')"))
        print(k, shots)
    print('ERRORS', errors); b.close()
