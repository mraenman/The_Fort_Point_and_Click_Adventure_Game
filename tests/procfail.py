import time
exec(open('connect.py').read().split("with sync_playwright() as p:\n    b = p.chromium.launch(); page")[0])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append('console: ' + m.text) if m.type == 'error' else None)
    page.goto(URL); page.wait_for_selector('text=New game', timeout=60000)
    for i in range(200):
        if page.locator('#overlay button:has-text("New game")').is_enabled(): break
        time.sleep(0.2)
    page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); drain(page); quiet(page)
    for beat, scene, hs in [(2, 'shed', 'rat'), (None, 'gate', 'sentry')]:
        state(page, beat, scene, {'seenShed': True})
        page.evaluate("Fort.meta.procSeen = {shed: true, gate: true}")
        page.evaluate("([h]) => { Fort.setVerb('voice'); Fort.click(h); }", [hs])
        time.sleep(4); drain(page); print('  active', page.evaluate("!!Fort.Procedure.active"), lastlog(page, 3))
        t0 = time.time()
        while time.time() - t0 < 80:
            time.sleep(0.5); drain(page)
            if page.locator('#overlay .card').count() and not page.evaluate('!!Fort.Procedure.active'): break
        print(beat, 'death card:', page.locator('#overlay .card h1').first.text_content() if page.locator('#overlay .card').count() else None)
        btns = page.locator('#overlay button').all_text_contents(); print('  buttons', btns)
        page.locator('#overlay button', has_text='Start over').first.click(); time.sleep(1.5)
        print('  after: overlay hidden', page.evaluate("document.getElementById('overlay').classList.contains('hidden')"), 'beat', page.evaluate("Fort.state.beat"), 'scene', page.evaluate("Fort.state.scene"),
              'overlay text', page.locator('#overlay').text_content()[:80])
        page.evaluate("Fort.hideOverlay()")
    print('ERRORS', errors); b.close()
