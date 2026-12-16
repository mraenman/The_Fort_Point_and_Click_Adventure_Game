import time, sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); page=b.new_page(viewport={'width':1000,'height':860}, device_scale_factor=2)
    errs=[]; page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto('file:///home/claude/fort/index.html'); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.5)
    page.evaluate("() => { let n=0; while (Fort.ui.talking && n<300){Fort.skipLine();n++;} }")
    page.locator('#stage').screenshot(path='/home/claude/tests/npc_hobb.png')
    page.evaluate("""() => { Object.assign(Fort.state.flags,{cartArrived:true,pikeHere:true}); Fort.state.edgar.x=520; Fort.state.edgar.y=440; Fort.render(); Fort.Actor.place();
       Fort.say('Sign it.', 'Corporal Dunmore'); }""")
    time.sleep(0.6); page.locator('#stage').screenshot(path='/home/claude/tests/npc_all.png')
    print(errs)
