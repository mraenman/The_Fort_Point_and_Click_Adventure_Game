import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
errs=[]
def facings(page):
    return page.evaluate("""() => Array.from(document.querySelectorAll('#scene [data-who]')).map(n => {
      var m = /scale\\(([-0-9.]+)/.exec(n.getAttribute('transform')||''); var f = parseFloat(n.getAttribute('data-flip'));
      return n.getAttribute('data-who') + ':' + (m ? (parseFloat(m[1]) * f > 0 ? 'R' : 'L') : '?'); }).join(' ') + ' | Edgar:' + Fort.state.edgar.face""")
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860}, device_scale_factor=2)
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    page.evaluate("() => { Fort.hideOverlay(); Fort.startBeat2(null); }"); settle(page)
    page.evaluate("() => { Fort.state.edgar={x:452,y:462,face:'left'}; Fort.Actor.place(); }")
    convo = [('Keeper Wicker','Bless you.'),('Edgar','Thanks.'),('Corporal Dunmore','Keeper. The tally.'),('Keeper Wicker','Of course, Corporal.'),('Brann','Article six.'),('Corporal Dunmore','Noted.')]
    page.evaluate("c => Fort.lines(c)", [list(c) for c in convo]); time.sleep(0.3)
    for who, line in convo:
        print(who.ljust(18), page.evaluate("Fort.speaker"), '|', facings(page))
        page.evaluate("() => Fort.skipLine()"); time.sleep(0.25)
    time.sleep(0.5); print('after', facings(page))
    print('ERR', errs)
