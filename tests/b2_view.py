import time
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); page=b.new_page(viewport={'width':1000,'height':860}, device_scale_factor=2)
    errs=[]; page.on('pageerror', lambda e: errs.append(str(e)))
    page.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    page.goto('file:///home/claude/fort/index.html'); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.4)
    page.evaluate("() => { Fort.startBeat2(null); let n=0; while (Fort.ui.talking && n<300){Fort.skipLine();n++;} }")
    time.sleep(0.8); page.locator('#stage').screenshot(path='b2_burial.png')
    page.evaluate("() => { Fort.state.flags.shedAllowed=true; Fort.go('shed'); let n=0; while (Fort.ui.talking && n<300){Fort.skipLine();n++;} }")
    time.sleep(0.8); page.locator('#stage').screenshot(path='b2_shed.png')
    print(errs)
