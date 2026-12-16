import time
from playwright.sync_api import sync_playwright
exec(open('c3.py').read().split('with sync_playwright() as p:\n    b = p.chromium')[0])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); time.sleep(1)
    page.evaluate("() => { Fort.hideOverlay(); var s = JSON.parse(Fort.snapshot()); s.flags.marked = true; s.inv.items = ['knife','uniform','mask','letter']; s.ledger=['x']; Fort.startBeat3(s); }")
    for i in range(100):
        drain(page)
        if flag(page, 'procWindow'): break
        time.sleep(0.2)
    page.evaluate("Fort.setVerb('use')"); page.locator('#scene [data-hs="lamp"]').click(force=True)
    for i in range(100):
        drain(page)
        if page.evaluate("Fort.state.beat") == 4: break
        time.sleep(0.2)
    quiet(page)
    print('beat', page.evaluate("Fort.state.beat"), page.evaluate("Fort.state.scene"), 'run', flag(page,'run3c'), 'items', page.evaluate("Fort.state.inv.items"), 'change', page.evaluate("Fort.state.change"), 'ledger', page.evaluate("Fort.state.ledger.length"))
    page.evaluate("Fort.Menu.save()"); print('save label ok', page.evaluate("JSON.parse(localStorage.getItem('fort-save')).beat"))
    page.evaluate("Fort.Menu.title()"); time.sleep(0.3); print('title buttons', page.locator('#overlay .buttons button').all_inner_texts())
    print('ERRORS', errors); b.close()
