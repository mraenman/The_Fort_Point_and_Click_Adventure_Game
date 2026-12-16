import time
from playwright.sync_api import sync_playwright
exec(open('connect.py').read().split("with sync_playwright() as p:\n    b = p.chromium.launch(); page")[0])
R = '/home/claude/review/pat_'
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.wait_for_selector('text=New game', timeout=60000)
    for i in range(200):
        if page.locator('#overlay button:has-text("New game")').is_enabled(): break
        time.sleep(0.2)
    page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); drain(page); quiet(page)
    page.evaluate("""() => { var s = JSON.parse(Fort.snapshot()); s.beat = 2; s.scene = 'burial'; Fort.restore(JSON.stringify(s)); Fort.go('road'); }""")
    t0 = time.time(); ms = page.evaluate("Fort.Layers.pathMs([{x:-40,y:312,s:0.42},{x:720,y:312,s:0.42}])"); print('crossing ms', round(ms))
    for k in range(3):
        time.sleep([3, ms/2000, ms/2000 + 20][k]); drain(page)
        page.screenshot(path=R + '%d.png' % k, clip={'x': 0, 'y': 60, 'width': 1000, 'height': 560})
        print(round(time.time()-t0,1), 'start', page.evaluate("!!Fort.state.flags.patrolStart"), 'passed', page.evaluate("!!Fort.state.flags.patrolPassed"))
    quiet(page)
    print('look', act(page, 'look', 'patrol'))
    print('talk 1', act(page, 'talk', 'patrol'))
    page.evaluate("Fort.setVerb('talk'); Fort.click('patrol')"); print('talk 2 ->', wait_card(page, 200))
    page.locator('#overlay button').first.click(); time.sleep(1); quiet(page); print('retry ->', sc(page))
    time.sleep(ms/1000 + 3); print('still there: halted', page.evaluate("!!Fort.state.flags.patrolHalted"), 'passed', page.evaluate("!!Fort.state.flags.patrolPassed"), 'patrol drawn', page.evaluate("document.querySelectorAll('[data-hs=patrol]').length"))
    print('ERRORS', errors); b.close()
