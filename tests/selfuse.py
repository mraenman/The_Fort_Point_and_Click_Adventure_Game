import time
from playwright.sync_api import sync_playwright
exec(open('c3.py').read().split('with sync_playwright() as p:\n    b = p.chromium')[0])
def edgar_center(page):
    r = page.evaluate("(() => { var r = document.getElementById('edgar').getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height*0.5]; })()")
    return r
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.wait_for_selector('text=New game', timeout=60000)
    for i in range(200):
        if page.locator('#overlay button:has-text("New game")').is_enabled(): break
        time.sleep(0.2)
    page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); drain(page); quiet(page)
    print('scene', page.evaluate("Fort.state.scene"), 'items', page.evaluate("Fort.state.inv.items"))
    page.evaluate("Fort.setVerb('use'); Fort.clickInventory('mask')")
    x, y = edgar_center(page)
    page.mouse.move(x, y); time.sleep(0.2)
    print('hover sentence:', page.locator('#sentence').inner_text())
    page.mouse.click(x, y); quiet(page)
    print('mask on Edgar:', lastlog(page, 1))
    # the oil, if he has it; give it for the test
    page.evaluate("Fort.give('oil', true)")
    page.evaluate("Fort.setVerb('use'); Fort.clickInventory('oil')")
    x, y = edgar_center(page); page.mouse.click(x, y); quiet(page)
    print('oil on Edgar:', lastlog(page, 1))
    # an item with no self use
    page.evaluate("Fort.setVerb('use'); Fort.clickInventory('knife')")
    x, y = edgar_center(page); page.mouse.click(x, y); quiet(page)
    print('knife on Edgar:', lastlog(page, 1))
    # floor click with Use and no item still walks
    page.evaluate("Fort.setVerb('walk')")
    # shed voice
    page.evaluate("""() => { var s = JSON.parse(Fort.snapshot()); s.beat = 2; s.scene = 'shed'; s.flags.seenShed = true; Fort.restore(JSON.stringify(s)); }""")
    quiet(page)
    page.evaluate("Fort.setVerb('voice'); Fort.click('desk')"); quiet(page)
    print('voice on desk:', lastlog(page, 1))
    print('voice used?', page.evaluate("!!Fort.state.flags.voiceUsed"))
    print('ERRORS', errors); b.close()
