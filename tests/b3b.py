import time
from playwright.sync_api import sync_playwright
exec(open('c3.py').read().split('with sync_playwright() as p:\n    b = p.chromium')[0])
R = '/home/claude/review/b3b_'
def talk(page, hs):
    page.evaluate("h => { Fort.setVerb('talk'); Fort.click(h); }", hs); settle(page)
    for i in range(60):
        drain(page)
        if page.evaluate("!!Fort.ui.dialogue && !Fort.ui.talking"): return True
        if not page.evaluate("Fort.ui.busy || Fort.ui.talking") and not page.evaluate("!!Fort.ui.dialogue"): return False
        time.sleep(0.15)
def choose(page, text): page.locator('#dialogue .choices button', has_text=text).first.click(); time.sleep(0.2)
def opts(page): return page.locator('#dialogue .choices button').all_inner_texts()
def look(page, hs): page.evaluate("h => { Fort.setVerb('look'); Fort.click(h); }", hs); settle(page); quiet(page); return lastlog(page, 1)
def start3b(page): page.evaluate("Fort.hideOverlay(); Fort.startBeat3B(null)"); quiet(page)
def sc(page): return page.evaluate("Fort.state.scene")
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
    start3b(page)
    print('beat', page.evaluate("Fort.state.beat"), 'label', page.evaluate("Fort.beatLabel(Fort.state.beat)"), 'scene', sc(page), 'aim', page.evaluate("Fort.notebook.aim(Fort.state).id"))
    time.sleep(2); page.screenshot(path=R + '1_brann_waits.png')
    exit_(page, 'right'); quiet(page); print('right exit before relief ->', sc(page), lastlog(page, 1))
    print('cart before relief:', (use(page, 'knife', 'cart') or lastlog(page, 1)))
    talk(page, 'brann'); print('brann options (no board):', opts(page)); choose(page, "today's verse"); quiet(page); print(' ', lastlog(page, 1))
    print('board:', look(page, 'board'), 'has verseHalf', page.evaluate("Fort.has('verseHalf')"))
    talk(page, 'brann'); print('brann options:', opts(page)); choose(page, 'spent'); quiet(page, 300)
    print('relieved', flag(page, 'relieved'), 'aim', page.evaluate("Fort.notebook.aim(Fort.state).id"), lastlog(page, 2)); time.sleep(2); page.screenshot(path=R + '2_relieved.png')
    # the cart dare, before the bell
    page.evaluate("Fort.setVerb('use'); Fort.click('cart')"); quiet(page); print('cart 1:', lastlog(page, 1))
    page.evaluate("Fort.setVerb('use'); Fort.click('cart')"); print('cart 2 ->', wait_card(page, 200)); retry(page); print('  retry relieved', flag(page, 'relieved'), 'scene', sc(page))
    # the pen
    exit_(page, 'right'); quiet(page); print('scene', sc(page)); time.sleep(1.5); page.screenshot(path=R + '3_pen.png')
    talk(page, 'hobb'); print('hobb options:', opts(page)); choose(page, 'ring the bell'); quiet(page); print(' ', lastlog(page, 1), 'hobbReady', flag(page, 'hobbReady'))
    talk(page, 'hobb'); choose(page, 'letter'); quiet(page)
    for t in ['bravely', 'incident', 'hero', 'three days']:
        for i in range(40):
            if page.evaluate("!!Fort.ui.dialogue && !Fort.ui.talking"): break
            drain(page); time.sleep(0.15)
        choose(page, t); quiet(page)
    print('letterDone', flag(page, 'letterDone'), 'has letter', page.evaluate("Fort.has('letter')"))
    talk(page, 'hobb'); print('hobb options:', opts(page)); choose(page, 'ring the bell'); quiet(page); print('hobbReady', flag(page, 'hobbReady'), 'aim', page.evaluate("Fort.notebook.aim(Fort.state).id"))
    print('bell:', look(page, 'bell')); page.evaluate("Fort.setVerb('use'); Fort.click('bell')"); quiet(page); print('ring bell:', lastlog(page, 1))
    exit_(page, 'left'); quiet(page); print('scene', sc(page))
    # into the coffin
    page.evaluate("Fort.setVerb('use'); Fort.click('cart')")
    shots = 0
    for i in range(400):
        if page.evaluate("Fort.state.flags.corpHere && !Fort.state.flags.cartIn") and shots == 0:
            time.sleep(2.2); page.screenshot(path=R + '4_corporal.png'); shots = 1
        if page.evaluate("Fort.state.flags.rundleHere") and shots == 1:
            time.sleep(1.5); page.screenshot(path=R + '5_rundle.png'); shots = 2
        if page.locator('#overlay:not(.hidden) h1').count(): break
        page.evaluate("Fort.skipLine()"); time.sleep(0.35)
    print('end card:', page.locator('#overlay h1').inner_text(), '|', page.locator('#overlay .sub, #overlay h2').first.inner_text() if page.locator('#overlay .sub, #overlay h2').count() else '')
    print('edgar hidden in coffin scene:', page.evaluate("Fort.text(Fort.scenes['gate3b'].noEdgar)"))
    page.screenshot(path=R + '6_end.png')
    page.locator('#overlay button', has_text='Play Beat 3B again').click(); quiet(page); print('again ->', sc(page), page.evaluate("Fort.state.beat"), flag(page, 'relieved'))
    print('menu skip:', page.evaluate("Fort.meta.reached3B"))
    print('ERRORS', errors); b.close()
