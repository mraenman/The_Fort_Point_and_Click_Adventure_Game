import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    clip = {'x': 21, 'y': 52, 'width': 958, 'height': 538}
    # gate with cart
    page.evaluate("() => { Fort.flag('isSentry', true); Fort.flag('cartArrived', true); Fort.render(); }"); time.sleep(6)
    page.evaluate("() => { Fort.state.edgar.x = 300; Fort.state.edgar.y = 470; Fort.Actor.place(); }"); time.sleep(0.3)
    page.screenshot(path='/home/claude/review/horse_gate.png', clip=clip)
    print(page.evaluate("JSON.stringify(Fort.scenes.gate.hs.cart && Fort.scenes.gate.hs.cart.at)"))
    page.evaluate("() => { Fort.hideOverlay(); Fort.startBeat2(null); }"); time.sleep(1.5); drain(page)
    page.evaluate("() => { Fort.state.edgar.x = 870; Fort.state.edgar.y = 492; Fort.Actor.place(); }"); time.sleep(0.3)
    page.screenshot(path='/home/claude/review/horse_burial.png', clip=clip)
    b.close()
