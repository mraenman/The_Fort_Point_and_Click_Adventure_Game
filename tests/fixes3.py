import time
exec(open('connect.py').read().split("with sync_playwright() as p:\n    b = p.chromium.launch(); page")[0])
R = '/home/claude/review/fx_'
CLIP = {'x': 0, 'y': 60, 'width': 1000, 'height': 560}
def dlg(page): return page.evaluate("Fort.ui.dialogue ? Fort.ui.dialogue.options.filter(o => !o.show || o.show()).map(o => o.text) : null")
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.wait_for_selector('text=New game', timeout=60000)
    for i in range(200):
        if page.locator('#overlay button:has-text("New game")').is_enabled(): break
        time.sleep(0.2)
    page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); drain(page); quiet(page)
    print('endings total', page.evaluate("Fort.endingsTotal()"))
    # 2. Rat: position and the voice escape
    state(page, 2, 'shed', {'seenShed': True}); time.sleep(1); page.screenshot(path=R + '2_shed_rat.png', clip=CLIP)
    page.evaluate("([h]) => { Fort.setVerb('voice'); Fort.click(h); }", ['rat']); time.sleep(5); drain(page)
    for i in range(60):
        time.sleep(0.5); drain(page)
        if page.evaluate("Fort.state.flags.procWindow"): break
    page.evaluate("Fort.setVerb('use'); Fort.click('trapdoor')"); 
    for i in range(60):
        time.sleep(0.4); page.evaluate("Fort.skipLine && Fort.ui.talking && Fort.skipLine()")
        if page.evaluate("Fort.state.scene") == 'ossuary': break
    time.sleep(1); page.screenshot(path=R + '3_fell.png', clip=CLIP)
    print('escape scene', page.evaluate("Fort.state.scene"), 'card', wait_card(page, 200))
    page.evaluate("Fort.hideOverlay()")
    # 3. Patrol: band click, talk twice
    state(page, 2, 'gatedawn', {'seenRoad': True}); page.evaluate("Fort.go('road')"); time.sleep(6)
    page.screenshot(path=R + '4_patrol.png', clip=CLIP)
    print('patrol drawn', page.locator('[data-key^="patrol-"]').count())
    page.mouse.click(500, 60 + 280)  # on the band
    time.sleep(0.5); print('band click sentence/log', lastlog(page, 2))
    print('talk 1', act(page, 'talk', 'patrol'))
    page.evaluate("Fort.setVerb('talk'); Fort.click('patrol')"); print('talk 2 ->', wait_card(page, 100))
    page.evaluate("Fort.hideOverlay()")
    page.evaluate("Fort.state.flags.patrolPassed = true")
    print('ERRORS', errors); b.close()
