import time
from playwright.sync_api import sync_playwright
exec(open('c3.py').read().split('with sync_playwright() as p:\n    b = p.chromium')[0])
R = '/home/claude/review/con_'
def ex(page, label):
    page.locator('#exits button', has_text=label).first.click()
    for i in range(80):
        time.sleep(0.15); drain(page)
        if not page.evaluate("Fort.ui.busy || Fort.ui.talking || Fort.Actor.walking && Fort.Actor.walking()"): break
    time.sleep(0.4); quiet(page)
def sc(page): return page.evaluate("Fort.state.scene")
def act(page, verb, hs):
    page.evaluate("([v,h]) => { Fort.setVerb(v); Fort.click(h); }", [verb, hs]); time.sleep(0.3); quiet(page); time.sleep(0.6); quiet(page)
    return lastlog(page, 1)
def state(page, beat, scene, flags):
    page.evaluate("""([b, sc, fl]) => { Fort.hideOverlay(); var s = JSON.parse(Fort.snapshot()); s.beat = b; s.scene = sc; Object.assign(s.flags, fl); Fort.restore(JSON.stringify(s)); }""", [beat, scene, flags]); time.sleep(0.5); quiet(page)
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.wait_for_selector('text=New game', timeout=60000)
    for i in range(200):
        if page.locator('#overlay button:has-text("New game")').is_enabled(): break
        time.sleep(0.2)
    page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); drain(page); quiet(page)
    print('1. start', sc(page), 'treeline:', act(page, 'look', 'treeline'))
    ex(page, 'Down the road'); print('   ->', sc(page), lastlog(page, 1)); time.sleep(1); page.screenshot(path=R + '1_road1.png')
    ex(page, 'Burial ground'); print('   ->', sc(page)); time.sleep(1.5); page.screenshot(path=R + '2_burial1.png')
    print('   tully:', act(page, 'talk', 'tully')[-1:] if True else '', ' brann:', act(page, 'talk', 'brann')[-1:])
    ex(page, 'Old graves'); print('   graves:', sc(page), lastlog(page, 1))
    ex(page, 'Shed'); print('   ->', sc(page)); time.sleep(1.5); page.screenshot(path=R + '3_shed1.png')
    print('   wicker:', act(page, 'talk', 'wicker'))
    print('   mirror:', act(page, 'take', 'mirrorcase'), 'has mirror', page.evaluate("Fort.has('mirror')"))
    print('   trapdoor:', act(page, 'use', 'trapdoor'))
    print('   voice rat:', act(page, 'voice', 'rat'), 'used', page.evaluate("!!Fort.state.flags.voiceUsed"))
    ex(page, 'Burial ground'); print('   ->', sc(page)); ex(page, 'Fort road'); print('   ->', sc(page)); ex(page, 'The gate'); print('   ->', sc(page))
    print('2. sentry dare')
    page.evaluate("Fort.flag('isSentry', true); Fort.render()"); quiet(page)
    ex(page, 'Down the road'); print('   first:', sc(page), lastlog(page, 2))
    page.locator('#exits button', has_text='Down the road').first.click(); print('   second ->', wait_card(page, 200))
    print('3. Beat 2 Fort road')
    state(page, 2, 'burial', {'seenBurial': True, 'isSentry': False})
    ex(page, 'Fort road'); print('   first:', sc(page), lastlog(page, 2))
    page.locator('#exits button', has_text='Fort road').first.click(); print('   second ->', wait_card(page, 200))
    print('4. Beat 2 shed and ossuary')
    state(page, 2, 'shed', {'seenShed': True, 'shedAllowed': True})
    print('   trap 1:', act(page, 'use', 'trapdoor'))
    act(page, 'use', 'trapdoor'); time.sleep(1); quiet(page); print('   trap 2 ->', sc(page), lastlog(page, 2)); time.sleep(1); page.screenshot(path=R + '4_ossuary.png')
    for h in ['label', 'shelvesR', 'dark']: print('   look', h, act(page, 'look', h))
    print('   voice dark:', act(page, 'voice', 'dark'), 'used', page.evaluate("!!Fort.state.flags.voiceUsed"))
    print('   dark 1:', act(page, 'use', 'dark'))
    page.evaluate("Fort.setVerb('use'); Fort.click('dark')"); print('   dark 2 ->', wait_card(page, 200))
    page.locator('#overlay button').first.click(); time.sleep(1); quiet(page); print('   retry ->', sc(page))
    ex(page, 'Up the ladder'); print('   ladder ->', sc(page), page.evaluate("[Math.round(Fort.state.edgar.x), Math.round(Fort.state.edgar.y)]"))
    print('5. Beat 3 pen gate')
    state(page, 3, 'pen', {})
    ex(page, 'Pen gate'); print('   first:', sc(page), lastlog(page, 2))
    page.locator('#exits button', has_text='Pen gate').first.click(); print('   second ->', wait_card(page, 200))
    print('ERRORS', errors); b.close()
