import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    clip = {'x': 21, 'y': 52, 'width': 958, 'height': 538}
    page.evaluate('Fort.Actor.walkTo(560, 480, null)'); time.sleep(4); print(page.evaluate('JSON.stringify(Fort.state.edgar)'))
    clip = {'x': 21+440, 'y': 52+250, 'width': 260, 'height': 288}
    for name, delay in [('look',0.5),('pickup',0.4),('use',0.4),('horror_b',0.5)]:
        page.evaluate("n => Fort.Actor.react(n, 2000)", name); time.sleep(delay)
        page.screenshot(path='a3_%s.png'%name, clip=clip)
    page.evaluate("Fort.Actor.pose('kneel')"); time.sleep(0.6); page.screenshot(path='a3_kneel.png', clip=clip)
    page.evaluate("Fort.Actor.pose(null)"); time.sleep(0.5)
    b.close()
from PIL import Image
ims=[Image.open('a3_%s.png'%n) for n in ['look','pickup','use','horror_b','kneel']]
# crop around edgar: find in each? just tile halves
W=ims[0].width; H=ims[0].height
out=Image.new('RGB',(W*5, H))
for i,im in enumerate(ims):
    out.paste(im,(i*W,0))
out.save('/home/claude/review/a3_tiles.png')
