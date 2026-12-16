import time
exec(open('connect.py').read().split("with sync_playwright() as p:\n    b = p.chromium.launch(); page")[0])
R='/home/claude/review/ed_'
CLIP = {'x': 0, 'y': 60, 'width': 1000, 'height': 560}
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.wait_for_selector('text=New game', timeout=60000)
    for i in range(200):
        if page.locator('#overlay button:has-text("New game")').is_enabled(): break
        time.sleep(0.2)
    page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); drain(page); quiet(page)
    state(page, None, 'gate', {}); page.evaluate("Fort.state.edgar = {x: 560, y: 470, face: 'left'}; Fort.render()"); time.sleep(1)
    page.screenshot(path=R+'1_gate.png', clip=CLIP)
    page.evaluate("Fort.Actor.walkTo(300, 480)"); time.sleep(0.6); page.screenshot(path=R+'2_walk.png', clip=CLIP); time.sleep(3)
    state(page, 4, 'ditch', {}); page.evaluate("Fort.state.inv.items = Fort.state.inv.items.filter(i => i !== 'mask'); Fort.render()"); time.sleep(1)
    page.evaluate("Fort.say('Testing the hand set. Testing.', 'Edgar')"); time.sleep(0.6); page.screenshot(path=R+'3_hand.png', clip=CLIP)
    page.evaluate("Fort.flag('wearBrass', true); Fort.render()"); time.sleep(0.8); page.screenshot(path=R+'4_brass.png', clip=CLIP)
    print('look', page.evaluate("Fort.Actor.look()"), 'shown', page.evaluate("Array.from(document.querySelectorAll('#edgar [data-frame]')).filter(g => g.getAttribute('display') === 'inline').map(g => g.getAttribute('data-frame'))"))
    print('ERRORS', errors); b.close()
