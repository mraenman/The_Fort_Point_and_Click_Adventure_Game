import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
_src = open('b2_play.py').read(); exec(_src[_src.index('def inv_look'):_src.rindex('with sync_playwright() as p:')])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    start(page)
    page.evaluate("() => { Fort.state.flags.shedAllowed = true; Fort.give('mirror', true); }")
    exit_(page, 'left.upper')
    print('scene', page.evaluate("Fort.state.scene"))
    act(page, 'voice', 'rat')
    for i in range(120):
        if flag(page, 'procWindow'): break
        time.sleep(0.25)
    print('window', flag(page,'procWindow'))
    bb = page.locator('#scene [data-hs="trapdoor"]').first.bounding_box(); print(bb)
    print(page.evaluate("([x,y]) => { var e=document.elementFromPoint(x,y); var h=e.closest('[data-hs]'); return [e.tagName, e.id, h && h.getAttribute('data-hs')]; }", [bb['x']+bb['width']/2, bb['y']+bb['height']/2]))
    page.evaluate("v => Fort.setVerb(v)", 'use')
    page.locator('#scene [data-hs="trapdoor"]').first.click(force=True)
    for i in range(16):
        time.sleep(0.5)
        print(i, page.evaluate("[Fort.flag('procWindow'), Fort.flag('lostAll'), Fort.state.edgar.x|0, Fort.state.edgar.y|0, !!Fort.Procedure.active, (Fort.state.log||[]).slice(-1).map(e=>e.text&&e.text.slice(0,60))]"))
