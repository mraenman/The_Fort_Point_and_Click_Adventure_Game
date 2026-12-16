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
def answer(page):
    # Corus's question in the lamp run (Edgar's hand over his face): answer 'Burns', a safe one.
    if page.evaluate("!!Fort.ui.dialogue && Fort.ui.dialogue.head === 'Answer Corus' && !Fort.ui.talking"):
        page.locator('#dialogue .choices button').first.click()
def quiet(page, n=120):
    for i in range(n):
        drain(page)
        answer(page)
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

    # A. The lit stretch: twice up the ramp while Parker watches.
    start(page)
    print('A scene', page.evaluate("Fort.state.scene"), 'beat', page.evaluate("Fort.state.beat"), 'items', page.evaluate("Fort.state.inv.items"))
    page.screenshot(path=R + '1_ditch.png')
    exit_(page, 'right'); quiet(page)
    print('A first try: x', round(page.evaluate("Fort.state.edgar.x")), lastlog(page, 1))
    exit_(page, 'right')
    print('A second ->', wait_card(page)); page.screenshot(path=R + '2_seen.png'); retry(page)

    # B. The full chain, lamp run.
    start(page)
    page.evaluate("Fort.setVerb('use')"); page.evaluate("Fort.clickInventory('uniform')"); page.evaluate("Fort.click('lamp8')")
    for i in range(60):
        if page.evaluate("Fort.ui.talking"): break
        time.sleep(0.1)
    shots = {'coatOnLamp': '3_coat', 'parkerWriting': '4_writing', 'corusHere': '5_corus', 'maskDown': '6_run', 'shegra8': '7_shegra'}
    seen = set()
    for i in range(400):
        for k, name in shots.items():
            v = flag(page, k)
            if v and (k, v) not in seen:
                seen.add((k, v)); time.sleep(1.6 if k in ('corusHere', 'parkerWriting') else 0.6)
                page.screenshot(path=R + name + ('_' + str(v) if k == 'corusHere' else '') + '.png')
        answer(page)
        if not page.evaluate("Fort.ui.talking || Fort.ui.busy"): break
        page.evaluate("Fort.skipLine()"); time.sleep(0.25)
    settle(page)
    print('B lamp8Out', flag(page, 'lamp8Out'), 'shegra drawn', page.locator('#scene [data-key="shegra"]').count(), 'cache', page.locator('#scene [data-hs="cache"]').count(), 'mask', page.locator('#scene [data-hs="brassmask"]').count())
    page.screenshot(path=R + '8_after.png')
    act(page, 'take', 'brassmask'); quiet(page); print('B bare hand 1:', lastlog(page, 1))
    use(page, 'knife', 'brassmask'); print('B knife ->', page.evaluate("Fort.has('brassmask')"))
    act(page, 'take', 'cache'); quiet(page); print('B cache ->', page.evaluate("Fort.has('docket') && Fort.has('oilcan')"))
    print('B aim', page.evaluate("Fort.notebook.aim(Fort.state).id"))
    exit_(page, 'right'); quiet(page)
    print('B scene', page.evaluate("Fort.state.scene"))
    page.screenshot(path=R + '9_stores.png')
    act(page, 'talk', 'hatch'); quiet(page); print('B bare face:', lastlog(page, 1))
    useself(page, 'brassmask'); print('B wearBrass', flag(page, 'wearBrass'))
    act(page, 'talk', 'hatch')
    for i in range(60):
        if page.locator('#scene [data-key="millman"]').count(): break
        time.sleep(0.1)
    time.sleep(0.8); page.screenshot(path=R + '10_millman.png')
    for i in range(200):
        if page.evaluate("Fort.state.scene") == 'inside': break
        page.evaluate("Fort.skipLine()"); time.sleep(0.2)
    time.sleep(1.0); page.screenshot(path=R + '11_inside.png')
    print('B end ->', wait_card(page)); page.screenshot(path=R + '12_end.png')

    # C. Gate run: the army mask at the hatch.
    start(page, 'gate')
    print('C items', page.evaluate("Fort.state.inv.items"))
    use(page, 'oil', 'lamp8'); print('C oil 1:', lastlog(page, 1))
    use(page, 'uniform', 'lamp8'); quiet(page)
    act(page, 'take', 'cache'); quiet(page)
    exit_(page, 'right'); quiet(page)
    act(page, 'talk', 'hatch'); quiet(page); print('C army mask:', lastlog(page, 2))
    print('C board:', page.evaluate("Fort.scenes.stores.hs.board.look(Fort.state)"))

    # D. No docket, twice.
    start(page)
    page.evaluate("() => { Fort.state.flags.lamp8Out = true; Fort.state.flags.parkerGone = true; Fort.state.flags.wearBrass = true; Fort.go('stores'); }"); quiet(page)
    act(page, 'talk', 'hatch'); quiet(page); print('D first:', lastlog(page, 1))
    act(page, 'talk', 'hatch'); print('D second ->', wait_card(page)); retry(page)

    # E. The voice on Parker, escape, then the panic at the hatch.
    start(page)
    act(page, 'voice', 'parker')
    print('E procedure', page.evaluate("Fort.Procedure.active && Fort.Procedure.active.cfg.id"))
    for i in range(150):
        if flag(page, 'procWindow'): break
        time.sleep(0.2)
    time.sleep(0.5); page.screenshot(path=R + '13_window.png')
    page.evaluate("Fort.setVerb('use')"); page.locator('#scene [data-hs="stairdark"]').click(force=True)
    for i in range(60):
        if flag(page, 'shegraStair'): break
        page.evaluate("Fort.skipLine()"); time.sleep(0.15)
    time.sleep(1.2); page.screenshot(path=R + '14_escape.png')
    quiet(page)
    print('E parkerDead', flag(page, 'parkerDead'), 'change', page.evaluate("Fort.state.change"), 'ledger', page.evaluate("Fort.state.ledger.length"), 'aim', page.evaluate("Fort.notebook.aim(Fort.state).id"))
    exit_(page, 'right'); quiet(page); print('E unwatched ramp ->', page.evaluate("Fort.state.scene"))
    exit_(page, 'left'); quiet(page)
    use(page, 'uniform', 'lamp8'); quiet(page)
    use(page, 'knife', 'brassmask'); act(page, 'take', 'cache'); quiet(page); useself(page, 'brassmask')
    exit_(page, 'right'); quiet(page)
    act(page, 'talk', 'hatch')
    for i in range(200):
        if page.evaluate("Fort.state.scene") == 'inside': break
        page.evaluate("Fort.skipLine()"); time.sleep(0.15)
    print('E panic lines:', [l for l in page.evaluate("Fort.state.log.map(e => e.text)") if 'too fast' in l][:1])
    print('E end ->', wait_card(page))

    # F. The voice, missed window.
    start(page)
    page.evaluate("Fort.meta.procSeen['3c'] = true")
    act(page, 'voice', 'parker')
    print('F ->', wait_card(page, 300)); page.screenshot(path=R + '15_hoist.png'); retry(page)
    print('F back: parker on wall', page.locator('#scene [data-key="parker"]').count())

    # G. Restart from a 3C death, and the endings list.
    page.evaluate("Fort.restart(4)"); quiet(page)
    print('G restart: beat', page.evaluate("Fort.state.beat"), 'scene', page.evaluate("Fort.state.scene"))
    page.evaluate("Fort.Menu.endings()"); time.sleep(0.3); page.screenshot(path=R + '16_endings.png', full_page=True)
    print('endings total', page.evaluate("Fort.endingsTotal()"), page.evaluate("Object.keys(Fort.ENDING_INFO).length"))
    print('ERRORS', errors)
    b.close()
