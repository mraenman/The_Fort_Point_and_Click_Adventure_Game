import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860}, device_scale_factor=2)
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    page.evaluate("() => { Fort.hideOverlay(); Fort.startBeat2(null); }"); settle(page)
    page.evaluate("() => { Object.assign(Fort.state.flags,{diggersAway:true, scratched:true}); Fort.render(); }"); time.sleep(1.2)
    page.evaluate("() => Fort.say('Article six.', 'Brann')"); time.sleep(0.4)
    page.locator('#stage').screenshot(path='b2_fence.png')
    drain(page)
    page.evaluate("() => { Object.assign(Fort.state.flags,{onPyre:true, pyreLit:true, climbedOut:true}); Fort.state.edgar={x:425,y:450,face:'right'}; Fort.render(); Fort.Actor.place(); Fort.say('Coffin seven. Contents: one.', 'Corporal Dunmore'); }"); time.sleep(0.8)
    page.locator('#stage').screenshot(path='b2_fire.png')
