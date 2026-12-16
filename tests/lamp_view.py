import time
from playwright.sync_api import sync_playwright
URL='file:///home/claude/fort/index.html'
errors=[]
with sync_playwright() as p:
    b=p.chromium.launch(); page=b.new_page(viewport={'width':1000,'height':860}, device_scale_factor=2)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.5)
    page.evaluate("() => { let n=0; while (Fort.ui.talking && n<300){Fort.skipLine();n++;} }")
    def shot(name, flags, ex, ey, face):
        page.evaluate("""([f,x,y,face]) => { Fort.state.scene='lampline'; Object.assign(Fort.state.flags, f);
           Fort.state.edgar.x=x; Fort.state.edgar.y=y; Fort.state.edgar.face=face; Fort.render(); Fort.Actor.place(); }""", [flags,ex,ey,face])
        time.sleep(0.5)
        page.locator('#stage').screenshot(path='/home/claude/tests/lamp_'+name+'.png')
    shot('dark', {'seenLamp4':True}, 452, 356, 'left')
    shot('near', {'seenLamp4':True,'heldBack':True}, 820, 445, 'left')
    shot('lit', {'seenLamp4':True,'heldBack':True,'lamp4Lit':True,'shegraGone':True}, 600, 400, 'right')
    print('ERRORS', errors)
