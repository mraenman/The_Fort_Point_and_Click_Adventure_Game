import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    clip = {'x': 21, 'y': 52, 'width': 958, 'height': 538}
    page.evaluate("""() => { Fort.state.scene='lampline'; Fort.state.flags.seenLamp4=true; Fort.state.edgar.x=440; Fort.state.edgar.y=366; Fort.state.edgar.face='left'; Fort.render(); Fort.Actor.place(); }""")
    time.sleep(2.2); page.evaluate("Fort.say('Edgar.', 'Shegra')"); time.sleep(0.4)
    page.screenshot(path='/home/claude/review/giant_lamp.png', clip=clip); drain(page)
    page.evaluate("""() => { Fort.state.scene='graves'; Fort.state.flags.shegraHere=true; Fort.state.edgar.x=360; Fort.state.edgar.y=430; Fort.render(); Fort.Actor.place(); }""")
    time.sleep(2); page.evaluate("Fort.say('Edgar.', 'Shegra')"); time.sleep(0.4)
    page.screenshot(path='/home/claude/review/giant_graves.png', clip=clip); drain(page)
    # horse: gate
    page.evaluate("() => { Fort.state.scene='gate'; Fort.state.flags={isSentry:true,cartArrived:true}; Fort.state.edgar.x=600; Fort.state.edgar.y=480; Fort.render(); Fort.Actor.place(); }"); time.sleep(6)
    for i in range(2):
        page.evaluate("() => { Fort.ui.held='knife'; }")
        page.evaluate("() => Fort.Deaths.knifeHorse()"); time.sleep(0.2)
        if i==0: drain(page)
    time.sleep(3.5)
    print('gate edgar', page.evaluate("JSON.stringify(Fort.state.edgar)"))
    page.screenshot(path='/home/claude/review/kick_gate.png', clip=clip)
    print('card:', page.evaluate("document.querySelector('#overlay h1') && document.querySelector('#overlay h1').textContent"))
    page.evaluate("() => { Fort.hideOverlay(); Fort.ui.busy=false; Fort.startBeat2(null); }"); time.sleep(2); drain(page)
    for i in range(2):
        page.evaluate("() => Fort.Deaths.knifeHorse()"); time.sleep(0.2)
        if i==0: drain(page)
    time.sleep(5)
    print('burial edgar', page.evaluate("JSON.stringify(Fort.state.edgar)"))
    page.screenshot(path='/home/claude/review/kick_burial.png', clip=clip)
    print('card:', page.evaluate("document.querySelector('#overlay h1') && document.querySelector('#overlay h1').textContent"))
    print('ERRORS', errors)
    b.close()
