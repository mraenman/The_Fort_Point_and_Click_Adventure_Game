import time
from playwright.sync_api import sync_playwright
exec(open('connect.py').read().split("with sync_playwright() as p:\n    b = p.chromium.launch(); page")[0])
R = '/home/claude/review/as_'
CLIP = {'x': 0, 'y': 60, 'width': 1000, 'height': 560}
def go(page, beat, scene, flags):
    page.evaluate("""([b, sc, fl]) => { Fort.hideOverlay(); var s = JSON.parse(Fort.snapshot()); s.beat = b; s.scene = sc; Object.assign(s.flags, fl); Fort.restore(JSON.stringify(s)); }""", [beat, scene, flags]); time.sleep(2.2); drain(page)
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.wait_for_selector('text=New game', timeout=60000)
    for i in range(200):
        if page.locator('#overlay button:has-text("New game")').is_enabled(): break
        time.sleep(0.2)
    page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); drain(page); quiet(page)
    go(page, None, 'treeline', {'wolfSeen': True}); page.screenshot(path=R + '1_treeline.png', clip=CLIP)
    go(page, None, 'treeline', {'wolfSeen': True, 'dare_wolf': 1}); page.screenshot(path=R + '2_treeline_near.png', clip=CLIP)
    go(page, 2, 'ossuary', {'seenOssuary': True}); page.screenshot(path=R + '3_ossuary.png', clip=CLIP)
    go(page, 2, 'shed', {'seenShed': True}); page.screenshot(path=R + '4_shed.png', clip=CLIP)
    go(page, 3, 'pen', {'noticePosted': True}); page.screenshot(path=R + '5_pen.png', clip=CLIP)
    go(page, None, 'road1', {'seenRoad1': True}); page.screenshot(path=R + '6_road1.png', clip=CLIP)
    print('ERRORS', errors); b.close()
