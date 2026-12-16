import time
exec(open('connect.py').read().split("with sync_playwright() as p:\n    b = p.chromium.launch(); page")[0])
URL = 'http://localhost:8765/index.html'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    bad = []
    page.on('response', lambda r: bad.append((r.status, r.url)) if r.status >= 400 else None)
    page.goto(URL); page.wait_for_selector('text=New game', timeout=60000)
    for i in range(200):
        if page.locator('#overlay button:has-text("New game")').is_enabled(): break
        time.sleep(0.2)
    page.click('text=New game'); page.click('.slide-skip'); time.sleep(1.5); drain(page); quiet(page)
    def st(): return page.evaluate("(() => { var s = Fort.Sound.status(); return [s.music, s.playing, s.ambience]; })()")
    for beat, scene, fl in [(None,'gate',{}),(None,'lampline',{}),(None,'lampline',{'SHEGRA':1}),(2,'burial',{}),(2,'road',{}),(3,'pen',{}),(5,'gate3b',{}),(4,'ditch',{})]:
        state(page, beat, scene, {k:v for k,v in fl.items() if k!='SHEGRA'})
        if 'SHEGRA' in fl: page.evaluate("Fort.flag('seenLamp4', true); Fort.flag('shegraGone', false); Fort.render()")
        time.sleep(3); print(beat, scene, fl, st(), 'shegra el', page.locator('[data-key=\"shegra\"]').count())
    print('bad', bad[:3]); print('ERRORS', errors); b.close()
