import time
from playwright.sync_api import sync_playwright
exec(open('c3.py').read().split('with sync_playwright() as p:\n    b = p.chromium')[0])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL)
    page.wait_for_selector('text=New game', timeout=60000)
    for i in range(200):
        if page.locator('#overlay button:has-text("New game")').is_enabled(): break
        time.sleep(0.2)
    page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); drain(page)
    start(page, 'gate')
    page.evaluate("Fort.setVerb('use')"); page.evaluate("Fort.clickInventory('uniform')"); page.evaluate("Fort.click('lamp8')")
    for i in range(100):
        if page.evaluate("Fort.ui.talking"): break
        time.sleep(0.1)
    for k in range(4):
        time.sleep(2.2)
        cap = page.evaluate("() => { var c = document.querySelector('#caption, .caption, .speech'); return c ? c.innerText.slice(0, 50) : ''; }")
        last = page.evaluate("Fort.state.log.slice(-1)[0].text.slice(0, 50)")
        print('caption:', repr(cap), '| journal last:', repr(last))
    page.screenshot(path='/home/claude/review/journal_mid.png')
    quiet(page, 400)
    print('after: shegra line logged', any('Edgar.' == t for t in page.evaluate("Fort.state.log.map(e => e.text)")))
    print('ERRORS', errors); b.close()
