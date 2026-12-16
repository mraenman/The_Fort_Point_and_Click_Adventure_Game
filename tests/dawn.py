import time
from playwright.sync_api import sync_playwright
exec(open('c3.py').read().split('with sync_playwright() as p:\n    b = p.chromium')[0])
R2 = '/home/claude/review/dawn_'
def b2(page, extra=''):
    page.evaluate("() => { Fort.hideOverlay(); Fort.startBeat2(null); %s }" % extra); quiet(page)
def after_fire(page):
    b2(page, "Object.assign(Fort.state.flags, {gaveMirror: true, knelt: true, pyreLit: true, riteOver: true, diggersBack: true}); Fort.render();")
def logs(page, needle): return [l for l in page.evaluate("Fort.state.log.map(e => (e.who||'') + ': ' + e.text)") if needle in l]
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.goto(URL); time.sleep(1.5)

    # 1. The diggers leave: Dunmore and Wicker answer.
    b2(page, "Fort.give('catechism', true);")
    use(page, 'knife', 'coffin6'); quiet(page)
    print('1 diggers away', flag(page, 'diggersAway'), '|', logs(page, 'Corporal Dunmore: Then until the rite')[:1], logs(page, 'Wicker: Claw marks?')[:1] and 'Wicker ok')

    # 2. Kneeling after the fire: the lines change each time.
    after_fire(page)
    for n in range(3):
        act(page, 'talk', 'tully'); choose(page, 'Cold night') if n == 0 else None
        page.evaluate("Fort.endDialogue()")
        act(page, 'talk', 'wicker'); choose(page, 'Last Word'); choose(page, 'Kneel with the others'); quiet(page)
        print('2 kneel', n + 1, '| tries', flag(page, 'tries'), '| scene', page.evaluate("Fort.state.scene"))
    print('2 lines:', logs(page, 'devout')[:1] and 'first ok', logs(page, 'deserter. Shortly')[:1] and 'second ok', logs(page, 'Nobody speaks this time')[:1] and 'third ok')
    quiet(page); time.sleep(0.5)
    print('2 after three -> scene', page.evaluate("Fort.state.scene"))

    # 3. Wait it out with Dunmore -> the road.
    after_fire(page)
    act(page, 'talk', 'dunmore'); choose(page, 'stand vigil until dawn'); quiet(page); time.sleep(0.5); quiet(page)
    print('3 scene', page.evaluate("Fort.state.scene"), '| aim', page.evaluate("Fort.notebook.aim(Fort.state).id"), '| exits', page.locator('.exit').all_inner_texts())
    page.screenshot(path=R2 + '1_road.png')
    snap_road = page.evaluate("Fort.snapshot()")

    # 4. Follow the cart -> the gate, the argument.
    exit_(page, 'right'); quiet(page); time.sleep(1.2)
    print('4 scene', page.evaluate("Fort.state.scene"), '| wren drawn', page.locator('#scene [data-key="wren"]').count(), '| aim', page.evaluate("Fort.notebook.aim(Fort.state).id"))
    page.screenshot(path=R2 + '2_gate.png')
    snap_arg = page.evaluate("Fort.snapshot()")
    act(page, 'talk', 'wren'); choose(page, "not the sentry"); quiet(page)
    act(page, 'talk', 'wren'); choose(page, "Standing order one"); quiet(page)
    act(page, 'talk', 'wren'); choose(page, "Captain Vinson")
    for i in range(150):
        drain(page)
        if page.evaluate("Fort.state.beat") == 5: break
        time.sleep(0.2)
    print('4 three wrong -> beat', page.evaluate("Fort.beatLabel(Fort.state.beat)"), 'scene', page.evaluate("Fort.state.scene"), 'items', page.evaluate("Fort.state.inv.items"))
    quiet(page); page.screenshot(path=R2 + '3_beat3b.png')
    page.evaluate("s => { Fort.restore(s); }", snap_arg); quiet(page)
    print('4 back: tries', flag(page, 'wrenTries'), 'wren', page.locator('#scene [data-key="wren"]').count())
    act(page, 'talk', 'wren'); print('4 menu has order two', page.locator('#dialogue button', has_text='Standing order two').count()); choose(page, 'Standing order two')
    for i in range(80):
        drain(page)
        if page.evaluate("Fort.state.beat") == 3 and page.evaluate("Fort.state.scene") == 'pen' and not page.evaluate("Fort.ui.busy"): break
        time.sleep(0.2)
    print('4 beat 3: scene', page.evaluate("Fort.state.scene"), 'arrival', flag(page, 'arrival'), 'convinced', flag(page, 'dawnConvinced'), 'aim', page.evaluate("Fort.notebook.aim(Fort.state).id"))
    print('4 opening:', logs(page, 'marches Edgar from the gate')[:1] and 'ok')
    # The exam: notice posted and enough ties, no letter -> clean.
    use(page, 'notice', 'post') if page.evaluate("Fort.has('notice')") else page.evaluate("Fort.flag('noticePosted', true)")
    for i in range(1 + page.evaluate("Fort.state.change")): use(page, 'knife', 'ties')
    act(page, 'take', 'bell')
    print('4 exam ->', wait_card(page, 200), '| vigil roll line', bool(logs(page, 'Witness, the vigil roll')))

    # 5. The run for the wall -> Beat 3C, and Dunmore on the lamp line.
    page.evaluate("s => { Fort.hideOverlay(); Fort.restore(s); }", snap_road); quiet(page)
    led = page.evaluate("Fort.state.ledger.length")
    exit_(page, 'left'); quiet(page)
    for i in range(60):
        if page.evaluate("Fort.state.beat") == 4: break
        time.sleep(0.2)
    quiet(page)
    print('5 beat', page.evaluate("Fort.state.beat"), 'run', flag(page, 'run3c'), 'ledger', led, '->', page.evaluate("Fort.state.ledger.length"), 'marked', flag(page, 'marked'), 'mask', page.evaluate("Fort.has('mask')"))
    exit_(page, 'left'); quiet(page); print('5 first look back:', lastlog(page, 1))
    exit_(page, 'left'); print('5 second ->', wait_card(page))
    print('ERRORS', errors); b.close()
