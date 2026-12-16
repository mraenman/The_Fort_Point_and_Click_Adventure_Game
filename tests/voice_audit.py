import time
from playwright.sync_api import sync_playwright
SEP = "with sync_playwright() as p:"
exec(open('play2.py').read().split(SEP)[0])
_b2 = open('b2_play.py').read()
exec(_b2[_b2.index('def inv_look'):_b2.index('\n' + SEP)])
def shot(page, name): page.screenshot(path='va_'+name+'.png', clip={'x':160,'y':56,'width':960,'height':540})
with sync_playwright() as p:
    b=p.chromium.launch(); page=b.new_page(viewport={'width':1280,'height':900}); errs=[]
    page.on('pageerror', lambda e: errs.append(str(e))); page.on('console', lambda m: m.type=='error' and errs.append(m.text))
    page.goto(URL); page.wait_for_selector('#overlay button:has-text("New game"):not([disabled])', timeout=60000)
    page.click('#overlay button:has-text("New game")'); page.click('.slide-skip'); time.sleep(0.6); drain(page)
    # Gate: voice on the sentry, first time (window waits), escape.
    act(page, 'voice', 'sentry')
    for i in range(80):
        if page.evaluate("!!Fort.flag('procWindow')"): break
        time.sleep(0.2)
    page.evaluate("Fort.setVerb('use')"); page.locator('#scene [data-hs="darkgap"]').click(force=True)
    time.sleep(1.2); page.evaluate("Fort.skipLine()"); time.sleep(0.3); page.evaluate("Fort.skipLine()"); time.sleep(0.4)
    shot(page, 'gate_shegra')
    print('gate escape scene', page.evaluate("Fort.state.scene"), 'shegra', page.locator('#scene [data-who="Shegra"]').count())
    for i in range(60):
        drain(page)
        if page.locator('#overlay:not(.hidden) h1').count(): break
        time.sleep(0.2)
    print('after gate escape: exits', page.locator('.exit').all_inner_texts())
    page.evaluate("Fort.restart(1, true)"); time.sleep(0.5)
    print('back: scene', page.evaluate("Fort.state.scene"), 'marked', page.evaluate("Fort.flag('marked')"), 'ledger', page.evaluate("Fort.state.ledger.length"))
    # Shed: the arrivals.
    start(page)
    page.evaluate("() => { Fort.state.flags.shedAllowed = true; }")
    exit_(page, 'left.upper')
    act(page, 'voice', 'rat')
    for i in range(120):
        if flag(page, 'procWindow'): break
        time.sleep(0.25)
    time.sleep(1.0); shot(page, 'shed_proc')
    print('shed figures', page.evaluate("[...document.querySelectorAll('#scene [data-who]')].map(e=>e.getAttribute('data-who'))"))
    page.evaluate("Fort.Procedure.abort()")
    # Pen: the arrivals.
    page.evaluate("() => { Fort.hideOverlay(); Fort.startBeat3(null); }")
    for i in range(60):
        drain(page)
        if page.evaluate("Fort.state.scene") == 'pen' and not page.evaluate("Fort.ui.busy"): break
        time.sleep(0.2)
    act(page, 'voice', 'guard')
    for i in range(120):
        if flag(page, 'procWindow'): break
        time.sleep(0.25)
    time.sleep(1.0); shot(page, 'pen_proc')
    print('pen figures', page.evaluate("[...document.querySelectorAll('#scene [data-who]')].map(e=>e.getAttribute('data-who'))"))
    page.evaluate("Fort.Procedure.abort()")
    # Menu: open, quit to title.
    page.evaluate("Fort.render()"); drain(page)
    page.keyboard.press('Escape'); time.sleep(0.3); shot(page, 'menu')
    print('menu', page.locator('#overlay .buttons button').all_inner_texts())
    page.click('#overlay button:has-text("Quit to the title")'); time.sleep(0.2)
    page.click('#overlay button:has-text("Yes")'); time.sleep(0.5)
    print('after quit', page.locator('#overlay h1').inner_text(), '| proc', page.evaluate("!!Fort.Procedure.active"))
    print('ERRORS', errs or 'none')
