import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
R = '/home/claude/review/c3_'
def flag(page, k): return page.evaluate("k => Fort.flag(k)", k)
def wait_card(page, n=120):
    for i in range(n):
        drain(page)
        if page.locator('#overlay:not(.hidden) h1').count(): return page.locator('#overlay h1').inner_text()
        time.sleep(0.2)
    return None
def quiet(page, n=120):
    for i in range(n):
        drain(page)
        if not page.evaluate("Fort.ui.busy || Fort.ui.talking"): break
        time.sleep(0.15)
    settle(page)
def start(page, run='lamp'):
    page.evaluate("r => { Fort.hideOverlay(); Fort.startBeat3C(null, r); }", run)
    quiet(page)
def use(page, item, hs):
    page.evaluate("Fort.setVerb('use')")
    page.evaluate("id => Fort.clickInventory(id)", item)
    page.evaluate("h => Fort.click(h)", hs)
    settle(page); quiet(page)
def useself(page, item):
    page.evaluate("Fort.setVerb('use')")
    page.evaluate("id => { Fort.clickInventory(id); Fort.clickInventory(id); }", item)
    quiet(page)
def lastlog(page, n=3): return page.evaluate("n => Fort.state.log.slice(-n).map(e => (e.who||'') + ': ' + e.text)", n)
def retry(page):
    page.locator('#overlay button').first.click(); quiet(page)

with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'fonts' not in m.text else None)
    page.goto(URL)
    page.wait_for_selector('text=New game', timeout=60000)
    for i in range(200):
        if page.locator('#overlay button:has-text("New game")').is_enabled(): break
        time.sleep(0.2)
    page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); drain(page)

    # B2. The hatch and the end, lamp run.
    start(page)
    use(page, 'uniform', 'lamp8'); quiet(page)
    use(page, 'knife', 'brassmask'); act(page, 'take', 'cache'); quiet(page)
    exit_(page, 'right'); quiet(page)
    useself(page, 'brassmask'); print('wearBrass', flag(page, 'wearBrass'))
    act(page, 'talk', 'hatch') if False else page.evaluate("Fort.setVerb('talk'); Fort.click('hatch')")
    got = {}
    for i in range(300):
        time.sleep(0.25)
        if 'm' not in got and page.locator('#scene [data-key="millman"]').count():
            time.sleep(0.8); page.screenshot(path=R + '10_millman.png'); got['m'] = 1
        if 'c' not in got and flag(page, 'countedBack'):
            time.sleep(0.6); page.screenshot(path=R + '10b_counted.png'); got['c'] = 1
        if 'i' not in got and page.evaluate("Fort.state.scene") == 'inside':
            time.sleep(1.2); page.screenshot(path=R + '11_inside.png'); got['i'] = 1
        if page.locator('#overlay:not(.hidden) h1').count(): break
        if page.evaluate("Fort.ui.talking") and i % 4 == 3: page.evaluate("Fort.skipLine()")
    print('end ->', wait_card(page)); page.screenshot(path=R + '12_end.png')
    print('ERRORS', errors)
    b.close()
