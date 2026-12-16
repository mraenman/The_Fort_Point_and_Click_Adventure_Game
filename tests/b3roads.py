import time
from playwright.sync_api import sync_playwright
exec(open('b3lib.py').read())
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); time.sleep(0.3); drain(page)
    # The shed escape for real: voice on the rat, window on the trapdoor.
    page.evaluate("() => { Fort.hideOverlay(); Fort.startBeat2(null); Fort.go('shed'); }"); drain(page)
    page.evaluate("Fort.setVerb('voice')"); page.evaluate("Fort.click('rat')")
    for i in range(150):
        drain(page)
        if flag(page, 'procWindow'): break
        time.sleep(0.2)
    page.evaluate("Fort.setVerb('use')"); page.locator('#scene [data-hs="trapdoor"]').click(force=True)
    print('shed ->', wait_card(page), '| marked', flag(page,'marked'), '| items', page.evaluate("Fort.state.inv.items"))
    print('footer', page.evaluate("document.querySelector('#overlay .footer, #overlay footer') && document.querySelector('#overlay .footer, #overlay footer').textContent"))
    page.click('text=Beat 3: The Examination'); time.sleep(0.3)
    for i in range(80):
        drain(page)
        if page.evaluate("Fort.state.scene") == 'pen' and not page.evaluate("Fort.ui.busy"): break
        time.sleep(0.2)
    print('ossuary beat3 scene', page.evaluate("Fort.state.scene"), '| arrival', flag(page,'arrival'), '| crate', flag(page,'noticeInCrate'), '| aim hint', page.evaluate("Fort.notebook.aim(Fort.state).hints[1]"))
    act(page, 'take', 'crate'); drain(page)
    use(page, 'notice', 'post'); print('ossuary posted', flag(page,'noticePosted'))
    letter(page); use(page, 'knife', 'ties'); use(page, 'knife', 'ties')   # change 1 from the escape
    print('ossuary ->', ring(page))
    # Coffin four arrival (simulated carry: exposed, unidentified ledger).
    page.evaluate("() => { Fort.hideOverlay(); Fort.startBeat2(null); var s = JSON.parse(Fort.snapshot()); s.flags.exposed = true; s.ledger = ['x']; s.change = 1; Fort.startBeat3(s, 'coffin4'); }")
    for i in range(80):
        drain(page)
        if page.evaluate("Fort.state.scene") == 'pen' and not page.evaluate("Fort.ui.busy"): break
        time.sleep(0.2)
    print('coffin4 scene', page.evaluate("Fort.state.scene"), '| marked', flag(page,'marked'), '| exposed', flag(page,'exposed'))
    print('ERRORS', errors or 'none'); b.close()
