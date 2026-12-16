import sys, time
from playwright.sync_api import sync_playwright

URL = 'file:///home/claude/fort/index.html'
OUT = '/home/claude/tests/'
errors = []

def choose(page, text):
    btns = page.locator('#dialogue .choices button', has_text=text)
    assert btns.count() > 0, 'no choice: ' + text + ' | have: ' + str(page.locator('#dialogue .choices button').all_inner_texts())
    btns.first.click()

def act(page, verb, hs, held=None):
    page.evaluate("v => Fort.setVerb(v)", verb)
    if held:
        page.evaluate("h => { Fort.ui.held = h; }", held)
    page.locator('#scene [data-hs="%s"]' % hs).first.click(force=True)

def last(page, n=2):
    return page.evaluate("n => Fort.state.log.slice(-n).map(e => (e.who||'') + ': ' + e.text)", n)

with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page(viewport={'width': 1000, 'height': 820})
    page.on('pageerror', lambda e: errors.append(str(e) + ' @ ' + str(e.stack)[:600]))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.goto(URL)
    page.screenshot(path=OUT + '0_title.png')
    page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5)

    # Main path
    act(page, 'look', 'board')
    act(page, 'talk', 'sentry'); choose(page, 'Long night'); choose(page, 'Never mind')
    act(page, 'use', 'board', 'knife')
    page.screenshot(path=OUT + '1_gate.png')
    act(page, 'talk', 'sentry'); choose(page, 'lamp that is tended')
    assert page.evaluate("Fort.flag('isSentry')"), 'not sentry'
    page.click('.exit.right')
    page.screenshot(path=OUT + '2_lampline.png')
    act(page, 'use', 'shadow', 'lantern')
    act(page, 'use', 'shadow', 'lantern')
    assert page.evaluate("Fort.flag('heldBack')")
    page.click('.exit.left')
    assert page.evaluate("Fort.flag('cartArrived')"), 'no cart'
    page.screenshot(path=OUT + '3_cart.png')
    act(page, 'talk', 'driver'); choose(page, 'Sign the manifest'); choose(page, 'Edgar Rayman'); choose(page, 'Pte. Morrow')
    choose(page, 'I need oil'); choose(page, 'Standing order three'); choose(page, 'Never mind')
    assert page.evaluate("Fort.has('oil')"), 'no oil'
    page.click('.exit.right')
    act(page, 'use', 'lamp4', 'oil')
    assert page.evaluate("Fort.flag('lamp4Lit')")
    page.click('.exit.left')
    assert page.evaluate("Fort.flag('pikeHere')")
    page.screenshot(path=OUT + '4_pike.png')
    act(page, 'talk', 'sergeant'); choose(page, 'gift'); choose(page, "Vinson's courier")
    time.sleep(0.3)
    page.screenshot(path=OUT + '5_end.png')
    print('MAIN PATH OK')
    print('\n'.join(last(page, 3)))

    # Voice path: death
    page.evaluate("Fort.meta.procSeen = {}; Fort.restart()")
    page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5)
    act(page, 'voice', 'sentry')
    time.sleep(10)
    page.screenshot(path=OUT + '6_proc_window.png')
    print('window open:', page.evaluate("Fort.flag('procWindow')"))
    time.sleep(7)
    page.screenshot(path=OUT + '7_proc_later.png')
    print('disabled:', page.evaluate("Fort.ui.disabled"))
    time.sleep(30)
    page.screenshot(path=OUT + '8_death.png')
    print('overlay:', page.locator('#overlay h1').inner_text())
    page.click('text=Return to before the voice')
    assert not page.evaluate("Fort.Procedure.active")
    assert page.locator('#scene [data-hs="sentry"]').count() == 1

    # Voice path: escape (repeat is fast before the window)
    act(page, 'voice', 'sentry')
    for i in range(40):
        if page.evaluate("!!Fort.flag('procWindow')"): break
        time.sleep(0.2)
    print('window after', i * 0.2, 's on repeat')
    act(page, 'use', 'darkgap')
    time.sleep(0.3)
    print('marked:', page.evaluate("Fort.flag('marked')"), 'change:', page.evaluate("Fort.state.change"), 'sentry:', page.evaluate("Fort.flag('sentryName')"))
    page.screenshot(path=OUT + '9_after_escape.png')
    page.click('#ledger-btn')
    page.screenshot(path=OUT + '10_ledger.png')
    b.close()

print('ERRORS:', errors or 'none')
