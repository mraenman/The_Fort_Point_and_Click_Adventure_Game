import time
from playwright.sync_api import sync_playwright
exec(open('connect.py').read().split("with sync_playwright() as p:\n    b = p.chromium.launch(); page")[0])
R = '/home/claude/review/cs_'
CLIP = {'x': 0, 'y': 60, 'width': 1000, 'height': 560}
def go(page, beat, scene, flags, inv=None):
    page.evaluate("""([b, sc, fl, inv]) => { Fort.hideOverlay(); var s = JSON.parse(Fort.snapshot()); s.beat = b; s.scene = sc; Object.assign(s.flags, fl); if (inv) s.inv.items = inv; Fort.restore(JSON.stringify(s)); }""", [beat, scene, flags, inv]); time.sleep(2.2); drain(page)
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860}, device_scale_factor=2)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.wait_for_selector('text=New game', timeout=60000)
    for i in range(200):
        if page.locator('#overlay button:has-text("New game")').is_enabled(): break
        time.sleep(0.2)
    page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); drain(page); quiet(page)
    go(page, None, 'gate', {'cartArrived': True}); page.screenshot(path=R + '1_gate_cart.png', clip=CLIP)
    page.evaluate("Fort.Procedure.active = {name:'test'}; Fort.render()"); time.sleep(1.5)
    page.screenshot(path=R + '2_gate_alarm.png', clip=CLIP)
    go(page, None, 'gate', {'cartArrived': True, 'procWindow': True}); page.evaluate("Fort.Procedure.active = {name:'test'}; Fort.render()"); time.sleep(1.5)
    page.screenshot(path=R + '2b_gate_window.png', clip=CLIP)
    page.evaluate("Fort.Procedure.active = null; Fort.render()"); time.sleep(1.2)
    go(page, 2, 'burial', {'seenBurial': True}); page.screenshot(path=R + '3_burial.png', clip=CLIP)
    go(page, 2, 'gatedawn', {}); page.screenshot(path=R + '4_dawn.png', clip=CLIP)
    go(page, 4, 'ditch', {}, []);
    page.evaluate("Fort.say('Testing the hand. Testing the hand. Testing the hand once more.', 'Edgar')")
    for i in range(4):
        time.sleep(0.35); page.screenshot(path=R + '5_talk%d.png' % i, clip=CLIP)
    print('ERRORS', errors); b.close()
