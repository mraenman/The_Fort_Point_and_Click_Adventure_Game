import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    clip = {'x': 21, 'y': 52+250, 'width': 520, 'height': 288}
    page.evaluate("() => { Fort.state.edgar.x = 700; Fort.state.edgar.y = 480; Fort.Actor.place(); Fort.flag('isSentry', true); Fort.flag('cartArrived', true); Fort.render(); }")
    seen=[]
    for i in range(12):
        time.sleep(0.35)
        f = page.evaluate("(() => { const c=document.querySelector('#scene [data-cycle]'); if(!c) return null; if(c.getAttribute('display')==='none') return 'still'; return Array.from(c.children).findIndex(x=>x.getAttribute('display')==='inline'); })()")
        seen.append(f)
        if i in (3,6): page.screenshot(path='/home/claude/review/hw_%d.png'%i, clip=clip)
    print('frames over time:', seen)
    page.screenshot(path='/home/claude/review/hw_end.png', clip=clip)
    print('ERRORS', errors or 'none')
    b.close()
from PIL import Image
ims=[Image.open('/home/claude/review/%s.png'%n) for n in ['hw_3','hw_6','hw_end']]
out=Image.new('RGB',(ims[0].width, ims[0].height*3))
for i,im in enumerate(ims): out.paste(im,(0,i*im.height))
out.save('/home/claude/review/hw_all.png')
