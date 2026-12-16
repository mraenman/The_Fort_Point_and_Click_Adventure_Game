import time
from playwright.sync_api import sync_playwright
_n=open('b2_new.py').read(); exec(_n[:_n.rindex('with sync_playwright() as p:')])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    to_rite(page)
    choose(page, 'Kneel with the others'); choose(page, 'Kneel with the others'); drain(page); settle(page)
    act(page, 'use', 'coffin7'); drain(page)
    print('tries', flag(page,'tries'))
    page.evaluate("v => Fort.setVerb(v)", 'use'); page.evaluate("h => { Fort.ui.held = h; }", 'knife')
    bb = page.locator('#scene [data-hs="coffin6"]').first.bounding_box(); print(bb)
    print(page.evaluate("([x,y]) => { var e=document.elementFromPoint(x,y); var h=e.closest('[data-hs]'); return [e.tagName, h && h.getAttribute('data-hs')]; }", [bb['x']+bb['width']/2, bb['y']+bb['height']/2]))
    print(page.evaluate("Fort.state.log.slice(-4).map(e => e.who + ': ' + (e.text||'').slice(0,60))"))
