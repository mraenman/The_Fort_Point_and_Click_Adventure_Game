import time
exec(open('connect.py').read().split("with sync_playwright() as p:\n    b = p.chromium.launch(); page")[0])
URL = 'http://localhost:8765/index.html'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append('console: ' + m.text) if m.type == 'error' else None)
    bad = []
    page.on('response', lambda r: bad.append((r.status, r.url)) if r.status >= 400 else None)
    page.goto(URL); page.wait_for_selector('text=New game', timeout=60000)
    for i in range(200):
        if page.locator('#overlay button:has-text("New game")').is_enabled(): break
        time.sleep(0.2)
    page.mouse.click(10, 10); time.sleep(1.5)
    print('title', page.evaluate("Fort.Sound.status()"))
    page.click('text=New game'); time.sleep(1); print('slides', page.evaluate("Fort.Sound.status()"))
    page.click('.slide-skip'); time.sleep(1.5); drain(page); quiet(page)
    print('gate', page.evaluate("Fort.Sound.status()"))
    page.evaluate("Fort.Actor.walkTo(600, 480)"); time.sleep(2.5)
    state(page, None, 'treeline', {'wolfSeen': True}); page.evaluate("Fort.go('treeline')"); time.sleep(2.5)
    print('treeline', page.evaluate("Fort.Sound.status()"))
    page.evaluate("Fort.meta.procSeen = {}"); state(page, 2, 'shed', {'seenShed': True}); time.sleep(0.5)
    page.evaluate("([h]) => { Fort.setVerb('voice'); Fort.click(h); }", ['rat']); time.sleep(5)
    print('procedure', page.evaluate("Fort.Sound.status()"), page.evaluate("!!Fort.Procedure.active"))
    page.evaluate("Fort.Procedure.abort()"); time.sleep(3)
    print('after', page.evaluate("Fort.Sound.status()"))
    page.evaluate("Fort.Menu.pause()"); page.click('#overlay button:has-text("Sound")'); time.sleep(0.3)
    print('sound card', page.locator('#overlay button').all_text_contents())
    rng = page.locator('#overlay input[type=range]').first
    rng.evaluate("e => { e.value = '0'; e.dispatchEvent(new Event('input')); }"); time.sleep(1.2); print('music 0', page.evaluate("Fort.Sound.status().settings"), 'playing', page.evaluate("Fort.Sound.status().playing"))
    rng.evaluate("e => { e.value = '100'; e.dispatchEvent(new Event('input')); }"); time.sleep(0.3)
    page.click('#overlay button:has-text("Back")'); page.click('#overlay button:has-text("Resume")')
    # all sfx files load and decode
    n = page.evaluate("""async () => { const names = %s; let ok = 0, fail = [];
      const ctx = new AudioContext();
      for (const n of names) { try { const r = await fetch('assets/sound/sfx/' + n + '.ogg'); const b = await ctx.decodeAudioData(await r.arrayBuffer()); if (b.duration > 0) ok++; } catch (e) { fail.push(n); } }
      return [ok, fail]; }""" % str(sorted(__import__('os').listdir('/home/claude/fort/assets/sound/sfx'))).replace('.ogg', ''))
    print('decoded', n)
    print('bad responses', bad[:5])
    print('ERRORS', errors); b.close()
