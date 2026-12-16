import time, json
from playwright.sync_api import sync_playwright
exec(open('play2.py').read().split("with sync_playwright() as p:")[0])
def flag(page, k): return page.evaluate("k => Fort.flag(k)", k)
def wait_card(page, n=80):
    for i in range(n):
        drain(page)
        if page.locator('#overlay:not(.hidden) h1').count(): return page.locator('#overlay h1').inner_text()
        time.sleep(0.2)
    return None
def start(page, extra=''):
    page.evaluate("() => { Fort.hideOverlay(); Fort.startBeat3(null); %s }" % extra)
    for i in range(60):
        drain(page)
        if page.evaluate("Fort.state.scene") == 'pen' and not page.evaluate("Fort.ui.busy"): break
        time.sleep(0.2)
    drain(page)
def use(page, item, hs):
    page.evaluate("v => Fort.setVerb(v)", 'use')
    page.evaluate("id => Fort.clickInventory(id)", item)
    act(page, 'use', hs) if False else page.evaluate("h => Fort.click(h)", hs)
    for i in range(40):
        if not page.evaluate("Fort.Actor.isWalking()"): break
        time.sleep(0.15)
    drain(page)
def letter(page):
    act(page, 'talk', 'hobb'); choose(page, "How's the hand"); choose(page, 'I could write'); choose(page, 'warm and well'); choose(page, 'incident on patrol'); choose(page, 'only three days'); drain(page)
    page.evaluate("Fort.endDialogue()")
def ring(page):
    act(page, 'take', 'bell')
    return wait_card(page)
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'fonts' not in m.text else None)
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)

    # A. Clean run, nothing prepared: eye check fails.
    start(page)
    print('A scene', page.evaluate("Fort.state.scene"), '| seenTests', flag(page, 'seenTests'))
    page.screenshot(path='/home/claude/review/b3_pen.png')
    print('A unprepared ->', ring(page))
    # B. Notice posted only: wound fails (held).
    start(page); use(page, 'notice', 'post'); print('B posted', flag(page, 'noticePosted'))
    print('B ->', ring(page))
    # C. Notice + letter, no ties: lamp procedure.
    start(page); use(page, 'notice', 'post'); letter(page); print('C letter', flag(page, 'letterDone'), page.evaluate("Fort.has('letter')"))
    act(page, 'take', 'bell')
    for i in range(80):
        drain(page)
        if page.evaluate("!!(Fort.Procedure.active)"): break
        time.sleep(0.2)
    print('C procedure', page.evaluate("Fort.Procedure.active && Fort.Procedure.active.cfg.id"))
    for i in range(100):
        if flag(page, 'procWindow'): break
        time.sleep(0.2)
    page.screenshot(path='/home/claude/review/b3_lamp_window.png')
    page.evaluate("Fort.setVerb('use')"); page.locator('#scene [data-hs="lamp"]').click(force=True)
    for i in range(100):
        drain(page)
        if page.evaluate("Fort.state.beat") == 4: break
        time.sleep(0.2)
    print('C escape -> beat', page.evaluate("Fort.state.beat"), page.evaluate("Fort.state.scene"), '| ledger', page.evaluate("Fort.state.ledger.length"), '| mask', page.evaluate("Fort.has('mask')"))
    # D. Full clean run.
    start(page); use(page, 'notice', 'post'); letter(page); use(page, 'knife', 'ties')
    print('D ties', flag(page, 'tiesCut'), 'notebook aim', page.evaluate("Fort.notebook.aim(Fort.state).id"))
    page.screenshot(path='/home/claude/review/b3_ties.png')
    print('D ->', ring(page))
    # E. Change 2: needs 3 ties.
    start(page, "Fort.state.change = 2;"); use(page, 'notice', 'post'); letter(page); use(page, 'knife', 'ties'); use(page, 'knife', 'ties')
    print('E aim', page.evaluate("Fort.notebook.aim(Fort.state).id"))
    act(page, 'take', 'bell')
    for i in range(80):
        drain(page)
        if page.evaluate("!!(Fort.Procedure.active)"): break
        time.sleep(0.2)
    print('E 2 of 3 ties -> procedure', page.evaluate("!!Fort.Procedure.active"))
    page.evaluate("(() => { var a=Fort.Procedure.active; a.timers.forEach(clearTimeout); Fort.Procedure.active=null; Fort.ui.busy=false; Fort.ui.disabled={}; Fort.Actor.pose(null); document.body.classList.remove('procedure'); Fort.setStun(false); Fort.setVision(null); })()")
    # F. Exposed: needs struck report.
    start(page, "Fort.state.flags.exposed = true;"); use(page, 'notice', 'post'); letter(page); use(page, 'knife', 'ties')
    print('F aim', page.evaluate("Fort.notebook.aim(Fort.state).id"))
    act(page, 'talk', 'hobb'); choose(page, 'Strike it'); drain(page); page.evaluate("Fort.endDialogue()")
    act(page, 'talk', 'guard'); choose(page, 'Witness his mark'); drain(page); choose(page, 'Pte. Morrow'); drain(page)
    print('F struck', flag(page, 'reportStruck'))
    print('F ->', ring(page))
    # G. Marked run.
    page.evaluate("() => { Fort.hideOverlay(); Fort.startBeat3(null); }")
    page.evaluate("() => {}")
    start(page, "")
    page.evaluate("() => { Fort.hideOverlay(); var s = JSON.parse(Fort.snapshot()); s.flags.marked = true; s.ledger=['x']; Fort.startBeat3(s); }")
    for i in range(100):
        drain(page)
        if page.evaluate("!!Fort.Procedure.active"): break
        time.sleep(0.2)
    print('G marked -> procedure', page.evaluate("Fort.Procedure.active && Fort.Procedure.active.cfg.id"))
    page.evaluate("Fort.Procedure.abort()")
    # H. Voice on guard, escape by pointing at Hobb.
    start(page)
    page.evaluate("v => Fort.setVerb(v)", 'voice'); page.evaluate("Fort.click('guard')")
    for i in range(100):
        drain(page)
        if flag(page, 'procWindow'): break
        time.sleep(0.2)
    page.screenshot(path='/home/claude/review/b3_pen_window.png')
    page.evaluate("Fort.setVerb('use')"); page.locator('#scene [data-hs="hobb"]').click(force=True)
    print('H ->', wait_card(page))
    # I. Deaths: trough, rails, guard knife, mask.
    for name, fn in [('trough', lambda: act(page,'take','trough')), ('rails', lambda: act(page,'take','rails')),
                     ('guard knife', lambda: use(page,'knife','guard')), ('mask', lambda: (page.evaluate("Fort.setVerb('use')"), page.evaluate("Fort.clickInventory('mask')"), page.evaluate("Fort.clickInventory('mask')")))]:
        start(page); fn(); drain(page); first = page.locator('#overlay:not(.hidden) h1').count()
        fn(); print('I', name, '| first ending:', bool(first), '| second:', wait_card(page))
    print('endings total', page.evaluate("Fort.endingsTotal()"))
    print('ERRORS', errors or 'none')
    b.close()
