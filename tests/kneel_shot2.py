import time
from playwright.sync_api import sync_playwright
exec(open('c3.py').read().split('with sync_playwright() as p:\n    b = p.chromium')[0])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.goto(URL); page.wait_for_selector('text=New game', timeout=60000)
    for i in range(200):
        if page.locator('#overlay button:has-text("New game")').is_enabled(): break
        time.sleep(0.2)
    page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); drain(page)
    for i, fl in enumerate([{'gaveMirror': True}, {'gaveMirror': True, 'kneelWindow': True}]):
        page.evaluate("""fl => { var s = JSON.parse(Fort.snapshot()); s.beat = 2; s.scene = 'burial'; Object.assign(s.flags, fl, {diggersAway: true, seenBurial: true});
          Fort.restore(JSON.stringify(s)); }""", fl)
        time.sleep(2.5); drain(page); page.screenshot(path='/home/claude/review/kneel_%d.png' % i, clip={'x': 0, 'y': 60, 'width': 1000, 'height': 560})
        print(i, page.evaluate("Array.from(document.querySelectorAll('[data-who=\"Corporal Dunmore\"] image')).map(e => e.getAttribute('href').split('/').pop()).join(',')"))
    page.evaluate("Fort.say('Regulation straight, Private.', 'Corporal Dunmore')"); time.sleep(0.6)
    page.screenshot(path='/home/claude/review/kneel_talk.png', clip={'x': 300, 'y': 260, 'width': 500, 'height': 330})
    print('talk frame shown', page.evaluate("Array.from(document.querySelectorAll('[data-who=\"Corporal Dunmore\"] [data-frame=talk]')).map(e => e.getAttribute('display')).join(',')"))
    b.close()
