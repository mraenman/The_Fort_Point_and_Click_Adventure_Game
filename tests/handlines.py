import time
from playwright.sync_api import sync_playwright
exec(open('c3.py').read().split('with sync_playwright() as p:\n    b = p.chromium')[0])
R = '/home/claude/review/hl_'
def coat(page):
    page.evaluate("Fort.setVerb('use')"); page.evaluate("Fort.clickInventory('uniform')"); page.evaluate("Fort.click('lamp8')")
    for i in range(100):
        if page.evaluate("Fort.ui.talking"): break
        time.sleep(0.1)
    for i in range(200):
        drain(page)
        if page.evaluate("!!Fort.ui.dialogue && !Fort.ui.talking"): return True
        if not page.evaluate("Fort.ui.busy || Fort.ui.talking"): return False
        time.sleep(0.15)
    return None
def choose(page, text):
    page.locator('#dialogue .choices button', has_text=text).first.click()
def opts(page): return page.locator('#dialogue .choices button').all_inner_texts()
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
    # fool answers
    for ans in ['Burns', 'Shaving', 'sign of the Lamp']:
        start(page)
        print('dialogue up:', coat(page), opts(page) if ans == 'Burns' else '')
        if ans == 'Burns': page.screenshot(path=R + '1_question.png')
        choose(page, ans); quiet(page, 300)
        print(ans, '->', lastlog(page, 9)[:3], '| shegra8', flag(page, 'shegra8'), 'maskDown', flag(page, 'maskDown'), 'busy', page.evaluate("Fort.ui.busy"))
    # Shegra and the cache, bare
    page.evaluate("Fort.setVerb('talk'); Fort.click('shegra')"); quiet(page); print('shegra:', lastlog(page, 2))
    page.evaluate("Fort.setVerb('take'); Fort.click('cache')"); quiet(page); print('cache:', lastlog(page, 1))
    # deaths
    for ans, want in [('Toothache', 'Examined'), ('veil', 'Hanged')]:
        start(page); coat(page); choose(page, ans)
        t = wait_card(page, 300); print(ans, '->', t); page.screenshot(path=R + '2_%s.png' % want)
        retry(page); print('  retry: lamp8Out', flag(page, 'lamp8Out'), 'scene', page.evaluate("Fort.state.scene"), 'busy', page.evaluate("Fort.ui.busy"))
    # light, bare
    start(page); exit_(page, 'right'); quiet(page); exit_(page, 'right'); print('lit8 bare ->', wait_card(page)); retry(page)
    # hatch, bare
    start(page)
    page.evaluate("() => { Object.assign(Fort.state.flags, {lamp8Out: true, parkerGone: true}); Fort.give('docket', true); Fort.give('oilcan', true); Fort.go('stores'); }"); quiet(page)
    page.evaluate("Fort.setVerb('use'); Fort.click('hatch')"); quiet(page); print('knock 1:', lastlog(page, 1))
    page.evaluate("Fort.setVerb('use'); Fort.click('hatch')"); print('knock 2 ->', wait_card(page, 300)); retry(page)
    # masked run: no question
    start(page, 'gate'); print('gate run dialogue:', coat(page), '| shegra8', flag(page, 'shegra8'))
    page.evaluate("Fort.setVerb('talk'); Fort.click('shegra')"); quiet(page); print('shegra masked:', lastlog(page, 1))
    print('endings', page.evaluate("Object.keys(Fort.endings).length"))
    print('ERRORS', errors); b.close()
