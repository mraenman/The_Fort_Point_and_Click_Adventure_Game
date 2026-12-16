import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860}, device_scale_factor=2)
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    page.evaluate("() => { Fort.state.edgar.x = 700; Fort.state.edgar.y = 480; Fort.Actor.place(); Fort.flag('isSentry', true); Fort.flag('cartArrived', true); Fort.render(); }")
    time.sleep(4.2); page.screenshot(path='/home/claude/review/hr_a.png', clip={'x': 21+20, 'y': 52+300, 'width': 420, 'height': 180})
    time.sleep(1.5); page.screenshot(path='/home/claude/review/hr_b.png', clip={'x': 21+20, 'y': 52+300, 'width': 420, 'height': 180})
    b.close()
from PIL import Image
a=Image.open('/home/claude/review/hr_a.png'); c=Image.open('/home/claude/review/hr_b.png')
out=Image.new('RGB',(a.width,a.height*2)); out.paste(a,(0,0)); out.paste(c,(0,a.height)); out.save('/home/claude/review/hr.png')
