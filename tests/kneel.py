import time
from playwright.sync_api import sync_playwright
exec(open('c3.py').read().split('with sync_playwright() as p:\n    b = p.chromium')[0])
with sync_playwright() as p:
    b = p.chromium.launch(); page = b.new_page(viewport={'width': 1000, 'height': 860})
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(URL); page.wait_for_selector('text=New game', timeout=60000)
    for i in range(200):
        if page.locator('#overlay button:has-text("New game")').is_enabled(): break
        time.sleep(0.2)
    page.click('text=New game'); page.click('.slide-skip'); time.sleep(0.5); drain(page)
    fence = page.evaluate("Object.keys(Fort.scenes).filter(k => /burial|fence|ground/.test(k))")
    print('scenes', fence)
    for label, flags in [('before rite', {}), ('rite (mirror)', {'gaveMirror': True}), ('last word / nail', {'gaveMirror': True, 'kneelWindow': True}), ('after rite', {'gaveMirror': True, 'riteOver': True})]:
        srcs = page.evaluate("""([flags]) => { var s = JSON.parse(Fort.snapshot()); s.beat = 2; Object.assign(s.flags, flags, {diggersAway: true});
            var out = []; Object.keys(Fort.scenes).forEach(k => { var sc = Fort.scenes[k]; if (!sc.svg) return; try { var svg = sc.svg(s);
              (svg.match(/npc\/(tully|brann|dunmore)[a-z_]*/g) || []).forEach(m => { if (out.indexOf(k+':'+m) < 0) out.push(k+':'+m); }); } catch (e) {} });
            return out; }""", [flags])
        print(label, '->', sorted(set(x for x in srcs if 'burial' in x or 'fence' in x)))
    print('ERRORS', errors); b.close()
