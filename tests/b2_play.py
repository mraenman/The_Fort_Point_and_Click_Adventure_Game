import time
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])

def inv_look(page, id):
    page.evaluate("v => Fort.setVerb(v)", 'look')
    page.evaluate("id => Fort.clickInventory(id)", id)
    drain(page)

def flag(page, k): return page.evaluate("k => Fort.flag(k)", k)
def has(page, k): return page.evaluate("k => Fort.has(k)", k)
def lastlog(page, n=3): return page.evaluate("n => Fort.state.log.slice(-n).map(e => (e.who||'') + ': ' + e.text)", n)

def wait_card(page):
    for i in range(60):
        drain(page)
        if page.locator('#overlay:not(.hidden) h1').count(): return
        time.sleep(0.2)

def start(page):
    page.evaluate("() => { Fort.hideOverlay(); Fort.startBeat2(null); }")
    settle(page)

with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)

    # The handover from Beat 1 keeps the inventory and drops the oil.
    page.evaluate("() => { Fort.give('oil', true); Fort.give('manifest', true); Fort.flag('smudged', true); Fort.startBeat2(Fort.state); }")
    settle(page)
    print('handover:', page.evaluate("[Fort.state.scene, Fort.has('oil'), Fort.has('manifest'), Fort.flag('smudged'), Fort.state.beat]"))

    # 1. Main path.
    start(page)
    print('aim 1:', page.evaluate("Fort.notebook.aim(Fort.state).id"))
    inv_look(page, 'manifest'); print('coffinsInside:', has(page, 'coffinsInside'))
    act(page, 'use', 'coffin6', 'knife'); print('scratch before catechism:', flag(page, 'scratched'))
    act(page, 'talk', 'tully'); choose(page, 'Ever seen a ghoul'); choose(page, 'Never mind')
    act(page, 'talk', 'wicker'); choose(page, 'Tell me about ghouls'); choose(page, 'Need a hand'); choose(page, 'Never mind')
    print('facts:', [has(page, k) for k in ('rota', 'catechism', 'counted')], 'shedAllowed', flag(page, 'shedAllowed'))
    act(page, 'use', 'wicker', 'knife')
    act(page, 'use', 'coffin6', 'knife'); print('scratched:', flag(page, 'scratched'))
    settle(page)
    print('diggersAway:', flag(page, 'diggersAway'), 'aim:', page.evaluate("Fort.notebook.aim(Fort.state).id"))
    exit_(page, 'left.upper'); print('scene:', page.evaluate("Fort.state.scene"))
    act(page, 'look', 'desk'); act(page, 'take', 'mirrorcase'); print('blocked by rat:', not has(page, 'mirror'), lastlog(page, 1))
    act(page, 'take', 'rat'); time.sleep(3); drain(page); print('rat eaten:', page.evaluate("!!Fort.state.flags.ratEaten"), 'rat drawn:', page.evaluate("!!document.querySelector('[data-key=rat]')"), lastlog(page, 4))
    act(page, 'take', 'mirrorcase'); print('mirror:', has(page, 'mirror'), 'pages found:', page.evaluate("Fort.pagesFoundCount()"), 'of', page.evaluate("Fort.pageTotal()"))
    exit_(page, 'right'); print('scene:', page.evaluate("Fort.state.scene"))
    act(page, 'use', 'wicker', 'mirror')
    choose(page, 'Kneel with the others')
    choose(page, 'Climb into coffin seven'); settle(page); drain(page)
    print('in coffin:', page.evaluate("Fort.state.scene"), flag(page, 'inCoffin'))
    snap = page.evaluate("Fort.snapshot()")
    choose(page, 'Leave it'); time.sleep(0.3); drain(page)
    choose(page, 'Hold the lid shut'); time.sleep(0.4); drain(page); time.sleep(0.3)
    print('ending:', page.locator('#overlay h1').inner_text())
    page.click('text=Return to before the glass'); time.sleep(0.3); drain(page)
    print('back at the glass:', page.locator('#dialogue .choices button').all_inner_texts())
    choose(page, 'Take the glass'); drain(page)
    choose(page, 'Lie still'); drain(page)
    print('on pyre:', flag(page, 'onPyre'), 'mirror back:', has(page, 'mirror'), 'aim:', page.evaluate("Fort.notebook.aim(Fort.state).id"))
    choose(page, 'Knock politely'); choose(page, 'Say something')
    choose(page, 'Lie still'); time.sleep(0.4); drain(page); time.sleep(0.3)
    print('ending:', page.locator('#overlay h1').inner_text())
    page.click('text=Return to before the fire'); time.sleep(0.3); drain(page)
    print('back on the pyre:', page.locator('#dialogue .choices button').all_inner_texts())
    choose(page, 'Climb out'); time.sleep(0.4); drain(page); time.sleep(0.5)
    print('end card:', page.locator('#overlay h1').inner_text(), '|', page.locator('#overlay h2').inner_text())
    page.locator('#stage').screenshot(path='b2_end.png')
    print('done list:', len(page.evaluate("Fort.notebook.done(Fort.state)")))

    # 2. The burial ground Procedure: escape through coffin four.
    start(page)
    act(page, 'voice', 'tully')
    for i in range(120):
        if flag(page, 'procWindow'): break
        time.sleep(0.25)
    page.evaluate("v => Fort.setVerb(v)", 'use')
    page.locator('#scene [data-hs="coffin4"]').first.click(force=True)
    wait_card(page)
    print('burial escape:', page.locator('#overlay h1').inner_text(), '| exposed', flag(page, 'exposed'), '| ledger', page.evaluate("Fort.state.ledger.length"))

    # 3. The shed Procedure: escape through the floor.
    start(page)
    page.evaluate("() => { Fort.state.flags.shedAllowed = true; Fort.give('mirror', true); }")
    exit_(page, 'left.upper')
    act(page, 'voice', 'rat')
    for i in range(120):
        if flag(page, 'procWindow'): break
        time.sleep(0.25)
    page.evaluate("v => Fort.setVerb(v)", 'use')
    page.locator('#scene [data-hs="trapdoor"]').first.click(force=True)
    wait_card(page)
    print('shed escape:', page.locator('#overlay h1').inner_text(), '| items', page.evaluate("Fort.state.inv.items"), '| ledger has mirror', 'prayer mirror' in page.evaluate("JSON.stringify(Fort.state.ledger)"))

    # 4. The burial ground Procedure: death, with Dunmore as the victim (Brann reads).
    start(page)
    act(page, 'voice', 'dunmore')
    for i in range(200):
        if page.locator('#overlay:not(.hidden) h1').count(): break
        drain(page); time.sleep(0.3)
    print('burial death:', page.locator('#overlay h1').inner_text(), '|', page.locator('#overlay p').first.inner_text()[:80])
    officer_lines = page.evaluate("Fort.state.log.filter(e => e.who === 'Brann').length")
    print('Brann read the steps:', officer_lines > 3)
    print('ERRORS:', errors or 'none')
