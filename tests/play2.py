import time
from playwright.sync_api import sync_playwright

URL = 'file:///home/claude/fort/index.html'
OUT = '/home/claude/tests/v2_'
errors = []

def drain(page):
    page.evaluate("() => { let n = 0; while (Fort.ui.talking && n < 300) { Fort.skipLine(); n++; } }")

def settle(page):
    for _ in range(100):
        if not page.evaluate("Fort.Actor.isWalking()"):
            break
        time.sleep(0.1)
    # Wait for anyone arriving or leaving to finish (js/layers.js sets opacity while it plays).
    for _ in range(80):
        if not page.evaluate("document.querySelector('#scene [data-key][opacity]') !== null || document.querySelectorAll('#scene .scene-layer').length > 1"):
            break
        time.sleep(0.1)
    time.sleep(0.15)
    drain(page)

def choose(page, text):
    drain(page)
    btns = page.locator('#dialogue .choices button', has_text=text)
    assert btns.count() > 0, 'no choice: ' + text + ' | have: ' + str(page.locator('#dialogue .choices button').all_inner_texts())
    btns.first.click()
    drain(page)

def act(page, verb, hs, held=None):
    page.evaluate("v => Fort.setVerb(v)", verb)
    if held:
        page.evaluate("h => { Fort.ui.held = h; }", held)
    page.locator('#scene [data-hs="%s"]' % hs).first.click(force=True)
    settle(page)

def exit_(page, side):
    page.click('.exit.' + side)
    settle(page)
    time.sleep(0.2)
    settle(page)

with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e) + ' @ ' + str(e.stack)[:500]))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'fonts' not in m.text else None)
    page.goto(URL)
    page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5)
    time.sleep(0.6)
    page.screenshot(path=OUT + '1_start.png')
    drain(page)

    # Hint check before anything is done.
    page.click('#notebook-btn')
    page.click('text=Think it through')
    page.screenshot(path=OUT + '2_notebook.png')
    page.click('text=Close')

    act(page, 'talk', 'sentry')
    page.screenshot(path=OUT + '3_dialogue.png')
    choose(page, 'Long night'); choose(page, 'Never mind')
    act(page, 'use', 'board', 'knife')
    act(page, 'talk', 'sentry')
    # Show a spoken line over a head, for the screenshot.
    choose_btn = page.locator('#dialogue .choices button', has_text='lamp that is tended')
    drain(page)
    choose_btn.first.click()
    time.sleep(0.3)
    page.screenshot(path=OUT + '4_speech.png')
    drain(page)
    assert page.evaluate("Fort.flag('isSentry')"), 'not sentry'
    exit_(page, 'left.upper')
    assert page.evaluate("Fort.state.scene") == 'lampline'
    page.screenshot(path=OUT + '5_lampline.png')
    act(page, 'use', 'shadow', 'lantern')
    act(page, 'use', 'shadow', 'lantern')
    assert page.evaluate("Fort.flag('heldBack')")
    exit_(page, 'right')
    assert page.evaluate("Fort.flag('cartArrived')"), 'no cart'
    act(page, 'talk', 'driver'); choose(page, 'Sign the manifest'); choose(page, 'Pte. Morrow')
    choose(page, 'I need oil'); choose(page, 'Standing order three'); choose(page, 'Never mind')
    assert page.evaluate("Fort.has('oil')"), 'no oil'
    page.screenshot(path=OUT + '6_cart.png')
    exit_(page, 'left.upper')
    act(page, 'use', 'lamp4', 'oil')
    assert page.evaluate("Fort.flag('lamp4Lit')")
    exit_(page, 'right')
    assert page.evaluate("Fort.flag('pikeHere')")
    act(page, 'talk', 'sergeant'); choose(page, 'gift'); choose(page, "Vinson's courier")
    time.sleep(0.4)
    page.screenshot(path=OUT + '7_end.png')
    print('MAIN PATH OK; end card:', page.locator('#overlay h1').inner_text())

    # Voice: escape on a repeat.
    page.evaluate("Fort.meta.procSeen = {gate: true}; Fort.restart()")
    page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); drain(page)
    act(page, 'voice', 'sentry')
    for i in range(40):
        if page.evaluate("!!Fort.flag('procWindow')"): break
        time.sleep(0.2)
    page.screenshot(path=OUT + '8_window.png')
    page.evaluate("Fort.setVerb('use')")
    page.locator('#scene [data-hs="darkgap"]').click(force=True)
    time.sleep(0.4)
    time.sleep(0.6)
    print('escaped; scene', page.evaluate("Fort.state.scene"), '| marked', page.evaluate("Fort.flag('marked')"), '| shegra drawn', page.locator('#scene [data-who="Shegra"]').count())
    for i in range(60):
        drain(page)
        if not page.evaluate("Fort.ui.busy || Fort.ui.talking"): break
        time.sleep(0.2)
    print('after escape: exits', page.locator('.exit').all_inner_texts())
    page.click('.exit.left'); 
    for i in range(80):
        if page.evaluate("Fort.state.scene") == 'ditch': break
        time.sleep(0.15)
    print('round the wall -> scene', page.evaluate("Fort.state.scene"), 'beat', page.evaluate("Fort.state.beat"), 'run', page.evaluate("Fort.flag('run3c')"), 'change', page.evaluate("Fort.state.change"))
    b.close()

print('ERRORS:', errors or 'none')
