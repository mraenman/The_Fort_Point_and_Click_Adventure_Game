import time
from playwright.sync_api import sync_playwright
exec(open('c3.py').read().split('with sync_playwright() as p:\n    b = p.chromium')[0])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); time.sleep(1.5)
    # Gate run arrives with the voice spent.
    start(page, 'gate')
    print('gate run voiceUsed', flag(page, 'voiceUsed'), '| button class', page.locator('.verb-voice').get_attribute('class'))
    page.evaluate("Fort.setVerb('voice')"); print('choose voice ->', page.evaluate("Fort.ui.verb"), lastlog(page, 1))
    page.evaluate("Fort.ui.verb = 'voice'; Fort.click('parker')"); settle(page); print('forced click ->', lastlog(page, 1), '| proc', page.evaluate("!!Fort.Procedure.active"))
    # The lantern at lamp eight.
    use(page, 'uniform', 'lamp8'); quiet(page)
    print('pointer line:', [l for l in page.evaluate("Fort.state.log.map(e => e.text)") if 'shadow is welcome' in l])
    use(page, 'lantern', 'dark8'); print('lantern ->', page.evaluate("Fort.has('brassmask')"), lastlog(page, 1))
    page.screenshot(path=R + '17_props.png')
    # Lamp run: voice once, then spent.
    start(page)
    act(page, 'voice', 'parker')
    for i in range(150):
        if flag(page, 'procWindow'): break
        time.sleep(0.2)
    page.evaluate("Fort.setVerb('use')"); page.locator('#scene [data-hs="stairdark"]').click(force=True); quiet(page)
    print('lamp run after escape voiceUsed', flag(page, 'voiceUsed'))
    # A death in the Procedure does not spend it.
    start(page); page.evaluate("Fort.meta.procSeen['3c'] = true"); act(page, 'voice', 'parker')
    print('death ->', wait_card(page, 300)); retry(page); print('after retry voiceUsed', flag(page, 'voiceUsed'))
    # Beat 3 carry: voice used in Beat 2 -> pen guard refused.
    page.evaluate("() => { Fort.hideOverlay(); var s = JSON.parse(Fort.snapshot()); s.flags = {voiceUsed: true}; s.ledger = []; s.inv.items = ['knife','uniform','mask','notice']; Fort.startBeat3(s); }")
    for i in range(60):
        drain(page)
        if page.evaluate("Fort.state.scene") == 'pen' and not page.evaluate("Fort.ui.busy"): break
        time.sleep(0.2)
    page.evaluate("Fort.ui.verb = 'voice'; Fort.click('guard')"); settle(page)
    print('beat3 guard ->', lastlog(page, 1), '| proc', page.evaluate("!!Fort.Procedure.active"))
    # Millman faces left.
    start(page)
    page.evaluate("() => { Object.assign(Fort.state.flags, {lamp8Out: true, parkerGone: true, wearBrass: true}); Fort.give('docket', true); Fort.go('stores'); }"); quiet(page)
    page.evaluate("Fort.setVerb('talk'); Fort.click('hatch')")
    for i in range(60):
        if page.locator('#scene [data-key="millman"]').count(): break
        time.sleep(0.1)
    time.sleep(1.2); page.screenshot(path=R + '18_millman.png')
    page.screenshot(path='/tmp/verbs.png', clip={'x': 20, 'y': 640, 'width': 270, 'height': 150})
    print('ERRORS', errors); b.close()
