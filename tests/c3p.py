import time
from playwright.sync_api import sync_playwright
exec(open('c3.py').read().split('with sync_playwright() as p:\n    b = p.chromium')[0])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.goto(URL); time.sleep(1.5)
    start(page, 'gate'); use(page, 'uniform', 'lamp8'); quiet(page); time.sleep(1.5)
    page.screenshot(path='/tmp/props_full.png')
    page.screenshot(path='/tmp/props.png', clip={'x': 560, 'y': 330, 'width': 320, 'height': 150})
    use(page, 'knife', 'brassmask'); act(page, 'take', 'cache'); quiet(page)
    print('items', page.evaluate("Fort.state.inv.items"), '| props left', page.locator('#scene [data-hs="cache"], #scene [data-hs="brassmask"]').count())
    print('ERRORS', errors); b.close()
