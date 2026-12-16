import time
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); page=b.new_page(viewport={'width':1000,'height':860}, device_scale_factor=2)
    errs=[]; page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto('file:///home/claude/fort/index.html'); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.5)
    page.evaluate("() => { let n=0; while (Fort.ui.talking && n<300){Fort.skipLine();n++;} }")
    page.evaluate("""() => { Fort.state.scene='lampline'; Fort.state.flags.seenLamp4=true; Fort.state.edgar.x=470; Fort.state.edgar.y=362; Fort.state.edgar.face='left'; Fort.render(); Fort.Actor.place(); }""")
    time.sleep(0.5); page.locator('#stage').screenshot(path='/home/claude/tests/sh_idle.png')
    page.evaluate("Fort.say('Edgar.', 'Shegra')"); time.sleep(0.4)
    page.locator('#stage').screenshot(path='/home/claude/tests/sh_talk.png')
    print(errs)
