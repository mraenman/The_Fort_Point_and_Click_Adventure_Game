import time
from playwright.sync_api import sync_playwright
exec(open('b3lib.py').read().replace("exec(open('play2.py').read().split(\"with sync_playwright() as p:\")[0])", open('play2.py').read().split("with sync_playwright() as p:")[0]))
with sync_playwright() as p:
    b=p.chromium.launch(); page=b.new_page(viewport={'width':1280,'height':900}); errs=[]
    page.on('pageerror', lambda e: errs.append(str(e))); page.on('console', lambda m: m.type=='error' and errs.append(m.text))
    page.goto(URL); page.wait_for_selector('#overlay button:has-text("New game"):not([disabled])', timeout=60000)
    page.evaluate("() => { Fort.hideOverlay(); Fort.startBeat3(null); }"); time.sleep(1.2)
    page.screenshot(path='b3v_tent0.png', clip={'x':160,'y':56,'width':960,'height':540})
    start(page)
    time.sleep(0.6)
    page.screenshot(path='b3v_pen.png', clip={'x':160,'y':56,'width':960,'height':540})
    page.evaluate("Fort.flag('tiesCut',2); Fort.flag('noticePosted',true); Fort.state.edgar={x:300,y:500,face:'right'}; Fort.render()"); time.sleep(0.5)
    page.screenshot(path='b3v_pen2.png', clip={'x':160,'y':56,'width':960,'height':540})
    page.evaluate("Fort.go('tent')"); time.sleep(1.0); drain(page)
    page.evaluate("Fort.flag('watching',false); Fort.state.edgar={x:320,y:470,face:'right'}; Fort.flag('examLamp','lean'); Fort.render()"); time.sleep(0.5)
    page.screenshot(path='b3v_tent.png', clip={'x':160,'y':56,'width':960,'height':540})
    print('scene', page.evaluate('Fort.state.scene'), 'ERR', errs or 'none')
