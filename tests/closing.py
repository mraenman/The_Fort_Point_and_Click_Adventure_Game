import time
exec(open('connect.py').read().split("with sync_playwright() as p:\n    b = p.chromium.launch(); page")[0])
R = '/home/claude/review/cl_'
CLIP = {'x': 0, 'y': 60, 'width': 1000, 'height': 560}
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.wait_for_selector('text=New game', timeout=60000)
    for i in range(200):
        if page.locator('#overlay button:has-text("New game")').is_enabled(): break
        time.sleep(0.2)
    page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); drain(page); quiet(page)
    state(page, 2, 'ossuary', {'seenOssuary': True})
    page.evaluate("Fort.setVerb('use'); Fort.ui.held='lantern'; Fort.click('dark')"); time.sleep(3.5)
    page.screenshot(path=R + '1_thing.png', clip=CLIP); drain(page); quiet(page)
    # 3B ending: go to stores3b
    state(page, 5, 'gate3b', {'inCoffin': True}); page.evaluate("Fort.go('stores3b')")
    for i in range(40):
        time.sleep(0.5)
        if page.evaluate("Fort.state.scene") == 'seam3b': break
        page.evaluate("Fort.ui.talking && Fort.skipLine()")
    time.sleep(1.2); page.screenshot(path=R + '2_seam.png', clip=CLIP)
    print('3B card', wait_card(page, 200)); page.evaluate("Fort.hideOverlay()")
    state(page, 3, 'pen', {}); page.evaluate("Fort.go('inside3'); Fort.say('Escort Morrow? The Commander wants your report. Immediately.', 'Runner')"); time.sleep(1.5)
    page.screenshot(path=R + '3_inside.png', clip=CLIP)
    print('ERRORS', errors); b.close()
