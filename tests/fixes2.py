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
    # 1. Ossuary lantern
    state(page, 2, 'ossuary', {'seenOssuary': True})
    page.evaluate("Fort.ui.held = 'lantern'"); 
    page.evaluate("Fort.setVerb('use'); Fort.ui.held='lantern'; Fort.click('dark')"); time.sleep(3)
    page.screenshot(path=R + '1_lantern_up.png', clip=CLIP); drain(page); time.sleep(0.5); quiet(page)
    print('lantern 1:', lastlog(page, 3), 'up', page.evaluate("!!Fort.state.flags.lanternUp"))
    print('dark look:', act(page, 'look', 'dark'))
    page.evaluate("Fort.setVerb('use'); Fort.ui.held='lantern'; Fort.click('dark')"); print('lantern 2 ->', wait_card(page, 200))
    page.evaluate("Fort.hideOverlay()")
    # 2. Rat: position and the voice escape
    state(page, 2, 'shed', {'seenShed': True}); time.sleep(1); page.screenshot(path=R + '2_shed_rat.png', clip=CLIP)
    page.evaluate("([h]) => { Fort.setVerb('voice'); Fort.click(h); }", ['rat']); time.sleep(5); drain(page)
    for i in range(60):
        time.sleep(0.5); drain(page)
        if page.evaluate("Fort.state.flags.procWindow"): break
    page.evaluate("Fort.setVerb('use'); Fort.click('trapdoor')"); 
    for i in range(30):
        time.sleep(0.4)
        if page.evaluate("Fort.state.scene") == 'ossuary': break
    time.sleep(1); page.screenshot(path=R + '3_fell.png', clip=CLIP)
    print('escape scene', page.evaluate("Fort.state.scene"), 'card', wait_card(page, 200))
    page.evaluate("Fort.hideOverlay()")
    # 3. Patrol: band click, talk twice
    state(page, 2, 'road', {'seenRoad': True}); time.sleep(4)
    page.screenshot(path=R + '4_patrol.png', clip=CLIP)
    print('patrol drawn', page.locator('[data-key^="patrol-"]').count())
    page.mouse.click(500, 60 + 280)  # on the band
    time.sleep(0.5); print('band click sentence/log', lastlog(page, 2))
    print('talk 1', act(page, 'talk', 'patrol'))
    page.evaluate("Fort.setVerb('talk'); Fort.click('patrol')"); print('talk 2 ->', wait_card(page, 100))
    page.evaluate("Fort.hideOverlay()")
    # 4. Gate at dawn: leave the post; Wren's menu
    state(page, 2, 'gatedawn', {'seenGateDawn': True, 'wrenAtGate': True})
    page.evaluate("Fort.setVerb('talk'); Fort.click('wren')"); time.sleep(3); drain(page); time.sleep(0.5)
    print('wren menu 1', dlg(page))
    page.evaluate("Fort.ui.dialogue.options[0].then()"); time.sleep(0.5); drain(page); quiet(page)
    page.evaluate("Fort.setVerb('talk'); Fort.click('wren')"); time.sleep(3); drain(page); time.sleep(0.5)
    print('wren menu 2', dlg(page)); page.evaluate("Fort.endDialogue()")
    ex(page, 'Back down the road'); print('leave 1', sc(page), lastlog(page, 2))
    page.locator('#exits button', has_text='Back down the road').first.click(); print('leave 2 ->', wait_card(page, 100))
    page.evaluate("Fort.hideOverlay()")
    # 5. Beat 3 notice, 3C Shegra and the closing caption
    state(page, 3, 'pen', {'noticePosted': True}); time.sleep(1); page.screenshot(path=R + '5_pen.png', clip=CLIP)
    state(page, 4, 'ditch', {'shegra8': True}); time.sleep(1.5); page.screenshot(path=R + '6_ditch.png', clip=CLIP)
    state(page, 4, 'inside', {}); page.evaluate("Fort.say('The last line of the beat, low on the picture.')"); time.sleep(0.6); page.screenshot(path=R + '7_inside.png', clip=CLIP)
    print('caption low', page.evaluate("document.getElementById('caption').classList.contains('low')"))
    print('ERRORS', errors); b.close()
