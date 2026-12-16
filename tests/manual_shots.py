import time
exec(open('connect.py').read().split("with sync_playwright() as p:\n    b = p.chromium.launch(); page")[0])
URL = 'http://localhost:8765/index.html'
R = '/home/claude/manual/'
def shot(page, name, full=True):
    time.sleep(0.4)
    el = page.locator('#game')
    el.screenshot(path=R + name + '.png')
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 900}, device_scale_factor=1.5)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.wait_for_selector('text=New game', timeout=60000)
    for i in range(200):
        if page.locator('#overlay button:has-text("New game")').is_enabled(): break
        time.sleep(0.2)
    shot(page, '01_title')
    page.click('text=New game'); time.sleep(1.2); shot(page, '02_slides')
    page.click('.slide-skip'); time.sleep(1.5); drain(page); quiet(page); time.sleep(0.5)
    shot(page, '03_screen')
    # look at something
    page.evaluate("Fort.setVerb('look')"); page.hover('#stage', position={'x': 700, 'y': 250}); time.sleep(0.3)
    page.evaluate("Fort.click('cart') || Fort.click('board') || Fort.click('gate')"); time.sleep(1.2); shot(page, '04_look')
    drain(page); quiet(page)
    # talk: dialogue
    page.evaluate("Fort.setVerb('talk'); Fort.click('sentry')"); time.sleep(3.5)
    for i in range(6):
        if page.evaluate("!!Fort.ui.dialogue"): break
        drain(page); time.sleep(0.8)
    shot(page, '05_talk')
    page.evaluate("Fort.ui.dialogue && Fort.endDialogue()"); drain(page); quiet(page)
    # use: hold an item
    page.evaluate("Fort.setVerb('use'); Fort.ui.held = (Fort.state.inv.items[0] || null); Fort.render()"); time.sleep(0.5)
    page.mouse.move(500, 400); time.sleep(0.3); shot(page, '06_use')
    page.evaluate("Fort.ui.held = null; Fort.setVerb('walk'); Fort.render()")
    # notebook
    page.click('#notebook-btn'); time.sleep(0.6); shot(page, '07_notebook'); page.evaluate("Fort.hideOverlay()")
    # dare warning
    page.evaluate("Fort.setVerb('use'); Fort.ui.held = 'knife'; Fort.click('sentry')"); time.sleep(3); shot(page, '08_warning'); drain(page); quiet(page)
    page.evaluate("Fort.setVerb('use'); Fort.ui.held = 'knife'; Fort.click('sentry')")
    print('card', wait_card(page, 100)); time.sleep(0.6); shot(page, '09_death')
    page.evaluate("Fort.hideOverlay()")
    # the voice / Procedure
    state(page, None, 'gate', {}); page.evaluate("Fort.meta.procSeen = {}; Fort.setVerb('voice'); Fort.click('sentry')"); time.sleep(7); shot(page, '10_procedure')
    page.evaluate("Fort.Procedure.abort()"); time.sleep(1); page.evaluate("Fort.hideOverlay()")
    # menu, sound, endings
    state(page, None, 'gate', {}); page.evaluate("Fort.Menu.pause()"); time.sleep(0.5); shot(page, '11_menu')
    page.click('#overlay button:has-text("Endings")'); time.sleep(0.5); shot(page, '12_endings')
    page.evaluate("Fort.Menu.pause(true)"); page.click('#overlay button:has-text("Sound")'); time.sleep(0.4); shot(page, '13_sound')
    page.evaluate("Fort.hideOverlay()")
    page.click('#ledger-btn'); time.sleep(0.6); shot(page, '14_ledger'); page.evaluate("Fort.hideOverlay()")
    print('ERRORS', errors); b.close()
