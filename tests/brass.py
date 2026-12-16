import time
from playwright.sync_api import sync_playwright
exec(open('c3.py').read().split('with sync_playwright() as p:\n    b = p.chromium')[0])
from PIL import Image
R = '/home/claude/review/brass_'
def shot(page, name):
    x, y = page.evaluate("() => { var r = document.querySelector('#edgar').getBoundingClientRect(); return [r.x, r.y]; }")
    bb = page.evaluate("() => { var r = document.querySelector('#edgar').getBBox ? document.querySelector('#edgar').getBoundingClientRect() : null; return [r.left, r.top, r.width, r.height]; }")
    page.screenshot(path='/tmp/h_%s.png' % name, clip={'x': max(0, bb[0] - 40), 'y': max(0, bb[1] - 20), 'width': 200, 'height': 230})
def cur(page): return page.evaluate("() => { var g = document.querySelector('#edgar [data-frame][display=inline]'); return g && g.getAttribute('data-frame'); }")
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
    print('beat 1 look', repr(page.evaluate("Fort.Actor.look()")), cur(page))
    start(page)
    print('lamp run look', repr(page.evaluate("Fort.Actor.look()")), 'frame', cur(page))
    page.evaluate("Fort.give('brassmask', true)"); useself(page, 'brassmask'); time.sleep(0.8)
    print('brass look', repr(page.evaluate("Fort.Actor.look()")), 'frame', cur(page))
    shot(page, '0_idle')
    names = []
    for mv, ms in [('look', 900), ('pickup', 900), ('use', 900), ('horror_b', 900), ('kneel', 1200), ('impatient', 1500)]:
        page.evaluate("([m, ms]) => Fort.Actor.react(m, ms)", [mv, ms]); time.sleep(0.45)
        f = cur(page); shot(page, '1_' + mv); names.append((mv, f)); time.sleep(ms / 1000 + 0.6)
    print('reactions', names)
    page.evaluate("Fort.Actor.speaking(true)"); time.sleep(0.5); print('talk', cur(page)); shot(page, '2_talk'); page.evaluate("Fort.Actor.speaking(false)")
    # walk
    page.evaluate("Fort.walkTo ? Fort.walkTo(700, 470) : null")
    page.evaluate("() => { Fort.setVerb('walk'); }")
    page.mouse.click(700, 500); time.sleep(0.5); print('walking', cur(page)); shot(page, '3_walk'); time.sleep(3)
    start(page, 'gate'); print('gate run look', repr(page.evaluate("Fort.Actor.look()")), cur(page)); shot(page, '4_brass')
    page.evaluate("Fort.give('brassmask', true)"); useself(page, 'brassmask'); time.sleep(0.8)
    print('gate run, brass on:', repr(page.evaluate("Fort.Actor.look()")), cur(page))
    print('ERRORS', errors); b.close()
ims = [Image.open('/tmp/h_%s.png' % n) for n in ['0_idle', '1_look', '1_pickup', '1_use', '1_horror_b', '1_kneel', '1_impatient', '2_talk', '3_walk', '4_brass']]
out = Image.new('RGB', (200 * 5, 230 * 2))
for i, im in enumerate(ims): out.paste(im, ((i % 5) * 200, (i // 5) * 230))
out.save(R + 'poses.png')
