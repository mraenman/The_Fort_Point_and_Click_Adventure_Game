import time
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); page=b.new_page(viewport={'width':1000,'height':860})
    page.goto('file:///home/claude/fort/index.html'); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.2)
    page.evaluate("() => { let n=0; while (Fort.ui.talking && n<50) { Fort.skipLine(); n++; } }")
    for x,y in [(52,520),(912,520),(480,455)]:
        page.evaluate(f"() => {{ Fort.state.edgar.x={x}; Fort.state.edgar.y={y}; Fort.Actor.place(); Fort.say('No. No, no, no. That is not... I said the password. The password is for going in, and I would like that noted somewhere official.', 'Edgar'); }}")
        time.sleep(0.1)
        r = page.evaluate("() => { const s=document.querySelector('#stage').getBoundingClientRect(), q=document.querySelector('.bubble').getBoundingClientRect(); return [Math.round(q.left-s.left), Math.round(s.right-q.right), Math.round(q.top-s.top)]; }")
        print((x,y), 'left gap, right gap, top gap:', r)
        page.evaluate("Fort.skipLine()")
    page.evaluate("() => { Fort.state.edgar.x=52; Fort.Actor.place(); Fort.say('No. No, no, no. That is not... I said the password. The password is for going in.', 'Edgar'); }")
    time.sleep(0.1); page.screenshot(path='edge.png')
    b.close()
