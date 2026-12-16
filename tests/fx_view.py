import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
with sync_playwright() as p:
    b=p.chromium.launch(); page=b.new_page(viewport={'width':1000,'height':860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    # Edgar behind the cart.
    page.evaluate("() => { Object.assign(Fort.state.flags,{cartArrived:true}); Fort.render(); }"); settle(page)
    page.evaluate("() => { Fort.state.edgar.x=200; Fort.state.edgar.y=420; Fort.Actor.place(); }"); time.sleep(0.2)
    page.locator('#stage').screenshot(path='fx_behind.png')
    # The cart leaving, halfway.
    page.evaluate("() => { Object.assign(Fort.state.flags,{beatDone:true}); Fort.state.edgar.x=600; Fort.state.edgar.y=480; Fort.Actor.place(); Fort.render(); }")
    time.sleep(2.0); page.locator('#stage').screenshot(path='fx_leaving.png')
    # Hobb walking to the gate.
    page.evaluate("() => { Fort.state.flags.beatDone=false; Fort.state.flags.cartArrived=false; Fort.resetView(); Fort.render(); }"); time.sleep(0.5)
    page.evaluate("() => { Fort.state.flags.isSentry=true; Fort.render(); }"); time.sleep(2.2)
    page.locator('#stage').screenshot(path='fx_hobb.png')
    print('ERRORS', errors)
