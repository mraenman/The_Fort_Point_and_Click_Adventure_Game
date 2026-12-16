import time
from playwright.sync_api import sync_playwright
exec(open('b3lib.py').read())
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    start(page); use(page, 'notice', 'post'); letter(page)
    act(page, 'take', 'bell')
    for i in range(150):
        drain(page)
        if flag(page, 'procWindow'): break
        time.sleep(0.2)
    print(flag(page,'procWindow'), flag(page,'procName'), page.evaluate("Fort.state.scene"))
    print(page.evaluate("document.querySelectorAll('#scene .window-cue').length"), page.evaluate("Array.from(document.querySelectorAll('#scene svg')).length"))
    page.screenshot(path='/home/claude/review/b3_lamp2.png', clip={'x':21,'y':52,'width':958,'height':538})
    b.close()
