import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
errs=[]
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860}, device_scale_factor=1)
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    page.evaluate("() => { Fort.state.edgar={x:600,y:470,face:'right'}; Fort.Actor.place(); }"); time.sleep(0.3)
    # Walk left: he should turn first, then walk.
    page.evaluate("() => { window.__f=[]; Fort.Actor.walkTo(300, 470, null); (function rec(){ var g=document.querySelector('#edgar g[data-frame][display=inline]'); window.__f.push(g && g.getAttribute('data-frame')); if (window.__f.length < 200) requestAnimationFrame(rec); })(); }")
    time.sleep(3.6)
    f = page.evaluate("window.__f")
    seq=[]; [seq.append(x) for x in f if not seq or seq[-1]!=x]
    print('walk sequence:', seq[:24])
    page.locator('#stage').screenshot(path='edgar_after_walk.png')
    page.evaluate("() => { window.__f=[]; Fort.say('Evening.', 'Edgar'); (function rec(){ var g=document.querySelector('#edgar g[data-frame][display=inline]'); window.__f.push(g && g.getAttribute('data-frame')); if (window.__f.length < 90) requestAnimationFrame(rec); })(); }")
    time.sleep(1.6)
    f = page.evaluate("window.__f"); seq=[]; [seq.append(x) for x in f if not seq or seq[-1]!=x]
    print('talk sequence:', seq)
    page.locator('#stage').screenshot(path='edgar_talk.png')
    print('ERR', errs)
